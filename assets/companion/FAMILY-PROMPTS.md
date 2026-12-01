# 松鼠一家：最终生成提示词

2026-12-01，全部使用内置 GPT `image_gen`，`transparent_background: true`。原始 PNG 保存在项目 `.local/ui-upgrade/companion-source/`；没有使用 CLI、HF 或第三方角色素材。

## Songsong idle

参照图：`lili-idle-normalized.png`。

```text
Use case: illustration-story, original character family expansion. Reference image is Lili, the girl squirrel. Create her BOY squirrel sibling Songsong as a new distinct original character, not a recolor of her face. ONE full-body character on a genuinely transparent square canvas. Keep the family art direction: exquisitely finished children's picture-book cartoon, softly layered cut-paper/painted texture, apricot-orange fur, cream heart-shaped face and belly, brown eyes, a small front tooth, bushy curled tail with cream leaf marking. Avoid plastic 3D or realistic fur.
Songsong identity: shorter neat two-point forehead tuft rather than Lili's long swooping three tufts, rounder slightly broader cheeks, lively curious confident eyebrows, big open warm brown eyes without long eyelashes, cheerful mischievous but kind grin with one tooth. He is the same preschool age and scale as Lili. Clothing: bright teal-blue small explorer vest, golden-yellow scarf with a leaf-shaped clasp, small teal crossbody pouch. Keep clothing simple and clearly readable at small sizes, distinct from Lili's green scarf. No lettering to label gender.
Pose: lively asymmetrical friendly greeting, head slightly tilted, one paw raised open for a wave, other paw relaxed against pouch strap, weight on one foot, both feet grounded. Clear two arms/two legs. Tail fully visible, hands not merged into face. Original personality, not an existing franchise character.
Composition: square, full body occupies80% of image height, feet at92% down canvas, feet midpoint near54% across canvas, ample clear margin around ears/paws/tail. No cropping. Exactly one squirrel. Background actual alpha=0 transparent, no scene, no floor or ground shadow, no glow, no props/food/countable objects, no decorative stars, no text/logos/watermark.
```

## Songsong thinking

参照图：`songsong-idle-normalized.png`。

```text
Use case: identity-preserve. Edit target is Songsong, this exact original boy squirrel explorer. Create ONE transparent square full-body THINKING pose of the SAME boy. Keep identity EXACTLY: short two-point orange forehead tuft, round cream heart-shaped face, open warm brown eyes WITHOUT long eyelashes, cheeky confident eyebrows, one small tooth, orange ears/fur, cream belly, teal-blue explorer vest with yellow buttons and pockets, golden-yellow scarf and leaf clasp, small teal crossbody pouch/strap, curled tail with same cream leaf marking, finely painted soft paper texture. Do not turn him into the girl squirrel, do not change hair, colors, proportions, clothing or accessories.
Change only pose and expression: one paw touches chin thoughtfully, other paw rests near pouch strap, head lightly tilted, eyes looking a little up and aside, one brow raised in friendly curiosity, mouth a small thoughtful smile. He is curious and confident, never sad/frustrated. Both feet remain on the same baseline and in the same place as reference. Full body, tail/ears/paws entirely visible. Square transparent composition, character height80%, feet92% down and centered near54% width, comfortable empty margins.
Genuinely transparent alpha=0 outside character; no floor, shadow, backdrop, colored haze, symbols/question marks, props, food, text, labels, logo or watermark. One character, not a sheet.
```

## Songsong happy

参照图：`songsong-idle-normalized.png`。

```text
Use case: identity-preserve. Edit target: Songsong, the exact original boy squirrel explorer in the reference. Create ONE full-body HAPPY encouragement pose of the SAME boy on a transparent square canvas. Preserve identity and art finish strictly: short two-point forehead tuft, rounded heart-shaped cream face, warm brown eyes WITHOUT long eyelashes, confident eyebrows, one small front tooth, orange fur/ears, cream belly, teal-blue explorer vest with two pockets and yellow buttons, yellow scarf with green leaf clasp, teal crossbody bag/strap, curled tail and same cream leaf marking, softly painted layered-paper texture. Do not change clothing, colors, silhouette proportions, or make a new squirrel.
Change pose/expression only: delightfully broad smiling mouth with one tooth, bright happy eyes and lifted brows, one paw raised open outward in encouragement, other paw in a little celebratory fist near cheek. Head slightly tilted, playful shoulders. Both feet remain grounded at the SAME positions as the reference, no jump. Tail completely visible. No manic expression or exaggerated shout.
Character about80% of square canvas height, feet baseline92%, feet midpoint54% width, ample transparent margin, no cropping. Background actual alpha=0, clean character cutout without colored fog, ground shadow or scenery. No stars/confetti, no numbers, text, labels, props, food, logos or watermark. Exactly ONE character, not a sheet.
```

## Songsong wave

参照图：`songsong-idle-normalized.png`。

