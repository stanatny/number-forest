# 冰川人工智能通识：图像与本地配音

本主题使用暖色水粉、纸艺层次和柔和纸纹，与汉字绿洲和字母海湾同属一套绘本语言。图物是课程材料；点击区域、数量、题目规则、首答与模型实际输入仍由课程代码生成，静态插画本身不构成交互功能或判题依据。

## 角色与场景

| 入口 | 内容 |
| --- | --- |
| `assets/ai/scene.webp` | 冰川学习营地。无人、无文字，前景留白，供课程层放入当前伙伴与真实操作材料 |
| `assets/ai/xiaobei.webp` | 小北，北极熊男孩，暖黄色围巾、蓝外套。全身透明立绘，面部可辨 |
| `assets/ai/xueya.webp` | 雪芽，北极狐女孩，青绿外套。全身透明立绘，面部与尾巴可辨 |

两位都是虚构的同龄伙伴，角色设计与配音指令面向五六岁；这描述设计目标，不是对合成声音年龄的客观测定。角色偏好不改变题目、作答、首次结果或学习记录。

## 六类学习插画

| 文件 | 材料与适用边界 |
| --- | --- |
| `materials-clothes.webp` | 米白蓝条五指手套、黄色雨靴一双、蓝外套、黄外套。与现有四张物件图的配色一致；黄外套蓝条纹内衬清楚可见，按“有蓝色”判断时不能只看物品名称 |
| `materials-shelter.webp` | 平纸卡、三块木积木、杯子与折纸庇护都清楚可见，物件彼此分开，不被角色的手挡住。实际操作仍用课程提供的材料卡与实物 |
| `materials-red-hat-story.webp` | 小北、雪芽、戴红帽子的小海豹与冰块穹顶冰屋。用于虚构故事导入，不是事实查证图或唯一故事答案 |
| `materials-fish-box.webp` | 彼此分开的单条鱼和盖紧的盒子，透明物件素材板。数量由课程决定；不能把这张同时有鱼的图当成“只看关闭盒子”的输入 |
| `materials-example-learning.webp` | 绘本中的例子与已经做好的图卡工具。必须标“训练教学示意”，不表示本课真的训练了模型 |
| `materials-evidence.webp` | 观察实物红帽子与书上的帽子图，说明对照和寻找依据。不能替代衣物识别、可数物或遮挡盒子的实际题图 |

### 独立语义图卡与奖章

| 文件 | 内容 |
| --- | --- |
| `seal.webp` | 独立海豹图卡，逐字节复用已验收的 `assets/preschool/bay-actions/seal.webp`；原生成记录标注 OpenAI ImageGen |
| `ice-house.webp` | 由冰块砌成的穹顶冰屋和拱形入口 |
| `paper.webp` | 一张薄而可弯折的空白纸卡，保留纸边与轻微卷角 |
| `blocks.webp` | 木方块、圆柱和三角柱，物体完整、木纹可辨 |
| `materials-friend-a.webp` | 虚构伙伴甲在纸上画画，纸张与蜡笔都可见 |
| `materials-friend-b.webp` | 虚构伙伴乙用木积木搭建 |
| `materials-friend-c.webp` | 虚构伙伴丙同时有画画与积木材料，表示课程设定的“两样都愿意” |
| `badge-glacier.webp` | 独立冰川探索奖章：冰晶边框、布带、放大镜与书本。奖章的领取条件和动画由产品层实现，插画不自行判定通关 |

偏好卡表达课程事先给出的虚构信息，不根据动物、衣服、性别或一张图片推断真实儿童的兴趣。

正式包共 29 张 WebP、2,875,422 字节，约 2.88 MB；主场景约 129 KB。原始多 MB PNG 保留于 ignored `.local/ai-assets/sources/`，不放入正式资源目录。`assets/ai/manifest.json` 保存实际尺寸、透明通道、文件大小、SHA-256、用途和逐张成品 `view_image` 检查记录。

## 与成熟课程对齐的画风与课程封面

