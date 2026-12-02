"""Prepare the two independent English listening assessments at a measured 30–45 seconds."""

import argparse
import importlib.util
import itertools
import json
import re
import subprocess
import sys
import tempfile
from difflib import SequenceMatcher
from hashlib import sha256
from pathlib import Path

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location(
    "preschool_voice", Path(__file__).with_name("generate-preschool-voice.py")
)
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)
ROLES = {"fanfan": 0.84, "paopao": 0.75}
STORIES = {"pre-en-23", "pre-en-24"}
SEGMENT_GAP = 0.26
EXTRA_SENTENCE_PAUSE = 0.95


def words(s):
    return re.findall(
        r"[a-z]+", s.lower().replace("harbour", "harbor").replace("colour", "color")
    )


def cut_points(text, alignment, seconds):
    # Locate each sentence end by matching speech recognition words against the actual script.
    heard = []
    timed = []
    for word, start, end in alignment:
        for token in words(word):
            heard.append(token)
            timed.append((start, end))
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
    source = words(text)
    matcher = SequenceMatcher(a=source, b=heard, autojunk=False)
    if matcher.ratio() < 0.85:
        raise ValueError(f"Review the recording before pacing {text!r}: {heard}")
    matches = {
        i + k: j + k for i, j, n in matcher.get_matching_blocks() for k in range(n)
    }
    cuts = [0.0]
    index = 0
    for sentence in sentences[:-1]:
        index += len(words(sentence))
        if index - 1 not in matches or index not in matches:
            raise ValueError("Review the sentence boundary after " + sentence)
        left, right = timed[matches[index - 1]][1], timed[matches[index]][0]
        cuts.append(max(cuts[-1], min(seconds, (left + right) / 2)))
    return cuts + [seconds]


def render_part(row, points, speed, pause, add_final_pause, role, scratch):
    filters = []
    labels = []
    for i, (start, end) in enumerate(itertools.pairwise(points)):
        chain = (
            f"atempo={speed:.8f}"
            if speed >= 0.5
            else f"atempo=0.5,atempo={speed * 2:.8f}"
        )
        filters.append(
            f"[0:a]atrim=start={start:.6f}:end={end:.6f},asetpts=PTS-STARTPTS,{chain}[p{i}]"
        )
        labels.append(f"[p{i}]")
        if i < len(points) - 2 or add_final_pause:
            filters.append(f"anullsrc=r=24000:cl=mono:d={pause:.6f}[g{i}]")
            labels.append(f"[g{i}]")
    filters.append("".join(labels) + f"concat=n={len(labels)}:v=0:a=1[out]")
    if row.get("pacing"):
        raise ValueError(
            "Generate or supply the unpaced source before retiming a story."
        )
    raw = voice.ROOT / row["url"]
    if sha256(raw.read_bytes()).hexdigest() != row["sha256"]:
        raise ValueError("Unexpected source bytes: " + str(raw))
    tmp = scratch / "paced.mp3"
    subprocess.run(
        [
            voice.FFMPEG,
            "-v",
            "error",
            "-y",
            "-i",
            str(raw),
            "-filter_complex",
            ";".join(filters),
            "-map",
            "[out]",
            "-ar",
            "24000",
            "-ac",
            "1",
            "-map_metadata",
            "-1",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "48k",
            str(tmp),
        ],
        check=True,
    )
    data = subprocess.check_output(
        [voice.FFMPEG, "-v", "error", "-xerror", "-i", str(tmp), "-f", "s16le", "-"]
    )
    if not data:
        raise ValueError("Empty story clip")
    sha = sha256(tmp.read_bytes()).hexdigest()
    target = voice.OUT / role / (sha[:20] + ".mp3")
    tmp.replace(target)
    return {
        **row,
        "url": target.relative_to(voice.ROOT).as_posix(),
        "sha256": sha,
        "seconds": round(len(data) / 48000, 4),
        "pacing": {
            "sourceSha256": row["sha256"],
            "sourceSeconds": row["seconds"],
            "cutPoints": points,
            "tempo": speed,
            "extraPauseSeconds": pause,
            "nativePlaybackRate": ROLES[role],
        },
    }


