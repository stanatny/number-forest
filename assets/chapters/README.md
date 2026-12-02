# 数感森林课程封面

十个知识点各有一幅独立情境画。分合是在树洞厨房把松果装上托盘，平均分是湖边野餐，余数是在小火车货站打包。每个场景都有看得出在做什么的栗栗或松松。可从下表看原图。

| 课程 | 当前封面 | 大小 |
| --- | --- | --- |
| 分合、比较与规律 | [bonds-587e2c2f1148.webp](illustrated/bonds-587e2c2f1148.webp) | 107 KiB |
| 20 以内加减法 | [arithmetic-5fb2f70c6edb.webp](illustrated/arithmetic-5fb2f70c6edb.webp) | 104 KiB |
| 乘法与分组 | [groups-e0eba1d94d0f.webp](illustrated/groups-e0eba1d94d0f.webp) | 106 KiB |
| 除法与平均分 | [sharing-4076a5e65f4b.webp](illustrated/sharing-4076a5e65f4b.webp) | 113 KiB |
| 除法与余数 | [remainder-f00b8f26dc78.webp](illustrated/remainder-f00b8f26dc78.webp) | 116 KiB |
| 认识时钟与时间 | [clock-1f694e40d435.webp](illustrated/clock-1f694e40d435.webp) | 95 KiB |
| 认识小数 | [decimal-dc2c0041759e.webp](illustrated/decimal-dc2c0041759e.webp) | 109 KiB |
| 认识负数 | [negative-3a1d7c23da4f.webp](illustrated/negative-3a1d7c23da4f.webp) | 108 KiB |
| 负数加减法 | [negative-operations-0ff2c048ccaf.webp](illustrated/negative-operations-0ff2c048ccaf.webp) | 116 KiB |
| 奇偶数与密码 | [parity-c3afad524473.webp](illustrated/parity-c3afad524473.webp) | 118 KiB |

## 新增和替换课程插画

1. 用[汉字绿洲](../languages/oasis-scene.webp)或[字母海湾](../languages/bay-scene.webp)作材质和光照参考。采用温暖的水粉和剪纸绘本质感，近景、中景和远景有层次，笔触和纸纹在小图上仍清楚。不同学科保留各自的地貌、色彩、角色与教学道具。
2. 每课独立构图，挑一个能识别知识点的动作，加上角色原画作身份参考。栗栗戴绿叶发卡和围巾，穿珊瑚裙；松松反戴蓝帽，穿蓝背带裤和红黄领巾。封面不排题目文字，画面的数量不参与判分。题内由程序用单个绘本道具、格子、刻度或钟针表达准确的数学关系。
3. 用原图输出 840 × 560 WebP，作为 400 × 260 卡片的高分辨率资源。以 SHA-256 前 12 位命名，写入 `manifest.js`。从同一张原图导出 320 像素宽的 `thumbnails/<课程ID>.webp`。旧版书签使用的 SVG 地址只封装该幅插画的小预览。
4. 原始 PNG、参考图保存在项目忽略目录。记录提示词、参考哈希、源图和成品哈希到[生成记录](illustrated/generation.json)。执行 `npm run cache:images` 更新内容指纹。用正常网络和主动拦截大图两种方式打开目录、家长记录和练习；每种尺寸都应显示同一课程的插画。

当前原图暂存在 `.local/forest-redraw/`。旧版来源可见[前九章](GENERATION-V0120.md)和[余数章](GENERATION-V0130.md)的历史记录。
