# v0.10.1 松鼠一家：生成来源与完整提示词

当前运行资产的来源记录。全部使用内置 GPT `image_gen`，未使用 CLI/HF。旧版提示词保留在 `PROMPTS.md`、`FAMILY-PROMPTS.md` 作为历史，不代表当前外观。


---

# 女孩栗栗

# 栗栗 v0.10.1 来源

生成日期：2026-12-01。使用内置 GPT `image_gen`，所有调用 `transparent_background: true`。只做技术尺寸、留白与图集锚点对齐；没有脚本绘画或抠图。

旧版图及原件在 `.local/ui-upgrade/companion-source/family-v1/`。本版原始PNG、规范PNG、参数与实际浏览器证据位于当前目录。Idle参照旧版栗栗；其余pose严格参照本版 `lili-idle-normalized.png`。Wave初稿白色背景不合格，已使用单独GPT背景抽取调用修正，交付使用 `lili-wave-clean-original.png`。

工具源目录：`/Users/shanshuo/.codex/generated_images/01a17e50-4a76-7e33-9605-a14e72c8262c/`。

|姿态|原始工具文件|
|---|---|
|Idle|`exec-0978bd10-cda3-4ca1-9c94-5d6f257dfa5a.png`|
|Thinking|`exec-0f0b43d6-df83-48f4-a2b8-c3cb3cecb3f3.png`|
|Happy|`exec-c9428772-63d4-48f2-95a0-00eb42ee5c7c.png`|
|Wave初稿|`exec-d752b926-a3a5-4536-b4e6-8afb5c9bdd81.png`|
|Wave透明修正|`exec-1b205be2-3636-4077-bc1b-877d32c4d0eb.png`|

静态1024方画布，人物约80%高，脚底92%。图集1536×1024，6格512²、160ms/帧；所有帧脚底471px，脚掌中心275.5–276.5px。WebP quality92/method6/exact。参数见 `*-metadata.json` 与 `wave-verification.json`。

## Idle

```text
Use case: precise-object-edit / original character redesign. Reference is Lili the preschool girl squirrel. Make her a more DISTINCTIVE SMALL GIRL EXPLORER across FACE, BODY SILHOUETTE and CLOTHING together, while retaining family identity and exquisite painted layered-paper illustration style. This must be a substantive redesign, not just adding a tiny accessory to the same body.
Preserve family cues: apricot-orange squirrel, cream HEART-SHAPED face mask, warm brown expressive eyes, one small tooth, bushy curled tail with cream leaf tip marking, forest-green scarf and recognizable leaf-shaped clasp, small moss-green crossbody explorer satchel. No existing-IP imitation.
New Lili design: small circular face with compact short muzzle, petite round cheeks, wider open lively eyes, playful tilted eyebrows and curious smile. Give her a short light childlike body with narrow small shoulders, delicately small paws and short legs; very clearly a little child, not a tall adult. Her body should look notably lighter/slimmer than a stocky boy sibling would. Forehead hair is softly side-swept with a LARGE distinct green leaf-shaped hair clip at one side of her head, visible at tiny size; the clip and side-swept hairstyle change her silhouette, not just eyelashes.
CLOTHING: clear CORAL-PEACH short A-LINE explorer pinafore DRESS with a softly flared skirt hem, cream short-sleeve undershirt, subtle cream hem trim. The skirt is a large clear shape, not a tiny flap. Keep the forest-green scarf/leaf clasp and small green bag. Natural, age-appropriate fully dressed child cartoon, no grownup fashion or makeup. Bare rounded squirrel feet.
Pose: cheerful asymmetric greeting, head slightly tilted, one paw raised in a small wave, other rests near bag, both feet grounded. Friendly cheeky personality, two arms and two legs, tail/paws/ears entirely visible.
Output ONE square transparent full-body character, character about80% high with feet92% down, foot midpoint54% across. Ample transparent padding. Actual alpha=0 outside character, no floor/contact shadow, background, haze, symbols, food/counting props, text, labels, watermark or border. Same polished soft paper texture and warm family palette, no plastic 3D or photorealistic fur.
```

## Thinking