2026-12-04 以 `assets/languages/oasis-scene.webp`、`bay-scene.webp`、`companions/momo-wave.webp` 和 `assets/companion/lili-idle.webp` 为已验收基线。小北、雪芽改用有白眼仁的温暖棕色大眼、明确的水粉块面和纸纹笔触，避免毛绒玩偶、真实纤维与三维渲染质感。保留小北的白熊身份、黄围巾和蓝外套，以及雪芽的白狐身份、青绿外套和白尾巴。两位立绘、营地背景、四幅人物参与的教学场景和三张虚构偏好卡同时重绘。

十二课各有独立的角色活动封面 `assets/ai/covers/ai-01.webp` 至 `ai-12.webp`，统一 840 × 560，每张小于 300 KB：观察衣物、比较遮挡线索、换标准分类、纸卡搭建、补充活动目的、接续故事、选择结尾、逐一对应方法、核对可见依据、观察课前训练示意、照顾不同偏好、展示自己的作品。封面与课程物件图分开，不能把装饰封面作为计数、遮挡或模型识别的实际输入。

`covers-manifest.json` 保存十二封面的实际发布尺寸、大小与哈希；`sources/cover-prompts.json` 保存逐课 prompt、内置图像工具来源、最终原图哈希和参考图版本。`manifest.json` 同时登记全部二十九张图。所用生成大图留在 ignored `.local/ai-assets/sources`，发布只带压缩的选中 WebP。修改后运行 `prepare-images.py` 会重建当前选图和封面，避免把旧角色或一张通用场景覆盖回新版。所有新 WebP 都已用 `view_image` 检查正式压缩成品；该记录不能代替真实课程交互和模型输入验收。

### 跨版本图片缓存

旧 Service Worker 尚未完成新版本安装时，可能继续按不含查询串的路径返回旧图。因此 AI 界面通过 `assets/ai/art-map.js` 的 `AiArtwork` 映射，使用 `assets/ai/art/<文件名>-<SHA-256 前20位>.webp`；不能仅在原路径后追加 `?v=`。稳定原图保留作兼容和素材来源，显示与发送给模型的图采用同一当前映射。

`npm run cache:images` 会先执行 `scripts/ai-art-cache.cjs`，从实际 manifest 生成同字节指纹副本和映射，再将这些路径纳入全站清单。`node scripts/image-cache.mjs --check` 只读验证原图、manifest、映射和副本完整性，不修复文件。`art/manifest.json` 登记该脚本拥有的副本；升级仅删除已登记的旧指纹图，不删除目录中的其它文件。当前29份副本额外约2.88 MB。

## 题目实际图物与迁移材料

当前课程的独立物件继续使用已有原始插画，按 `item.image` 放入明确的课程操作区：

- 四件衣物：`assets/preschool/bay-cards/glove.webp`、`assets/preschool/props/boots.webp`、`assets/preschool/bay-cards/blue-coat.webp`、`assets/preschool/bay-cards/yellow-coat.webp`。
- 遮挡内部数量：`assets/preschool/props/box.webp`，盖紧、不透明，不能画出内部数量。
- 新衣物迁移：`assets/preschool/props/mittens.webp`，与原先米白蓝条五指手套不同的蓝色连指手套。
- 新计数迁移：`assets/preschool/props/cup.webp`，由程序排成另一组杯子；原组鱼使用 `assets/preschool/oasis-cards/fish.webp`。
- 故事角色、地点与物品用独立 `assets/ai/seal.webp`、`assets/ai/ice-house.webp` 和已有 `assets/preschool/bay-actions/red-hat.webp`，不以整幅背景场景替代某一张语义图卡。

“清楚图”“遮挡图”和“新材料图”应由同一课程对象渲染真实、彼此对应的场景；模型收到的图与孩子看到的操作材料一致。不要用一张通用插画替代缺少的场景，也不要在文字请求中补出被遮住或待判断的答案。

## 配音接口

