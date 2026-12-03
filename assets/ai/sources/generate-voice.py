#!/usr/bin/env python3
"""Generate role-owned Mandarin clips offline using the existing local Qwen model."""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[3]
BANK = ROOT / 'assets/ai/voice'
INDEX = ROOT / 'assets/ai/voice-index.json'
RECEIPT = ROOT / 'assets/ai/voice-generation.json'
sys.dont_write_bytecode = True
CAST = {
    'xiaobei': {'name': '小北', 'locale': 'zh-CN', 'instruction': '原创五六岁男孩的卡通角色声线。标准普通话，禁止方言。小北是一只戴暖黄色围巾的小北极熊，声音温暖圆润，略带好奇，像同龄伙伴轻声交流。自然慢读，词组连贯，短句之间有清楚的语义停顿，咬字准确，不唱歌，不夸张拖长音。'},
    'xueya': {'name': '雪芽', 'locale': 'zh-CN', 'instruction': '原创五六岁女孩的卡通角色声线。标准普通话，禁止方言。雪芽是一只穿青绿色衣服的小北极狐，声音清亮柔和，好奇耐心，像同龄伙伴轻声交流。自然慢读，词组连贯，短句之间有清楚的语义停顿，咬字准确，不唱歌，不夸张拖长音。'},
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def atomic_json(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + '.tmp')
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2)+'\n')
    tmp.replace(path)


def encode_checked(helper, stage, stem, waveform, rate):
    """Keep the existing PCM/MP3 chain, allowing whole teaching phrases up to 25 s."""
    import numpy as np
    try:
        return helper.encode(stage, stem, waveform, rate)
    except ValueError:
        # The older language-cast helper was intentionally limited to 12-second
        # greetings. Teaching narration may be longer, with the same observed
        # single decode still limited to 300 codec tokens by chinese_engine.
        dest = stage/(stem+'.mp3')
        if not dest.exists():
            raise
        pcm = subprocess.check_output([helper.FFMPEG,'-v','error','-xerror','-i',str(dest),'-f','f32le','-'])
        decoded = np.frombuffer(pcm, '<f4')
        seconds = len(decoded)/24000
        if not (12 <= seconds < 25.1 and np.isfinite(decoded).all() and .02 < np.max(np.abs(decoded)) <= 1):
            raise
        return {'sha256':sha(dest), 'seconds':round(seconds,3), 'longTeachingPhrase':True}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--plan', required=True, type=Path)
    parser.add_argument('--only', nargs='+')
    args = parser.parse_args()
    plan = json.loads(args.plan.read_text())
    assert isinstance(plan, list) and all(row.get('key') and (row.get('text') or row.get('textByCharacter')) for row in plan)
    assert len({row['key'] for row in plan}) == len(plan)
    BANK.mkdir(parents=True, exist_ok=True)
    stage = ROOT / '.local/ai-assets/voice'
    stage.mkdir(parents=True, exist_ok=True)
    os.environ['HF_HUB_OFFLINE'] = '1'
    os.environ['TRANSFORMERS_OFFLINE'] = '1'
    # The pre-existing local FFmpeg 7 binary aborts on one valid reverse/trim
    # chain; the installed Homebrew 9 encoder passes the same source and filter.
    os.environ['FFMPEG_BIN'] = '/opt/homebrew/bin/ffmpeg'
    spec = importlib.util.spec_from_file_location('park_voice_cast', ROOT/'scripts/generate-language-cast.py')
    helper = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(helper)
    encoder = {'version':subprocess.check_output([helper.FFMPEG,'-version'],text=True).splitlines()[0],
               'binarySha256':sha(Path(helper.FFMPEG).resolve()), 'filter':helper.LEVEL}
    context, render, engine = helper.chinese_engine(ROOT/'.local/tts-research/models/qwen3-1.7b-design-8bit')
    receipt = json.loads(RECEIPT.read_text()) if RECEIPT.exists() else {'schemaVersion': 1, 'engine': engine, 'cast': CAST, 'clips': {}, 'listening': {'agentListeningPerformed': False, 'status': 'Technical and ASR checks are separate from subjective voice/age acceptance.'}}
    assert receipt['engine'] == engine and receipt['cast'] == CAST
    index = json.loads(INDEX.read_text()) if INDEX.exists() else {key:{} for key in CAST}
    with context:
        for row in plan:
            if args.only and row['key'] not in args.only:
                continue
            for cid, pal in CAST.items():
                source_text = row.get('textByCharacter', {}).get(cid, row.get('text'))
                text = row.get('spokenByCharacter', {}).get(cid, source_text)
                identity = {'characterId': cid, 'text': text, 'instruction': pal['instruction'], 'locale':'zh-CN', 'engine':engine, 'postprocess':encoder}
                fp = hashlib.sha256(json.dumps(identity, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
                stem = (cid + '-label-' + fp[:16]) if row['key'].startswith('label:') else (cid + '-' + row['key'].replace(':','-') + '-' + fp[:12])
                dest = BANK / (stem+'.mp3')
                key = cid + '/' + row['key']
                old = receipt['clips'].get(key)
                if old and old.get('fingerprint') == fp and (ROOT/old['path']).exists() and sha(ROOT/old['path']) == old['sha256']:
                    index[cid][row['key']] = old['path']
                    continue
                identical = next((v for v in receipt['clips'].values() if v.get('fingerprint') == fp and (ROOT/v['path']).exists() and sha(ROOT/v['path']) == v['sha256']), None)
                if identical:
                    receipt['clips'][key] = {**identical, 'key':row['key'], 'reuseOf':identical['key']}
                    index[cid][row['key']] = identical['path']
                    atomic_json(RECEIPT, receipt)
                    atomic_json(INDEX, index)
                    print(json.dumps({'character':cid, 'key':row['key'], 'reused':True, 'count':len(receipt['clips'])}), flush=True)
                    continue
                waveform, rate, details = render(pal, row['key'], text)
                encoded = encode_checked(helper, stage, stem, waveform, rate)
                shutil.copyfile(stage/(stem+'.mp3'), dest)
                receipt['clips'][key] = {'key':row['key'], 'sourceText':row.get('sourceText',source_text), 'spokenText':text,
                                         'spokenVariantReason':row.get('spokenVariantReason'), **identity, 'fingerprint':fp, **details, **encoded,
                                         'path':str(dest.relative_to(ROOT)), 'rawPath':str((stage/(stem+'.wav')).relative_to(ROOT)),
                                         'helperSha256':sha(ROOT/'scripts/generate-language-cast.py'), 'generatorSha256':sha(Path(__file__))}
                index[cid][row['key']] = str(dest.relative_to(ROOT))
                atomic_json(RECEIPT, receipt)
                atomic_json(INDEX, index)
                print(json.dumps({'character':cid, 'key':row['key'], 'seconds':encoded['seconds'], 'count':len(receipt['clips'])}, ensure_ascii=False), flush=True)
    atomic_json(RECEIPT, receipt)
    atomic_json(INDEX, index)
    print(json.dumps({'finished':True, 'clips':len(receipt['clips'])}), flush=True)


if __name__ == '__main__':
    main()
