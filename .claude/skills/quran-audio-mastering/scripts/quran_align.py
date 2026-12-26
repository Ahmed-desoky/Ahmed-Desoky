"""Align a transcribed recitation to the Quran text and find retakes from the alignment.

Comparing neighbouring transcript segments with each other cannot tell a retake from two
genuine ayat that sound alike (94:5-6, 109:3-5, 99:7-8 ...). Here every recited word gets a
position in the mushaf; a retake is simply the reciter's position moving backwards.
"""

import json
import re
from functools import lru_cache
from pathlib import Path

import numpy as np
from rapidfuzz import fuzz, process
from scipy.ndimage import minimum_filter1d

REF_PATH = Path(__file__).resolve().parent.parent / "assets" / "quran_simple.json"
BASMALA = "بسم الله الرحمن الرحيم"
SPECIALS = ["اعوذ بالله من الشيطان الرجيم", "اعوذ بالله السميع العليم من الشيطان الرجيم", "صدق الله العظيم"]

# Costs in 1/1000 units (integers keep ties exact).
SUB_MAX = 1200  # recited word looks nothing like the reference word
INSERT = 1300  # recited word that is not in the text
SKIP = 600  # reference word missing from the transcript
MAX_SKIP = 4
JUMP_BACK = 1500  # going back up to BACK_WINDOW words
JUMP_START = 2000  # going to the opening of any surah
JUMP_FAR = 6000  # going anywhere else
BACK_WINDOW = 300
MATCH_SIM = 0.6
INF = 10**8


