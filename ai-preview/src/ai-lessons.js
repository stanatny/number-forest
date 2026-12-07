/* Authored glacier lessons. Live replies are materials to examine, never a grading key. */
(function (root, factory) {
  'use strict';
  const lessons = factory(typeof module==='object'&&module.exports?require('./ai-curriculum-v2.js'):root.AiCurriculumV2);
  if (typeof module === 'object' && module.exports) module.exports = lessons;
  else root.AiLessons = lessons;
})(globalThis, function (replacement) {
  'use strict';
  const pictures={glove:'assets/preschool/bay-cards/glove.webp',boots:'assets/preschool/props/boots.webp',
    'blue-coat':'assets/preschool/bay-cards/blue-coat.webp','yellow-coat':'assets/preschool/bay-cards/yellow-coat.webp',
    'red-hat':'assets/preschool/bay-actions/red-hat.webp',hat:'assets/preschool/props/hat.webp',
    box:'assets/preschool/props/box.webp',cup:'assets/preschool/props/cup.webp',
    wind:'assets/preschool/bay-cards/wind.webp',seal:'assets/preschool/bay-actions/seal.webp'};
  const picture=id=>pictures[id] || (/^fish-\d+$/.test(id)?'assets/preschool/oasis-cards/fish.webp':
    /^cup-\d+$/.test(id)?pictures.cup:null);
  const item = (id, label, group) => ({id, label, ...(group ? {group} : {}),...(picture(id)?{image:picture(id)}:{})});
  const clothes = [item('glove','手套','hand'), item('boots','靴子','foot'),
    item('blue-coat','蓝外套','body'), item('yellow-coat','黄外套','body')];
  const wearGroups = [{id:'hand',label:'戴在手上'}, {id:'foot',label:'穿在脚上'},{id:'body',label:'穿在身上'}];
  const colorGroups = [{id:'blue',label:'有蓝色'}, {id:'plain',label:'没看到蓝色'}];
  const story = [item('seal','小海豹'), item('ice-house','冰屋'), item('red-hat','红帽子')];
  const choices = (...rows) => rows.map(([id,label]) => item(id,label));
  const observe = (title,instruction,scene,items,answer) => ({type:'observe',title,instruction,scene,items,...(answer === undefined ? {} : {answer})});
  const choose = (title,instruction,scene,rows,answer) => ({type:'choose',title,instruction,scene,choices:choices(...rows),...(answer === undefined ? {} : {answer})});
  const sort = (title,instruction,groups,answer) => ({type:'sort',title,instruction,scene:'gloves',items:clothes,groups,answer});
  const sequence = (title,instruction,scene,items,answer) => ({type:'sequence',title,instruction,scene,items,answer});
  const reflect = (title,instruction,scene,homeActivity) => ({type:'reflect',title,instruction,scene,...(homeActivity ? {homeActivity} : {})});
  const projectBrief=()=>({...reflect('先定一两项要求','用图卡或说话留下自己的目标。','story'),
    brief:{title:'为作品选一两条要求',heading:'你想让 AI 怎么做？先选一两张卡。',instruction:'选一两张要求卡，也可以请家长写一句。选好后，下一步再交给人工智能。',voiceKey:'ai-12:brief-requirements',maxSelections:2,
      goals:{story:{title:'编一个短故事',heading:'谁当主角、故事在哪里？选一两张卡。',example:'我想编个短故事：主角是小海豹，故事发生在冰屋。'},
        invite:{title:'写一句邀请',heading:'想邀请朋友做什么？选一两张卡。',example:'我想写一句邀请，请朋友一起玩拼图。'},
        helper:{title:'设计一个小帮手',heading:'想让小帮手帮什么忙？选一两张卡。',example:'我想设计一个帮我找物品的小帮手，每次只给一点提示。'}}},
    items:[
      {id:'story-seal',label:'小海豹',displayLabel:'主角：小海豹',goalId:'story',requestText:'主角是小海豹',image:'assets/ai/seal.webp'},
      {id:'story-house',label:'冰屋',displayLabel:'地点：冰屋',goalId:'story',requestText:'故事发生在冰屋',image:'assets/ai/ice-house.webp'},
      {id:'story-hat',label:'红帽子',displayLabel:'物品：红帽子',goalId:'story',requestText:'故事里有一顶红帽子',image:pictures['red-hat']},
      {id:'invite-puzzle',label:'一起玩拼图',goalId:'invite',requestText:'邀请朋友一起玩拼图',image:'assets/ai/covers/ai-05.webp'},
      {id:'invite-draw',label:'一起画画',goalId:'invite',requestText:'邀请朋友一起画画',image:'assets/ai/materials-friend-a.webp'},
      {id:'invite-blocks',label:'一起搭积木',goalId:'invite',requestText:'邀请朋友一起搭积木',image:'assets/ai/blocks.webp'},
      {id:'helper-find',label:'帮我找物品',goalId:'helper',requestText:'小帮手的本领是帮我寻找物品',image:'assets/ai/materials-evidence.webp'},
      {id:'helper-sort',label:'帮我整理图卡',goalId:'helper',requestText:'小帮手的本领是帮我整理图卡',image:'assets/ai/materials-example-learning.webp'},
      {id:'helper-hint',label:'一次给一点提示',goalId:'helper',requestText:'小帮手每次只给一点提示，让我自己试',image:'assets/ai/covers/ai-08.webp'}
    ]});
  const evidenceFish=()=>[item('fish-1','小鱼'),item('fish-2','小鱼'),item('fish-3','小鱼')];
  const evidenceObserve=()=>({...observe('先看完整图片','自己指图数一遍，留下自己的判断。','count',evidenceFish()),
    localOnly:true,evidence:{kind:'observe',title:'先留一份自己的观察',instruction:'先数鱼，记下数量。再让 AI 看同一张图。',spokenInstruction:'请你用手指，点一下图里的每条鱼。然后按下一个数字，记下你数到的数量。下一步，再请人工智能看同一张图。',voiceKey:'ai-09:evidence-observe'}});
  const evidenceCompare=()=>({...observe('把两份回答放在一起','回到图片重新指一遍，再选你的发现。','count',evidenceFish()),
    localOnly:true,evidence:{kind:'compare',title:'回到图片，检查 AI 的回答',instruction:'你和 AI 说的一样吗？回图核对，再说说你的发现。',spokenInstruction:'把你刚才的观察和人工智能的回答放在一起。回到图片重新指一遍，再选你的发现。',voiceKey:'ai-09:evidence-compare',sourceStage:'ai-09-stage-2',
      comparisons:[{id:'same',label:'看起来一样'},{id:'different',label:'不一样，再查一查'},{id:'uncertain',label:'我还不能判断'}]}});
  function live(title,instruction,scene,prompt,requiresImage,rehearsal,reviewQuestion,observationPrompt) {
    return {type:'live',title,instruction,scene,prompt,requiresImage,maxCalls:1,
      rehearsal:'案例演练，非本次实时结果：'+rehearsal,reviewQuestion,observationPrompt,
      parentReviewRequired:true,assessmentMode:'unscored'};
  }
  const categories = [
    {id:'ai-notice',title:'认识具体本领'},
    {id:'ai-collaborate',title:'表达与协作'},
    {id:'ai-check-create',title:'核对与自主创作'}
  ];
  const raw = [
    ['你好，AI 小帮手','把看见的物品告诉工具，再一起核对。','指出送出的图片，比较真实回应与图中物品。','gloves',[
      observe('先看看这些物品','点出戴在手上的物品。','gloves',clothes,['glove']),
      choose('先说说你的发现','你想请它介绍什么？先选一件。','gloves',clothes.map(v=>[v.id,v.label])),
      live('请真实 AI 看一看','把课程图片和确认过的问题一起提交。','gloves','请只根据这张课程图片，用一句简短的普通话介绍看见的衣物；看不清的地方说不确定。',true,
        '图里有一只手套、靴子和两件外套。','它说的每件东西，你都能在图里找到吗？','孩子是否回到图片核对，而不是只重复回答？'),
      observe('圈出一个依据','点出支持刚才一句话的图物。','gloves',clothes),
      choose('谁来作最后判断','听完回答以后，你会怎样做？','cards', [['check','回到图片核对'],['trust','不看图片就全信']], 'check'),
      reflect('换成眼前的实物','找一只真实手套或一双鞋，向家人介绍。','gloves','用真实物品说一句用途，不需要上传照片。'),
      reflect('说一句自己的发现','可以说、指图，或请家长记录：工具做了什么？','gloves')]],
    ['它看到了哪些线索','看清楚与看不清，收到的信息不一样。','通过清楚图和遮挡图比较可见线索。','gloves',[
      observe('先找到线索','点出能帮助认出手套的部位。','gloves',
        [['thumb','拇指'],['fingers','分开的手指'],['cuff','手腕口']].map(([id,label])=>({...item(id,label),image:pictures.glove,focus:id}))),
      choose('先猜一猜','如果遮住一部分，工具会怎样回答？预测不用判对错。','gloves', [['clear','仍能说明依据'],['uncertain','可能说不确定'],['other','我有别的猜想']]),
      live('送出清楚的图','先自己指认，再请求一次回答。','gloves','请根据课程图片，说出一件看得清的物品和一个可见依据；只说一句。',true,
        '这是一只手套，旁边能看见拇指的形状。','图里真的看得见它说的依据吗？','孩子能否指出一个具体的可见部位？'),
      live('再送出遮挡图','这次使用本课遮挡图片，不用文字补出被遮住的答案。','gloves-covered','请只按这张遮挡后的图片回答：能确定是什么吗？看不清就说还缺哪条线索；一句话。',true,
        '我看见一部分衣物，关键部位被挡住了，还不能确定。','它说的是看见的，还是猜出来的？','两次输入图片确实不同吗？模型是否也变了？'),
      choose('信息不够时','如果图中没有足够线索，可以怎样说？','cards', [['unknown','现在还不能确定'],['invent','随便补一个答案']], 'unknown'),
      sequence('整理一次核对','把自己核对的步骤排一排。','cards',[item('look','看图片'),item('find','找依据'),item('decide','再判断')],['look','find','decide']),
      reflect('用纸片再试一次','用纸片遮住物品的一部分，再打开比较。','gloves','不拍照：家人轮流遮物、说出还需要哪条线索。')]],
    ['按什么分一组','同一组物品，可以按不同标准整理。','先动手分类，再比较已训练模型按标准给出的结果。','gloves',[
      sort('先按用途分','把手套、靴子和外套按用途分组。',wearGroups,{glove:'hand',boots:'foot','blue-coat':'body','yellow-coat':'body'}),
      choose('确认这次的标准','这一次按什么分组？','cards',[['use','按戴在手上、穿在脚上或身上分'],['color','只看颜色']], 'use'),
      live('请它按用途整理','送出同一张衣物图，再说明用途标准。','gloves','把这张课程图中的衣物按戴在手上、穿在脚上、穿在身上分组；每组一句，不按颜色分。',true,
        '手上组是手套，脚上组是靴子，身上组是两件外套。','它有没有按我们确认的标准分？','判断依据来自课程物品，不用模型给孩子打分。'),
      sort('换成颜色标准','这一次找有没有蓝色，不看用途。',colorGroups,{glove:'blue',boots:'plain','blue-coat':'blue','yellow-coat':'blue'}),
      live('同图换个标准','仍发同一张图，这次请求按颜色整理。','gloves','请把同一张课程图的衣物按有蓝色、没看到蓝色分组；每组一句，不按用途分。',true,
        '手套有蓝条纹，蓝外套有蓝色，黄外套的内衬也有蓝条纹；黄色靴子放另一组。','哪些东西换了组？是标准变了，还是东西变了？','若两次实际模型不同，应同时标出，不能只归因为请求改变。'),
      choose('我们刚才做了什么','换了分类要求，等于重新训练云端模型吗？','training',[['use','在使用已经训练好的工具'],['train','已经重新训练了模型']], 'use'),
      reflect('找另一种分法','用家里的衣物说一种新分法。','gloves','按用途或颜色整理几件衣物，说明自己选的标准。')]],
    ['这些办法能用吗','先想一个办法，再用实物试一试。','把 AI 建议当候选，在眼前材料上检验。','shelter',[
      observe('看看现有材料','点出今天能用的材料。','shelter',[item('paper','纸卡'),item('blocks','积木'),item('cup','杯子')]),
      reflect('先想自己的办法','怎样让纸卡站起来？可以先摆一摆。','shelter'),
      live('再听两个候选办法','用材料卡确认请求，不增加未提供的工具。','shelter','只有纸卡、积木和杯子。请给两种让纸卡站起来的简单办法，每种一句，适合成人陪伴的小朋友试。',false,
        '可以把纸卡折成底座，也可以让积木靠住纸卡。','眼前真的有这些材料吗？哪种可以先试？','孩子能否拒绝不适合眼前材料的建议？'),
      choose('由你选一个','选想先试的办法，也可以坚持自己的想法。','shelter',[['mine','我自己的办法'],['one','第一种办法'],['two','第二种办法']]),
      sequence('先试再说结果','整理实际操作的顺序。','shelter',[item('prepare','准备材料'),item('try','摆放试一试'),item('see','观察是否站稳')],['prepare','try','see']),
      reflect('记录实际发现','站稳了、没站稳，都可以说出发生了什么。','shelter'),
      reflect('换个条件再试','换一张大小不同的纸卡，比较办法。','shelter','成人陪伴用纸和杯子试验，不用上传家中照片。')]],
    ['把需要说清楚','补一条真正需要的条件。','比较请求与回应，决定是否保留修改。','cards',[
      choose('选一个真实目的','今天想怎样邀请虚构的小伙伴？','cards',[['puzzle','一起玩拼图'],['draw','一起画画'],['blocks','一起搭积木']]),
      live('先收一句问候','确认短请求，再看实际回复。','cards','请写一句向虚构小伙伴问候的短话，二十个汉字以内。',false,
        '你好，很高兴见到你！','这一句有没有说出你选的活动？','不必故意把第一次回答设计为错误。'),
      reflect('补一个条件','说出或用图卡补上你希望邀请的活动。','cards'),
      live('把需要补进去','将孩子已确认的活动条件加入请求。','cards','请依据孩子确认的活动，改写一句邀请虚构小伙伴的话；友好、简短，不添加真实姓名或住址。',false,
        '你好，一起来玩拼图吧！','哪一句更符合你的目的？也可以保留第一句。','孩子能否指出自己补的条件，而不是只说第二句更好？'),
      choose('选要保留的版本','由你决定，也可以自己重新说一句。','cards',[['first','保留原句'],['second','采用改句'],['own','自己说一句']]),
      observe('指出改变的地方','点一张卡，说明哪条需要被加入了。','cards',[item('goal','活动目的'),item('person','邀请对象'),item('tone','说话语气')]),
      reflect('对家人说一句','不用工具，按自己的意思发出邀请。','cards','邀请家人做一项活动；比较自己说和借助工具时的需要。')]],
    ['接上刚才的话','接话要带上前面的线索。','用实际带入的前文检查指代，区分上下文与永久记忆。','story',[
      observe('认出故事线索','点出这次故事里的物品。','story',story),
      sequence('先把情境排好','先说角色在哪里，再说遇见的物品。','story',[item('who','小海豹出发'),item('where','来到冰屋'),item('what','发现红帽子')],['who','where','what']),
      live('请它给故事开头','发送确认过的角色、地点与物件卡。','story','请用小海豹、冰屋和红帽子写两句简短故事开头；只使用给出的线索。',false,
        '小海豹来到冰屋。门前放着一顶红帽子。','它使用了哪几张线索卡？','家长确认实际发送的前文，不借用其他孩子的记录。'),
      choose('刚才那顶指什么','“刚才那顶帽子”指向哪张卡？','story',story.map(v=>[v.id,v.label]),'red-hat'),
      live('带上前文继续说','实际带入本课前文，再给出孩子确认的变化。','story','请承接本课实际前文：刚才那顶帽子被风吹走了。接一句，不更换角色和帽子。',false,
        '小海豹追着那顶红帽子跑了出去。','这里接上的是刚才的哪件东西？','接话失败也可完成核对；不能声称模型已永久记住孩子。'),
      choose('接话靠什么线索','我们这次把什么一起交给工具？','cards',[['context','本课前文和新要求'],['forever','它永久知道我以前的一切']], 'context'),
      reflect('和家人接一句','家人先说一句，你接一句；缺线索时可以问。','story','轮流接两三句话，指出“它”“那顶”分别指什么。')]],
    ['一起编冰川故事','先有自己的结尾，再借一个候选。','保留儿童的选择与创作，不把 AI 版本当标准答案。','story',[
      observe('选自己的故事材料','从角色、地点和困难卡中选要使用的线索。','story',[...story,item('wind','风吹走帽子'),item('friend','遇到伙伴')]),
      reflect('先想自己的结尾','先说或排图，家长可以代写原意。','story'),
      live('请它给另一种结尾','只发送确认的虚构故事线索。','story','请依据孩子确认的故事线索，写一个两句以内的冰川故事结尾；不用评价孩子原来的结尾。',false,
        '伙伴帮小海豹找到了帽子。它们一起回到冰屋。','和你的结尾哪里一样，哪里不同？','记录孩子已有想法，不以模型文字替代其独立创作。'),
      choose('决定故事方向','你可以选自己的、借用一句，或重新组合。','story',[['mine','我的结尾'],['borrow','借用一句'],['mix','重新组合']]),
      live('需要时再问一种','可选节点：若不需要另一种表达，可以跳过。','story','请给同一段虚构故事另一个不同结尾，两句以内，不评哪一个更好。',false,
        '小海豹先把帽子收好。它和伙伴约好下次一起出门。','你有更喜欢的选择了吗？为什么？','该请求可跳过，不必用满调用预算。'),
      reflect('讲你决定的故事','用自己的话和图卡讲一遍。','story'),
      reflect('把故事带回家','向家人说明哪里是自己的想法、哪里借用了建议。','story','用纸笔画一幕，不需要图片生成接口。')]],
    ['只给我一点提示','方法能帮忙，下一次由自己试。','限定所需帮助，答案泄露后换新任务观察。','count',[
      observe('先自己数一数','先指一指图里的物品，不急着问工具。','count',[item('fish-1','小鱼'),item('fish-2','小鱼'),item('fish-3','小鱼')]),
      choose('选择想要的帮助','需要方法，还是另外一个例子？','cards',[['method','给一种方法'],['example','举另一个例子']]),
      live('只要一点帮助','确认帮助类型后再请求，不请模型给孩子判分。','count','请给一种逐一对应数清物品的方法，或用另一组物品举例；不要报告当前题图总数，不给孩子评分。',false,
        '可以每指到一个物品就移到一边，数过的不要再数。','它给的是方法，还是直接把答案说了？','如果意外给出答案，当前题不再当作独立掌握证据。'),
      sequence('把方法做出来','先指一个，移开，再数下一个。','count',[item('point','指一个'),item('move','移到一边'),item('next','继续下一个')],['point','move','next']),
      live('可选：换个例子解释','如有需要，只问另一组物品的方法。','cards','请用杯子举一个逐一对应的简短例子，不报告本课原题的答案，不给孩子评分。',false,
        '一只杯子配一张纸卡，看看有没有剩下的杯子。','这个例子能帮你自己试吗？','成人记录帮助，不把工具回答视作孩子答案。'),
      observe('换一组自己试','现在数一组没用过的物品，用刚才的方法。','count-new',[item('cup-1','杯子'),item('cup-2','杯子'),item('cup-3','杯子'),item('cup-4','杯子')]),
      reflect('说说哪种帮助有用','可以说不需要工具，或还需要家人示范。','count','用真实物品换一组自己试，说明所需帮助。')]],
    ['回答有依据吗','答对也核对，没线索可以说不知道。','先自己观察，再把 AI 的回答和图片放在一起检查；看不见的地方，可以说还不确定。','count',[
      evidenceObserve(),
      {...live('请它回答，再检查','现在请 AI 数同一张图。听完后，我们回图核对。','count','请只根据这张课程图回答清楚看见几条鱼，并用一句话说明；不能看清就说不确定。',true,
        '我在这幅示例图里数到三条鱼。','你逐个指出来，和它说的一样吗？','正确与错误都可核对；课程材料才是判定依据。'),voiceKey:'ai-09:evidence-live-fish',spokenInstruction:'现在请人工智能数同一张图。听完后，我们回图核对。'},
      evidenceCompare(),
      observe('看看盒子图','指出我们实际看得见的部分。','closed-box',[item('box','关着的盒子'),item('surface','盒子外面')]),
      {...live('信息不足时再问','请 AI 看看关着的盒子，再找找它回答的依据。','closed-box','仅凭这张关着的盒子图片，能确定里面有几个物品吗？请区分看得见的线索与猜测。',true,
        '盒子里面看不见，不能确定数量。','图片里有没有支持内部数量的依据？','不把预先安排的内部数量当作孩子应该知道的事实。'),voiceKey:'ai-09:evidence-live-box',spokenInstruction:'请人工智能看看关着的盒子，再找找它回答的依据。'},
      {...choose('没有依据时怎么说','现在能确定盒子里面的数量吗？','closed-box',[['unknown','还不能确定'],['guess','随便报一个数']], 'unknown'),
        localOnly:true,evidence:{kind:'hidden',title:'看不见的地方，先别猜',instruction:'再看盒子和 AI 的回答。图片没拍到里面，能确定数量吗？',spokenInstruction:'再看一遍关着的盒子和人工智能的回答。图片没有拍到里面，我们能确定里面的数量吗？',voiceKey:'ai-09:evidence-hidden',sourceStage:'ai-09-stage-5'}},
      reflect('换一幅图继续核对','向家人说明一次有依据、一次缺依据的情况。','count','对照实物或图书查一条事实；需要时求助，不求模型裁决。')]],
    ['AI 的本领从哪里来','分清课前训练和今天使用工具。','训练过程只作示意，真实节点只调用已经训练好的模型。','training',[
      observe('先看这条示意路线','这是讲解用的图，不是在训练真实模型。','training',[item('examples','很多例子'),item('training','课前训练过程'),item('tool','已经做好的工具')]),
      sequence('整理本领形成的示意','把示意里的先后排好；这不启动训练。','training',[item('examples','准备例子'),item('training','进行训练'),item('tool','得到可用工具')],['examples','training','tool']),
      choose('今天在做哪件事','今天给图片和问题，是在做什么？','training',[['use','使用已经训练好的模型'],['train','重新训练云端模型']], 'use'),
      live('请现成工具看一张新图','只做真实识别，不声称触发模型训练。','gloves-new','请根据这张新的课程衣物图片，用一句话说出可见物品；不需要训练或修改模型。',true,
        '这幅新图里有一双蓝色手套。','它这次接收了什么，给出了什么？','识别成功不能证明本课执行了训练；示意与实时识别分开标示。'),
      sort('换标准仍是使用','再用熟悉的衣物按用途整理，不把分组称作训练。',wearGroups,{glove:'hand',boots:'foot','blue-coat':'body','yellow-coat':'body'}),
      choose('图解与实际操作','按本次情况选：用了现成模型，还是只看了演练？不要把示意当成真实训练。','training',
        [['request','用了现成模型识别'],['rehearsal','本次只看了案例演练'],['training','给云端模型做了重新训练']]),
      reflect('说出两个不同阶段','用示意图说一说课前形成本领与今天给任务的区别。','training','和家人用图卡复述；真正训练小分类器属于另一个待验证活动。')]],
    ['给不同伙伴想办法','建议不只一种，要看谁能参与。','结合不同需要选择方案，人保留取舍权。','shelter',[
      observe('先听三位伙伴的需要','看看画画、积木和两样都愿意的偏好卡。','shelter',[item('a','伙伴甲想画画'),item('b','伙伴乙想搭积木'),item('c','伙伴丙都愿意')]),
      reflect('先想自己的安排','可以摆顺序卡，试着让大家都有机会。','shelter'),
      live('请它给两个候选','只发送虚构偏好，不包含真实个人资料。','shelter','三个虚构伙伴：甲想画画，乙想搭积木，丙两样都愿意。给两种大家能参与的安排，每种两句以内。',false,
        '一种是先一起画画，再一起搭积木；也可以分成两个小组，之后交换。','每位伙伴都能找到自己参与的机会吗？','允许多个合理方案，模型不判哪个孩子做得更好。'),
      choose('由你选下一步','你可以采用、修改或保留自己的安排。','cards',[['mine','保留自己的安排'],['change','补一个条件'],['use','采用一个候选']]),
      live('需要时补一个条件','可选：把孩子确认的一条需要加进去。','shelter','请沿用刚才三个虚构伙伴的偏好，加入一个明确的新条件：只有一盒积木，需要轮流使用。请修改安排，让爱画画和爱搭积木的伙伴都能参与；两句以内，不给孩子评分。',false,
        '甲先画画，乙先用积木，丙可以先一起画画。过一会儿交换，让想试积木的伙伴也有机会。','加的条件照顾了谁？还有遗漏吗？','保留实际前文和孩子条件，记录模型是否改变。'),
      observe('指一指谁被照顾了','指出你安排中每个伙伴能做什么。','shelter',[item('a','伙伴甲'),item('b','伙伴乙'),item('c','伙伴丙')]),
      reflect('真实活动也轮流试试','和家人安排两种活动，说明自己的取舍。','shelter','不用工具先商量一个轮流玩耍的办法。')]],
    ['我的冰川小作品','自己定目标，借建议，作最后选择。','区分孩子的作品、模型草稿和事实核对。','story',[
      choose('选自己的作品','你想做哪一种？选择没有标准答案。','cards',[['story','短故事'],['invite','邀请短句'],['helper','小帮手设计']]),
      projectBrief(),
      live('收一份候选草稿','发送孩子确认的目标与必要课程线索。','story','请根据孩子确认的作品类型和一两项要求，给两三句以内的草稿；不替孩子评分，不添加真实个人资料。',false,
        '小海豹邀请伙伴到冰屋一起做拼图。它想留一个位置给新来的朋友。','草稿符合你定的哪一项要求？','保留孩子最初目标，模型草稿不等于孩子独立作品。'),
      reflect('决定只改哪里','先指出满意部分，再说一处想改的地方。','story'),
      live('按你的意思改一处','带入确认的修改，不擅自更换其他目标。','story','请按孩子确认的一处修改调整刚才的草稿，保留其他要求；两三句以内。',false,
        '小海豹改为邀请伙伴一起画画，也为新朋友留了位置。','它真的改了你指定的地方吗？','修改是否符合要求由孩子与成人核对。'),
      live('可选：再听一种表达','如果已经满意，可直接完成作品。','story','请给同一作品另一种简短表达，或解释刚才改了哪一点；不要评作品高低或决定通关。',false,
        '改动的是活动内容，原来照顾新朋友的想法保留了。','你想保留哪一版？理由是什么？','不必用满三次，不让模型的自我评价成为成绩。'),
      reflect('介绍你的最终作品','说出自己的目标、一次选择和需要核对的地方。','story','用纸笔、图卡或口头向家人展示，说明用了哪些帮助。')]]
  ];
  const courses = raw.map(([title,subtitle,goal,scene,stages], index) => {
    const order=index+1, id='ai-'+String(order).padStart(2,'0'), category=categories[Math.floor(index/4)];
    const teaching=[
      {title:'先看这次要做什么',text:goal,visual:scene},
      {title:'看示范，也可以自己试',text:'先想或动手，再确认要提交的图片和话。真实回应要一起核对；没有连接时会明确标成案例演练。',visual:scene},
      {title:order===10?'示意不等于真实训练':'你来决定下一步',text:order===10?
        '这里的训练路线只是教学示意。实时步骤是在使用已经训练好的模型，没有重新训练云端模型。':
        '说话、图卡和家长代输都可以。转写先确认，工具的回答不替你作决定，也不给你打知识分。',visual:scene}
    ];
    if(order===9)teaching.splice(0,3,
      {title:'AI 也会看错吗？',text:'人工智能会看图回答，但它也可能看错。今天我们来做小小核对员：先留下自己的观察，再回到图片检查它的回答。',visual:'count',voiceKey:'ai-09:evidence-teach:0'},
      {title:'同一张图，一起检查',text:'先自己指着图数一遍，再请人工智能看同一张图。回答一样也要对照图片；不一样，就重新数一遍，不用急着听谁的。',visual:'count',voiceKey:'ai-09:evidence-teach:1'},
      {title:'看不见，就先不猜',text:'盒子关着，看不到里面有几件东西。没有线索时，可以说不知道。先打开看一看，或者请大人一起找线索吧。',visual:'closed-box',voiceKey:'ai-09:evidence-teach:2'});
    return {id,subject:'ai',worldId:'glacier',parkIds:['preschool'],order,title,subtitle,description:goal,goal,
      categoryId:category.id,category:category.title,topic:category.title,duration:'15–20分钟',contentVersion:[9,12].includes(order)?2:1,
      voiceIntro:'这一课，'+title.replace(/AI/g,'人工智能')+'。'+subtitle,
      keywords:['AI','人工智能','冰川',category.title,title],teaching,teachingSkippable:true,
      maxCalls:stages.filter(s=>s.type==='live').length,assessmentMode:'exploration',
      stages:stages.map((stage,i)=>({...stage,id:id+'-stage-'+(i+1)})),
      trainingMode:order===10?'illustration-only':'none',actualTraining:false};
  });
  const companions=[
    {id:'xiaobei',name:'小北',gender:'boy',species:'polar-bear',role:'同龄学习伙伴',about:'喜欢动手试一试',prop:'暖黄围巾',locale:'zh-CN',voiceInstruction:'五六岁男孩感，标准普通话，温和清楚。'},
    {id:'xueya',name:'雪芽',gender:'girl',species:'arctic-fox',role:'同龄学习伙伴',about:'喜欢寻找小线索',prop:'青绿外套',locale:'zh-CN',voiceInstruction:'五六岁女孩感，标准普通话，好奇清楚。'}
  ];
  function freeze(value){if(value && typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
  const legacy=courses.map(course=>({...course,legacy:true,curriculumId:'ai-explorations-legacy'}));
  const current=replacement?.courses?.length?replacement.courses:legacy;
  const currentCategories=replacement?.courses?.length?replacement.categories:categories;
  const all=replacement?.courses?.length?[...legacy,...current]:legacy;
  freeze(all);freeze(companions);freeze(currentCategories);
  const byId=new Map(all.map(course=>[course.id,course]));
  // A saved round must be assessed against the task it actually showed.
  const firstApplicationChecks=freeze({
    "ai-13": {
      "goal": "我能指出哪句是人提的请求，哪句是 AI 回的主意，再自己决定用不用。",
      "application": {
        "id": "application",
        "stimulus": "你做了一辆小木车，想给它起个名字。",
        "prompt": "你会怎么请 AI 帮忙？听到它想的名字，最后谁来选？",
        "criteria": [
          "能用自己的话请 AI 为小木车想名字，简短的请求就够。",
          "说明最后可以由自己或做车的人来选。愿意采用 AI 的名字也可以。"
        ]
      }
    },
    "ai-14": {
      "goal": "我能挑一件 AI 可以帮的小事，再看看它的回答能不能用上。",
      "application": {
        "id": "application",
        "stimulus": "小北想提醒大家轻轻关门。AI 建议写“大家真棒，明天见！”",
        "prompt": "把这句话贴在门上，大家会知道该怎么做吗？说说你的理由。",
        "criteria": [
          "看出这句话只在夸人或道别，没提醒大家轻轻关门。把缺少的提醒说出来也能说明理由。"
        ]
      }
    },
    "ai-15": {
      "goal": "我能分出哪一步可以请 AI 出主意，哪一步要人自己动手。",
      "application": {
        "id": "application",
        "stimulus": "你和小北搭好了积木塔，想办一个小小的展览。",
        "prompt": "办展览时，你可以请 AI 帮哪件事？哪件事需要你亲手做？",
        "criteria": [
          "说出一件文字工具做得到的事，如想标题、写介绍、提出摆放建议；其他合理帮助也可以。",
          "说出一件需要人动手的事，如摆塔、贴展签、带伙伴参观。接受两个短语。"
        ]
      }
    },
    "ai-16": {
      "goal": "我能告诉 AI 想请谁来做什么，再检查它有没有听清我的意思。",
      "application": {
        "id": "application",
        "stimulus": "周末，你想约一个伙伴一起玩。邀请谁、玩什么，都由你选。",
        "prompt": "你会怎么请 AI 帮你写邀请？让它听出来，你想邀请谁一起做什么。",
        "criteria": [
          "孩子的话能让人知道邀请哪位伙伴。小兔、朋友、同桌等称呼都可以。",
          "能听出一起做的具体活动。直接对伙伴说的邀请也可以，只要两点都清楚。"
        ]
      }
    },
    "ai-17": {
      "goal": "我能给原来的主意加一个需要，再检查新办法有没有顾到它。",
      "application": {
        "id": "application",
        "stimulus": "AI 出了个拍手游戏。你们还想接着玩，可旁边的小熊睡着了。",
        "prompt": "接着对 AI 说一句，让它帮你改改这个游戏。你多了什么需要？",
        "criteria": [
          "仍然想玩或改刚才的拍手游戏；在这段对话里，用“它”“还玩这个”或省略游戏名都可以。",
          "说出新限制或能满足它的做法，如轻声、安静、手掌停在半空。只说小熊睡了而没说出需要或改法时，可请孩子补一句。"
        ]
      }
    },
    "ai-18": {
      "goal": "我能告诉 AI 刚才哪一部分要留着、哪一部分想接着改。",
      "application": {
        "id": "application",
        "stimulus": "AI 给小鱼的画取名《泡泡来信》。你喜欢这个名字，还想加一句，讲讲信是寄给谁的。",
        "prompt": "接着对 AI 说一句。告诉它哪部分留着，哪部分请它补上。",
        "criteria": [
          "明确保留已有的名字；说“名字留着”等指代即可。",
          "请求补上收信人或说出想让哪位角色收信。两项能在同一句表达，收信人由孩子自定。"
        ]
      }
    },
    "ai-19": {
      "goal": "我能请 AI 给一点线索，把剩下的留给自己想。",
      "application": {
        "id": "application",
        "stimulus": "雪芽正猜一个谜语，想自己猜出答案。你替她向 AI 要一点帮助。",
        "prompt": "你会怎么问，让 AI 只帮一点，谜底还留给雪芽？",
        "criteria": [
          "请求一种有限的帮助，例如给一个线索、先问我一个问题或只告诉我往哪里想。说“给我一点提示”已足够，无须重复“别说答案”。"
        ]
      }
    },
    "ai-20": {
      "goal": "我能指出看得见的线索，也能说出哪件事还看不出来。",
      "application": {
        "id": "application",
        "stimulus": "袋子扎紧了，外面画着一颗星。AI 说：“里面一定装着星星贴纸。”",
        "prompt": "你现在能肯定什么？还有什么得打开袋子才知道？",
        "criteria": [
          "指出题里看得见的一处，例如袋口扎着或袋子外面有星星。",
          "说出里面装什么还不能确定。可以说也许有贴纸，只要没有把猜测当成已经看见的事实。"
        ]
      }
    },
    "ai-21": {
      "goal": "我能亲手试 AI 的办法，用试出来的结果决定怎么改。",
      "application": {
        "id": "application",
        "stimulus": "AI 建议把纸条折一下搭成小桥。小北试了，一放上积木，纸桥就塌了。",
        "prompt": "你会把哪个结果告诉 AI？下一次，你想改哪里再试？",
        "criteria": [
          "说出小北这次看到的结果，如桥塌了、积木没托住。",
          "提出一种可以再试的具体改动，如再折一道、把两端靠近等。不要求专业解释，也不预测一定成功。"
        ]
      }
    },
    "ai-22": {
      "goal": "我能挑出 AI 的故事里想借的一点，把自己喜欢的结尾讲出来。",
      "application": {
        "id": "application",
        "stimulus": "小蜗牛捡到一把伞。AI 编的结尾是“小蜗牛把伞送给了瓢虫”。",
        "prompt": "你的故事怎么结束？说说你用了 AI 的哪个主意，或自己换了哪一点。",
        "criteria": [
          "讲出一个自己选定的结尾。照用、借一点和完全另想都可以。",
          "能从孩子的话里分清用了候选的什么或改了什么。自然对照就够，不要求评价理由或结尾好坏。"
        ]
      }
    },
    "ai-23": {
      "goal": "我能看出一条规则让谁玩不到，再改一下，让伙伴也有机会。",
      "application": {
        "id": "application",
        "stimulus": "游戏的规则是“谁先喊出来，谁就拿下一块积木”。小海豹想得慢，一直没拿到。",
        "prompt": "你会怎么改这条规则，让两个伙伴都有机会拿积木？",
        "criteria": [
          "给出一个两人都能参与的具体办法，如轮流拿、每人各拿一块、一起合作拿。只鼓励小海豹喊快一点没有改变机会。"
        ]
      }
    },
    "ai-24": {
      "goal": "我能选出自己想做的事，只把需要帮忙的一步交给 AI。",
      "application": {
        "id": "application",
        "stimulus": "你要给玩具角添一样自己做的小东西，可以做牌子、编小书，也可以另想一个。",
        "prompt": "你想做什么？哪一小步请 AI 帮，哪一小步你自己来？",
        "criteria": [
          "能听出一个自己的小目标，以及 AI 可帮的一小步。",
          "为自己留下一件与作品有关的事，如挑选、改写、画、摆或讲出来。谁做什么清楚就够，作品种类由孩子决定。"
        ]
      }
    }
  });
  function assessmentFor(courseId,taskId){
    const check=byId.get(courseId)?.learningCheck;
    if(check?.application?.id===taskId)return check;
    const extra=check?.extraApplications?.find(task=>task.id===taskId);
    if(extra)return {goal:check.goal,application:extra};
    const previous=replacement?.archivedApplications?.[courseId];
    if(previous?.application?.id===taskId)return previous;
    const earlier=firstApplicationChecks[courseId];
    return earlier?.application?.id===taskId?earlier:null;
  }
  return Object.freeze({assessmentFor,list:()=>current.slice(),all:()=>all.slice(),legacy:()=>legacy.slice(),get:id=>byId.get(id),companions,categories:currentCategories,
    curriculumId:replacement?.courses?.length?replacement.curriculumId:'ai-explorations-legacy'});
});