`assets/ai/voice-index.json` 按伙伴分别映射到本地 MP3，角色缺音不能回退到另一伙伴。每个伙伴的键包括：

```js
{
  xiaobei: {
    welcome: 'assets/ai/voice/xiaobei-welcome-....mp3',
    operate: 'assets/ai/voice/xiaobei-operate-....mp3',
    retry: 'assets/ai/voice/xiaobei-retry-....mp3',
    finish: 'assets/ai/voice/xiaobei-finish-....mp3',
    'ai-01': 'assets/ai/voice/...mp3',
    'ai-01:teach:0': 'assets/ai/voice/...mp3',
    'ai-01:ai-01-stage-1': 'assets/ai/voice/...mp3',
    'label:手套': 'assets/ai/voice/xiaobei-label-....mp3'
  },
  xueya: { /* 同一套键，自己的声音 */ }
}
```

导读取课程 `voiceIntro`，教学页取 `teaching[index].text`，阶段取 `stage.instruction`。英文缩写 `AI` 的朗读转换为“人工智能”，转换前正文另存 `sourceText`。所有阶段的 `items`、`choices`、`groups`、`responseOptions` 的唯一 `label` 各有两位伙伴的本地录音，键为 `label:` 加原文；标签文件名使用 ASCII 哈希。界面只播当前操作说明，图卡和选项由孩子单独点听，不自动串读全部选项。选项包含有待孩子判断的说法，照读选项不表示该说法为真。本主题不以独立认字为目标，图卡与选项可听；模型自由生成的回应和家长私密信息不自动朗读。“训练示意”和“案例演练”的身份不能省略。相同文字在同一角色、模型、指令与编码条件下可共享一条已经检查过的录音，索引仍保留各教学页的稳定键。

生成工具为项目已有的本地 Qwen3-TTS VoiceDesign 1.7B 8-bit，模型在本机；模型卡标注 Apache-2.0。使用纯虚构普通话声线设计，没有使用真人或儿童参考音，也没有外部推理请求、用户 API Key 或云端付费。两位角色都要求标准普通话、自然慢读、短句与语义停顿，不使用方言。

`assets/ai/voice-generation.json` 记录逐条文字、角色指令、模型/实现身份、随机种子策略、完整解码、后处理、时长、哈希和重复使用关系。编码使用已安装的 Homebrew FFmpeg 9，保留原调；较长的教学短段允许 12–25 秒，仍受观察到的单次完整声码器解码限制。原始 WAV 和生成候选保存在 ignored `.local/ai-assets/voice/`。

实际覆盖与技术检查见 `assets/ai/voice-quality.json`。ASR、文件完整解码和信号检查不能替代自然度、年龄感与口音的实际试听；检查记录明确区分这几类证据。浏览器中的换伙伴、暂停、重听和离线播放属于产品层验收，不能从音频文件存在就推定已通过。

### 与现有中文课程的配音对齐

沿用汉字绿洲伙伴的本地 VoiceDesign 模型、固定种子、整句解码和 −18 LUFS 后处理；两位冰川伙伴仍保留自己的原创声线。产品播放使用全园共用的播放器，角色录音以 0.9 倍、保留音高播放。「听说明」只读当前操作短句，图卡和选项由孩子逐张点听，不自动连读全部选项并插入额外停顿。

2026-12-04 再次逐条检查当前 456 个映射、414 个独立 MP3，并和墨墨、沙沙的问候及提示片段核对制作链和首尾边界。雪芽的短标签「我自己的办法」在原始合成 WAV 的语音尾部结束过急，已单条重录为等义完整口播「这是我自己的办法。」，保留屏幕标签；新片的尾部回到低幅度，两套本地 ASR 都恢复了完整文字。其余录音保留。复核结果在 `assets/ai/voice-style-review.json`；`check-voice.py` 同时保留全量首尾静音、端点幅度和近满幅采样筛查。三条导读中较长的低幅度停顿只作为可选试听点记录，不凭阈值擅自改录。这里没有把技术检查称为人耳年龄感、自然度或口音验收。

