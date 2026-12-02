# 扩展章节

章节由两部分组成：`NumberForestCore.registerChapter()` 注册题目规则；界面可以复用内置 `kind`，也可以通过 `NumberForestViews.register()` 注册新的场景。入口、每轮 10 题、提示、纠错、关联算式和本机记录由应用共用。`src/feedback.js` 单独负责解释答案，避免把每份数量、组数、数线位置和时钟时间混成同一种数量。

## 挂入学科主页与全园徽章册

使用共享课程卡展示知识点和活动插画。新增课程时，在 `src/park-badges.js` 中用同一个课程 ID 登记奖章、中英文名称与图案。数学课程的新章面用 `assets/badges/forest/<课程 ID>.webp`，运行 `node scripts/build-badge-art.mjs` 更新通关动画的内嵌图，再用 `npm run cache:images` 更新离线清单。让领奖页和全园徽章册读取同一通关记录。首次通关要点亮对应奖章，重复通关只更新学习记录。用两个孩子的档案检查收藏隔离，并在字母海湾检查整本收藏册的英文显示。

## 先复用现有场景

新建 `src/chapters/picnic-add.js`，注册一个独立章节：

```js
NumberForestCore.registerChapter({
  id: 'picnic-add',
  title: '5以内加法',
  subtitle: '把两篮放在一起',
  description: '用 5 以内的两部分练习合起来。',
  categoryId: 'operations',
  keywords: ['加法', '合并', '5以内'],
  curriculumOrder: 25,
  accent: '#47866d',
  level: '5 以内',
  generator({ integer }) {
    const a = integer(0, 5);
    const b = integer(0, 5 - a);
    const total = a + b;
    return {
      kind: 'add',
      prompt: `原来有 ${a} 颗，又送来 ${b} 颗，一共有几颗？`,
      instruction: '可以先把两篮合起来，再数一数。',
      answer: total,
      maxAnswer: 5,
      answerLabel: '一共有几颗？',
      unit: '颗',
      model: { a, b },
      relations: [`${a} + ${b} = ${total}`, `${total} − ${b} = ${a}`],
      hint: `从 ${a} 开始，再往后数 ${b} 个。`,
      success: `两部分合起来有 ${total} 颗。`
    };
  }
});
```

在 `index.html` 中加入章节脚本，保留现有生产脚本。下面只展示相关脚本的先后关系，不是替换整段入口的完整清单。知识分类注册需在 `catalog.js` 之后执行，章节图片映射需在应用之前加载。保持普通脚本和相对路径，才能继续直接用 `file://` 打开：

```html
<script defer src="src/core.js"></script>
<script defer src="src/catalog.js"></script>
<script defer src="assets/chapters/manifest.js"></script>
<script defer src="src/feedback.js"></script>
<script defer src="src/views.js"></script>
<script defer src="src/audio.js"></script>
<script defer src="src/chapters/picnic-add.js"></script>
<script defer src="src/app.js"></script>
```

`id` 必须唯一且非空。使用简短的英文字母、数字和连字符作为 ID；它也用作本机记录的键。`title`、`subtitle`、`description`、`accent`、`level` 是章节元数据。注册器还保存 `icon`，但当前主页使用应用内的图标映射，新章节会获得默认图标。独立的提示文案、小收藏和屏幕外活动目前位于 `app.js`，未配置时会使用通用文案。

内置场景需要以下模型：

