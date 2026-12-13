# 书架配音

英文四本书共二十六页。每页的文字由故事中正在说话的伙伴朗读，Finn 使用英式男童声，Piper 使用美式女童声。二人的无损合成参考、录音参数及角色说明沿用[语种与声线配置](../../scripts/language-cast.json)。播放器沿用 Finn 0.84 倍、Piper 0.75 倍的保音高读速。个别语句在编码前适当放慢，按录音实际发声时间为初读者留出跟读空间。

数感森林探险故事共 14 页。两只小松鼠 Lili、Songsong 和精灵 Glow 分别采用独立的原创英文 VoiceDesign 描述，见[书架配音脚本](../../scripts/generate-library-voice.py)。三位新角色在播放器中均以 0.9 倍保音高播放。第 1 页合成时将 Lili、Songsong 分别标为同音的 Lily、Song Song。原文和检索仍保留角色名。首轮转写未能准确识别 Number Forest，已重录该句，复核时两个识别模型都识别出了这两个词。第 8–10 页新录的三句分别讲十颗星、金星比蓝星多两颗和四对星再加两颗金星。SenseVoice 将第 10 页的 pairs 转写为 pairars，Whisper 复核识别出 “Four pairs plus two gold stars! Six gold and four blue!” 中的全部单词。

五首唐宋诗共四十段配音。每篇有题目、朝代与作者、四句原诗、角色引入和一个观察活动。标准普通话教师 Serena 朗读诗文；墨墨和沙沙用自己的声音说引入和观察。各句均可单独播放。整首点播依次使用题目、作者和四句诗，本地音频之间由阅读器留出停顿。

## 扩充或修订

在两个阅读目录中增加内容后，[语料提取脚本](../../scripts/library-voice-corpus.cjs)会读取每页的准确文字及人物。下面是已安装本地模型的运行方式。运行时只打开本地模型文件。生成依赖沿用项目的 MLX-Audio 环境，核对使用 SenseVoice ONNX、Whisper-small 和 FFmpeg。

```sh
export FFMPEG_BIN=/opt/homebrew/bin/ffmpeg
for role in fanfan paopao lili songsong glow teacher momo shasha
do
  .local/tts-research/.venv/bin/python scripts/generate-library-voice.py render --role "$role"
done
.local/tts-research/.venv/bin/python scripts/generate-library-voice.py publish
node --test tests/library-voice.test.cjs
npm run cache:audio
```

新录音先写入工程内的 .local 暂存区。成品完成整段解码、响度和时长检查后，发布步骤计算内容 SHA-256，再更新播放索引。同一台词换声后会取得新的文件地址。每个角色的模型、角色指令、参考录音、库版本、种子、语音单元数及实际调速均可从[生成与转写记录](voice-generation.json)回查。

每段成品均使用独立识别模型转写，然后对照预期文字。中文比较同音字时还需要看声调，中文诗题、作者和诗句另留[带声调的逐句检查](poetry-pronunciation.json)。本版根据首轮结果补录了《咏鹅》的“曲项”和“骆宾王”，《静夜思》的两处“月”均识别为第四声。首句“鹅，鹅，鹅”在逐音节模型里合并了一声，文字转写能辨认三声；用音高轨迹核对，确有三次分开的上扬发声。

英文雨点敲木盒的 *tok, tok, tok* 是故事中的三声拟音，识别模型将它拼作 *talk*；沙沙的语气词“了”在转写中也出现“啦”。两例均保留原文和实际转写。语音自然度仍可在书架中按页、按句试听判断。
