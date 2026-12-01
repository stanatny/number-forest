# 栗栗姿态与动画提示词

全部使用内置 `image_gen`、`transparent_background: true`，不是 CLI。

## Thinking

参照图：`.local/ui-upgrade/companion-source/lili-idle-normalized.png`。

```text
Use case: identity-preserve. Edit target: the attached original squirrel explorer Lili character. Create ONE transparent square full-body THINKING pose for the SAME character, preserving identity EXACTLY. Keep the same orange/cream colors, heart-shaped facial mask, brown eyes, arched eyebrows, three forehead tufts, one small tooth, ears, leafy forest-green scarf clasp, green crossbody satchel and strap, cream belly, curled tail with its exact cream leaf marking, paper-like painted finish and anatomy. Do not redesign or restyle. Change only expression and pose: one paw gently touching chin, other arm relaxed near satchel, eyebrows expressing friendly curiosity, eyes thoughtfully looking a little up and to the side, a small encouraging half-smile. Head slightly tilted in a curious thinking gesture. NOT worried or sad, no question marks or floating symbols. Full character remains lively and asymmetrical, both feet grounded in the same positions and at the same scale as the reference. Preserve reference square canvas composition, overall character height about80%, feet at92% canvas height, tail entirely inside frame, comfortable transparent padding. No background, no floor, no ground shadow, no text, no logos, no extra props. Genuinely transparent alpha outside character. Return only this ONE character and pose, not a sheet.
```

## Happy

参照图：同一 idle 基准。

```text
Use case: identity-preserve. Edit target: the attached original squirrel explorer Lili character. Make ONE transparent square full-body HAPPY encouraging celebration pose of exactly the SAME character. Preserve character identity strictly: orange and cream colors, cream heart-shaped facial mask, big brown eyes, arched expressive eyebrows, THREE forehead tufts, ONE small front tooth, round ears, forest-green scarf and leaf-shaped clasp, green crossbody satchel/strap, cream belly, curled tail with identical cream leaf marking and its orientation, and the exquisite layered-paper painted texture. Do not redesign the character or make plastic 3D.
Change only pose and facial expression: joyful broad smile with one small front tooth, sparkling eyes, eyebrows lifted, one paw raised in a friendly little celebratory fist, other paw lifted open in encouragement. Head tilted playfully, shoulders lively; keep both feet resting in reference foot positions, no jumping. It should feel like a friend quietly delighted that the child succeeded, not shouting or manic. No confetti, stars, rays or symbols, just character.
Full body, same scale and relative body/face proportions as reference, character height about80% of square canvas, feet baseline at92%, fully visible tail and ears, ample transparent breathing room. Actual transparent alpha outside character. No scene, no backdrop, no floor/ground shadow, no text, no props or food, no border or logo. ONE character, not sprite sheet.
```

## Wave atlas

参照图：同一 idle 基准。

```text
Use case: identity-preserve. Asset: production sprite atlas of exactly the original squirrel explorer in the reference, for a short friendly wave animation. Preserve the character's identity and rendering EXACTLY: orange/cream heart-face, same eyes and eyebrows, THREE hair tufts, one small front tooth, green scarf/leaf clasp, green crossbody satchel/strap, cream belly, curled tail with cream leaf tip marking, detailed softly layered paper painting.
Output ONE transparent LANDSCAPE sprite sheet, exact aspect ratio3:2, preferably1536x1024 pixels. Exactly3 columns and2 rows of equal square512x512 cells. Each cell contains one full-body frame of the SAME character. Reading order is top-left, top-middle, top-right, bottom-left, bottom-middle, bottom-right. NO panel outlines, no colored panels, no cell numbers, no text, no labels.
CRUCIAL REGISTRATION: all SIX frames use IDENTICAL camera, body scale, body position, head size and foot baseline. Feet centered near55% width within each cell, baseline92% down each cell. Character height about80% of cell. Keep torso, satchel and feet in the SAME place across frames; only the waving arm, eyes/brows and a tiny natural tail-tip movement change. Stay fully within each cell with ample transparent margin. No neighboring frame overlap and no cropped ears/tail/paws.
Create a smooth small wave sequence with CLEAR successive ARM and EYE changes, NOT six duplicates and NOT six unrelated poses. Frame1: same idle reference friendly wave, palm slightly outward at shoulder/head height, eyes open. Frame2: raised forearm tilts inward toward ear, eyes open. Frame3: palm tilts outward away from ear, eyes start a soft blink. Frame4: forearm tilts inward toward ear, eyes gently closed in smiling blink. Frame5: palm tilts outward again, eyes reopened with smile. Frame6: returns to exactly frame1's friendly open-eyed pose so loop joins. Tail may sway only a little, no body jumping or whole-character rotation. Keep other paw resting by bag throughout.
Genuinely transparent alpha outside the six characters. No background or ground shadows, no motion trails/extra hands, no symbols or countable props. No scenery, no confetti, no watermark. Beautiful coherent preschool character animation frames.
```

## Atlas transparency cleanup

编辑图：`.local/ui-upgrade/companion-source/lili-wave-opaque-original.png`。

```text
Use case: background-extraction. Edit ONLY the background/transparency of this exact1536x1024 six-frame squirrel sprite atlas. Preserve the SIX character drawings and their exact sizes, pixel positions, poses, face details, and3-column2-row registration. The waving-hand and blink differences are intentional and must be kept. Remove ALL the brown/gray softly colored backdrop, glow, haze and ground shadow between and around the characters. Outside each character must be COMPLETELY TRANSPARENT alpha=0, with clean antialiased contours only. This is a game sprite atlas that will be overlaid on arbitrary backgrounds; there must be no translucent rectangular color fog or panel halos at all. Keep the squirrel itself fully opaque including fur/paper texture. Preserve exact1536x1024 landscape dimensions and all original character spacing. No new objects, no added text, no outlines, no changes to pose or character. Return transparent PNG artwork, not a checkerboard picture.
```
