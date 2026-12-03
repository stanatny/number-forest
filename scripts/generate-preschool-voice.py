"""Render the preschool teacher and two English companions in restartable, offline batches."""

import argparse
import fcntl
import gzip
import hashlib
import importlib.metadata
import importlib.util
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/preschool"
CACHE = ROOT / ".local/preschool-voice"
CAST = json.loads((ROOT / "scripts/language-cast.json").read_text())["companions"]
PRONUNCIATION = json.loads((ROOT / "scripts/preschool-pronunciation.json").read_text())
ROLES = ("teacher", "fanfan", "paopao")
PROFILE = "whole-utterance-1"
STYLE = "用温暖清楚的标准普通话，像亲切的儿童老师一样自然地说话。不要拖长音节。"
FFMPEG = os.environ.get("FFMPEG_BIN", "ffmpeg")
FILTER = (
    "silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.06,"
    "areverse,silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.12,areverse,"
    "loudnorm=I=-18:TP=-2:LRA=7"
)
sys.dont_write_bytecode = True


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def load_course_data(path):
    if path:
        return json.loads(path.read_text())
    return json.loads(
        subprocess.check_output(
            ["node", "scripts/preschool-voice-corpus.cjs"], cwd=ROOT
        )
    )


def lesson_lines(c):
    # Prioritize listening passages, including shared stories within an assessment.
    questions = [*c["questions"], *c.get("previousQuestions", []), *c.get("workshopQuestions", {}).values()]
    for q in questions:
        if q.get("listen"):
            yield q["listen"]
    for p in [*c["pages"], *c.get("reading", [])]:
        yield p["text"]
    for q in questions:
        for k in ("prompt", "spokenPrompt", "explain", "passage"):
            if q.get(k):
                yield q[k]
        if q.get("bay", {}).get("example"):
            yield q["bay"]["example"]["line"]
        yield from q["options"]
        yield from q.get("operationCues", [])
        if q.get("reasoning"):
            yield q["reasoning"]["spoken"]
    yield c["transfer"]


def mandarin_number(match):
    raw = match[0]
    n = int(raw)
    digits = "零一二三四五六七八九"
    if len(raw) > 1 and raw[0] == "0" or n >= 1000:
        return "".join(digits[int(char)] for char in raw)
    hundreds, rem = divmod(n, 100)
    tens, ones = divmod(rem, 10)
    out = (digits[hundreds] + "百") if hundreds else ""
    if tens:
        out += (digits[tens] if tens > 1 or hundreds else "") + "十"
    elif hundreds and ones:
        out += "零"
    if ones or not out:
        out += digits[ones]
    return out


