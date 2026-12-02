"""Independently transcribe and audit all installed clips in the preschool voice index."""

import argparse
import gzip
import hashlib
import importlib.util
import json
import re
import subprocess
import sys
from difflib import SequenceMatcher
from functools import lru_cache
from pathlib import Path

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location(
    "voice", Path(__file__).with_name("generate-preschool-voice.py")
)
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)
SECONDARY_THRESHOLD = 0.95
SENSEVOICE_SHA = "c71f0ce00bec95b07744e116345e33d8cbbe08cef896382cf907bf4b51a2cd51"
SENSEVOICE_TOKENS = "f449eb28dc567533d7fa59be34e2abca8784f771850c78a47fb731a31429a1dc"


def observations(path):
    if not path.exists():
        return {}
    return {r["sha"]: r for r in map(json.loads, path.read_text().splitlines())}


@lru_cache(maxsize=1)
def simplified_chinese():
    from opencc import OpenCC

    return OpenCC("t2s")


def units(text, speaker):
    if speaker == "teacher":
        from pypinyin import lazy_pinyin

        text = simplified_chinese().convert(text)
        return lazy_pinyin("".join(re.findall(r"[\u3400-\u9fffA-Za-z0-9]", text)))
    text = (
        text.lower()
        .replace("colour", "color")
        .replace("harbour", "harbor")
        .replace("grey", "gray")
        .replace("mum", "mom")
        .replace("’", "'")
    )
    for n, name in zip(
        "0123456789",
        [
            "zero",
            "one",
            "two",
            "three",
            "four",
            "five",
            "six",
            "seven",
            "eight",
            "nine",
        ],
    ):
        text = text.replace(n, name)
    return "".join(re.findall(r"[a-z]", text))


def similarity(expected, heard, speaker):
    return round(
        SequenceMatcher(
            a=units(expected, speaker), b=units(heard, speaker), autojunk=False
        ).ratio(),
        3,
    )


def sense_model(folder, language):
    import sherpa_onnx

    for filename, expected in [
        ("model.int8.onnx", SENSEVOICE_SHA),
        ("tokens.txt", SENSEVOICE_TOKENS),
    ]:
        if hashlib.sha256((folder / filename).read_bytes()).hexdigest() != expected:
            raise ValueError("Unexpected ASR model " + filename)
    return sherpa_onnx.OfflineRecognizer.from_sense_voice(
        model=str(folder / "model.int8.onnx"),
        tokens=str(folder / "tokens.txt"),
        language=language,
        num_threads=2,
        use_itn=False,
    )


def recognize(model, path):
    import numpy as np

    pcm = subprocess.check_output(
        [
            voice.FFMPEG,
            "-v",
            "error",
            "-xerror",
            "-i",
            str(path),
            "-ar",
            "16000",
            "-ac",
            "1",
            "-f",
            "f32le",
            "-",
        ]
    )
    samples = np.frombuffer(pcm, "<f4")
    stream = model.create_stream()
    stream.accept_waveform(16000, samples)
    model.decode_stream(stream)
    return stream.result.text