```text
Use case: identity-preserve. Edit this EXACT girl squirrel Lili into a friendly THINKING pose, preserving all established design and rendering. Keep the same petite child proportions, small circular cream heart-mask face, orange fur, wide brown eyes, one tooth, side-swept orange hair, VERY LARGE green leaf hairclip, forest-green scarf with leaf clasp, CORAL-PEACH A-LINE pinafore DRESS with cream hem/pocket/button details and cream short-sleeve undershirt, green crossbody satchel/strap, curled tail with cream leaf marking. Keep the exact clothes, hairstyle, face shape, size ratios, and refined softly painted paper texture. Do not replace the dress with trousers or expose the belly.
Change ONLY arm/expression: one small paw gently touches chin, other rests by bag, curious raised eyebrow, eyes looking slightly up and aside, reassuring little half-smile. Head lightly tilted. She should look thoughtfully playful, not worried/sad. Keep torso, dress hem and both feet planted at the reference positions; do not jump, grow or redesign. Full body including full tail and clip.
ONE transparent square character cutout, same overall scale/position as reference: about80% character height, feet baseline92%, foot midpoint54%. Comfortable transparent margins. Actual alpha=0 background, clean antialiased edges, no ground/contact shadow, haze, scenery, floating question marks/symbols, props, food/counting items, text/logo/border. One character, not sheet.
```

## Happy

```text
Use case: identity-preserve. Edit this EXACT Lili girl squirrel into a HAPPY encouraging pose. Preserve design identically: small round cream heart-mask face, brown eyes, small tooth, side-swept orange hairstyle with VERY LARGE green side leaf hairclip, petite slim child's short body, forest-green scarf and leaf clasp, full CORAL-PEACH A-LINE pinafore DRESS with same cream trim/buttons/pockets and cream short-sleeve shirt, green crossbody satchel/strap, curled tail cream leaf marking, refined painted layered-paper texture. Keep clothing, face, hairclip, body proportions and all family cues. Do not change outfit, make a taller adult or expose belly.
Change only expression/arms: broad delighted smile with one tooth, sparkling happy eyes, lifted friendly brows, one paw raised open outward in encouragement and other paw a small celebratory fist near cheek. Lively gentle head tilt. Both feet stay grounded in SAME positions as reference, skirt hem and torso stable. Happy supportive friend, no jumping or shouting. Full tail, ears and clip inside image.
ONE square truly transparent character image. Same scale/placement as reference:80% character height, feet92% down and midpoint54% across. No background, ground shadow, haze, confetti/stars, symbols, food/props, text, labels, logo or watermark. Clean antialiased edges and actual alpha=0 outside character.
```

## Wave

```text
Use case: identity-preserve. Create a SIX FRAME game sprite atlas of EXACTLY the new girl squirrel Lili in the reference. Lock her identity: petite slim child body and small circular heart-mask face, side-swept orange hair with VERY LARGE green side leaf clip, wide brown eyes and one tooth, green scarf/leaf clasp, full coral-peach A-LINE pinafore DRESS with cream hem/undershirt and identical pockets/buttons, green bag/strap, curled tail cream leaf marking, refined soft painted cut-paper texture. Never change dress to pants, hairstyle, proportions, face or colors.
ONE transparent1536x1024 landscape sheet, exactly3 columns by2 rows of512x512 square cells. No visible grid, panels, words, numbers or labels. Six full-body characters, reading order left-to-right then next row. They are sequential animation frames, not unrelated poses and not duplicates.
EXACT REGISTRATION: keep body, dress hem, feet, head scale and camera IDENTICAL across all six frames. Foot midpoint54% of each cell width, feet baseline92% down, character height80%. All tail/hairclip/paws/ears fully inside their own cell with ample transparent padding. No clipping or neighboring overlap. Other paw stays beside bag. Only one waving forearm/palm, eyelids/brows and slight tail-tip sway change; no torso rocking or foot jumps.
Sequence: frame1 open palm raised outward at head/shoulder height with eyes open and friendly smile; frame2 forearm tilts inward toward ear, eyes open; frame3 forearm outward, eyes half closed in a soft blink; frame4 forearm inward, eyes gently closed in smiling blink; frame5 forearm outward, eyes reopening; frame6 return to frame1 open-eyed gesture. Preserve dress/clip design in EVERY frame. Actual visibly different hand and eye frames.
Background must be completely transparent alpha=0, no colored haze/gradient/glow, no floor/contact shadows or checkerboard. Clean antialiased character contours only. No props/food, confetti, symbols, text/logo/border, motion trails or extra hands. Exact3x2 equal-cell atlas, production-ready animation asset.
```

