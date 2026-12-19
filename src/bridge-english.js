/* Letter Bay. The recorded clue is never part of the text shown before a check.
   Independent reading uses a silent passage. Real speech and handwriting are
   observed at home, separately from recognition and on-screen composition. */
(function (root) {
  'use strict';
  const cover = n => 'assets/preschool/covers/pre-en-' + String(n).padStart(2,'0') + '.webp';
  const dirs = {a:'preschool/bay-actions', b:'preschool/bay-cards', p:'preschool/props',
    s:'preschool/story', l:'languages'};
  const art = key => typeof key === 'number' ? cover(key) : 'assets/' + dirs[key[0]] + '/' + key.slice(1) + '.webp';
  const page = (title,text,key) => ({title,text,art:art(key)});
  const topic = ['Listen and join in','Sounds into words','Read and tell'];
  function unit(n,image,title,goal,words,letters,spokenFrame,deck,pages,questions,transfer) {
    const cards = deck.map(([word,key,description,...distractors]) => ({word,art:art(key),description,distractors}));
    const keywords = words.split(' ');
    return {id:'bridge-en-' + String(n).padStart(2,'0'), subject:'english', topic:topic[Math.floor((n-1)/4)],
      title, goal, keywords, cover:cover(image), pages, questions, transfer,
      englishFocus:{letters,spokenFrame,cards,listeningWords:keywords}};
  }
  const ask = (skill,prompt,options,answer,explain,extra={}) => ({skill,prompt,options,answer,explain,...extra});
  const hear = (prompt,listen,options,answer,explain,images) => ask('Listen for detail',prompt,options,answer,explain,
    {listen,...(images ? {silentOptions:true, bay:{kind:'word-to-pictures',targets:images.map(key=>({art:art(key)}))}} : {})});
  const say = (prompt,listen,options,answer,explain) => ask('Choose a reply',prompt,options,answer,explain,{listen});
  const read = (prompt,passage,options,answer,explain,skill='Read for meaning') =>
    ask(skill,prompt,options,answer,explain,{passage,silentOptions:true});
  const label = (prompt,key,options,answer,explain) => ask('Blend and read',prompt,options,answer,explain,
    {silentOptions:true,bay:{kind:'read-label',word:options[answer],art:art(key)}});
  const pictures = (prompt,face,options,answer,explain,keys) => ask('Blend and read',prompt,options,answer,explain,
    {silentOptions:true,bay:{kind:'word-to-pictures',face,targets:keys.map(key=>({art:art(key)}))}});

  function step(prompt,labels,answer,images) {
    const choices = labels.map((label,i)=>({id:'tile-'+i,label,...(images ? {art:art(images[i])} : {})}));
    return {prompt,choices,answer:choices[answer].id};
  }
  function doSteps(skill,prompt,steps,explain,extra={}) {
    // The player evaluates each selection. Keep the answer summary in the standard course format too.
    const options = [0,1,2].map(offset=>steps.map(s=>{
      const index = s.choices.findIndex(c=>c.id===s.answer);
      return s.choices[(index+offset)%s.choices.length].label;
    }).join(extra.bay?.kind === 'reply' ? ' ' : ' → '));
    return ask(skill,prompt,options,0,explain,{silentOptions:true,interaction:{kind:'steps',steps},...extra});
  }
  function order(prompt,listen,items,layout,explain) {
    const inOrder = items.map(([label,key],i)=>({id:'event-'+i,label,...(key ? {art:art(key)} : {})}));
    const cards = layout.map(index=>inOrder[index]);
    const options = [inOrder,cards,[...inOrder].reverse()].map(a=>a.map(c=>c.label).join(' → '));
    return ask('Retell in order',prompt,options,0,explain,{listen,silentOptions:true,
      interaction:{kind:'order',cards,answer:inOrder.map(c=>c.id)}});
  }
  function spell(prompt,word,key,sets,explain,listen) {
    const steps = sets.map((letters,i)=>step(['First sound','Middle sound','Last sound'][i],[...letters],letters.indexOf(word[i])));
    return doSteps('Hear and spell',prompt,steps,explain,
      {bay:{kind:'spelling',word,art:art(key)},...(listen ? {listen} : {})});
  }

  (root.BridgeCourses ||= []).push(
    unit(1,1,'A Friend at the Gate','Greet a friend, ask a name and introduce someone.',
      'hello morning name friend family goodbye','FM','Hello! My name is … What is your name?',[
        ['wave','bwave','A hand moves from side to side.','walk','clap'],
        ['dad','bdad','A father with his child.','mum','sister']
      ],[
        page('At the gate','It is morning. Wave and say, “Good morning!”','amorning'),
        page('Your turn','“Hello! My name is Finn. What is your name?” Say your name back.',1),
        page('Meet my family','Point to your own chest for “My name is …” Point to a friend for “This is …”',3)
      ],[
        hear('When would you say this?','Good morning!',['At bedtime','At the start of the day','On the way home'],1,
          'Say good morning when the day begins.',['abedtime','amorning','agoodbye']),
        hear('Whose name did you hear?','My name is Finn.',['Finn','Piper','Sam'],0,'My name is Finn.'),
        say('What is a clear answer?','Hello! What is your name?',['Good night!','Thank you.','My name is Sam.'],2,'The speaker asks for a name.'),
        hear('Who speaks first?','Piper says, “Hello, Finn!” Finn says, “Hello, Piper!”',['Sam','Piper','Finn'],1,
          'Piper greets Finn. Then Finn greets Piper.'),
        say('Listen for the name. Greet your new friend.','My name is Sam.',['Hello, Finn!','Hello, Sam!','Hello, Piper!'],1,
          'Say the name you just heard.'),
        hear('Who is being introduced?','Piper says, “This is my mum.”',['Mum','Dad','Grandma'],0,
          'Piper says, “This is my mum.”',['amum','bdad','bgrandma']),
        hear('Who is steering?','My dad steers the boat.',['Grandma','His sister','Dad'],2,
          'Dad is doing the steering.',['bgrandma','asister','bdad']),
        doSteps('Listen for detail','Find the person and the right bag.',[
          step('Find the person.',['Mum','Grandma','Dad'],1,['amum','bgrandma','bdad']),
          step('Give her the right bag.',['Green','Red','Blue'],2,['bgreen-bag','bred-bag','bblue-bag'])
        ],'My grandma has a blue bag.',{listen:'My grandma has a blue bag.'}),
        doSteps('Take turns','Play Sam. Give your name, then ask for mine.',[
          step('Your name',['This is my mum.','My name is Sam.','Hello, Sam!'],1),
          step('Your question',['What is your name?','Where is my seat?','How many pears?'],0)
        ],'“My name is Sam. What is your name?” Now try it with your own name.'),
        hear('Which gesture fits?','Goodbye! I am going home.',['Clap','Sit','Wave'],2,
          'Wave to your friend.',['aclap','asit','bwave'])
      ],'Greet a toy, give your name and ask for its name. Switch toys. Notice whether you can start the talk without copying.'),

    unit(2,2,'Move to the Beat','Follow a new action, then remember two actions in order.',
      'body nose knee hands clap wave stop first then','ST','First … Then …',[
        ['nose','bnose','The part of the face used to smell.','knee','hand'],
        ['feet','bfeet','Two bare feet.','face','arms']
      ],[
        page('Listen and move','Stand up. Touch your nose. Now sit down. Can you do it again?',2),
        page('A little trick','Touch your knee, not your nose. Your nose stays still.','aknee'),
        page('Two beats','First clap. Then wave. Now swap the moves. Wave, then clap.',11)
      ],[
        hear('Which action fits now?','Stand up.',['Sit','Stand','Clap'],1,
          'Stand tall on both feet.',['asit','astand','aclap']),
        hear('What do you touch?','Touch your nose.',['Your nose','Your knee','Your mouth'],0,
          'Touch your nose.',['bnose','aknee','amouth']),
        hear('What should you do?','Stop!',['Walk','Jump','Freeze'],2,'Keep still until you hear the next move.',['awalk','ajump','afreeze']),
        hear('How many taps?','Tap twice.',['One','Two','Three'],1,'Twice means two times.'),
        hear('Where should your finger go?','Touch your knee, not your nose.',
          ['To your nose','To your ear','To your knee'],2,'Touch your knee. Leave your nose alone.',['bnose','aears','aknee']),
        hear('What do you bring together?','Clap your hands.',['Your hands','Your elbows','Your feet'],0,'Your palms meet when you clap.'),
        doSteps('Follow two steps','Listen and carry out both instructions.',[
          step('First',['Clap','Wave','Sit'],1,['aclap','bwave','asit']),
          step('Then',['Sit','Clap','Stand'],0,['asit','aclap','astand'])
        ],'Wave, then sit.',{listen:'Wave, then sit.'}),
        hear('Which action comes first?','First clap. Then wave.',['Wave','Clap','Sit'],1,
          'First tells you to clap.',['bwave','aclap','asit']),
        hear('How do you finish?','First stand. Then sit.',['Sit','Jump','Stand'],0,
          'Then tells you to sit.',['asit','ajump','astand']),
        doSteps('Follow two steps','Which order fits?',[
          step('First',['Open','Close','Tap'],2),step('Then',['Close','Open','Tap'],1)
        ],'Tap the box, then open it.',{listen:'Tap the box, then open it.'})
      ],'Give a partner two moves. Swap roles. Change only the order. Notice whether you can follow both moves without watching.'),

    unit(3,6,'The Lost Property Desk','Use colour, object and place to return a missing item.',
      'school bag box colour in on under beside','BK','Is this your …? It is under the …',[
        ['bag','pbag','A bag you can wear on your back.','box','book'],
        ['key','pkey','A tool for opening a lock.','pen','cap']
      ],[
        page('Name both clues','A red bag and a red box. Listen for the colour and the thing.',6),
        page('Try it with a chair','Put a bag on a chair. Move it under the chair. What changed?','pchair'),
        page('A place inside','Put a key in the bag. Put a shell beside the bag. Can you still see the shell?',4)
      ],[
        hear('Which item fits?','Find the red lunchbox.',['A blue lunchbox','A red bag','A red lunchbox'],2,
          'Listen for both red and lunchbox.',['bblue-lunchbox','bred-bag','bred-lunchbox']),
        hear('Which flag matches the clue?','Find the blue flag.',['Blue flag','Red flag','A blue bag'],0,
          'Match both blue and flag.',['bflag-blue','bflag-red','bblue-bag']),
        hear('What are you putting on?','A yellow coat, please.',['A yellow hat','Yellow coat','Blue coat'],1,
          'Listen for coat.',['ayellow-hat','byellow-coat','bblue-coat']),
        hear('What is outside the bag?','A key is in the bag. A shell is beside the bag.',
          ['The key','The pencil','The shell'],2,'Beside means next to the bag.',['pkey','ppencil','pshell']),
        hear('Where do you reach?','Look under my chair.',['On the chair','Under the chair','By the door'],1,'Under is below.'),
        hear('Where should you look now?','Look on my chair.',
          ['On the seat','Below the seat','By the door'],0,'Look on top of the seat.'),
        hear('Which thing do you need?','My lunchbox is blue. My bottle is blue, too. Please bring my drink.',
          ['The blue lunchbox','The blue bottle','The green bag'],1,'The bottle holds the drink.',['bblue-lunchbox','bblue-bottle','bgreen-bag']),
        doSteps('Follow two steps','Find each red thing by its place.',[
          step('On the bench',['A red box','A red bag','A red hat'],0,['ared-box','bred-bag','ared-hat']),
          step('Under the bench',['A red hat','A red box','A red bag'],2,['ared-hat','ared-box','bred-bag'])
        ],'Listen past red to hear where each thing is.',{listen:'There is a red box on the bench and a red bag under it.'}),
        hear('What goes to Piper?','Please give Piper her green bag. My green box can stay here.',
          ['The green box','The red bag','The green bag'],2,'Only the bag should move.',['bgreen-box','bred-bag','bgreen-bag']),
        doSteps('Listen for detail','Help your friend find lunch. Find the seat, then its place.',[
          step('What holds the lunchbox?',['A bench','A chair','A bed'],1,['pbench','pchair','pbed']),
          step('What is near it?',['A door','A lamp','A tree'],0,['adoor','plamp','btree'])
        ],'The lunchbox is on a chair. The chair is by the door.',{listen:'The lunchbox is on a chair. The chair is by the door.'})
      ],'Hide a bag on or under a chair. Give a clue, then move the bag. Listen for a new place word when your partner asks again.'),

    unit(4,8,'You Run the Snack Shop','Ask for food, listen to a change and fix an order.',
      'food fruit drink milk water please thank hungry thirsty','AP','Can I have …, please? I would like …',[
        ['apple','lapple','A round fruit on a stalk.','milk','bread'],
        ['pear','ppear','A green fruit with a narrow top.','egg','cup']
      ],[
        page('Hungry or thirsty?','“I am hungry. Can I have a pear, please?” “Here you are.” “Thank you!”',8),
        page('Your choice','“I am thirsty. I would like water, not milk.” Say what you want first.','awater-glass'),
        page('Check before you go','Two apples, please. I have one. One more makes two.','lapple')
      ],[
        hear('What should you bring?','Can I have an apple, please?',['A pear','An apple','An egg'],1,
          'Listen for apple after have.',['ppear','lapple','begg']),
        say('How could you reply?','Here you are.',['Thank you.','What is your name?','Good morning!'],0,'Thank the person who helped.'),
        hear('Which thing would you pour?','I would like milk, not water.',['Water','Bread','Milk'],2,
          'Listen to what comes before not.',['awater-glass','bbread','pmilk']),
        {...hear('How many apples go on the plate?','One apple for Sam and one for Finn.',['One','Two','Three'],1,
          'One each makes two.'),bay:{kind:'servings',counts:[1,2,3],dish:art('pplate'),food:art('lapple')}},
        {...hear('How many pears?','Two pears, please.',['Two','Three','One'],0,'The order asks for two.'),
          bay:{kind:'servings',counts:[2,3,1],dish:art('pplate'),food:art('ppear')}},
        hear('What can you buy today?','There is no bread today. We have apples and pears.',['Bread','Milk','A pear'],2,
          'The shop has pears and apples left.',['bbread','pmilk','ppear']),
        say('Which question asks for a drink?','At a different picnic a child holds out a cup and says, “I am thirsty.”',
          ['Can I have a blanket, please?','Can I have some water?','Can I have a pencil?'],1,'Water is a drink.'),
        doSteps('Take turns','You want two apples. Place the order and finish the talk.',[
          step('What do you ask for?',['Two pears, please.','One apple, please.','Two apples, please.'],2),
          step('“Here you are.”',['Thank you!','Good morning!','Two more!'],0)
        ],'Ask for two apples. Say thanks when you get them.'),
        hear('Which item goes in?','A cup is in the basket. Take it out and put in a bottle instead.',
          ['A cup','A bottle','A spoon'],1,'Take out the cup. Put the bottle in.',['pcup','pbottle','pspoon']),
        doSteps('Follow two steps','Take both things in order.',[
          step('First',['Cup','Fork','Spoon'],0,['pcup','pfork','pspoon']),
          step('Then',['Cup','Plate','Spoon'],2,['pcup','pplate','pspoon'])
        ],'First take a cup. Then take a spoon.',{listen:'First take a cup. Then take a spoon.',spokenPrompt:'Listen and carry out both instructions.'})
      ],'Run a pretend shop. Ask for a snack you like. If it is gone, ask for something else. Listen for a new choice without a model.'),

    unit(5,17,'Map or Mat?','Hear the sounds in a word. Change the last sound and read again.',
      'sounds blend map mat tap pat','MT','I hear … at the end.',[
        ['map','pmap','A drawing of places and routes.','mat','tap'],
        ['mat','pmat','A small floor covering.','pat','map']
      ],[
        page('Start with your lips','Say map slowly. Hum the first sound with your lips closed. The letter m stands for that hum.','pmap'),
        page('Slide across','Say the short sound at the start of apple. That is the middle sound in mat. Slide from m through a to the first sound in tap. Say mat.','pmat'),
        page('Change the end','Map and mat start alike. In map your lips close for the last sound. In mat your tongue taps near your teeth.',17),
        page('Turn it around','Say pat. The first sound in pat goes with p. Keep the short a. Change the ends around and say tap.',11)
      ],[
        read('Look at the big letter. Which little letter labels its drawer?','M',['p','m','t'],1,'M and m name the same letter.','Letter shape'),
        ask('Hear the first sound','Which letter starts both words?',['a','p','m'],2,
          'Hum at the start of map and mat.',{listen:'Map. Mat.',silentOptions:true}),
        read('Find the little letter that goes with this capital.','A',['a','t','m'],0,'A and a have the same name.','Letter shape'),
        ask('Hear the last sound','Which letter do you hear at the end?',['m','t','p'],1,
          'The last sound in mat is the first sound in tap.',{listen:'Mat',silentOptions:true}),
        read('Which word ends with p?','Read from left to right.',['tap','pat','mat'],0,
          'Say tap. Your lips close at the end.','Blend and read'),
        pictures('Sound it out. What does it show?','mat',['Map','Mat','A cap'],1,
          'A mat can be a small covering on the floor.',['pmap','pmat','agreen-cap']),
        label('I need directions. Which word belongs here?','pmap',['tap','mat','map'],2,
          'Look at the last letter of map.'),
        spell('Tap once for each sound. Build the word you hear.','map','pmap',['tmp','pat','pmt'],
          'Start with the hum in map. End with your lips together.','Map'),
        doSteps('Change one sound','Change one sound to make something you can sit on.',[
          step('Which sound changes?',['First','Last','Middle'],1),
          step('What is the new word?',['mat','map','pat'],0)
        ],'Keep the first two sounds. Swap the last p for t.',{passage:'map'}),
        {...read('Read this word. Which action fits?','pat',['Sit down','Touch gently with your hand','Stand up'],1,
          'Pat starts with p. Give your knee a gentle pat.','Blend and read'),spokenPrompt:'Which action fits now?'}
      ],'Draw a map and a mat. Write one label without copying. Ask a partner to swap the last letter and listen for the new word.'),

    unit(6,11,'Sit, Sip, Tap','Change one sound to make a new word and act it out.',
      'sounds action sit sip sat tin pin in','SI','I can …',[
        ['sit','asit','A friend resting on a seat.','tin','sip'],
        ['tin','ptin','A small metal container.','tap','pin']
      ],[
        page('A snake sound','Hiss like a snake for s. Take mat. Change its first sound to the hiss. Now read sat.','asit'),
        page('A new middle','Listen to the short sound at the start of in. The letter i makes that sound here. Change sat to sit.',11),
        page('A new end','Say sit. Bring your lips together for p at the end instead. Sip! Take a little drink.','awater-glass'),
        page('Find the tin','Hold the last sound of in. Feel it in your nose. That sound goes with n. Put the first sound of tap before in. Tin!','ptin')
      ],[
        read('Read the big letter. Which little letter is its partner?','S',['i','s','t'],1,'S and s are the same letter.','Letter shape'),
        ask('Hear the first sound','Which word starts with this sound too?',['mat','tap','sat'],2,
          'Sit and sat both start with a hiss.',{listen:'Sit',silentOptions:true}),
        read('Change the middle to i. What do you get?','sat',['sit','sip','mat'],0,
          'Keep s and t. The middle sound changes.','Change one sound'),
        pictures('Read the word. Show the move.','sit',['Stand','Sit','Wave'],1,
          'Sit down on a chair.',['astand','asit','bwave']),
        ask('Hear the last sound','Say the last word again. What is its last letter?',['n','t','p'],0,
          'Hold the last sound of tin. You can feel it in your nose.',{listen:'An empty tin',silentOptions:true}),
        label('Read the labels. Find the one for the metal container.','ptin',['tip','tin','tap'],1,
          'The end of tin sounds like in.'),
        doSteps('Change one sound','Make a word for a tiny drink.',[
          step('Keep the first two letters.',['ti','sa','si'],2),step('Add one ending.',['n','p','t'],1)
        ],'Keep s and i. Add p to make sip.',{passage:'sit'}),
        spell('Listen, say it slowly and build the action.','sit','asit',['stm','aim','pnt'],
          'Start with a hiss. Use a short i. End like mat.','Sit'),
        read('Try this new word. Which ending sounds the same?','pin',['pat','tin','sip'],1,
          'Pin and tin both end in the sounds of in.','Blend and read'),
        doSteps('Read and act','Read both words. Do them in order.',[
          step('First',['Take a little drink','Sit down','Stand up'],1,['awater-glass','asit','astand']),
          step('Next',['Take a little drink','Stand up','Sit down'],0,['awater-glass','astand','asit'])
        ],'Sit down first. Then take a little drink.',{passage:'Sit. Sip.'})
      ],'Put sit, sip and tap on three cards. Pick two, read them and act them out. Mix them again. Watch for reading without a gesture.'),

    unit(7,13,'A Cat in a Cap','Read every sound to tell a pet from a hat.',
      'cat cap hat mat can tap rhyme','CH','The cat can …',[
        ['cat','lcat','An animal that meows.','cap','hat'],
        ['cap','agreen-cap','A hat with a brim at the front.','cat','tap']
      ],[
        page('Try the cat sound','A cat sits on a map. Say cat slowly, then say it smoothly. The first sound comes from c, the middle sound from a, the last from t.',17),
        page('Feel the air','Say hat with your hand near your mouth. Feel the puff of air for h. Keep the same ending as cat.','phat'),
        page('Read to the end','Cap ends in p, and cat ends in t.','agreen-cap'),
        page('Read a whole line','The cat can sit. Read the first word, the. Keep it together. Sound out cat, can and sit.','lcat')
      ],[
        ask('Hear the first sound','Which letter starts the animal word?',['h','c','m'],1,
          'The first sound in cat is the first sound in cap.',{listen:'A cat',silentOptions:true}),
        ask('Hear the first sound','Listen for a puff of air. Which letter starts the last word?',['h','p','t'],0,
          'The puff at the start of hat goes with h.',{listen:'A hat',silentOptions:true}),
        ask('Hear a rhyme','Which word rhymes with both?',['map','sit','mat'],2,
          'Cat, hat and mat all rhyme. They end with the short a sound and then t.',{listen:'Cat. Hat.',silentOptions:true}),
        label('Which label fits the picture?','agreen-cap',['cat','cap','tap'],1,
          'Cap ends in p, and cat ends in t.'),
        pictures('Which picture goes with this word?','cat',['A cat','A cap','A mat'],0,
          'This is a cat.',['lcat','agreen-cap','pmat']),
        read('Change the first letter to m. What word do you get?','cat',['map','hat','mat'],2,
          'Cat and mat end alike. Move from c to m at the start. Now the cat can sit on a mat.','Change one sound'),
        spell('Look at the picture. Build its word with the letters.','hat','phat',['chp','ati','tpm'],
          'Breathe out for h, use the short a and end like cat.'),
        doSteps('Hear and spell','Build both tags. Keep the first two letters.',[
          step('For the pet',['ca + n','ca + t','ca + p'],1),
          step('For the hat',['ca + p','ca + n','ca + t'],0)
        ],'Cap ends in p, and cat ends in t.',{passage:'ca_  ·  ca_'}),
        read('What can the cat do?','The cat can tap.',['Sit','Sip','Tap'],2,
          'Read the last word. It tells the action.'),
        doSteps('Read for meaning','Read the new line. Find who can do the action.',[
          step('Who?',['The cat','Sam','The man'],2),step('What can he do?',['Tap','Sit','Sip'],1)
        ],'The man can sit. Read the word just after the.',{passage:'The man can sit.'})
      ],'Make a cat card. Change just one letter to make something you wear. Read your new label and point to the change. Both cap and hat work.'),

    unit(8,20,'The Pen and the Net','Hear the middle sound, spell a label and fix a mix-up.',
      'pen net pet ten pan set sound write','EN','I need a …',[
        ['pen','bpen','A tool for writing with ink.','pan','pet'],
        ['net','pnet','A mesh on a handle.','ten','tin']
      ],[
        page('Short e','Say egg. Use its first sound in the middle of pen. Say pen slowly. One tap for each sound.','begg'),
        page('From pen to pet','Keep the first two sounds in pen. Change the end to the last sound of cat. Read pet.','bpuppy'),
        page('From ten to net','Say ten. Now switch the first and last sounds. Keep the short e. You get net.','pnet'),
        page('Write for a friend','Say pen. Tap three sounds. Write one letter for each sound. Cover the word, write it again and check.','bpen')
      ],[
        read('Find the tag with the small form of this letter.','E',['e','i','n'],0,'Big E and little e have the same name.','Letter shape'),
        ask('Hear the middle sound','Which letter goes in the middle?',['a','e','i'],1,
          'The middle of pen sounds like the start of egg.',{listen:'pen',silentOptions:true}),
        ask('Hear the last sound','Which letter finishes the word you hear?',['n','p','t'],2,
          'The last sound in net is the first sound in ten.',{listen:'A net',silentOptions:true}),
        label('Find the label for the writing tool.','bpen',['pan','pen','pin'],1,
          'You can write with a pen.'),
        pictures('Read the new label. What will you pick up?','net',['A pen','An empty tin','A net'],2,
          'The net has a long handle.',['bpen','ptin','pnet']),
        {...spell('Build the name of this writing tool.','pen','bpen',['ptm','iae','ntp'],
          'Say pen. Listen for the short e before the final n.'),spokenPrompt:'Look at the picture. Build its word with the letters.'},
        doSteps('Swap two sounds','Fix this label for a fishing tool.',[
          step('Which part stays the same?',['First','Middle','Last'],1),
          step('Choose the new label.',['net','ten','tin'],0)
        ],'Keep the short e. Swap the first and last sounds.',{passage:'ten'}),
        read('Change only the middle sound. Which new label names a cooking pot?','pen',['pet','pin','pan'],2,
          'Change e to a. You can cook in a pan.','Change one sound'),
        read('Which pet is it?','A pet can sit. It can tap. It is a cat.',['A cat','A hen','A man'],0,
          'The last word tells you which pet it is.'),
        doSteps('Read and write','Match the pictures to their words.',[
          step('Label the writing tool.',['pet','pen','pan'],1),
          step('Label the fishing tool.',['net','tin','ten'],0)
        ],'Use pen for writing. Use net for fishing.',{bay:{kind:'pairs',faces:[
          {label:'pen',art:art('bpen')},{label:'net',art:art('pnet')}
        ]}})
      ],'Draw a pen or net. Say the sounds. Hide the word and write your own label. Can someone find the object by reading it?'),

    unit(9,21,'Tickets for Two','Read a destination and a seat. Ask again if a ticket is wrong.',
      'ticket bay park seat gate number please','BY','Two tickets to the …, please.',[
        ['park','bpark','A place with grass and a slide.','pier','bay'],
        ['ticket','bticket','A paper pass.','basket','seat']
      ],[
        page('Two places','A ticket can tell you where to go. BAY means the bay. PARK means the park. Look for the whole word.',19),
        page('How many?','At the counter, say “Can I have a ticket to the bay, please?” The seller needs to know the place and the number of tickets.',21),
        page('Read the number','PARK 2 is one ticket. Go to the park and sit in seat two. A seat number is not a count of tickets.','bticket')
      ],[
        hear('Where does the traveller want to go?','Can I have a ticket to the bay, please?',
          ['The park','The bay','The shop'],1,'Listen for the place after to.',['bpark','aharbour-water','bshop']),
        {...say('What can you say at the ticket desk?','One or two?',
          ['The bay, please.','Water, please.','Two, please.'],2,'The seller asks for a number.'),spokenPrompt:'How could you reply?'},
        read('Which ticket fits this rider?','I want to go to the park. My seat is 3.',['PARK 3','BAY 3','PARK 4'],0,
          'Check the place and the seat. Park, seat three.','Read a ticket'),
        read('Which two tickets share a destination?','Two friends need the same place.',
          ['BAY 1 and PARK 1','BAY 1 and BAY 3','PARK 2 and BAY 2'],1,'BAY is the same on both tickets.','Read a ticket'),
        doSteps('Read a ticket','Show the place and the seat on this ticket.',[
          step('Place',['Park','Shop','Bay'],2,['bpark','bshop','aharbour-water']),
          step('Seat',['Seat 4','Seat 1','Seat 2'],0)
        ],'BAY tells you the place. The number marks the seat.',{passage:'BAY 4'}),
        say('What can Piper say to fix it?','Piper asks for two tickets to the park. Finn gives her one.',
          ['One more, please.','The bay, please.','Yes, that is right.'],0,'The place is right but she needs one more ticket.'),
        say('Which reply gives the missing information?','Finn wants a ticket to the bay. The seller says, “The park?”',
          ['Yes, the park.','Two, please.','The bay, please.'],2,'Repeat the right destination.'),
        say('Which question would help?','I have my ticket, but I cannot find my seat.',
          ['Where is my bag?','Where is my seat?','What is your name?'],1,'Ask where to sit.'),
        doSteps('Listen for a change','Change the ticket. Keep the place and fix the seat.',[
          step('Where?',['PARK','BAY','SHOP'],0),step('Which seat now?',['Seat 1','Seat 2','Seat 4'],2)
        ],'Only the seat number changes.',{listen:'My ticket says park, seat two. The seat is wet. I can use seat four instead.'}),
        doSteps('Take turns','You and a friend each need a ticket to the bay. Place the order.',[
          step('How many?',['One ticket','Two tickets','Three tickets'],1),
          step('Where?',['to the park, please.','to the shop, please.','to the bay, please.'],2)
        ],'Two tickets to the bay, please.',{bay:{kind:'reply'}})
      ],'Set up a ticket counter. Choose your own destination, ask for a ticket and answer the seller’s next question.'),

    unit(10,23,'A Hat in the Water','Retell a rescue. Use a clue to explain why a friend went back.',
      'wind hat net towel story first then why','HW','First … Then … At last …',[
        ['hat','ared-hat','A red covering for your head.','map','cat'],
        ['wind','bwind','Leaves blowing sideways.','wave','rain']
      ],[
        page('Before we listen','A picture can show a wet scarf. The voice might tell you who dropped it or where they were going. Listen for details you cannot see.',23),
        page('What went wrong?','The wind took my hat, but my scarf stayed on.','ablue-scarf'),
        page('How can we help?','A net can reach into water. A towel can dry something wet. Listen for who uses each one.','pnet')
      ],(()=>{
        const story='On Monday morning, Finn put on his red hat and walked to the boat with Piper. The wind blew his hat into the water. Piper caught it with her net. Finn went back to the boat to get a towel. Together they dried the hat and set off again.';
        return [
          hear('Whose hat was lost?',story,["Piper's","Finn's","Sam's"],1,'Finn wore the hat before it blew away. Piper caught it afterwards.'),
          hear('What pushed the hat into the water?',story,['The wind','The boat','A fish'],0,
            'The wind blew the hat away.',['bwind','lboat','afish']),
          hear('Where was the hat when Piper caught it?',story,['On the boat','On a hook','In the water'],2,'Piper caught the wet hat in her net.'),
          order('Put the three hat pictures in story order.',story,[
            ['Hat on','shat-on'],['Hat flies','shat-blows'],['Hat caught','shat-caught']
          ],[1,2,0],'Finn wore the hat before it blew away. Piper caught it afterwards.'),
          doSteps('Listen for detail','Give each helper the tool they used.',[
            step('What did Piper catch the hat with?',['A towel','A net','A rope'],1,['btowel','pnet','arope']),
            step('What did Finn go back for?',['A towel','A rope','A net'],0,['btowel','arope','pnet'])
          ],'The net catches the hat. The towel dries it afterwards.',{listen:story}),
          hear('Why did Finn go back to the boat?',story,['To catch a fish','To draw a map','To get a towel'],2,
            'Listen for the reason just after went back to the boat.'),
          hear('What did the friends do together at the end?',story,['Built a boat','Dried the hat','They walked home.'],1,
            'Together they dried the wet hat.'),
          hear('What might help them next, just as in the hat story?',
            'On Tuesday Piper drops a glove into the water. Finn lifts it out with a stick. The glove is wet.',
            ['A dry towel','A net','More water'],0,'The glove is out. It still needs drying.',['btowel','pnet','awater-glass']),
          hear('Which clue changes her guess?','Piper hears little bells. She thinks it is a bike. Then a goat walks past with a bell on its neck.',
            ['The colour of the bike','The bell on the goat','A bird'],1,'The goat wears a bell. It can make the sound.'),
          order('Put the shell pictures in story order.','A shell rolls off a wall. Piper catches it in a hat. She gives it to Finn.',[
            ['Roll','sshell-rolls'],['Catch','sshell-caught'],['Give','sshell-given']
          ],[1,0,2],'The shell rolls first. Piper catches it before she gives it to Finn.')
        ];
      })(),'Retell the adventure to someone who has not heard it. Tell them why Finn went back. Ask them to tell the story in a different order for you to fix.'),

    unit(11,24,'A Picnic Guest','Find the clues to a puppy’s needs. Say what you like and ask for help.',
      'puppy picnic water bowl thirsty like dislike because','PL','I like … I do not like …',[
        ['puppy','bpuppy','A very young dog.','kitten','rabbit'],
        ['bowl','bbowl','A deep round dish.','boat','ball']
      ],[
        page('Read together','A puppy is a young dog.','bpuppy'),
        page('What does it need?','See the empty bowl. Is the puppy hungry or thirsty? Wait for what it does next.','spuppy-arrives'),
        page('Say what you like','“I like apples. I do not like pears.” You can choose for yourself. What do you like?',8)
      ],(()=>{
        const story='Finn and Piper took a basket to the harbour for a picnic. They put their blanket under a tree. Before they could eat, a small puppy ran up, carrying an empty bowl. Piper poured some water into the bowl. Finn moved their sandwiches onto the bench. The puppy drank, wagged its tail and ran back home.';
        return [
          hear('Where did the friends put their blanket?',story,['By the door','On the bench','Under a tree'],2,
            'Listen for where they spread the blanket.'),
          hear('Which happened before the friends could eat?',story,['A puppy ran up.','They washed the bowl.','A bird flew in.'],0,
            'The story introduces the puppy before lunch begins.'),
          hear('What did the puppy bring?',story,['A blanket','An empty bowl','A sandwich'],1,
            'The puppy ran up carrying an empty bowl.',['bblanket','bbowl','asandwich']),
          doSteps('Find the evidence','Which clues show that the puppy was thirsty?',[
            step('What did Piper give it?',['Bread','Milk','Water'],2,['bbread','pmilk','awater-glass']),
            step('What did the puppy do with it?',['Drank it','Ran past it','Washed in it'],0)
          ],'The empty bowl and the puppy drinking show what it needed.',{listen:story}),
          hear('Where did Finn move the sandwiches?',story,['Into the bowl','Onto the bench','Into a bag'],1,
            'Piper poured the water. Finn put the food on the bench.'),
          order('Put the three puppy pictures in story order.',story,[
            ['Arrive','spuppy-arrives'],['Drink','spuppy-drinks'],['Go home','spuppy-home']
          ],[2,0,1],'First the puppy came with a bowl. It drank before running home.'),
          hear('What is missing?','We packed a cup and a spoon. The list says cup, spoon and sandwich.',
            ['A spoon','A cup','A sandwich'],2,'The sandwich is still on the list.',['pspoon','pcup','asandwich']),
          {...say('Your friend asks for a drink. What can you say as you hand it over?','Can I have some water?',
            ['Water, please.','Here you are.','My name is Sam.'],1,'Say “Here you are” as you give the water.'),spokenPrompt:'How could you reply?'},
          ask('Choose a reply','You enjoy pears but not apples. Which words fit?',
            ['I like pears.','I like apples.','I do not like pears.'],0,'Say what you like. Now say what you do not like.'),
          doSteps('Take turns','You want a drink. There is no milk. Ask for something else.',[
            step('“What would you like instead?”',['Water, please.','Milk, please.','An apple, please.'],0),
            step('“Here you are.”',['No milk.','Thank you.','Milk, please.'],1)
          ],'Ask for water, then thank your friend.')
        ];
      })(),'Plan a toy picnic. Name one food you like and one you do not like. Explain what a thirsty guest needs. Note which words you chose yourself.'),

    unit(12,10,'A Note in the Picnic Bag','Read a new message, pack the right things and write back.',
      'read note message write pack picnic reply','GP','To … From …',[
        ['cup','pcup','A drinking container with a handle.','cap','cat'],
        ['bag','pbag','A bag you can wear on your back.','bat','big']
      ],[
        page('A note for you','“To Sam. Get the map. From Pip.” To tells you who should read it. From tells you who wrote it.',20),
        page('New sounds','Say bag. Listen for b at the start and g at the end. Use that last sound to start the word get.','pbag'),
        page('Pack one thing','Say cup. Hear the short sound at the start of up in the middle of cup. Read these two words together, put in.','pcup'),
        page('Write back','A short reply can be “Done! Finn.” You can also draw where you put the cup and show your friend.',10)
      ],[
        read('Who should read this note?','To Pip. Get the hat. From Sam.',['Sam','Pip','Pat'],1,
          'To gives the reader.'),
        read('Who wrote this new note?','To Pat. Get a cup. From Pip.',['Pip','Pat','Sam'],0,
          'From gives the writer.'),
        read('Which two things do we need?','Get a mat. Get a cap.',['map + cap','mat + cat','mat + cap'],2,
          'Read to the end of each word. Mat ends in t. Cap ends in p.'),
        doSteps('Read and act','Read the note. Pick the thing, then the place.',[
          step('Pick it up.',['A bag','A map','A cap'],1,['pbag','pmap','agreen-cap']),
          step('Put it here.',['A tin','A cup','A bag'],2,['ptin','pcup','pbag'])
        ],'Get the map first. The bag holds it.',{passage:'Get a map. Put it in the bag.'}),
        read('What does “it” stand for?','Get the cup. Put it in the bag.',['The cup','The bag','The mat'],0,
          'It stands for the cup you just got.'),
        read('Which note tells Sam what to do?','Sam has a pen and a cup. He needs the pen for art class. Only the pen goes in his bag.',
          ['Put the bag in the tin.','Put the pen in the cup.','Put the pen in the bag.'],2,'Read both the thing and its place.'),
        spell('Say the name. Write a tag with the tiles.','cup','pcup',['pcn','uai','ptm'],
          'Start like cat. Use the short sound in up. End like map.','Cup'),
        doSteps('Read and write','Write a note to Sam. Ask Sam to get a hat.',[
          step('Who will read it?',['To Pip.','To Sam.','From Sam.'],1),
          step('What should Sam do?',['Get a hat.','Get a cat.','Get a mat.'],0)
        ],'To Sam. Get a hat. Read your note aloud.'),
        read('Someone did what the note asked. Which reply fits?','To Pat. Get a pen. From Sam.',
          ['Done! Sam.','Done! Pat.','Get a pen.'],1,'Pat got the pen. Pat signs the reply.'),
        doSteps('Find the evidence','Read a fresh note. Who will act? Which item goes inside what?',[
          step('Who acts?',['Pip','Sam','Pat'],2),
          step('What goes inside?',['The cap','The pen','The tin'],1,['agreen-cap','bpen','ptin']),
          step('Where?',['In the cap','In the bag','In the tin'],2,['agreen-cap','pbag','ptin'])
        ],'Pat reads the note. The pen goes in the tin.',{passage:'To Pat. Get a tin. Put a pen in it. From Pip.'})
      ],'Write a new note asking for one thing. A partner can help with untaught words. Trade notes and act them out. Mark which words you wrote without copying.')
  );
})(globalThis);