def chunks(text, speaker):
    text = str(text).strip()
    text = PRONUNCIATION.get(speaker, {}).get(text, text)
    if speaker == "teacher":
        for src, spoken in [
            ("×", "乘"),
            ("÷", "除以"),
            ("＝", "等于"),
            ("=", "等于"),
            ("＋", "加"),
            ("+", "加"),
            ("−", "减"),
            ("－", "减"),
            ("＞", "大于"),
            ("＜", "小于"),
            ("□", "方框"),
        ]:
            text = text.replace(src, spoken)
        text = re.sub(r"(?<=\d)\s*-\s*(?=\d)", "减", text)
        text = re.sub(
            r"(?<![0-9])2(?=个|只|捆|座|枚|盒|颗|条|种|张|组|盘|边|次|份|本|袋|堆|行|列|块|位|人|排|格|面|辆|根|克|顶)",
            "两",
            text,
        )
        if re.fullmatch(r"[0-9](?:·[0-9])+", text):
            digits = "零一二三四五六七八九"
            return [
                "密码，" + "、".join(digits[int(n)] for n in text.split("·")) + "。"
            ]
        if re.fullmatch(r"[0-9]", text):
            text = "数字" + text
        text = re.sub(r"[0-9]+", mandarin_number, text)
        text = re.sub(r"(?<=[\u3400-\u9fff])\s+(?=[\u3400-\u9fff])", "", text)
        if text == "月":
            text = "月亮的月。"
        limit = 48
    else:
        z_name = "zed" if speaker == "fanfan" else "zee"
        if re.fullmatch(r"[A-Za-z]", text):
            name = z_name if text.lower() == "z" else text.upper()
            return [
                "The "
                + ("capital" if text.isupper() else "lowercase")
                + " letter "
                + name
                + "."
            ]

        # Print on tickets and signs is often in capitals; these are whole words.
        if re.fullmatch(r"[A-Z]{2,}", text):
            return ["The word " + text.lower() + "."]
        text = re.sub(r"\b[A-Z]{2,}\b", lambda m: m[0].lower(), text)

        # English typography conveys case visually. Preserve that distinction when spoken.
        def read_pair(match):
            upper, link, lower = match.groups()
            if lower == "a" and upper != "A" and len(text) > len(match[0]):
                return match[0]
            return "capital " + upper + " " + link + " lowercase " + lower.upper()

        text = re.sub(r"\b([A-Z]) (and|goes with|matches) ([a-z])\b", read_pair, text)
        text = re.sub(r"\b[Zz]\b", z_name, text)
        limit = 145
    if len(text) <= limit:
        return [text]
    pieces = re.findall(r'[^。！？.!?]+[。！？.!?]*[”’"]?|[。！？.!?]+', text)
    if speaker == "teacher":
        # Long lists of multiplication facts are one printed sentence. Respect their
        # spoken clause breaks so a capped generation never truncates the last facts.
        pieces = [
            clause
            for sentence in pieces
            for clause in (
                re.findall(r"[^，；、]+[，；、]*", sentence)
                if len(sentence) > limit
                else [sentence]
            )
        ]
    packed = []
    for part in pieces:
        part = part.strip()
        if not part:
            continue
        sep = "" if speaker == "teacher" else " "
        if packed and len(packed[-1]) + len(part) + len(sep) <= limit:
            packed[-1] += sep + part
        else:
            packed.append(part)
    return packed or [text]


def phrases(courses, speaker):
    mapping = {}
    for c in courses:
        if (c["subject"] == "english") == (speaker == "teacher"):
            continue
        for line in lesson_lines(c):
            key = str(line).strip()
            if key:
                mapping.setdefault(key, chunks(key, speaker))
    return mapping


def reference(speaker):
    if speaker == "teacher":
        return {"voice": "Serena", "style": STYLE}
    ref = CAST[speaker]["reference"]
    src = ROOT / "scripts/language-voice-references" / ref["file"]
    if hashlib.sha256(src.read_bytes()).hexdigest() != ref["sha256"]:
        raise ValueError("Reference mismatch for " + speaker)
    return {
        "ref": ref["sha256"],
        "text": ref["text"],
        "locale": CAST[speaker]["locale"],
    }


def atomic_json(path, value):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
    tmp.replace(path)


def dbpath(speaker, cache=CACHE):
    return cache / (speaker + "-receipts.json")


def reviewed_mandarin():
    # Dedicated single-utterance checks include identified tones and polyphonic words.
    records = {}
    for filename in (
        "preschool-mandarin-retakes.json",
        "preschool-mandarin-polyphones.json",
    ):
        path = ROOT / "scripts" / filename
        if path.is_file():
            records.update(json.loads(path.read_text()))
    return records


def reviewed_recordings(speaker):
    if speaker == "teacher":
        return reviewed_mandarin()
    path = ROOT / "scripts/preschool-english-retakes.json"
    return json.loads(path.read_text()).get(speaker, {})


def load_receipts(speaker, cache=CACHE, published=True):
    path = dbpath(speaker, cache)
    saved = ROOT / "scripts/preschool-voice-receipts.json.gz"
    accepted = (
        json.loads(gzip.decompress(saved.read_bytes()))["receipts"][speaker]
        if published and saved.exists()
        else {}
    )
    if published:
        # Independent QA batches (e.g. an assessment audition) can be rendered
        # while the full corpus is running. Completed main-batch receipts win.
        for batch in sorted(
            (cache / "supplemental").glob("*/" + speaker + "-receipts.json")
        ):
            accepted.update(json.loads(batch.read_text()))
    if path.exists():
        accepted.update(json.loads(path.read_text()))
    paced = cache / "paced-questions" / (speaker + "-receipts.json")
    if published and paced.exists():
        for text, reading in json.loads(paced.read_text()).items():
            source = accepted.get(text, {})
            compatible = source.get("sha256") in (
                reading["questionPace"]["sourceSha256"],
                reading["sha256"],
            )
            if compatible and (ROOT / reading["url"]).exists():
                accepted[text] = reading
    story_manifest = ROOT / "scripts/preschool-listening-stories.json"
    if published and story_manifest.exists():
        # The two assessment recordings use verified, pitch-preserved sentence pauses.
        # Apply their accepted render after scratch entries from an earlier raw batch.
        accepted.update(json.loads(story_manifest.read_text()).get(speaker, {}))
    if published:
        accepted.update(reviewed_recordings(speaker))
    return accepted


