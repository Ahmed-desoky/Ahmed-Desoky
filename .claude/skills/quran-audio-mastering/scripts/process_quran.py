#!/usr/bin/env python3
"""Clean and master a Quran recitation: remove retakes, tighten pauses, reverb, loudness, review report."""

import argparse
import hashlib
import json
import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

import numpy as np

import audio_dsp as dsp
from audio_dsp import SR

CACHE_VERSION = 3


def ts(seconds: float) -> str:
    ms = max(0, int(round(seconds * 1000)))
    return f"{ms // 3600000:02d}:{ms % 3600000 // 60000:02d}:{ms % 60000 // 1000:02d}.{ms % 1000:03d}"


def fingerprint(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        while b := f.read(1 << 20):
            h.update(b)
    return h.hexdigest()


def transcribe(path: Path, model_name: str, cache: Path, force: bool, phrases: list[tuple[float, float]]) -> list[dict]:
    """Word-level transcript, cached per input file and model.

    Each phrase between two pauses is transcribed on its own. Given a longer stretch, Whisper writes the
    fluent text it expects and silently swallows false starts and repeats, which are what we look for.
    """
    key = {"version": CACHE_VERSION, "sha256": fingerprint(path), "model": model_name}
    if cache.exists() and not force:
        data = json.loads(cache.read_text(encoding="utf-8"))
        if isinstance(data, dict) and data.get("key") == key:
            print(f"[1/4] Using cached transcript ({len(data['words'])} words)")
            return data["words"]
        print("[1/4] Cached transcript belongs to another file or model; transcribing again")
    from faster_whisper import BatchedInferencePipeline, WhisperModel

    pcm = dsp.ff("-v", "error", "-i", path, "-vn", "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1").stdout
    pcm = np.frombuffer(pcm, dtype=np.float32)
    total = len(pcm) / 16000
    print(f"[1/4] Transcribing {ts(total)} in {len(phrases)} phrases with '{model_name}'...", flush=True)
    t0 = time.time()
    try:
        model = WhisperModel(model_name, device="cuda", compute_type="float16")
    except Exception:
        model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 4)
    clips = [{"start": max(0.0, a - 0.12), "end": min(total, b + 0.12)} for a, b in phrases]
    segs, _ = BatchedInferencePipeline(model).transcribe(
        pcm, language="ar", beam_size=5, batch_size=8, word_timestamps=True, vad_filter=False,
        clip_timestamps=clips, condition_on_previous_text=False,
    )
    words, mark = [], 300
    for seg in segs:
        mid = (seg.start + seg.end) / 2
        lo, hi = min(phrases, key=lambda p: max(p[0] - mid, mid - p[1], 0))
        for w in seg.words or []:
            a, b = min(max(float(w.start), lo), hi), max(min(float(w.end), hi), lo)
            words.append({"start": round(a, 3), "end": round(max(a, b), 3), "text": w.word.strip(), "p": round(float(w.probability), 2)})
        if seg.end > mark:
            print(f"    ...{ts(seg.end)}", flush=True)
            mark = seg.end + 300
    words.sort(key=lambda w: (w["start"], w["end"]))
    print(f"[1/4] {len(words)} words in {time.time() - t0:.0f}s")
    cache.write_text(json.dumps({"key": key, "words": words}, ensure_ascii=False), encoding="utf-8")
    return words


def split_tokens(words: list[dict]) -> tuple[list[str], list[int]]:
    from quran_align import normalize_arabic

    toks, owner = [], []
    for i, w in enumerate(words):
        for t in normalize_arabic(w["text"]).split():
            toks.append(t)
            owner.append(i)
    return toks, owner


