# 中文讲题语音

这些 MP3 由本项目的数学题文本在本地预生成。页面只播放音频文件，不下载或运行语音模型，不调用在线语音服务，不上传孩子的答案或录音。声音为模型提供的通用中文音色 Serena，没有使用任何人的参考录音或进行声音模仿。

## 来源

- 原始模型：[Qwen3-TTS-12Hz-1.7B-CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice)，官方标注 Apache-2.0。
- 本地推理权重：[MLX 8-bit 转换](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-8bit)，同为 Apache-2.0，使用修订 `41d3337e8b7f2843a75841595fc14e4b9a7a4b96`。
- 推理实现：[MLX-Audio](https://github.com/Blaizzy/mlx-audio)，MIT，生成时版本 0.6.2；MLX 0.32.4。
- [Qwen3-TTS 项目和许可](https://github.com/QwenLM/Qwen3-TTS)与 [MLX-Audio 许可](https://github.com/Blaizzy/mlx-audio/blob/main/LICENSE)由各自作者维护。本目录不包含第三方模型权重或库代码；上游模型及软件的许可与本项目代码许可分别适用。

## 音频与索引

音频为 24 kHz、单声道、64 kbit/s MP3，响度统一到目标 −18 LUFS。每道题以完整句子生成，数字没有用零碎录音拼接。合成前把数字转换为中文读法，时钟的 `12:30` 和 `12:00` 分别转为“十二点半”和“十二点整”；屏幕题文不变。

`manifest.js` 是可直接由经典 `<script>` 加载的索引，支持本地 `file://`。它设置 `window.NumberForestVoiceClips`，键是原始题文经以下规则标准化后的字符串，值是相对站点根目录的音频路径：

```js
text.replace(/\s+/g, '').replace(/[！!]/g, '。').replace(/[？?]/g, '。')
```

题干、欢迎、成功、通关和各题型的静态引导都有独立完整录音。详细的具体数量解释继续由画面展示，静态语音引导不冒充逐字朗读这些动态说明。

生成环境、模型缓存、覆盖报告和试验录音保存在项目忽略的 `.local/tts-research/`；可提交的生成脚本位于 `scripts/`。当前录音使用整句声码器解码，避免旧版短块解码接缝。生成脚本为批计划、声线、朗读文本、模型权重、推理实现、采样与后处理记录完整指纹，文件名绑定该指纹和题文。只有同一生成条件、实际音频 SHA-256 也一致的文件才会复用。批量生成回执见 `generation.json`，单条重录回执见 `repairs.json`。播放索引采用完整批量结果与单条重录的合并集合；未完成的候选不替换播放索引。

## 更新语音

`scripts/voice-corpus.cjs` 直接枚举 `src/core.js` 的离散整数分支，而不是用随机抽样猜测覆盖范围。Node.js 中可调用 `enumerateCorpus()`，命令行可运行 `node scripts/voice-corpus.cjs` 取得 JSON。新增随机题型应通过 `context.integer` 产生有限选择；无法穷举的随机来源会报错，需要先明确新增题型的语音范围。

生成工具是 `scripts/generate-voice.py`。本地合成需要支持 MLX 的 Apple Silicon Mac、Node.js、ffmpeg，以及项目内虚拟环境中的 `mlx-audio==0.6.2` 和 `soundfile`；游戏播放不受这个生成环境限制。先按上面的 Hugging Face 模型页下载固定修订的权重到本地目录，再运行：

```bash
.local/tts-research/.venv/bin/python scripts/generate-voice.py \
  --model .local/tts-research/models/qwen3-1.7b-custom-8bit \
  --batch-size 8 --seed 43 \
  --scratch .local/tts-candidate/run \
  --output .local/tts-candidate/audio
```

`--scratch` 默认使用 `.local/tts-research/`，`--output` 默认使用 `assets/voice/`。`--dry-run` 只检查现有覆盖情况，不需要加载语音模型，也不写文件；`--limit N` 可先生成少量试听。运行时不会自动下载模型。同参数续跑会验证回执和实际文件哈希，跳过已保存的句子，并保留原批次的同伴文本与种子。新 clone 可从音频目录中的 `generation.json` 验证复用。模型、指令、种子、推理或后处理发生变化会产生新指纹与文件名。需要强制重新生成时，`--regenerate` 必须写入没有现用索引的独立候选目录。

本版使用 Serena、中文、温和讲题指令、温度 `0.7`、起始种子 `43`、每句最多 `384` 个音频 token。通用引导先生成，题干按句长分批。种子固定用于控制采样；批量大小、运行顺序、续跑位置或模型实现变化仍可能改变音频，不承诺字节完全一致。文件名取“生成指纹与标准化原题文”的 SHA-256 前 20 位。更新录音同时更新索引和网站缓存版本。

当前播放索引覆盖 790 条，其中 767 个题干、9 条通用语句、14 条题型引导。原有五章的语料范围可通过 `voice-corpus.cjs` 复核。新增的四章继续使用图文讲解。

本次核查的 MLX-Audio 0.6.2 在非流式批量生成时，实际走连续批处理，再以 15 个 token、5 个 token 左上下文分块解码。项目使用实例级适配器，将每句已生成的同一组 token 一次送入声码器，不修改已安装库。对照样本保留了相同 token，并在部分原分块边界观察到波形跳变收敛。该证据说明局部接缝修复，声音自然度仍需实际试听。

本版还对少数明显拖长或自动转录有数字、单位疑点的句子做单条重录。完整计划保存在 `scripts/voice-repairs.json`；它是全部替换条目的集合。批量生成完成后运行：

```bash
.local/tts-research/.venv/bin/python scripts/repair-voice.py \
  --model .local/tts-research/models/qwen3-1.7b-custom-8bit \
  --audio-dir .local/tts-candidate/audio \
  --scratch .local/tts-candidate/repair \
  --plan scripts/voice-repairs.json
```

该步骤使用实际单条 `Model.generate` 接口，记录原始音频与替换音频的哈希、独立采样种子和单条接口实现。运行时观察声码器调用，确认每句不超过 300 个 token，按原生 `300/25` 参数一次解码；超长或截断输出会拒绝发布。`--dry-run` 可验证计划与现有录音复用，不加载模型。批量回执和原始音频保持不变，完整计划成功后才切换候选索引。重新运行批量生成后，还需运行本步骤以恢复计划中的替换。

候选生成完整并检查后，再复制音频与 `generation.json`、`repairs.json`，最后切换 `manifest.js`。网站保留上一版录音 URL，供仍在运行旧页面的客户端访问；当前索引指向新录音。

本版发布前对当前索引的全部 790 条音频检查 SHA-256 与 FFmpeg 完整解码，并对全部内容做自动转录筛查；浏览器检查新文件播放、中断、离线缓存与音频分段请求。技术检查与自动转录不能证明声音自然，也没有逐条人工听完的验收结论。

生成器会拒绝不完整或无效的输出，并按批次更新忽略目录中的 `voice-coverage.json`。生成后需确认 `missing` 为空、用浏览器测试播放与中断，并对包含零、两位数、比较多少和时间跨点的题目抽查数字与关系。自动转录有同音字误识别，不能替代实际试听。新的数字范围、时间精度或数学表达式，也应先更新读音规则。


## 节奏审计与后续定点重录

v0.9.2 检查当前索引的全部 790 条录音，而不是目录里已经停用的历史文件。测量解码后的 PCM 时长、首尾低能量段、句中低能量段的位置/次数/最长时长，使用 10 ms RMS 帧、−40/−35 dBFS 两阈值、至少 200 ms 的句中段。阈值受呼吸、擦音与底噪影响；它们不是精确发声时长、词内停顿定位或自然度评分。正常标点停顿也可能被测到。

```bash
.local/tts-research/.venv/bin/python scripts/audit-voice-pacing.py \
  --voice-dir assets/voice --report .local/tts-pacing/current-audit.json
```

结合相同句式、相同数字中文读法长度进行比较，避免把两位数与一句话中额外的音节误当成拖长。本次筛查以同类中位数的 1.5 倍且多至少 2 秒作为优先复核线索；另结合多次句中停顿检查边界候选。旧录音或同类中位数都不是用户认可的固定语速标准。尾部静音很短时，不通过裁尾假装修复句中节奏，也不把更短或 ASR 相符当作听感验收。

独立工具 `scripts/repair-voice-pacing.py` 使用显式计划 `scripts/voice-pacing-plan.json`，在保持 Serena 和题文的前提下使用自然、连贯的朗读指令。它保留原两种生成器及其回执，输入是固定的 v0.9.1 快照；新音频、指令、种子、被替换文件 SHA、模型/推理实现与实际解码观察记录在第三层 `pacing-repairs.json`。可通过下列流程重新准备候选：

```bash
git worktree add --detach .local/voice-source-v091 647fb700fa808fc07f3db09344c9e2d229efc1bd
.local/tts-research/.venv/bin/python scripts/repair-voice-pacing.py \
  --source-dir .local/voice-source-v091/assets/voice \
  --output .local/tts-pacing/candidate/voice \
  --scratch .local/tts-pacing/candidate/run \
  --model .local/tts-research/models/qwen3-1.7b-custom-8bit \
  --plan scripts/voice-pacing-plan.json
```

计划是完整替换集合，可先用小计划验证，再扩充并复用相同条目。不要把已经应用第三层的当前目录作为来源反复叠加；新候选先完整生成、检查，再复制新文件与第三层回执，最后切换索引。批量或第二层修复重新发布索引后，也必须按顺序重新应用本层。未变文件复用其按 SHA 绑定的内容检查，发生变化的录音重新核对。每层来源、最终索引与实际 MP3 哈希均须一致。

本次节奏修复采用 102 条候选，其余 688 条录音保持原文件及 SHA。`pacing-audit.json` 保存当前 790 条录音的逐条覆盖、文件 SHA、PCM 时长与两阈值摘要；不含人工试听通过的结论。102 条被替换录音的合计 PCM 时长由 1033.36 秒降为 465.68 秒。自动转录保留少数同音字歧义，不据此宣称每个数字和听感都经过人工确认。