本次重录成品使用 `assets/ai/retakes/` 下包含实际音频 SHA-256 前 20 位的不可变地址。这样，尚在控制页面的旧版 worker 不会按旧 `voice/` 分表拒绝新文件；新版 AI 语音分表同时收录 `voice/` 和 `retakes/`。索引、生成回执和质量报告指向同一份音频；迁移地址没有再次合成或改变声音。

2026-12-04 的首轮正式包有每伙伴 228 个键，共 456 个映射、414 个不同 MP3；两声线都覆盖 12 课导读、36 页教学说明、84 条阶段指令和 92 个唯一图卡、选项与组名标签。数量以最终课程的实际标签集合为准，已经包含“拇指、分开的手指、手腕口”。小鱼与杯子不读物品序号；旧编号候选保留于 ignored `.local`，不会进入当前点听队列。全量覆盖与解码结论见 `voice-quality.json`。独立抽查使用两套本地 ASR；小北第一课指令和雪芽第一课导读出现的两处识别歧义，已按等义完整口播修复并双 ASR 复核；编号标签只做过一轮自然口播转换，随后随课程去序号而退役。短名“伙伴甲乙丙”仍有 ASR 同音/短片段歧义，保留为试听项，不继续刷种子追识别分。实际 `sourceText`、`spokenText` 与变体理由均记录，屏幕题文不变；未将识别器结果冒充人耳听感结论。

2026-12-04 的要求卡更新另增 `ai-12:brief-requirements` 专用说明和三张协助卡的点读，两位伙伴共增加 8 条录音。该次更新后每伙伴 232 个键，共 464 个映射、422 个独立 MP3；包含 1 条独立要求卡说明和 95 个唯一标签。旧的 `ai-12:ai-12-stage-2` 指令与此前全部录音映射保留，已有旧轮次继续使用原音；新要求卡用新 cue，不覆盖历史题干。新片位于 `recordings/` 的内容指纹地址，避开旧版 worker 的语音分表命名空间，记录与两套本地 ASR 复核见 `assets/ai/sources/brief-voice-update.json`。雪芽「一次给一点提示」被两套识别器写成口语同义的「一次给点提示」，作为试听关注点保留，不据此反复换种子。技术与 ASR 检查仍不等于人耳听感验收。

2026-12-04 的「回答有依据吗」更新增加 8 个独立 cue、两位伙伴共 16 条录音：自己观察、真实看图、回图核对、信息不足、三页教学和盒子实验。该次更新后每伙伴 240 个键，共 480 个映射、438 个独立 MP3。所有此前 464 个映射、回执和音频字节保留；6 个旧阶段/教学 cue、2 个旧实时步骤 cue及 2 个退役选项标签的原文字另存 `retained-voice-plan.json`，用于历史轮次。新片仍是 `recordings/` 下的实际 SHA20 地址。首句「点一点」和后续「再选」曾有 ASR 识别歧义，按两次已确认的具体口播修订为「请你用手指，点一下……然后按下一个数字，记下你数到的数量……」，两位始终使用原声线和固定种子。另在原始 PCM 中查到两条「一起查」教学句尾仍有明显语音能量，各做一次整句自然收尾重录为「一起找线索吧」，没有用淡出掩盖未结束音节。最终全量信号检查通过，旧候选仅留 ignored .local；雪芽「急着/记着」仍作为需实际试听的声调识别点记录。没有反复换种子追分，也没有声称人耳发音、自然度和年龄感已验收。逐片原文、文件哈希和两套离线 ASR 记录见 `assets/ai/sources/evidence-voice-update.json`。

2026-12-04 的新版 `ai-13` 至 `ai-24` 使用全新键补充两位伙伴的录音：每位新增 12 条导读、26 条教学、68 条操作说明及 77 个新标签，共 183 键、两位 366 条新录音。当前每位 423 键，共 846 个映射、804 个独立 MP3；此前 480 个映射、逐条生成回执及 438 个文件字节全部保持不变。`export-voice-plan.cjs` 从 `all()` 导出新旧课程并覆盖 `responseOptions`；等义完整口播单独记录在 `sources/curriculum-voice-overrides.json`，绑定原正文，拒绝修改历史键。最终导出稿 SHA-256 为 `216321da0beca5a9ccd35e76977738d32085e7cd928923fb17eff80c14754dfd`。

