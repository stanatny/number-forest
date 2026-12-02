# 森林松鼠一家

原创绘本伙伴，用于招呼、提示与鼓励；数学题中的松果数量仍由程序精确绘制。所有角色均为内置 GPT 生图，保留透明 alpha，无外部字体、素材或联网依赖。

本版依据上一版人物设定，以汉字绿洲与字母海湾的水粉绘本材质逐幅重绘。小图和动画使用同一套服饰与脸部特征；各角色独立的 `thumbnails/` 静态小图可在大图解码失败时显示。

## 角色素材

| 角色 | 可辨认的设计 |
| --- | --- |
| 栗栗 | 小圆脸、轻巧儿童身形、侧扫额发与大叶片发夹、珊瑚色 A 字探险裙、绿围巾与小包 |
| 松松 | 宽圆方脸、粗眉、小圆耳、矮壮短腿、蓝帽与蓝色背带短裤、红黄短领巾 |
| 妈妈 | 成年小头身比、修长躯干与腿、长绿色开衫和桃色长裙 |
| 爸爸 | 成年脸、宽肩圆肚、较长裤腿、粗眉圆眼镜、锈红大马甲与深绿长裤 |

橙色软毛、奶油心形脸、卷尾叶纹与柔和纸艺质感构成共同家族特征。角色名字没有烘焙在图片中。首页只展示栗栗和松松。父母的造型记录用于追溯旧版素材。

## 资源合同

- `lili-{idle,thinking,happy}.webp`、`songsong-{idle,thinking,happy}.webp`：1024 × 1024 透明静态图。
- `lili-wave.webp`、`songsong-wave.webp`：1536 × 1024，3 列 × 2 行，每格 512 方形，行优先顺序，六帧各 160ms。真实逐帧摆臂与眨眼。
- 爸爸妈妈的旧版肖像与缩略图存于[设计归档](../../docs/design/forest-family-archive/)。
- `manifest.js`：`window.NumberForestCompanionArt.characters.lili/songsong`，各含 `idle`、`thinking`、`happy`、`wave`；根级四项仍指向栗栗，兼容旧控制器。

静态角色约占画布高度的 83%，脚底对齐画布高度的 94%。这只是资源留白合同，应用不应据此把儿童和父母显示成相同身高。图集按 512 方格播放。导出时以统一的地面高度和视觉中心对齐各帧，避免挥手时角色上下跳动。

## 生成与保留

完整当前提示词、参照图、工具源路径、处理与验收记录见 [GENERATION-V0101.md](GENERATION-V0101.md)。内置 GPT 完成角色和表情绘制；代码仅用于技术切格、等比缩放、透明留白、锚点归一化和 WebP 编码（quality92 / method6 / exact）。栗栗图集初稿的白底已通过额外 GPT 背景抽取清除，没有脚本重绘或抠图。

- 本版原始 PNG、规范 PNG、参数与 QA：`.local/ui-upgrade/family-v2-source/{girl,boy,parents}/`。
- 旧版发布图及原件备份：`.local/ui-upgrade/companion-source/family-v1/`（男孩和父母分别在 `boy/`、`parents/`）。
- v0.10.0 历史生成记录：[PROMPTS.md](PROMPTS.md)、[FAMILY-PROMPTS.md](FAMILY-PROMPTS.md)。
- 各角色欢迎、思考、庆祝与挥手的本版生成原图保存在 `.local/forest-redraw/`。

## 显示验证

静态图与挥手图集使用透明背景。新画面在桌面 Chrome 和 iPad 尺寸 WebKit 上逐章检查角色、封面和练习入口，并在 Chrome 主动拦截大图检查小图回退。浏览器截图在项目忽略目录 `.local/forest-redraw/`。