## Wave transparency extraction

```text
Use case: background-extraction. The attached six-frame Lili sprite atlas has an unwanted WHITE BACKGROUND. Remove that background completely to genuine transparent alpha=0. Preserve ALL six characters EXACTLY: each frame's face, blinking/waving differences, hair, giant green leaf clip, CORAL DRESS with its cream trim/pockets/buttons, scarf, bag, tail, texture, pose, scale and pixel registration. This is ONLY background removal; do not redesign or reposition anything.
Output exact1536x1024 landscape3-column2-row atlas with same six drawings and all original transparent spacing. Outside each squirrel, including gaps between limbs/tail/dress and all space between frames, must be completely transparent. No white, gray, cream or colored backdrop, no translucent fog, no glow, ground shadow, checkerboard or new objects. The characters themselves must be opaque with clean antialiased contours. Keep the six distinct wave/blink frames and full-body crop. No text or extra marks. Return actual RGBA transparent cutouts, not a white image.
```


## 实际浏览器验证

Chrome（原生 channel）与 WebKit 在奶油背景下实看 122px / 146px 三静态，以及 220px 六帧裁切。所有态裙装、侧扫发和大叶夹一致；透明合成无可见红边/色雾、无邻格串入，脚底稳定。截图 `webkit-frame1.png`、`webkit-frame4.png` 及对应 Chromium 图；报告 `browser-verification.json`，实际录屏在 `video/`。


---

# 男孩松松

# 松松 v2 来源

2026-12-01，内置 GPT image_gen，transparent_background: true。旧runtime四图及原PNG已备份到 `.local/ui-upgrade/companion-source/family-v1/boy/`。

## Idle

工具原图 `/Users/shanshuo/.codex/generated_images/01a2322b-01b8-7b30-bfc2-9ecce72f7606/exec-588184bc-a5f1-4045-bd44-acc04d5d3dfa.png`，保留为本目录 `idle-original.png`。发布 `assets/companion/songsong-idle.webp`。只等比缩放、加透明留白和WebP转换（quality92 / method6 / exact），人物约80%高，脚底92%。参数见 `idle-metadata.json`。

最终提示词：

```text
Use case: illustration-story, original character redesign. The reference is the OLD Songsong, supplied only to keep the original squirrel family's warm orange/cream fur, curled tail leaf marking and exquisite painted-paper finish. Redesign the BOY's FACE, BODY PROPORTIONS and entire outfit substantially, so he is immediately distinct from his smaller delicate dress-wearing girl sibling even at122px. Do NOT just recolor the old character or preserve its long slim body.
ONE original preschool boy squirrel on a transparent square canvas. NEW BODY: noticeably squat, compact and sturdy, broad softly round tummy, short thick child legs and broad little feet, slightly wider shoulders, playful low center of gravity; clearly a little child, not an adult or muscular. NEW FACE: wider rounded-square cheek silhouette with broad soft muzzle and flatter cheek base, smaller rounded ears, confident friendly thicker straight eyebrows, lively brown eyes without long eyelashes, mischievous kind smile with one small front tooth. Short stiff spiky forelock, not a long swooping curl. A small soft cobalt-blue cap angled back on his head may frame the short forelock. Keep the family cream heart-shaped facial mask, but this is a fresh face shape and face proportions.
NEW OUTFIT: clear bright BLUE bib SHORT OVERALLS with wide straps, a large central bib pocket and rolled short hems over a simple cream short-sleeve shirt. SHORT red neckerchief with golden-yellow edge, tied in a small visible knot, not the old long yellow scarf. No vest and no crossbody satchel. His compact curled orange tail with cream leaf mark is fully visible beside body. Outfit big readable shapes, not tiny accessories.
Pose: warm confident open-palm greeting, one paw raised beside shoulder and distinctly away from face, other paw loosely on hip/overall pocket, feet planted with a little asymmetry and head tilt. Natural, lively, kind and ageappropriate. Exact two arms/two legs. Style exquisitely finished contemporary children's picture-book illustration, softly layered cut-paper/painterly textures, rounded forms with subtle dimensional shading, clean edges, cohesive orange/cream/blue/red-yellow palette. NOT plastic3D, not photoreal fur, not existing franchise imitation.
Composition: square1024 canvas, whole character about80% of image height, feet baseline92%, feet midpoint54% of width, ample transparent margins around full tail, ears, cap and paw. Truly transparent alpha=0 outside character. No scenery, no floor/contact shadow, no glow, no colored fog, no countable objects, no text, logo, symbols or watermark. ONE character, not a sheet.
```

