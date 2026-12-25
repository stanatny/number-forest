/* A real-world attempt is independent of a child's on-screen score.
   Each entry is saved under the same learner and lesson as its practice. */
(function(root){
  'use strict';
  const escape = value => root.Preschool.esc(value);
  const choices = [
    ['独立完成','On my own'],['提示后完成','With a hint'],['需要示范','Show me how'],
    ['尚未教','Not taught yet'],['未观察','Not observed']
  ];
  const help = [['未提供帮助','None'],['只重读要求','Read it again'],['提醒看线索','Point out a clue'],
    ['提示方法','Suggest a strategy'],['示范一遍','Show an example'],['其他（写入小记）','Other (add a note)']];
  const focus = {
    task:['本课家庭任务','Family task'],
    quantity:['点数和比较','Count and compare'], parts:['分合与加减','Parts and totals'],
    problem:['说出数量关系','Explain a problem'], pattern:['分类与规律','Sort and repeat'],
    space:['图形和位置','Shapes and position'], measure:['比较与测量','Measure'],
    votes:['记录和读图','Record and read data'], explain:['自己尝试和说明','Try and explain'],
    listen:['听懂并行动','Listening'], talk:['主动表达','Speaking on my own'],
    print:['自己认字词','Recognising words'], shared:['共读理解','Reading together'],
    read:['读懂新句或故事','Reading new text'], poem:['古诗和想象','Poems and ideas'],
    draw:['写画与控笔','Pencil control'], sound:['拼读新词','Sounding out new words'],
    spell:['独立拼写','Spelling without copying']
  };
  const bySubject = {
    math:['quantity','parts','problem','pattern','space','measure','votes','explain'],
    chinese:['listen','talk','print','shared','read','poem','draw'],
    english:['listen','talk','sound','shared','read','spell','draw']
  };
  // Families run these away from the scored lesson. A spoken script belongs to
  // the adult; only print tasks give the child something to read on screen.
  const say=(setup,text,watch)=>({setup,text,watch});
  const print=(setup,text,watch)=>({setup,text,watch,print:true});
  const checkBank={
    math:{
      quantity:['bridge-ma-02',
        say('摆两排瓶盖，第一排 6 个，第二排 4 个。','只在两排之间移动瓶盖，怎样让两排一样多？移完把第二排拉长，哪排多？','从第一排移 1 个到第二排，每排 5 个。拉开间距后，仍然一样多。'),
        say('上面一排放 8 块积木，下面一排放 4 块。','不添也不拿走，把两排变得一样多。把上面一排堆起来，现在还一样多吗？','从上排移 2 块到下排，每排 6 块。堆起来后总数不变。')],
      parts:['bridge-ma-03',
        say('一起数出 8 支笔。让孩子闭眼，用纸挡住一部分，只露出 3 支。','一共有 8 支笔，现在看得见 3 支。纸下面有几支？想个办法检查。','能求出 5 支，揭开后把两部分合起来数，或说出 3 加 5 等于 8。'),
        say('让孩子看清有 9 块积木。请他闭眼，把一部分藏进盒子，桌上留 6 块。','9 块积木有的在盒子里，桌上还有 6 块。盒里有几块？怎么知道的？','能求出 3 块，并能把 6 块和 3 块合起来验证。')],
      problem:['bridge-ma-16',
        say('准备纸和笔，孩子可以画图。分两问说，等第一问答完再问第二问。','书架上有 6 本故事书和 3 本画册。一共有几本书？故事书比画册多几本？','能区分合起来和比一比，先算出 9 本，再算出多 3 本，能解释两个数的意思。'),
        say('可用积木代表小车，先问第一句，答完再追问。','红车有 5 辆，蓝车有 2 辆。红车多几辆？把两种车都开走，一共开走几辆？','先算出多 3 辆，再算出共 7 辆。能说清比较的是相差的部分。')],
      pattern:['bridge-ma-07',
        say('摆两枚红积木、一枚黄积木，连续摆两组。','接着摆三个。再用拍手和跺脚把这条规律演两遍。','接着摆红、红、黄。能用两种声音重复同样的顺序，两种声音对应的颜色可以互换。'),
        say('拍桌一下、拍手两下，连续做两遍。','照这个节奏做一遍，再用两种不同的积木摆出两遍。','能接着拍桌一下、拍手两下。积木按一块甲、两块乙的规律摆两组。')],
      space:['bridge-ma-08',
        say('画九宫格，让孩子把棋子放在正中，朝向纸的上方。','向左走一格，再向上走一格。现在在哪儿？原路退回怎么走？','到左上角。先下再右回到中心。观察孩子指的方向和走的格数。'),
        say('在方格纸上圈出一个三行三列的小岛。把玩偶放在中心。','向下走一格，再向右走一格。走到了哪里？怎样沿原路回家？','到右下角。先左再上回到中心。孩子可以用动作或语言说明。')],
      measure:['bridge-ma-09',
        say('准备两条纸带，长度分别是 4 块和 6 块相同积木并排的长度。把纸带错开放。','用这些积木量一量，哪一条长？长几块积木？','从端点开始，积木方向一致、不留空隙、不重叠；两条相差 2 块积木的长度。'),
        say('用同款回形针量出 5 个和 8 个回形针长的两段线。分开放好。','哪一段线短？差几个回形针那么长？把量的办法做给我看。','回形针首尾相接，单位一致，量出 5 和 8，差 3 个回形针的长度。')],
      votes:['bridge-ma-10',
        say('给孩子一张纸。一次读一票，等他做好记录再读下一票。','大家想去哪儿？公园、河边、公园、公园、河边、公园。请记下来，哪里票多？多几票？','能做到一票一记。公园 4 票，河边 2 票，公园多 2 票。'),
        say('换用瓶盖记录，一次报一个名字。','大家想玩什么？跳绳、踢球、踢球、跳绳、踢球。哪样票多？如果一人把踢球改成跳绳呢？','先是踢球 3 票、跳绳 2 票。改票后踢球 2 票、跳绳 3 票，能把一枚瓶盖从一边移到另一边。')],
      explain:['bridge-ma-32',
        say('进阶选做。用 12 个小物件代表队员，分开问两次。','12 人平均分成 3 队，每队几人？重新排，每队 3 人，排成几队？','先是每队 4 人，再是 4 队。虽然都用 12 ÷ 3，能说出两次的 4 各代表什么。'),
        say('进阶选做。用 10 张纸片代表照片，两种装法分开问。','每页放 2 张，10 张照片要放几页？现在把这 10 张照片平均贴在 2 页上，每页几张？','先需要 5 页，再是每页 5 张。能用摆法说明两次 10 ÷ 2 中的 2 指什么。')]
    },
    chinese:{
      listen:['bridge-zh-01',
        say('放好一本书、一张纸和一支笔。读完整段，等孩子听完再动手。','先把笔放在书上，再把纸给我。等一下，改成把笔放在书下面，其他不变。','能按新要求先把笔放到书下，再递纸。听不清主动询问也可记录。'),
        say('备好一个杯子和两块积木。请孩子等你说完再做。','先把两块积木都放进杯子，再拍一下手。改一下，最后拍两下。','两块都放进杯子，再拍两下；能保留没有改变的第一步。')],
      talk:['bridge-zh-02',
        say('桌上放两本颜色不同的书。先只说第一句，孩子追问后指定其中一本。','请帮我把书带给小熊。现在请你告诉我，要送哪本书，送给谁？','等孩子有机会先问是哪一本。能问清后把谁需要什么书说完整。'),
        say('摆好两个不同的杯子。先只说第一句，等孩子询问后再说明要哪个杯子。','请帮我送一个杯子给小兔。现在把要送什么、送给谁说给爸爸听。','能发现杯子没有指定、主动问清，并把杯子特征和收件人都说出来。')],
      print:['bridge-zh-05',
        print('只给孩子看下面的词。请他读出来，指出两个词里都有的那个字，再给它找一个新朋友。','山水　山村','能在两个词里独立读出“山”，再组一个词，如高山。听到成人报音后认出要另记。'),
        print('请孩子自己读这两个词，找出一样的字，试着再用它组个词。','水田　河水','两个位置都能认出“水”，可用水果、水杯等新词说明。')],
      shared:['bridge-zh-04',
        say('成人读故事，收起屏幕，听孩子用自己的话复述。','小松鼠捡到一顶帽子，怕主人找不到，就把它挂在路口。小兔跑回来，一眼就看见了。小松鼠为什么这样做？后来呢？','能说出捡到、挂起、找回的顺序，理解挂在显眼处是为了让失主看见。'),
        say('只读一遍；孩子可以用自己的话讲，也可以演。','小鸭想把信送到河对面，桥却断了。它把信装进小瓶，自己游过去。你来讲讲遇到了什么事，瓶子帮了什么忙。','能按顺序讲出桥断、装瓶、游过去，能解释瓶子可以保护信不被水打湿。')],
      read:['bridge-zh-06',
        print('准备书、纸和笔。请孩子自己读纸条，照着做，再指出决定位置的字。','把纸放在书上，把笔放在书下。','纸在书上、笔在书下。孩子能找到“上”和“下”。读出字音、读懂意思分别记。'),
        print('准备盒子、笔和书。请孩子先自己读，再动手，最后指给你看哪里写了位置。','把笔放在盒子里，把书放在盒子旁。','笔在盒里、书在盒旁。能指到“里”和“旁”。成人接读的字记在小记中。')],
      poem:['bridge-zh-10',
        say('慢慢念一句，孩子可以用动作、画画或说话回应。','“白毛浮绿水。”你看到了什么？哪一个字可以用动作演出来？','能把白鹅和绿水联系起来，并能用动作或语言表达“浮”。不要求逐字背出。'),
        say('请孩子闭眼听，再画一画或演一演。','“小荷才露尖尖角，早有蜻蜓立上头。”蜻蜓停在哪儿？你能演给我看吗？','能表现蜻蜓停在刚露出的荷尖上，愿意说出或演出画面。')],
      draw:['bridge-zh-11',
        say('给孩子空白纸和彩笔，留一张别人可以照着做的纸条。','明天出去玩，请留张纸条提醒我带水杯。可以画，可以写，也可以留下你的名字。','看纸条能否认出要带水杯，孩子能说明记号的用意。单独记录控笔是否轻松。'),
        say('备好纸笔，不提供样字。画完请另一人照着试一试。','请留个记号，告诉家里人把球放进盒子里。你可以写，也可以画。','别人能否看出球和盒子的关系？孩子可以解释或调整记号，不要求写完整句。')]
    },
    english:{
      listen:['bridge-en-02',
        say('放好一本书和一支笔。先不做动作，只说下面的英文。','Touch the book. Then give me the pen.','能先碰书，再递笔。只需动作，不要求复述。'),
        say('身边准备一把椅子。说完两步再让孩子开始。','Clap twice. Then sit down.','先拍手两次再坐下。孩子没听清时可以请求重说。')],
      talk:['bridge-en-04',
        say('家长扮店员。先问第一句；孩子点完后再说后两句。','What would you like? Sorry, we have no more. What else would you like?','孩子能主动点一样东西，听到卖完后换一种。接受能听懂的短请求，如 “An apple, please.”'),
        say('假装野餐。问第一句后先让孩子回答，再请他反过来问你。','What would you like to drink? Now ask me.','先说出想喝什么，再用英语向家长提问。可以用 “And you?” 接话。')],
      sound:['bridge-en-08',
        print('只看词卡，不先报音。请孩子慢慢拼，再把声音合起来读。已经背熟就另记。','nap','能从左到右把 n、短 a、p 合起来。再告诉孩子它可以指小睡一会儿。'),
        print('请孩子自己把字母音连起来，不先给图或读音。','met','能把 m、短 e、t 合起来。再用 “I met a friend.” 说明意思。')],
      shared:['bridge-en-10',
        say('读给孩子听。允许用动作、中文或英文说明，单看是否听懂。','A dog is in the rain. Sam opens a big red bag. The dog jumps in. Where is the dog now?','能说明小狗从雨中跳进了包里。问问哪句话让孩子知道。'),
        say('先听小故事，再请孩子告诉你小猫最后在哪里。','A cat is on the bed. It sees a box. It jumps into the box. Where is the cat now?','能说或演出小猫离开床进了盒子。只跟读整段不能代替说明。')],
      read:['bridge-en-12',
        print('桌上放好包、笔和书。不给口头提示，请孩子自己读、照着做。','Put the pen in the bag.','能读出关键词，自己把笔放进包里。分别记下需要帮读的词和是否理解。'),
        print('准备书、帽子和笔。只给孩子看这张纸条，请他读完照做。','Put the hat on the book.','孩子把帽子放在书上。读不出某个词时，可以帮读后再单记是否理解。')],
      spell:['bridge-en-08',
        say('只给家长看。请孩子听完用字母卡拼或在纸上写，不展示单词。','Can you spell “tap”?','能听出三个音，依次拼出 t、a、p。只记拼写，不用字迹判断。'),
        say('屏幕朝向家长。请孩子听词排字母或写单词，不照着抄。','Can you spell “sit”?','能按听到的顺序拼出 s、i、t。只会跟读时先练拆音。')],
      draw:['bridge-en-12',
        say('给孩子纸和笔。自己选熟悉的玩具画一画，可用字母卡帮助书写。','Draw a toy. Can you write its name?','看握笔、起笔和画线是否轻松。能否想出词、拼写是否需要帮助另记。'),
        say('准备一张空白卡片。孩子自己选想画的食物。','Draw your favourite food. Can you add a label?','看孩子能否给图配上记号或字母，写画是否轻松。拼写和控笔分别看。')]
    }
  };
  const checks=Object.entries(bySubject).flatMap(([subject,skills])=>skills.map(skill=>{
    const [course,A,B]=checkBank[subject][skill];
    return {id:'bridge-check-'+subject+'-'+skill,subject,skill,course,A,B};
  }));
  const next = [
    ['换一套材料，看看孩子能不能再独立做一次。','Try again with different materials.'],
    ['下次少给一条提示，等孩子自己开口或动手。','Wait a little longer before giving a hint.'],
    ['先共同做一步，再把下一步交给孩子。','Do one step together. Leave the next one to your child.'],
    ['先用本课示范做一次，过几天再试。','Use the lesson example first. Try another day.'],
    ['找一次自然出现的机会，再听孩子说或看孩子做。','Watch for a chance to try it during your day.']
  ];
  function date(time) { return new Date(time).toLocaleDateString('sv-SE'); }
  function entry(values, now=Date.now()){
    const level=Number(values.level), aid=Number(values.aid);
    if(!/^[0-4]$/.test(String(values.level)) || !/^[0-5]$/.test(String(values.aid)) ||
       !Number.isInteger(level) || !choices[level] || !Number.isInteger(aid) || !help[aid] ||
       ![14,21,28].includes(Number(values.days))) throw Error('请选择观察结果和复看时间。');
    const due = new Date(now);
    due.setDate(due.getDate()+Number(values.days));
    const skill=values.skill ?? 'task';
    if(!Object.hasOwn(focus,skill)) throw Error('请选择观察内容。');
    return {level,aid,skill,at:now,due:due.getTime(),note:String(values.note||'').trim().slice(0,300)};
  }
  // A new speaking observation must not hide a reading check that is due.
  function latest(entries) {
    const selected=new Map();
    for(const item of entries||[]) if(choices[item.level] && Number.isFinite(item.due)) selected.set(item.skill||'task',item);
    return Array.from(selected.values());
  }
  function history(entries,en){
    const i=Number(en), current=latest(entries);
    return (entries||[]).slice().reverse().map(row=>{
      const status=choices[row.level]?.[i], aid=help[row.aid]?.[i];
      if(!status || !aid || !Number.isFinite(row.at) || !Number.isFinite(row.due))return '';
      const due=date(row.due), skill=focus[row.skill]?.[i]||focus.task[i];
      return '<div class="bridge-log"><b>'+date(row.at)+' · '+skill+' · '+status+'</b> · '+aid+
        (row.note ? '<p>'+escape(row.note)+'</p>':'')+
        (current.includes(row)?'<p>'+next[row.level][i]+' <strong>'+(en?'Revisit by ':'建议复看 ')+due+'</strong></p>':'')+'</div>';
    }).join('');
  }
  function form(c,data,en=false){
    const say=(zh,eng)=>en?eng:zh;
    const options=(rows,selected)=>rows.map((row,k)=>'<option value="'+k+'"'+(k===selected?' selected':'')+'>'+row[Number(en)]+'</option>').join('');
    return '<div class="bridge-observe"><p>'+say('只记录这次在生活中看到的表现。重读要求可以单独记，星星只看屏幕练习。','Watch your child try the task away from the screen. This note does not change the stars.')+'</p>'+
      '<div class="bridge-history" aria-live="polite">'+history(data.observations,en)+'</div>'+
      '<form data-bridge-observe="'+escape(c.id)+'"><div class="bridge-fields">'+
      '<label>'+say('这次看什么','What to watch')+'<select name="skill">'+
      ['task',...(bySubject[c.subject] || [])].map(key=>'<option value="'+key+'">'+focus[key][Number(en)]+'</option>').join('')+'</select></label>'+
      '<label>'+say('观察结果','Observation')+'<select name="level" required><option value="" selected disabled>'+say('请选择','Choose one')+'</option>'+options(choices)+'</select></label>'+
      '<label>'+say('提供的帮助','Support')+'<select name="aid">'+options(help,0)+'</select></label>'+
      '<label>'+say('换材料再试','Try again in')+'<select name="days">'+[2,3,4].map(n=>'<option value="'+7*n+'">'+n+say(' 周后',' weeks')+'</option>').join('')+'</select></label></div>'+
      '<label>'+say('用的材料、孩子的原话或做法（选填）','Materials and what your child said or did (optional)')+
      '<textarea class="pre-note" name="note" maxlength="300"></textarea></label>'+
      '<button type="submit" class="text-button">'+say('保存这次观察','Save observation')+'</button> <span role="status"></span></form></div>';
  }
  function bind(node,save,en=false){
    node.querySelectorAll('form[data-bridge-observe]').forEach(el=>{
      el.onsubmit=event=>{
        event.preventDefault();
        const status=el.querySelector('[role=status]');
        try {
          const item=entry(Object.fromEntries(new FormData(el)));
          const saved=save(el.dataset.bridgeObserve,item);
          el.previousElementSibling.innerHTML=history(saved.observations,en);
          el.reset();
          status.textContent=en?'Saved on this device.':'已保存到本机档案。';
        } catch(e){status.textContent=en?'Could not save. Please reopen the lesson.':e.message;}
      };
    });
  }
  // Report first tries by relationship even if the same child corrected a miss later.
  // A score is evidence about these tasks only. A parent observes real-world transfer.
  const followUps = new Map([
    ['合并与增加','bridge-ma-13'], ['拿走与剩下','bridge-ma-14'], ['补齐与比较','bridge-ma-15'],
    ['缺数与倒推','bridge-ma-05'], ['换条件与检验','bridge-ma-16']
  ]);
  function checkpointReport(course,round) {
    if (!course.checkpoint || !round) return '';
    const groups=root.Preschool.evidenceGroups(course,round);
    const link=(id,label)=>'<button type="button" class="text-button" data-course-subject="math" data-course="'+
      id+'">'+escape(label)+' →</button>';
    let revisit=false;
    const rows=[];
    for (const [skill,id] of followUps) {
      const group=groups.find(g=>g.name===skill);
      if (!group || group.total!==2) return '';
      const practice=group.firstCorrect<group.total || group.hinted>0;
      if (practice) revisit=true;
      const lesson=root.Preschool.get(id);
      const detail=[group.corrected && '已订正 '+group.corrected+' 题',group.hinted && '回看教学 '+group.hinted+' 题'].filter(Boolean).join(' · ');
      rows.push('<li><span>'+skill+'<b>首答 '+group.firstCorrect+' / '+group.total+'</b>'+
        (detail?'<small>'+detail+'</small>':'')+'</span>'+(practice?link(id,'第 '+lesson.order+' 课 · '+lesson.title):'')+'</li>');
    }
    const next=course.id==='bridge-ma-17' ? '<p>隔几天，换到运动会再算一轮。两轮都听听孩子怎样解释自己的做法。</p>'+
      link('bridge-ma-18','第 18 课 · 换题复查') :
      '<p>请孩子换一套材料，自己出题、摆一摆，再说明怎样检查。能独立用两种情境解决问题后，可选做进阶练习。</p>'+
      (!revisit && root.Preschool.get('bridge-ma-21') ? link('bridge-ma-21','第 21 课 · 20 以内加减') :
       !revisit && root.Preschool.get('pre-ma-02') ? link('pre-ma-02','选学 · 20以内加减与凑十') : '');
    return '<section class="pre-paper bm-diagnosis"><h3>第 '+course.order+' 课 · 运算回顾</h3>'+
      '<p>'+(revisit?'选一项再试，点课名就能回去练。':'这次五项都答对了。')+
      '星星只记录本轮首答。是否独立完成，请结合实际帮助判断。</p><ul>'+rows.join('')+'</ul>'+next+'</section>';
  }
  // Use stable lesson IDs. The order shown on the forest map can change.
  const mathTransfer=new Map([
    ['bridge-ma-01','autumn-math-01'],['bridge-ma-02','autumn-math-03'],
    ['bridge-ma-03','autumn-math-04'],['bridge-ma-04','autumn-math-06'],
    ['bridge-ma-13','autumn-math-05'],['bridge-ma-14','autumn-math-06'],
    ['bridge-ma-15','autumn-math-04'],['bridge-ma-16','autumn-math-12'],
    ['bridge-ma-07','spring-math-08'],['bridge-ma-08','autumn-math-09'],
    ['bridge-ma-10','spring-math-09'],['bridge-ma-11','spring-math-12'],
    ['bridge-ma-19','spring-math-07'],['bridge-ma-20','spring-math-08'],
    ['bridge-ma-21','autumn-math-11'],['bridge-ma-22','spring-math-01'],
    ['bridge-ma-23','autumn-math-12'],['bridge-ma-24','spring-math-02'],
    ['bridge-ma-25','spring-math-04'],['bridge-ma-26','spring-math-11'],
    ['bridge-ma-27','spring-math-11'],['bridge-ma-28','spring-math-12'],
    ['bridge-ma-53','spring-math-03'],['bridge-ma-54','spring-math-12']
  ]);
  function mathLink(lesson){
    const term=lesson.term?root.PrimaryFoundations.terms[lesson.term-1].label:'';
    const label=term+'第 '+lesson.order+' 课 · '+lesson.title;
    return '<button type="button" class="text-button" data-course-subject="math" data-course="'+
      escape(lesson.id)+'">'+escape(label)+' →</button>';
  }
  function primaryMathTarget(source){
    const id=mathTransfer.get(source);
    const lesson=id && root.PrimaryFoundations?.get(id);
    return lesson?.subject==='math'?lesson:null;
  }
  // In the mixed lessons, revisit the prerequisite that came up most often.
  // Read the recorded skill, never infer it from a shuffled or legacy slot.
  const practiceBySkill=new Map([
    ['合并','bridge-ma-26'],['找零','bridge-ma-27'],['求原数','bridge-ma-51'],
    ['求相差数','bridge-ma-16'],['求总价','bridge-ma-29'],['求总数','bridge-ma-29'],
    ['平均分','bridge-ma-31'],['按份分','bridge-ma-32'],
    ['先求总数再减','bridge-ma-29'],['先求总价再加','bridge-ma-29'],
    ['每份增加','bridge-ma-31'],['每份减少','bridge-ma-31'],
    ['组数增加','bridge-ma-32'],['组数减少','bridge-ma-32']
  ]);
  function mathFollowUp(course,round){
    if(course?.subject!=='math'||!mathTransfer.has(course.id))return '';
    const rows=round?.evidence;
    if(!Array.isArray(rows)||rows.length!==10||[...rows].some(r=>
      typeof r?.first!=='boolean'||typeof r.hinted!=='boolean'))return '';
    const retry=rows.filter(r=>!r.first||r.hinted);
    let title,detail,link;
    if(!retry.length && round.passed===true){
      const lesson=primaryMathTarget(course.id);
      if(!lesson)return '';
      title='换个情境试一试';
      detail='选做 · '+lesson.goal;
      link=mathLink(lesson);
    }else if(course.id==='bridge-ma-53'||course.id==='bridge-ma-54'){
      const counts=new Map();
      for(const row of retry){
        const id=practiceBySkill.get(row.skill);
        if(!id||!course.questions.some(q=>q.skill===row.skill))continue;
        if(!counts.has(id))counts.set(id,[]);
        counts.get(id).push(row);
      }
      if(!counts.size)return '';
      const [id,attempts]=[...counts].sort((a,b)=>b[1].length-a[1].length)[0];
      const lesson=root.Preschool.get(id);
      if(!lesson)return '';
      const item=attempts.find(r=>!r.first)||attempts[0];
      title='回到数感森林练一练';
      detail='「'+item.skill+'」这一步'+(item.first?'回看了教学':'第一次没答对')+'，可以先练这节课。';
      link=mathLink(lesson);
    }
    return link?'<section class="pre-paper bm-diagnosis"><h3>'+title+'</h3><p>'+escape(detail)+'</p>'+link+'</section>':'';
  }
  const guide={
    math:['数感森林','用餐具、积木和票卡，先让孩子摆、数、移，再问“为什么”。换摆法、改一个条件，比多做几道口算更能看出理解。'],
    chinese:['汉字绿洲','分开看听懂、说清、自己读、用图文表达。读新句时先让孩子自己找证据，画记号时听听他想告诉谁、什么事。'],
    english:['Letter Bay','听懂指令、主动开口、自己认读、独立拼写分别观察。能跟读或选出答案后，再换一个人、换一件物品，留时间让孩子自己说。']
  };
  function subjectTitle(subject,due) {
    return guide[subject][0]+(due?' · '+due+' 课建议复看':'');
  }
  // Keep a separate first-answer column for each task. In-progress answers
  // override the last completed round only when the child actually replied.
  function wordResults(c,data) {
    const results=c.wordList.map(word=>({word}));
    const apply=(answer,q)=>{
      if(typeof answer?.first!=='boolean')return;
      const row=results.find(r=>r.word===q?.target);
      if(row && ['listen','read'].includes(q.wordMode))row[q.wordMode]=answer;
    };
    for(const a of data.history.at(-1)?.evidence || [])apply(a,a);
    data.active?.answers?.forEach((a,i)=>apply(a,root.Preschool.questionFor(c,data.active,i)));
    return results;
  }
  function wordTable(c,data,en=false) {
    const tr=(zh,eng)=>en?eng:zh;
    const state=a=>!a?'<span>—</span>':a.first?
      '<b>'+tr('首答对','Correct')+'</b>':'<em>'+tr(a.corrected?'已订正':'再试试',a.corrected?'Fixed':'Try again')+'</em>';
    return '<div class="bw-report"><table><caption>'+tr(c.lexical && !en?'每项最近首答':'每个词的最近首答','Your latest first tries')+
      '</caption><thead><tr><th>'+tr('字词','Word')+'</th><th>'+tr(c.lexical?(c.subject==='english'?'听句选词':'听词辨字'):'听句选图','Listen')+'</th><th>'+tr(c.lexical?(c.subject==='english'?'读句补词':'读句补字'):'看图认词','Read')+'</th></tr></thead><tbody>'+
      wordResults(c,data).map(row=>'<tr><th scope="row">'+escape(row.word)+'</th><td>'+state(row.listen)+'</td><td>'+state(row.read)+'</td></tr>').join('')+
      '</tbody></table><p>'+tr('横线表示还没答。订正保留首次错误。收起图片，换一句话试试能否自己用。','A dash means not tried yet. Hide the pictures. Can you use a word in a new sentence?')+'</p></div>';
  }
  function wordOverview(lessons) {
    return [false,true].map(lex=>wordSection(lessons.filter(c=>!!c.lexical===lex),lex)).join('');
  }
  function wordSection(lessons,lex) {
    const english=lessons[0]?.subject==='english';
    const entries=lessons.filter(c=>c.wordList).flatMap(c=>wordResults(c,root.Preschool.record(c)));
    if(!entries.length)return '';
    const status=key=>entries.filter(x=>x[key]?.first).length+' / '+entries.filter(x=>x[key]).length;
    const revisit=entries.filter(x=>x.listen?.first===false || x.read?.first===false).map(x=>x.word);
    return '<div class="bw-overview"><strong>'+(lex?(english?'句中用词':'认字与应用'):'生活词卡')+
      ' · '+entries.length+(lex && !english?' 字':' 个词条')+'</strong><p>最近首答正确 / 已答　'+
      (lex?(english?'听句选词':'听词辨字'):'听句选图')+' '+status('listen')+'　'+(lex?(english?'读句补词':'读句补字'):'看图认词')+' '+status('read')+
      '</p><p>每课展开可看逐项记录。图卡与句子有重合，数量不相加。独立表达请另记。</p>'+
      (revisit.length?'<p>再练一练　'+escape(revisit.join('、'))+'</p>':'')+'</div>';
  }
  const everyday=[
    ['身体和情绪',[
      ['走稳再跳','沿地砖线走到终点，再双脚跳过一条线。累了会停下来休息。'],
      ['小手准备好','自己拉拉链、扣扣子，沿着直线和弯线画一条回家的路。'],
      ['遇到困难','搭的塔倒了，说出自己的感受。停一下，再换一种搭法。']
    ]],
    ['生活自理',[
      ['整理书包','画出水杯、文具、书本三样物品。按图收好，拉上拉链，再自己检查。'],
      ['自己照顾自己','饭前洗手，饭后收好餐具。口渴或需要上厕所时主动说出来。'],
      ['早晨的顺序','把起床、穿衣、洗漱、早餐卡排好。早晨看图做完，出门前再查遗漏。']
    ]],
    ['交往和求助',[
      ['轮流和等待','两个人共用一盒彩笔。商量使用顺序，等对方用完再拿。'],
      ['和同伴一起做','一起拼图。先分工，意见不同时各说一个理由，再商量怎么拼。'],
      ['找谁帮忙','演一演在学校找不到教室。找到老师，说明遇到的问题和需要的帮助。']
    ]],
    ['学习习惯',[
      ['听清两步任务','只说一次“先把书放好，再把蓝笔给我”。请孩子复述再做。没听清可以问。'],
      ['开始和收尾','自己选一项小任务。一次提醒内开始，做完核对，再收好材料。'],
      ['发现错误再试','拿两种积木按规律摆一排，故意放错一块。让孩子找到、修改，再说怎么检查的。']
    ]]
  ];
  const home=everyday.flatMap(([topic,tasks],group)=>tasks.map(([title,transfer],index)=>({
    id:'bridge-home-'+group+'-'+index,subject:'home',topic,title,transfer
  })));
  // Use the regular local observation schema, but a separate record per skill.
  // A real-life check must never overwrite lesson notes, drafts or star scores.
  const results=[
    ['独立完成',0,0],['重读要求后完成',1,1],['提醒看线索后完成',1,2],
    ['提示方法后完成',1,3],['还需练习',2,0],['需要示范',2,4],['尚未教',3,0]
  ];
  function checkState(rows=[],now=Date.now()){
    const last=rows.at(-1), prior=rows.at(-2);
    const material=last?.material==='A'?'B':'A';
    const due=!!last && date(last.due)<=date(now);
    const repeated=prior?.level===0 && last.level===0 && prior.material!==last.material && date(prior.due)<=date(last.at);
    const result=last && results.find(([,level,aid])=>level===last.level && aid===last.aid)?.[0];
    const label=!last?'试一试':(repeated?'换材料也能独立完成':result || '已记录')+
      (due?' · 到期复看':' · '+date(last.due)+' 复看');
    return {last,material,due,repeated,label};
  }
  function checkEntry(c,values,material,now=Date.now()){
    const outcome=results[values.result];
    if(!/^[0-6]$/.test(String(values.result)) || !outcome || !['A','B'].includes(material))throw Error('请选择孩子这次的实际表现。');
    const [,level,aid]=outcome;
    return {...entry({level,aid,skill:c.skill,days:values.days,note:values.note},now),material};
  }
  const checkNames={math:'数学',chinese:'语文',english:'英语'};
  function areaLabel(subject,due) {
    return checkNames[subject]+' · '+bySubject[subject].length+' 项'+(due?'　'+due+' 项到期复看':'');
  }
  function checkList(){
    const requested=root.location?.search && new URLSearchParams(root.location.search).get('check');
    const areas=Object.keys(bySubject).map(subject=>{
      let due=0;
      const tasks=checks.filter(c=>c.subject===subject).map(c=>{
        const state=checkState(root.Preschool.record(c).observations);
        if(state.due)due++;
        return '<details data-check="'+c.id+'" data-check-due="'+state.due+'"><summary>'+focus[c.skill][0]+
          '<small>'+state.label+'</small></summary><div class="bc-body"></div></details>';
      }).join('');
      return '<details data-check-subject="'+subject+'"'+(requested===subject?' open':'')+'><summary>'+
        areaLabel(subject,due)+'</summary>'+tasks+'</details>';
    }).join('');
    return '<div class="bridge-checks"><h3>升一年级 · 独立试一试</h3>'+
      '<p>每次挑一项，先让孩子自己试。家长听孩子说、看孩子做，试完再核对。隔 2–4 周换材料复看，记录与星星分开。</p>'+areas+'</div>';
  }
  function checkReview(c,rows,state){
    const lesson=root.Preschool.get(c.course);
    const target=state.repeated && c.subject==='math'?primaryMathTarget(c.course):null;
    const further=target?mathLink(target):'';
    const prompt=state.repeated?'两份材料都独立完成了。'+(target?'选做 · '+escape(target.goal):
      c.subject==='math'?'请孩子自己换个例子，讲讲做法。':'可以试试一上同类任务。'):next[state.last.level][0];
    const link=lesson && state.last.level!==0?'<button type="button" class="text-button" data-course-subject="'+c.subject+
      '" data-course="'+c.course+'">回练第 '+lesson.order+' 课 · '+escape(lesson.title)+' →</button>':'';
    const log=rows.slice().reverse().map(row=>{
      const result=results.find(([,level,aid])=>row.level===level && row.aid===aid);
      if(!result || !['A','B'].includes(row.material))return '';
      return '<div class="bridge-log"><b>'+date(row.at)+' · 材料 '+row.material+' · '+result[0]+
        '</b>'+(row.note?'<p>'+escape(row.note)+'</p>':'')+'</div>';
    }).join('');
    return '<p>'+prompt+'</p>'+link+further+'<button type="button" data-next-check class="text-button">'+(state.due?'再试':'提前试')+'材料 '+state.material+
      '</button><details><summary>看之前的记录 · '+rows.length+' 次</summary>'+log+'</details>';
  }
  function challenge(c,material){
    const task=c[material];
    const direction=task.print?'孩子自己读':'家长口述 · 屏幕朝向家长';
    const card='<p class="bc-card" lang="'+(c.subject==='english'?'en':'zh-CN')+'">'+escape(task.text)+'</p>';
    return '<p class="bc-instruction"><b>材料 '+material+'　'+direction+'</b></p><p>'+escape(task.setup)+'</p>'+
      (task.print?card+'<button type="button" class="text-button" data-only-card>只给孩子看字卡</button>':
        '<details class="bc-script"><summary>家长展开读给孩子听</summary>'+card+'</details>')+
      '<button class="text-button" type="button" data-review-check>试过了，家长来核对</button>';
  }
  function checkForm(task){
    return '<form class="bridge-observe"><p class="bc-review"><b>家长核对</b>　'+escape(task.watch)+'</p><div class="bridge-fields">'+
      '<label>这一次的表现<select name="result" required><option value="" selected disabled>请选择</option>'+
      results.map(([name],index)=>'<option value="'+index+'">'+name+'</option>').join('')+'</select></label>'+
      '<label>换材料复看<select name="days">'+[2,3,4].map(n=>'<option value="'+7*n+'">'+n+' 周后</option>').join('')+
      '</select></label></div><label>孩子的原话或做法（选填）<textarea class="pre-note" name="note" maxlength="300"></textarea></label>'+
      '<button class="text-button" type="submit">保存这次检查</button><p role="alert"></p></form>';
  }
  function bindChecks(node,sameUser){
    for(const detail of node.querySelectorAll('[data-check]')){
      const c=checks.find(item=>item.id===detail.dataset.check);
      const panel=detail.querySelector('.bc-body');
      detail.ontoggle=()=>{
        if(!detail.open || panel.childElementCount || !sameUser())return;
        const record=root.Preschool.record(c), rows=record.observations || [];
        const key=root.Preschool.recordKey(c);
        function refresh(saved){
          const state=checkState(rows);
          detail.dataset.checkDue=String(state.due);
          detail.querySelector('summary small').textContent=state.label;
          const area=detail.closest('[data-check-subject]');
          area.querySelector('summary').textContent=areaLabel(c.subject,area.querySelectorAll('[data-check-due="true"]').length);
          if(!state.last)return start(state.material);
          panel.innerHTML=(saved?'<p role="status" tabindex="-1">已保存材料 '+state.last.material+' 的检查。建议 '+date(state.last.due)+' 换材料复看。</p>':'')+
            checkReview(c,rows,state);
          panel.querySelector('[data-next-check]').onclick=()=>start(state.material);
          panel.querySelector('[role=status]')?.focus();
        }
        function start(material){
          panel.innerHTML=challenge(c,material);
          const solo=panel.querySelector('[data-only-card]');
          if(solo)solo.onclick=()=>{
            const en=c.subject==='english', dialog=root.document.createElement('dialog');
            dialog.className='bc-solo';
            dialog.lang=en?'en':'zh-CN';
            dialog.setAttribute('aria-label',en?'Read on your own':'自己读一读');
            dialog.append(panel.querySelector('.bc-card').cloneNode(true));
            dialog.insertAdjacentHTML('beforeend','<button type="button" class="text-button">'+(en?'Done':'读好了')+'</button>');
            dialog.querySelector('button').onclick=()=>dialog.close();
            dialog.onclose=()=>dialog.remove();
            panel.append(dialog);
            dialog.showModal();
          };
          const reveal=panel.querySelector('[data-review-check]');
          reveal.onclick=()=>{
            // Do not put the answer, a past note or the next set in the child's task.
            reveal.insertAdjacentHTML('afterend',checkForm(c[material]));
            reveal.remove();
            const form=panel.querySelector('form');
            form.onsubmit=e=>{
              e.preventDefault();
              try{
                if(!sameUser() || root.Preschool.recordKey(c)!==key)throw Error('用户或进度已切换，请重新打开观察册。');
                const item=checkEntry(c,Object.fromEntries(new FormData(form)),material);
                const stored=root.Preschool.record(c);
                if((stored.observations?.length || 0)!==rows.length)throw Error('另一页已保存这项检查，请刷新后再试。');
                root.ForestLearners.set(key,{...stored,observations:[...rows,item]});
                rows.push(item);
                refresh(true);
              }catch(error){form.querySelector('[role=alert]').textContent=error.message;}
            };
            const watch=form.querySelector('.bc-review');
            watch.tabIndex=-1;
            watch.focus({preventScroll:true});
            watch.scrollIntoView({block:'nearest'});
          };
        }
        refresh(false);
      };
    }
  }
  function family(){
    const courses=root.Preschool.list().filter(c=>c.bridge);
    if(!courses.length)return '';
    return '<section class="bridge-family"><h2>幼小衔接 · 家庭观察册</h2>'+checkList()+
      '<h3>课后与日常观察</h3><p>练习时可以先示范，再让孩子试。按孩子的节奏，每次只选一件小事。</p>'+
      [...Object.entries(guide),['home',['入学准备','生活里的 12 件小事。可以分几天做，孩子累了就休息。只记观察，不计星。']]].map(([subject,[name,description]])=>{
        const lessons=subject==='home'?home:courses.filter(c=>c.subject===subject);
        let due=0;
        const groups=subject==='home'?everyday.map(([title])=>({title,lessons:home.filter(c=>c.topic===title)})):
          root.BridgeLevels?.sections(subject,lessons) || [{title:name,lessons}];
        const list=groups.map(group=>'<details><summary>'+escape(group.title)+' · '+group.lessons.length+(subject==='home'?' 项':' 课')+'</summary>'+
          group.lessons.map(c=>{
            const data=root.Preschool.record(c),recent=data.observations?.at(-1);
            const revisit=latest(data.observations).some(item=>date(item.due)<=date(Date.now()));
            if(revisit)due++;
            const label=(subject==='home'?'':'第 '+(root.ParkLearningPaths?.position(subject,c.id) ?? c.order)+' 课 · ')+c.title;
            return '<details data-due="'+revisit+'" data-task="'+c.id+'"><summary data-label="'+escape(label)+'">'+escape(label)+
              (recent?' · '+(revisit?'到期复看':escape(choices[recent.level]?.[0])):'')+'</summary></details>';
          }).join('')+'</details>').join('');
        return '<details data-area="'+subject+'"><summary data-name="'+name+'">'+name+(due?' · '+due+' 项建议复看':'')+'</summary><p>'+description+'</p>'+
          wordOverview(lessons)+list+'</details>';
      }).join('')+'</section>';
  }
  function bindFamily(node){
    const learner=root.ForestLearners.current().id;
    function task(id){return home.find(c=>c.id===id) || root.Preschool.get(id);}
    const sameUser=()=>learner===root.ForestLearners.current()?.id && root.ForestLearners.isTabOwner?.(learner)!==false;
    bindChecks(node,sameUser);
    function save(id,item){
      if(!sameUser())throw Error('用户已切换，请重新打开观察册。');
      const c=task(id), record=root.Preschool.record(c);
      (record.observations ||= []).push(item);
      root.ForestLearners.set(root.Preschool.recordKey(c),record);
      const lesson=node.querySelector('details[data-task="'+id+'"]');
      const area=lesson.closest('[data-area]');
      const revisit=latest(record.observations).some(row=>date(row.due)<=date(Date.now()));
      lesson.dataset.due=String(revisit);
      const title=area.querySelector('summary'),due=area.querySelectorAll('[data-due="true"]').length;
      title.textContent=title.dataset.name+(due?' · '+due+' 项建议复看':'');
      const summary=lesson.querySelector('summary');
      summary.textContent=summary.dataset.label+' · '+(revisit?'到期复看':choices[item.level][0]);
      return record;
    }
    // Build the observation controls only for the task being viewed.
    for(const detail of node.querySelectorAll('details[data-task]'))detail.ontoggle=()=>{
      if(!detail.open || detail.querySelector('form') || !sameUser())return;
      const c=task(detail.dataset.task),data=root.Preschool.record(c);
      const prompt=!c.lexical?c.transfer:c.subject==='english'?
        '换个人，用本课两个词对话。另选一个会拼读的词，收起卡片，听音摆字母。把口语和拼写分别记下来。':
        '收起词卡，打乱顺序单独认字。另找一个含目标字的新句子，让孩子试读，说说大意。记录是否有人报音。';
      detail.insertAdjacentHTML('beforeend','<strong>'+escape(c.goal || c.topic)+'</strong>'+(c.wordList?wordTable(c,data):'')+
        checkpointReport(c,data.history.at(-1))+'<p>'+escape(prompt)+'</p>'+form(c,data));
      bind(detail,save);
    };
  }
  root.BridgeObservation={home,wordResults,wordTable,entry,form,bind,family,bindFamily,checkpointReport,
    checks,checkEntry,checkState,checkReview,challenge,mathFollowUp};
})(globalThis);
