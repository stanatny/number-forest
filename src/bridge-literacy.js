/* Two trials per entry. Listen without the script, then restore a missing
 * word in a sentence without hearing the answer. Examples, not word
 * occurrences elsewhere in the app, define the target list. */
(function (root) {
  'use strict';
  const courses = root.BridgeCourses ||= [];
  const escape = text => root.Preschool.esc(text);
  const match = (s,w,en) => en ? (' '+s.toLowerCase().replace(/[^a-z' -]/g,' ')+' ').includes(' '+w.toLowerCase()+' ') : s.includes(w);
  const art = {english:new Map(),chinese:new Map()};
  for(const c of courses.filter(c=>c.wordList)){
    for(const page of c.pages)art[c.subject].set(page.title,page.art);
  }
  for (const en of [false,true]) {
    const rows = en ? root.BridgeBayBank : root.BridgeHanzi;
    if(!rows) continue;
    const subject = en?'english':'chinese';
    const pick = (zh,eng)=>en?eng:zh;
    const stages = [...new Set(rows.map(g=>g.stage))];
    rows.forEach((g,index)=>{
      const order=37+index;
      const words=g.items.map(v=>v.word);
      const line=v=>en?v.example:v.cue || v.phrase+'的'+v.word+'。';
      const pages=g.items.map(v=>({title:v.word,phrase:v.phrase,text:en?v.example:'换一个词，也用上这个字。',voiceLines:[line(v)],
        art:art[subject].get(v.phrase || v.word)}));
      // New examples share the existing teaching audio. Keep the earlier
      // passage, choices and feedback only for already touched questions.
      const priorQuestions={};
      const tasks=(hear,positions)=>positions.map((i,k)=>{
        const item=g.items[i], word=item.word;
        const clue=line(item);
        const passage=en?item.hint:item.example.replaceAll(word,'□');
        const alternatives=[1,3,2,4].map(n=>words[(i+n)%5]);
        const confusing={他:'她它',她:'他它',它:'他她',帽:'毛',买:'卖',又:'有',幸:'兴'};
        const valid=alternatives.filter(other=>!match(hear?clue:passage,other,en) && !confusing[word]?.includes(other));
        const options=hear ? valid.slice(0,2) : [...item.wrong];
        for(let j=1;options.length<2 && j<rows.length;j++){
          const other=rows[(index+j)%rows.length].items[(i+1)%5].word;
          if(![word,...options].includes(other) && !match(hear?clue:passage,other,en))options.push(other);
        }
        const answer=(i+index+k)%3;
        options.splice(answer,0,word);
        const prompt=hear?pick('听一听，找到这个字。','Which word do you hear?'):
          pick('自己读一读，方框里少了哪个字？','Read the sentence. Which word fits?');
        const task={target:word,wordMode:hear?'listen':'read',lexical:true,
          skill:hear?pick('听词辨字','Listen for a word'):pick('读句补字','Complete the sentence'),
          prompt,options,answer,silentOptions:true,
          ...(hear?{listen:clue}:{passage,independentSource:true,spokenPrompt:prompt}),
          explain:en?(hear?item.example:item.hint.replace('___',word)):item.example,
          explainLines:[clue]};
        if(!en && item.prior) {
          const prior={...task,explain:item.prior};
          if(!hear){
            prior.passage=item.prior.replaceAll(word,'□');
            if(item.priorWrong){
              prior.options=[...item.priorWrong];
              prior.options.splice(answer,0,word);
            }
          }
          priorQuestions[hear?k:k+5]=prior;
        }
        return task;
      });
      const topic=pick('认字与应用 · ','Word practice · ')+g.stage;
      courses.push({id:'bridge-'+(en?'en':'zh')+'-'+order,subject,order,boardUnit:10+stages.indexOf(g.stage),
        lexical:true,stage:g.stage,topic,title:g.title,wordList:words,keywords:g.items.flatMap(v=>[v.word,v.phrase].filter(Boolean)),
        goal:words.join(pick('　',' · ')),cover:en?'assets/languages/bay-scene.webp':'assets/languages/oasis-scene.webp',
        pages,questions:[...tasks(true,[1,3,0,4,2]),...tasks(false,[4,0,2,1,3])],
        ...(Object.keys(priorQuestions).length?{priorQuestions}:{}),
        transfer:pick('把卡片收起来。换一个词，再用这个字说句话。','Put the cards away. Use two words in new sentences.')});
    });
  }
  function cover(c){
    const role=c.subject==='english'?(c.order%2?'paopao':'fanfan'):(c.order%2?'shasha':'momo');
    return '<span aria-hidden="true" class="lex-cover tone-'+(c.order%4)+'"><span>'+escape(c.wordList.slice(0,2).join(' · '))+
      '</span><img loading="lazy" alt="" src="assets/languages/companions/'+role+'-wave.webp"></span>';
  }
  function teach(c,p){
    const en=c.subject==='english';
    return '<div class="lex-model tone-'+(c.order%4)+'"><div class="lex-sign'+(en?' lex-print':'')+'">'+escape(p.title)+'</div>'+
      (p.art?'<img src="'+escape(p.art)+'" alt="">':'')+'</div>';
  }
  root.BridgeLiteracy={cover,teach};
})(globalThis);