| `kind` | `model` | 约束 |
| --- | --- | --- |
| `bonds` | `{ total, visible }` | `0 ≤ visible ≤ total`，答案为 `total − visible`。 |
| `compare` | `{ a, b, ask }` | `a ≠ b`；`ask` 为 `more` 或 `less`，答案是较大或较小的实际数量，不是左右选项的编号。 |
| `sequence` | `{ values, step, missingIndex }` | `values` 是四项等差数列，其中一项为 `null`；答案为缺失数字。内置步长为 `+1`、`+2`、`−1`。 |
| `add` | `{ a, b }` | 非负整数，答案为 `a + b`。 |
| `subtract` | `{ a, b }` | `0 ≤ b ≤ a`，答案为 `a − b`。 |
| `numberline` | `{ start, step }` | `step` 是带正负号的非零整数，答案为落点 `start + step`，不是跳跃步数。 |
| `groups` | `{ perGroup, groups, previousGroups }` | `previousGroups = groups − 1`，答案为 `perGroup × groups`。 |
| `group-total` | `{ perGroup, groups, total }` | `total = perGroup × groups`，答案为松果总数，单位为“颗”。 |
| `group-count` | `{ perGroup, groups, total }` | 同上，答案为 `groups`，单位为“篮”。 |
| `sharing` | `{ total, groups, perGroup }` | 份数为正整数，`total = groups × perGroup`，答案为每份数量。 |
| `pack` | `{ perGroup, groups, total }` | 答案为 `total ÷ perGroup = groups`，单位为“袋”。 |
| `clock` | `{ hour, minute }` | 当前内置答案界面支持 `hour` 为 1–12、`minute` 为 0 或 30，答案编码为 `hour × 60 + minute`。 |
| `clock-forward` | `{ hour, minute, advance, targetHour, targetMinute }` | 起点和终点均用 1–12 点及 0/30 分钟；`advance` 为 30 或 60，答案编码为 `targetHour × 60 + targetMinute`，需正确跨过 12 点。 |

题目需提供 `kind`、`prompt`、`instruction`、`answer`、`maxAnswer`、`model`、`relations`、`hint`、`success`。建议同时提供简短的 `answerLabel` 和 `unit`；内置题目均已提供，单位可为“颗”“篮”“袋”或空字符串。数列和数线位置不使用物品单位，时钟答案也不显示“颗”。`answer` 与 `maxAnswer` 必须是非负整数，且答案不能超过上限。普通数字面板会显示从 0 到 `maxAnswer` 的全部按钮，因此应使用合适的上限。

生成器可读取 `round`（从 0 开始）、`integer(min, max)`（含两端）、`random()` 和 `challenge`。目前应用每轮传入题序，`challenge` 默认为 `false`；测试可注入随机函数以复现题目。继续探索依赖已保存的种子重新生成同一题，因此题目中的随机选择必须使用传入的 `integer()` 或 `random()`，不要直接调用 `Math.random()` 或按当前时间出题。生成器保持纯逻辑，不访问 DOM、本机存储或网络。

小数、负数与奇偶章节采用独立脚本注册。提供 `choices: [{ value, label }]` 可在通用答题区显示文字或带符号的选项。`value` 仍为非负整数，`label` 是试填、反馈和结算中显示的数学答案。例如可把 `0.3` 存成十分之三（`value: 3`），把 `−2` 存成加偏移后的整数。设置 `codeLength` 的题目使用固定长度的逐位输入，`maxAnswer` 为 `10 ** codeLength - 1`，前导零按字符串恢复。`practice` 提供 `title`、`tokens` 和具体的 `explanation`。公式词元使用 `{ text, role, label }`，待填位置使用 `{ target: true, role: 'result', label }`。题干和反馈仍可用 `hint`、`success` 和 `relations` 补充讲解。

v0.2 的内置生成器按 `round % 10` 安排题型，数量在合法范围内抽取，不做去重，也不保证所有组合等概率。“分合、比较与规律”的分合仍在 10 以内，比较和数序到 20；“20以内加减法”包含和为 11–20 的加法、20 以内减法、补数和数线任务；成组与平均分的总数不超过 20，每组至多 5 颗。成组和平均分的第一个任务保留固定引导题。时钟题序 0–2 是整点、3–5 是半点、6 和 8 是随机整点或半点，7 和 9 分别推进 30 和 60 分钟。

## 解释正确与错误答案

