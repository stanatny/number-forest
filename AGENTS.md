# Number Forest

An offline-capable, extensible Chinese number-sense game for early learners.

## Multi-subject redesign planning

- `v0.13.0` is the stable mathematics baseline. `feat/multi-subject-worlds` implements the preschool park, local learner profiles and the three-subject preschool curriculum. Read `docs/MULTI_SUBJECT_PLAN.md`, `docs/MULTI_SUBJECT_ARCHITECTURE.md`, and `docs/MULTI_SUBJECT_CURRICULUM.md` for the design and long-term curriculum. Keep the primary park marked under construction until it has real lessons.
- The overview opens on “选择学习阶段” with two park cards. “进入幼小衔接园” leads to the preschool subject map, with 24 main lessons per subject plus the original ten maths and six language lessons. The primary park covers grades 1–6 in one map. Mark it and unfinished subject areas “建设中”, with softened art, crisp labels and no course entry until content is ready. Keep “换个乐园” accessible. Scope local search to the selected park and offer a separate search of open parks.
- Preschool has no grade control. Once primary opens, each subject catalogue starts at “全部年级”, with individual choices from “一年级” through “六年级”. Filter published courses by their `gradeLevels`; a multi-grade lesson keeps one ID. Offer a reset in empty results. Apply grade selection to the current catalogue view only. Changing parks or learners clears it. A filter must never change learner profiles, subject recommendations or a saved round.
- Track the last visited park per learner, stage recommendations per learner and subject, and lesson progress per learner and stable lesson ID. Reuse the same lesson when several parks offer it. Keep its search result, unfinished round and completion history together across park changes.
- Support multiple browser-local profiles. At the park overview, offer nickname and preset avatar creation before the first practice. Keep the active avatar, nickname and “切换用户” at the top right throughout play. The picker can add another learner. Save the outgoing learner’s session before switching to the selected learner’s overview. On save failure retain the draft and original identity. Bind each tab and its pending writes to the owning learner. The last-used learner is a return preference. A learning companion is a separate choice.
- Give every open theme at least two selectable child companions, including a girl and a boy. Species may differ. Show Lili and Songsong as the forest roster. New themes can use peers alone, and construction previews can ship as static map art. Use the number forest’s character presentation as the baseline. Let the child see each companion’s face and identifying prop, preview their own recorded greeting independently, and explicitly choose a companion. Keep current selection visible in the lesson.
- Remember the companion per learner and world. Open courses immediately with the saved or default companion. Either companion supports all activities. Switching retains the task, draft, first outcome, timing and resume point. Companions can suggest a method before checking, while the child supplies the answer.
- Preserve the existing runtime rules below until their owning implementation is deliberately migrated and verified. Mathematical formulas, quantity invariants, squirrel identities and math chapter registration apply to the mathematics area; new subjects require their own learning objects, characters and adapters rather than forced formulas or integer-encoded letters. Shared requirements for first answers, accessible controls, local records, narration, finite motion and static hosting continue across subjects.

## 小学园英语课堂

一至六年级共用一座小学园。小学园的手绘校园地图沿用幼小衔接园的暖纸画框和学科路牌，用校舍、图书馆与码头表现小学生活。课程卡、按钮、重听与答后反馈优先复用对应组件。小学园首批计划开放英语，数学、语文和 AI 各自标注「建设中」且没有课程入口。按年级逐步增加每道题的阅读材料、听力信息和表达要求，把材料放在作答区附近。一二年级可用清晰的实物图和三图故事，中高年级在观察、比较和读图表时配图。