## Thinking / Happy / Wave

独立三次内置 GPT 编辑，均严格参照本目录 `idle-normalized.png`。原图保留为 `thinking-original.png`、`happy-original.png`、`wave-original.png`。工具原件：

- thinking: `/Users/shanshuo/.codex/generated_images/01a2322b-01b8-7b30-bfc2-9ecce72f7606/exec-48205cfd-dfec-4699-b889-7959fd0fc4d0.png`
- happy: `/Users/shanshuo/.codex/generated_images/01a2322b-01b8-7b30-bfc2-9ecce72f7606/exec-df8d1da1-2386-473a-9f40-b80c830591d0.png`
- wave: `/Users/shanshuo/.codex/generated_images/01a2322b-01b8-7b30-bfc2-9ecce72f7606/exec-1107cc57-73d8-4d3f-bcc0-9ee480a6f2b6.png`

静态统一1024²，主体约80%高/脚底92%。Wave原图1536×1024，准确3列×2行；只技术分格、同倍率缩放、透明留白与1px脚底对齐，最终每格512²、160ms/帧，六帧脚底全471，脚掌中心276–276.5，真实手臂摆动和眨眼，无脚本绘画/抠图/假变形。原PNG的低alpha RGB在工具黑底可能显示彩色边缘；实际奶油合成与浏览器均无可见红点/色雾，因此未反复生图。

### Thinking 最终提示词

```text
Use case: identity-preserve. Edit the attached Songsong v2 boy squirrel into ONE THINKING pose, preserving this EXACT approved character identity and outfit. Do not redesign or thin him. He has a squat sturdy child body, short thick legs, broad little feet, a wide rounded-square cream heart face, flatter broad cheeks, small round ears, thick straight eyebrows, short spiky orange forelock, blue cap angled backwards, blue bib SHORT OVERALLS with wide straps/yellow buttons/large stitched pocket/rolled hems over cream short-sleeve shirt, SHORT red neckerchief with golden-yellow edge, and orange curled tail with the same cream leaf marking. Same lively brown eyes without eyelashes, one small tooth, and refined painted-paper cartoon finish.
Change only pose and expression: raised paw gently touches chin, other paw remains against hip/overall pocket, one eyebrow raised thoughtfully, eyes glance slightly up and aside, friendly curious small smile. Keep him confident and playful, not confused or upset. Full character, both feet in the SAME positions, body and head scale and proportions identical, no jumping. Entire cap, tail, ears and paws fully visible. Square composition, character about80% high, feet92% down and midpoint54% across, transparent breathing room.
Genuine alpha=0 transparent outside the character, no background, no floor/shadow, no glow or color fog, no floating question marks or symbols, no food/props, no lettering, logo or watermark. Exactly one character, not a sheet.
```

### Happy 最终提示词

```text
Use case: identity-preserve. Edit attached Songsong v2 into ONE HAPPY encouragement pose. Preserve this exact approved short sturdy boy squirrel, never slim him or change clothing. Same wide rounded-square cream heart face with broad flat-base cheeks, thick eyebrows, brown eyes without long eyelashes, one tooth, short orange spiky forelock, backwards blue cap, blue bib SHORT OVERALLS with yellow buttons, stitched front pocket, rolled hems, cream short-sleeve shirt, SHORT red/gold neckerchief, orange curled tail with cream leaf marking, refined painted-paper cartoon finish.
Change expression and upper-body gesture only: joyfully smiling mouth, raised cheerful eyebrows and bright eyes, one paw held up open in celebration, other paw a small proud fist near cheek. Both feet stay planted in exact reference positions, squat body proportions and scale unchanged. No jump, no whole body twist; friendly confidence, not manic or loud. Full cap, tail, ears and hands in frame.
1024square, character80% high, feet92% down and midpoint54% width, transparent clear margin. Outside character alpha=0 transparent, no floor/shadow/background/glow/haze. No confetti, stars, text, symbols, props, food, logos or watermark. Exactly one character, not a sheet.
```