def analyse_text(words: list[dict], surahs: list[int] | None) -> dict:
    """Align to the mushaf and propose edits (word indices are indices into `words`)."""
    from quran_align import align, coverage, find_retakes, surah_sections

    toks, owner = split_tokens(words)
    if len(toks) < 3:
        return {"ok": False, "matched": 0.0, "edits": [], "sections": [], "coverage": None}
    ref, pos, ok = align(toks, surahs)
    matched = float(ok.mean())
    if matched < 0.6:
        return {"ok": False, "matched": matched, "edits": [], "sections": [], "coverage": None}

    edits = find_retakes(ref, pos, ok)
    for e in edits:
        rng = range(e["first"], e["last"] + 1)
        inside = [i for i in rng if ok[i]]
        if e["action"] == "delete":
            others = {i for x in edits if x["action"] == "delete" for i in range(x["first"], x["last"] + 1)}
            heard_elsewhere = {int(pos[i]) for i in np.flatnonzero(ok) if int(i) not in others}
            lost = [int(pos[i]) for i in inside if int(pos[i]) not in heard_elsewhere]
            if any(b == a + 1 and c == b + 1 for a, b, c in zip(lost, lost[1:], lost[2:])):
                e["action"], e["reason"] = "review", "kept_take_misses_words"
        e["where"] = ref.label(int(pos[inside[0]])) if inside else ""
        e["text"] = " ".join(words[i]["text"] for i in sorted({owner[k] for k in rng}))
        e["kept_text"] = " ".join(words[i]["text"] for i in sorted({owner[k] for k in range(e["kept_first"], min(e["kept_last"], e["kept_first"] + 14) + 1)}))
        e["first"], e["last"] = owner[e["first"]], owner[e["last"]]

    dropped = {k for k in range(len(toks)) for e in edits if e["action"] == "delete" and e["first"] <= owner[k] <= e["last"]}
    # Speech that is nowhere in the text (talk, coughing heard as words) is for the user to judge.
    foreign, k = [], 0
    while k < len(toks):
        j = k
        while j < len(toks) and not ok[j]:
            j += 1
        if j - k >= 4 and not dropped & set(range(k, j)):
            foreign.append({"first": owner[k], "last": owner[j - 1], "text": " ".join(toks[k:j])})
        k = max(j, k + 1)
    sections = [{**s, "first": owner[s["first"]], "last": owner[s["last"]]} for s in surah_sections(ref, pos, ok)]
    return {"ok": True, "matched": matched, "edits": edits, "sections": sections, "foreign": foreign,
            "coverage": coverage(ref, pos, ok, dropped)}


def boundary(words: list[dict], i: int, lv: dsp.Levels):
    """Silence between word i-1 and word i. Word times are ±0.2 s, so look from mid-word to mid-word."""
    if i <= 0:
        return 0.0, words[0]["start"]
    a, b = words[i - 1], words[i]
    return lv.silence_between((a["start"] + a["end"]) / 2, (b["start"] + b["end"]) / 2)


def time_edits(words: list[dict], edits: list[dict], lv: dsp.Levels, dur: float, max_pause: float) -> None:
    """Turn word ranges into cut times placed inside real silences; refuse cuts through connected speech."""
    for e in edits:
        e["start"], e["end"] = words[e["first"]]["start"], words[e["last"]]["end"]
        before = boundary(words, e["first"], lv)
        after = boundary(words, e["last"] + 1, lv) if e["last"] + 1 < len(words) else (words[-1]["end"], dur)
        if before is None or after is None:
            if e["action"] == "delete":
                e["action"], e["reason"] = "review", "no_pause_to_cut"
            continue
        # Leave one natural pause at the join, half from each side.
        pause = min(max(before[1] - before[0], after[1] - after[0]), max_pause)
        e["start"] = min(before[0] + pause / 2, before[1]) if e["first"] else 0.0
        e["end"] = max(after[1] - pause / 2, after[0]) if e["last"] + 1 < len(words) else dur


def pause_cuts(lv: dsp.Levels, words: list[dict], edits: list[tuple[float, float]], max_pause: float, keep: float, dur: float):
    """Shorten pauses longer than max_pause to `keep`, never touching a transcribed word."""
    out = []
    for s, e in lv.regions.tolist():
        if e - s <= max_pause or any(a < e and b > s for a, b in edits):
            continue
        if any(w["start"] >= s and w["end"] <= e and w["p"] > 0.5 for w in words):
            continue
        # Two thirds stay after the word: that is where its natural decay is.
        a, b = s + keep * 2 / 3, e - keep / 3
        a, b = (0.0 if s < 0.05 else a), (dur if e > dur - 0.05 else b)
        out.append((a, b))
    return out


def invert(cuts, lo: float, hi: float) -> list[tuple[float, float]]:
    keeps, t = [], lo
    for a, b in sorted(cuts):
        a, b = max(a, lo), min(b, hi)
        if b <= a:
            continue
        if a - t > 0.02:
            keeps.append((t, a))
        t = max(t, b)
    if hi - t > 0.02:
        keeps.append((t, hi))
    return keeps


def out_time(t: float, keeps, starts) -> float:
    for (a, b), s in zip(keeps, starts):
        if t <= b:
            return s + max(0.0, t - a)
    return starts[-1] + keeps[-1][1] - keeps[-1][0] if keeps else 0.0


