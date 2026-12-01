# 扩展章节的老师朗读

本目录补充小数、负数、负数加减及奇偶章节的固定语音，使用原有老师声线 Serena。角色童趣配音和原有五章的 790 条录音保持独立。

语料由 `scripts/practice-voice-corpus.cjs` 穷举实际题型并去重：447 条有限题干、86 条提示、13 条操作说明，以及密码开场、十个数字与四条完整变换规则，共 561 条。每条都保留界面原文 `text` 与明确的中文朗读文本 `spoken`。小数点、末位零、负号和减号、摄氏度均按数学含义转换；密码逐位读，保留前导零。输入范围与源文件 SHA 记录在回执中。

密码有七万多种组合，不预生成每个整密码。网页依次播放开场、原密码各位数字和一条完整规则，明确属于组合朗读；其他有限题干用完整句录音。按位录音不改变规则，仍然只根据每位原数字选择一次变换。

## 生成与核验

沿用本地 [Qwen3-TTS CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) MLX 8-bit 权重（Apache-2.0）及 MLX-Audio（MIT），声线 Serena、Chinese、temperature 0.7。读题指令要求正常、清晰、连贯的语速，没有使用角色童趣指令，也不做后期变速或升调。MP3 为 24 kHz 单声道、64 kbit/s，响度目标 −18 LUFS。

`scripts/generate-practice-voice.py` 接受已有明确 `spoken` 的语料 JSON，不调用旧整数转换函数，也不下载模型。默认使用原生单条 API，实际观察 300/25 声码器参数并限制在一次完整解码内。可选 `batch-whole` 使用固定批次成员与 seed，实际记录每条完整 token 传给原始声码器一次；按返回 `sequence_idx` 和原始波形 SHA 对应题文，不能按回调完成顺序猜测。两种路径使用不同的生成 profile。本次最终选用 522 条整句 batch、36 条原生 single，以及 3 条有明确读题指令调整的原生 single 录音。批量末尾遇到超过 300 个 codec token 的候选时停止，没有采用截断输出；剩余 17 条用同一 Serena 原生单条路径补齐。19 条明显拖长候选保留原稿并进行固定 seed 43 单条对照，其中 2 条依据节奏实测再调整一次指令。另外，有限的 3 条负号读音疑点做一次相同条件的原生对照，其中 1 条再用明确读清“负”字的指令；没有修改原文或换 seed。每条采用理由、旧候选 SHA 与新 profile 均在组合回执中，不用反复换 seed 追求 ASR 拼字一致。

运行示例（需要现有本地语音环境与模型）：

```sh
node scripts/practice-voice-corpus.cjs > .local/narration-expansion/corpus.json
.local/tts-research/.venv/bin/python scripts/generate-practice-voice.py \
  --corpus .local/narration-expansion/corpus.json \
  --mode batch-whole --batch-size 4 \
  --scratch .local/narration-expansion/run \
  --output .local/narration-expansion/candidate/voice
```

实际生成工具的原始源码已保留在 Git 提交 `c1c551de0d0e33a3ff3a3089cd99e57b3ccca3a2`；之后加固的是缓存深字段校验，历史录音继续保留实际生成时的源码 SHA；最后两组原生对照（4 条节奏、3 条负号内容）使用加固后的工具，组合回执另存真实的第二份工具身份，不把新旧身份混写。两个节奏指令调整条目和一个负号指令调整条目还记录了各自小工具的 SHA。`generation.json` 为最终选择，`generation-bulk.json`、`generation-native.json`、`generation-refinement.json`、`generation-final-single.json`、`generation-content-single.json` 与 `generation-content-refinement.json` 保留来源与 SHA 关联。

工具每条保存 MP3、原始 WAV SHA、实际解码记录和断点信息，完整计划生成后才写候选 manifest。原始 WAV 在忽略目录保留，不进入运行时目录。新增录音需要核对实际正文、所有文件的完整 PCM 解码与时长，再检查节奏和内容；不能只凭文件存在宣称覆盖完成。

`scripts/audit-practice-voice.py` 对固定快照逐条检查 SHA、原始/成品 PCM 时长、首尾与句中低能量区段（−40/−35 dBFS、10 ms RMS、最短 200 ms），可使用已有本地 Whisper 对全部成品辅助转写。报告保留原始 ASR、句段时间戳、数字及数学词差异；不同文件路径只有在音频 SHA、朗读文本、ASR 权重与配置一致时才能复用转写。低能量时长不等于真实发声时长，ASR 读对不代表自然度通过。没有把技术检查当作逐句人工试听。

数学“奇数”正确读 **jī shù**；ASR 写成“基数”属于同音异字，不能据此改成 qí shù。读音依据：[教育部《国语辞典简编本》奇数词条](https://dict.concised.moe.edu.tw/dictView.jsp?ID=21195&la=0&powerMode=0)。负/付、减/剪等也可能产生同音转写；短数字的独立 ASR 需结合实际逐位播放语境，原始差异仍保留。对真实数字、正负或方向的不确定不能靠替换 ASR 字词或重复随机采样消除。

`manifest.js` 提供 `window.NumberForestNarrationClips`，键规则与播放器相同：删除空白，将 `!！?？` 转成 `。`。原有题干字典和两个角色字典不会被覆盖。

最终 561 条均完成 SHA、完整 PCM 解码、原始/成品时长及 ASR 技术检查，原 790 条老师语音与 16 条角色语音逐文件 SHA 保持不变。`technical-checks.json` 保存全部采用音频的逐条技术证据，`content-review.json` 保留逐位数字语境与有限独立 ASR 对照。自动数学词/数字差异仍保留，不当作错误率，也不作为逐句人工试听确认；尤其部分“负二”被转写为 `F2`、双负号被压成算式的分歧仍需与实际声音区分。

本次原始候选运行包括：544 条 batch（在保护阈值停下）、32 条 native 补充/节奏对照、2 条指令节奏调整、最后 4 条 native 节奏对照、3 条 native 负号对照、最后 1 条明确负字指令。最终只安装上面的 561 条选择结果；未采用候选和 WAV 留在忽略目录。
