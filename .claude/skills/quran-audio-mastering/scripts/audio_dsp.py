"""Audio side: level analysis, silence-accurate cutting, and mastering.

Audio lives on disk as raw 44.1 kHz stereo float32 and is read through np.memmap, so hour-long
recordings do not have to fit in memory.
"""

import re
import shutil
import subprocess
from pathlib import Path

import numpy as np

SR = 44100
CH = 2
HOP = 441  # 10 ms
RAW = ["-f", "f32le", "-ar", str(SR), "-ac", str(CH)]
WORK_LUFS = -20.0  # every recording is analysed as if it had this loudness

# Tuned by ear for the Ahmed Saeed Mandour style: do not "improve" without the user listening.
MANDOUR = (
    "asplit=2[dry][wet];"
    "[wet]aecho=0.75:0.70:31|59|97|149|211|293|401|541|701:0.62|0.55|0.48|0.41|0.34|0.27|0.20|0.14|0.09,"
    "aecho=0.8:0.75:210|420|630:0.45|0.25|0.12,"
    "highpass=f=180,lowpass=f=4800[rev];"
    "[dry][rev]amix=inputs=2:weights={dry} {wet}:normalize=0"
)
PRESETS = {
    "mandour": "الصدى والريفيرب الأصلي (56% جاف / 44% مبلل)",
    "mandour-light": "نفس الطابع بصدى أخف (72% / 28%)",
    "hall": "ريفيرب مسجد ناعم بدون تكرار صدى مسموع",
    "dry": "بدون ريفيرب",
}


def find_ffmpeg() -> str:
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        exe = shutil.which("ffmpeg")
        if not exe:
            raise SystemExit("ffmpeg not found: pip install imageio-ffmpeg")
        return exe


FFMPEG = None


def ff(*args, **kw) -> subprocess.CompletedProcess:
    global FFMPEG
    FFMPEG = FFMPEG or find_ffmpeg()
    p = subprocess.run([FFMPEG, "-hide_banner", "-nostdin", "-y", *map(str, args)], capture_output=True, **kw)
    if p.returncode:
        raise SystemExit("ffmpeg failed:\n" + p.stderr.decode("utf-8", "replace")[-1500:])
    return p


def decode(src: Path, raw: Path) -> np.memmap:
    ff("-v", "error", "-i", src, "-vn", *RAW, raw)
    return open_raw(raw)


def open_raw(raw: Path) -> np.memmap:
    return np.memmap(raw, dtype=np.float32, mode="r").reshape(-1, CH)


