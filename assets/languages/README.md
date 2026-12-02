# 学科样课素材

汉字绿洲和字母海湾的封面、四位伙伴头像均裁自本仓库已确认的[角色概念图](../../docs/design/park-companions/character-concepts.webp)。日、月、山、水及迁移练习使用本目录的独立情境插图，字形和大小写由界面字体呈现。

## 伙伴的声音

Finn 是递信的海鹦男孩，说英式英语。Piper 是收集声音的海獭女孩，说美式英语。英语区的题目、字母名、物品名、提示、反馈与问候都有两套英文录音。学习者选哪位伙伴，就听哪位伙伴的版本。存档和文件沿用原角色 ID `fanfan`、`paopao`。语文区的沙沙和墨墨用标准普通话交流，识字、组词和种子故事的教学录音沿用 Serena。

### 本地生成

角色台词和语种集中在[角色台词表](../../scripts/language-cast.json)。[角色配音工具](../../scripts/generate-language-cast.py)将 WAV 写入工程内的 `.local`，将每个 MP3 完整解码检查，通过后按学科安装。每位伙伴有独立的问候、提示、答对、订正和通关录音。英语字母名称使用完整引导语 “The letter A.” 等，并明确标记四个字母的音素。实际台词、使用的声线、运行版本和文件 SHA-256 见[英语录音清单](voice-english.json)和[普通话角色录音清单](voice-chinese.json)。

英语使用 Kokoro v1.0，Finn 配 `bm_george` 和 `en-gb` 音素，Piper 配 `af_bella` 和 `en-us` 音素。两位伙伴的基础声线分别上调 14% 和 7%，同时补偿语速。两种读法在 *letter* 的词尾、*dog* 的元音上可以听出区别。制作环境用 `kokoro-onnx==0.5.0`、`soundfile` 和 FFmpeg；模型目录中需要完整精度 `kokoro-v1.0.onnx` 与 `voices-v1.0.bin`。[模型声线表](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) · [固定版本权重](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)

```sh
python scripts/generate-language-cast.py english --model PATH_TO_KOKORO \
  --stage .local/park-cast/english --install
```

中文两位伙伴在项目已有的 Qwen3-TTS VoiceDesign 环境生成，每条使用角色专属普通话描述，按整句解码。墨墨是一只爱讲故事的小乌龟，声音设定为五六岁的男孩。问候时从容开口，陪孩子再试时带一点羞涩的笑意，整体保留憨厚、耐心和好奇。教学录音单独使用 Qwen3-TTS CustomVoice 的 Serena。可用环境变量 `FFMPEG_BIN` 指定 FFmpeg 可执行文件。

```sh
.local/tts-research/.venv/bin/python scripts/generate-language-cast.py chinese \
  --model .local/tts-research/models/qwen3-1.7b-design-8bit \
  --stage .local/park-cast/chinese --install

.local/tts-research/.venv/bin/python scripts/generate-language-voice.py \
  --model .local/tts-research/models/qwen3-1.7b-custom-8bit --only ri yue
```

本版两套英语共 56 段，普通话角色共 14 段，安装时全部完整解码。使用本地 Whisper-small 逐段独立转写，56 段英文在忽略标点、大小写和空格后与英文台词一致。普通话转写中出现“墨墨／默默”等同音替字。口音和音色可在园内角色台分别点播对照。

角色工具支持只做小样。例如把 `--install` 换为 `--only fanfan-greeting paopao-greeting`，即可在临时目录比较两段英语问候。普通浏览器直接播放本地 MP3。

## 进阶课的图画与声音

字母门牌和大小写信件课的封面取景于同一个海湾。英语听力课使用苹果、帆船、小猫、小狗四张原创物品卡；语文故事课依次展示播种、浇水、发芽、开花四幅画。生活词的四张图突出日出、月亮、高山、河水，避免在同一幅山水图中出现两个都说得通的答案。图画用 GPT 图像生成制作，采用儿童绘本的水粉笔触和清晰主体，每张输出为 420 × 420 WebP。卡片标签和字母由网页绘制，方便阅读与辅助技术识别。

新增静态 MP3 包括词义与线索、完整四页种子故事及提问、英语实物名与短指令。故事可以整本重播，也可以逐页点听。课程不依赖浏览器安装的语音。新增教学音频或插图后运行 `node scripts/language-offline.cjs` 更新两个学科各自的离线清单，再用 `node scripts/language-offline.cjs --check` 校验。
