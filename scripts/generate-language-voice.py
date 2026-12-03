"""Regenerate bundled learning-park language recordings with local Qwen3-TTS."""
import argparse
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
# Standard Mandarin teacher recordings. Region-specific companions have their own generator.
CHINESE = {
    'listen-char': '听一听，找到你听到的汉字。',
    'pick-picture': '看一看这个字，哪幅图和它是一对？',
    'pick-sun': '天亮了。请给升起的太阳找到字牌。',
    'pick-moon': '天黑了。请给弯弯的月亮找到字牌。',
    'pick-mountain': '小河旁边有座山。请给高高的山峰找到字牌。',
    'pick-water': '山脚下有条小河。请给流动的河水找到字牌。',
    'ri': '请找出汉字，日。',
    'yue': '请找出汉字，月。',
    'shan': '请找出汉字，山。',
    'shui': '请找出汉字，水。',
    'meaning-ri': '日，在这幅图里表示太阳。',
    'meaning-yue': '月，在这幅图里表示月亮。',
    'meaning-shan': '山，高高的山峰。',
    'meaning-shui': '水，小河里流动着水。',
    'hint-cn': '看看每张卡，再听一次，慢慢选。',
}

NEW_CHINESE = {
    'word-picture': '听一听这个词，把词语送到它的图画上。',
    'word-build': '听听要拼的词，选一个字，补在空格里。',
    'word-rising': '日出，太阳升起来了。',
    'word-moon': '月亮。夜晚的天空中挂着月亮。',
    'word-mountain': '高山。远处有一座很高的山。',
    'word-river': '河水。小河里的水哗哗地向前流。',
    'say-rising': '日出。',
    'say-moon': '月亮。',
    'say-mountain': '高山。',
    'say-river': '这个词是，河水。',
    'guess-rising': '天刚亮，一个红红的太阳从远处升起来了。找找这个词。',
    'guess-moon': '夜空中有一道弯弯的光，像一只小船。找找这个词。',
    'guess-mountain': '从山脚仰起头，才能看见高高的山顶。找找这个词。',
    'guess-river': '小河里，什么正哗哗地流着？找找这个词。',
    'story-seed': '沙沙把一粒种子放进土里。',
    'story-pour': '她拿起蓝色水壶，给种子浇水。',
    'story-sprout': '过了一些天，土里钻出一棵小芽。',
    'story-flower': '又过了好些天，花盆里开出了一朵花。',
    'story-first': '故事刚开始，沙沙做了什么？',
    'story-water': '沙沙拿起蓝水壶时在做什么？',
    'story-shoot': '听到“钻出一棵小芽”时，你会翻到哪一页？',
    'story-last': '故事讲完了。花盆最后变成了什么样子？',
    'story-next-seed': '种子放进土里以后，沙沙接着做了什么？',
    'story-before-flower': '开花以前，花盆里先长出了什么？',
    'story-before-water': '沙沙拿水壶以前，先把什么放进土里了？',
    'story-help': '泥土有点干，哪个动作能帮种子喝到水？',
    'story-after-shoot': '小芽慢慢长大。故事的下一页是什么样子？',
    'story-after-pour': '浇过水，又等了一些天，土里发生了什么变化？',
    'hint-word': '先听整个词，再看看图里发生了什么。',
    'hint-story': '想一想，哪件事先发生，后来又发生了什么。',
}

# Keep these recordings in a separate batch so the established recordings retain their seeded context.
READING_DIRECTIONS = {
    'word-read-picture': '自己读一读这个词，再选一幅意思相同的图。',
    'pick-sign': '看图，选一张意思相同的字牌。',
}

STYLE = '用温暖清楚的标准普通话，像亲切的儿童老师一样自然地说话。不要拖长音节。'

# Preserve the original sentences in CHINESE for the other recordings that
# shared their seeded batches. These two keys are replaced by single takes.
PRONUNCIATION_RETAKES = json.loads((ROOT/'scripts/mandarin-teacher-retakes.json').read_text())

def generate(model_path, only):
    os.environ['HF_HUB_OFFLINE']='1'
    os.environ['TRANSFORMERS_OFFLINE']='1'
    import mlx.core as mx
    import numpy as np
    import soundfile as sf
    from mlx_audio.tts.utils import load_model
    sys.dont_write_bytecode=True
    spec=importlib.util.spec_from_file_location('forest_voice',ROOT/'scripts/generate-voice.py')
    existing=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(existing)
    config = json.loads((model_path / 'config.json').read_text())
    if config.get('talker_config', {}).get('spk_is_dialect', {}).get('serena') is not False:
        raise ValueError('Teacher recordings require the approved standard Mandarin speaker.')
    model=load_model(str(model_path))
    existing.install_whole_utterance_decoder(model)
    scratch=ROOT/'.local/language-pilot'
    scratch.mkdir(parents=True,exist_ok=True)
    output=ROOT/'assets/languages/voice'
    output.mkdir(parents=True, exist_ok=True)
    # Preserve the individual retake seeds for the short, ambiguity-prone teacher lines.
    retakes = {'say-rising':185,'say-river':78,'word-rising':28}
    def install_clip(key, result):
        raw=np.array(result.audio)
        if raw.size==0 or not np.isfinite(raw).all():
            raise ValueError(key)
        wav=scratch/(key+'.wav')
        sf.write(wav,raw,result.sample_rate)
        candidate=scratch/(key+'.mp3')
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-af',
            'silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.045,areverse,silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.12,areverse,loudnorm=I=-18:TP=-2:LRA=7',
            '-ar','24000','-ac','1','-codec:a','libmp3lame','-b:a','64k',str(candidate)],check=True)
        subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(candidate),'-f','null','-'],check=True)
        candidate.replace(output/(key+'.mp3'))
        print(key,round(raw.size/result.sample_rate,2),flush=True)
    for texts in [CHINESE, NEW_CHINESE, READING_DIRECTIONS]:
        rows=list(texts.items())
        batches=[(85+offset,rows[offset:offset+4]) for offset in range(0,len(rows),4)]
        batches.extend((retakes[k],[(k,line)]) for k,line in rows if k in retakes)
        for seed,batch in batches:
            if not batch:
                continue
            if not any(key not in PRONUNCIATION_RETAKES and (not only or key in only) for key,_ in batch):
                continue
            mx.random.seed(seed)
            results=existing.ordered_results(list(model.batch_generate(
                texts=[line for _,line in batch],voices=['Serena'] * len(batch),
                instructs=[STYLE] * len(batch),lang_code='Chinese',temperature=.5,max_tokens=170,stream=False
            )),len(batch),170)
            for (key,line),result in zip(batch,results):
                if key not in PRONUNCIATION_RETAKES and (not only or key in only):
                    install_clip(key, result)
    selected = [(key,entry['text']) for key,entry in PRONUNCIATION_RETAKES.items() if not only or key in only]
    if selected:
        spec=importlib.util.spec_from_file_location('single',ROOT/'scripts/repair-voice.py')
        single=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(single)
        with single.observe_decoder(model,single.single_api_identity()) as calls:
            for key,line in selected:
                calls.clear()
                mx.random.seed(43)
                result=single.one_result(list(model.generate(text=line,voice='Serena',instruct=STYLE,
                    lang_code='Chinese',temperature=.5,max_tokens=170,stream=False)),calls,170)
                install_clip(key,result)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--model',type=Path,required=True)
    parser.add_argument('--only',nargs='*')
    args=parser.parse_args()
    generate(args.model,args.only)
