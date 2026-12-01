# 原创森林松鼠一家

这组位图角色用于数感森林的陪伴、提示和反馈，与数学题中的可数物品分开显示。旧版 `assets/playful/buddy*.svg` 保留作兼容回退。

## 已交付

| 文件 | 规格 | 用途 |
| --- | --- | --- |
| `lili-idle.webp` | 1024 × 1024，RGBA / 透明 WebP | 歪头挥手的角色基准图 |
| `lili-thinking.webp` | 1024 × 1024，RGBA / 透明 WebP | 托腮、抬眼思考 |
| `lili-happy.webp` | 1024 × 1024，RGBA / 透明 WebP | 开心举手鼓励 |
| `lili-wave.webp` | 1536 × 1024，RGBA / 透明 WebP | 3 列 × 2 行、6 帧挥手和眨眼 |
| `manifest.js` | 本地脚本 | `window.NumberForestCompanionArt` 的资源合同 |
| `songsong-idle.webp` | 1024 × 1024，RGBA / 透明 WebP | 男孩松松的基准挥手姿态 |
| `songsong-thinking.webp` | 1024 × 1024，RGBA / 透明 WebP | 松松托腮思考 |
| `songsong-happy.webp` | 1024 × 1024，RGBA / 透明 WebP | 松松开心鼓励 |
| `songsong-wave.webp` | 1536 × 1024，RGBA / 透明 WebP | 松松 3 × 2 六帧挥手与眨眼 |
| `mama.webp` | 1024 × 1024，RGBA / 透明 WebP | 温柔妈妈，绿色开衫与桃色裙 |
| `papa.webp` | 1024 × 1024，RGBA / 透明 WebP | 稳重爸爸，圆眼镜与锈红马甲 |

栗栗身份：橙色松鼠，奶油心形脸与肚皮，三簇额发，一颗小门牙，绿色围巾和叶片扣，绿色斜挎探险包，卷尾末端奶油叶纹。名字仅用于代码和说明，不烘焙在画面中。

栗栗保留原始女孩形象。男孩松松以栗栗为家族风格参照，短双簇额毛、清爽眉眼、青蓝背心/斜挎包和黄色叶扣围巾构成独立身份。父母沿用橙毛、心形脸和卷尾叶纹，使用成年体态与不同服装区分；未用画面文字标注身份。新增资产及完整来源/提示词见 [FAMILY-PROMPTS.md](FAMILY-PROMPTS.md)。

`manifest.js` 同时提供 `characters.lili`、`characters.songsong`，各含 `idle`、`thinking`、`happy`、`wave`；根级四项仍指向栗栗以兼容原控制器。父母分别以 `assets/companion/mama.webp`、`papa.webp` 使用，不参与题目计数或儿童表情状态。

## 松松与父母的处理记录

新增四项松松资产分别调用内置 GPT；thinking、happy 与 wave 严格参照松松 idle，未改变栗栗资产。松松原图文件依次为 `songsong-{idle,thinking,happy,wave}-original.png`，保留在 `.local/ui-upgrade/companion-source/`。父母由一张双角色横图生成后技术切格，原图在该目录 `parents/parent-pair-original.png`。

仅做等比缩放、透明留白、分格及对齐。松松 atlas 原稿三列的间距与 512 网格略有偏差，因此在无人物的透明间隔处以 x = 0 / 502 / 981 / 1536 切开，统一缩放到每格角色高约 410，再排入标准 3 × 2、512 方格。脚底最终均为 y = 471，脚掌中心约 x = 276；无相邻角色裁入、未重绘肢体或表情。参数在 `songsong-wave-verification.json`，静态在各自 `*-metadata.json`。

松松三姿态与父母均为 1024 方画布，主体约 80% 高、脚底约 92%。透明 alpha 保留，WebP quality 92 / method 6 / exact。家庭资产实际 Chrome/WebKit 146px 静态、220px 裁帧验收截图与录屏放在同目录，入口 `family-browser-verification.json`；父母独立检查在 `parents/browser-verification.json`。

## 来源与处理

- 生成日期：2026-12-01。
- 使用内置 GPT `image_gen` 工具，`transparent_background: true`；没有使用 CLI、Hugging Face 或外部角色素材。
- 首张为全新原创生成，没有输入既有 IP 或他人角色图。
- 生成原图保存在项目忽略目录 `.local/ui-upgrade/companion-source/lili-idle-original.png`（1254 × 1254，保留原始 alpha）；工具原始输出另留在 Codex 的 generated_images 目录。
- 发布图只做尺寸规范与格式转换：原图等比缩至 819 × 819，放入 1024 方形透明画布，位置 `(102, 123)`，脚底约为画布高度的 92%。不重新描画或去除原始 alpha。
- WebP 编码质量 92、method 6、exact，透明边缘保留。文件约 154 KB。
- 实际尺寸预览：`.local/ui-upgrade/companion-source/lili-idle-size-preview.png`，分别以 460 和 200 像素方框显示。

