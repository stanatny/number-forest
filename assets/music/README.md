# 乐园配乐

选园、选学科与三门课程分别使用下列器乐。浏览器播放仓库内的 MP3。每首八小节，从第二次演奏截取完整周期，让上一遍的尾音延续到下一遍。读题时，背景音乐会降到原音量的约三成。

| 音乐 | 速度 | 主要音色 | 长度 | 生成种子 | 保留音符 |
| --- | ---: | --- | ---: | ---: | ---: |
| park · 乐园入口 | 116 BPM | 钢片琴、拨弦弦乐、原声低音 | 16.55 秒 | 73302 | 100 |
| math · 数感森林 | 112 BPM | 马林巴、单簧管、原声低音 | 17.14 秒 | 50127 | 88 |
| chinese · 汉字绿洲 | 102 BPM | 长笛、拨弦筝、尼龙弦吉他 | 18.82 秒 | 31167 | 87 |
| english · 字母海湾 | 108 BPM | 排箫、尼龙弦吉他、原声低音 | 17.78 秒 | 91432 | 120 |

## 生成与复现

音符用 SkyTNT 的 Hugging Face MIDI Event Transformer 本地生成。每首输入两小节原创动机、速度和配器，保留模型续写的后八小节。MIDI 谱在 `scripts/music-scores/`。长笛和排箫的主旋律在混音时低八度，给读题语音留出空间。[模型权重与 Apache 2.0 许可](https://huggingface.co/skytnt/midi-model/tree/94f8dc5af7e744da32913dea85d720c7be148091) · [推理代码版本](https://github.com/SkyTNT/midi-model/tree/f504d5cb58f769ab0f2909c679238f6621034573)

器乐使用 S. Christian Collins 的 GeneralUser GS 2.0.3。其许可允许使用此音色库制作和发布音乐。仓库提供生成的谱面与录音。[音色库](https://github.com/mrbumpy409/GeneralUser-GS/tree/684543d5e5efaef08d02be50dcda8d552478fa60) · [音乐制作许可](https://github.com/mrbumpy409/GeneralUser-GS/blob/684543d5e5efaef08d02be50dcda8d552478fa60/documentation/LICENSE.txt)

在仓库根目录准备 Python 3.12 与启用 libmp3lame 的 FFmpeg。复现本版使用 numpy 2.5.5、pretty_midi 0.2.11.post0、tinysoundfont 0.3.7。重新推理另用 onnxruntime 1.32.0、tqdm 4.70.1 和 Pillow 13.0.0。将下列命令中的目录替换为本机路径。

```sh
# 使用仓库附带的谱面重新渲染四首曲子
python scripts/generate-park-music.py --soundfont /path/to/GeneralUser-GS.sf2

# 从固定版本的模型生成 MIDI，再渲染。权重目录中应有
# model_base.onnx 和 model_token.onnx，均来自模型页的 onnx 子目录。
python scripts/generate-park-music.py --upstream /path/to/midi-model \
  --weights /path/to/onnx --soundfont /path/to/GeneralUser-GS.sf2
```

音色库文件 SHA-256 为 `9575028c7a1f589f5770fccc8cff2734566af40cd26ed836944e9a5152688cfe`。