`NumberForestFeedback.describe(task, selected, { bowls, changed } = {})` 返回展示数据，不计分、不写存储，也不修改题目或交互状态。常用字段包括：

- `correct`：整个任务是否满足要求。平均分在操作过场景后，还要求所有松果分完且各份相等。
- `kind`、`taskKind`：反馈呈现类型与原题型。反馈类型包括 `quantity`、`compare`、`sequence`、`numberline`、`sharing`、`clock` 和无效输入的 `input`。
- `selected`、`target`、`direction`、`difference`：所选答案与目标。数量题的 `direction` 为 `more`、`less` 或 `equal`，`difference` 为绝对差；答错的时钟题这两项为 `null`，不能把时间编码相减后当成物品数量。
- `unit`、`differenceUnit`：答案单位与差异单位。数线答案是位置，没有单位；纠正位置的差异以“步”表达。
- `title`、`message`、`spoken`：简短反馈标题、解释和可用于朗读的完整文本。
- `model`：对应题型的解释数据。分合给出已补后的总数；比较给出左右数量和成对后剩余数；数列给出规律与完整数列；数线给出起点、落点和修正方向；平均分给出未分完数量、各份差异；时钟给出目标时分及指针角度，时间推进另给起点和推进分钟数。

`sharing` 的数字答案正确但摆放不完整时，`direction` 仍为 `equal`、`difference` 为 0，而 `correct` 为 `false`。此时根据 `model.reason` 的 `remaining`、`unequal` 等值解释场景，不要显示为口算答错。比较多少题应提示题目要找较多还是较少的一边，不能把它展示成“还要补几颗”。

新增题型若有新的答案含义，应同时扩展反馈规则和测试；仅复用通用整数判断不会自动得到合适的单位、比较图或解释。

## 记录与进度版本

v0.2 每轮 10 题。已有完成数、首答正确数、辅助完成数、重试数和探索次数继续累计；旧版 5 题时长从 `bestMs`、`lastMs` 保留到 `legacyBestMs`、`legacyLastMs`，新的 10 题时长另计，使用 `timingRounds: 10` 标识。不要把两种长度的最快用时直接取最小值。

未完成进度的存储键仍为 `number-forest-session-v1`，内容版本已改为 `version: 2`。旧内容版本 1 使用的题型安排和随机规则已改变，不能只凭旧种子继续生成；新版不恢复它，并在首页说明需要重新开始一轮。已完成的累计记录保留。今后修改生成规则时，也应检查相同种子和题序是否仍能重建原题。

## 添加新的操作场景

如果现有画面不能表达新的数量关系，为题目设置新的 `kind`，然后在 `app.js` 加载之前注册渲染器。例如，将上例的 `kind` 改为 `picnic-add-scene`，再添加：

```js
NumberForestViews.register('picnic-add-scene', {
  render(ctx) {
    const { a, b } = ctx.task.model;
    const joined = ctx.solved || ctx.local.joined;
    return `<div class="scene">
      <div class="scene-note">${joined ? '两部分合起来' : '两部分分开看'}</div>
      <div class="basket-fruit" role="img" aria-label="${a} 颗和 ${b} 颗松果">
        ${ctx.acorns(a)}
        ${joined ? '' : '<span class="operator-symbol">＋</span>'}
        ${ctx.acorns(b)}
      </div>
      ${ctx.solved ? '' : '<button class="secondary-button" data-picnic-toggle>合起来／分开看</button>'}
    </div>`;
  },
  bind(root, ctx) {
    const button = root.querySelector('[data-picnic-toggle]');
    if (button) button.onclick = () => ctx.update({ joined: !ctx.local.joined });
  }
});
```

`register(kind, view)` 要求唯一的 `kind` 和 `render(ctx)` 函数。应用会优先寻找注册的渲染器，再使用内置场景。避免占用已有 `kind`，以免影响其他章节。