def loudness(inp: list) -> dict:
    """Integrated loudness, loudness range and true peak (EBU R128)."""
    err = ff(*inp, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-").stderr.decode("utf-8", "replace")
    tail = err[err.rfind("Summary:") :]

    def grab(pat):
        m = re.search(pat, tail)
        return float(m.group(1)) if m and "inf" not in m.group(1) else -99.0

    return {"lufs": grab(r"I:\s+(\S+) LUFS"), "lra": grab(r"LRA:\s+(\S+) LU"), "peak": grab(r"Peak:\s+(\S+) dBFS")}


class Levels:
    """10 ms loudness envelope plus a silence threshold that fits this recording.

    A fixed threshold deletes recitation from quiet recordings and finds no pauses in noisy ones,
    so levels are taken relative to the recording's own loudness and noise floor.
    """

    def __init__(self, audio: np.ndarray, lufs: float):
        self.gain_db = float(np.clip(WORK_LUFS - lufs, -30, 40))
        n = len(audio) // HOP
        power = np.empty(n, dtype=np.float32)
        for a in range(0, n, 6000):
            b = min(n, a + 6000)
            x = np.asarray(audio[a * HOP : b * HOP]).reshape(b - a, -1)
            power[a:b] = np.mean(x * x, axis=1)
        smooth = np.convolve(power, np.ones(5) / 5, mode="same")  # 50 ms, so a breath spike is not speech
        self.db = 10 * np.log10(np.maximum(smooth, 1e-12)) + self.gain_db
        real = self.db[self.db > -85]
        self.noise = float(np.percentile(real, 3)) if len(real) else -85.0
        self.thresh = float(np.clip(self.noise + 6, -38, -28))
        self.noisy = self.noise > -34
        self.silent = self.db <= self.thresh
        self.refresh()

    def refresh(self) -> None:
        d = np.diff(np.concatenate([[0], self.silent.astype(np.int8), [0]]))
        self.regions = np.stack([np.flatnonzero(d == 1), np.flatnonzero(d == -1)], axis=1) * HOP / SR

    def silence_between(self, a: float, b: float, min_len: float = 0.12):
        """Longest silence touching [a, b] seconds, or None if the reciter did not stop there."""
        r = self.regions
        hit = r[(r[:, 1] > a) & (r[:, 0] < b)]
        hit = hit[(hit[:, 1] - hit[:, 0]) >= min_len]
        if not len(hit):
            return None
        s = hit[np.argmax(hit[:, 1] - hit[:, 0])]
        return float(s[0]), float(s[1])

    def phrases(self, dur: float, min_pause: float = 0.3, max_len: float = 28.0) -> list[tuple[float, float]]:
        """Stretches of speech between pauses, each at most max_len seconds (Whisper's window is 30 s)."""
        pauses = [(s, e) for s, e in self.regions.tolist() if e - s >= min_pause]
        edges = [0.0] + [x for p in pauses for x in p] + [dur]
        out = []

        def add(a, b):
            if b - a <= max_len:
                out.append((a, b))
                return
            # No pause long enough: split at the quietest moment of the middle part.
            i0, i1 = int((a + (b - a) * 0.3) * SR / HOP), int((a + (b - a) * 0.7) * SR / HOP)
            m = (i0 + int(self.db[i0:i1].argmin())) * HOP / SR
            add(a, m)
            add(m, b)

        for a, b in zip(edges[::2], edges[1::2]):
            if b - a >= 0.25:
                add(a, b)
        return out

    def isolated_clicks(self, words: list[dict], max_len=0.35, min_sil=0.60) -> list[tuple[float, float]]:
        """Short bursts alone inside a long silence. Anything the transcript heard as a word is not a click."""
        r, out = self.regions, []
        starts = np.array([w["start"] for w in words]) if words else np.zeros(0)
        ends = np.array([w["end"] for w in words]) if words else np.zeros(0)
        for (s0, e0), (s1, e1) in zip(r[:-1], r[1:]):
            if s1 - e0 <= max_len and e0 - s0 >= min_sil and e1 - s1 >= min_sil:
                if len(starts) and np.any((starts < s1) & (ends > e0) & (ends - starts < 1.0)):
                    continue
                out.append((float(e0) - 0.03, float(s1) + 0.03))
        for a, b in out:
            self.silent[max(0, int(a * SR / HOP)) : int(b * SR / HOP) + 1] = True
        if out:
            self.refresh()
        return out


def render(audio: np.ndarray, keeps: list[tuple[float, float]], clicks, gain_db: float, out: Path, fade_s: float = 0.05) -> list[float]:
    """Write the kept spans joined with equal-power crossfades. Returns each span's start time in the output."""
    g = 10 ** (gain_db / 20)
    starts, written, tail = [], 0, None
    with out.open("wb") as f:

        def put(x):
            nonlocal written
            f.write(x.astype(np.float32).tobytes())
            written += len(x)

        for i, (a, b) in enumerate(keeps):
            s, e = max(0, int(a * SR)), min(len(audio), int(b * SR))
            if e <= s:
                starts.append(written / SR)
                continue
            starts.append((written) / SR)
            last = i == len(keeps) - 1
            for c0 in range(s, e, SR * 30):
                c1 = min(e, c0 + SR * 30)
                x = np.array(audio[c0:c1]) * g
                for ca, cb in clicks:
                    k0, k1 = int(ca * SR), int(cb * SR)
                    if k1 > c0 and k0 < c1:
                        # Duck to -40 dB with 10 ms ramps instead of digital zero, which sounds like a dropout.
                        t = np.arange(c0, c1)
                        env = np.clip(np.minimum(t - k0, k1 - t) / (0.01 * SR), 0, 1)
                        x *= (1 - 0.99 * env)[:, None].astype(np.float32)
                if tail is not None:
                    n = min(len(tail), len(x))
                    th = np.linspace(0, np.pi / 2, n, dtype=np.float32)[:, None]
                    x[:n] = tail[:n] * np.cos(th) + x[:n] * np.sin(th)
                    tail = None
                if c1 == e and not last:
                    n = min(int(fade_s * SR), len(x) // 2)
                    put(x[: len(x) - n])
                    tail = x[len(x) - n :]
                else:
                    put(x)
        if tail is not None:
            put(tail)
    return starts


def clean(raw_in: Path, raw_out: Path, levels: Levels, denoise: str, tail_s: float) -> str:
    """High-pass, noise reduction, compression; appends room for the reverb tail."""
    snr = WORK_LUFS - levels.noise
    nr = {"off": 0, "light": 6, "normal": 12, "strong": 20}.get(denoise)
    if nr is None:  # auto: clean recordings lose more to denoising than they gain
        nr = 0 if snr > 50 else 6 if snr > 38 else 12
    chain = ["highpass=f=85"]
    if nr:
        chain.append(f"afftdn=nr={nr}:nf={np.clip(levels.noise, -80, -20):.0f}")
    chain.append("acompressor=threshold=-18dB:ratio=2.5:attack=15:release=180:makeup=2")
    if tail_s:
        chain.append(f"apad=pad_dur={tail_s}")
    ff("-v", "error", *RAW, "-i", raw_in, "-af", ",".join(chain), *RAW, raw_out)
    return f"nr={nr}dB, SNR≈{snr:.0f}dB"


def hall_ir(seconds: float = 2.4, predelay: float = 0.028) -> np.ndarray:
    """Synthetic mosque-like response: dense stereo noise whose highs die out faster than its lows."""
    from scipy.signal import butter, sosfilt

    rng = np.random.default_rng(114)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = np.zeros((n, CH))
    for lo, hi, rt in [(180, 500, 2.3), (500, 1500, 2.0), (1500, 3500, 1.5), (3500, 7000, 0.9)]:
        sos = butter(2, [lo, hi], btype="band", fs=SR, output="sos")
        ir += sosfilt(sos, rng.standard_normal((n, CH)), axis=0) * (10 ** (-3 * t / rt))[:, None]
    ir *= np.clip(t / 0.02, 0, 1)[:, None]
    ir = np.concatenate([np.zeros((int(predelay * SR), CH)), ir])
    return ir / np.sqrt(np.sum(ir**2, axis=0))


def reverb(raw_in: Path, raw_out: Path, preset: str) -> None:
    if preset.startswith("mandour"):
        dry, wet = (0.56, 0.44) if preset == "mandour" else (0.72, 0.28)
        ff("-v", "error", *RAW, "-i", raw_in, "-filter_complex", MANDOUR.format(dry=dry, wet=wet), *RAW, raw_out)
    elif preset == "hall":
        from scipy.signal import fftconvolve

        x, ir = open_raw(raw_in), hall_ir()
        carry = np.zeros((len(ir) - 1, CH))
        with raw_out.open("wb") as f:
            for a in range(0, len(x), SR * 20):
                blk = np.array(x[a : a + SR * 20])
                y = fftconvolve(blk, ir, axes=0)
                y[: len(carry)] += carry
                carry = y[len(blk) :]
                f.write((blk + 0.32 * y[: len(blk)]).astype(np.float32).tobytes())
    else:
        shutil.copyfile(raw_in, raw_out)


CODECS = {".mp3": ["-c:a", "libmp3lame"], ".m4a": ["-c:a", "aac"], ".wav": ["-c:a", "pcm_s24le"], ".flac": ["-c:a", "flac"]}


def finalize(raw_in: Path, out: Path, target: float, ceiling: float, bitrate: str, tags: dict, fade_out: float) -> dict:
    """One fixed gain plus a true-peak limiter, then measure the finished file and correct.

    Single-pass loudnorm rides the gain all the time, which makes pauses and reverb tails swell.
    """
    dur = raw_in.stat().st_size / (4 * CH * SR)
    gain = target - loudness([*RAW, "-i", raw_in])["lufs"]
    limit = ceiling
    codec = CODECS.get(out.suffix.lower())
    if codec is None:
        raise SystemExit(f"Unsupported output type {out.suffix}; use {', '.join(CODECS)}")
    if out.suffix.lower() in (".mp3", ".m4a"):
        codec = [*codec, "-b:a", bitrate]
    meta = [y for k, v in tags.items() if v for y in ("-metadata", f"{k}={v}")]
    if out.suffix.lower() == ".mp3":
        meta += ["-id3v2_version", "3"]
    tmp = out.with_name(f".{out.stem}.part{out.suffix}")
    for _ in range(4):
        af = (f"volume={gain:.2f}dB,aresample={SR * 4},alimiter=limit={10 ** (limit / 20):.5f}:attack=5:release=80:level=false,"
              f"aresample={SR}")
        if fade_out:
            af += f",afade=t=out:st={max(0, dur - fade_out):.3f}:d={fade_out}"
        ff("-v", "error", *RAW, "-i", raw_in, "-af", af, *codec, *meta, tmp)
        got = loudness(["-i", tmp])
        over, off = got["peak"] - ceiling, target - got["lufs"]
        if over <= 0.1 and abs(off) <= 0.3:
            break
        if over > 0.1:
            limit -= over + 0.05
        gain += off
    tmp.replace(out)
    got["duration"] = dur
    return got
