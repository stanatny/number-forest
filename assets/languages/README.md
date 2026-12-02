# 学科样课素材

汉字绿洲和字母海湾的封面、四位伙伴头像均裁自本仓库已确认的[角色概念图](../../docs/design/park-companions/character-concepts.webp)。日、月、山、水及迁移练习使用本目录的独立情境插图，字形和大小写由界面字体呈现。

录音在本地使用与数学教师配音同源的 Qwen3-TTS CustomVoice 8-bit 模型制作。中文教学用 Serena，英文字母用相同美式英语声线 Ryan。A–D 录为 “The letter A/B/C/D.”，给字母名称清楚的发音上下文。四个汉字听辨目标录成“请找出汉字，日/月/山/水”。四位伙伴各自的声线、台词、语言与生成参数见[生成脚本](../../scripts/generate-language-voice.py)。播放通过全站共用的本地录音播放器。

在项目已有的语音制作环境里可以运行：

```sh
.local/tts-research/.venv/bin/python scripts/generate-language-voice.py \
  --model .local/tts-research/models/qwen3-1.7b-custom-8bit
```

参数 `--only ri yue` 只导出指定录音。脚本仍按该录音原来的批次和种子合成，以保留同一份上下文。普通浏览器使用随站点提供的 MP3，无需安装模型。

## 进阶课的图画与声音

字母门牌和大小写信件课的封面取景于同一个海湾。英语听力课使用苹果、帆船、小猫、小狗四张原创物品卡；语文故事课依次展示播种、浇水、发芽、开花四幅画。生活词的四张图突出日出、月亮、高山、河水，避免在同一幅山水图中出现两个都说得通的答案。图画用 GPT 图像生成制作，采用儿童绘本的水粉笔触和清晰主体，每张输出为 420 × 420 WebP。卡片标签和字母由网页绘制，方便阅读与辅助技术识别。

新增静态 MP3 包括词义与线索、完整四页种子故事及提问、英语实物名与短指令。故事可以整本重播，也可以逐页点听。课程不依赖浏览器安装的语音。新增教学音频或插图后运行 `node scripts/language-offline.cjs` 更新两个学科各自的离线清单，再用 `node scripts/language-offline.cjs --check` 校验。