| 渲染器方法 | 行为 |
| --- | --- |
| `render(ctx)` | 必需，返回场景 HTML；答对后仍会调用，可用 `ctx.solved` 展示完成状态。 |
| `answer(ctx)` | 可选，返回答案区域 HTML；省略时使用默认数字面板。 |
| `bind(root, ctx)` | 可选，在每次页面渲染后绑定该场景的操作。`root` 是页面的 `main` 元素。 |

`ctx` 提供以下字段与方法：

- `task`：当前题目；视图读取它，不应修改题目规则或正确答案。
- `solved`、`hinted`：当前是否答对、是否点过提示。
- `local`：本题专用的交互状态，新题开始时为 `{}`。当前自定义状态只在内存中保存，刷新后继续探索会重置为 `{}`；内置场景的摆放状态另有持久化。使用简单数据，避免保存 DOM 节点、函数或循环引用。
- `update(patch)`：将字段合并到 `local` 并重新渲染。不要直接修改 `local` 后期待页面自动刷新。
- `escape(value)`：转义插入 HTML 的文字。
- `acorns(count, className)`：生成松果图形；需自行提供让读屏可理解的数量说明。
- `announce(text)`：把操作结果交给页面的无障碍播报区域。

需要主动演示解法的视图可调用 `ctx.explain(patch)`，会标记已看提示、合并 `local` 并重绘，不提交答案。负数加减视图提供 `maxStage`，应用校验并保存本题的演示步骤，刷新后恢复。

每次渲染都会替换游戏 DOM，事件需在 `bind` 中重新绑定。视图返回的 HTML 应来自受信任的代码；动态文字使用 `escape()`。按钮使用原生 `<button>`，为图形操作补上清晰的标签，并验证触摸和键盘操作。

若自定义章节必须恢复排列、拖动位置或多步进度，需要先扩展并验证会话存储接口，不能把内置章节的恢复行为直接当作自定义 `local` 的保证。

自定义 `answer(ctx)` 时，用 `<button data-answer="整数">选项文字</button>` 提供答案。应用会处理选择、确认按钮、提示和正确性检查；不要再创建 `check-button` 或 `hint-button`。当前通用检查只比较整数答案，不支持章节自带的检查函数。若新任务需要验证排列、拖动位置或多步操作，须扩展检查接口及测试，不能只在视图中显示“完成”。

## 配套读题

每道题都需有完整的朗读计划与本地录音。`src/narration.js` 的 `question(task)`、`hint(task)`、`instruction(task)` 返回按顺序播放的文本数组；播放器查找各段录音，整份计划齐全才开始。题干只读取给定条件，不读取 `answer`、`correctCode` 或正确讲解；主动查看提示时才朗读原有的玩法与方法。

四个扩展章节由 `scripts/practice-voice-corpus.cjs` 穷举真实整数分支，输出界面原文、查找键和明确的中文读法。小数保留小数点及末尾零，减法与负数分别读“减去”和“负”，温度读摄氏度；编码后的答案不能进入朗读。录音单独放在 `assets/narration/voice/`，保留原有已接受的 `assets/voice/` 与角色配音。

密码按原字符串逐位读，包括重复数字和前导零，再读该题的完整规则。只在自然语段和独立数字之间组合，普通题干保持整句录音。`NumberForestSpeech.speakParts` 共用一个播放器，可被下一题、重读、静音或返回立即取消。新题型的读题策略、语料和覆盖测试必须一起更新；随机抽样不能代替可达语料的完整覆盖。

## 扩展前后的验证

先明确这个章节希望孩子观察的数量关系，再添加题目和图形。乘法保持“每组数量 × 组数”，平均分保持全部分完、各份相等；时钟的时针角度为 `(hour % 12) × 30 + minute / 2`。

为生成器添加 Node.js 测试，覆盖范围两端、0、重复随机样本、答案边界和关联算式。新增独立章节脚本时，可先加载 `src/core.js` 再加载章节文件；核心会同时提供 CommonJS 导出和 `globalThis.NumberForestCore`。

