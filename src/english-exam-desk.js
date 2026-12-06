/* Published courses used in the three Cambridge for Schools practice routes. */
(function (root, build) {
  const desk = build();
  if (typeof module === 'object' && module.exports) module.exports = desk;
  else root.EnglishExamDesk = desk;
})(globalThis, function () {
  'use strict';
  const levels = {
    a2: {
      name:'A2 Key', short:'KET', stage:'Grade 2 · autumn', family:'二年级上学期是建议考期。一年级先练短句阅读、听取细节，再练把事情讲完整。', slug:'key', cover:'en-badge-making',
      papers:'Reading and Writing · 60 min | Listening · about 30 min | Speaking · 8–10 min in pairs',
      writing:'Do both tasks. Include all three points in your message, then tell one connected story using all three pictures.',
      oral:[['Listening · A school trip','primary-2-a2-key',0],['Speaking · Discuss your preferences','en-badge-making',2]],
      tasks:[['Message · 25 words or more','en-badge-making',4],['Three-picture story · 35 words or more','en-shell-picture-story',3]]
    },
    b1: {
      name:'B1 Preliminary', short:'PET', stage:'Grade 3', family:'三年级以通过 PET 为目标。二下开始练 B1 的阅读和听力，再把两个写作任务放在一次 45 分钟练习里。', slug:'preliminary', cover:'en-g3-t2-station',
      papers:'Reading · 45 min | Writing · 45 min | Listening · about 30 min | Speaking · 10–12 min in pairs',
      writing:'Write two texts of about 100 words each. Reply to the email using all four notes. Then choose one magazine article or one story.',
      oral:[['Listening · An interview','en-g3-t2-station',0],['Speaking · Describe a photograph','en-g3-t2-station',6]],
      tasks:[['Part 1 · Reply to the email','en-g3-t2-station',3],['Part 2 · Choose an article or a story','en-g3-t2-station',4]]
    },
    b2: {
      name:'B2 First', short:'FCE', stage:'Grades 4–6', family:'四年级从 B1 过渡；五年级检查 B2 各项能力，六年级结合连续样卷和实际口语、写作表现决定是否报考 FCE。', slug:'first', cover:'en-5-spring-games',
      papers:'Reading and Use of English · 75 min | Writing · 80 min | Listening · about 40 min | Speaking · about 14 min in pairs',
      writing:'Write 140–190 words for each task. First, write the essay using both given ideas and one of your own. Then choose just one of the three tasks below.',
      oral:[['Listening · A photographer’s attitude','primary-5-b2-first',0],['Speaking · Compare and decide','en-6-spring-open-day',3]],
      tasks:[['Part 1 · Write the essay','en-5-spring-games',6],['Part 2 · Article','en-5-spring-panel',4],['Part 2 · Review','en-5-autumn-soundwalk',4],['Part 2 · Email','en-5-autumn-seed',4]]
    }
  };
  function html(selected, covers, sequence='') {
    const level = levels[selected];
    const tabs = Object.entries(levels).map(([key,item]) => {
      const cover=covers[item.cover];
      return '<a class="exam-tab" href="src/english.html#exams/'+key+'"'+(key===selected?' aria-current="page"':'')+'><img src="'+(cover.thumbnail || cover.scene)+'" alt=""><span><strong>'+item.name+'</strong><small>'+item.short+' · '+item.stage+'</small></span></a>';
    }).join('');
    const links = entries => entries.map(([label,id,step]) => '<li><a href="src/english.html#exam-task/'+selected+'/'+id+'/'+step+'">'+label+'</a></li>').join('');
    return '<div class="wrap ll-english english-shelf exam-desk"><header class="page-head english-shelf-head"><h1>Exam practice</h1><nav class="crumb"><button class="link" data-act="back">← All lessons</button><button class="link" data-act="writing">Writing practice</button></nav></header>'+
      '<nav class="exam-tabs" aria-label="Choose an exam">'+tabs+'</nav><a class="mock-entry practice-entry" href="src/english.html#papers/'+selected+'">Try three '+level.short+' timed papers →</a>'+sequence+'<section class="exam-sheet" aria-labelledby="exam-level"><h2 id="exam-level">'+level.name+' for Schools</h2>'+
      '<section aria-labelledby="exam-write"><h3 id="exam-write">Writing paper</h3><p>'+level.writing+'</p><ol class="exam-task-list">'+links(level.tasks)+'</ol></section><section><h3>Reading and language</h3><div id="exam-question-desk"></div></section><section><h3>Listening and speaking</h3><ol class="exam-task-list">'+links(level.oral)+'</ol></section>'+
      '<footer class="exam-sources"><a href="src/family-plans.html#english">For grown-ups · English plan and exam guide</a></footer></section></div>';
  }
  return {levels,html};
});
