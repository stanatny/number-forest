"""Slow rushed English preschool prompts with pitch-preserving time stretch."""

import argparse
import fcntl
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
from hashlib import sha256
from pathlib import Path

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location(
    "preschool_voice", Path(__file__).with_name("generate-preschool-voice.py")
)
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)
RATES = {"fanfan": 0.84, "paopao": 0.75}
RECIPE = "question-wpm-1"


def word_count(part):
    return len(re.findall(r"[A-Za-z0-9]+(?:[’'][A-Za-z]+)?", part))


def active_questions(courses, speaker):
    parts = {}
    for course in courses:
        if course["subject"] != "english":
            continue
        for question in course["questions"]:
            for text in (question["prompt"], question.get("listen")):
                if not text:
                    continue
                for part in voice.chunks(text, speaker):
                    parts[part] = word_count(part)
    return parts


def stretch(source, row, duration, role, part, out):
    # WSOLA leaves vocal pitch intact. Use chained, moderate factors for a
    # recording that genuinely needs more than a twofold change of tempo.
    rate = RATES[role]
    target = duration * rate
    factor = min(0.995, row["seconds"] / target)
    for attempt in range(3):
        chain = (
            f"atempo={factor:.8f}"
            if factor >= 0.5
            else f"atempo=0.5,atempo={factor * 2:.8f}"
        )
        subprocess.run(
            [
                voice.FFMPEG,
                "-v",
                "error",
                "-y",
                "-i",
                str(source),
                "-af",
                chain,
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
                str(out),
            ],
            check=True,
        )
        pcm = subprocess.check_output(
            [
                voice.FFMPEG,
                "-v",
                "error",
                "-xerror",
                "-i",
                str(out),
                "-ar",
                "24000",
                "-ac",
                "1",
                "-f",
                "s16le",
                "-",
            ]
        )
        seconds = len(pcm) / 48000
        if duration * 0.985 <= seconds / rate:
            break
        if seconds < 0.2:
            raise ValueError("Empty retimed question: " + part)
        factor *= seconds / target * 0.996
    if seconds / rate < duration * 0.97 or seconds / rate > duration * 1.15:
        raise ValueError(
            f"Unexpected retimed duration for {role}, {part!r}: {seconds / rate:.2f} vs {duration:.2f}"
        )
    h = sha256(out.read_bytes()).hexdigest()
    dest = voice.OUT / role / (h[:20] + ".mp3")
    out.replace(dest)
    return {
        **row,
        "url": dest.relative_to(voice.ROOT).as_posix(),
        "sha256": h,
        "seconds": round(seconds, 4),
        "questionPace": {
            "recipe": RECIPE,
            "sourceSha256": row["sha256"],
            "sourceSeconds": row["seconds"],
            "nativePlaybackRate": rate,
            "tempo": round(factor, 8),
            "words": word_count(part),
        },
    }


def run(complete):
    courses = voice.load_course_data(None)
    folder = voice.CACHE / "paced-questions"
    folder.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        for role, rate in RATES.items():
            with (folder / (role + ".lock")).open("a") as lock:
                fcntl.flock(lock, fcntl.LOCK_EX)
                path = folder / (role + "-receipts.json")
                accepted = json.loads(path.read_text()) if path.exists() else {}
                db = voice.load_receipts(role)
                missing = []
                changed = 0
                for part, words in active_questions(courses, role).items():
                    row = db.get(part)
                    if not row or not (voice.ROOT / row["url"]).is_file():
                        missing.append(part)
                        continue
                    if row.get("storyId") or words < 2:
                        continue
                    expected = words * 60 / (140 if words <= 8 else 135)
                    if words <= 3:
                        expected = max(expected, 1.15)
                    if row.get("questionPace", {}).get("recipe") == RECIPE:
                        continue
                    if row["seconds"] / rate >= min(expected, words * 60 / 145) and (
                        words > 3 or row["seconds"] / rate >= 1.12
                    ):
                        continue
                    source = voice.ROOT / row["url"]
                    if sha256(source.read_bytes()).hexdigest() != row["sha256"]:
                        raise ValueError("Changed source " + part)
                    accepted[part] = stretch(
                        source, row, expected, role, part, Path(tmp) / "paced.mp3"
                    )
                    changed += 1
                    if changed % 32 == 0:
                        voice.atomic_json(path, accepted)
                voice.atomic_json(path, accepted)
                print(
                    role,
                    "retimed",
                    changed,
                    "total in local pacing file",
                    len(accepted),
                    "awaiting source",
                    len(missing),
                    flush=True,
                )
                if complete and missing:
                    raise ValueError(
                        f"{role}: still missing {len(missing)} original questions"
                    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--require-complete", action="store_true")
    run(p.parse_args().require_complete)
