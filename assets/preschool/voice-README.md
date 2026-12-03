# 幼小衔接课程配音

数学与语文的教学、读本、题目与解释由普通话教师 Serena 朗读。英语为每句教学和听力各制作两份，海鹦男孩 Finn 使用英国英语，海獭女孩 Piper 使用美国英语。伙伴使用各自已确认的合成参考声线。Z 在两位伙伴口中分别读作 *zed* 与 *zee*。

## 配音与播放

课程稿中的 `pages[].text`、`reading[].text`、`questions[].prompt/listen/passage/options/explain`、必要的中性读题 `spokenPrompt`、英语异例示范 `bay.example.line` 和 `transfer` 是配音来源。看词选图只读操作指令。听音辨字播放目标音；书面识读材料和本题答案在对应讲解环节开放。两个英语角色独立关联显示原文，缓存和播放遵循每段 MP3 内容指纹。儿童在末考独立读本时，是否提供朗读由课程交互决定。播放器按顺序播放完整分段，Finn 使用 0.84 倍速，Piper 使用 0.75 倍速，普通话教师使用原速。

普通英文题干与听力的制作目标为每分钟约 130–145 词，极短问句另留听清词尾的时间。按角色原生语速逐句测量，只对偏快的成品使用保调变速。这个区间是本项目的制作目标。实际时长随句子和角色变化。例如第 6 课的 “What is in the bag?” 在 Chromium 的“听题”按钮实播对照中，Finn 从 1.10 秒调整为 2.14 秒，Piper 从 1.48 秒调整为 2.12 秒。

英语末考第 23、24 课按完整句子校对词与录音的时间位置，在句间增加停顿，使用保调变速。按网页播放速度实测，第 23 课 Finn / Piper 为 31.41 / 31.43 秒，第 24 课为 35.81 / 35.82 秒。单独播放 MP3 的时长与网页朗读时长不同。

## 在本地生成或补录

使用仓库现有的 Qwen3-TTS 1.7B CustomVoice 与 Base 量化模型、MLX Audio、FFmpeg，以及英语伙伴参考 WAV。脚本会检查参考音频、模型权重、声线语言和已安装 MP3 的 SHA-256。每完成一批便保存回执，重新运行会接着生成缺少或超时的台词。无联网需求的机器可以复用工程中的录音与回执。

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

特殊发音调整记录在 [逐句朗读表](../../scripts/preschool-pronunciation.json)。短选项可加中性引导词，避免模型把词语唱成拖腔。数学先把算式、数量和密码转换为口语，密码保留每一位以及开头的零。孤立的“7人”与 *Pear* 分别读作“一共有七人”和 *It is a pear*，让孩子在短语中听清指向的数量和物品。

九行乘法口诀已对照成品独立转写，四十五句从“一一得一”到“九九八十一”全部吻合。两道密码题里的 09 均朗读为“零九”，选项 1·0 朗读为“一零”。

## 检查声音

生成阶段完整解码每个 MP3，检查有效波形、时长、峰值、生成结束标记与文件指纹。过长、过短或没有正常结束的录音会单句补录。完整运行后逐文件核对当前课程的原文和媒体，导出[逐段回执](../../scripts/preschool-voice-receipts.json.gz)。每段记录相应声线、字句、时长、SHA-256 与采样批次。完整批次按原先顺序保存在压缩回执的 `batches` 中；给生成工具传入相应的 `--speaker`、`--model` 和 `--replay-batch <批次摘要>` 即可在工程内的 `.local` 重放该批次，再核对成品字节。长故事另存[句间停顿与变速回执](../../scripts/preschool-listening-stories.json)。

独立识别模型使用本地 SenseVoice ONNX，并对有疑问的短句使用 Whisper-small 再转写。普通话音形比较使用简体字统一、拼音与目标音节数；英语比较统一大小写、数字与常见英美拼写。识别可定位漏读、加词与拉长声，尤其要留意数字、否定词、形近字及字母名。拼音相同的字与声调仍需结合上下文、声学走向及实际播放检查。新课的“月亮”“月亮出来了”和含引语的解释也单独重录，保留[带目标音调曲线的逐句回执](../../scripts/preschool-mandarin-retakes.json)。另有五条语文纠音，用独立音素识别和目标音节截取检查「晕开」「同行」「系在」「重读」「蜷着」。例如「晕开」的 *yùn* 在新录音中从 406 Hz 降至 222 Hz。配音可在实际输入中用同音字引导合成，儿童只看到课程原句。[多音字补录与逐句核对方法](../../scripts/preschool-mandarin-polyphones.json)

单字「月」的检查方法及材料见[识字课的配音说明](../languages/README.md)。

运行 [独立语音检查](../../scripts/audit-preschool-audio.py) 的 Python 环境需要 `sherpa-onnx`、`numpy`、`pypinyin`、`opencc-python-reimplemented`。如使用同一进程复核低相似度条目，再安装 `mlx-whisper`。脚本以 SHA-256 校验 SenseVoice 的模型和字典，模型来自 `csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17` 的 `2365baeacb507f821a0c8120fcee3d484dba7a07` 版本。[SenseVoice 模型版本](https://huggingface.co/csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17/tree/2365baeacb507f821a0c8120fcee3d484dba7a07)

```sh
python scripts/audit-preschool-audio.py \
  --model .local/preschool-voice/sensevoice \
  --whisper-model .local/tts-research/models/whisper-small --publish
```

## 本版录音覆盖

72 节课共使用 4,817 个内容不同的 MP3。普通话教师覆盖 48 节语文和数学课，计 2,252 条显示原文、2,283 个录音片段。Finn 和 Piper 各覆盖 24 节英语课的 1,256 条显示原文，各有 1,267 个录音片段。相同台词可在多课复用，一条长台词也可按句连播。全体文件合计 80.4 MiB，编码音轨约 227.9 分钟。

[逐课覆盖与独立转写回执](../../scripts/preschool-voice-audit.json.gz)记录了每课、每个角色的显示原文数和不同音频数。全部文件完成解码、SHA-256 和 SenseVoice 转写核对，153 段另留 Whisper 转写。自动转写只能提供抽查线索，例如 *pear/pair* 同音，声调还需结合实际音节与上下文判断。针对反馈的「月」字，以及五条多音字纠音，另做了真实页面播放验证。

常规回归运行 `npm test`。其中 [录音覆盖测试](../../tests/preschool-audio.test.cjs)从最新课程内容计算各声线所需原文，逐个读取文件并核验 SHA-256，对照每课审核统计，检查末考听力时长、45 句口诀、密码前导零与多音字补录。
