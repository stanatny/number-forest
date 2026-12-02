"""Regenerate the two language pilots' bundled recordings with local Qwen3-TTS."""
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
    for lang, texts in [('Chinese', CHINESE), ('English', {s.lower():'The letter '+s+'.' for s in 'ABCD'})]:
        rows=list(texts.items())
        for offset in range(0,len(rows),4):
            batch=rows[offset:offset+4]
            if only and not set(only).intersection(key for key,_ in batch):
                continue
            mx.random.seed(85+offset)
            results=existing.ordered_results(list(model.batch_generate(
                texts=[line for _,line in batch],voices=[PALS.get(k,(VOICE[lang],STYLE[lang]))[0] for k,_ in batch],
                instructs=[PALS.get(k,(VOICE[lang],STYLE[lang]))[1] for k,_ in batch],lang_code=lang,temperature=.5,max_tokens=170,stream=False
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