### Wave 最终提示词

```text
Use case: identity-preserve. Create a six-frame greeting animation sprite atlas of the EXACT approved Songsong v2 in the reference. Lock his squat sturdy child build, short legs/broad feet, wide rounded-square cream heart face, thick eyebrows, brown eyes without lashes, one tooth, short spiky forelock, backwards blue cap, blue bib SHORT OVERALLS with yellow buttons/stitched front pocket/rolled hems, cream short-sleeve shirt, SHORT red/gold neckerchief, orange curled tail with cream leaf mark, exquisite painted-paper style. Do not change identity/clothing/body scale between frames.
ONE transparent1536x1024 landscape sheet, EXACTLY3 columns and2 rows of equal512x512 square cells, row-major order. Invisible grid: NO borders, panels, labels, numbers or text. Each character fully contained in its own square with clear margins, full ears/cap/tail/paws visible. Character height80% percell, feet baseline92%, feet midpoint54% across. CRITICAL: SAME torso/head/feet placement, camera and scale in every frame. Body/feet do not jump or slide, other paw stays on hip/overall pocket. Only waving arm/eyes and tiny tail-tip motion vary.
Six distinct frames: 1 raised open palm outward beside shoulder, eyes open and friendly smile; 2 forearm tilts inward toward cheek, eyes open; 3 forearm outward, eyes halfway through soft blink; 4 forearm inward, eyes fully gently closed in happy smile; 5 palm outward, eyes open; 6 returns to frame1 pose. Real arm angle and eye changes, not six duplicate images, not six unrelated character poses. Do not add extra hands or motion trails.
Outside all SIX characters must be actual alpha=0 transparency. No background/gradient/colored fog/halo/floor/shadow/checkerboard image. Clean antialiased character edges, no countable props, food, confetti, symbols, lettering, logos or watermark. Keep exact3x2 grid and no neighbor overlap.
```

## 实际浏览器验证

Chrome(channel chrome)与WebKit真实file页面均解码三张1024²静态图、1536×1024 atlas；146px和122px静态、220px CSS裁帧，实看清楚、无红边色雾/邻格串入/明显脚底跳动。截图 `webkit-frame1.png`、`webkit-frame4.png`（Chrome用chromium同名），数据 `browser-verification.json`，WebKit视频 `video/page@43e57395ade1ebcd3cd77043d954a0db.webm`。裁帧参数/差异在 `wave-metadata.json`，静态参数在 `poses-metadata.json`。最终四张已冻结。



---

# 成年父母

# 松鼠父母 v2 素材来源

2026-12-01，内置 GPT `image_gen`，`transparent_background: true`。未使用 CLI、HF 或脚本绘画。

## 设计变化

用户指出 v1 父母与孩子只有服装差异。本次将父母改为明显较小的头身比、长躯干和长腿：妈妈修长，长开衫与长桃色裙；爸爸宽肩、圆肚、成熟脸与长裤腿。保留橙毛、奶油心脸、卷尾叶纹和家族绘本纸艺质感。父母每张仍用1024方画布和脚底92%技术锚点，应用家庭合照应按实际年龄比例显示成人明显高于儿童，不能仅给四人同高盒子。

## 原图与处理

- v1 runtime和PNG备份：`.local/ui-upgrade/companion-source/family-v1/parents/`。
- 参照：上述 v1 `mama.webp`、`papa.webp` 与 `family-v1/lili-idle.webp`，均在内置 `view_image` 查看后传给生图。
- 工具原PNG：`/Users/shanshuo/.codex/generated_images/01a2322c-e1da-7483-a783-f499a5dc2710/exec-6dcac620-f907-41dc-9bc7-fcbc6fac570c.png`。
- 项目原PNG：`.local/ui-upgrade/family-v2-source/parents/parent-pair-original.png`，1774×887，RGBA，透明alpha0–255。
- 技术处理：按左右两格887×887切开，依据alpha≥64轮廓等比缩放至约819像素高，放入1024透明画布，脚底942。只切格/缩放/留白；没有重绘、语义变形或脚本抠图。
- 发布：`assets/companion/mama.webp`（113420字节）、`papa.webp`（117664字节），WebP quality92/method6/exact。归一化PNG、metadata.json保留在本目录。