```bash
node --test tests/*.test.cjs
```

浏览器中完成一整轮，并检查答错后修正、使用提示、操作后答题、返回主页和本机记录。新交互还需检查操作状态与数字答案是否一致。分别用电脑、iPad 尺寸和窄屏验证布局及触摸目标，并检查从本地文件和仓库子路径打开时的资源加载。

新增文件放在 `src/`、`styles/` 或 `assets/` 时，会随现有发布白名单打包；新增运行时顶层目录则需同步更新 `scripts/build-site.mjs`。运行 `npm run build` 生成 `.local/site`，检查入口资源及 `version.json`，然后把该目录内容提交到 `gh-pages` 分支根目录发布。源码和文档保留在 `main`；网站只包含运行文件、`LICENSE`、`.nojekyll` 与版本信息。

## 知识主题与搜索

每章使用教学标题，并可登记 `categoryId`、`keywords`、`curriculumOrder`。`src/catalog.js` 根据注册元数据生成目录和搜索结果；分类未登记时归入“更多知识点”。新增主题通过 `NumberForestCatalog.registerCategory` 登记，放在 catalog 脚本加载之后执行。分类字段与数学题目生成独立，改名不改变章节 ID 或历史记录。完整约定见 [课程目录](CURRICULUM.md)。

## 新知识点交付清单

以后增加知识点，按同一个章节模式完成：

1. 确定这一章要理解的数量关系与数值范围，教学标题直接说明内容；章节 ID 建立后保持稳定。
2. 登记知识主题、搜索关键词和建议顺序。已有主题直接使用；新领域先注册主题，目录自动展示新增章节。
3. 提供十个活动，安排合适的题型和合法随机范围。画面、主算式、提示和正确答案保持一致；首答错误记录与后续订正分别处理。
4. 为所有可达题干和提示准备本地朗读，核对中文数字、符号、单位和完整段序。复用已接受的老师和角色声音，角色对话保音高 0.9 倍，老师读题 1 倍。
5. 参照 [现行封面规范](../assets/chapters/README.md) 生成同套绘本封面：以汉字绿洲和字母海湾的水粉纸艺绘本为风格参考，保留本科的角色身份，通过一个具体动作呈现知识点。每个场景独立生成，保存提示词、参考与源图；技术转换为包含指纹的 WebP，登记章节图片映射，并从这张图导出同构图的小预览，供弱网和解码失败时使用。新增或替换图片后运行 `npm run cache:images`，将离线清单与图片一同提交。
6. 运行数学、目录、语音及资源覆盖检查；在电脑与 iPad 尺寸浏览器实际操作新增章节、分类搜索、继续记录和正误反馈。检查唯一醒目的“下一题”、长布局、图片裁切与失败回退。

完成上述内容后再形成可发布版本。题目和配图的新增都从现有规则扩展，目录不另维护一份硬编码章节名单。

## 余数章节

`src/chapters/remainder.js` 使用六种 `remainder-*` 场景、十个活动位置。模型中的 `total`、`perGroup`、`groups`、`remainder` 始终满足“每袋颗数 × 装满的袋数 + 余数 = 总数”，并且 `0 ≤ 余数 < 每袋颗数`。总数可以是零或不到一袋；余数为零表示没有剩下，不作为失败。

分装演示是可选提示，不是提交答案的额外条件。首次检查错误后展示完整分装，仍保留错误记录；商以袋为单位，余数与总数以颗为单位。逐袋演示步骤只在当前页面保留，刷新后不会逐步恢复；已看提示会恢复为提示展示，题目种子、答案和首次结果继续保留。规则题开始只显示每袋容量，不提前放出某个例子的答案；逆求总数题不提前标出总颗数。

`NumberForestRemainder.enumerateTasks()` 穷举实际生成器的全部有限分支，配套整句录音放在 `assets/remainder/voice/`。后续改动要同步检查范围、主算式、解释与穷举语料，而不是抽样补配音。