def encode(raw, sr, dest, work):
    import numpy as np
    import soundfile as sf

    wave = np.asarray(raw)
    if not wave.size or not np.isfinite(wave).all():
        raise ValueError("Invalid waveform")
    wav = work / "new.wav"
    mp3 = work / "new.mp3"
    sf.write(wav, wave, sr, subtype="PCM_16")
    subprocess.run(
        [
            FFMPEG,
            "-nostdin",
            "-v",
            "error",
            "-y",
            "-i",
            str(wav),
            "-af",
            FILTER,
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
            str(mp3),
        ],
        check=True,
    )
    decoded = np.frombuffer(
        subprocess.check_output(
            [
                FFMPEG,
                "-nostdin",
                "-v",
                "error",
                "-xerror",
                "-i",
                str(mp3),
                "-f",
                "f32le",
                "-",
            ]
        ),
        "<f4",
    )
    seconds = len(decoded) / 24000
    if not (
        0.16 < seconds < 45
        and np.isfinite(decoded).all()
        and 0.02 < np.max(np.abs(decoded)) <= 1
    ):
        raise ValueError("Invalid encoded voice " + str(dest))
    sha = hashlib.sha256(mp3.read_bytes()).hexdigest()
    dest = dest / (sha[:20] + ".mp3")
    if dest.exists() and hashlib.sha256(dest.read_bytes()).hexdigest() != sha:
        raise ValueError("Unexpected hash collision")
    mp3.replace(dest)
    return {
        "url": dest.relative_to(ROOT).as_posix(),
        "seconds": round(seconds, 3),
        "sha256": sha,
    }


def natural_duration(speaker, text, seconds):
    if speaker != "teacher":
        words = re.findall(r"[A-Za-z]+(?:[’'][A-Za-z]+)?|[0-9]+", text)
        # The child voice references are conversational. Long looping alphabet
        # names in an otherwise short line can still fit the model's token cap.
        return 0.10 * len(words) < seconds <= 0.75 + 0.62 * len(words)
    # A few isolated words can turn into drawn-out singing or repeated syllables.
    # Keep more room for punctuation and instructional pauses in a full sentence.
    syllables = len(re.findall(r"[\u3400-\u9fffA-Za-z0-9]", text))
    pauses = min(6, sum(text.count(mark) for mark in "，。；！？：、"))
    return seconds <= 1.0 + 0.40 * syllables + 0.12 * pauses


