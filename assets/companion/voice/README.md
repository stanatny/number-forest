# 伙伴固定台词

栗栗和松松各有八句独立录音。台词来自 `scripts/character-lines.json`，松松的欢迎句把名字改为“松松”，其余原文相同。栗栗使用用户选择的 Serena 声线与童趣表演指令；松松使用 Aiden 声线与卡通男孩表演指令。没有使用真人或儿童参考录音，也没有替换原有 790 条数学读题语音。两位角色的欢迎句分别复用已生成的试听候选，复用前核对实际参数和音频 SHA-256。

来源为 [Qwen3-TTS CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) 的本地 MLX 8-bit 权重（模型 Apache-2.0）与 MLX-Audio（MIT）。官方将 Serena 标为中文女声；Aiden 为英语男声，支持跨语种生成，这里显式请求中文。Aiden 不是经过确认的普通话儿童声线，中文口音和角色适合度仍需实际试听判断。

模型修订、权重与实现指纹、原文、朗读文本、声线和指令均记录在 `generation.json`。实际采用单条 `Model.generate`，每句 seed 43、temperature 0.7；声码器参数 300/25，每句均在一次解码内完成。成品为 24 kHz 单声道 64 kbit/s MP3，响度目标 −18 LUFS，不做变速或升调。

`manifest.js` 提供 `NumberForestCharacterLinesById`（角色→台词 ID→文本）及 `NumberForestCharacterVoiceById`（角色→标准化文本→音频路径），角色 ID 为 `lili` 和 `songsong`。文本标准化与 `NumberForestSpeech.normalize` 一致：去除空白，将 `!！?？` 替换为 `。`。同一句话在两个角色下指向不同录音。旧的 `NumberForestCharacterLines`、`NumberForestCharacterVoiceClips` 是栗栗的兼容别名。

`checks.json` 覆盖全部 16 个当前引用文件，逐句绑定音频 SHA，并记录完整解码、原始/成品 PCM 时长、ASR 原始转写，以及 −40/−35 dBFS、10 ms RMS 帧、最短 200 ms 的句中低能量区段。姓名、语气词、繁简字和同音词存在转写差异，按原样保留，不根据这些差异反复换种子重录。最长测得低能量区段为栗栗 0.55 秒、松松 0.72 秒；报告保留位置以便试听核查，这不是通用合格线。

低能量时长不等于实际发声时长；技术检查不证明声音自然，也不构成逐句人工试听验收。原始 WAV、完整环境记录和生成工作文件保存在项目忽略的 `.local/character-voice/`。
