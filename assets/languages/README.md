# 学科样课素材

汉字绿洲和字母海湾的封面、四位伙伴头像均裁自本仓库已确认的[角色概念图](../../docs/design/park-companions/character-concepts.webp)。日、月、山、水及迁移练习使用本目录的独立情境插图，字形和大小写由界面字体呈现。

录音在本地使用与数学教师配音同源的 Qwen3-TTS CustomVoice 8-bit 模型制作。中文教学用 Serena，英文字母用相同美式英语声线 Ryan。A–D 录为 “The letter A/B/C/D.”，给字母名称清楚的发音上下文。四个汉字听辨目标录成“请找出汉字，日/月/山/水”。四位伙伴各自的声线、台词、语言与生成参数见[生成脚本](../../scripts/generate-language-voice.py)。播放通过全站共用的本地录音播放器。

在项目已有的语音制作环境里可以运行：

```sh
.local/tts-research/.venv/bin/python scripts/generate-language-voice.py \
  --model .local/tts-research/models/qwen3-1.7b-custom-8bit
```

参数 `--only ri yue` 只导出指定录音。脚本仍按该录音原来的批次和种子合成，以保留同一份上下文。普通浏览器使用随站点提供的 MP3，无需安装模型。
