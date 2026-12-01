# 课程绘本封面

当前十章使用同一套栗栗、松松学习情境插画，由内置 GPT image_gen 分别生成。参考当前角色和森林主场景，保留人物身份、服装与暖色纸艺绘本质感。封面介绍知识主题；实际题目中的数量、算式与钟针仍由程序绘制。

| 知识章节 | 当前文件 | 大小 |
| --- | --- | --- |
| 分合、比较与规律 | [bonds-a276f0cfd77d.webp](illustrated/bonds-a276f0cfd77d.webp) | 196 KB |
| 20以内加减法 | [arithmetic-b7e73dfaca62.webp](illustrated/arithmetic-b7e73dfaca62.webp) | 258 KB |
| 乘法与分组 | [groups-c1f33bebbfef.webp](illustrated/groups-c1f33bebbfef.webp) | 264 KB |
| 除法与平均分 | [sharing-e7fa1760c748.webp](illustrated/sharing-e7fa1760c748.webp) | 298 KB |
| 除法与余数 | [remainder-ee3742224679.webp](illustrated/remainder-ee3742224679.webp) | 314 KB |
| 认识时钟与时间 | [clock-1dc04015b78e.webp](illustrated/clock-1dc04015b78e.webp) | 230 KB |
| 认识小数 | [decimal-3ac48b2e977c.webp](illustrated/decimal-3ac48b2e977c.webp) | 218 KB |
| 认识负数 | [negative-b8d3be501e9a.webp](illustrated/negative-b8d3be501e9a.webp) | 259 KB |
| 负数加减法 | [negative-operations-b91a462959e2.webp](illustrated/negative-operations-b91a462959e2.webp) | 257 KB |
| 奇偶数与密码 | [parity-2891a1563381.webp](illustrated/parity-2891a1563381.webp) | 304 KB |

十张 WebP 合计约 2.54 MiB，保持原图 1536×1024，网页按课程卡片比例裁切显示。格式转换使用 FFmpeg libwebp，quality85、compression_level6；没有脚本重绘或缩放原画。

`manifest.js` 提供课程 ID 到当前插画路径的映射，文件名包含内容 SHA 前缀。新封面和映射纳入静态缓存；图片加载失败时可使用旧 SVG 场景回退。原 SVG、角色素材与题目绘图保留。

完整提示词、参考图哈希和来源见 [前九章生成记录](GENERATION-V0120.md)、[余数章生成记录](GENERATION-V0130.md) 与 [机器可读回执](illustrated/generation.json)。内置工具没有公开可核实的模型版本，因此不推测模型名称或修订。原始 PNG 与带实际工具路径的记录保留在项目忽略目录 `.local/lesson-navigation/art/` 与 `.local/remainder/art/`。

## 后续新增封面的固定规则

新知识点沿用这套画风：暖色自然光、柔和纸艺与轻黏土的立体感、细腻但清楚的材质、圆润道具，以及正在参与学习活动的栗栗或松松。以当前 [分合封面](illustrated/bonds-a276f0cfd77d.webp) 和 [平均分封面](illustrated/sharing-e7fa1760c748.webp) 为同套参照，结合 `assets/companion/lili-idle.webp`、`songsong-idle.webp` 和森林主场景约束人物身份、衣着、配色。

每个知识点独立生成一张横向封面，重要人物和活动留在中央安全区域，适配课程卡片。画面表达对应学习情境，保持手脚和道具自然；避免无意义文字或错误算式。涉及钟针、等分、配对的画面要逐项核对。真正可作答的数量图继续由题目模型和程序绘制。

采用内置生图完成原画，脚本只承担格式转换等技术处理。每张保留实际提示词、参考图哈希、源 PNG 和成品 SHA；源文件与中间文件放工程忽略目录。新成品写入包含 SHA 前缀的 WebP 路径，更新 `manifest.js`、离线缓存和资源覆盖测试，不直接覆盖已接受文件。

验收时在实际课程卡片和游戏标题缩略图中检查风格、裁切、清晰度与加载失败回退，并检查电脑和 iPad 尺寸的显示。新封面连同知识点元数据、活动和录音一起接入，完整流程见 [章节扩展说明](../../docs/EXTENDING.md)。
