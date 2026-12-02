# 学科伙伴动作原画

字母海湾和汉字绿洲的伙伴沿用[原有概念图](character-concepts.webp)中的物种、衣着和道具。造型参照[栗栗的挥手动作](../../../assets/companion/lili-wave.webp)，让三个学科都能在练习中显示一位正在回应孩子的绘本伙伴。

| 伙伴 | 识别线索 | 想一想 | 庆祝 |
| --- | --- | --- | --- |
| 沙沙 | 廓狐女孩，靛蓝画衣和速写本 | 托着速写本，铅笔靠在额边 | 举起画本，跳起来 |
| 墨墨 | 小龟男孩，姜黄衬衫和皮质书包 | 翻开书，托腮想一想 | 抱紧书，笑着举起手 |
| Piper | 海獭女孩，绿色背带裤和贝壳 | 把贝壳贴到耳边 | 踮起脚，笑着捧起贝壳 |
| Finn | 海鹦男孩，蓝白条纹围巾和蜡封信 | 收起翅尖，轻托鸟喙 | 张开翅膀，举起信封 |

每位伙伴各有招手（`wave`）、想一想（`thinking`）、庆祝（`happy`）三张透明 WebP。网页可直接使用 [assets/languages/companions](../../../assets/languages/companions) 中的独立图片。文件名前缀沿用 `shasha`、`momo`、`paopao`、`fanfan`，后两者分别对应 Piper、Finn，保留已有学习档案的角色选择。

## 素材来源

2026-12-02 使用内置 GPT ImageGen 为每位伙伴各生成一张 2172 × 724、带透明通道的横排动作图。角色身份参考上面的概念图，绘制风格参考栗栗的挥手动作。三列按自然顺序拆出各个动作，按角色统一缩放和足底对齐，以 448 × 448、WebP 质量 84 导出。四张原始 PNG 及打包记录保存在工程内的 `.local/language-companion-art/`。运行时 WebP 的 SHA-256 登记在[图片缓存清单](../../../assets/image-cache.js)。

### 生成提示词

各角色使用“角色说明 + 共用画面要求 + 三个动作”的顺序。启用透明背景，两个参考文件依次为概念图和栗栗的挥手图。

共用画面要求：

> Create a production-ready transparent PNG pose sheet for a preschool picture-book game. One wide canvas, 3 isolated equally sized FULL-BODY drawings of the SAME character in ONE HORIZONTAL ROW, positioned in the center of three equal columns. Wide empty transparent gutters; no touching, no cropping. Exactly three figures, no landscape, no text, no scene, no color tiles, no ground or cast shadows, no decorative elements. The first reference supplies the character design; the second supplies the approved NUMBER FOREST toon style: thick soft warm contours, big clear irises with highlights, rounded chibi proportions around two and a half heads tall, plump gestural silhouette and smooth softly shaded painted paper shapes, gentle fabric/paper texture. Convert the animal to that expressive original high-end book-game cartoon style. Do not draw any squirrels or other characters. Keep identical clothes, colors, body proportions and species in all three. Keep hands/wings, tails and footwear fully visible, with transparent padding. Same eye level and near-front three-quarter camera, address the child. Make the poses clearly readable at 100 pixels on an iPad. Left, center, right actions in exact order:

**shasha**

Sasha, only the small fennec FOX girl on the far left of reference 1. Almond sand-gold fur and huge upright pink-inner ears, cream muzzle and blonde forelock, fluffy cream-tipped tail. Indigo belted artist smock, pale rolled cuffs, and ochre spiral-bound pocket sketchbook with yellow pencil.

1. holds sketchbook to hip and waves a paw
2. studies her open sketchbook, pencil at temple, squinting thoughtfully
3. beams delightedly while raising the sketchbook and lifting one foot

**momo**

Momo, only the small TURTLE boy second from left in reference 1. A soft pale olive head with darker olive spots, golden underside, curved amber-brown shell, mustard short-sleeved button-up shirt, khaki shorts, leather satchel that holds his small storybook.

1. a friendly low wave, book tucked at his side
2. head tilted curiously, turned toward his open storybook and one thoughtful finger touching his chin
3. throws a fist up and hugs his book, bounces on one foot with a big joyful smile

**paopao**

Piper, only the young brown SEA OTTER girl third from left in reference 1. Rich brown fur, light cream muzzle, short otter ears, curved fuzzy tail, tied brown forelock bun with green ribbon. Ivory rolled-sleeve blouse, leaf-green bib overalls with round honey buttons, peach spiral seashell.

1. waves one paw to the viewer with the peach shell near her chest
2. holds the seashell up to one ear, eyebrows raised while listening, head tilted
3. both paws lift the shell, ecstatic playful little skip, delighted open smile

**fanfan**

Finn, only the PUFFIN boy at the far right of reference 1. Navy feather hood and wings, white cheeks and belly, big triangular orange/yellow beak, short orange webbed feet, long navy-and-cream striped scarf, cream envelope with a red wax seal.

1. turns his face toward viewer, waves a wing with his envelope in other wing
2. tilts his head in thought, wing held near beak and his envelope tucked against chest
3. springs up with one foot, wings raised and an envelope proudly held aloft, beaming smile

### 原始 PNG 校验值

- `shasha.png` — `528ee3b14b625b4884e947c03c6d771686dfdcca0effc08ed0b73c6f8938863d`
- `momo.png` — `059205a73d2eacdee19f0d2b43a48d8cfe9870e982158f69725b39248f6d3f78`
- `paopao.png` — `1827cdc14658633e7b97e5a03b56646363a4e61d4d3a8efede07ca46b8709c00`
- `fanfan.png` — `2477c5fcc880cfe00c1729f0bc3f5473205a403fd73a57801cedef518c2a14c6`

## 海湾与绿洲的舞台

字母海湾使用 [码头背景](../../../assets/languages/bay-scene.webp)，汉字绿洲使用 [绿洲背景](../../../assets/languages/oasis-scene.webp)。两张场景分别用 GPT 图像生成，输出后缩至 1200 像素宽，再以 WebP 保存。角色由页面叠在风景前，因此换伙伴或做动作时可以保留同一幅背景。

两幅图共用的画面要求为横向、儿童视线高度、阳光下的纸雕与水粉、圆润清楚的轮廓，左侧淡入奶油色纸面，中央下方留出伙伴站立的空间。海湾画防波堤、帆船、远处的条纹灯塔和近处木码头；绿洲画浅杏色岩壁、绿色泉水、棕榈、开花的仙人掌和远处的小书屋。背景本身只含风景与道具。
