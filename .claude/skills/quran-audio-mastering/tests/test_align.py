"""Run: python tests/test_align.py [test ...]   (no model or audio needed)"""
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
from quran_align import BASMALA, Reference, align, coverage, find_retakes, full_reference, normalize_arabic, surah_sections  # noqa: E402

REF = full_reference()


def ayat(s, a, b):
    return [REF.words[i] for i in range(len(REF)) if REF.surah[i] == s and a <= REF.ayah[i] <= b]


def run(words, surahs=None):
    ref, pos, ok = align(words, surahs)
    edits = find_retakes(ref, pos, ok)
    dropped = {i for e in edits if e["action"] == "delete" for i in range(e["first"], e["last"] + 1)}
    return ref, pos, ok, edits, dropped, [w for i, w in enumerate(words) if i not in dropped]


def noisy(words, rng, p=0.06):
    out = []
    for w in words:
        r = rng.random()
        if r < p / 3:
            continue
        if r < p and len(w) > 2:
            k = rng.randrange(len(w))
            w = w[:k] + rng.choice("ابتسمنلي") + w[k + 1 :]
        out.append(w)
    return out


def test_similar_ayat_are_kept():
    for s, a, b in [(94, 1, 8), (109, 1, 6), (99, 1, 8), (56, 1, 12), (35, 19, 22), (28, 70, 73), (15, 28, 34),
                    (49, 1, 3), (5, 1, 3), (5, 93, 96), (5, 104, 107), (102, 1, 8), (78, 1, 6), (82, 16, 19), (55, 1, 78), (77, 1, 50), (26, 100, 200)]:
        w = ayat(s, a, b)
        assert run(w)[5] == w, (s, a)


def test_retake_forms():
    a, b, c = ayat(78, 1, 3), ayat(78, 4, 5), ayat(78, 6, 9)
    full = ayat(78, 1, 9)
    assert run(full[:5] + full)[5] == full  # false start
    assert run(a + b + ayat(78, 2, 9))[5] == a[:2] + ayat(78, 2, 9)  # goes back several ayat
    assert run(a + b + b[:2] + b[:1] + b + c)[5] == full  # three attempts
    assert run(full + c[:4])[5] == full  # last attempt abandoned: keep the complete one
    assert run(a + ["استغفر", "الله"] + a + b + c)[5] == full  # talk between takes goes too
    e = ayat(94, 1, 8)
    assert run(e[:-4] + ayat(94, 6, 6) + e[-4:])[4], "retake inside 94 is found"


def test_repeating_a_whole_surah_is_only_flagged():
    w = ayat(112, 1, 4)
    r = run(w + w + w)
    assert r[5] == w * 3 and all(e["action"] == "review" for e in r[3]) and r[3]


def test_surah_split():
    bas = BASMALA.split()
    isti = "اعوذ بالله من الشيطان الرجيم".split()
    w = isti + ayat(1, 1, 7) + bas + ayat(113, 1, 5) + bas + ayat(114, 1, 6) + isti + bas + ayat(78, 1, 40)
    ref, pos, ok, *_ = run(w)
    sec = surah_sections(ref, pos, ok)
    assert [s["surah"] for s in sec] == [1, 113, 114, 78], sec
    assert w[sec[3]["first"]] == "اعوذ"
    for s, a, b, want in [(2, 253, 257, 2), (4, 134, 137, 4), (37, 178, 182, 37)]:
        ref, pos, ok, *_ = run(ayat(s, a, b))
        assert [x["surah"] for x in surah_sections(ref, pos, ok)] == [want]


def test_random_retakes_with_transcription_errors():
    rng = random.Random(7)
    found = total = lost = false = 0
    for _ in range(60):
        s = rng.choice([2, 6, 12, 18, 19, 36, 55, 56, 67, 71, 75, 78, 80, 83, 89])
        n = int(REF.ayah[REF.last[s]])
        a = rng.randint(1, max(1, n - 12))
        w = ayat(s, a, a + 12)
        clean = noisy(w, rng)
        false += len(run(clean)[4])
        i = rng.randrange(5, len(w) - 8)
        n_back = rng.randint(3, min(i, 14))
        take = noisy(w[:i], rng) + noisy(w[i - n_back :], rng)
        ref, pos, ok, edits, dropped, kept = run(take)
        total += 1
        found += abs(len(dropped) - n_back) <= 3
        lost += len(coverage(ref, pos, ok, dropped)["lost_positions"])
    print(f"   retakes found {found}/{total}, words wrongly deleted from clean takes {false}, text positions lost {lost}")
    assert found >= 0.9 * total and false == 0


if __name__ == "__main__":
    for name in sys.argv[1:] or [k for k in list(globals()) if k.startswith("test_")]:
        globals()[name]()
        print("ok", name)
