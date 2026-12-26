"""End-to-end test with synthetic audio (needs ffmpeg, no speech model).

Every word is a tone with its own frequency, so the finished file shows exactly which words survived.
Run: python tests/test_pipeline.py [case ...]
"""
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import audio_dsp as dsp  # noqa: E402
from process_quran import CACHE_VERSION, fingerprint  # noqa: E402
from quran_align import full_reference  # noqa: E402

SR = 44100
REF = full_reference()


def ayah(s, a):
    return [REF.words[i] for i in range(len(REF)) if REF.surah[i] == s and REF.ayah[i] == a]


def build(d: Path, phrases, level_db=-20.0, noise_db=-70.0, click=False, pause=0.9):
    """phrases: list of word lists; a pause separates phrases, words inside are connected."""
    rng = np.random.default_rng(1)
    out, words, t, n = [np.zeros(int(SR * 0.8))], [], 0.8, 0
    for ph in phrases:
        for w in ph:
            ln = 0.42
            x = np.arange(int(ln * SR)) / SR
            f = 300 + 25 * n
            env = np.minimum(1, np.minimum(x, ln - x) / 0.02) * 0.35 + 0.65
            out.append(np.sin(2 * np.pi * f * x) * env)
            j = rng.uniform(-0.08, 0.08, 2)
            words.append({"start": round(t + j[0], 3), "end": round(t + ln + j[1], 3), "text": w, "p": 0.9})
            t, n = t + ln, n + 1
        gap = np.zeros(int(pause * SR))
        if click and len(words) > 4:
            gap = np.zeros(int(2.0 * SR))
            gap[SR : SR + 2000] = rng.standard_normal(2000) * 0.5
            click = False
        out.append(gap)
        t += len(gap) / SR
    y = np.concatenate(out) * 10 ** (level_db / 20) * np.sqrt(2)
    y += rng.standard_normal(len(y)) * 10 ** (noise_db / 20)
    src = d / "in.wav"
    with wave.open(str(src), "wb") as f:
        f.setnchannels(1), f.setsampwidth(2), f.setframerate(SR)
        f.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    (d / "transcript_cache.json").write_text(json.dumps({"key": {"version": CACHE_VERSION, "sha256": fingerprint(src), "model": "large-v3"}, "words": words}))
    return src


def go(d, src, *args, out="out.mp3"):
    p = subprocess.run([sys.executable, "-B", str(ROOT / "scripts/process_quran.py"), "--input", src, "--output", d / out, *args], capture_output=True, text=True)
    assert p.returncode == 0, p.stdout + p.stderr
    rep = d / "retakes_report.json"
    return json.loads(rep.read_text()) if rep.exists() else None


def tones(path, d):
    """Word numbers heard in the file, in order."""
    a = dsp.decode(path, d / "chk.f32").mean(axis=1)
    seen, win = [], 4096
    level = np.sqrt(np.mean(a**2))
    for k in range(0, len(a) - win, win // 2):
        x = a[k : k + win]
        if np.sqrt(np.mean(x**2)) < level * 0.5:
            continue
        f = np.abs(np.fft.rfft(x * np.hanning(win), 4 * win))
        n = round((f.argmax() * SR / (4 * win) - 300) / 25)
        if not seen or seen[-1] != n:
            seen.append(n)
    return seen


SHARH = [ayah(94, i) for i in range(1, 9)]


def case_levels(d):
    """Quiet, normal, loud and noisy sources give the same words and the same loudness."""
    ph = SHARH[:3] + [SHARH[3][:3]] + SHARH[3:]
    n = [len(p) for p in ph]
    gone = set(range(sum(n[:3]), sum(n[:4])))
    want = [i for i in range(sum(n)) if i not in gone]
    for level, noise in [(-20, -70), (-45, -85), (-9, -60), (-22, -48)]:
        sub = d / f"l{-level}"
        sub.mkdir()
        rep = go(sub, build(sub, ph, level, noise), "--reverb", "dry")
        assert tones(sub / "out.mp3", sub) == want, (level, noise, tones(sub / "out.mp3", sub))
        o = rep["outputs"][0]
        assert abs(o["lufs"] + 13) < 0.5 and o["peak"] <= -0.7, o
        print(f"   {level} dBFS, noise {noise}: {o['lufs']:.1f} LUFS, {o['peak']:.1f} dBTP, all words right")


def case_no_pause(d):
    """Going back without a stop is reported, not cut."""
    w = SHARH[3]
    rep = go(d, build(d, SHARH[:3] + [w[:3] + w[1:]] + SHARH[4:]), "--reverb", "dry")
    assert [e["action"] for e in rep["edits"]] == ["review"] and rep["edits"][0]["reason"] == "no_pause_to_cut", rep["edits"]
    assert len(tones(d / "out.mp3", d)) == sum(map(len, SHARH)) + 2


def case_plan_and_stale_cache(d):
    ph = SHARH[:3] + [SHARH[3][:3]] + SHARH[3:]
    src = build(d, ph)
    go(d, src, "--reverb", "dry")
    assert (d / "review_clips/cut_001.mp3").exists()
    plan = json.loads((d / "edit_plan.json").read_text())
    plan["edits"][0]["action"] = "keep"
    (d / "edit_plan.json").write_text(json.dumps(plan))
    go(d, src, "--reverb", "dry", "--plan", d / "edit_plan.json")
    assert len(tones(d / "out.mp3", d)) == sum(map(len, ph))
    from process_quran import transcribe
    other = d / "other.wav"
    other.write_bytes(src.read_bytes() + b"\0\0")
    try:
        transcribe(other, "/nonexistent/model", d / "transcript_cache.json", False, [(0, 1)])
        raise AssertionError("stale cache was used")
    except AssertionError:
        raise
    except Exception:
        pass
    p = subprocess.run([sys.executable, str(ROOT / "scripts/process_quran.py"), "--input", src, "--output", src], capture_output=True, text=True)
    assert p.returncode and "overwrite" in p.stderr


def case_split_click_reverb(d):
    bas = "بسم الله الرحمن الرحيم".split()
    ph = [bas] + [ayah(113, i) for i in range(1, 6)] + [bas] + [ayah(114, i) for i in range(1, 7)]
    rep = go(d, build(d, ph, click=True), "--split-surahs", "--reciter", "قارئ")
    assert len(rep["clicks"]) == 1, rep["clicks"]
    assert [o["file"] for o in rep["outputs"]] == ["الفلق.mp3", "الناس.mp3"], rep["outputs"]
    assert not rep["edits"], rep["edits"]
    for o in rep["outputs"]:
        assert abs(o["lufs"] + 13) < 0.5 and o["peak"] <= -0.7, o
    a = dsp.decode(d / "الناس.mp3", d / "t.f32")
    assert np.abs(a[-200:]).max() < 0.01, "tail fades to silence"
    go(d, d / "in.wav", "--preview")
    assert len(list(d.glob("preview_*.mp3"))) == len(dsp.PRESETS)


if __name__ == "__main__":
    for name in sys.argv[1:] or [k for k in list(globals()) if k.startswith("case_")]:
        with tempfile.TemporaryDirectory() as t:
            globals()[name](Path(t))
        print("ok", name)
