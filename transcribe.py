"""Create a Persian word-timestamp transcript from the local source video."""
import argparse
import json
from pathlib import Path

import av
import numpy as np
from faster_whisper import WhisperModel

SAMPLE_RATE = 16_000
CHUNK_SAMPLES = 120 * SAMPLE_RATE


def audio_chunks(source):
    """Decode the original audio in memory, bounded to two minutes per chunk."""
    resampler = av.AudioResampler(format="fltp", layout="mono", rate=SAMPLE_RATE)
    chunk = np.empty(CHUNK_SAMPLES, dtype=np.float32)
    filled = 0
    offset = 0

    def fill(frames):
        nonlocal filled, offset
        for frame in frames:
            samples = frame.to_ndarray()[0]
            while samples.size:
                count = min(samples.size, CHUNK_SAMPLES - filled)
                chunk[filled:filled + count] = samples[:count]
                samples = samples[count:]
                filled += count
                if filled == CHUNK_SAMPLES:
                    yield offset / SAMPLE_RATE, chunk
                    offset += filled
                    filled = 0

    with av.open(str(source)) as media:
        for frame in media.decode(audio=0):
            yield from fill(resampler.resample(frame))
        yield from fill(resampler.resample(None))
    if filled:
        yield offset / SAMPLE_RATE, chunk[:filled]


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--source", type=Path, required=True)
parser.add_argument("--model", required=True, help="Path to a downloaded CTranslate2 model")
parser.add_argument("--out", type=Path, required=True)
parser.add_argument("--resume-from", type=int, default=0, help="Resume at a completed 120-second boundary")
parser.add_argument("--threads", type=int, default=2)
parser.add_argument("--beam-size", type=int, default=3)
parser.add_argument("--only-chunks", type=int, nargs="+", help="Use these 120-second chunk offsets")
args = parser.parse_args()
if not args.source.is_file():
    parser.error(f"Source video not found: {args.source}")
if args.resume_from < 0 or args.resume_from % (CHUNK_SAMPLES // SAMPLE_RATE):
    parser.error("--resume-from must be a nonnegative multiple of 120")
args.out.mkdir(parents=True, exist_ok=True)

model = WhisperModel(
    args.model,
    device="cpu",
    compute_type="int8",
    local_files_only=True,
    cpu_threads=args.threads,
)
rows = []
partial = args.out / "transcript.partial.jsonl"
if args.resume_from:
    for line in partial.read_text(encoding="utf-8").splitlines():
        try:
            row = json.loads(line)
        except json.JSONDecodeError:
            continue
        if row["start"] < args.resume_from:
            rows.append(row)
duration = 0.0
print("Transcribing in two-minute chunks", flush=True)
with partial.open("w", encoding="utf-8", buffering=1) as draft:
    for row in rows:
        draft.write(json.dumps(row, ensure_ascii=False) + "\n")
    for offset, samples in audio_chunks(args.source):
        if offset < args.resume_from:
            continue
        if args.only_chunks and offset not in args.only_chunks:
            if offset > max(args.only_chunks):
                break
            continue
        duration = offset + samples.size / SAMPLE_RATE
        segments, _ = model.transcribe(
            samples,
            language="fa",
            task="transcribe",
            word_timestamps=True,
            vad_filter=True,
            condition_on_previous_text=False,
            beam_size=args.beam_size,
        )
        for seg in segments:
            row = {
                "start": round(offset + seg.start, 3),
                "end": round(offset + seg.end, 3),
                "text": seg.text.strip(),
                "words": [
                    {"start": round(offset + w.start, 3), "end": round(offset + w.end, 3), "text": w.word}
                    for w in (seg.words or [])
                ],
            }
            rows.append(row)
            draft.write(json.dumps(row, ensure_ascii=False) + "\n")
        print(f"{len(rows)} segments through {duration / 60:.1f} min", flush=True)

payload = {
    "source": args.source.name,
    "model": Path(args.model).name,
    "language": "fa",
    "duration": round(duration, 3),
    "chunk_offsets": args.only_chunks,
    "segments": rows,
}
(args.out / "transcript.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
with (args.out / "transcript.raw.fa.md").open("w", encoding="utf-8") as f:
    for row in rows:
        f.write(f"[{row['start']:07.2f}–{row['end']:07.2f}] {row['text']}\n")
print(f"Transcript ready: {len(rows)} segments, {duration:.1f} seconds")
