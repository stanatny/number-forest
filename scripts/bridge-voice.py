"""Render or package just the new lesson lines, leaving the original voice map intact.

Run from the project root with the same local MLX models as generate-preschool-voice.py.
Use --export after all roles have finished. Regenerate packs with npm run cache:audio.
"""
import argparse
import gzip
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("pace", Path(__file__).with_name("pace-preschool-prompts.py"))
pace = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pace)
voice = pace.voice
ROOT = voice.ROOT
WORK = ROOT / ".local/bridge"
CACHE = WORK / "voice"
MANIFEST = ROOT / "scripts/bridge-voice-receipts.json.gz"
MAP = ROOT / "scripts/bridge-voice-map.json"


# Read repeated patterns as distinct units. Very short repeated lists can cause
# the synthesizer to merge or draw out syllables, changing the pattern itself.
UNITS = {"红": "红色", "蓝": "蓝色", "叶": "叶子", "梨": "梨子", "贝": "贝壳",
         "盒": "盒子", "书": "书本", "包": "书包", "右": "向右", "上": "向上", "下": "向下",
         "左": "向左", "圆": "圆形", "方": "方形", "三角": "三角形", "方块": "方块"}


def chunks(text, speaker):
    if speaker == "teacher":
        # Keep the printed poem unchanged. 曲 here is qū (to bend).
        if text in ("曲项向天歌", "曲项向天歌。"):
            return ["屈项向天歌。"]
        if text == "先念三个“鹅”，再抬头接“曲项向天歌”。":
            return ["先念三个鹅，再抬头接下一句。", "屈项向天歌。"]
        text = text.replace("曲项向天歌", "屈项向天歌")
        prompt, sep, options = text.partition(" ")
        if sep and options.endswith("。"):
            parts = options[:-1].split("，")
            if len(parts) > 1 and all(p in UNITS for p in parts):
                return [prompt] + [UNITS[p] + "。" for p in parts]
        items = text.split("、")
        if len(items) > 1 and all(item in UNITS for item in items):
            return [UNITS[item] + "。" for item in items]
        if text in ("三把", "四把", "五把"):
            return [text + "椅子。"]
    return voice.chunks(text, speaker)


def corpus():
    # Some lines already have a published recording. Only render missing ones.
    all_lines = json.loads(subprocess.check_output(["node", "scripts/bridge-voice-corpus.cjs"], cwd=ROOT))
    return {s: {line: chunks(line, s) for line, spoken in entries.items() if not spoken}
            for s, entries in all_lines.items()}


def render(lines, speaker, model, batch_size):
    import mlx.core as mx
    mx.set_cache_limit(384 * 1024 * 1024)
    if not lines:
        return
    to_read = [s for line, parts in lines.items()
               for s in ([line] if parts == voice.chunks(line, speaker) else parts)]
    lesson = dict(subject="math" if speaker == "teacher" else "english", questions=[],
                  pages=[{"text": s} for s in to_read], transfer=to_read[0])
    voice.generate([lesson], speaker, model.resolve(), batch_size, None,
                   cache=CACHE, output=WORK / "audio", published=False)


def pace_sentence(row, speaker, part, work):
    words = pace.word_count(part)
    if speaker not in pace.RATES or words < 2 or row.get("questionPace"):
        return row
    if row["seconds"] / pace.RATES[speaker] >= 60 * words / 145:
        return row
    duration = words * 60 / (140 if words <= 8 else 135)
    return pace.stretch(ROOT / row["url"], row, duration, speaker, part, work / "retimed.mp3")


def check_file(row):
    path = ROOT / row["url"]
    if hashlib.sha256(path.read_bytes()).hexdigest() != row["sha256"]:
        raise ValueError("Digest mismatch " + str(path))
    return path


def checked_plan(batch, saved):
    file = CACHE / "batch-plans" / (batch + ".json")
    plan = json.loads(file.read_text()) if file.exists() else saved.get("batches", {}).get(batch)
    if not plan or voice.digest(json.dumps(plan, ensure_ascii=False)) != batch:
        raise ValueError("Invalid batch " + batch)
    return plan


def package(lines, check):
    saved = json.loads(gzip.decompress(MANIFEST.read_bytes())) if MANIFEST.exists() else {}
    manifest = dict(schema=1, recipe=voice.PROFILE, profiles={}, batches={}, receipts={})
    mapping, copies = {}, {}
    if not check:
        CACHE.mkdir(exist_ok=True, parents=True)
    for speaker, texts in lines.items():
        db = saved.get("receipts", {}).get(speaker, {}).copy()
        profile = saved.get("profiles", {}).get(speaker)
        if not check and voice.dbpath(speaker, CACHE).exists():
            db.update(voice.load_receipts(speaker, CACHE, False))
            profile = json.loads((CACHE / (speaker + "-profile.json")).read_text())
        records = manifest["receipts"][speaker] = {}
        manifest["profiles"][speaker] = profile
        table = mapping[speaker] = {}
        for line, parts in texts.items():
            urls = []
            for part in parts:
                if part not in records:
                    if part not in db or db[part]["profile"] != profile["fingerprint"]:
                        raise ValueError(f"Missing recording for {speaker}: {part}")
                    row = db[part].copy()
                    source = check_file(row)
                    if not check:
                        row = pace_sentence(row, speaker, part, WORK)
                        source = check_file(row)
                    key = row["sha256"]
                    dest = ROOT / "assets/preschool" / speaker / (key[:20] + ".mp3")
                    if dest.exists() and hashlib.sha256(dest.read_bytes()).hexdigest() != key:
                        raise ValueError("Audio filename collision: " + str(dest))
                    if check and source != dest:
                        raise ValueError("Wrong live URL: " + str(source))
                    if not dest.exists():
                        copies[dest] = source
                    row["url"] = dest.relative_to(ROOT).as_posix()
                    batch = row.get("batch")
                    if batch and batch not in manifest["batches"]:
                        manifest["batches"][batch] = checked_plan(batch, saved)
                    records[part] = row
                urls.append(records[part]["url"])
            if not urls:
                raise ValueError("Empty recording " + line)
            table[line] = urls[0] if len(urls) == 1 else urls
        print(speaker, len(table), "lines,", len(records), "clips,",
              sum("questionPace" in r for r in records.values()), "paced")
    if check:
        if mapping != json.loads(MAP.read_text()) or manifest != saved:
            raise ValueError("Stale recording index or receipts")
        return
    for dest, source in copies.items():
        shutil.copyfile(source, dest)
    voice.atomic_json(MAP, mapping)
    with tempfile.NamedTemporaryFile(dir=CACHE, delete=False) as tmp:
        tmp.write(gzip.compress(json.dumps(manifest, ensure_ascii=False, sort_keys=True).encode(), mtime=0))
    os.replace(tmp.name, MANIFEST)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("--speaker", choices=voice.ROLES)
    action.add_argument("--export", action="store_true")
    action.add_argument("--check", action="store_true")
    parser.add_argument("--model", type=Path)
    parser.add_argument("--batch-size", type=int, default=18)
    args = parser.parse_args()
    lines = corpus()
    if args.speaker:
        if not args.model or args.batch_size < 1:
            parser.error("Set a model and a positive batch size.")
        render(lines[args.speaker], args.speaker, args.model, args.batch_size)
    else:
        if args.export:
            voice.OUT = WORK / "retimed"
            for role in pace.RATES:
                (voice.OUT / role).mkdir(exist_ok=True, parents=True)
        package(lines, args.check)


if __name__ == "__main__":
    main()