def prepare(courses, source_dir, alignment_file, asr_model):
    alignments = json.loads(alignment_file.read_text()) if alignment_file else {}
    report = {s: {} for s in ROLES}
    for speaker, rate in ROLES.items():
        db = json.loads((source_dir / (speaker + "-receipts.json")).read_text())
        for course in courses:
            if course["id"] not in STORIES:
                continue
            text = next(q["listen"] for q in course["questions"] if q.get("listen"))
            parts = voice.chunks(text, speaker)
            durations = [db[part]["seconds"] for part in parts]
            boundaries = []
            for part in parts:
                row = db[part]
                if row["sha256"] not in alignments:
                    import mlx_whisper

                    result = mlx_whisper.transcribe(
                        str(voice.ROOT / row["url"]),
                        path_or_hf_repo=asr_model,
                        language="en",
                        word_timestamps=True,
                        condition_on_previous_text=False,
                        temperature=0,
                    )
                    alignments[row["sha256"]] = [
                        (w["word"], float(w["start"]), float(w["end"]))
                        for s in result["segments"]
                        for w in s["words"]
                    ]
                boundaries.append(
                    cut_points(part, alignments[row["sha256"]], row["seconds"])
                )
            gaps = sum(len(points) - 1 for points in boundaries) - 1
            target = min(
                41.0,
                max(31.5, len(words(text)) * 60 / 108 + gaps * EXTRA_SENTENCE_PAUSE),
            )
            natural_gaps = (len(parts) - 1) * SEGMENT_GAP
            speed = sum(durations) / (
                rate * (target - gaps * EXTRA_SENTENCE_PAUSE - natural_gaps)
            )
            with tempfile.TemporaryDirectory(dir=voice.CACHE) as temp:
                for i, part in enumerate(parts):
                    entry = render_part(
                        db[part],
                        boundaries[i],
                        speed,
                        EXTRA_SENTENCE_PAUSE * rate,
                        i < len(parts) - 1,
                        speaker,
                        Path(temp),
                    )
                    entry["storyId"] = course["id"]
                    report[speaker][part] = entry
            duration = (
                sum(report[speaker][p]["seconds"] for p in parts) / rate + natural_gaps
            )
            if not 30 <= duration <= 45:
                raise ValueError(
                    f"Story duration {duration:.2f} outside the listening target"
                )
            print(course["id"], speaker, round(duration, 2), "seconds", flush=True)
    voice.atomic_json(voice.ROOT / "scripts/preschool-listening-stories.json", report)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--sources", type=Path, help="Reuse raw story receipts from this directory"
    )
    p.add_argument(
        "--model",
        type=Path,
        default=Path(".local/tts-research/models/qwen3-1.7b-base-8bit"),
    )
    p.add_argument(
        "--alignment",
        type=Path,
        help="Optional verified word timestamps, keyed by unprocessed file SHA-256",
    )
    p.add_argument("--asr-model", default=".local/tts-research/models/whisper-small")
    a = p.parse_args()
    courses = voice.load_course_data(None)
    sources = a.sources
    if sources is None:
        sources = voice.CACHE / "raw-listening-stories"
        lines = []
        for c in courses:
            if c["id"] in STORIES:
                cue = next(q["listen"] for q in c["questions"] if q.get("listen"))
                lines.append(
                    {
                        "id": c["id"],
                        "subject": "english",
                        "pages": [],
                        "transfer": "",
                        "questions": [{"listen": cue, "options": []}],
                    }
                )
        for speaker in ROLES:
            voice.generate(
                lines,
                speaker,
                a.model,
                4,
                None,
                cache=sources,
                output=sources / "audio",
                published=False,
            )
    prepare(courses, sources, a.alignment, a.asr_model)
