/* Source question numbers stay stable for recordings, resumes and historic reports.
   Each line lists the authored question numbers in three teaching phases:
   recognise or try it, solve independently, then transfer or explain. */
(function(root){
  'use strict';
  const orders={
    zh:[
      [[4,5,7],[3,1,2,6],[8,9,10]],       // 山下有一家：认山、月、水，再回到小龟的行程。
      [[1,6],[2,3,4,5,7],[8,9,10]],       // 门开了：听字找图，跟着开门、进屋、关门，再读新句。
      [[1,2,8],[3,4,5,7],[6,9,10]],       // 雨伞：认物组词，追踪归属，再解释交换。
      [[2,8],[1,3,4,5,6,7],[9,10]],       // 借伞：图词之后按借出、归还的时间线读。
      [[5,3,2],[4,6,1,7],[8,9,10]],       // 借书卡：认识词和栏位，找日期地点，再读另一张卡。
      [[7,2],[1,3,4,5,6],[8,9,10]],       // 留言：先认实物，再查单项，最后执行新留言。
      [[4,8,1],[2,3,5,6,7],[9,10]],       // 路牌：识字后走原路，再换指向。
      [[7,1,5],[2,3,4,6],[8,9,10]],       // 送信：看门色、认字，再追寄收双方和新地址。
      [[4,1,2],[3,5,6,7,8],[9,10]],       // 种子：认识种子和浇水者，按天找变化，再复述。
      [[2,1],[3,4,5,6],[7,8,9,10]],       // 小芽：眼前材料→根、芽、叶→两条箭头及新记录。
      [[1,2,3],[4,5,6,7],[8,9,10]],       // 对话：先识别说话者，再改变“我”和“你”的指向。
      [[1,2,3],[4,5,6,7,8],[9,10]],       // 纸船：遇险和救援必须依次出现，最后提炼、补述。
      [[1,2,3],[4,6,7,8],[5,9,10]],       // 合伞：先读发生了什么，随后为人物心意找证据。
      [[1,2,3],[4,5,6,7],[8,9,10]],       // 两人过桥的先后构成线索；末三问再替换条件。
      [[1,2],[3,4,5,6,7],[8,10,9]],       // 关门：厘清误解、复述因果，再迁移到移杯子。
      [[1,2,3],[4,5,6],[7,8,9,10]],       // 两个饼盒：从看得见的相同物转向限定词和改句。
      [[1,2,3],[4,5,7,6],[8,9,10]],       // 观察簿：先查多日所见，再区分观察与猜测。
      [[1,2,3,4],[6,5,7,8],[9,10]],       // 寻猫：读启事外貌与联系人，再组合线索辨真猫。
      [[1,2,3],[4,5,6,7],[8,9,10]],       // 两个视角：两人所见分开读，最后核对共同事实。
      [[1,3,4],[2,5,6,7],[8,9,10]],       // 目录：先尝试翻到一页，再说目录能答什么。
      [[2,1,3],[4,5,6,7],[8,9,10]],       // 封面：认书名、看图、猜想；要读完才能推翻猜想。
      [[1,2,3],[4,5,6,7],[8,9,10]],       // 生词：先看到猫的动作，再用上下文释义新字。
      [[1,2],[3,4,5,6,7],[8,9,10]],       // 独立读夜灯：原书页码，发现黄光→辨认→验证办法。
      [[1,2,3],[4,5,6,7],[8,9,10]]        // 独立读信：保留翻信与找门的发现顺序，最后概括。
    ],
    en:[
      [[1,5,7],[2,3,4,6,8],[9,10]],       // Harbour greetings: picture and letter flags, then listen and answer a partner.
      [[2,6,7],[1,3,4,5,8],[10,9]],       // Match body words before acting out directions, then warn a friend.
      [[1,5,8],[2,3,4,6,7],[9,10]],       // Find family and letter shapes before interpreting relationships.
      [[1,5,8],[2,3,7,4],[6,9,10]],       // Name things first, then spell, attribute speech and infer the unseen object.
      [[2,5,8],[1,4,7,3],[6,9,10]],       // A single colour precedes multiple features and correcting a misunderstanding.
      [[3,5,4],[1,2,6,7],[8,9,10]],       // Build the object words before finding the box from colour and position.
      [[3,5,8],[1,2,4,6],[7,9,10]],       // Recognise teddy and labels; then place, update, explain where.
      [[2,5,1],[3,8,6,7],[4,9,10]],       // Recognise food, hear its initial, fill an order, then make a request.
      [[2,5,9],[1,3,4,6],[8,7,10]],       // Clothes before weather and order of wearing them, then infer another need.
      [[1,5,8],[2,3,4,6,7],[9,10]],       // Match picnic objects, follow where they belong, then change a packed basket.
      [[2,1,3],[4,6,7,5],[8,9,10]],       // Show an object and first/second before acting on both steps and predicting.
      [[1,8,2],[3,4,6,7],[5,9,10]],       // Practise landmarks, a single turn, and onset matches before following a whole route.
      [[3,5,9],[1,2,4,6,7],[8,10]],       // Anchor the hat vocabulary; keep hook, wind, recovery and retelling in order.
      [[2,5,8],[1,3,4,6,7],[9,10]],       // Objects and labels; follow the crossing in sequence before retelling a variation.
      [[3,5],[1,2,4,6],[7,8,9,10]],       // Identify the props; retain the sequence of noises, explanation, retell, new mystery.
      [[2,6],[1,3,4,5,7],[8,10,9]],       // Introduce objects, hear how the crab retrieves its lid, retell a fresh story last.
      [[1,8,9],[2,3,6,7,4],[5,10]],       // Letter shapes → concrete words/onset or ending → rhyme → a whole printed note.
      [[4,1,2,3],[5,6,7,8],[9,10]],       // Meet the signs individually; combine their meaning to choose a safe action.
      [[2,1,4],[3,5,6,7],[9,8,10]],       // Read a destination first, combine seat and destination, then adapt and request.
      [[4,1,5],[2,3,6,8],[7,9,10]],       // Handle one object and one instruction before a note with two directions.
      [[2,4,1],[3,5,6,7],[8,9,10]],       // Ticket counters: hear the order before correcting or placing one yourself.
      [[2,8,1],[3,5,4,6],[7,9,10]],       // Landmarks and direction words precede following a route and reversing it.
      [[4,9],[1,2,3,7],[5,6,8,10]],       // Windy Morning: story first, then sequence and explain, then transfer to a new day.
      [[2,3,1],[4,5,7],[6,8,9,10]]        // Picnic: name the props, identify each character’s action, retell, then use new speech.
    ],
    ma:[
      [[1,4,2],[5,8,3,6,9],[7,10]],       // 解读整捆/单根、实际打包，再数轴跨十与交换数位。
      [[1,8,10],[2,4,3,5,7],[6,9]],       // 先建十格桥，再减法、凑十解释、两次停船。
      [[1,2,3],[4,5,7,8,9],[6,10]],       // 整十、拆十、跨十，再核对借还书。
      [[1,3,5],[2,4,6,8,9],[7,10]],       // 看见两盘同重后再逆求原数、由两只袋子推一只。
      [[1,2,3],[6,4,5,7,10],[9,8]],       // 先拼剪和清点，再从正面观察遮挡，最后改变前摞。
      [[1,2,3],[5,6,7,4],[8,10,9]],       // 从零量、移起点、换刻度，然后比较砝码与严格不等。
      [[1,3,2],[4,8,7,6,9],[5,10]],       // 同一小时拨钟，然后跨整点，最后独立读取两个钟面。
      [[1,2,3],[4,5,6,7],[8,9,10]],       // 果园投票簿自带专门梯度：读图、操作更新、逆推、比例、最小增量。
      [[1,7,4],[10,2,8,3,6],[5,9]],       // 实物排成阵，再写式子、处理散果、解释两个因数。
      [[1,7,2],[8,3,4,10,5],[6,9]],       // 从一排一枚开始，加一篮、反向装盘、用点阵证明。
      [[1,2,7],[3,5,10,4,9],[6,8]],       // 四和五的正向积在前面，装回整排、借熟悉的积在后。
      [[1,7,2],[8,3,4,10,5],[6,9]],       // 摆出六组，先添一盘再解释五盘为什么能推出六盘。
      [[1,8,2],[3,9,4,10,5],[6,7]],       // 七排先用小数量，再从五组和两组推七七。
      [[1,2,9],[3,4,10,5,8],[6,7]],       // 一整排、熟悉的小积，最后解释四排翻倍。
      [[1,2,10],[3,4,5,8,9],[6,7]],      // 小积、用整排数量，再辨析十减一应减一个还是一排。
      [[4,1,7],[10,2,5,3,6],[8,9]],       // 先提取整表，再反向装包与移一排的陌生解释。
      [[1,3,4],[2,6,8,5,9],[7,10]],       // 两种除法都先做得见的分配，再自选验证办法。
      [[1,5,8],[2,4,7,9,3],[10,6]],       // 零余数、非零余数，再比较装袋与保证每人有座。
      [[1,2,3],[4,5,6,9,10],[7,8]],       // 先操作整盒、散枚，再读两张容易混淆的领用单。
      [[1,7,3],[5,2,4,6,10],[9,8]],       // 可抵消的加减变化、一般倒推、再撤销倍数且正验。
      [[1,3,2],[5,4,8,6,10],[7,9]],       // 看图分组找规律，练循环与密码，最后解释奇偶不变量。
      [[1,2,3],[4,5,6,8],[7,9,10]],       // 单条排除、两条排除、核对多条真话数。
      [[1,2,3],[4,5,6,7,10],[8,9]],       // 先逐一配两种可见物，再排队、数路线并检查遗漏。
      [[3,1,2],[4,6,5,7],[9,8,10]]        // 游园会：直接量与动手转票，再读条件、排除受限搭配和真假。
    ]
  };
  function forCourse(course){
    const match=/^pre-(zh|en|ma)-(\d{2})$/.exec(course.id);
    const plan=match && orders[match[1]][Number(match[2])-1];
    const length=course.questions.length;
    if(!plan)return Array.from({length},(_,index)=>index);
    const authored=plan.flat();
    const indices=authored.map(n=>n-1).filter(index=>index<length);
    for(let index=authored.length;index<length;index++)indices.push(index);
    return indices;
  }
  root.PreschoolQuestionOrder=Object.freeze({forCourse});
  if(typeof module==='object'&&module.exports)module.exports=root.PreschoolQuestionOrder;
})(globalThis);
