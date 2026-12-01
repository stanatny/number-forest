# 余数章节的老师朗读

本目录只补充“除法与余数”（稳定章节 ID `remainder`）的老师读题，沿用已采用的 Serena 普通话声线。原有 790 条老师录音、四个扩展章节的 561 条老师录音和 16 条角色录音保持独立，不重录、不覆盖。角色仍按 0.9 倍保音调播放，本目录的老师语音按 1 倍播放。

## 完整范围

`scripts/remainder-voice-corpus.cjs` 直接穷举实际章节生成器的全部整数分支，并与章节自己的独立穷举器交叉检查。每轮十题，十个位置分别有 `1、1、4、8、8、14、7、8、4、8` 种数学变体，共 63 种完整题；不同的选择题可以共用相同题干。去重后有 53 条题干、7 条方法提示、7 条玩法说明，共 **67 条完整录音**。每一条都是整句，不拼接独立数字。题干只读原题条件和问题，不追加答案或结果讲解；主动提示单独播放。

生成回执保存原始界面文本 `text` 和明确的朗读文本 `spoken`、各字段分类、全部分支数量及源文件 SHA。数量单位前的 `2` 读“两”，位置或算式中的 `2` 保持“二”，保留零和完整总数。数学符号展示仍由网页负责。

## 生成条件

继续使用本地 [Qwen3-TTS CustomVoice 1.7B](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) 的既有 MLX 8-bit 权重和 MLX-Audio 0.6.2，Serena、Chinese、temperature 0.7，每一整句重置 seed 43。没有更换模型、声线或语言，也没有参考录音。

读题指令与已采用的老师补充录音相同：亲切、自然、清晰的普通话，正常语速、词语连贯，逗号短暂停顿，不刻意放慢或拉长字音。全部使用已核验的原生单条 `Model.generate → generate_custom_voice → _generate_with_instruct → speech_tokenizer.decode → decoder.chunked_decode` 路径。实际观察 300/25 解码参数，只接受不超过 300 个 codec token 的一次完整解码；生成上限为 384，不采用命中上限的截断输出。原实现对该指令路径使用调用者的上限，没有基于短句长度的隐式截断。回执绑定实际 token 数、解码调用和实现指纹；模型不单独返回 stop-reason 字段，不将这个限制说成独立的逐 token EOS 日志。

后处理只做响度与格式转换：−18 LUFS、真峰值目标 −2 dB，24 kHz 单声道、64 kbit/s MP3，没有后期变速或升调。所有影响声音的条件及实际工具 SHA 留在每条 profile 中，新的录音使用新的缓存地址。

生成示例（需要本项目已核验的本地模型和环境，不自动下载）：

```sh
node scripts/remainder-voice-corpus.cjs > .local/remainder-narration/corpus.json
.local/tts-research/.venv/bin/python scripts/generate-practice-voice.py \
  --corpus .local/remainder-narration/corpus.json --mode single \
  --scratch .local/remainder-narration/run \
  --output .local/remainder-narration/candidate/voice \
  --url-prefix assets/remainder/voice \
  --seed 43 --temperature 0.7 --max-tokens 384
```

此工具默认写补充老师语音的候选命名空间；本章节完成技术核对后独立打包为 `window.NumberForestRemainderVoiceClips`，不把候选命名空间覆盖到旧索引。`generation-source.json` 保留原始生成回执，`generation.json` 记录独立 manifest 的哈希与原始回执来源。原始 WAV 和候选留在工程忽略目录，不发布私有设备路径。

## 已完成的核对及限制

先检查最长题干、最长提示、最长玩法说明三条小样，再按同一 profile 补齐整批；小样的相同字节被复用。67 条采用录音均检查文件 SHA、实际解码记录、完整 MP3 PCM 解码、原始 WAV 与成品的采样数/时长、峰值及首尾和句中低能量区段（−40/−35 dBFS、10 ms RMS，内部区段至少 200 ms）。本地 Whisper 辅助检查全部正文，保留原始转写与句段时间戳。`technical-checks.json` 保存逐条信号与转写证据，`content-review.json` 保存差异处理及有限的独立复核。

ASR 可能把“余数”写成“鱼树”“语数”，把“袋”写成“带”，这些字形差异不能单独证明发音错误；数字、否定或条件的差异单独核查，不通过反复换 seed 追求转写一致。低能量区段不等于真实发声时长，技术检查不代表逐句人工试听、声音自然度或物理 iPad 验收。报告中的 `agentListeningPerformed: false` 保留这一限制。
