/* Fresh contexts for paired speaking and independent writing. These are not scored classroom rounds. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnglishTransfer = factory();
})(globalThis, function () {
  'use strict';
  const lessons = [];
  function scene(title, material, speak, partner, listenFor, write, criteria) {
    return {title, material, speak, partner, listenFor, write, criteria};
  }
  function pair(grade, term, practise, skill, first, second) {
    [first, second].forEach((task, i) => {
      const form = i ? 'b' : 'a';
      const level = grade > 4 ? 'B2' : grade === 3 ? 'B1' : grade === 2 && term === 1 ? 'A2' : undefined;
      const wordLimit = grade === 4 ? term === 1 ? [100,140] : [120,155] : level === 'B2' ? [140,190] : level === 'A2' ? [25,null] : undefined;
      const length = {A2:'Is the message at least 25 words long?',B1:'Is it about 100 words long?',B2:'Is the piece 140–190 words long?'}[level];
      lessons.push({
        grade, term, form, id: 'transfer-' + grade + '-' + term + '-' + form,
        transfer: true, title: task.title, practise, skill,
        speaking: {prompt: task.speak, partner: task.partner, criteria: task.listenFor},
        steps: [{
          title: 'Write on your own', writingPractice: true, examWriting: level, wordLimit,
          materialLabel: 'Your brief', material: task.material,
          instruction: task.write, readQuestion: 'Read the task and write your answer in English.',
          response: 'Write in English here…', review: {criteria: length ? [...task.criteria, length] : task.criteria}
        }]
      });
    });
  }

  pair(1, 1, 'en-games-drawer', 'Invite a friend and ask a question.',
    scene('The paper zoo', 'Make a paper cat.\nMeet at the red table.\nBring a pen.',
      'Invite a friend. Say where to go. Ask about the pen.',
      'Say, “I have no pen.” Wait for an idea.',
      ['Invite the friend to make a cat.', 'Say where to meet and ask about the pen.', 'Offer a way to help.'],
      'Write a note to Jo. Say what to make and where to meet. Short phrases are fine.',
      ['Can Jo tell that you will make a cat?', 'Does Jo know to meet at the red table?']),
    scene('A tune at break', 'Play a song.\nMeet by the big tree.\nBring a cup to tap.',
      'Ask a friend to play. Say where to go. Ask about the cup.',
      'Say, “I left my cup at home.” Wait for an idea.',
      ['Ask the friend to play a song.', 'Give the meeting place and ask about the cup.', 'Help the friend join in.'],
      'Write a note to Tim. Tell him what you will play and where to go. A few words will do.',
      ['Will Tim know it is music time?', 'Does Tim know to go to the big tree?']));

  pair(1, 2, 'en-saturday-desk', 'Pass on a new plan.',
    scene('A windy day', 'Kite club • 10 am • Hill Park\nNew place! Meet in the school hall. Bring string.',
      'Tell a friend where to go now and what to bring. Ask if they can come.',
      'Ask, “Do we still meet at ten?”',
      ['Give the new place.', 'Name the item and ask if the friend can come.', 'Answer the question about the time.'],
      'Leave Kim a short note. Tell Kim where and when to meet now and what to bring.',
      ['Does Kim know to go to the school hall?', 'Is ten in the morning clear?', 'Is there a reminder to bring string?']),
    scene('Fruit day', 'Fruit club • 2 pm • Room 5\nNew time! Come at 3 pm. Bring a bowl.',
      'Tell a friend the new time and what to bring. Find out if they can come.',
      'Ask, “Is it still in Room Five?”',
      ['Give the new time.', 'Name the item and ask if the friend can come.', 'Answer the question about the room.'],
      'Send Pat a short message about fruit club. Give the right time, room and thing to bring.',
      ['Is three in the afternoon clear?', 'Does Pat know to go to Room 5?', 'Does Pat know to bring a bowl?']));

  pair(2, 1, 'en-badge-making', 'Agree on a plan and write an invitation.',
    scene('Try a new sport', 'Saturday at Green Park\n9 am • Skipping with ropes\n2 pm • Throwing beanbags\nMeet by the blue gate.',
      'Tell a friend which game you prefer and why. Ask which time works for them.',
      'Say, “I can only come after lunch.” Ask what you can do together.',
      ['Give a reason for a preference.', 'Ask about the other person’s time.', 'Agree on a game that works after lunch.'],
      'Invite Ali to the afternoon game. Tell Ali what to do, when to come and where to meet. Write at least 25 words.',
      ['Does the invitation describe throwing beanbags?', 'Will Ali know to come on Saturday at 2 pm?', 'Does it give the blue gate at Green Park as the meeting point?']),
    scene('A morning with clay', 'Sunday at Pine Farm\n10 to 11 am • Make clay birds\n3 pm • Paint stones\nMeet at the old barn.',
      'Compare the two activities. Give a reason for your favourite and ask when your friend is free.',
      'Say, “I have to leave at noon.” Ask what you can still try.',
      ['Say which activity sounds better and why.', 'Find out when the friend is free.', 'Suggest an activity that ends before the friend leaves.'],
      'Write to May about the morning activity. Invite her, tell her when and where to meet, and explain what you will make. Write at least 25 words.',
      ['Does the note invite May to make clay birds?', 'Is the time Sunday at 10 am?', 'Is the meeting point the old barn at Pine Farm?']));

  pair(2, 2, 'en-rainy-replacement', 'Explain a choice that helps two people.',
    scene('The class pet', 'On the school trip, Bo wants to see how animals eat. Kay is afraid of loud sounds. At noon the rabbit keeper talks in a quiet garden. The dogs do tricks to music at one.',
      'Talk through both visits with a partner. Which would you try first? Ask your partner to help you decide.',
      'Say, “We have only twenty minutes.” Ask how you could check the plan.',
      ['Mention both children’s needs.', 'Compare the visits and ask for an opinion.', 'Respond to the time limit without guessing how long a visit lasts.'],
      'Write a friendly email to Bo and Kay. Pick a visit, explain why it could work for both of them and ask one question to help plan the day. Aim for about 60 words.',
      ['Is the visit clear?', 'Does the message take account of feeding and noise?', 'Is there a useful question for the trip?']),
    scene('Help at the fair', 'Ren loves drawing. Lou wants to sit down. The welcome desk needs people to make signs at a table with chairs. The race needs helpers to carry flags around the field.',
      'Talk about both jobs. Ask which job your partner prefers and explain the one you would pick for Ren and Lou.',
      'Say, “I can only stay for half an hour.” Ask how you could still help.',
      ['Explain both children’s needs.', 'Compare jobs and ask the other speaker for a preference.', 'Suggest a practical way to help for a short time.'],
      'Email Ren and Lou. Suggest one fair job, explain why it could suit them both and ask a question about getting ready. Aim for about 60 words.',
      ['Can they tell which job you suggest?', 'Have you considered drawing and a seat?', 'Is there a useful question about getting ready?']));

  pair(3, 1, 'en-g3-t1-ferry', 'Explain a change to a first-time visitor.',
    scene('The long way to the aquarium', 'Old plan • Bus to the front door at 9.\nUpdate • The road is closed. Meet at the station at 8:40. Walk across the bridge to the side door.\nRobin asks, “How do I get there? Will we still see the rays? I get tired on long walks.”',
      'Guide a visitor from the station. Explain the change. Ask what might make the walk easier.',
      'Say, “I need a rest halfway.” Ask for a plan if you fall behind.',
      ['Correct the old plan and give the route in order.', 'Ask about the visitor’s needs.', 'Offer a realistic response to the request for a rest.'],
      'Reply to Robin in about 100 words. Explain the change, give the time and route, deal with the question about rays and suggest a way to make the walk easier.',
      ['Is the closed road linked to the changed plan?', 'Does Robin have the station time and route to the side door?', 'Is the ray visit treated as something to check?', 'Is there a useful suggestion about tiredness?']),
    scene('The new way into the theatre', 'Old plan • Queue at the ticket window at 6.\nUpdate • The window is under repair. Meet by the fountain at 5:45. Pass the café and turn left into the foyer.\nFran asks, “How do I get in? Will I see the puppets up close? I worry about crowds.”',
      'Talk a visitor through the new route. Explain why it has changed. Ask what could make the visit easier.',
      'Say, “I worry about getting lost.” Ask how you could find each other.',
      ['Give the new meeting details and route.', 'Ask what would help.', 'Suggest a practical meeting plan if separated.'],
      'Write Fran a reply of about 100 words. Explain the change, give directions and a meeting time, answer the puppet question and suggest how to manage the crowd.',
      ['Is the closed window explained?', 'Are the time, fountain and route to the foyer clear?', 'Does Fran know that a close view needs checking?', 'Is there a useful suggestion about crowds?']));

  pair(3, 2, 'en-g3-t2-notebook', 'Follow up an answer and report a discovery.',
    scene('The empty music stand', 'Interview • “At our first concert my music blew off the stand. For the second show a friend brought pegs. Now we pack a spare set.”',
      'Interview the musician. Ask what went wrong. Use one detail in the reply to ask a second question. Tell the class what you learned.',
      'Answer the first question with the interview detail. Add, “My hands were shaking.” Let the interviewer respond in their own way.',
      ['Ask a clear opening question.', 'Use a detail from the answer in a follow-up.', 'Tell the class what was learned.'],
      'Write a school magazine article of about 100 words. Show the problem, explain how a friend helped and give a tip for a first outdoor concert.',
      ['Can readers picture what happened to the music?', 'Does the article explain the use of pegs?', 'Is the advice useful to beginners?']),
    scene('The midnight garden', 'Interview • “No moths came to our first night walk. We tried again with a lamp beside a white sheet. This time we could see tiny spotted wings.”',
      'Ask the guide about the first walk. Listen for a detail and ask about it. Tell the class what went differently the second time.',
      'Explain the problem from the interview. Add, “We nearly went home.” Wait for a follow-up question.',
      ['Ask about the first walk.', 'Build a new question on a detail just heard.', 'Describe a change on the second walk.'],
      'Write about 100 words for a young explorers’ magazine. Tell readers about both walks, describe one discovery and suggest a question for the next walk.',
      ['Does the account show what changed between the walks?', 'Is a detail about the moths included?', 'Can readers see what the group might explore next?']));

  pair(4, 1, 'en-g4-t1-shade', 'Check what a comparison can show.',
    scene('Which sign worked?', 'Tuesday • A small sign pointed to the water station. Four of ten visitors found it alone.\nSaturday • A large sign with an arrow went up. Eight of ten found it alone. A guide stood beside it.\nThe organiser says, “Bigger signs are the answer.”',
      'Explain a strength and a weakness of this comparison. Ask a partner how to test size fairly.',
      'Suggest using the large sign again, this time without the guide. Ask whether that settles the question.',
      ['Compare the two counts correctly.', 'Name another difference that matters.', 'Respond to the suggestion and explain what to hold constant.'],
      'Write 100–140 words for the organiser. Report the results, explain what is still uncertain and suggest a fair test for sign size.',
      ['Are both results accurate?', 'Is a possible influence beyond size explained?', 'Could the organiser run a fairer comparison of sign sizes?']),
    scene('Do wheels save time?', 'Team Green carried six boxes to the stage in nine minutes. Team Blue used a trolley and took six minutes for six boxes. Their boxes were lighter.\nThe stage manager says, “The trolley saves us three minutes every time.”',
      'Tell a partner what the figures show and what they leave open. Ask for a way to test the trolley.',
      'Suggest testing two new teams with identical boxes. Ask what else could affect their times.',
      ['Report the observed difference.', 'Explain one reason for doubt.', 'Build on the partner’s test with another control.'],
      'Write a report of 100–140 words for the stage manager. Explain the result, discuss the claim and set out a fairer test.',
      ['Are the times and loads described accurately?', 'Does the report question the promise of a fixed saving?', 'Would the new comparison control for weight and other relevant differences?']));

  pair(4, 2, 'en-g4-t2-quiet-room', 'Weigh evidence and respond to an objection.',
    scene('A place for a chess final', 'Sports hall • 60 seats. Players found the echoes distracting.\nLibrary • 20 seats. Players finished a trial here in silence.\nThirty supporters hope to watch. A teacher can arrange a video link between rooms.',
      'Compare the spaces and propose a plan. Ask your partner what could go wrong.',
      'Say, “Several grandparents want to sit with the players.” Ask what could change.',
      ['Compare the rooms using trial evidence.', 'Invite a challenge.', 'Adapt the plan while respecting the seat limits.'],
      'Advise the chess club in 120–155 words. Compare the rooms, propose an arrangement, respond to an objection and say how to check if it works.',
      ['Are the room sizes and trial evidence used accurately?', 'Does the plan address concentration and visitor access?', 'Is an objection answered?', 'Is there a way to check the arrangement?']),
    scene('Where should the mural go?', 'Main stairs • 110 people passed in ten minutes. Only two stopped.\nReading corner • 18 people passed. Eight stopped to look.\nThe mural has tiny details. The artist wants as many pupils as possible to see the work.',
      'Discuss what counts as seeing a mural. Recommend a place and invite a different view.',
      'Say, “The reading corner is closed at lunchtime.” Ask what this changes.',
      ['Explain the difference between passing and stopping.', 'Invite another view.', 'Adjust the suggestion in light of the closure.'],
      'Write to the artist in 120–155 words. Compare the evidence, recommend a location, answer a possible objection and suggest a way to check your decision.',
      ['Does the advice distinguish passing from stopping?', 'Are reach and close viewing both considered?', 'Is a practical objection addressed?', 'Is there a way to evaluate the choice?']));

  pair(5, 1, 'en-5-autumn-seed', 'Separate useful evidence from a sweeping claim.',
    scene('The breakfast broadcast', 'The producer says, “Music helps everybody remember the headlines.”\nIn one class, 15 of 24 pupils recalled three headlines after a musical bulletin. A different class heard a spoken bulletin and 11 of 24 did so. Two pupils said that the music covered the names.',
      'Discuss the producer’s claim. Offer a way to help different listeners and invite your partner to test your reasoning.',
      'Ask, “Could the classes have differed before the broadcast?” Invite a revised conclusion.',
      ['Report the comparison accurately.', 'Consider a listener who may find music distracting.', 'Respond to the objection with a qualified claim.'],
      'Write a 140–190 word email to the producer. Explain what the figures support, propose a change for listeners and outline how to test it.',
      ['Does the email report the limited comparison without assuming music caused the result?', 'Does the change address specific listening needs?', 'Is there a practical test of the proposed change?']),
    scene('A map for everyone', 'A designer says, “Pictures make every map easier.”\nIn the morning 13 of 20 pupils found the gym using a map with labels. After lunch 17 of 20 found it using a map with pictures. A sports team was walking towards the gym at the same time. Two visitors mistook the gym symbol for a theatre.',
      'Weigh up the claim with a partner. Suggest a way to help visitors and invite a challenge.',
      'Ask, “Might pupils have followed the team?” Invite the speaker to rethink what the counts show.',
      ['Compare the results fairly.', 'Offer a change for visitors who misread the symbol.', 'Address the possibility that the team helped.'],
      'Email the designer in 140–190 words. Explain how far the evidence goes, recommend a practical change and plan a trial.',
      ['Are the two results used without claiming pictures alone caused the difference?', 'Is the advice linked to a visitor’s difficulty?', 'Would the trial help judge the revised map?']));

  pair(5, 2, 'en-5-spring-games', 'Defend a decision using more than one measure of success.',
    scene('Should every club have a contest?', 'The chess club added a monthly contest. Attendance rose from 18 to 30. Six beginners said they had fewer turns. The drama club has no prizes and draws a smaller, steady group.',
      'Discuss what makes a club successful. Compare two ways to judge it. Ask for a different view and agree on one change.',
      'Argue that numbers matter most because the school has limited space. Ask about a compromise.',
      ['Compare at least two measures.', 'Ask for and respond to another view.', 'Negotiate a change that considers a trade-off.'],
      'Write an essay for a teacher in 140–190 words. Should every club run a contest? Discuss attendance, chances to take part and one idea of your own. Give reasons.',
      ['Are attendance and opportunities to participate both developed?', 'Is there a distinct idea of the writer’s own?', 'Is the position supported with reasons or examples and a conclusion?']),
    scene('A badge for every book?', 'A reading app gives a badge per finished book. Checkouts rose by a third in June. Three pupils said they chose shorter books to earn more badges. The librarian noticed fewer requests for long stories.',
      'Compare two signs of reading success. Ask for a different opinion, discuss it and agree on one possible change.',
      'Defend badges because they encourage hesitant readers to start. Ask how the plan would help them.',
      ['Compare quantity with another measure.', 'Respond to the concern about hesitant readers.', 'Reach a practical compromise.'],
      'Write a 140–190 word essay for your teacher. Should pupils receive a badge for each book? Discuss motivation, choice of books and one further idea. Defend your view.',
      ['Are motivation and book choice discussed?', 'Is a third, distinct point developed?', 'Do reasons or examples support the conclusion?']));

  pair(6, 1, 'en-6-autumn-interview', 'Preserve someone’s meaning when editing for a new audience.',
    scene('The first library bicycle', 'Rider, recorded in May: “I think the first trip was in March. The hill felt endless. We laughed all the way back.”\nLogbook: 4 April is the earliest entry. The March pages are missing.\nDraft label: “On 4 April a miserable rider made the first delivery.”',
      'Negotiate a short display label with a partner. Explain which details to keep, what to question and why.',
      'Ask for an exact date to fit a timeline. Invite a way to keep the timeline accurate.',
      ['Distinguish recollection from documentation.', 'Discuss what the rider actually felt.', 'Handle the demand for a date without inventing certainty.'],
      'Write a 140–190 word review of the draft label for museum volunteers. Check its accuracy and tone, suggest a replacement line and explain why it helps visitors.',
      ['Are the date and missing evidence handled fairly?', 'Is the rider’s mixed experience represented accurately?', 'Does the review offer and justify a useful replacement line?']),
    scene('The bell that opened the fair', 'Caretaker: “I remember the bell well. I may have rung it on opening day, but I often shared that job. It made me proud and nervous.”\nPhotograph: caretaker beside the bell, dated the second day.\nDraft caption: “Our fearless caretaker opens the fair single-handed.”',
      'Agree on a new caption with a partner. Say what the picture proves, what the speaker remembers and what is uncertain.',
      'Suggest cutting the qualifications to make a shorter, bolder caption. Ask for a compromise.',
      ['Explain what the photograph establishes.', 'Represent the caretaker’s memories and feelings.', 'Offer a brief alternative that preserves uncertainty.'],
      'Write a review in 140–190 words for the exhibition team. Check the draft caption against both sources, suggest a replacement and explain how it would affect visitors.',
      ['Are the date of the photograph and the opening distinguished?', 'Does the review respect the uncertainty, shared role and feelings in the account?', 'Is a better caption proposed and justified?']));

  pair(6, 2, 'en-6-spring-publishing', 'Revise for a new audience and propose a real test.',
    scene('A guide to the repair café', 'Draft: “Drop it off at the hub. They will fix it later.”\nVolunteer: “Children stay with an adult and help repair one toy. The desk is inside the east gate. Last check-in is 11 am.”\nReader: “Who are they? Can I leave my toy?”',
      'Plan a clearer opening with a partner. Explain a revision, ask for an objection and agree how a new reader could test the wording.',
      'Say, “Some families arrive by the west gate.” Ask what extra information you need.',
      ['Explain a revision using the reader’s confusion.', 'Respond to the other entrance without inventing a route.', 'Agree how to check understanding with a new reader.'],
      'Write 140–190 words in total. Give families a revised guide. Then add a short note to the editor explaining one change and how you would test it with a first-time visitor.',
      ['Can families find the desk, arrive on time and understand who stays and helps?', 'Does the editor learn which confusion prompted a change?', 'Does the test check what an unfamiliar reader would actually do?']),
    scene('A page for young reporters', 'Draft: “Send everything here. We will print it.”\nEditor: “Bring one unsigned drawing to the blue box outside Room 3 by Thursday. The team can display six entries. We ask permission before publication.”\nReader: “Where is here? Will mine be in the paper?”',
      'Agree on clearer wording with a partner. Explain one change, listen to a concern and propose a test with a new reader.',
      'Ask, “What if someone wants to send a photo?” Invite a reply that stays within the rules.',
      ['Connect the edit to the reader’s questions.', 'Respond to the photo question using only confirmed details.', 'Agree on a task that would reveal misunderstanding.'],
      'Write 140–190 words altogether. Revise the notice for pupils. Add a note to the editor explaining a change and how you would check the revision with a new pupil.',
      ['Is the submission rule clear, including what, where and when?', 'Does the notice distinguish display from publication and avoid promises?', 'Does the note explain a change and test whether a new reader understands?']));

  const find = (grade, term, form='a') => lessons.find(item => item.grade === Number(grade) && item.term === Number(term) && item.form === form);
  function route(lesson, writing=false) {
    return '#transfer/' + lesson.grade + '/' + lesson.term + (writing || lesson.form === 'b' ? '/' + lesson.form : '') + (writing ? '/write' : '');
  }
  const href = (lesson, writing) => 'src/english.html' + route(lesson, writing);
  const escape = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const guidance = {solo:'on my own', help:'with help'};
  function finish(record, criteria, time=Date.now()) {
    if (record.submitted || !Object.hasOwn(guidance,record.answers.support)) return false;
    const result = {
      heard:criteria.map((_,i)=>record.answers[i]===true),
      support:record.answers.support, at:time
    };
    record.first ||= result;
    record.latest=result;
    record.submitted=true;
    return true;
  }
  function spokenStatus(mark) {
    return mark ? mark.heard.filter(Boolean).length+'/'+mark.heard.length + ' ' + guidance[mark.support] : 'To try';
  }
  function independence(work) {
    if(work.firstVerdict){
      const label = guidance[work.firstVerdict.support];
      return label ? '<p class="transfer-first">First draft · '+label+'</p>' : '';
    }
    return '<fieldset class="partner-check transfer-help"><legend>How did you write this draft?</legend>'+
      ['solo','help'].map(key=>'<label><input type="radio" name="writing-support" value="'+key+'"'+(work.support===key?' checked':'')+'> '+(key==='solo'?'On my own':'With help')+'</label>').join('')+'</fieldset>';
  }
  function nextCheck(speech,writing) {
    if (!Number.isFinite(speech?.first?.at) || !Number.isFinite(writing?.firstVerdict?.at)) return '';
    const next=new Date(Math.max(speech.first.at,writing.firstVerdict.at));
    next.setDate(next.getDate()+14);
    return next.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  }
  function writingStatus(work) {
    if (work?.firstVerdict) {
      if (work.done && !work.firstVerdict.correct) return 'Revised';
      if (!work.done && work.firstVerdict.correct) return 'Editing again';
      return work.done ? 'Ready' : 'Revise';
    }
    return work?.draft?.trim() || work?.offscreen ? 'In progress' : 'To try';
  }
  // A and B have separate keys. A parent observes the live exchange; no audio is captured.
  function mount(host, lesson, records) {
    const root=host.ownerDocument.defaultView;
    const stores=new Map(['a','b'].map(form=>{
      const task=find(lesson.grade,lesson.term,form);
      return [task,root.EnglishMiniMock.recordStore(root,'speaking.'+task.id)];
    }));
    const store=stores.get(lesson);
    const {grade, term, speaking} = lesson;
    const prior=root.LESSONS.find(item=>item.id===lesson.practise);
    const chosen=(current,value)=>current===value?' selected':'';
    const options=(count,current)=>Array.from({length:count},(_,i)=>'<option value="'+(i+1)+'"'+chosen(current,i+1)+'>'+(i+1)+'</option>').join('');
    const work=records[lesson.id]?.steps[0];
    const pair=Array.from(stores.keys());
    function tabs() {
      return pair.map((item,i)=>{
        const speech=stores.get(item).read(), writing=records[item.id]?.steps[0];
        const support=guidance[writing?.firstVerdict?.support];
        return '<a href="'+href(item)+'"'+(item===lesson?' aria-current="page"':'')+'><strong>'+
          (i?'B · Fresh check':'A · First try')+'</strong><span>Speaking · '+spokenStatus(speech.latest)+'</span>'+
          '<span>Writing · '+writingStatus(writing)+(support?' · first draft '+support:'')+'</span></a>';
      }).join('');
    }
    host.innerHTML='<header class="mock-header"><div><a href="src/english.html#term/'+grade+'/'+term+'">← Lessons</a>'+
      '<h1>Speak &amp; write</h1><p>'+escape(lesson.skill)+'</p></div>'+
      '<div class="transfer-picker">'+['Grade','Term'].map((label,i)=>'<label>'+label+' <select data-pick="'+label+'">'+options(i?2:6,i?term:grade)+'</select></label>').join('')+'</div></header>'+
      '<nav class="transfer-tabs" aria-label="Two tasks for the same skill">'+tabs()+'</nav>'+
      '<p class="transfer-tip">Try A first. Come back in two weeks for B with a new situation. <span data-next></span>These checks do not change your lesson stars.</p>'+
      '<section class="mock-sheet"><h2>'+escape(lesson.title)+'</h2><p class="mock-passage">'+escape(lesson.steps[0].material)+'</p>'+
      '<h3>1 · Talk with a partner</h3><p>'+escape(speaking.prompt)+'</p>'+
      '<details class="transfer-turn"><summary>Partner’s turn</summary><p>'+escape(speaking.partner)+'</p></details>'+
      '<div class="transfer-observation"></div><p role="status" class="transfer-alert"></p>'+
      '<h3>2 · Write on your own</h3><p>'+escape(lesson.steps[0].instruction)+'</p>'+
      '<div class="actions"><a class="primary" href="'+href(lesson,true)+'">'+(work?.done?'View your writing':work?.draft || work?.offscreen?'Continue writing':'Start writing')+' →</a>'+
      '<a href="src/english.html#lesson/'+prior.id+'">Practise again · '+escape(prior.title)+'</a></div></section>';
    const slot=host.querySelector('.transfer-observation');
    let shown;
    function refresh() {
      shown=store.read();
      host.querySelector('.transfer-tabs').innerHTML=tabs();
      const due=nextCheck(stores.get(pair[0]).read(),records[pair[0].id]?.steps[0]);
      host.querySelector('[data-next]').textContent=due?'Suggested day for B · '+due+'. ':'';
      const result=shown.latest;
      const first=shown.first;
      const misses=speaking.criteria.filter((_,i)=>!result?.heard[i]);
      slot.innerHTML=(first?'<p class="transfer-first">First try · '+spokenStatus(first)+'</p>':'')+
        (shown.submitted?'<div class="transfer-result" tabindex="-1"><strong>Partner heard '+spokenStatus(result)+'</strong>'+
          (misses.length?'<p>Try this next</p><ul>'+misses.map(point=>'<li>'+escape(point)+'</li>').join('')+'</ul>':
          '<p>'+(result.support==='solo'?'Try switching roles and asking a new question.':'Try saying it again without a hint.')+'</p>')+
          '<button type="button" class="secondary" data-again>Try speaking again</button></div>':
          '<details class="transfer-turn"'+(Object.keys(shown.answers).length?' open':'')+'><summary>After speaking · Partner check</summary>'+
          '<fieldset class="partner-check"><legend>Tick what you heard the speaker do.</legend>'+
          speaking.criteria.map((point,i)=>'<label><input type="checkbox" data-point="'+i+'"'+(shown.answers[i]?' checked':'')+'> '+escape(point)+'</label>').join('')+'</fieldset>'+
          '<fieldset class="partner-check"><legend>How did the speaker try it?</legend>'+
          Object.keys(guidance).map(key=>'<label><input type="radio" name="support" value="'+key+'"'+(shown.answers.support===key?' checked':'')+'> '+(key==='solo'?'Independently':'With help')+'</label>').join('')+
          '</fieldset><button type="button" class="secondary" data-finish'+(shown.answers.support?'':' disabled')+'>Save partner check</button></details>');
    }
    function handle(event) {
      const input=event.target;
      if (event.type==='change' && input.matches('[data-pick]')) {
        root.location.hash=route(find(host.querySelector('[data-pick="Grade"]').value,host.querySelector('[data-pick="Term"]').value));
        return;
      }
      if (!input.matches(event.type==='click'?'[data-finish],[data-again]':'[data-point],[name="support"]')) return;
      const alert=host.querySelector('.transfer-alert');
      try {
        const next=store.read();
        if(next.round!==shown.round || next.submitted!==shown.submitted){
          refresh();alert.textContent='This check changed in another tab. Review the latest result.';return;
        }
        if(input.hasAttribute('data-again')) {
          next.round++;next.submitted=false;next.answers={};
        } else if(input.hasAttribute('data-finish')) {
          if(!finish(next,speaking.criteria))return;
        } else if(input.name==='support') next.answers.support=input.value;
        else next.answers[input.dataset.point]=input.checked;
        const saved=store.write(next);
        alert.textContent=saved?'':'This check could not be saved. Keep a copy before you leave.';
        if(event.type==='click'){
          refresh();slot.querySelector('.transfer-result,summary').focus();
        }else slot.querySelector('[data-finish]').disabled=!next.answers.support;
      } catch {
        alert.textContent='Please reopen this check for the current learner.';
      }
    }
    refresh();
    host.addEventListener('change',handle);
    host.addEventListener('click',handle);
    return ()=>{host.removeEventListener('change',handle);host.removeEventListener('click',handle);};
  }
  return {lessons, find, route, mount, finish, writingStatus, spokenStatus, independence, nextCheck};
});
