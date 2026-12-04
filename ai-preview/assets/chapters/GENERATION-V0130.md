# 除法与余数封面生成记录

本章沿用已接受的绘本风格，由内置 GPT image_gen 单次生成新场景。参考为角色与画风参考，不是编辑目标；工具没有公开可核实的模型版本。

成品：`assets/chapters/illustrated/remainder-ee3742224679.webp`（1536×1024，321726 字节）。源 PNG 与完整工具来源保留于工程忽略目录 `.local/remainder/art/`。通过 FFmpeg libwebp quality85、compression_level6 转换，无缩放或脚本重绘。

检查：两篮各三颗、叶垫剩两颗，共八颗；人物身份、手部、无文字和裁切安全区通过目检。实际做题数量由程序生成。

## 实际提示词

```text
Use case: illustration-story.
Asset type: finished landscape course-cover illustration for the "division with remainders" chapter of an original Chinese preschool mathematics game.
Generate a new single wide 3:2 image, edge-to-edge painted background, no border, no panels, no caption or lettering, no logo, no watermark. These are style and character references, NOT edit targets. Reference1 is our original squirrel girl Lili: orange fur, cream heart-shaped face, large green leaf hairclip, coral dress, green scarf and explorer satchel. Reference2 is our original squirrel boy Songsong: broad round child face, orange fur, cream face, backwards blue cap, short blue overalls and red/yellow neckerchief. Reference3 is the accepted finished course-cover style, not a composition to copy.
Match both original squirrel children's faces, fur colors, clothing and accessories closely. They are lively curious five-to-six-year-old cartoon companions, with expressive engaged eyes, natural paws and a cheerful cooperative personality.
Scene: Lili and Songsong at a low wooden forest sorting table in warm leafy sunlight, discovering what is left over after packing equal groups. On the central foreground table are TWO open shallow little woven baskets, each visibly containing EXACTLY THREE large matching acorns, and EXACTLY TWO additional matching acorns left outside on a small open green leaf mat. Total eight acorns across this learning arrangement, not in the squirrels' paws. The two baskets must be the same size; each basket's three acorns are individually visible and easy to distinguish, arranged without overlap. Lili points with a natural paw to the two leftover acorns and looks curious; Songsong gestures toward the two packed baskets with an excited understanding expression. Clearly separate the small leftover leaf mat from the baskets so it reads "not enough to fill another same basket." Do not add other loose nuts, counting objects, printed numbers, equations, labels or mathematical symbols.
Visual direction: refined warm children's picture-book illustration, soft dimensional paper-and-clay forms, delicate illustrated fur and paper grain, rounded tactile props, gentle contact shadows, warm natural light, clean readable silhouettes. Harmonize sage green, warm cream, coral, honey-yellow and soft teal. Match the richness, material and style of reference3, while depicting a new distinct learning activity. A simple atmospheric forest workbench corner, gentle flowers in the far background; main action is the learning activity rather than distant buildings.
Keep both faces, basket grouping and leftover mat inside the central80% and within safe vertical crop, legible at400x260CSS pixels. Avoid heavy gloss, neon, photorealism, plastic toy product photography, dense scenery, extra characters or species, extra limbs, malformed hands, tiny UI details, or text anywhere. This cover introduces the topic; active problem quantities are separately rendered in code.
```

## 参考与成品哈希

- `assets/companion/lili-idle.webp`：`406a0e511296a2b8c2cc58dfc780ccdfc4b3e9603bee78666947e69ad8b93b82`
- `assets/companion/songsong-idle.webp`：`322a2ffd38ae37438f1ebebfae0a6367b36366cde4c3f535b8ed520087ef2bde`
- `assets/chapters/illustrated/sharing-e7fa1760c748.webp`：`e7fa1760c74811b315c54e9b09353b7e2f88fb901e1065347016116c6f02191f`
- 成品 SHA-256：`ee3742224679e481f4a6d332bedc3c99ea65a16efb1e6b53f812cdfe54a4ebef`
- 源 PNG SHA-256：`47c38869d0a345265121928a928f9994faf0f450938f4727de0930f5b100441a`