海鹦 Finn 和海獭 Piper 在小学阶段以稍长大的学生形象出现。保留身份、配色、标志道具和英美口音，用身形比例、动作及学习用品表现年龄变化。选伙伴时展示完整造型，课堂中只在播放音频或需要伙伴参与时出现紧凑肖像。学前园继续使用学前造型。详见 [小学英语的画面与声音](docs/VISUAL_SYSTEM.md#小学英语的画面与声音)。

## 角色、课程语言与配音

- 三科的「选一个学习伙伴」共用相同卡片与独立试听、选择操作。数感森林仅展示栗栗与松松。「选一节课」共用森林式目录，搜索与主题可组合。常用知识大类放在首行，更多大类放进可搜索的主题选择器。关键词及别名服务于搜索。新增课程先复用已有大类，保留稳定课程 ID，并绘制有角色参与学习活动的封面。
- 新主题使用 `src/subject-atlas.js` 和 `styles/subject-atlas.css` 展示绘本场景、伙伴、课程卡和答题进度。学科内容、角色形象与练习操作体现各自的教学目标。每门课的奖章在 `src/park-badges.js` 登记稳定课程 ID、中英文名称、插画和通关条件，由同一孩子的课程记录驱动领奖和全园徽章册。打开、筛选及关闭收藏册都应保留题目与已选答案。
- 所有主题沿用数感森林的绘本伙伴交互。每个开放主题至少有一位男孩和一位女孩。进入主题、认识图卡、每一道练习和领取徽章时，孩子都能看到并点听自己选的角色。角色用姿势和短句回应求助、答错、答对与完成。减少动态效果时也要能从静态姿势读懂反馈。
- 全站中文配音使用标准普通话，禁止使用中国方言。覆盖角色、教学旁白、提示和反馈。录制前检查音色本身的语言与口音，录制后核对实际音频。
- 教孩子认单字时，检查目标音节、声调和停顿。像「月」这样的单字可用「月亮的月」录制；同时核对字卡和听辨题的真实播放路径。对合成录音做时长、停顿和内容筛查，复核被标出的片段，换音后更新缓存清单。
- 英语主题使用英文角色名。孩子看到的课程、题干、选项、提示、解释和结果，以及听到的问候、读题和角色对白，全部使用英语。海鹦男孩 **Finn**（存档 ID `fanfan`）使用英式英语 `en-GB`，海獭女孩 **Piper**（`paopao`）使用美式英语 `en-US`。切换伙伴后，同一道题、重听和后续回应都使用新伙伴的声音。录音失败时保留重听入口，禁止回退到中文、方言或另一角色的声线。
- 幼小衔接的 Finn 和 Piper 听起来应像五六岁的小伙伴。生成新台词时沿用各自的合成参考音，同时抽听问候和同一道题，核对年龄感、口音与字母发音。幼小衔接英语的自动读题与点听重播采用同一慢速，保留原音高。现有录音中 Finn 的教学朗读用 0.84 倍、Piper 用 0.75 倍，分段指令与目标字母或单词之间留 650 毫秒。换声线或制作下一阶段课程时，按实际录音重新核对节奏。用同一道两段题验收两位伙伴的自动读题和重听。
- 汉字绿洲的墨墨是一只爱讲故事的小乌龟。角色配音采用五六岁、憨厚温和的男孩声，说标准普通话。用问候和孩子答错后的陪伴台词核对人物性格。
- 增加题型或台词时，同时补齐两位英语伙伴的本地录音和离线清单，用同一道题验收两种声线。每位伙伴至少核对一段自我介绍及一条教学指令。保留孩子当前答案、首次结果与进度。

## 英文绘本与唐宋诗词

独立阅读沿用[书架制作规范](docs/READING_LIBRARY.md)。字母海湾图书馆按英文书目中的书架定义和每本书的归属展示藏书。添加书架时沿用可扩展的目录，书架题材、实际页数和英文特点分别记录。新增作品使用稳定书号，书签和已读记录按孩子保存，与上课记录分开。英文绘本按每页实际说话的角色录音，使用故事内物件的音效；绿洲古诗核对底本和作者，保留原文与逐句跟读，角色导读单独录音。新增插图按最终画面校准可点位置，更新离线清单并从真实书架入口点听。

## 幼小衔接主线课程

三科各有 24 节主线，目标与顺序见 [三科教学大纲](docs/PRESCHOOL_THREE_SUBJECT_SYLLABUS.md)。以稳定的课程 ID 关联目录、进度、徽章及配音。每节有可跳过的示范、十个短任务和一个家庭迁移活动，首答、订正与家庭观察分别记录。初见独立阅读保留翻书找证据；纯听力先隐藏原文；乘法鼓励用点阵推导后再抽卡回忆。现有学习档案继续按原 ID 读取。

设计练习时先写出孩子需要展示的能力，再选择动作与材料。识字用有意义的图物、字形和词块；独立认读让孩子自己读目标词；听力把关键信息留在声音里；数学动手题同时验算数量和教具所表示的关系。目标含独立计算时，孩子摆完再亲自填数。单课内搭配不同作答方式，在后段换条件、引导孩子说明依据。插图应能用于观察或操作，手机上也能辨认、点选、撤回并提交。更换题型时，已经动过的题保留原题、草稿、首答和解释，后续新题使用新版。

每道题先区分要考的能力。看词选图、看图认字、独立拼读和读文本找线索时，自动读题、重听、选项点读和伙伴提示只提供操作指令或另外的例子；目标字词、同音提示、整句答案或算式的最后一步留到孩子提交后讲解。听辨题正常播放作为线索的词、语句和故事。回看教学与独立练习分开，旧进度恢复、切换伙伴和离线重播都沿用对应题型的规则。验收时核对真实播放的整段录音，同时走一题独立认读和一题听辨。

新增课程在 `src/learning-paths.js` 中给出所属学科的学习位置，先写清孩子需要会什么，再安排它出现在什么课之后。主题筛选仍按知识点划分。首次开始、目录、查询结果使用同一学习顺序；个人续课按原来的稳定课程 ID 与题目记录打开。主线课逐课编排认识、操作、迁移和解释题，并验证新一轮与历史续课各自的顺序。

把图片当作孩子做题的材料。可数的水果要一枚枚能圈，认词的实物要能看清轮廓，方位题要保留物体之间的位置关系。手机上核对图物的实际大小和最小 44 CSS 像素的操作区。需要独立读字、听音找图或推理的题，配图负责交代情境，保留让孩子自己判断的关键线索。

## 冰川 AI 探索

- 维护规则与替代关系见 `docs/AI_GLACIER.md`，新版逐课任务和基础概念见 `docs/AI_FOUNDATIONS_SYLLABUS.md`。用户已授权按合理性重设计并补充少量大模型基础认知；当前主线采用 `src/ai-curriculum-v2.js` 的四阶段12课，ID 为 `ai-13` 至 `ai-24`、显示顺序为1至12。`AiLessons.list()` 返回新版，`all()` 包含新旧，`legacy()` 与 `get()` 保留旧 `ai-01` 至 `ai-12` 的历史和续课。旧完成、家长标记、节点快照和徽章不能静默等价成新课已学。
- AI 课必须先完成家长连接并检查实际能力，再开始或恢复课程。自己的 Key 路线中，DeepSeek 和 OpenRouter 并列可选，服务和型号都不预选；读取真实模型列表，明确选择、测试后再应用，推荐候选不等于默认。用户另行授权少量朋友使用浏览器邀请码体验，固定 `openrouter/free`，不提供其他型号或付费回退；这不改变自己的 Key 路线的选择规则。看图课需要通过看图测试。必需实时节点要取得由家长核对的本次回应，案例不能替代；`optional:true` 的额外帮助必须真能跳过，不记为真实完成，也不纳入必做完成分母。
- 邀请码路线见 `docs/AI_INVITATION.md`：HTTPS / 本机安全上下文在有效加密载荷与 Web Crypto 可用时直接连接 OpenRouter，不要求本项目后端。静态站保留邀请码入口；自己的 Key 仍需家庭连接器，不显示无法执行的 Key/选型号步骤。两条路线均不可用时展示恢复引导。仅已知官方 GitHub Pages 项目路径提供官方 AI 体验站普通链接；未知域或本地镜像不擅自跳转。跨网址档案独立，不自动转移 Key、邀请码、档案或草稿，也不把静态发布写成后端已部署。
- 新版每课2–3页可跳过的短教学、5–6个实质活动，不套用旧版固定七节点或三科固定十题。使用有实际可选图卡和开放文字的 `plan`、精确对照已审核真实回应的 `review`、有具体屏外操作与口头/短句记录的 `reflect`。每课提供孩子看得懂的 `mission` 和 `artifact`，先有真实小任务，再安排工具在哪一步帮忙；不把旧数鱼、分类换标题冒充新课。15–20分钟仅为待试学的设计值，不把代码测试、素材覆盖或接口成功宣称为教学实效。
- 基础认知区分故事伙伴、AI工具与大模型；大模型只是AI的一类，不把所有规则程序都称作AI，也不假定所有模型都能看图、听音或画图。用规则方法、从例子学习、生成内容的短故事说明发展中出现的不同办法，保留旧方法仍可使用的事实。开发训练、人示范改进和今天使用工具分开；不讲无所不知、读遍全世界，不把token等同一个汉字，不要求幼儿背年份、模型名称或工程术语。用户本地原书仅筛选概念独立改写，不转载PDF或原图文。
- 冰川沿用语文/英语的水粉纸艺绘本和共用 atlas 布局，保留白熊小北与白狐雪芽的人设，禁止另起毛绒玩偶/三维塑料质感。地图路牌共用同一组件；课堂用统一纸页题头、大图操作台、紧凑伙伴和底部进度。“听题目”只读操作说明，图卡分别点听，不自动串读所有选项。
- 冰川使用自己的轻柔器乐循环，沿用全站音乐开关、单播放器、朗读降音和后台暂停。麦克风权限等待与采集期间停止朗读并完全暂停配乐，手势、切主题和开启音乐不能绕过录音门；失败、取消与完成采集后按原偏好和页面可见性恢复，迟到回调不能解除新录音的暂停。新配乐用内容指纹路径并更新离线清单，保留已有四首的字节与来源。技术解码和音量测量不当作人耳听验。
- 自己的 Key 由本机同源连接器在会话内存持有；邀请码路线按用户授权在浏览器内存解密、使用专用 Key。明文 Key 均不得写入源码、浏览器存储、学习备份、日志或产物；邀请码不得入库。允许发布标准 PBKDF2-SHA-256 / AES-256-GCM 加密载荷，禁止自制混淆替代加密。按用户要求默认记住邀请码，使用独立、按站点隔离的 `number-forest-ai-invite-v1` 存储，不放入学习者档案或备份，并提供清除入口。接收者可取得解密后的 Key；用户已接受少量朋友试用的边界，异常时在 OpenRouter 停用，不能声称前端能强制全账户配额或阻止外部调用。家庭连接器仍只监听 `127.0.0.1`，不因邀请码模式开放公网端口。
- 每个孩子、每轮、每个实时节点分别记录。创作活动中，模型提供供家长核对的材料；课末开放题则用本题的学习目标检查孩子主动提交的回答，给出具体反馈，不评个人喜好、性格或整体能力。检查规则见 [AI 随堂开放题](docs/AI_FORMATIVE_REVIEW.md)。真实、案例、回放明确区分，失败和跳过不得记为真实完成。先确认转写文字，再提交；模型回应先由家长核对，再给孩子展示。
- 新版实时节点通过 `conditionStageIds` 明确列出可发送的前置条件，通过 `contextStageIds` 明确列出同轮、同服务和所选型号的真实已审核前文；其余草稿默认不发，`localOnly` 私人观察和初稿不进入请求。独立视觉实验不带上一题答案，不能沿用旧版按课号猜测上下文的方式扩课。重试同一请求复用编号，明确新尝试才产生新编号；`maxCalls` 是2或3次尝试上限，不是必须调用次数。
- 表达强化课的 `requireOwnWords` 只接受孩子实际确认的原话，图卡不自动替孩子扩写；作者说明与孩子输入分开展示。第12课的追加修改使用另行确认的原话，私人比较记录仍不发送。内容和口播变化使用新内容版本与新语音键，既有轮次继续原快照，重新探索保留旧记录。
- 可选画板仅保存有界规范笔画，不把图片 Base64 写进进度或备份。预览与发送复用同一份白底 PNG，哈希进入确认与重试摘要；改画、撤销、换图或移除必须撤销确认。后续附图要显式沿用本轮已审核来源，不能假定文字前文还带着旧图。异步成功和失败都校验孩子、轮次、活动、代次与笔画，不能迟到改写新草稿。可选草图不把文字型号卡死在配置页，允许明确移除改走文字。
- 开放作品先把目标和可发送的要求收集清楚。要求图卡必须实际可选、可撤回并进入请求；完整文字和自动附带的课程图要在发送前可核对，不把装饰插画说成上传附件。已有真实尝试后不在原轮次静默改目标、要求或请求含义；重新探索保留原记录。
- 核对课要把孩子的原始观察、同一张课程图和本轮指定节点的真实已审核回应放在一起。私人观察显式标记 `localOnly`，不暗中提示给独立看图请求；允许一致、不一致和仍不确定，不用预写道理题或模型判分替代孩子实际找依据。
- 每张任务图卡须有可辨认的大图及两位伙伴的本地普通话点读。页面图物、发送的图片和课程指定的材料一致；数量由代码呈现，不依赖生成插图精确计数。图解训练不代表真的训练了模型。

## Current mathematics runtime rules

- Read README.md before changing behavior. Keep source independent of build tools and external CDNs. index.html must run via file:// as well as a static HTTP server.
- Each chapter is registered through src/core.js. Keep lesson generation and answer checking independent of DOM/UI. Add chapters without changing existing learning rules.
- Encourage understanding through visible quantity relationships. No default timers, punitive rewards, streak pressure, or forced multiplication memorization.
- Preserve a fixed meaning for multiplication in each scene: items per group × number of groups. Labels, pictures and equations must agree. Division uses equal sharing with whole-number answers.
- Clock hour hands move continuously with minutes; teach whole hours then half hours.
- Progress stays in browser storage. No personal names, performance records, analytics or credentials in the repository.
- Check arithmetic generators and progression with node --test. Visually play all affected chapters at desktop and narrow/mobile sizes before claiming they work.
- Keep screenshots, logs, preview process records and downloadable snapshots in ignored .local/. Do not commit those.
- A repository push and public website publication are distinct actions. Default new GitHub repository visibility is private.

- Chapter award visuals use a distinct, high-contrast forest stage, a growing two-sided badge that visibly flips around the vertical (Y) axis, and a finite buildup / impact / settle sequence ending on the front. Flat front-only Z-axis spinning is not a substitute. Verify the actual animation in Chromium and WebKit, immediate exit controls, and a complete static reduced-motion presentation. Particle count alone is not visual acceptance.

- Everyday play uses bright picture-book forest art and the consistent squirrel-family character system. Keep decorative objects outside countable quantities, preserve stable touch targets, and animate only a newly changed object after a manipulation. Do not replay every acorn entrance on each DOM repaint. Long parent guidance stays collapsible; mathematical hints remain immediately available. Motion is finite and respects reduced-motion preferences.

- Each supported task keeps a prominent primary mathematical relationship beside/below its prompt and on the final result. Selected answers may fill unknowns as clearly marked, unverified proposals. Keep the draft styling and question markers until solved, including numerically correct answers with incomplete equal sharing. Do not infer correctness from selection; only validated completion receives green/check confirmation. Give the draft heading a compact warm-yellow background with dark text and a clear border; do not restore the wide blue status banner or leave the reminder as bare text. Retain the high-contrast target number, question mark and compact pending label. Preserve multiplication order, comparison left/right positions, sequence gaps, and human-readable time units; never expose internal minute encodings as equations.

- Freeze each task’s first submitted outcome independently from later correction. A wrong answer immediately explains the error and allows Next; correction must not erase its incorrect mark or count the task twice. Persist these outcomes on resume, distinguish ungraded legacy completions, and show first-answer counts in results and parent records. First-answer timing stops at the first check; preserve old practice timings separately. A wrong final question must remain on its explanation until the child explicitly ends the chapter.

- The active picture-book UI is specified in `docs/VISUAL_SYSTEM.md`. Keep all registered chapter entry illustrations consistent, preserve the clear draft-versus-confirmed math states, and use `styles/storybook.css` as the final visual layer. Child-facing controls stay at least 44 CSS px, with large readable quantities. Review real desktop and iPad states before releasing changes; source/DOM checks alone do not establish visual quality.

- The original squirrel family is documented in `docs/CHARACTERS.md`. The two child companions are selectable presentation preferences; changing a companion must not alter tasks, seeds, grades or records. Keep character art/voice maps separate, retain one shared speech player, and never fall back to a different child’s recording when an explicitly selected voice is unavailable.

- Every generated question needs a complete narration plan with locally installed clips. `scripts/practice-voice-corpus.cjs` exhausts the four extension chapters without changing the original accepted 790 recordings. Preserve decimal places, signed values and unary-negative versus subtraction wording; never speak encoded answers. Passwords are strings: read every original digit in order, including repeats and leading zero, followed by the correct rule, using one cancellable audio player. Do not expose the answer in question narration or start a partial plan with a missing clip.

- Course organization follows `docs/CURRICULUM.md`: teaching-oriented titles, stable chapter IDs, knowledge categories and searchable keywords. The home directory derives from registered chapter metadata; unknown categories remain visible under other. Keep resume independent of search/filter state. Checked questions expose one visible, prominent text-and-arrow continuation; correction keeps its secondary role and cannot erase the first result.

- New knowledge chapters must follow the complete chapter pattern in `docs/EXTENDING.md`, `docs/CURRICULUM.md`, and `assets/chapters/README.md`: a teaching-oriented title, stable ID, knowledge category, search keywords and recommended order, ten varied valid activities, visible mathematical relationships, immediate explanatory feedback, full local narration and one prominent continuation. All new and revised courses use the warm painted-paper style of assets/languages/oasis-scene.webp and bay-scene.webp for scene art, companions, lesson cards, and pictorial props. Keep each world’s established cast and give each course its own visible learning activity. Forest references are the original Lili/Songsong character models. Use the current character images as references; generate one image per scene, retain sources/prompts/hashes, publish fingerprinted WebP through the chapter-art manifest, and update offline caching and coverage checks. Use a compact thumbnail of the same finished illustration for load failures and keep legacy cover URLs visually consistent. Keep decorative cover objects separate from the task's program-rendered mathematical quantities. Reuse accepted voices and preserve the 0.9x pitch-preserving character / 1x teacher playback distinction.
