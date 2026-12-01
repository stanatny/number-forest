# 森林主场景

运行时文件：`assets/storybook/forest-world.webp`，1536 × 1024，222450 bytes。主场景为首页氛围插画，不用于判读数学数量。前景松鼠是独立 SVG，与做题区的同一角色保持一致。

由本项目于 2026-12-01 使用内置 `image_gen` 工具按 generate 模式生成，无参考图片，没有使用 CLI/API fallback。原始 PNG 保留在本机工程忽略目录 `.local/ui-upgrade/source-art/forest-world.png`，所选运行时 WebP 已实际保存进仓库。

后处理仅做格式与压缩转换：

```bash
cwebp -quiet -q 84 .local/ui-upgrade/source-art/forest-world.png -o assets/storybook/forest-world.webp
```

SHA-256：`6b43e119f02acab93c50e870548fb4b14ad6fde7317d28d058ca6c6fc05597a6`。

## 最终提示词

Use case: illustration-story. Asset type: polished hero illustration for an existing Chinese preschool math learning game called Number Forest, displayed as a landscape panel on a cream paper website next to a separate text column. Primary request: a beautifully crafted welcoming forest world in a layered paper-cut children's picture-book style, with rich but restrained detail, tactile matte paper, rounded silhouettes, soft occlusion shadows, gentle warm sunlight, a warm cream, forest green, sage, butter yellow, and apricot palette. Scene: a winding light sand footpath leads through a cozy woodland clearing past a charming little acorn-roof cottage, a small flower garden, a picnic clearing, and an enchanting treehouse with a simple analog clock; distant blue-green hills hint at more discoveries. Compose the most interesting destinations toward the center and right of a wide 3:2 landscape. Keep breathing room between destinations; one clear unified world rather than a collage of boxes. The very left edge should be airy pale cream/sage so it fades naturally into website paper. Foreground leaves create a soft stage frame at corners. Lighting and craft should feel like a premium modern illustrated children's book, playful and delightful for a five-year-old, never babyish, dark, or visually noisy. Constraints: no characters or animals (a separate consistent squirrel companion will be layered in the real UI), no text, no typography, no numbers, no labels, no UI elements, no logos, no watermarks. This is an atmospheric destination map illustration, not a countable mathematical diagram. Avoid realistic photography, plastic 3D toy rendering, thin technical outlines, excessive sparkles, busy object clusters, and vignette borders.

## 使用与降级

首页先预载主图，声明尺寸以预留布局。图片失败时退回仓库已有的 `assets/playful/hero.svg`；页面标题、主操作和九章入口始终由 HTML 提供。主图随游戏静态资源缓存，不依赖图片服务或外部 CDN。其余九章插画见 `assets/chapters/README.md`。
