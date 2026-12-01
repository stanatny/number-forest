# 森林松鼠一家 · v0.10.1

原创绘本伙伴，用于招呼、提示与鼓励；数学题中的松果数量仍由程序精确绘制。所有角色均为内置 GPT 生图，保留透明 alpha，无外部字体、素材或联网依赖。

## 当前角色

| 角色 | 可辨认的设计 |
| --- | --- |
| 栗栗 | 小圆脸、轻巧儿童身形、侧扫额发与大叶片发夹、珊瑚色 A 字探险裙、绿围巾与小包 |
| 松松 | 宽圆方脸、粗眉、小圆耳、矮壮短腿、蓝帽与蓝色背带短裤、红黄短领巾 |
| 妈妈 | 成年小头身比、修长躯干与腿、长绿色开衫和桃色长裙 |
| 爸爸 | 成年脸、宽肩圆肚、较长裤腿、粗眉圆眼镜、锈红大马甲与深绿长裤 |

橙色软毛、奶油心形脸、卷尾叶纹与柔和纸艺质感构成共同家族特征。角色名字没有烘焙在图片中。父母在应用的同一地面上使用比儿童更高的显示尺寸，原画也有独立的成年头身比。

## 资源合同

- `lili-{idle,thinking,happy}.webp`、`songsong-{idle,thinking,happy}.webp`：1024 × 1024 透明静态图。
- `lili-wave.webp`、`songsong-wave.webp`：1536 × 1024，3 列 × 2 行，每格 512 方形，行优先顺序，六帧各 160ms。真实逐帧摆臂与眨眼。
- `mama.webp`、`papa.webp`：1024 × 1024 透明图。
- `manifest.js`：`window.NumberForestCompanionArt.characters.lili/songsong`，各含 `idle`、`thinking`、`happy`、`wave`；根级四项仍指向栗栗，兼容旧控制器。

静态角色高度约为画布80%，脚底约92%。这只是资源留白合同，应用不应据此把儿童和父母显示成相同身高。图集按完整512方格裁切，不再按各帧内容重新取边界。图集角色脚底都对齐 y = 471，横向脚中心在275.5–276.5范围内，差异来自抗锯齿。

## 生成与保留

完整当前提示词、参照图、工具源路径、处理与验收记录见 [GENERATION-V0101.md](GENERATION-V0101.md)。内置 GPT 完成角色和表情绘制；代码仅用于技术切格、等比缩放、透明留白、锚点归一化和 WebP 编码（quality92 / method6 / exact）。栗栗图集初稿的白底已通过额外 GPT 背景抽取清除，没有脚本重绘或抠图。

- 本版原始 PNG、规范 PNG、参数与 QA：`.local/ui-upgrade/family-v2-source/{girl,boy,parents}/`。
- 旧版发布图及原件备份：`.local/ui-upgrade/companion-source/family-v1/`（男孩和父母分别在 `boy/`、`parents/`）。
- v0.10.0 历史生成记录：[PROMPTS.md](PROMPTS.md)、[FAMILY-PROMPTS.md](FAMILY-PROMPTS.md)。
- 旧 SVG 松鼠 `assets/playful/buddy*.svg` 仍留作兼容回退。

## 显示验证

Chrome 原生 channel 与 WebKit 实际检查：儿童122px/146px静态、220px图集裁帧；父母122px/146px/320px静态。奶油背景下没有可见红边、色雾、邻格串入或明显脚底跳动；三个儿童姿态与图集维持各自衣着、发型及脸型。原 RGBA 工具预览偶尔暴露几乎透明像素的 RGB，判断以实际浏览器 alpha 合成为准。

各目录 `browser-verification.json`、`webkit-frame1.png` / `webkit-frame4.png`（儿童）和 `parents-webkit-actual-size.png`（父母）提供证据；儿童 WebKit 实际录屏位于各自 `video/`。这里只验素材与裁帧，首页交互、语音、离线和缓存版本由应用集成层另行验收。