```text
Use case: identity-preserve. Create a game-animation sprite atlas of Songsong, the exact boy squirrel explorer in the attached reference. Preserve every identity detail: short two-point forehead tuft, broad heart-shaped cream face, warm brown eyes without long eyelashes, confident curious eyebrows, one small tooth, orange/cream fur, teal-blue vest with yellow pocket buttons, golden-yellow scarf with leaf clasp, teal crossbody pouch and strap, curled tail with cream leaf marking. Same refined painted cut-paper family style, no redesign.
ONE transparent1536x1024 LANDSCAPE sprite sheet. EXACTLY3 columns and2 rows of equal512x512 square cells. Six frames, row-major order. Invisible grid: NO outlines, panel backgrounds, labels, frame numbers or text.
Crucial: use identical camera, scale, body/head proportions, torso/feet position in all frames. Character about80% of each cell height, feet at92% down each cell, feet midpoint54% across. Entire tail/paws/ears stay within own cell with clear transparent margins. Feet/torso/bag remain still. Only waving arm, eyes and a slight tail-tip sway change. No body jumps, no sliding or whole-body rotation.
Specific six-frame wave: 1 friendly open palm raised outward, eyes open and smile; 2 forearm tilts inward toward ear, eyes open; 3 forearm/palm tilts outward, eyes halfway through gentle blink; 4 forearm inward with smiling eyes softly closed; 5 palm outward with eyes reopened; 6 return to frame1 gesture and open-eyed friendly smile. Keep the other paw beside pouch in all6. These must be different animation frames, not six identical images or six unrelated poses. Stable feet and head, real moving paw and blink.
Genuinely transparent alpha=0 outside all characters. Completely REMOVE all backdrop, colored fog/halo, ground shadows, checkerboard and gradients; clean antialiased character edges only. No props, food, stars, symbols, motion trails, labels or watermark. Do not add extra hands. Exact3x2 grid, no overlap between cells.
```

---

# 松鼠父母素材来源

生成日期：2026-12-01。内置 GPT `image_gen`，`transparent_background: true`，非 CLI/HF。

参考图：`lili-idle-normalized.png` 与 `songsong-idle-normalized.png`，均来自本项目原创角色。

工具原始 PNG：`/Users/shanshuo/.codex/generated_images/01a23219-2b3e-7cb0-a89b-c99fbe68ff49/exec-7390997b-9ad2-4b96-a6ff-1d8f383ea028.png`。
项目保留原件：`.local/ui-upgrade/companion-source/parents/parent-pair-original.png`。

交付：`assets/companion/mama.webp`、`assets/companion/papa.webp`。各为 1024 × 1024、保留 alpha 的 WebP（quality 92、method 6、exact）。只做技术切格、等比缩放和透明留白，没有脚本绘制或抠图；形状高度约 80%，脚底约 92%，脚掌中心约 x = 552。具体参数见同目录 `metadata.json`。

WebKit 与 Chrome 均实际检查 146px 和 320px 的奶油背景显示，WebP 正常解码，没有可见红边、色雾、邻格人物或裁切。截图：`parents-webkit-actual-size.png`、`parents-chromium-actual-size.png`；报告：`browser-verification.json`，均位于本目录。妈妈的开衫/裙装、爸爸的眼镜/马甲在 146px 仍可辨认。

## 完整最终提示词

```text
Use case: illustration-story. Asset: two original adult squirrel family characters for a preschool forest game. Input images are reference characters Lili and Songsong; use them ONLY as strict family art-style, fur-color, face-mask and tail-marking references. Do not include the children in the new image.
Create ONE transparent landscape character sheet with exactly TWO full-body adult squirrels side by side, mother on the LEFT, father on the RIGHT. Exact2:1 canvas aspect ratio, two equal square cells, preferably2048x1024. Absolutely no borders, cell labels, numbers or text. Each adult fully inside their own square cell with ample clear transparent separation, including full curled tail and ears; they do not overlap or hold hands. Character height around80% of its cell, feet baseline92% down, feet midpoint54% across each cell.
Shared family identity: orange/apricot fur, warm cream heart-shaped face and belly, one small front tooth, warm brown expressive eyes, rounded ears, bushy curled tail with the distinctive cream leaf-shaped tip marking seen on the children. Exquisite contemporary children's picture-book cartoon, gently dimensional layered paper/painted forms, subtle tactile paper texture, clean soft edges, warm and friendly. No realistic fur, no plastic 3D, no existing franchise imitation.
MOTHER left: clearly an adult parent with a slightly longer elegant torso and more mature gentle face than the children, kind warm attentive eyes, softly swept short forelock, calm reassuring smile. Sage-green open cardigan with simple leaf clasp over a muted warm peach dress, simple rounded bare squirrel feet. Relaxed slight head tilt, one paw softly open in welcome, the other resting naturally near her waist. Rounded graceful silhouette, not a child wearing adult clothes.
FATHER right: clearly an adult parent, a little broader and taller in body proportions, steady warm face, short tidy forehead tuft, thick soft eyebrows and small round warm-brown spectacles that leave his eyes readable. Rust/cinnamon waistcoat over a cream shirt, deep forest-green trousers, bare squirrel feet. Easy relaxed stance, one paw resting lightly at his side and the other in a small friendly greeting. Approachable and reassuring, no stern expression or exaggerated muscles.
Background must be genuinely TRANSPARENT alpha=0 everywhere outside the two characters. No scene, no ground, no ground/contact shadows, no halos, no gradients, no food, no tools, no books or countable props, no extra characters, no text/logo/watermark. Keep their anatomy clear: each has2 arms and2 legs.
```
