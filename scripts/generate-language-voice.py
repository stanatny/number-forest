"""Regenerate bundled learning-park language recordings with local Qwen3-TTS."""
import argparse
import importlib.util
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
CHINESE = {
    'listen-char': '听一听，找到你听到的汉字。',
    'pick-picture': '看一看这个字，哪幅图和它是一对？',
    'pick-sun': '天亮了。请给升起的太阳找到字牌。',
    'pick-moon': '天黑了。请给弯弯的月亮找到字牌。',
    'pick-mountain': '小河旁边有座山。请给高高的山峰找到字牌。',
    'pick-water': '山脚下有条小河。请给流动的河水找到字牌。',
    'listen-upper': '听听它的英文名字。找到它的大写。',
    'listen-lower': '听听它的英文名字。找到它的小写。',
    'match-lower': '看一看这个大写字母。它的小写伙伴在哪里？',
    'match-upper': '看一看这个小写字母。它的大写伙伴在哪里？',
    'ri': '请找出汉字，日。', 'yue': '请找出汉字，月。', 'shan': '请找出汉字，山。', 'shui': '请找出汉字，水。',
    'meaning-ri': '日，在这幅图里表示太阳。',
    'meaning-yue': '月，在这幅图里表示月亮。',
    'meaning-shan': '山，高高的山峰。',
    'meaning-shui': '水，小河里流动着水。',
    'hint-cn': '看看每张卡，再听一次，慢慢选。',
    'hint-en': '再看看字母的形状，听听它的名字。',
    'twin': '看，它们是同一个字母的两种写法。',
    'shasha': '我是沙沙。来跟我一起看看图吧。',
    'momo': '我是墨墨。来跟我一起读字吧。',
    'paopao': '我是泡泡。一起听听字母的名字吧。',
    'fanfan': '我是帆帆。来给字母找伙伴吧。'
}
# Keep expansion lines in independent batches to preserve the original recordings.
NEW_CHINESE = {
    'same-upper': '看一看门牌，帮它找到长得一样的大写字母。',
    'word-picture': '听一听这个词，把词语送到它的图画上。',
    'word-build': '听听要拼的词，选一个字，补在空格里。',
    'word-rising': '日出，太阳升起来了。',
    'word-moon': '月亮。夜晚的天空中挂着月亮。',
    'word-mountain': '高山。远处有一座很高的山。',
    'word-river': '河水。小河里的水哗哗地向前流。',
    'say-rising': '日出。', 'say-moon': '月亮。', 'say-mountain':'高山。', 'say-river':'这个词是，河水。',
    'guess-rising':'天刚亮，一个红红的太阳从远处升起来了。找找这个词。',
    'guess-moon':'夜空中有一道弯弯的光，像一只小船。找找这个词。',
    'guess-mountain':'从山脚仰起头，才能看见高高的山顶。找找这个词。',
    'guess-river':'小河里，什么正哗哗地流着？找找这个词。',
    'story-seed':'沙沙把一粒种子放进土里。', 'story-pour':'她拿起蓝色水壶，给种子浇水。',
    'story-sprout':'过了一些天，土里钻出一棵小芽。', 'story-flower':'又过了好些天，花盆里开出了一朵花。',
    'story-first':'故事刚开始，沙沙做了什么？', 'story-water':'沙沙拿起蓝水壶时在做什么？',
    'story-shoot':'听到“钻出一棵小芽”时，你会翻到哪一页？',
    'story-last':'故事讲完了。花盆最后变成了什么样子？',
    'story-next-seed':'种子放进土里以后，沙沙接着做了什么？',
    'story-before-flower':'开花以前，花盆里先长出了什么？',
    'story-before-water':'沙沙拿水壶以前，先把什么放进土里了？',
    'story-help':'泥土有点干，哪个动作能帮种子喝到水？',
    'story-after-shoot':'小芽慢慢长大。故事的下一页是什么样子？',
    'story-after-pour':'浇过水，又等了一些天，土里发生了什么变化？',
    'cargo-hear':'听英语，选一幅图。',
    'cargo-find':'听海湾来的留言，选中留言里提到的那幅图。',
    'cargo-initial':'看图，听英语。这个词的开头是哪一个字母？',
    'hint-word':'先听整个词，再看看图里发生了什么。',
    'hint-story':'想一想，哪件事先发生，后来又发生了什么。',
    'hint-cargo':'再听一遍英语，注意你听过的那个词。'
}
NEW_ENGLISH = {
    'cargo-apple':'Apple.', 'cargo-boat':'Boat.', 'cargo-cat':'Cat.', 'cargo-dog':'Dog.',
    'find-apple':'Find the apple.', 'find-boat':'Find the boat.',
    'find-cat':'Point to the cat.', 'find-dog':'Find the dog.'
}
VOICE = {'Chinese':'Serena', 'English':'Ryan'}
PALS = {'shasha': ('Vivian','好奇、温柔的女孩角色，用自然、清晰的普通话。'),
        'momo': ('Dylan','喜欢读书的男孩角色，用温暖清楚的普通话，声调轻快。'),
        'paopao': ('Serena','活泼开朗的小女孩角色，用明亮、清晰的普通话。'),
        'fanfan': ('Eric','喜欢探险的男孩角色，用轻快、清晰的普通话。')}