## 实际尺寸验收与冻结

Chrome 与 WebKit 实际解码和截图检查：320px、146px、122px 三档奶油背景都没有红边、色雾、裁切或相邻人物混入。146px / 122px 下妈妈修长裙摆与爸爸宽肩圆肚仍明显，眼镜和长裤也可辨认。两引擎无 pageerror，报告为 `browser-verification.json`，截图为 `parents-{webkit,chromium}-actual-size.png`。root 已看原图并认可成年比例和人物差异；本组已冻结，不再生成新变体。

- mama SHA256：`8a7c30f5b985cb5e4db25e63813331965a2192e52646e2c3a610dcfb698c95d6`。
- papa SHA256：`d564a5d397677c43861c535e967fdda3bcf0e7bc7d17cfd340c6cbc3de501c27`。

## 完整最终提示词

```text
Use case: original-character redesign / illustration-story. Input1 is the old mother squirrel; Input2 the old father; Input3 the child Lili. The old parents look too much like children dressed in adult clothes. SUBSTANTIALLY REDESIGN ONLY THE TWO ADULT PARENTS with unmistakably grown-up FACE, BODY and AGE proportions, while keeping the same refined softly painted layered-paper family art style, apricot-orange fur, cream heart-shaped facial mask, brown eyes, one small tooth, curled squirrel tail with cream leaf-shaped tip marking. Do not include the child.
Create ONE transparent landscape pair sheet, aspect2:1, two equal square cells. Mother on LEFT, father on RIGHT, separated by generous transparent space. Each full body and full tail inside own cell; no overlap. No border/grid/labels. Adults should look about35–45 years old in natural cartoon terms, calm friendly parents, not elderly.
ADULT PROPORTIONS ARE THE MAIN REQUIREMENT: each head including ears is only about27–30% of whole standing height, clearly smaller relative to body than the child's huge head. Bodies about3.5 to4 head-heights tall, long adult torsos, long legs, developed shoulders, mature muzzles and smaller eyes relative to face. DO NOT reuse the child's circular baby head, giant baby eyes, stubby baby torso or tiny legs. Still warm appealing children's-storybook cartoon, not human realism.
MOTHER: tall and noticeably slender graceful adult silhouette, gently elongated oval face with a longer rounded mature muzzle, soft attentive almond-shaped brown eyes, slim elegant neck/shoulders, softly swept modest forelock. Warm closed-mouth reassuring smile, relaxed upright stance, one small paw open in welcome, other near waist. Long sage/forest-green OPEN cardigan falling to mid-thigh over a clearly visible long peach skirt/dress reaching lower calf. Skirt and cardigan create a long tapering adult outline, not child's A-line pinafore. Bare squirrel feet, simple leaf clasp at collar. The adult body must be clearly long below the head.
FATHER: visibly tallest and broadest, broad adult shoulders, substantial rounded belly, thick sturdy adult limbs, long deep forest-green trouser legs. Head is broad mature oval, broad cream muzzle, thick kindly eyebrows, small round dark-brown spectacles with readable eyes, short tidy forelock. Warm steady smile, calm planted stance, one paw easy greeting. LARGE rust-brown waistcoat stretched gently over round belly, cream collared shirt with rolled sleeves, dark green trousers. Not a baby in a vest, no enormous child eyes. Dad's width/weight distinct from slim mother.
Visual quality: polished original picture-book paper illustration with beautiful soft dimensional color planes and subtle tactile texture, no plastic3D, no photorealistic fur, no existing-franchise imitation. Character tops about12% down own cell and feet about92% down, enough clear margin. True alpha=0 transparency outside the two figures, no backdrop/colored fog/ground/contact shadow/scenery/props/food/text/logo/watermark.
```