def generate(
    courses,
    speaker,
    model_dir,
    batch_size,
    limit,
    *,
    cache=CACHE,
    output=OUT,
    published=True,
    replay=None,
):
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

    ref = reference(speaker)
    mp3dir = output / speaker
    mp3dir.mkdir(parents=True, exist_ok=True)
    cache.mkdir(parents=True, exist_ok=True)
    mapping = phrases(courses, speaker)
    parts = list(dict.fromkeys(piece for group in mapping.values() for piece in group))
    db = load_receipts(speaker, cache, published)
    with (model_dir / "model.safetensors").open("rb") as fp:
        weights = hashlib.file_digest(fp, "sha256").hexdigest()
    engine = importlib.metadata.version("mlx-audio")
    fingerprint = digest(
        json.dumps([PROFILE, engine, weights, ref, FILTER, FFMPEG], sort_keys=True)
    )
    atomic_json(
        cache / (speaker + "-profile.json"),
        {
            "fingerprint": fingerprint,
            "modelWeightsSha256": weights,
            "mlxAudio": engine,
            "ffmpeg": subprocess.check_output(
                [FFMPEG, "-version"], text=True
            ).splitlines()[0],
            "normalization": FILTER,
            "sampleRate": 24000,
            "channels": 1,
            "bitRate": 48000,
            "sampling": {
                "temperature": 0.5 if speaker == "teacher" else 0.7,
                "isolatedRetakeTemperature": 0.35 if speaker == "teacher" else 0.7,
                "maxCodecTokens": 260,
            },
        },
    )
    pending = []
    for part in parts:
        row = db.get(part, {})
        path = ROOT / row.get("url", "")
        if (
            row.get("profile") == fingerprint
            and path.is_file()
            and natural_duration(speaker, part, row["seconds"])
            and hashlib.sha256(path.read_bytes()).hexdigest() == row["sha256"]
        ):
            continue
        pending.append(part)
    if limit is not None:
        pending = pending[:limit]
    if replay is not None:
        pending = list(replay)
        batch_size = len(pending)
    print(f"{speaker}: {len(parts)} unique clips, {len(pending)} to render", flush=True)
    if not pending:
        return
    model = load_model(str(model_dir))
    if speaker == "teacher":
        if (
            model.config.tts_model_type != "custom_voice"
            or not json.loads((model_dir / "config.json").read_text())["talker_config"][
                "spk_is_dialect"
            ].get("serena")
            is False
        ):
            raise ValueError("Standard Mandarin Serena preset required")
        spec = importlib.util.spec_from_file_location(
            "forest", ROOT / "scripts/generate-voice.py"
        )
        g = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(g)
        g.install_whole_utterance_decoder(model)
    else:
        if (
            weights
            != "b965c581ccf6aa852a4124feeb7a8a111542ee7b213139368b4cc7ba7fd4728b"
            or model.config.tts_model_type != "base"
        ):
            raise ValueError("Expected the approved reference-cloning model")
    # Equal-length batches keep single-word options independent of story-length clips.
    if replay is None:
        pending.sort(key=len)
    plan_dir = cache / "batch-plans"
    plan_dir.mkdir(parents=True, exist_ok=True)
    failures = []
    reviewed = reviewed_recordings(speaker)
    with tempfile.TemporaryDirectory(dir=cache) as tmp:
        for i in range(0, len(pending), batch_size):
            batch = pending[i : i + batch_size]
            batch_digest = digest(json.dumps(batch, ensure_ascii=False))
            plan_file = plan_dir / (batch_digest + ".json")
            if not plan_file.exists():
                atomic_json(plan_file, batch)
            seed = 43
            mx.random.seed(seed)
            opts = {
                "texts": batch,
                "max_tokens": 260,
                "temperature": 0.5 if speaker == "teacher" else 0.7,
                "stream": False,
                "lang_code": "Chinese" if speaker == "teacher" else "English",
            }
            if speaker == "teacher":
                opts.update(
                    voices=["Serena"] * len(batch), instructs=[STYLE] * len(batch)
                )
            else:
                opts.update(
                    ref_audio=str(
                        ROOT
                        / "scripts/language-voice-references"
                        / CAST[speaker]["reference"]["file"]
                    ),
                    ref_text=ref["text"],
                )
            started = time.monotonic()
            results = list(model.batch_generate(**opts))
            by_index = {v.sequence_idx: v for v in results}
            if len(by_index) != len(results) or not set(by_index).issubset(
                range(len(batch))
            ):
                raise ValueError("Unexpected batch sequence indexes")
            retakes = {}
            for j, part in enumerate(batch):
                v = by_index.get(j)
                cap = (
                    min(260, max(75, len(model.tokenizer.encode(part)) * 6))
                    if speaker != "teacher"
                    else 260
                )
                approved = reviewed.get(part)
                if approved:
                    mx.random.seed(approved["seed"])
                    cast_settings = (
                        dict(voice="Serena", instruct=approved["instruct"])
                        if speaker == "teacher"
                        else dict(ref_audio=opts["ref_audio"], ref_text=opts["ref_text"])
                    )
                    regenerated = list(
                        model.generate(
                            text=approved["spoken"],
                            **cast_settings,
                            lang_code=opts["lang_code"],
                            temperature=approved["temperature"],
                            max_tokens=approved["maxTokens"],
                            stream=False,
                        )
                    )
                    if len(regenerated) != 1:
                        raise ValueError("Failed pronunciation retake " + part)
                    by_index[j] = regenerated[0]
                    retakes[part] = approved
                    continue
                if (
                    v is not None
                    and 2 < v.token_count < cap - 1
                    and natural_duration(speaker, part, len(v.audio) / v.sample_rate)
                ):
                    continue
                print("Retry isolated:", speaker, part, flush=True)
                spoken = (
                    part
                    if part[-1] in "。！？.!?"
                    else part + ("。" if speaker == "teacher" else ".")
                )
                for attempt_seed in (43, 51, 127):
                    mx.random.seed(attempt_seed)
                    if speaker == "teacher":
                        # A natural carrier phrase can disambiguate a tiny answer label.
                        if attempt_seed == 127 and len(part) <= 3:
                            spoken = "选项，" + spoken
                        rerun = list(
                            model.generate(
                                text=spoken,
                                voice="Serena",
                                instruct="用标准普通话，自然、连贯地读一遍。",
                                stream=False,
                                lang_code="Chinese",
                                temperature=0.35,
                                max_tokens=260,
                            )
                        )
                    else:
                        rerun = list(
                            model.generate(
                                text=spoken,
                                ref_audio=opts["ref_audio"],
                                ref_text=ref["text"],
                                stream=False,
                                lang_code="English",
                                temperature=0.7,
                                max_tokens=260,
                            )
                        )
                    if (
                        len(rerun) == 1
                        and 2 < rerun[0].token_count < 259
                        and natural_duration(
                            speaker, part, len(rerun[0].audio) / rerun[0].sample_rate
                        )
                    ):
                        by_index[j] = rerun[0]
                        retakes[part] = {
                            "seed": attempt_seed,
                            "spoken": spoken,
                            "single": True,
                        }
                        break
                else:
                    by_index.pop(j, None)
                    failures.append(part)
                    print("Deferred for retake:", speaker, part, flush=True)
            results = [
                (part, by_index[j]) for j, part in enumerate(batch) if j in by_index
            ]
            for part, v in results:
                if not (0 < v.token_count < 259) or v.is_streaming_chunk:
                    raise ValueError("Incomplete voice: " + part)
                recording = encode(v.audio, v.sample_rate, mp3dir, Path(tmp))
                approved = retakes.get(part, {})
                if (
                    part in reviewed
                    and recording["sha256"] != approved["sha256"]
                ):
                    raise ValueError(
                        "Reviewed recording changed; verify the replacement before publishing: "
                        + part
                    )
                db[part] = {
                    "profile": fingerprint,
                    "seed": seed,
                    "batch": batch_digest,
                    "codecTokens": v.token_count,
                    **retakes.get(part, {}),
                    **recording,
                }
            atomic_json(dbpath(speaker, cache), db)
            print(
                f"{speaker}: {i + len(batch)}/{len(pending)} in {time.monotonic() - started:.1f}s",
                flush=True,
            )
    if failures:
        raise ValueError(f"{len(failures)} clips require a retake: {failures[:3]}")


