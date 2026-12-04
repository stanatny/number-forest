# 五到六岁的小伙伴配音

栗栗和松松各有八句独立录音，台词来自 `scripts/character-lines.json`。栗栗按五到六岁女孩、清亮好奇的性格描述生成；松松按五到六岁男孩、圆润活泼的性格描述生成。完整描述见 `scripts/character-voices.json`。年龄是声音设计的目标，听起来是否合适需要实际试听，不能由文字指令、ASR 或音高统计证明。

## 声音来源

本版采用本地 [Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) 设计原创音色。[MLX 8-bit 权重](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit) 固定 revision 为 `f90d617701d9f7f4ca499291e0b57f2b3c2fd2ee`；模型为 Apache-2.0，MLX-Audio 为 MIT。没有使用真人或儿童参考录音。

两位角色均使用同一套生成条件：MLX-Audio 0.6.2，Chinese、seed 43、temperature 0.7，每句独立生成。实际路径为 `Model.generate → generate_voice_design(speaker=None) → _generate_with_instruct → speech_tokenizer.decode → decoder.chunked_decode`。声码器实际参数为 300/25，每句限制在一次完整解码内。成品为 24 kHz 单声道、64 kbit/s MP3、−18 LUFS 响度目标，没有做后期升调或变速。网页把角色对话以 0.9 倍速度、保留音高播放，老师读题保持 1 倍；切换通道会恢复对应速度。生成录音与运行时播放速度分别记录，不把浏览器速率当作新一次合成。

同一角色的八句复用相同的音色描述；跨句是否仍有一致的角色感也属于试听范围。欢迎和答对两句先生成小样，完整台词复用这四条原文件，没有为全量生成另录小样。`generation.json` 保留模型和实现指纹、每句正文、描述、随机条件、后处理、实际解码观察及音频 SHA。`scripts/generate-character-voice.py` 只向忽略目录生成候选，复用前验证整个已保存计划，不会用本次未选中的损坏录音完成索引。

## 网页与回退

`manifest.js` 继续提供 `NumberForestCharacterLinesById` 和 `NumberForestCharacterVoiceById`，角色 ID 仍为 `lili`、`songsong`。文本标准化与播放器一致：去空白，将 `!！?？` 转成 `。`。两个角色的同一句话仍指向不同录音。两个旧兼容别名继续指向栗栗。

当前索引使用包含新 profile 指纹的独立文件名。旧 Serena/Aiden 角色文件保留用于回退；原有 790 条老师录音及 561 条补充读题录音保持不变。角色选择、数学题目、判断和成绩没有随声音改变。`rest` 台词目前没有游戏界面入口，技术播放核验与实际界面触发会分别记录。

## 检查范围

`checks.json` 对全部 16 条采用文件绑定 SHA、原始与成品 PCM 长度、完整解码、声码器记录、两档 RMS 低能量区段和原始 ASR。ASR 只辅助检查漏词、重复与明显正文差异；姓名、语气词及繁简字仍可能转写不同。技术检查不等于自然度或年龄感确认，没有声称逐句人工试听。

原始 WAV、两个约七秒的试听组合、早期候选和完整工作记录保存在忽略的 `.local/character-age6/`。原速试听组合只是把欢迎、350 ms 间隔和鼓励两句依次连接，不作为一次模型整句生成来描述。另有慢速对照组合使用 ffmpeg atempo=0.9，保留音高；它用于比较语速，不覆盖网页引用的原始 MP3，算法也不宣称与浏览器逐样本一致。