REASONS = {
    "retake": "إعادة: اتحذفت المحاولة الأولى",
    "incomplete_retake": "محاولة ناقصة بعد قراءة كاملة",
    "full_surah_repeat": "السورة كلها متكررة، ممكن يكون مقصود",
    "unclear_repeat": "تكرار غير واضح",
    "no_pause_to_cut": "رجوع من غير سكتة، غالبًا وصل طبيعي، والقص هيتسمع",
    "kept_take_misses_words": "الإعادة ناقصها كلمات موجودة في المحاولة الأولى",
    "manual": "قص يدوي",
}


def write_report(path: Path, rep: dict) -> str:
    dele = [e for e in rep["edits"] if e["action"] == "delete"]
    keep = [e for e in rep["edits"] if e["action"] != "delete"]
    L = ["تقرير مراجعة التلاوة", "=" * 60, f"الملف: {rep['input']}",
         f"المدة: {ts(rep['original_duration'])} ← {ts(rep['final_duration'])}"]
    if rep["text_checked"]:
        L.append(f"تطابق التفريغ مع نص المصحف: {rep['matched'] * 100:.0f}%")
        for r in rep["coverage"]["ranges"]:
            L.append(f"  سورة {r['name']}: من آية {r['from']} إلى {r['to']} (من {r['total']})")
    else:
        L.append("⚠ لم تتم المطابقة مع نص المصحف، فلم يُحذف أي شيء تلقائيًا")
    for o in rep["outputs"]:
        L.append(f"الناتج: {o['file']} | {o['lufs']:.1f} LUFS | ذروة {o['peak']:.1f} dBTP | {ts(o['duration'])}")
    L += [f"⚠ {w}" for w in rep["warnings"]]

    def block(title, items):
        L.extend(["-" * 60, f"{title}: {len(items)}"])
        for e in items:
            L.append(f"#{e['id']} [{ts(e['start'])} → {ts(e['end'])}] {e.get('where', '')} | {REASONS.get(e['reason'], e['reason'])}")
            if e.get("text"):
                L.append(f"   المقطع: {e['text']}")
            if e.get("kept_text"):
                L.append(f"   المحتفظ به: {e['kept_text']}")
            if e.get("output_at"):
                L.append(f"   اسمعه في {e['output_at']}" + (f" أو {e['clip']}" if e.get("clip") else ""))

    block("اتحذف", dele)
    block("محتاج قرارك (لم يُحذف)", keep)
    if rep["foreign"]:
        L += ["-" * 60, f"كلام مش مطابق للنص (لم يُحذف): {len(rep['foreign'])}"]
        L += [f"   [{ts(f['start'])}] {f['text']}" for f in rep["foreign"]]
    if rep["text_checked"] and rep["coverage"]["missing"]:
        L += ["-" * 60, "كلمات لم يسمعها التفريغ، راجعها (قد تكون خطأ تفريغ وليست خطأ تلاوة):"]
        L += [f"   {m['at']}: {m['words'][:120]}" for m in rep["coverage"]["missing"]]
    txt = "\n".join(L)
    path.write_text(txt + "\n", encoding="utf-8")
    return txt


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--input", type=Path, required=True)
    ap.add_argument("--output", type=Path, required=True, help=".mp3, .m4a, .wav or .flac")
    ap.add_argument("--model", default="large-v3", help="faster-whisper size, HF repo or local folder")
    ap.add_argument("--retranscribe", action="store_true")
    ap.add_argument("--no-transcribe", action="store_true", help="only pauses, clicks and mastering")
    ap.add_argument("--surahs", help="surah numbers in the recording, e.g. 1,78,113 (default: detect)")
    ap.add_argument("--retakes", choices=["auto", "review"], default="auto", help="review: report retakes, delete nothing")
    ap.add_argument("--plan", type=Path, help="edited edit_plan.json; replaces automatic detection")
    ap.add_argument("--split-surahs", action="store_true")
    ap.add_argument("--surahs-dir", type=Path, help="default: next to --output")
    ap.add_argument("--reverb", choices=list(dsp.PRESETS), default="mandour")
    ap.add_argument("--denoise", choices=["auto", "off", "light", "normal", "strong"], default="auto")
    ap.add_argument("--max-pause", type=float, default=0.65)
    ap.add_argument("--keep-pause", type=float, default=0.25)
    ap.add_argument("--keep-pauses", action="store_true", help="do not shorten pauses")
    ap.add_argument("--lufs", type=float, default=-13.0)
    ap.add_argument("--peak", type=float, default=-1.0, help="true-peak ceiling, dBTP")
    ap.add_argument("--bitrate", default="192k")
    ap.add_argument("--reciter", default="", help="artist tag")
    ap.add_argument("--preview", action="store_true", help="render 40 s in every reverb preset and stop")
    a = ap.parse_args()
    if not a.input.is_file():
        sys.exit(f"Input file not found: {a.input}")
    if a.output.suffix.lower() not in dsp.CODECS:
        sys.exit(f"Unsupported output type; use {', '.join(dsp.CODECS)}")
    if a.input.resolve() == a.output.resolve():
        sys.exit("--output would overwrite the original recording")
    if a.keep_pause > a.max_pause:
        sys.exit("--keep-pause must not exceed --max-pause")
    out_dir = a.output.resolve().parent
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix=".quran_tmp_", dir=out_dir))
    try:
        run(a, out_dir, tmp)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def run(a, out_dir: Path, tmp: Path) -> None:
    audio = dsp.decode(a.input, tmp / "src.f32")
    dur = len(audio) / SR
    src = dsp.loudness(["-i", a.input])
    if src["lufs"] < -70:
        sys.exit("The recording is silent")
    lv = dsp.Levels(audio, src["lufs"])
    warnings = []
    if src["peak"] >= -0.1:
        clipped = float(np.mean(np.abs(audio[:: max(1, len(audio) // 5_000_000)]) >= 0.999))
        if clipped > 1e-5:
            warnings.append("التسجيل الأصلي فيه تشويه (clipping)، والمعالجة لا تصلحه. الأفضل إعادة التسجيل بمستوى أقل")
    if lv.noisy:
        warnings.append("ضوضاء الخلفية عالية جدًا، فاكتشاف السكتات قد لا يكون دقيقًا")

    if a.preview:
        # Densest 40 s: representative voice, not the opening silence.
        speech = np.convolve(~lv.silent, np.ones(min(4000, len(lv.silent))), mode="valid")
        t0 = int(speech.argmax()) * dsp.HOP / SR
        dsp.render(audio, [(t0, min(dur, t0 + 40))], [], lv.gain_db, tmp / "p.f32")
        dsp.clean(tmp / "p.f32", tmp / "pc.f32", lv, a.denoise, 2.5)
        for name, desc in dsp.PRESETS.items():
            dsp.reverb(tmp / "pc.f32", tmp / "pr.f32", name)
            out = out_dir / f"preview_{name}.mp3"
            dsp.finalize(tmp / "pr.f32", out, a.lufs, a.peak, a.bitrate, {}, 1.5)
            print(f"{out.name}: {desc}")
        return

    words, text = [], {"ok": False, "matched": 0.0, "edits": [], "sections": [], "foreign": [], "coverage": None}
    if not a.no_transcribe:
        words = transcribe(a.input, a.model, out_dir / "transcript_cache.json", a.retranscribe, lv.phrases(dur))
        text.update(analyse_text(words, [int(x) for x in a.surahs.split(",")] if a.surahs else None))
        if not text["ok"]:
            warnings.append(f"التفريغ لا يطابق نص المصحف بدرجة كافية ({text['matched'] * 100:.0f}%)، جرّب موديل أكبر")
    clicks = lv.isolated_clicks(words)
    edits = text["edits"]
    time_edits(words, edits, lv, dur, a.max_pause)
    if a.retakes == "review":
        for e in edits:
            e["action"] = "review"
    if a.plan:
        edits = json.loads(a.plan.read_text(encoding="utf-8"))["edits"]
        for e in edits:
            if e.get("action") not in ("delete", "keep", "review") or not 0 <= e["start"] < e["end"] <= dur + 0.1:
                sys.exit(f"Bad entry in plan: {e}")
            e.setdefault("reason", "manual")
    for i, e in enumerate(edits, 1):
        e["id"] = i
        for k in ("first", "last", "kept_first", "kept_last", "clip", "output_at"):
            e.pop(k, None)
        e["start"], e["end"] = round(e["start"], 3), round(e["end"], 3)
    if a.plan and text["ok"]:
        cut = [(e["start"], e["end"]) for e in edits if e["action"] == "delete"]
        text["coverage"] = recheck(words, cut, a.surahs)

    retake_cuts = [(e["start"], e["end"]) for e in edits if e["action"] == "delete"]
    pauses = [] if a.keep_pauses else pause_cuts(lv, words, retake_cuts, a.max_pause, a.keep_pause, dur)
    cuts = retake_cuts + pauses
    print(f"[2/4] {len(retake_cuts)} retake cut(s), {len(pauses)} pause(s) shortened, {len(clicks)} click(s) removed")

    # One job per output file: (path, from, to, tags)
    jobs = []
    if a.split_surahs and text["sections"]:
        d = a.surahs_dir or out_dir
        d.mkdir(parents=True, exist_ok=True)
        secs, t, used = text["sections"], 0.0, set()
        for i, s in enumerate(secs):
            if i + 1 < len(secs):
                nxt = secs[i + 1]["first"]
                gap = boundary(words, nxt, lv)
                end = (gap[0] + gap[1]) / 2 if gap else words[nxt]["start"]
            else:
                end = dur
            name = s["name"] if s["name"] not in used else f"{s['name']}_{i + 1}"
            used.add(s["name"])
            jobs.append((d / f"{name}{a.output.suffix}", t, end, {"title": f"سورة {s['name']}", "track": s["surah"]}))
            t = end
    else:
        if a.split_surahs:
            warnings.append("لم يتم التعرف على السور، فتم تصدير ملف واحد")
        jobs.append((a.output, 0.0, dur, {"title": a.output.stem}))

    clip_dir = out_dir / "review_clips"
    if clip_dir.exists():
        for old in clip_dir.glob("cut_*.mp3"):
            old.unlink()
    outputs = []
    for path, lo, hi, tags in jobs:
        if path.resolve() == a.input.resolve():
            sys.exit(f"{path} would overwrite the original recording")
        keeps = invert(cuts, lo, hi)
        if not keeps:
            warnings.append(f"{path.name}: لا يوجد صوت بعد القص")
            continue
        starts = dsp.render(audio, keeps, clicks, lv.gain_db, tmp / "cut.f32")
        for e in edits:
            if lo <= e["start"] < hi:
                at = out_time(e["end"] if e["action"] == "delete" else e["start"], keeps, starts)
                e["output_at"] = f"{path.name} @ {ts(at)}"
                clip_dir.mkdir(exist_ok=True)
                clip = clip_dir / f"cut_{e['id']:03d}.mp3"
                # Dry sound on purpose: reverb hides a bad join.
                length = 8 if e["action"] == "delete" else min(20, e["end"] - e["start"] + 8)
                dsp.ff("-v", "error", *dsp.RAW, "-ss", max(0, at - 4), "-t", length, "-i", tmp / "cut.f32", "-b:a", "128k", clip)
                e["clip"] = f"review_clips/{clip.name}"
        tail = 0.0 if a.reverb == "dry" else 2.5
        info = dsp.clean(tmp / "cut.f32", tmp / "clean.f32", lv, a.denoise, tail)
        dsp.reverb(tmp / "clean.f32", tmp / "wet.f32", a.reverb)
        print(f"[3/4] {path.name}: {info}, reverb={a.reverb}", flush=True)
        got = dsp.finalize(tmp / "wet.f32", path, a.lufs, a.peak, a.bitrate,
                           {**tags, "artist": a.reciter, "album": "القرآن الكريم", "genre": "Quran"}, 1.5 if tail else 0)
        if abs(got["lufs"] - a.lufs) > 0.5 or got["peak"] > a.peak + 0.3:
            warnings.append(f"{path.name}: القياس النهائي {got['lufs']:.1f} LUFS و {got['peak']:.1f} dBTP بعيد عن المطلوب")
        outputs.append({"file": path.name, **got})

    for f in text["foreign"]:
        f["start"], f["end"] = words[f.pop("first")]["start"], words[f.pop("last")]["end"]
    rep = {"input": a.input.name, "original_duration": dur, "final_duration": sum(o["duration"] for o in outputs),
           "text_checked": text["ok"], "matched": text["matched"], "coverage": text["coverage"], "outputs": outputs,
           "warnings": warnings, "edits": edits, "foreign": text["foreign"], "source": src,
           "noise_floor_db": round(lv.noise, 1), "silence_threshold_db": round(lv.thresh, 1), "clicks": clicks}
    (out_dir / "retakes_report.json").write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
    # A plan the user edited is theirs: only write a fresh one.
    if not a.plan:
        plan = {"help": "action: delete | keep. You may add {start, end, action} in seconds of the original recording.",
                "edits": [{k: e.get(k) for k in ("id", "action", "start", "end", "reason", "where", "text", "kept_text")} for e in edits]}
        (out_dir / "edit_plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
    print("[4/4] Report\n" + write_report(out_dir / "retakes_report.txt", rep))


def recheck(words, cuts, surahs):
    from quran_align import align, coverage

    toks, owner = split_tokens(words)
    ref, pos, ok = align(toks, [int(x) for x in surahs.split(",")] if surahs else None)
    mid = [(w["start"] + w["end"]) / 2 for w in words]
    dropped = {k for k in range(len(toks)) if any(a <= mid[owner[k]] <= b for a, b in cuts)}
    return coverage(ref, pos, ok, dropped)


if __name__ == "__main__":
    main()