def normalize_arabic(text: str) -> str:
    text = text.replace("\u0670", "ا")
    text = re.sub(r"[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640\u200e\u200f]", "", text)
    text = re.sub(r"[أإآٱ]", "ا", text)
    text = text.replace("ة", "ه").replace("ى", "ي").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    text = re.sub(r"[^\w\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


class Reference:
    """Flat list of reference words; `ayah` 0 is a surah's basmala, `surah` 0 is an isti'adha/closing."""

    def __init__(self, surahs: list[int] | None = None):
        data = json.loads(REF_PATH.read_text(encoding="utf-8"))["surahs"]
        self.names = {s["num"]: s["name"] for s in data}
        self.words, self.surah, self.ayah, self.starts = [], [], [], []
        for s in data:
            num = s["num"]
            if surahs is not None and num not in surahs:
                continue
            self.starts.append(len(self.words))
            if num not in (1, 9):
                self._add(BASMALA, num, 0)
                self.starts.append(len(self.words))
            for i, ayah in enumerate(s["ayat"], 1):
                self._add(ayah, num, i)
        self.special_starts = []
        for phrase in SPECIALS:
            self.special_starts.append(len(self.words))
            self._add(phrase, 0, 0)
        self.surah, self.ayah = np.array(self.surah), np.array(self.ayah)
        self.vocab, self.vocab_ix = np.unique(np.array(self.words), return_inverse=True)
        self.first, self.last = {}, {}
        for num in set(self.surah.tolist()) - {0}:
            ix = np.flatnonzero((self.surah == num) & (self.ayah > 0))
            self.first[num], self.last[num] = int(ix[0]), int(ix[-1])

    def _add(self, text: str, surah: int, ayah: int) -> None:
        for w in normalize_arabic(text).split():
            self.words.append(w)
            self.surah.append(surah)
            self.ayah.append(ayah)

    def __len__(self):
        return len(self.words)

    def label(self, pos: int) -> str:
        s, a = int(self.surah[pos]), int(self.ayah[pos])
        if s == 0:
            return "استعاذة/ختام"
        return f"{self.names[s]} (بسملة)" if a == 0 else f"{self.names[s]} {a}"


@lru_cache(maxsize=1)
def full_reference() -> Reference:
    return Reference()


def _viterbi(words: list[str], ref: Reference, windowed: bool) -> tuple[np.ndarray, np.ndarray]:
    """Best reference position for each word, and whether the word really matches it."""
    n, t_max = len(ref), len(words)
    uniq, inv = np.unique(np.array(words), return_inverse=True)
    sim = process.cdist(list(uniq), list(ref.vocab), scorer=fuzz.ratio, dtype=np.float32, workers=-1) / 100.0
    sub = np.minimum((1.0 - sim) * 2000, SUB_MAX).astype(np.int64)

    entry = np.full(n, JUMP_FAR, dtype=np.int64)
    entry[ref.starts] = JUMP_START
    entry[ref.special_starts] = JUMP_START
    start_cost = np.minimum(entry, JUMP_BACK)  # a recording may begin anywhere; openings are not favoured

    back = np.zeros((t_max, n), dtype=np.int16)  # 0 stay, 1.. advance, -k back k-1, FAR = jump from src
    far = np.iinfo(np.int16).max
    src = np.zeros(t_max, dtype=np.int64)
    idx = np.arange(n, dtype=np.int64)

    d = start_cost + sub[inv[0]][ref.vocab_ix]
    for t in range(1, t_max):
        best = d + INSERT
        move = back[t]
        c = sub[inv[t]][ref.vocab_ix]
        for k in range(1, MAX_SKIP + 2):
            cand = np.full(n, INF, dtype=np.int64)
            cand[k:] = d[:-k] + (k - 1) * SKIP + c[k:]
            m = cand < best
            best[m], move[m] = cand[m], k
        if windowed:
            # argmin of d over [p, p+BACK_WINDOW]: pack the index into the low bits
            key = minimum_filter1d((d << 20) + idx, BACK_WINDOW + 1, origin=-(BACK_WINDOW // 2), mode="constant", cval=INF << 20)
            cand = (key >> 20) + JUMP_BACK + c
            m = cand < best
            best[m], move[m] = cand[m], (-(key & 0xFFFFF) + idx - 1)[m]
        s = int(d.argmin())
        src[t] = s
        cand = d[s] + entry + c
        m = cand < best
        best[m], move[m] = cand[m], far
        d = best

    pos = np.zeros(t_max, dtype=np.int64)
    matched = np.zeros(t_max, dtype=bool)
    p = int(d.argmin())
    for t in range(t_max - 1, -1, -1):
        pos[t] = p
        mv = int(back[t, p]) if t else 1
        matched[t] = mv != 0 and sim[inv[t], ref.vocab_ix[p]] >= MATCH_SIM
        if t and mv != 0:
            p = int(src[t]) if mv == far else (p - mv if mv > 0 else p - mv - 1)
    return pos, matched


def align(words: list[str], surahs: list[int] | None = None) -> tuple[Reference, np.ndarray, np.ndarray]:
    """Align normalized recited words. Finds the surahs first, then aligns finely inside them."""
    if surahs is None:
        ref, seen = full_reference(), {}
        for a in range(0, len(words), 1000):
            pos, ok = _viterbi(words[a : a + 1000], ref, windowed=False)
            for s in ref.surah[pos[ok]].tolist():
                seen[s] = seen.get(s, 0) + 1
        surahs = [s for s, c in seen.items() if s and c >= 3] or None
    ref = Reference(surahs)
    pos, ok = _viterbi(words, ref, windowed=True)
    return ref, pos, ok


def find_retakes(ref: Reference, pos: np.ndarray, ok: np.ndarray) -> list[dict]:
    """Return edits over word indices: {first, last, action, reason, kept_first, kept_last}.

    Invariant: a "delete" never removes the only recitation of any part of the text.
    """
    m = np.flatnonzero(ok)
    if len(m) < 2:
        return []
    # A run is a stretch in which the position only moves forward inside one surah.
    runs = [[int(m[0])]]
    for a, b in zip(m[:-1].tolist(), m[1:].tolist()):
        if pos[b] <= pos[a] or ref.surah[a_pos(pos, a)] != ref.surah[a_pos(pos, b)]:
            runs.append([])
        runs[-1].append(b)
    # Unmatched words after a run and before the next belong to the earlier (abandoned) take.
    limits = [r[0] for r in runs[1:]] + [len(pos)]

    edits, alive, pending = [], [], []

    def is_whole_surah(positions) -> bool:
        s = int(ref.surah[positions[0]])
        return s != 0 and min(positions) <= ref.first[s] + 1 and max(positions) >= ref.last[s] - 1

    def add(first, last, reason, action, kept):
        edits.append({"first": first, "last": last, "reason": reason, "action": action,
                      "kept_first": kept[0], "kept_last": kept[1]})

    for k, run in enumerate(runs):
        lo, hi = int(pos[run[0]]), int(pos[run[-1]])
        s = ref.surah[lo]
        # Suffix of living words of this surah that lies at or after the new starting point.
        j = len(alive)
        while j and ref.surah[pos[alive[j - 1]]] == s and pos[alive[j - 1]] >= lo:
            j -= 1
        old = alive[j:]
        if old and s != 0:
            old_pos = [int(pos[i]) for i in old]
            whole = is_whole_surah(old_pos) and hi >= ref.last[int(s)] - 1
            if whole:
                add(old[0], run[0] - 1, "full_surah_repeat", "review", (run[0], limits[k] - 1))
            elif hi >= max(old_pos):
                pending = [q for q in pending if q["run"][0] < old[0]]
                edits = [e for e in edits if e["first"] < old[0]]
                add(old[0], run[0] - 1, "retake", "delete", (run[0], limits[k] - 1))
                alive = alive[:j]
            else:
                pending.append({"run": run, "end": limits[k] - 1, "old": old, "hi": hi})
        alive += run

    # Second takes that stopped before the first one did: the first take is the complete one.
    for q in pending:
        gone = {i for e in edits if e["action"] == "delete" for i in range(e["first"], e["last"] + 1)}
        if q["run"][0] in gone or q["old"][-1] in gone:
            continue
        nxt = next((i for i in alive if i > q["run"][-1]), None)
        old_hi = int(pos[q["old"][-1]])
        resumes = nxt is None or ref.surah[pos[nxt]] != ref.surah[old_hi] or pos[nxt] > old_hi
        add(q["run"][0], q["end"], "incomplete_retake" if resumes else "unclear_repeat",
            "delete" if resumes else "review", (q["old"][0], q["old"][-1]))
    return sorted(edits, key=lambda e: e["first"])


def a_pos(pos, i):
    return int(pos[i])


def coverage(ref: Reference, pos, ok, dropped: set[int]) -> dict:
    """What part of the mushaf is left after the edits, and which words inside it were not heard."""
    kept = sorted({int(pos[i]) for i in np.flatnonzero(ok) if int(i) not in dropped})
    before = {int(pos[i]) for i in np.flatnonzero(ok)}
    lost = sorted(before - set(kept))
    have, ranges, missing = set(kept), [], []
    for s in dict.fromkeys(int(ref.surah[pos[i]]) for i in np.flatnonzero(ok)):
        ps = [p for p in kept if ref.surah[p] == s and ref.ayah[p] > 0]
        if s == 0 or not ps:
            continue
        ranges.append({"surah": s, "name": ref.names[s], "from": int(ref.ayah[ps[0]]), "to": int(ref.ayah[ps[-1]]),
                       "total": int(ref.ayah[ref.last[s]])})
        gap = []
        for p in range(ps[0], ps[-1] + 2):
            if p <= ps[-1] and p not in have:
                gap.append(p)
            elif gap:
                # One or two words are usually a transcription slip; longer gaps deserve ears.
                if len(gap) >= 3:
                    missing.append({"at": ref.label(gap[0]), "words": " ".join(ref.words[g] for g in gap), "count": len(gap)})
                gap = []
    return {"ranges": ranges, "missing": missing, "lost_positions": lost}


def surah_sections(ref: Reference, pos, ok) -> list[dict]:
    """Split word indices into consecutive surahs. Isti'adha and basmala go with the surah they open."""
    sections = []
    lead = None  # first word of an isti'adha waiting for its surah
    for i in np.flatnonzero(ok).tolist():
        s = int(ref.surah[pos[i]])
        if s == 0:
            closing = ref.words[pos[i]] in ("صدق", "العظيم") or pos[i] >= ref.special_starts[2]
            if not closing and lead is None:
                lead = i
            continue
        if not sections or sections[-1]["surah"] != s:
            sections.append({"surah": s, "name": ref.names[s], "first": lead if lead is not None else i, "n": 0})
        sections[-1]["n"] += 1
        lead = None
    # A couple of stray matches is noise, not a surah.
    out = []
    for sec in sections:
        if sec["n"] < 4:
            continue
        if out and out[-1]["surah"] == sec["surah"]:
            continue
        out.append(sec)
    if out:
        out[0]["first"] = 0
    for a, b in zip(out, out[1:] + [None]):
        a["last"] = (b["first"] if b else len(pos)) - 1
    return out
