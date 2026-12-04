# 学科样课素材

汉字绿洲和字母海湾的封面、四位伙伴头像均裁自本仓库已确认的[角色概念图](../../docs/design/park-companions/character-concepts.webp)。日、月、山、水及迁移练习使用本目录的绘本 WebP 图卡。太阳、弯月、山峰和水滴各有独立图卡，读图迁移使用日出、夜月和山谷河流三个场景。两枚学科收藏章使用独立的书芽和贝壳插图。汉字字形和大小写由界面字体呈现。

## 伙伴的声音

Finn 是递信的海鹦男孩，说英式英语。Piper 是收集声音的海獭女孩，说美式英语。英语区的题目、字母名、物品名、提示、反馈与问候都有两套英文录音。学习者选哪位伙伴，就听哪位伙伴的版本。存档和文件沿用原角色 ID `fanfan`、`paopao`。语文区的沙沙和墨墨用标准普通话交流，识字、组词和种子故事的教学录音沿用 Serena。

识字卡单字和问答中的目标字要分别核对。检查普通话读音时，把目标字放进孩子熟悉的词里，再单独读一次目标字。遇到拖音，核对音节在录音中的实际时长及声调走势，连同完整台词、上下文、自动读题和点听重播一起复查。首批「月」字卡示范“这是月亮的月”，听题提示“请找出月亮的月”；两位语文伙伴都使用这一组普通话教师音。检查通过的文件指纹见[普通话识字重录清单](../../scripts/mandarin-teacher-retakes.json)。

### 本地生成

角色台词和语种集中在[角色台词表](../../scripts/language-cast.json)。[角色配音工具](../../scripts/generate-language-cast.py)将 WAV 写入工程内的 `.local`，将每个 MP3 完整解码检查，通过后按学科安装。每位伙伴有独立的问候、提示、答对、订正和通关录音。英语字母名称使用完整引导语 “The letter A.” 等，帮助孩子听清字母名。实际台词、使用的声线、运行版本和文件 SHA-256 见[英语录音清单](voice-english.json)和[普通话角色录音清单](voice-chinese.json)。

Finn 的声音设计为五岁的英国海鹦男孩，Piper 为六岁的美国海獭女孩。Piper 的参考音频由 Qwen3-TTS VoiceDesign 按角色描述生成。Finn 的参考音频采用 VoiceDesign 生成的男童语调，用 Kokoro 的两款英式声线混合生成发音，按男童的音高起伏重新合成，并调整共鸣。两份无损参考均为原创合成音频。角色台词表记录了参考原文、制作参数及 SHA-256。[无损声线参考](../../scripts/language-voice-references/)

录新台词时，Qwen3-TTS Base 使用同一角色的固定参考生成整句。工具会验证模型、参考音频及每条成品，修剪首尾静音并统一响度。网页负责分句留白和保音调慢放。以下命令使用带有 MLX-Audio 的 Python 环境、本地 Base 模型和 FFmpeg。本次生成使用 FFmpeg 9.1，可通过 `FFMPEG_BIN` 选择对应的可执行文件。

```sh
FFMPEG_BIN=/opt/homebrew/bin/ffmpeg \
  .local/tts-research/.venv/bin/python scripts/generate-language-cast.py english \
  --model .local/tts-research/models/qwen3-1.7b-base-8bit \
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

本版两套英语共 56 段，普通话角色共 14 段，安装时全部完整解码。本地 Whisper-small 对 56 段英文逐段独立转写，包括八条字母名录音；忽略标点、空格和大小写后，56 段都与台词一致。普通话转写中出现“墨墨／默默”等同音替字。口音和音色可在园内角色台分别点播对照。

角色工具支持只做小样。例如把 `--install` 换为 `--only fanfan-greeting paopao-greeting`，即可在临时目录比较两段英语问候。普通浏览器直接播放本地 MP3。

## 进阶课的图画与声音

字母门牌和大小写信件课的封面取景于同一个海湾。英语听力课使用苹果、帆船、小猫、小狗四张原创物品卡；语文故事课依次展示播种、浇水、发芽、开花四幅画。生活词的四张图突出日出、月亮、高山、河水，避免在同一幅山水图中出现两个都说得通的答案。图画用 GPT 图像生成制作，采用儿童绘本的水粉笔触和清晰主体，每张输出为 420 × 420 WebP。卡片标签和字母由网页绘制，方便阅读与辅助技术识别。

新增静态 MP3 包括词义与线索、完整四页种子故事及提问、英语实物名与短指令。故事可以整本重播，也可以逐页点听。课程不依赖浏览器安装的语音。新增教学音频或插图后运行 `node scripts/language-offline.cjs` 更新两个学科各自的离线清单，再用 `node scripts/language-offline.cjs --check` 校验。

## 幼小衔接课程的逐句配音

课程源文件内的教学页、读本、听力材料、题干、选项、解释与家庭活动都进入[课程配音工具](../../scripts/generate-preschool-voice.py)。语文和数学由普通话教师朗读。英语使用 Finn 和 Piper 各自经过确认的声线，字母 Z 分别读作 *zed* 和 *zee*。用完整音频路径关联原文，长故事和乘法口诀按标点分段，播放时按原文顺序衔接。

在本机 MLX 配音环境选择一个角色增量生成，全部就绪后导出浏览器索引。参考音频、模型权重和成品都校验 SHA-256。更新后的音频使用新文件名，旧浏览器缓存也能区分版本。

```sh
export FFMPEG_BIN=/opt/homebrew/bin/ffmpeg
.local/tts-research/.venv/bin/python scripts/generate-preschool-voice.py \
  --speaker teacher --model .local/tts-research/models/qwen3-1.7b-custom-8bit
.local/tts-research/.venv/bin/python scripts/generate-preschool-voice.py \
  --speaker fanfan --model .local/tts-research/models/qwen3-1.7b-base-8bit
.local/tts-research/.venv/bin/python scripts/generate-preschool-voice.py \
  --speaker paopao --model .local/tts-research/models/qwen3-1.7b-base-8bit
.local/tts-research/.venv/bin/python scripts/pace-preschool-stories.py
python3 scripts/pace-preschool-prompts.py --require-complete
python3 scripts/generate-preschool-voice.py --export --require-complete
npm run cache:audio
```
