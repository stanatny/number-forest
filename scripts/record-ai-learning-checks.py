"""Record the Mandarin reader locally from displayed course goals and questions."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"

import mlx.core as mx
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / ".local/tts-research/models/qwen3-1.7b-custom-8bit"
VOICE = "Vivian"
DIRECTION = "用清楚柔和的标准普通话为小朋友读题，语速适中，不暗示答案。"
NAMES = ["第一项", "第二项", "第三项", "第四项"]
LEVEL = "loudnorm=I=-18:TP=-2:LRA=7"


def spoken(text):
    return text.replace("AI", "人工智能").replace(" ", "").strip()


def scripts_for(course, section):
    check = course["learningCheck"]
    if section == "guide":
        guide = check["guide"]
        return [(guide["voicePath"], [guide[k] for k in ("method", "tryIt", "check")])]
    if section == "method":
        method = check["method"]
        return [(method["voicePath"], [method[k] for k in ("example", "action", "effect", "takeaway")])]
    if section == "goal":
        return [(check["goalVoicePath"], [check["goal"]])]
    if section == "bridge":
        bridge = check["bridge"]
        return [(bridge["voicePath"], [bridge["prompt"]])]
    if section == "application":
        records = []
        for task in [check["application"], *check.get("extraApplications", [])]:
            materials = [item["label"] + "。" + item["text"] for item in task.get("materials", [])]
            lines = [line for line in (task.get("stimulus"), *materials, task["prompt"]) if line]
            records.append((task["voicePath"], lines))
        return records
    records = []
    for question in check["questions"]:
        labels = [name + "，" + choice["label"] for name, choice in zip(NAMES, question["choices"])]
        records.append((question["voicePath"], [question["prompt"], *labels]))
    return records


def main():
    parser = argparse.ArgumentParser()
    sections = parser.add_mutually_exclusive_group()
    sections.add_argument("--guide", dest="section", action="store_const", const="guide", help="Record the practical method and its success check")
    sections.add_argument("--method", dest="section", action="store_const", const="method", help="Record worked examples only")
    sections.add_argument("--bridge", dest="section", action="store_const", const="bridge", help="Record lesson recap questions only")
    sections.add_argument("--goal", dest="section", action="store_const", const="goal", help="Record course goals only")
    sections.add_argument("--application", dest="section", action="store_const", const="application", help="Record open questions only")
    parser.set_defaults(section="questions")
    parser.add_argument("--lesson", help="Limit recording to one lesson ID")
    parser.add_argument("--missing", action="store_true", help="Record only new voice paths, preserving existing recordings.")
    args = parser.parse_args()
    folders = {"guide": "ai-practice-rework", "method": "ai-method-voice", "bridge": "ai-lesson-loop", "goal": "ai-approved-course", "application": "ai-formative-review", "questions": "ai-checkpoints"}
    work = ROOT / ".local" / folders[args.section] / "reader"
    courses = json.loads(subprocess.check_output(
        ["node", "-p", "JSON.stringify(require('./src/ai-curriculum-v2').courses)"], cwd=ROOT))
    work.mkdir(parents=True, exist_ok=True)
    model = load_model(str(MODEL))
    mx.set_cache_limit(512 * 1024 * 1024)
    manifest = work / "render.json"
    receipt = json.loads(manifest.read_text()) if (args.lesson or args.missing) and manifest.exists() else {}
    for course in courses:
        if args.lesson and args.lesson != course["id"]:
            continue
        for voice_path, script in scripts_for(course, args.section):
            dest = ROOT / voice_path
            if args.missing and dest.is_file():
                continue
            texts = [spoken(line) for line in script]
            mx.random.seed(43)
            results = sorted(model.batch_generate(texts=texts, voices=[VOICE]*len(texts),
                             instructs=[DIRECTION]*len(texts), lang_code="chinese", temperature=.45,
                             max_tokens=350, stream=False), key=lambda r: r.sequence_idx)
            if len(results) != len(texts):
                raise ValueError("Incomplete recording: " + dest.stem)
            parts = []
            for i, result in enumerate(results):
                samples = np.asarray(result.audio).reshape(-1)
                rate = result.sample_rate
                if result.token_count >= 349:
                    # A stream can repeat to the token limit when batched with longer sentences.
                    # Isolate that sentence and remove unspoken quotation marks before encoding.
                    line = texts[i].translate(str.maketrans("", "", "“”‘’「」"))
                    mx.random.seed(43)
                    solo = list(model.batch_generate(texts=[line], voices=[VOICE], instructs=[DIRECTION],
                                    lang_code="chinese", temperature=.45, max_tokens=350, stream=False))
                    if len(solo) != 1 or solo[0].token_count >= 349:
                        raise ValueError("Incomplete audio for " + texts[i])
                    samples = np.asarray(solo[0].audio).reshape(-1)
                    rate = solo[0].sample_rate
                if result.sequence_idx != i or not np.isfinite(samples).all():
                    raise ValueError("Incomplete audio for " + texts[i])
                active = np.flatnonzero(np.abs(samples) > .004)
                if not active.size:
                    raise ValueError("Empty recording for " + texts[i])
                parts.append(samples[max(0, active[0]-rate//20):active[-1]+rate//10+1])
                parts.append(np.zeros(round(rate * .42), dtype=samples.dtype))
            raw = work / (dest.stem + ".wav")
            sf.write(raw, np.concatenate(parts), rate)
            candidate = work / dest.name
            subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",raw,
                            "-af",LEVEL,"-ar","24000","-ac","1","-b:a","64k",candidate],check=True)
            pcm = subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",candidate,"-f","f32le","-"])
            decoded = np.frombuffer(pcm, "<f4")
            if len(decoded)/24000 < 2 or not np.isfinite(decoded).all() or np.max(np.abs(decoded)) < .02:
                raise ValueError("Unusable recording " + str(candidate))
            data = candidate.read_bytes()
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            receipt[dest.name] = {"script": texts, "seconds": round(len(decoded)/24000, 2),
                                  "sha256": hashlib.sha256(data).hexdigest()}
            manifest.write_text(json.dumps(receipt, ensure_ascii=False, indent=2))
            print(dest.name, receipt[dest.name]["seconds"], flush=True)


if __name__ == "__main__":
    main()