def audit(args):
    pri = observations(voice.CACHE / "asr-receipts.jsonl")
    sec = observations(voice.CACHE / "second-asr.jsonl")
    courses = voice.load_course_data(None)
    expected = {role: voice.phrases(courses, role) for role in voice.ROLES}
    models = {}
    results = {}
    missing = []
    voice.CACHE.mkdir(parents=True, exist_ok=True)
    with (
        (voice.CACHE / "asr-receipts.jsonl").open("a", buffering=1) as first,
        (voice.CACHE / "second-asr.jsonl").open("a", buffering=1) as second,
    ):
        for speaker, mapping in expected.items():
            language = "zh" if speaker == "teacher" else "en"
            db = voice.load_receipts(speaker)
            for phrase in dict.fromkeys(
                part for group in mapping.values() for part in group
            ):
                row = db.get(phrase)
                if not row or not (voice.ROOT / row["url"]).exists():
                    missing.append((speaker, phrase))
                    continue
                sha = row["sha256"]
                spoken = row.get("spoken", phrase)
                if sha not in pri:
                    if args.report_only:
                        missing.append((speaker, phrase))
                        continue
                    if language not in models:
                        models[language] = sense_model(args.model, language)
                    heard = recognize(models[language], voice.ROOT / row["url"])
                    pri[sha] = {
                        "sha": sha,
                        "text": phrase,
                        "speaker": speaker,
                        "asr": heard,
                        "seconds": row["seconds"],
                        "score": similarity(spoken, heard, speaker),
                    }
                    first.write(json.dumps(pri[sha], ensure_ascii=False) + "\n")
                primary = pri[sha]["asr"]
                score = similarity(spoken, primary, speaker)
                if (
                    args.whisper_model
                    and not args.report_only
                    and score < SECONDARY_THRESHOLD
                    and sha not in sec
                ):
                    import mlx_whisper

                    res = mlx_whisper.transcribe(
                        str(voice.ROOT / row["url"]),
                        path_or_hf_repo=str(args.whisper_model),
                        language=language,
                        condition_on_previous_text=False,
                        temperature=0,
                    )
                    sec[sha] = {**pri[sha], "whisper": res["text"]}
                    second.write(json.dumps(sec[sha], ensure_ascii=False) + "\n")
                results[sha] = {"asr": primary, "similarity": score}
                if row.get("targetPinyin") or row.get("pinyin"):
                    results[sha]["checkedPronunciation"] = row.get(
                        "targetPinyin", row.get("pinyin")
                    )
                if args.publish and score < SECONDARY_THRESHOLD and sha not in sec:
                    raise ValueError(
                        f"Second transcription required for {speaker}: {phrase!r}. Supply --whisper-model."
                    )
                if sha in sec:
                    result = sec[sha]["whisper"]
                    results[sha].update(
                        {
                            "whisper": result,
                            "whisperSimilarity": similarity(spoken, result, speaker),
                        }
                    )
    if missing and args.publish:
        raise ValueError(
            f"Missing {len(missing)} active clips / transcripts; first {missing[:2]}"
        )
    if args.publish:
        lessons = {}
        databases = {role: voice.load_receipts(role) for role in voice.ROLES}
        for course in courses:
            lesson = {}
            for role in voice.ROLES:
                mapping = voice.phrases([course], role)
                if not mapping:
                    continue
                hashes = {
                    databases[role][part]["sha256"]
                    for parts in mapping.values()
                    for part in parts
                }
                lesson[role] = {
                    "displayedLines": len(mapping),
                    "distinctClips": len(hashes),
                    "transcribed": sum(h in results for h in hashes),
                    "secondASR": sum("whisper" in results[h] for h in hashes),
                }
            lessons[course["id"]] = lesson
        payload = {
            "courses": lessons,
            "schema": 1,
            "secondaryThreshold": SECONDARY_THRESHOLD,
            "primaryModelSha256": SENSEVOICE_SHA,
            "normalization": "Mandarin pinyin without tone; English normalized letters",
            "clips": results,
        }
        output = voice.ROOT / "scripts/preschool-voice-audit.json.gz"
        tmp = output.with_suffix(".tmp")
        tmp.write_bytes(
            gzip.compress(
                json.dumps(
                    payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")
                ).encode(),
                mtime=0,
            )
        )
        tmp.replace(output)
    print(
        f"{len(results)} unique clips with independent transcripts, {len(missing)} missing, {sum('whisper' in r for r in results.values())} with a second transcript."
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--model", type=Path, default=voice.CACHE / "sensevoice")
    p.add_argument("--whisper-model", type=Path)
    p.add_argument(
        "--report-only", action="store_true", help="Use saved ASR observations"
    )
    p.add_argument(
        "--publish",
        action="store_true",
        help="Write a compact SHA-keyed audit for every current file",
    )
    audit(p.parse_args())