新片沿用原角色、离线模型、固定 seed 43、整句解码和响度处理，全部使用 `recordings/` 下包含实际 SHA20 的不可变地址。对 4 个原始 PCM 收尾仍在语音电平的候选做完整自然收尾修复，其中小北一条教学在新尾部证据下获准追加一次整句修复；另对 9 条两套 ASR 出现明显内容歧义的短标签，各做一次等义完整口播。14 个被替代候选只保留于 ignored `.local`，未进入公开资源。最终 366 条均完成完整解码、哈希/映射、端点/静音/削波筛查与两套离线 ASR；全 804 个当前文件再次解码核对。5 条含“积木”的短卡仍有近音转写，逐条标注“近音转写，未做人耳试听”，不继续为同音或近音追分。技术筛查不等于发音、年龄感、自然度或口音的人耳验收；详细最终文字、哈希、两份转写、修复依据与保留风险见 `sources/curriculum-v3-voice-update.json`。

2026-12-04 的自主表达与黑白画板增量，为第 4、5、6、12 课的 15 个新阶段说明使用独立 `:expression-v2` 键，并补充通用 `sketch-help`。两位伙伴各新增 16 键、共 32 个独立录音；当前每位 439 键，共 878 个映射、836 个独立 MP3。此前 846 个映射、逐条回执和 804 个文件字节全部保留；15 条旧阶段的原 plan 行原样加入 retained，保留来源现在共 25 行，历史轮次仍读旧 cue。最终导出稿 SHA-256 为 `e84dd7a285b25f88119532aeca4a3cd3e45febaf510e64284502dfd06df12a89`。

这 32 条均完成完整解码、哈希/映射/边界/静音/削波筛查与双离线 ASR，并再次解码当前全部 836 个引用文件。只对小北一条原始 PCM 收尾高幅的说明作一次自然整句修复，另按两 ASR 将“不替你说”写为“不听你说”的证据，授权一次等义完整口播；后者不表示已经确认原音读错。两份被替代候选只留 ignored `.local`，未公开。旧 5 条近音试听点保持不变；雪芽一处“邀请”的近音转写另记录为“近音转写，未做人耳试听”，不为话/画等同音字重录。等义口播绑定原正文，见 `sources/expression-voice-overrides.json`；最终逐片来源和保留限制见 `sources/expression-v2-voice-update.json`。未将技术与 ASR 筛查称为人耳发音、自然度、年龄感或口音验收。

## 来源、生成与复核

插画使用内置 `image_gen` 生成，参考本项目原有水粉场景和原创冰川概念；海豹图卡复用已验收的项目生成素材，没有使用外部图库、品牌或真人肖像。`assets/ai/sources/image-prompts.json` 保存最终采用的 prompt、生成文件标识、原图位置与 SHA-256；早期三衣物、企鹅、木屋故事、缺少物件的桌面和厚纸板候选仅留在 `.local`，不会冒充当前课程素材。这里不声称素材属于公有领域，也不声称有第三方机构认可。

在仓库根目录重新压缩已保留的原图：

```sh
python3 assets/ai/sources/prepare-images.py
```

按最终课程稿准备的本地朗读清单生成录音：

```sh
node assets/ai/sources/export-voice-plan.cjs
.local/tts-research/.venv/bin/python assets/ai/sources/generate-voice.py \
  --plan .local/ai-assets/voice-course-plan.json
.local/tts-research/.venv/bin/python assets/ai/sources/check-voice.py
```

生成器只接收课程文字，强制模型离线，不自行下载权重或请求任何服务。新增或修订教学文字后应更新清单、重新生成受影响录音，并用实际引用的文件检查覆盖和播放行为。
