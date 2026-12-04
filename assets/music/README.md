# 乐园配乐

选园、选学科与三门课程分别使用下列器乐。浏览器播放仓库内的 MP3。原有四首各八小节；冰川 AI 新曲为十六小节。均从第二次演奏截取完整周期，让上一遍的尾音延续到下一遍。读题时，背景音乐会降到原音量的约三成。

| 音乐 | 速度 | 主要音色 | 长度 | 生成种子 | 保留音符 |
| --- | ---: | --- | ---: | ---: | ---: |
| park · 乐园入口 | 116 BPM | 钢片琴、拨弦弦乐、原声低音 | 16.55 秒 | 73302 | 100 |
| math · 数感森林 | 112 BPM | 马林巴、单簧管、原声低音 | 17.14 秒 | 50127 | 88 |
| chinese · 汉字绿洲 | 102 BPM | 长笛、拨弦筝、尼龙弦吉他 | 18.82 秒 | 31167 | 87 |
| english · 字母海湾 | 108 BPM | 排箫、尼龙弦吉他、原声低音 | 17.78 秒 | 91432 | 120 |
| ai · 冰川探索 | 88 BPM | 钢片琴、马林巴、轻原声低音 | 43.64 秒 | 48291 | 246 |

## 生成与复现

音符用 SkyTNT 的 Hugging Face MIDI Event Transformer 本地生成。原有四首各输入两小节原创动机、速度和配器，保留模型续写的后八小节；冰川曲使用下文的十六小节配置。MIDI 谱在 `scripts/music-scores/`。长笛和排箫的主旋律在混音时低八度，给读题语音留出空间。[模型权重与 Apache 2.0 许可](https://huggingface.co/skytnt/midi-model/tree/94f8dc5af7e744da32913dea85d720c7be148091) · [推理代码版本](https://github.com/SkyTNT/midi-model/tree/f504d5cb58f769ab0f2909c679238f6621034573)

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

## 冰川 AI 独立循环

运行资源为 [`ai-afd7d04e2591a2c7dfa8.mp3`](ai-afd7d04e2591a2c7dfa8.mp3)，不使用可覆盖的 `ai.mp3` 地址。文件 SHA-256 为 `afd7d04e2591a2c7dfa8f9447253263ef47db731caa31a320d552d91ce2b7721`，大小 524,479 字节。谱面为 [`scripts/music-scores/ai.mid`](../../scripts/music-scores/ai.mid)，SHA-256 为 `c75d1c3f64f1a2a85649e15ca32f4ab164c75b1c7c4f8848f126a157f1101378`。

沿用上文已使用的 MIDI Event Transformer、固定版本的本地 ONNX 权重和同一份 GeneralUser GS 2.0.3 声库。输入 D 大调的两小节原创动机，以 seed 48291 续写十六小节；GM 零起始程序号为 8、12、32，仅有钢片琴、马林巴和原声低音，不含人声、歌词或鼓轨。保留模型的 246 个音符，将各声部的音高折回中音区并减轻力度，保持清亮而轻柔的方向，给伙伴说话留空间。这是制作目标，未宣称已经过人耳音色选择。

新曲由独立脚本制作，不会重新写入原有四首 MP3 或谱面。将三遍连续演奏的合成器输出先作 45 Hz 高通与 6.5 kHz 低通，再截取中间一遍，保留前遍的释音；只施加整段固定增益，不用首尾淡出掩盖循环。输出为 44.1 kHz 双声道、96 kbps MP3，带 Xing 无缝播放元数据。固定谱面在当前工具链上重渲染，两次所得 MP3 字节一致。

```sh
# 只从已提交的 ai.mid 重新渲染，输出地址含实际 MP3 SHA-256 前20位
python scripts/generate-ai-music.py --soundfont /path/to/GeneralUser-GS.sf2

# 从与原四首相同的固定本地模型重新续写，再渲染；不请求新服务
python scripts/generate-ai-music.py --upstream /path/to/midi-model \
  --weights /path/to/onnx --soundfont /path/to/GeneralUser-GS.sf2
```

已对最终文件完整解码，实际时长 43.636 秒，综合响度 −25.45 LUFS、true peak −10.85 dBTP，无削波；循环边界相邻采样的最大跳变为 0.000787，低于曲内相邻采样差的第99百分位 0.01609。检查覆盖文件有效性、留出的电平余量和部分接缝风险，不等于音乐舒适度、乐句衔接或浏览器/设备播放的人耳验收。原始模型 MIDI、三遍 PCM、中间循环 WAV、参数、哈希和测量回执保存在 ignored `.local/ai-music/`；原有四首 MP3 和四份谱面已逐字节校验保持不变。
