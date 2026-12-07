/* Each recovered draft stays at its original step index. Menu order follows the papers. */
(function (root, build) {
  if (typeof module === 'object' && module.exports) module.exports = build(require('./english-practice-production.js'));
  else root.EnglishPracticeWriting = build(root.EnglishPracticeProduction);
})(globalThis, function (production) {
  'use strict';
  const labels = {message:'Short message',pictures:'Picture story',email:'Email',article:'Article',story:'Story',essay:'Essay',review:'Review',letter:'Letter'};
  const stories = [
    ['lost','The lunchbox', ['A girl spots a red lunchbox under a bench.', 'She gives the lunchbox to a woman at the school office.', 'A boy smiles as he gets the lunchbox back.']],
    ['garden','In the school garden', ['Two children find a drooping tomato plant.', 'They tie the stem to a support with a blue ribbon.', 'Later, they pick ripe red tomatoes.']],
    ['relay','The relay race', ['One runner passes a red baton to a teammate.', 'The baton falls and the second runner picks it up.', 'The runner crosses the finish with the baton and the teammate cheers.']]
  ];
  const task = (id, prompt, ...criteria) => ({id, prompt, criteria});
  const email = (from, message, notes) => task('email', 'You have received this email from '+from+'.\n\n'+message+'\n\nYour notes:\n'+notes.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\nReply to all four notes in about 100 words.', 'The email responds to all four notes in the writer’s own words.', 'The reply is about 100 words long and sounds right for the person who will read it.', 'The details help the reader make plans, and the sentences and paragraphs are easy to follow.');
  const article = (brief, criteria) => task('article', brief, criteria, 'The article answers every question and uses examples that will interest its readers.', 'The opening, paragraphs and ending form a connected article.');
  const story = opening => task('story', 'Write a story for your school magazine. Your story must begin with this sentence:\n\n'+opening+'\n\nWrite about 100 words.', 'The story begins with the given sentence, and later events follow from it.', 'The story is about 100 words long, with a clear sequence of events and an ending.', 'Actions, feelings or dialogue help to develop the story.');
  const essay = (question, notes) => task('essay','In your English class you have been discussing this question:\n\n'+question+'\n\nWrite an essay for your teacher. Discuss '+notes[0]+', '+notes[1]+' and one idea of your own. Support your opinion with reasons. Write 140–190 words.', 'The essay discusses both given ideas and a distinct idea of the writer’s own.', 'The writer gives an opinion and explains the reasons behind it.', 'The essay is 140–190 words long. Its paragraphs and tone suit a teacher.');
  const senior = (id, prompt, focus) => task(id,prompt+' Write 140–190 words.',focus,'Details and reasons develop the ideas and cover each part of the task.','The text is 140–190 words long. Its organisation and tone suit the reader and the type of writing.');
  const original = (id, writing) => ({id,...writing});
  function buildTasks(level, i, writing) {
    if(level==='a2'){
      const [set,title,frames]=stories[i];
      return [original('message',writing),{...task('pictures','Look at all three pictures. Write the story they tell in 35 words or more.', 'The story connects all three pictures. The people, actions and ending fit what the pictures show.', 'Different names, dialogue and extra details are welcome if they fit the pictures.', 'The story has at least 35 words, and the reader can follow what happens first, next and last.'),title,
        pictures:frames.map((alt,n)=>({alt,src:'assets/english-roadmap/practice-stories/'+set+'-'+(n+1)+'.webp'}))}];
    }
    if(level==='b1'){
      if(i===0)return [original('email',writing),article('A youth magazine wants articles about school news. Which piece of news would interest other pupils? How would you find out whether it was true? Write an article in about 100 words.', 'The article identifies one school news story and explains how to check it.'),story('The new issue of our magazine was ready, but the front page had disappeared.')];
      if(i===1)return [original('article',writing),email('Jo','Hi! I’d love to join the nature walk. Shall we go on Saturday? Which path should we take? What must I bring? Could you lend me a camera?\nJo',['Agree to Saturday.','Choose a path and explain why.','Suggest something to pack.','Answer the question about a camera.']),story('Just as we reached the last sign on the trail, we heard a strange noise.')];
      return [original('story',writing),email('Alex','Hello! Can you help with our book swap? Where should we set up? Which books should people bring? I can only stay until four. Is that OK?\nAlex',['Offer to help.','Choose a place and explain why.','Suggest which books to bring.','Respond to the time limit.']),article('Your library blog asks: Which book would you bring to a book swap, and who might enjoy it? What would make the swap welcoming for a new pupil? Write an article in about 100 words.','The article identifies a book and its readers and suggests how to welcome a new pupil.')];
    }
    if(i===0)return [original('essay',writing),
      senior('letter','The director of the town archive would like suggestions for a youth oral-history project. Write a letter recommending one community to interview, explaining why their stories matter and proposing how pupils could take part.','The letter recommends a group to interview, explains why and proposes a way for pupils to participate.'),
      senior('review','A youth history site wants reviews of recorded interviews. Review a real or imagined interview, evaluate how well it tells the story of a place, and say which listeners you would recommend it to.','The review evaluates the interview using details and recommends it to a specific audience.'),
      senior('article','Your school magazine wants an article called “The story our street forgot”. Introduce a local memory, explain what surprised you about it and suggest how other pupils could find a story of their own.','The article tells a specific local story and suggests how other pupils could explore one.')];
    if(i===1)return [original('article',writing),essay('Should every town give cycling more space on its streets?', ['the safety of travellers','the needs of local shops']),
      senior('review','A youth travel site wants reviews of cycle routes. Describe a route you know or imagine, evaluate one feature that helps new riders and one that could be improved, and recommend it to a particular group.','The review evaluates the route’s strengths and weaknesses and identifies riders who would enjoy it.'),
      senior('letter','The town travel officer is planning a cycle day. Write a letter suggesting a route and a way to include less confident riders. Explain how your proposals could make the day successful.','The letter suggests a route and a way to involve less confident riders, in a tone suitable for the officer.')];
    return [original('review',writing),essay('Should museums let young visitors help choose what goes on display?', ['how much visitors could learn','the care of valuable objects']),
      senior('article','A student website asks for articles on bringing museums to life. Describe a display that made you curious, explain how it held your attention, and suggest one idea for a new display.','The article explains why a specific display was engaging and proposes a new exhibit for young visitors.'),
      senior('story','Your English club wants stories that begin, “When the museum lights went out, one small box was still glowing.” Include a missing label and a surprising decision in your story.','The story starts with the given sentence and connects the missing label and the unexpected decision.')];
  }
  return Object.entries(production).flatMap(([level,papers])=>papers.map(({writing},i)=>({
    id:'practice-'+level+'-'+(i+1),grade:{a2:2,b1:3,b2:5}[level],practiceLevel:level,practiceNumber:i+1,
    title:level.toUpperCase()+' · Practice paper '+(i+1)+' · Writing',
    steps:buildTasks(level,i,writing).map(({id,title,prompt,criteria,pictures})=>{
      const part=level==='a2'?(id==='message'?6:7):id===(level==='b1'?'email':'essay')?1:2;
      return {id,part,taskLabel:labels[id],title:title||({message:'A short message',email:'Reply to the email',article:'Write an article',story:'Tell the story',essay:'Give your opinion',review:'Write a review',letter:'Write a letter'}[id]),
        instruction:'Read the task and write your answer in English.',materialLabel:'Your task',material:prompt,
        response:'Write your answer here…',writingPractice:true,examWriting:level.toUpperCase(),review:{criteria},
        ...(pictures?{pictures}:{}),...(level==='a2'?{minWords:id==='message'?25:35}:level==='b2'?{wordLimit:[140,190]}:{})};
    })
  })));
});
