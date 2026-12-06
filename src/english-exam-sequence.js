/* The exam terms have a teaching order that includes the existing supplementary lessons. */
(function (root, build) {
  const sequence = build();
  if (typeof module === 'object' && module.exports) module.exports = sequence;
  else root.EnglishExamSequence = sequence;
})(globalThis, function () {
  'use strict';

  const stages = [
    {
      grade: 2, term: 1, level: 'a2', exam: 'KET', heading: 'Grade 2 · Term 1 · KET (A2)', familyHeading: '二年级上学期 · KET（A2）',
      criterion: 'Read short messages, listen for details and talk about things you like. Write a short message with three points and tell a story using three pictures.',
      familyCriterion: '到目标课，孩子应能独立读懂简短信息、听出关键细节，与搭档交流喜好，并写出三要点短消息和连贯的三图故事。',
      verification: '本课后用一套未做过的 A2 Key for Schools 官方样卷计时，完成读写、听力和双人口语。写作和口语请熟悉量表的人评阅，依官方说明估计整体成绩，以 120 分为 A2 参照。复习后用新任务再核对薄弱项。',
      lessons: [
        {id:'en-pool-passes', role:'prepare', title:'Choose a pool ticket', familyTitle:'为泳客选票、听回电', task:'Match each visitor to a ticket. Listen to the call back and tell a partner what needs to change.'},
        {id:'en-badge-making', role:'prepare', title:'Write a note about a badge', familyTitle:'读邀请，写一张三要点便条', task:'Read the invitation and discuss a badge design. Write at least 25 words and cover all three points.'},
        {id:'en-shell-picture-story', role:'checkpoint', title:'KET checkpoint · A story in three pictures', familyTitle:'KET 达标检查 · 三幅图讲一件事', task:'Look at the three shell pictures and write a story of at least 35 words. Check that a reader can follow the pictures in order.'},
        {id:'en-quiet-exhibition', role:'review', title:'Review 1 · Help a visitor choose a room', familyTitle:'复习一 · 听准请求，给访客建议', task:'Listen to the host and ask a partner what they like. When their plans change, recommend another room and say why.'},
        {id:'primary-2-a2-key', role:'review', title:'Review 2 · Plan a library visit', familyTitle:'复习二 · 读通知，补齐便条要点', task:'Listen for the meeting time. Read the library notice and three messages, then write Pat a note of at least 25 words.'}
      ]
    },
    {
      grade: 3, term: 2, level: 'b1', exam: 'PET', heading: 'Grade 3 · Term 2 · PET (B1)', familyHeading: '三年级下学期 · PET（B1）',
      criterion: 'Read and listen for meaning, describe a photograph and discuss choices. Write two texts of about 100 words each.',
      familyCriterion: '到目标课，孩子应能读懂短文、听懂说话者的意思，独立完成两篇约 100 词的写作，还能描述照片并与搭档讨论选择。',
      verification: '用一套未做过的 B1 Preliminary for Schools 官方样卷，按时完成读、写、听、说。两篇作文共 45 分钟，口语找搭档；写说按量表评阅，结合官方换算估计整体成绩，以 140 分为 B1 参照。',
      lessons: [
        {id:'en-g3-t2-notebook', role:'prepare', title:'Ask a reporter a follow-up question', familyTitle:'听访谈，追问报道的细节', task:'Listen to an interview, read the notes and ask about one detail. Write it up for your readers.'},
        {id:'en-g3-t2-sound', role:'prepare', title:'Plan a sound trail together', familyTitle:'听懂不同意见，商量一条路线', task:'Listen to two recordings. Choose stops for a sound trail with a partner, then explain your invitation.'},
        {id:'en-g3-t2-boats', role:'prepare', title:'Write a paper-boat story', familyTitle:'把纸船故事写给杂志读者', task:'Find out why the character made a decision. Retell the events and their reasons for magazine readers.'},
        {id:'en-g3-t2-station', role:'checkpoint', title:'PET checkpoint · An email, a story and a photograph', familyTitle:'PET 达标检查 · 回邮件、选写与照片描述', task:'Reply to Val’s four notes. Write an article or story as your second text, aiming for about 100 words each. Describe a photo for a minute, then talk with a partner.'},
        {id:'primary-3-reply-to-sam', role:'review', title:'Review 1 · Explain a change of route', familyTitle:'复习一 · 听清变更，把路线说清楚', task:'Listen for the change to Sam’s plan. Read the route and write a reply of about 100 words with the places and advice he needs.'},
        {id:'primary-3-b1-preliminary', role:'review', title:'Review 2 · Find the change of mind', familyTitle:'复习二 · 读出态度，回全四条批注', task:'Listen to the reporter’s discovery and read why a character changed their mind. Reply to all four notes in an email to Leo.'}
      ]
    },
    {
      grade: 5, term: 2, level: 'b2', exam: 'B2', heading: 'Grade 5 · Term 2 · B2 skills check', familyHeading: '五年级下学期 · B2 能力覆盖',
      criterion: 'Practise reading, use of English, writing, listening and speaking. Choose one skill to work on next.',
      familyCriterion: '到目标课要查清 B2 五项的覆盖程度，分别看阅读、英语运用、写作、听力和口语，找出孩子下一步最需要补的一项。',
      verification: '选 B2 First for Schools 官方样卷中没做过的任务，逐项记下孩子能独立完成什么、哪里需要提示；写作保留原稿，口语请搭档回应。把薄弱项带去后两课复习，五年级据此安排补教。',
      lessons: [
        {id:'en-5-spring-panel', role:'prepare', title:'Explain a process in comic panels', familyTitle:'用漫画向读者解释一个步骤', task:'Listen to the author and compare two versions of a comic. Write an article that helps a new reader follow each step.'},
        {id:'en-5-spring-weather', role:'prepare', title:'Write to an editor about the evidence', familyTitle:'给编辑写信，用证据收窄结论', task:'Compare the report with the observations. Write to the editor and suggest a more accurate headline.'},
        {id:'en-5-spring-games', role:'prepare', title:'Add your own idea to an essay', familyTitle:'议论文里加入自己的观点', task:'Discuss both given ideas and one of your own in a 140–190 word essay. Link each reason to your conclusion.'},
        {id:'en-5-spring-fossil', role:'checkpoint', title:'B2 skills checkpoint · Two museum labels', familyTitle:'B2 能力覆盖检查 · 博物馆的两张标签', task:'Listen for what two speakers agree on. Check the evidence behind a label, discuss the layout with a partner and write a 140–190 word article.'},
        {id:'primary-5-who-picks-the-books', role:'review', title:'Review 1 · Support an opinion with an example', familyTitle:'复习一 · 用例子支撑议论文', task:'Listen to the librarian and read Tess’s letter. Add an idea and a specific example to an essay about choosing books.'},
        {id:'primary-5-b2-first', role:'review', title:'Review 2 · Read the attitude behind the words', familyTitle:'复习二 · 辨语气、选词和推断', task:'Listen to the photographer, choose words that fit, and find out why the writer compares two maps. Give evidence for your answer.'}
      ]
    },
    {
      grade: 6, term: 2, level: 'b2', exam: 'FCE', heading: 'Grade 6 · Term 2 · FCE (B2) readiness', familyHeading: '六年级下学期 · FCE（B2）报考复核',
      criterion: 'Compare two photographs, make a decision with a partner and practise writing two texts of 140–190 words under timed conditions.',
      familyCriterion: '接续五年级的五项覆盖检查，到本学期目标课，孩子应能在时限内完成 B2 任务，包括比较两张照片、协商决定，以及独立写完两篇 140–190 词的文章。',
      verification: '有报考意向时，另做一套未做过的 B2 First for Schools 官方整卷；按考试时限完成，口语找搭档，写说按量表复核。结合官方换算看整体是否稳定接近或达到 160 分，再由家庭决定考期。',
      lessons: [
        {id:'en-6-spring-night-reader', role:'prepare', title:'Write a book review for a new reader', familyTitle:'用一篇书评找回 B2 表达节奏', task:'Listen to different readers, discuss your recommendation and support your opinions in a book review.'},
        {id:'en-6-spring-open-day', role:'checkpoint', title:'FCE checkpoint · Compare photos and write two texts', familyTitle:'FCE 报考准备度复核 · 比图与两篇写作', task:'Compare two science exhibition photos and reach a decision with a partner. Write an essay and one of the three other tasks, with 140–190 words for each.'},
        {id:'en-6-spring-lantern', role:'review', title:'Review 1 · Compare two plans', familyTitle:'复习一 · 听辨观点，比较两种方案', task:'Listen to how two speakers change their experiment. Compare observation points with a partner and write an article explaining the steps.'},
        {id:'en-6-spring-publishing', role:'review', title:'Review 2 · Revise a draft with a reader', familyTitle:'复习二 · 用读者反馈修订长文', task:'Write an article or review of 140–190 words and invite a reader to ask questions. Keep your first draft and explain the changes you make.'}
      ]
    }
  ];
  const byLesson = new Map();
  for (const stage of stages) {
    stage.lessons.forEach((entry,index) => byLesson.set(entry.id,{stage,number:index+1,...entry}));
  }
  return {
    stages,
    forTerm(grade,term) { return stages.find(stage => stage.grade===Number(grade) && stage.term===Number(term)) || null; },
    forLesson(id) { return byLesson.get(id) || null; }
  };
});