def export(courses, complete):
    voices = {}
    missing = []
    accepted = {}
    for speaker in ROLES:
        db = load_receipts(speaker)
        mapping = {}
        role_receipts = {}
        for text, group in phrases(courses, speaker).items():
            if any(
                p not in db
                or not (ROOT / db[p]["url"]).is_file()
                or not natural_duration(speaker, p, db[p]["seconds"])
                for p in group
            ):
                missing.append((speaker, text))
                continue
            role_receipts.update((p, db[p]) for p in group)
            files = [db[p]["url"] for p in group]
            mapping[text] = files if len(files) > 1 else files[0]
        voices[speaker] = mapping
        accepted[speaker] = role_receipts
    if complete and missing:
        raise ValueError(f"{len(missing)} missing lines, including {missing[:2]}")
    if complete:
        for group in accepted.values():
            for record in group.values():
                if (
                    hashlib.sha256((ROOT / record["url"]).read_bytes()).hexdigest()
                    != record["sha256"]
                ):
                    raise ValueError("Changed recording: " + record["url"])
    OUT.mkdir(parents=True, exist_ok=True)
    if complete:
        recorded_manifest = ROOT / "scripts/preschool-voice-receipts.json.gz"
        saved_profiles = (
            json.loads(gzip.decompress(recorded_manifest.read_bytes()))["profiles"]
            if recorded_manifest.exists()
            else {}
        )
        profiles = {}
        for speaker in ROLES:
            local = CACHE / (speaker + "-profile.json")
            profile = (
                json.loads(local.read_text())
                if local.exists()
                else saved_profiles.get(speaker)
            )
            if not profile or any(
                r["profile"] != profile["fingerprint"]
                for r in accepted[speaker].values()
            ):
                raise ValueError("Missing or mixed model fingerprints: " + speaker)
            profiles[speaker] = profile
        previous = (
            json.loads(gzip.decompress(recorded_manifest.read_bytes()))
            if recorded_manifest.exists()
            else {}
        )
        plans = {}
        for group in accepted.values():
            for record in group.values():
                h = record.get("batch")
                if not h or h in plans:
                    continue
                file = CACHE / "batch-plans" / (h + ".json")
                ordered = (
                    json.loads(file.read_text())
                    if file.exists()
                    else previous.get("batches", {}).get(h)
                )
                if not ordered or digest(json.dumps(ordered, ensure_ascii=False)) != h:
                    raise ValueError("Missing verified sampling batch plan " + h)
                plans[h] = ordered
        manifest = {
            "schema": 1,
            "batches": plans,
            "profiles": profiles,
            "recipe": PROFILE,
            "reference": {s: reference(s) for s in ROLES},
            "receipts": accepted,
        }
        target = ROOT / "scripts/preschool-voice-receipts.json.gz"
        tmp = target.with_suffix(".tmp")
        tmp.write_bytes(
            gzip.compress(
                json.dumps(
                    manifest, ensure_ascii=False, sort_keys=True, separators=(",", ":")
                ).encode(),
                mtime=0,
            )
        )
        tmp.replace(target)
    path = OUT / "voice-map.js"
    tmp = path.with_suffix(".tmp")
    tmp.write_text(
        "/* Generated local preschool narration, keyed by the exact displayed text. */\nglobalThis.PreschoolAudio = "
        + json.dumps(voices, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
        + ";\n"
    )
    tmp.replace(path)
    print({s: len(rows) for s, rows in voices.items()}, "unavailable", len(missing))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--speaker", choices=ROLES)
    parser.add_argument("--model", type=Path)
    parser.add_argument("--courses", type=Path)
    parser.add_argument("--batch-size", type=int, default=12)
    parser.add_argument("--limit", type=int)
    parser.add_argument(
        "--replay-batch",
        help="Render one previously published batch to an isolated local directory",
    )
    parser.add_argument("--export", action="store_true")
    parser.add_argument("--require-complete", action="store_true")
    args = parser.parse_args()
    courses = load_course_data(args.courses)
    if args.export:
        if args.courses and args.require_complete:
            parser.error("Export the published receipt from the live course sources.")
        export(courses, args.require_complete)
    else:
        if not args.model or not args.speaker or args.batch_size < 1:
            parser.error("Set a model, speaker and positive batch size.")
        if args.replay_batch:
            manifest = json.loads(
                gzip.decompress(
                    (ROOT / "scripts/preschool-voice-receipts.json.gz").read_bytes()
                )
            )
            records = manifest["receipts"][args.speaker]
            if not any(r.get("batch") == args.replay_batch for r in records.values()):
                parser.error("Unknown published batch for this voice")
            replay = manifest["batches"][args.replay_batch]
            scratch = CACHE / "replays" / args.speaker / args.replay_batch
            generate(
                courses,
                args.speaker,
                args.model,
                len(replay),
                None,
                cache=scratch,
                output=scratch / "audio",
                published=False,
                replay=replay,
            )
            sys.exit(0)
        CACHE.mkdir(parents=True, exist_ok=True)
        with (CACHE / (args.speaker + ".lock")).open("a") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            generate(courses, args.speaker, args.model, args.batch_size, args.limit)
