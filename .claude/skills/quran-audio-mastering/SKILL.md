---
name: quran-audio-mastering
description: Clean, edit and master Quran recitation recordings - remove retakes and repeated verses by aligning the recitation to the mushaf text, tighten long silences, reduce noise, remove clicks, add mosque reverb/echo (Ahmed Saeed Mandour style), normalize loudness to -13 LUFS, split by surah, and report every cut for review. Use whenever the user wants to clean, edit, master, split, or add reverb/echo to a Quran recitation, or says things like "نضف التلاوة", "شيل الإعادات", "امسح الآيات المكررة", "ظبط صوت القرآن", "حط صدى / ريفيرب", "قسم السور", even if they only attach an audio file of a recitation.
---

# Quran Audio Mastering

The recording is someone's recitation of the Quran, so losing a verse is far worse than leaving a retake in. The scripts only delete what the alignment proves is recited again, and list anything doubtful for the user. Keep that priority in every decision you make around them.

## Run

Needs Python 3.10+; ffmpeg comes with `imageio-ffmpeg`. Paths below are relative to this skill's folder.

```bash
uv venv --python 3.12 .venv && uv pip install --python .venv/bin/python -r requirements.txt
.venv/bin/python -u scripts/process_quran.py --input "in.mp3" --output "out/final.mp3"
```

The first run downloads the Whisper model from huggingface.co (files come from us.aws.cdn.hf.co; in a restricted network set `HF_HUB_DISABLE_XET=1`). `large-v3` is the default because word accuracy decides how well retakes are found; on a slow CPU use `--model medium`, which took about half the recording's length on 4 cores. Run long recordings in the background.

If the user has not chosen a sound yet, run `--preview` first: it renders the same 40 seconds in every reverb preset (`preview_*.mp3`) in under a minute, without transcription. Send them and let the user choose by ear.

| Need | Option |
|---|---|
| One file per surah, named and tagged | `--split-surahs [--surahs-dir DIR] [--reciter "..."]` |
| Reverb | `--reverb mandour` (default), `mandour-light`, `hall`, `dry` |
| Reciter repeats verses on purpose (mujawwad) | `--retakes review` |
| Calmer pacing between ayat | `--max-pause 1.2 --keep-pause 0.8`, or `--keep-pauses` |
| Known surahs, short or unclear recording | `--surahs 1,78,113` |
| Mastering only | `--no-transcribe` |
| Streaming-style loudness | `--lufs -16` |
| Noise | `--denoise off/light/normal/strong` (default follows the measured noise) |
| Lossless | `--output x.wav` or `.flac` |

## Review with the user

Output folder: the audio, `retakes_report.txt` (Arabic), `retakes_report.json`, `edit_plan.json`, and `review_clips/cut_NNN.mp3` (a few dry seconds around each edit; dry because reverb hides bad joins).

1. Show the contents of `retakes_report.txt` in chat, including warnings, and offer the clips. You cannot hear the result, so do not claim it sounds good; report the measurements and ask the user to listen.
2. Entries under "محتاج قرارك" were not deleted. Ask about them.
3. To apply decisions, set `action` to `delete` or `keep` in `edit_plan.json`, or add `{"start": s, "end": s, "action": "delete"}` in seconds of the original recording, then rerun with `--plan out/edit_plan.json`. The transcript is cached, so this is quick.
4. "كلمات لم يسمعها التفريغ" may be transcription slips. Present them as places to listen to, never as recitation mistakes. This tool does not judge tajweed or memorization.

A run rewrites its own outputs in the output folder; the input is never overwritten.

## How it works

- **Transcription:** each phrase between two pauses is transcribed separately. On a real recitation with 4 planted retakes, transcribing the file in one go made Whisper swallow 3 of them, because it writes the fluent text it expects. Do not merge phrases to save time.
- **Alignment** (`quran_align.py`): Whisper words are matched to the Quran text with a Viterbi search. A retake is the reciter's position moving backwards. This is why similar neighbours (94:5-6, 99:7-8, 109:3-5) are safe, and why retakes inside a segment or spanning several ayat are found. The last complete take is kept; an abandoned last attempt is dropped. Below 60% match nothing is deleted.
- **Not deleted, only reported:** a whole surah recited again, a second take that lacks words the first had, and going back without a pause (normal waqf practice, and the cut would be audible).
- **Cuts** (`audio_dsp.py`): placed inside real silences and joined with a 50 ms equal-power crossfade. Silence is judged relative to each recording's loudness and noise floor, so quiet and noisy files work.
- **Chain:** high-pass 85 Hz, denoise, compressor 2.5:1, reverb, one fixed gain, true-peak limiter. The finished file is measured and corrected. Do not go back to single-pass `loudnorm`: it rides the gain and makes pauses and reverb tails swell.
- **`mandour` values were tuned by the user's ear.** Offer another preset rather than changing them.
- Quran text is Hafs. Other riwayat mostly align, but check the report more carefully.

## After changing the scripts

`python tests/test_align.py` and `python tests/test_pipeline.py` need no model. Each accepts test names, so slow ones can run in parallel.