STYLE = {
    'Chinese': '用温暖清楚的普通话，像亲切的儿童老师一样自然地说话。不要拖长音节。',
    'English': 'Give only the clear American English alphabet letter name for a beginning reader. Use the long letter name, not a sound in a word. No extra words.'
}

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
    model=load_model(str(model_path))
    existing.install_whole_utterance_decoder(model)
    scratch=ROOT/'.local/language-pilot'
    scratch.mkdir(parents=True,exist_ok=True)
    output=ROOT/'assets/languages/voice'
    output.mkdir(parents=True, exist_ok=True)
    # Run short utterances with accepted individual seeds to avoid filler or prolonged pauses.
    retakes = {'cargo-boat':23,'say-rising':185,'say-river':78,'word-rising':28,'cargo-hear':79,'find-dog':24}
    for lang, texts in [('Chinese', CHINESE), ('English', {s.lower():'The letter '+s+'.' for s in 'ABCD'}),
                        ('Chinese', NEW_CHINESE), ('English', NEW_ENGLISH)]:
        rows=list(texts.items())
        batches=[(85+offset,rows[offset:offset+4]) for offset in range(0,len(rows),4)]
        batches.extend((retakes[k],[(k,line)]) for k,line in rows if k in retakes)
        for seed,batch in batches:
            if not batch:
                continue
            if only and not set(only).intersection(key for key,_ in batch):
                continue
            mx.random.seed(seed)
            results=existing.ordered_results(list(model.batch_generate(
                texts=[line for _,line in batch],voices=[PALS.get(k,(VOICE[lang],STYLE[lang]))[0] for k,_ in batch],
                instructs=[('Read the supplied words clearly and naturally to a young child in American English.' if texts is NEW_ENGLISH else PALS.get(k,(VOICE[lang],STYLE[lang]))[1]) for k,_ in batch],lang_code=lang,temperature=.5,max_tokens=170,stream=False
            )),len(batch),170)
            for (key,line),result in zip(batch,results):
                if only and key not in only:
                    continue
                raw=np.array(result.audio)
                if raw.size==0 or not np.isfinite(raw).all():
                    raise ValueError(key)
                wav=scratch/(key+'.wav')
                sf.write(wav,raw,result.sample_rate)
                dest=output/(key+'.mp3')
                candidate=scratch/(key+'.mp3')
                subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-af',
                    'silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.045,areverse,silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.12,areverse,loudnorm=I=-18:TP=-2:LRA=7',
                    '-ar','24000','-ac','1','-codec:a','libmp3lame','-b:a','64k',str(candidate)],check=True)
                candidate.replace(dest)
                print(key,round(raw.size/result.sample_rate,2),flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--model',type=Path,required=True)
    parser.add_argument('--only',nargs='*')
    args=parser.parse_args()
    generate(args.model,args.only)