思考、开心姿态分别以首张为身份参照，独立调用内置生图编辑。挥手图集也以首张为参照生成，随后单独调用 GPT 清除初稿背景的低透明色雾。没有脚本绘制表情、肢体或抠图；代码只负责等比缩放、透明留白、分格排列及格式转换。

## 图集与布局合同

- 静态图统一为 1024 方画布；角色高度约 80%，脚底约 92%，脚掌中心约在横向 54%。
- 图集每格 512 × 512，按从左至右、从上至下顺序播放，`frameMs: 160`，单次 0.96 秒。每格都要按完整方形裁切，不按透明边缘重新裁剪。
- 六帧使用相同缩放比例，主要变化为手臂内外摆和一次眨眼，躯干/脚掌没有跳跃动作。检查 alpha ≥ 64 的形状，脚掌中心均为 x = 276，脚底 y = 470–471，1 像素差异来自抗锯齿。
- 整张图集有真透明 alpha，六格之间保留充分留白。图集 WebP 约 346 KB，思考和开心各约 142 KB、152 KB。
- 缩放/对齐参数与像素检查：`.local/ui-upgrade/companion-source/pose-metadata.json`、`wave-verification.json`。
- 所有生成原图都保留在 `.local/ui-upgrade/companion-source/`；`lili-wave-opaque-original.png` 为未清理色雾的初稿（文件名用于区分，实际已有低值 alpha），交付使用 `lili-wave-clean-original.png`。

## 实际显示检查

WebKit 与 Chrome 均验证了三张静态 WebP 的解码和图集 CSS 裁帧。奶油背景下 146 像素静态、220 像素动画和 400 像素放大都没有可见红边、红点或背景色雾；脚底稳定、相邻格不串入。工具直接展示原 RGBA 图片时可能显示几乎透明像素的 RGB，最终效果应以浏览器 alpha 合成检查为准。

- 截图：`.local/ui-upgrade/companion-source/atlas-webkit-frame1.png`、`atlas-webkit-frame4.png`（Chrome 同名替换为 `chromium`）。
- 实际 WebKit 录屏：`.local/ui-upgrade/companion-source/video/page@16553bff01b20d43a29c0b1839a73b39.webm`。
- 报告：`.local/ui-upgrade/companion-source/browser-verification.json`。
- 此处证明的是素材和裁帧显示；首页生命周期、语音及交互由应用集成层另行验收。

## 首张最终提示词

```text
Use case: illustration-story.
Asset type: original preschool forest-adventure game mascot, production-ready transparent character cutout, one square image.
Create ONE original charismatic squirrel explorer, working name Lili (do not include any lettering). Full body, looking at viewer with a lively asymmetric greeting pose: weight on one foot, other foot angled lightly outward, head tilted a little, one paw raised in a small friendly wave, other paw relaxed near the satchel strap. Expressive large warm brown eyes with lively highlights, distinctly arched eyebrows, curious cheeky but kind smile, ONE small front tooth, three soft tufts of hair on forehead. Make the character feel like a clever playmate with personality, not a static front-on mascot.
Identity: soft apricot-orange fur, warm cream HEART-SHAPED facial mask and cream belly; rounded ears with warm inner ears; forest-green neck scarf fastened with a small leaf-shaped clasp; small moss-green crossbody explorer satchel with visible diagonal strap; an expressive curled bushy tail rising to one side, with a distinct cream LEAF-SHAPED marking at its tip. Tail is fully visible and not cropped. The character silhouette and face must be unmistakable at small game UI sizes.
Style: exquisitely finished contemporary children's picture-book cartoon, layered cut-paper softness and gently painted color planes, restrained tactile paper texture, polished rounded volumes and beautiful clean edges, subtle dimensional shading. Warm and sunny, articulate face, springy proportions, orange/cream/forest-green palette. Original character design, not resembling any existing franchise. This is hand-crafted-looking illustration, NOT photorealistic fur, NOT plastic 3D, NOT a crude geometric SVG icon, not generic clip art.
Composition: square transparent canvas, full character occupies about 80% of canvas height, feet around 92% down the canvas, centered visual weight, comfortable breathing room around entire tail and ears, no clipping. Clear anatomy, two arms and two legs, simple rounded paws. Raised waving paw should be readable separately from the head.
Background: genuinely transparent alpha everywhere outside the character. No scenery, no gradient backdrop, no floor, no ground/contact shadow, no decorative floating objects, no acorns or food or other countable props, no lettering, no logo, no border, no watermark.
```

其余三个资产及背景清理的最终提示词见 [PROMPTS.md](PROMPTS.md)。
