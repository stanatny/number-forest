/* Original classroom materials for the four upper-primary English Harbour terms. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnglishRoadmapSenior = factory();
})(globalThis, function () {
  'use strict';

  function listening(label, audio, instruction, options, answer, feedback) {
    return {
      kind: 'listening', title: 'Listen for the speaker’s meaning', audioLabel: label, audio,
      instruction, options, answer, feedback,
      observe: '先听整段，再请孩子指出改变看法的细节或限定条件。可重听；分别记录首次理解和重听后的说明。'
    };
  }

  function reading(label, material, instruction, options, answer, feedback) {
    return {
      kind: 'reading', title: 'Read and find the evidence', materialLabel: label, material,
      instruction, options, answer, feedback,
      observe: '请孩子从文中找出支持选择的细节，并说明另一项为何看似合理。记录是否自行回到原文查证。'
    };
  }

  function language(label, material, instruction, options, answer, feedback) {
    return {
      kind: 'language', title: 'Use of English', materialLabel: label, material,
      instruction, options, answer, feedback,
      observe: '请孩子在答后解释句意，并用目标表达另造一个不同情境的句子。区分看选项能认出与能自己使用。'
    };
  }

  function speaking(title, materialLabel, material, instruction, feedback) {
    return {
      kind: 'speaking', title, materialLabel, material, instruction, feedback,
      observe: '现场听一轮。记录孩子自己提出的理由、如何回应对方的新意见，以及是否需要成人开头。独自练习时只记录个人表达。'
    };
  }

  function writing(title, materialLabel, material, instruction, criteria, example, feedback) {
    return {
      kind: 'writing', title, materialLabel, material, instruction, response: 'Write your own draft here …',
      wordLimit: [140, 190], review: { criteria, example }, feedback,
      observe: '保留初稿。读者指出一处读不明白或还想知道的地方，由孩子自己选词或调整段落。分别记录首次独立表现和修改后的变化。'
    };
  }

  function reflection(title, instruction, feedback) {
    return {
      kind: 'reflection', title, instruction, feedback,
      observe: '请孩子换材料独立再试，在纸上留下一个修改或新用法，记下仍需要哪种帮助，下次用新材料复核。'
    };
  }

  return [
    {
      id: 'en-5-autumn-bench', grade: 5, term: 1, unit: 1, title: 'The Bench by the Gate',
      summary: 'Follow a playground disagreement and make a case for a shared space.',
      goal: 'I can distinguish a speaker’s position from the evidence used to support it.',
      steps: [
        listening('An interview with the lunch helper',
          'The first time I saw five children sitting there, I thought, good, the new bench is doing its job. Then I heard what they were saying. They were taking turns calling out the names of passing buses. One child standing nearby wanted to sit down, but she thought joining the game was part of the deal. I would hate to lose the bus game. I want children walking past to know they can sit there too, even when everyone else on the bench is playing.',
          'What has the helper realised?',
          ['Children who need a rest dislike noisy games.', 'A free seat can still look as if it belongs to a group.', 'The bus game needs a bigger group of players.'], 1,
          'The child could see space on the bench. What she could not tell was whether she had to join the game to use it.'),
        reading('Two letters pinned to the playground noticeboard',
          'From Jem\nOn Thursday I put a blue square at one end of the bench. Anyone sitting on the square could expect somebody to come over and talk. I spent lunch there myself to see whether it worked. Three children came up, including one who had never spoken to me. By the end of the break I knew something about each of them. That seems a good reason to keep the square.\n\nFrom Kit\nI saw those three conversations too, and I am glad Jem enjoyed them. My worry is about someone who has spent the morning answering questions and wants five quiet minutes. If the only empty seat happens to be blue, taking it sends a message they never meant to send. Perhaps the invitation should travel with the person who wants company. A card you can turn over would do it. I would happily make the first one.',
          'Which part of Jem’s idea does Kit question?',
          ['Whether the three visitors were new to Jem.', 'Whether conversation belongs in a playground.', 'Whether the seat alone should speak for the person using it.'], 2,
          'Kit accepts that the conversations took place. The child seeking quiet illustrates the risk of giving the seat a fixed meaning.'),
        language('A message to the playground council', 'Our aim is to give everyone a chance to take ___ in a conversation if they wish.',
          'Which word completes the helper’s message?', ['part', 'place', 'turn'], 0,
          'Take part in means participate. If two pupils take turns, they do something one after the other. Use both expressions to explain a playground activity.'),
        speaking('Offer a rule both pupils could try', 'Two pupils at lunch',
          'One pupil has just moved here and would like to meet somebody. The other enjoys talking but sometimes comes outside to read in peace.',
          'Take one role each. Find out what the other person wants without guessing. Suggest a way to share the bench and agree what you would watch for during a trial. If you are alone, give each pupil a turn and explain your decision aloud.',
          'Could both pupils use the same bench tomorrow? Say which detail in the other pupil’s reply shaped your suggestion.'),
        { examWriting: 'B2', ...writing('Write an essay for your teacher', 'The class question',
          'Should our school give places in the playground a special purpose? Discuss friendships, the freedom to choose and one further point of your own.',
          'Write 140–190 words. Give a view, develop both notes and add an idea that changes or strengthens your argument.',
          ['State a position on special-purpose places.', 'Develop friendship, choice and a distinct third idea with examples.', 'Connect the reasons so that the conclusion follows.'],
          'A playground can be hard to enter even when its gate is wide open. A sign saying that games start by the tree would help a new pupil find people who want to play. Walking up to join a game is easier when you know you are expected.\n\nYet a label can also take away a choice. If the only bench in the shade is called the friendship bench, sitting down for a quiet rest becomes an invitation to talk. A sign that children can move or turn over would give them more control.\n\nI would also think about who changes the rules. A space for skipping in autumn might become the perfect place to practise a play in spring. Pupils who use the playground every day could meet once a month to suggest changes. I would give a few places a purpose, as long as the pupils can change it.',
          'Ask your reader where a real pupil appears in your argument. Strengthen a reason with one specific moment.') },
        reflection('Test your reasoning somewhere new', 'Imagine the same rule in a crowded library. Explain one reason from your essay that still works and one you would change. Write your clearer reason beside the original.',
          'Read the two versions aloud. Which detail could only belong to the library?')
      ]
    },
    {
      id: 'en-5-autumn-soundwalk', grade: 5, term: 1, unit: 2, title: 'A Walk with Your Ears',
      summary: 'Review an audio walk after comparing what the producer and a visitor heard.',
      goal: 'I can explain how a creative choice affects different listeners.',
      steps: [
        listening('The producer remembers an early recording',
          'In the first version I spoke all the way from the bakery to the bridge. I was rather proud of squeezing so much in. When my cousin tried it, she stopped at the crossing and took off her headphones. I thought she had lost her way. Actually, she had caught the sound of a bicycle bell and wanted to hear what came next. On the next recording I left a gap there. I kept the directions, though. Silence is less interesting when you are busy wondering whether you have missed a turn.',
          'Why did the producer change the recording?',
          ['To give walkers time to notice sounds around them.', 'To add directions at a crossing where her cousin got lost.', 'To record the same bicycle bell on every walk.'], 0,
          'Her cousin wanted to hear the street itself. The producer kept the route instructions and made room between them.'),
        reading('From a visitor’s notebook',
          'At the start of the bridge track, a voice asked us to listen for the sound that travelled furthest. I expected the traffic to win. Then, between two buses, I heard a tennis ball striking a wall on the far bank. For a second the river felt narrower. My younger brother heard an argument between two ducks instead. We had followed exactly the same instruction and come back with different discoveries.\n\nThe next track asked us to identify a noise recorded here thirty years ago. It was a perfectly ordinary rattle. The guide gave us half a minute to guess, then moved on without saying what it was. At home we searched the leaflet, still curious. The mystery stayed with us, which may have been the intention. All the same, I would have enjoyed choosing whether to look up the answer. I have no wish to spend the next thirty years guessing.',
          'What would the writer most like the guide to change?',
          ['Make everybody listen for exactly the same sound.', 'Let interested visitors discover the source of the old recording.', 'Remove the long silence when visitors cross the bridge.'], 1,
          'The writer values the different bridge discoveries. It is the unanswered question about the old rattle that remains frustrating.'),
        language('A sentence in a review', 'By the time the guide spoke again, I ___ three sounds I usually miss.',
          'Choose the form that places the discovery before the voice returned.', ['will have noticed', 'am noticing', 'had noticed'], 2,
          'Had noticed looks back from a later moment in the past. Describe a discovery you had already made when a friend joined you.'),
        speaking('Compare two ways of listening', 'Two scenes described for you',
          'Scene A. Three children wearing headphones face different directions beside a busy bridge. Scene B. In a quiet classroom, a group crowds around one speaker. One child draws what she hears.',
          'Describe one similarity and one difference. What might each group notice more easily? Ask a partner which activity they would offer on a rainy day, then respond to their reason. Alone, make a case for each group before choosing.',
          'Point to a detail from each scene and say what it suggests. Could another listener reasonably hear something different?'),
        { examWriting: 'B2', ...writing('Review the sound walk', 'Invitation from the school magazine',
          'Sound walks wanted! Our school magazine wants reviews of a walk where you stop to listen to the sounds around you. Choose a walk you know or invent one. Bring one moment to life, judge a choice the organiser made and tell readers who would enjoy the walk.',
          'Write a 140–190 word review. Give your readers a sense of the experience and enough information to decide whether to go.',
          ['Bring one moment on the walk to life.', 'Explain the effect of a specific design choice.', 'Give an audience-specific recommendation.'],
          'I thought a sound walk would be like listening to a lesson while trying not to walk into a tree. At the bridge I changed my mind. Just as the guide stopped speaking, a little tapping sound came across the water. I had been perfectly sure there was nothing over there but traffic.\n\nThe best thing about this guide is that it sometimes trusts your ears. My friend heard ducks at the very place where I heard the tapping. We spent longer comparing our discoveries than listening to the recording. The mystery rattle near the end was less successful for me. I would have liked a page to turn to if I wanted the answer.\n\nTake a friend who likes asking questions, especially someone who thinks they know this street already. If listening for long stretches is difficult for you, try the bridge track first. It works as a small adventure on its own.',
          'Let a reader underline the moment they could picture and circle your recommendation. Clarify whichever is harder to find.') },
        reflection('Give a second opinion', 'Review one sound in your own home in two sentences. Replace a general adjective in your first attempt with a detail a listener could recognise.',
          'Could somebody find the sound you meant without looking at its source?'),
        {
          writingPractice: true, kind: 'writing', examWriting: 'B2',
          title: "An article for the next sound walk",
          instruction: "Write a 140 to 190 word article for the school magazine. Take the reader to one stop, use a detail from the trial and suggest a change.",
          materialLabel: "Notes from a test walk",
          material: "At the metal footbridge, 9 of 12 listeners heard a hum after the group stood still. Four listeners wrote that they missed the guide’s next instruction because it began while they were still listening. The guide has time for one small change. The magazine wants an article for families who might try the walk.",
          response: "My article for families …",
          wordLimit: [140, 190],
          review: {
            criteria: [
              "Help a family picture or hear one stop on the walk.",
              "Use at least one test result accurately; keep a listener’s report distinct from your own interpretation.",
              "Propose one practical change and explain how it improves the experience for families."
            ],
            example: "Would you cross a bridge to hear almost nothing? On our sound walk, that is exactly where the fun begins. As everyone comes to a stop, the clatter of shoes fades. Put a hand on the rail if you like, and wait. Nine of the twelve listeners in the test group heard a hum. You may notice something quite different, which makes comparing notes afterwards worth the pause.\n\nI would give the guide a bright card to raise before the group moves on. Four listeners said they missed the next instruction because they were still concentrating on the sound. A signal would give families time to finish listening and turn towards the guide. It would also leave the bridge quiet for the very last listener. I would happily bring my little brother: for once, the person who takes the longest to notice something might have the most interesting discovery to share."
          },
          feedback: "Circle the detail from the test and underline the sentence that turns it into advice for families.",
          observe: "B2写作关注读者、信息选用和具体改进。不要求学生赞同示例里的改法。"
        }
      ]
    },
    {
      id: 'en-5-autumn-substitute', grade: 5, term: 1, unit: 3, title: 'When the Owl Forgot Her Line',
      summary: 'Read what an actor left unsaid and tell a story from the stage wings.',
      goal: 'I can support an inference about a character and maintain a point of view.',
      steps: [
        listening('The actor who played the moon',
          'People keep congratulating me on rescuing the owl. It must have looked as though I had planned that long, slow walk across the stage to give her time. The truth is, I could hardly see through my silver hat. I was looking for the bit of tape that marked my place. When I finally spotted it, the owl was talking again. If anybody deserves thanks, it is the child in the front row. I heard him whisper a question, and I think she heard him too.',
          'What does the actor correct about the rescue?', ['The owl had never forgotten her words.', 'A child in the audience had moved the marker.', 'The extra time was an unexpected result of looking for his place.'], 2,
          'His walk helped the owl, but he was searching for tape. He gives some credit to the child whose question she heard.'),
        reading('Backstage, as told by Nell',
          'When the owl went quiet, I was holding a cardboard sun behind the curtain. Its edge was bent where somebody had stepped on it. I could see only the left half of the stage and a thin strip of audience, including a boy with a paper crown sliding down over his nose. Through the gap I saw him open his programme. The cover showed a moon with pockets, each one stuffed with stars. His finger travelled from pocket to pocket. I had spent half the afternoon painting those tiny stars, and it pleased me to think someone had counted them.\n\n“Where do the stars go in the morning?” he whispered. It was the question the owl was supposed to ask the moon. For a moment I thought of calling the line out. But the owl was looking straight at the boy. “Why do you think I stay up all night?” she asked him. He pushed up his crown and had a proper think. The room waited with him. He said that perhaps the moon had holes in her pockets. The owl asked what she ought to do about it. He considered the paper crown for a moment before suggesting that someone lend the moon a hat. “It works for me,” he added. His crown slipped down again. The owl tilted her head to one side, an expression we had spent all week trying to get right in rehearsal. For the first time I understood what the tilt meant.\n\nWhen I finally carried on the sun, its bent corner caught the curtain. Nobody laughed. Their faces were still turned towards the boy. After the show our teacher offered to cut me a new sun. I asked if I could keep this one, bend and all. I wanted to remember what everyone had been looking at when I brought it on.',
          'Why does Nell want to keep the damaged sun?', ['It reminds her how the audience became part of the story.', 'She wants proof that her late entrance was somebody else’s fault.', 'She hopes the teacher will use her design in the next play.'], 0,
          'Nell remembers where the faces turned. The bent sun belongs to a moment when a real question mattered more than a smooth entrance.'),
        language('Nell remembers the performance', 'I could see hardly any of the audience. Rewrite using ONLY.\nI ___ see a thin strip of audience.',
          'Which words preserve the meaning?', ['only had to', 'could only', 'was only allowed to'], 1,
          'Could only describes the limited view. Was only allowed to would add a rule that the story never mentions.'),
        speaking('Interview the witnesses', 'Two views of the same stage',
          'The moon could hear a whisper but could hardly see. Nell could see the crowned boy and the owl, but the curtain hid half the stage.',
          'Take turns as a reporter and a witness. Ask what your witness knows from seeing, what they heard and what they can only guess. Swap witnesses. Alone, give two short accounts and name one detail neither witness could confirm.',
          'Try saying “I thought … because …” where you are making an inference. Did your partner hear the difference between that and an observation?'),
        writing('Write a backstage story', 'A call for stories',
          'Begin with these words: “From where I stood, the mistake looked like part of the show.” Something goes wrong at a performance. Tell what the narrator can observe and show how their understanding changes.',
          'Write 140–190 words for the school story collection. You may invent a completely different performance. Give your narrator a clear place to stand.',
          ['Open with the given sentence and develop an incident.', 'Keep observations consistent with the narrator’s position.', 'Show how the narrator comes to understand the event differently.'],
          'From where I stood, the mistake looked like part of the show. Three dancers slid left and a fourth slid right, straight into the folds of the blue curtain. I was behind that curtain holding a bucket of paper snow. I could hear laughter.\n\nThe fourth dancer stayed beside me. “My strap,” she breathed. There was a loose shoe in her hand. Out on the stage the other three were travelling back towards us, slowly this time. One of them held out an arm. I thought she was telling us to hurry.\n\nThen I saw what her fingers were doing. She was counting the beats for us. The girl beside me tied her shoe, waited for four fingers and slid out on the fifth beat. I dropped my snow. Afterwards my brother said the last dance was his favourite because everybody looked after everybody else. From the front row, it turned out, he had seen that too.',
          'Ask a reader what the narrator believed at first and what changed their mind. Add one visible or audible clue if they have to guess.'),
        reflection('Change the witness', 'Tell the same incident from a seat at the back. Which detail in your draft disappears? Replace it with one that witness could actually notice.',
          'Compare the two accounts. Different witnesses may disagree while each describes the event honestly.')
      ]
    },
    {
      id: 'en-5-autumn-seed', grade: 5, term: 1, unit: 4, title: 'A Library of Seeds',
      summary: 'Compare a gardener’s records with a visitor’s claim and advise a new member.',
      goal: 'I can explain a limitation in evidence and still give practical advice.',
      steps: [
        listening('A volunteer recalls the first seed exchange',
          'Our poster promised that every borrower could return fresh seeds in September. It sounded fair to me until a girl arrived with an empty envelope and a notebook full of drawings. Her sunflowers had come up. Then the garden gate broke and some goats helped themselves to the lot. She could tell us exactly which corner had the strongest wind. After that conversation I crossed one word off the poster. We now ask people to bring back seeds or news. The notebook taught us something an envelope of seeds could never have told us.',
          'What convinced the volunteer to change the promise?', ['The library already had too many sunflower seeds.', 'An unsuccessful harvest produced information worth sharing.', 'Borrowers wanted to exchange their seeds earlier in the year.'], 1,
          'The notebook contained observations about the growing site even though the plants were gone. That changed what counted as a return.'),
        reading('A visitor’s post and the gardener’s log',
          'Visitor post\nIf your bean plants are slow, paint the labels blue. At the seed library, every row with a blue label had taller plants than the rows with yellow ones. I measured them myself with my school ruler. The difference was big enough to see from the path.\n\nGarden log\nThe blue labels arrived on the day the first beans went into the ground. A week later, when the soil had warmed up, we planted the rest. By then we had run out of blue plastic, so those rows got yellow labels. Both batches came from the same paper bag and we watered each row with the same can. We have saved a few seeds. Next spring we can plant them on a single morning and mix the labels up. The visitor has kindly offered to lend us that ruler again.',
          'Which statement could both writers already support?', ['Blue labels caused faster growth.', 'All the beans had the same amount of growing time.', 'The plants in the blue-labelled rows were taller when measured.'], 2,
          'Both can accept the measurement. Different planting dates give a second possible explanation for the difference.'),
        language('A cautious change to the visitor’s post', 'The blue labels may have helped. ___, those seeds were planted a week earlier.',
          'Which connector introduces an alternative explanation?', ['However', 'For instance', 'As a result'], 0,
          'However signals that the planting dates complicate the claim. Add another possible explanation with the same connector.'),
        speaking('Agree on one small investigation', 'Your garden team',
          'You have twelve beans, two label colours and a bright shelf with a shady end. One partner wants a fair comparison of colours. The other wants to know whether light matters.',
          'Discuss both questions. Agree which one to test first, what to keep the same and what to measure. Each partner should challenge one detail politely. Working alone, voice both proposals and say why you selected one.',
          'Ask another group to follow your plan. Could they tell which difference you meant to investigate?'),
        { examWriting: 'B2', ...writing('Email a first-time borrower', 'An email from Dani',
          'Hi! I borrowed beans last Saturday. Dad says I need blue labels because that row grew taller. I read that they planted it a week earlier than the yellow row. Does the label colour really matter? The library asks for “seeds or news”. What could I give back if nothing grows? I’ve never kept a garden notebook. What should I put in it?\nThanks,\nDani',
          'Reply in 140–190 words. Address all three questions. Keep your advice friendly and distinguish what the records show from what you would like to test.',
          ['Answer each question in Dani’s message.', 'Explain why the label comparison is uncertain.', 'Give a concrete suggestion a beginner can follow.'],
          'Hi Dani,\n\nI would use whatever labels you have. The beans beside the blue labels really were taller, so your dad has a good reason to be curious. The trouble is that those beans went into the ground a week before the others. Next spring the gardeners are going to try both colours on the same day.\n\nYou can borrow seeds even if you have no idea how things will turn out. The library asks for seeds or news. If your plants never appear, a note about what you tried is still a useful thing to take back.\n\nFor your notebook, draw the pot and put the date beside it. When something changes, add a drawing or measure the plant from the soil to its tip. Leave some room for questions. If you spot something odd, other borrowers may be able to help you work it out. Let me know when the first leaf opens!\n\nJo',
          'Read the email as a nervous first-time borrower. Which sentence tells you exactly what you can do next?') },
        reflection('Carry a careful claim into next term', 'A friend says a football shirt brings good luck because the team won twice in it. Give a cautious reply, then ask one question that could help you check. Save the expression you used.',
          'Which words let you take your friend’s observation seriously while leaving room for another explanation?')
      ]
    },
    {
      id: 'en-5-spring-panel', grade: 5, term: 2, unit: 1, title: 'The Missing Comic Panel',
      summary: 'Read the gaps between comic panels and explain a storytelling trick to young artists.',
      goal: 'I can distinguish a deliberate gap in a story from missing information.',
      steps: [
        listening('The illustrator’s voice note',
          'My little brother frowned at the page where a dog is outside a shop in one picture and inside it in the next. I reached for a pencil to draw it walking through the door. Before I could start, he said, “I bet it followed the smell of bread.” I had thought he was confused. In fact, he was busy inventing something. I left that gap alone. There is another jump on page three that I will change, though. Even I cannot explain how the dog got across a river without getting its feet wet.',
          'How does the illustrator decide whether to keep a gap?', ['She counts how many pictures she has drawn already.', 'She closes any gap that makes a reader pause.', 'She considers whether a reader can imagine a sensible connection.'], 2,
          'Her brother can supply a reason for entering the shop. Neither reader can account for the dry crossing.'),
        reading('A page from Paper Boats, described in words',
          'First panel. A child folds a ticket into a paper boat at an almost empty station. An older woman, a stranger, has her back to the platform clock. Both wear damp coats.\n\nSecond panel. A close-up of the boat on a wooden seat. A hand has drawn a tiny round window on one side. You cannot tell whose hand it is.\n\nLast panel. The platform is crowded now. The child carries a suitcase towards an open train door. The older woman is still beside the seat, turning a pencil between her fingers. The little boat is poking out of her coat pocket.\n\nA reader wrote, “Why did the artist leave out the conversation?” Underneath, the artist pencilled a reply: “When you turned back to the middle picture, what did you go looking for?” There is still no speech on the page. The station seems a less lonely place on a second reading.\n\nOn the back of the page is a pencil study of the same platform. In this version the clock fills the space above the bench. The woman and child appear at opposite ends, much further apart. Someone has rubbed out the clock hands so often that the paper is thin enough to let light through. The artist has added a note: “Kept trying to show how much time had passed. Finally cut the clock and put a window in the boat. I think the window gives you a better question.” You turn the page over once more. Before, you had wondered whose train would arrive first. Now you look closely at the sleeves.',
          'Which interpretation has the strongest support from the panels?', ['The two strangers probably shared a small creative moment.', 'The older woman hid the child’s ticket to delay the train.', 'The window proves that the child drew a picture for every traveller.'], 0,
          'The added window, the woman’s pencil and the boat in her pocket fit an exchange. We never learn the exact words or who drew the window.'),
        language('A sentence about the last panel', 'The woman keeps turning a pencil in her fingers. This small detail draws our ___ to the window.',
          'Choose the word that fits the expression.', ['notice', 'attention', 'sight'], 1,
          'A detail draws our attention to something. Find a detail in your own room and use the expression to guide a visitor’s eye.'),
        speaking('Pitch two versions of a comic', 'Two possible middle panels',
          'Version A shows the child and the woman laughing as they draw a window together. Version B shows only two coat sleeves and the point of a pencil beside the paper boat.',
          'Compare what a reader knows and what they must supply. One of you edits for first-time comic readers, the other for a mystery club. Ask each other which version you would publish and agree where to use each. Alone, pitch both versions to an imagined editor.',
          'Did your reasons depend on the audience? Show how one sleeve or facial expression might change the inference.'),
        { examWriting: 'B2', ...writing('Write a how-to article', 'For the Young Artists page',
          'How can leaving something out improve a comic? Explain one example, give readers a small drawing experiment and tell them one sign that they have left out too much.',
          'Write 140–190 words for young artists. Give the article a title and address someone about to draw a comic for the first time.',
          ['Explain how a specific gap involves the reader.', 'Give an experiment a beginner can actually try.', 'Explain how to recognise a confusing gap.'],
          'What happens between the boxes?\n\nDraw a squirrel beside a closed lunch box. In the next picture, draw a sandwich with a very neat bite missing. Somebody reading your comic will probably accuse the squirrel. You have told a story about a disappearing lunch without drawing a single tooth.\n\nNow try changing one little thing. Put a muddy boot print next to the box in the second picture. Give both versions to a friend and ask what happened while they were travelling from one box to the next. Listen carefully if they tell you a story you never expected. Perhaps their idea works too.\n\nA gap becomes a problem when the pictures give the reader nowhere to start. If your friend shrugs, ask what they wanted to know. You might add a crumb on the animal’s nose or show a second character watching. Sometimes one tiny mark does the work of a whole extra picture.',
          'Ask a reader to try the experiment using only your instructions. Add the missing detail if they cannot begin.') },
        reflection('Edit without adding a whole panel', 'Imagine your two pictures show a dry pavement and then an open umbrella. Add one tiny mark that makes a different explanation possible. Describe it to a partner.',
          'Ask what happened between the pictures before explaining your intention.')
      ]
    },
    {
      id: 'en-5-spring-weather', grade: 5, term: 2, unit: 2, title: 'The Puddle on Page One',
      summary: 'Check how a newspaper turns observations into a headline and write to its editor.',
      goal: 'I can separate a sound observation from a claim that extends beyond the evidence.',
      steps: [
        listening('The reporter answers a reader',
          'My first headline said the new path stayed dry in all weather. I had stood there for an hour in the rain, after all. A reader asked which end I had stood at. That seemed a silly question until she sent a picture of her wet shoes by the lower gate. I did go back to measure that puddle. It was gone by then. So I cannot tell you how deep it was, but I can tell you where my first report stopped. That is the detail I have added to the story.',
          'Which correction can the reporter make from personal observation?', ['State how deep the lower puddle was.', 'Give the exact area actually watched during the rain.', 'Promise the lower gate dries within an hour.'], 1,
          'The reporter knows where the original observation took place. The later visit could not establish the earlier depth or drying time.'),
        reading('Two items in the local paper',
          'Monday, page one\nA hundred pairs of feet crossed the new path at Friday’s sports evening without a single complaint about mud. The event organiser watched from the finish line and reported that the paving was a complete success. Families may remember last year’s muddy finish with very little affection.\n\nWednesday, letters page\nI was one of Friday’s runners. At the finish I could hear our families cheering, which certainly made a change from worrying about my shoes. At the start it was rather different. We had to squeeze round a puddle beside the lower gate. Nobody complained to the organiser because she was at the other end with the prizes. I hope we keep the paving. I also hope someone goes to the start before ordering more of it. One damp corner hardly ruins a good evening, but a good evening hardly dries a damp corner either.\nBilal',
          'What is the purpose of Bilal’s last sentence?', ['To argue for cancelling sports evening in wet weather.', 'To claim the paving failed everywhere on the course.', 'To show that enjoying the event and noticing a problem can both be reasonable.'], 2,
          'He praises the finish and hopes the paving stays. He wants the problem at the start to be investigated too.'),
        language('Editing the news desk’s wording', 'We have received no complaints so far. This does not rule ___ a problem at the lower gate.',
          'Which word completes the phrasal verb?', ['out', 'over', 'through'], 0,
          'Rule out means remove a possibility. Make a fresh sentence about what a quiet classroom might or might not tell you.'),
        speaking('Interview before reporting', 'Two people at the same event',
          'A runner started in the last row and crossed the finish line. A helper arrived halfway through the race and stayed by the prizes.',
          'Interview each other. Establish where and when each witness observed the path. Agree on a headline both witnesses can defend. Practising alone, act out both interviews and give the headline aloud.',
          'Read your headline back to both witnesses. Which word would you change if one of them had arrived ten minutes later?'),
        writing('Write a letter to the editor', 'Friday’s headline',
          '“New path solves the mud problem.” Which parts of the report deserve to stand? Which need qualification? Suggest one further check before the paper publishes a follow-up.',
          'Write 140–190 words as a reader. Use evidence from the two items. Aim for a respectful letter that the editor could act on.',
          ['Identify a supported point and an overstatement.', 'Explain the significance of the two observation points.', 'Offer a feasible follow-up in a suitable tone.'],
          'Dear Editor,\n\nYour sports report brought back the best part of Friday evening for me. Families could cheer at the finish without stepping into the mud, and that sounds like a real improvement on last year. I hope you keep the organiser’s account in the paper.\n\nI wonder, though, whether your headline asks it to do too much. Someone standing beside the prizes could describe shoes crossing the line. She could hardly hear a conversation between two runners at the lower gate. Bilal’s letter suggests that people avoided a puddle there and still enjoyed their evening. Both accounts could easily be accurate.\n\nCould the paper send a pair of reporters next time it rains? One could visit each end at the same time and take a photograph. A short report saying where the paving works and where water gathers would help families more than a promise about the whole path.\n\nYours sincerely,\nRae',
          'Circle the detail that supports your correction. Underline the action the editor could take. Does your tone invite a reply?'),
        reflection('Narrow a fresh headline', 'A poster claims “Everybody loves Wednesday lunch” after six pupils volunteer comments. Rewrite the headline and explain which missing information matters most.',
          'Check that the new headline still tells the reader something worth knowing.')
      ]
    },
    {
      id: 'en-5-spring-games', grade: 5, term: 2, unit: 3, title: 'The Two-Minute Game',
      summary: 'Evaluate a board-game trial and weigh the cost of changing a rule.',
      goal: 'I can compare different measures of success and defend a qualified conclusion.',
      steps: [
        listening('A game designer at play club',
          'I expected the quickest group to give our new game the warmest review. They finished before the sand ran through the timer. When I asked for a favourite move, only one of them had anything to say. At another table they had just three cards down after ten minutes, but every player wanted to explain a different risky choice. I still think the rules should be short. I have changed what I mean by a good trial, though. Next time I will ask people what they decided before I ask how long it took.',
          'What will the designer pay more attention to?', ['The decisions made by individual players.', 'The number of cards the fastest group plays.', 'Whether all groups can finish in equal time.'], 0,
          'The contrast between one speaker and a whole table of decision-makers makes the designer reconsider a quick finish as the main sign of success.'),
        reading('Playtest notes from opposite sides of the table',
          'Iris, who wrote the rules\nOn the first round, players could choose between building a tower and borrowing a brick. Borrowing caused so many questions that I took it out of the second round. Nobody asked me for help after that. I could finally walk away to collect my drink. By that measure the second set of rules did its job.\n\nJay, who joined for the second round\nWe built six towers. As soon as a red card turned up, everyone knew exactly what its owner would do. When Iris brought back the borrowing rule, our towers grew more slowly. We had to look at each other’s piles and decide who might need a brick later. I asked Iris to explain the rule twice. I would probably ask again next week. Even so, this is the version I want to play again. The awkward rule was the first one that made me interested in somebody else’s turn.',
          'Where do Iris and Jay place different weight?', ['Whether anyone asked questions during the trial.', 'Whether needing fewer explanations matters more than interesting choices.', 'Whether the second round was played with bricks.'], 1,
          'They agree that borrowing required explanation. Iris values a game that runs without her, while Jay values a reason to watch other turns.'),
        language('A message from another club', 'The game was so straightforward that we played without help.\nIt was ___ game that we played without help.',
          'Which phrase preserves the meaning?', ['so straightforward a very', 'such straightforward', 'such a straightforward'], 2,
          'Such a straightforward game puts such before a noun phrase. Try the pattern with an activity you found surprisingly difficult.'),
        speaking('Negotiate a rule change', 'Choose a trial for the next play club',
          'Keep borrowing and print one worked example. Remove borrowing and introduce a team challenge. Or keep both versions and let each table choose. There is time to explain only one idea to the club today.',
          'Take turns as a new player and a returning player. Compare two options with reasons, ask for your partner’s priority, then settle on tomorrow’s trial. Alone, record both players’ strongest reasons and decide aloud.',
          'Tell another table which disadvantage you accepted and why. Could they carry out the trial from your instructions?'),
        { examWriting: 'B2', ...writing('Write an opinion essay', 'Discussion in English class',
          'Are the easiest games to learn always the best ones for a school club? Discuss welcoming new players, keeping experienced players interested and a third consideration.',
          'Write 140–190 words for your teacher. Develop a position with examples. Paraphrase or draw on a trial result if it helps your reasoning.',
          ['Answer the question and discuss both kinds of player.', 'Develop a third consideration and illustrate the argument.', 'Link the conclusion to the reasons in the essay.'],
          'An easy game can be a generous welcome. A new member who arrives halfway through lunch may only have ten minutes to spare. If the first move takes longer to explain, that pupil may leave without ever feeling like a player.\n\nHowever, a club also needs games that people want to play twice. Building a tower was simple in the trial, but there was little reason to look up during another player’s turn. A slightly harder rule gave everybody a reason to watch the rest of the table.\n\nI would also consider who is available to teach. On a busy day a simple game on the door table could run by itself. When an experienced member is free, they could teach a more difficult game by playing an example round. In my view a good club needs both. Its best game on any particular day depends on the people who actually come through the door.',
          'Ask a reader to name the audience for each example. Replace an example if both show exactly the same point.') },
        reflection('Try the argument with a new activity', 'Would the easiest song be the best song for a new choir? Give one reason from your essay that transfers and one new difficulty the choir faces.',
          'Notice which expression helped you acknowledge another view without losing your own position.'),
        {
          writingPractice: true, kind: 'writing', examWriting: 'B2',
          title: "Does a game need a winner?",
          instruction: "Write a 140 to 190 word essay for your teacher. Discuss both notes and an idea of your own, then justify your conclusion.",
          materialLabel: "Essay notes",
          material: "Your class discussed this question: “Does a school game need a winner to be worth playing?”\nWrite about (1) what keeps players interested, (2) how new players feel and (3) a different idea of your own. Take any position you can support.",
          response: "In my view …",
          wordLimit: [140, 190],
          review: {
            criteria: [
              "Discuss what holds players’ interest and how having a winner can affect newcomers.",
              "Develop a distinct third idea with a reason or example.",
              "Reach a clear, supported answer to the question about school games."
            ],
            example: "A winner can give a game a clear ending, but I do not think every school game needs one. Interest often comes from a question the players want to answer. Can we build a bridge that holds all our pencils? Its first collapse can be more exciting than finding out who has the highest score.\n\nCompetition can still help new players if everyone has another chance soon. A short race with changing partners gives a beginner someone to learn from. A game that sends the slowest player to a bench for ten minutes has the opposite effect.\n\nI would also consider what the players talk about afterwards. If they compare useful ideas, the game has given the class something to share. If they only remember one name at the top of a list, the ending may have hidden the best part. I would choose the rules to suit the group and the aim, and add a winner only when that makes the game better."
          },
          feedback: "Ask a reader to name your third idea and explain how your examples support your conclusion.",
          observe: "分别标记两条指定要点、自提角度与立场。支持有条件的结论，不要求固定模板。"
        }
      ]
    },
    {
      id: 'en-5-spring-fossil', grade: 5, term: 2, unit: 4, title: 'The Object with Two Labels',
      summary: 'Interpret a museum mystery and practise giving a visitor just enough information.',
      goal: 'I can explain two interpretations and say what evidence would help me choose.',
      steps: [
        listening('The museum guide’s pocket diary',
          'A visitor spotted a round mark on the bottom of our old blue dish. I confidently told her it was the maker’s stamp. Then she turned her ticket upside down and drew what she had seen. In her drawing the little circle was slightly crooked. I fetched a torch. The mark was the shadow from a bump in the glass case. I have kept her sketch beside my desk. I am fond of it because she never said I was wrong. She gave us both something we could check.',
          'Why has the guide kept the sketch?', ['It is the only accurate picture of the maker’s stamp.', 'It reminds the guide how a visitor made an explanation testable.', 'It proves that the dish was put in the wrong case.'], 1,
          'The sketch led the guide to change the light and check the explanation. The supposed stamp turned out to be a shadow.'),
        reading('Labels in a small pop-up museum',
          'Object 14. A metal disc, no bigger than a biscuit, with a square hole in the middle and a deep scratch near the edge. Found beside the old mill, in soil that had recently been moved.\n\nLabel from last year. “This is a washer from the mill wheel. It was found beside the mill, where repair work often took place.”\n\nNew label. “One possible use is as a washer. The square opening would have fitted a rod of that shape. A photograph taken at the mill in 1910 shows a mechanic carrying several discs, although we cannot see their centres. A local toymaker has also shown us a spinning top with a similar disc. We have left space below for visitors’ questions.”\n\nA child writes in the space: “If the soil came from somewhere else, why is the mill the first thing we read about?” The curator leaves the question in place and moves the photograph a little lower.',
          'What does the child’s question challenge?', ['The importance given to the place where the disc turned up.', 'The accuracy of the date on the photograph.', 'The idea that square holes can fit square rods.'], 0,
          'Moved soil weakens the link between the disc and the mill. The child asks how strongly that link should guide visitors.'),
        language('Choosing careful language', 'The disc ___ have come from a toy. The mill photograph is too unclear to settle the question.',
          'Which word leaves the toy explanation open without claiming certainty?', ['must', 'cannot', 'might'], 2,
          'Might have come from presents a possibility about the past. Must have come from would express much greater confidence.'),
        speaking('Choose what visitors see first', 'Two display designs',
          'Display A places a large old mill photograph above the disc and a small sketch of a toy below it. Display B places the bare disc at eye level, with the photograph and the toy sketch behind two lifting flaps.',
          'Compare the effect of the two layouts. Invite a partner to choose a design for a class of first-time visitors. Change one detail together after hearing each other’s reason. If alone, explain why a visitor might prefer the other design.',
          'Identify which part of your layout invites a question, and what a visitor must do to see the evidence.'),
        writing('Write a museum-magazine article', 'A request from the editor',
          'Can a museum display an object before anyone is sure what it is? Hook readers with the disc, explain two possible stories for it, and invite readers to suggest a useful test or question.',
          'Write 140–190 words. Use language that shows how confident you are. End with a question or invitation an interested visitor could act on.',
          ['Describe the disc and explain two interpretations.', 'Connect the interpretations to evidence and its limits.', 'End with an invitation that makes sense for visitors.'],
          'A biscuit with a square hole?\n\nLook into the smallest case in our museum and you will see a scratched metal disc. Stand there for a minute and it becomes at least two objects. Beside a mill photograph it looks like a piece of a machine. Next to a drawing of a spinning top it looks almost ready to play with.\n\nThe machine idea has something in its favour. The hole would let a square rod pass through. A mechanic at the old mill was photographed carrying discs, but his hand hides their centres. Finding our disc near the mill sounds promising until you learn that somebody had moved the soil. The toy in the drawing gives us another possibility worth checking.\n\nShould we put the disc away until we know? I would keep it here. Look at the scratch near its edge. If a toy and a machine leave different marks as they turn, what could we compare it with?',
          'Ask your reader to separate what they can see from what you infer. Change one verb if your confidence sounds too strong.'),
        reflection('Look back across the term', 'Bring back one earlier claim about the seed labels, path or board game. Explain it without looking at your original answer. Which needed more help today: remembering the evidence, choosing the language or organising the explanation?',
          'Name one small task to practise with a teacher or family member, and one new topic to try for pleasure.'),
        listening('From the display team’s discussion',
          'Mara said, “The new label takes ages to read. If I were ten, I would head straight for the toy in the next case.” Felix answered, “Then let us shorten it. How about, this disc comes from the old mill?” Mara shook her head. “Short, yes. But I thought we put up the toy photograph because we could not be sure. My little brother liked that bit.” “All right,” said Felix. “We can show both ideas in the pictures and put the evidence on a card that lifts up.” “That might work,” said Mara. “Although somebody will still need to tell visitors that the card opens. We have a lovely flap in the coin room that nobody has ever lifted.” Felix laughed. “Fair enough. I will cut a handle. You can show it to your brother before I make ten of them.”',
          'What do Mara and Felix both accept by the end?',
          ['The mill explanation should appear alone on the main label.', 'A short first look can leave people a way to discover both explanations.', 'A longer label is needed to explain why older visitors ignore pictures.'], 1,
          'Mara objects to losing the uncertainty. Felix proposes pictures and a lifting card, and both agree to test whether the handle makes the choice clear.')
      ]
    },
    {
      id: 'en-6-autumn-footsteps', grade: 6, term: 1, unit: 1, title: 'Footsteps Behind the Curtain',
      summary: 'Examine a sound illusion and write about the value of a convincing performance.',
      goal: 'I can trace a change of mind across a narrative and link it to a specific detail.',
      steps: [
        listening('An apprentice sound-maker',
          'My sister said the footsteps made me imagine a giant climbing the stairs. I nearly told her I had made them with a teaspoon and an empty box. Then I wondered whether that would spoil everything. The next afternoon I played the scene for another group and showed them the box first. This time they laughed when the giant arrived. It was a delighted sort of laugh, though. Afterwards they tried making a giant tiptoe. Perhaps the secret is worth keeping until the end of the first show. What you lose in surprise, you may get back in curiosity on the second visit.',
          'Which plan fits the apprentice’s conclusion?', ['Reveal the trick first so that nobody expects a real giant.', 'Keep the trick secret even after a second visit.', 'Let newcomers experience the illusion and offer to show the trick afterwards.'], 2,
          'She values a first surprise and the experiments that followed the second group’s discovery. Her plan makes room for both.'),
        reading('The narrow door — a story by Lio',
          'When my aunt offered me a job at the puppet theatre, I pictured pulling the strings of the white horse. It could turn its head to look at the moon. I practised the movement in the kitchen until my little brother began turning his head with me. On Saturday my aunt took me through a narrow door at the back of the theatre and handed me a washing-up brush.\n\n“This is the sea,” she said. I waited for her to smile. She put an old packing case in front of me and drew the brush slowly across it. Through the door I heard the sound spread out into the hall, soft at first, then rough. I had heard that sea a dozen times from the red seats. I knew it well enough to be disappointed by a brush.\n\nDuring the first performance I watched the horse through a crack in the door. Its rider was supposed to approach the waves and hesitate. I was thinking so hard about what my hands would have done with the strings that I missed my first stroke. The rider stopped on an empty beach. In the red seats a small voice asked, “What is he afraid of?” My aunt nodded to me and I began to brush. The horse took one step backwards. I knew the movement belonged to the puppeteer. It still felt as though I had made the horse change its mind.\n\nOn Monday the puppeteer offered to swap places for a rehearsal. I would have jumped at the offer two days earlier. Now I asked him to wait while I tried something. I brushed underneath the case instead of across its lid. He moved the horse slowly forward and lowered its head. This time the sea sounded far away. We tried it again. Only after he had made the horse stop by an imaginary pool did I hand him the brush. I still wanted a turn with the strings. I just wanted him to have a turn with the water too.',
          'What has changed for Lio by the final exchange?', ['He values the sound-maker’s influence and wants the puppeteer to experience it.', 'He thinks the puppeteer’s work is less demanding than making the sound.', 'He has decided that holding the brush is the only theatre job worth doing.'], 0,
          'Missing the first stroke lets Lio hear what the scene lacks. Trying the box’s underside shows him a new possibility. He still wants the strings and also wants to share his discovery.'),
        language('Changing the emphasis', 'As soon as Lio began to brush, the horse stepped backwards.\nNo sooner ___ to brush than the horse stepped backwards.',
          'Choose the phrase that keeps the sequence and fits after “No sooner”.', ['Lio began', 'had Lio begun', 'would Lio begin'], 1,
          'No sooner had Lio begun … than … places the brush stroke just before the step. Retell the incident in an ordinary spoken sentence as well.'),
        speaking('Compare the audience and the workshop', 'Two moments in the theatre',
          'A. Three children lean towards a small lit stage. The puppeteer and sound-maker are hidden. B. Children gather around a packing case in daylight. One holds a brush while the others direct a puppet horse.',
          'Compare what the children might be learning in each scene and speculate from a visible detail. Let a partner add a detail you missed. Decide when a theatre should introduce the workshop. Alone, give both interpretations and question one of your assumptions.',
          'State what you could see in the descriptions, then what you inferred. Does your decision take account of both experiences?'),
        writing('Write an essay about revealing a trick', 'Theatre club debate',
          'Should theatres show young audiences how an illusion is made? Discuss the pleasure of surprise, opportunities to learn and a different idea of your own.',
          'Write a 140–190 word essay. Use a concrete example and consider a view that differs from your own.',
          ['Respond to the debate and develop both given notes.', 'Add and explain an independent third idea.', 'Use evidence or examples and connect the conclusion to them.'],
          'A giant can climb a staircase in a theatre small enough to fit inside a classroom. Discovering that his footsteps came from a teaspoon might seem like a sad end to the magic. For a first performance I would let the giant keep his secret. The surprise gives the audience something worth remembering.\n\nAfterwards, hearing the sound a second time could be the beginning of a different pleasure. Children who watch the performer might go home to experiment with a box of their own. They might also notice the skill involved in making a giant walk slowly enough to sound enormous.\n\nI would give people a choice about the workshop. Some families come to lose themselves in a story and may want to leave with its mystery intact. A sign by the exit inviting curious visitors backstage would suit both groups. The most generous theatre, in my view, offers a glimpse behind the curtain and lets the audience decide when to take it.',
          'Ask your reader whether the third idea adds anything to surprise and learning. Revise it if it simply repeats an earlier point.'),
        reflection('Find your next practice target', 'Retell Lio’s change of mind without rereading, then check the ending. Mark what would most improve your next attempt: finding evidence, understanding the wording, or organising your explanation. Give your own example.',
          'Agree on a fresh passage to try later. Record how much help you needed and which method you want to reuse.')
      ]
    },
    {
      id: 'en-6-autumn-subtitles', grade: 6, term: 1, unit: 2, title: 'Words at the Bottom of the Screen',
      summary: 'Work as a caption editor and explain a difficult choice to the film club.',
      goal: 'I can preserve meaning and timing when a message changes form.',
      steps: [
        listening('The person who edited the storm scene',
          'The script just said “thunder”. I put that on the screen right at the start, so viewers would have plenty of time to read it. At our preview, one girl pointed out that the two actors were still laughing in the sunshine when the word appeared. She had spent the next three seconds waiting for the storm instead of wondering why the friends were laughing. I shortened the caption in another scene to make room. Now I can bring this one in at the instant their faces change. It is odd how the right word can tell the wrong story if it arrives early.',
          'Which problem did the preview reveal?', ['The caption altered what the audience expected before the sound occurred.', 'The caption gave too little scientific detail about the weather.', 'The actors changed expression before they heard the thunder.'], 0,
          'The word itself was accurate. Its early arrival gave some viewers information that others had not yet received.'),
        reading('A caption editor and an actor compare notes',
          'Editor\nIn the attic scene the screen goes dark for four seconds. First there are two light knocks. Then something scratches the door at floor level. When the picture comes back, Sana is hiding under a blanket. An early caption read “the cat is outside”. That is what actually happened on the set. But at this point the audience is supposed to share Sana’s uncertainty. I wrote down what people can hear, and left the animal out.\n\nActor\nWhen we filmed the scene, the cat refused to go anywhere near the door. Somebody made the scratching noise with an old hairbrush while the trainer waited with a tin of food. I only found that out afterwards. In one sense even I was wrong about the sound. Still, nobody watching needs to know about the hairbrush unless they are watching the film a second time with the director’s notes turned on. My character believes there might be a visitor, and the dark is full of possibilities. A caption can open that same dark space for a viewer, provided it does not rush in to fill it.',
          'What principle would both writers accept for the first viewing?', ['Report the object that physically made every sound.', 'Describe what is available to the audience at that moment.', 'Give the character’s final explanation before the picture returns.'], 1,
          'Neither “cat” nor “hairbrush” conveys the uncertainty. Both writers want the viewer to encounter the evidence available in the scene.'),
        language('Editing a direction in the script', 'The caption revealed the visitor’s identity by accident.\nThe caption gave ___ the visitor’s identity.',
          'Which particle fits the meaning?', ['up', 'off', 'away'], 2,
          'Give away can mean reveal a secret or clue. Use the same phrasal verb to describe a different accidental discovery.'),
        speaking('Agree on captions for a new scene', 'A short film in three beats',
          'A pupil turns off the light in a shed. A faint metallic tapping starts. The pupil opens the door and finds a wind-blown spoon hanging from a string. Your screen has room for one short sound caption in the dark.',
          'Offer two possible captions. Take turns as editor and viewer and test whether the words reveal information early. Ask your partner when their version should appear. Alone, read both captions over an imaginary screening and explain your edit.',
          'What does the viewer know at the instant of the caption? What can they still discover at the door?'),
        writing('Email a filmmaker', 'From Robin in film club',
          'Our film opens with a girl in a tent who hears an odd noise. It turns out to be a zip moving in the wind. Is “zip rattles” a fair first caption? Where should I put the caption? How could I check the scene works?',
          'Write a 140–190 word reply. Address Robin’s three decisions and explain what you hope a viewer will experience.',
          ['Advise on the caption wording with a reason.', 'Recommend timing related to the viewer’s experience.', 'Describe a practical way to test the edit.'],
          'Hi Robin,\n\nI like the idea of a mystery small enough to fit inside a tent. I would hold back the word “zip” at the start. Imagine being inside with the girl and having only your ears to go on. Something like “a light rattle” would let a viewer wonder about the source along with her. Once the picture shows the zip, everyone can enjoy recognising it.\n\nTry bringing the words in when the rattling actually starts. If they arrive while she is still unfolding her sleeping bag, some viewers will already be waiting for trouble.\n\nFor a test, invite two friends who have never seen the film. Let one watch with sound and the other watch silently with captions. At the same point, ask each what they think the girl knows. Their guesses can differ. What matters is whether they both had a fair chance to make one. Good luck with the first screening!\n\nEllis',
          'Ask a reader to rehearse the edit from your email. Revise a time word if the caption would appear too soon or too late.'),
        reflection('Edit a new sound', 'A character pauses under a tree before an apple falls beside them. Invent an earlier sound and two ways to caption it. Choose the caption that leaves the viewer just as curious as the character.',
          'Tell a partner exactly which word you removed or replaced and why.'),
        {
          writingPractice: true, kind: 'writing', examWriting: 'B2',
          title: "Advise a film editor",
          instruction: "Write a 140 to 190 word email to the editor. Use evidence from both test screenings to recommend a caption and a way to test it.",
          materialLabel: "Notes from two screenings",
          material: "In a short film, a bell sounds off screen just before a child hides a letter. A later scene reveals who rang it. At a test with the caption “[doorbell]”, four viewers expected someone at the front door and missed the playground setting. With “[someone rings the school bell]”, three viewers guessed the surprise early. The editor asks what to put on screen and how to find out whether it works.",
          response: "Dear editor, …",
          wordLimit: [140, 190],
          review: {
            criteria: [
              "Use a detail from each screening accurately and explain the competing problems.",
              "Propose a specific caption and justify how it conveys the sound while preserving the later reveal.",
              "Describe a practical test with new viewers and say what evidence would help the editor decide."
            ],
            example: "Dear editor,\n\nI would try the caption “[a bell rings twice]”, provided that the soundtrack really has two rings. Before we choose the final words, I would check the recording. Four viewers who saw “doorbell” expected a visitor at the front door. Our caption should help people follow the child in the playground without sending them to a different place. At the other screening, three viewers guessed the surprise early. Naming the school bell gives away a clue that listeners themselves have not necessarily solved.\n\nCould we show the new caption to a few people who have never seen the film? Pause after the child hides the letter and ask what they heard or read, where they think the scene is set and what remains a mystery. If they notice the bell and follow the child while still wondering who rang it, the caption is doing its job.\n\nBest wishes,\nTaylor"
          },
          feedback: "Point to the words in your proposed caption. Which detail does each word reveal, and which detail can wait until later?",
          observe: "把建议和证据连起来读；学生可提出其他准确字幕，包括只说明有铃声。"
        }
      ]
    },
    {
      id: 'en-6-autumn-timetable', grade: 6, term: 1, unit: 3, title: 'The Train That Nobody Caught',
      summary: 'Combine diary evidence and a timetable to investigate an apparent contradiction.',
      goal: 'I can reconstruct a sequence of events and explain where uncertainty remains.',
      steps: [
        listening('The station volunteer remembers the field trip',
          'It was the crowd by platform two that made me hurry. I assumed the geography club were waiting for the lake train, which was already pulling away. I waved at the driver, rather uselessly. Then the smallest member of the group turned her notebook towards me. Each page had a column for a time and another for a direction. They had been sent there to record departures. The group I actually needed was still at the ticket office. If I led that trip again, I would ask what people were doing before making a count of who was missing.',
          'What mistake did the volunteer make?', ['Reading the times on the smallest pupil’s notebook incorrectly.', 'Assuming the people together at a platform intended to board.', 'Sending a group to the booking office after its train had left.'], 1,
          'The pupils at platform two were studying departures. Their presence near a train said nothing about their destination.'),
        reading('Extracts from the Saturday station archive',
          'Printed timetable. The 10:05 for Lake End leaves platform two. The 10:12 for Hill Farm leaves platform one. Both stop at Orchard Junction.\n\nTicket-office note, written at 10:08. “A box of display maps fell behind the counter. By the time I had picked them up, the group with the yellow badges were waiting to pay. I sold them six returns to Orchard Junction.”\n\nDiary, written that evening by one of the six. “Somebody was sure our train had gone. We had watched a train leave while the ticket clerk was still picking up her maps. Dad would have looked up the next Lake End service, but our teacher read the list of stops on the other platform. Seven minutes can be quite a generous amount of time. We sat facing backwards and got off by the orchard, exactly where we had meant to go.”\n\nThe town newsletter later described six pupils as having missed their visit to the orchard. The writer had been on platform two. From there it was possible to see the queue at the office and a train on the move. It was much harder to see the board on platform one.',
          'Which conclusion is best supported when all three records are read together?', ['The ticket clerk delayed both trains to help the pupils.', 'The group arrived at Orchard Junction on the 10:05.', 'The pupils could reach their planned stop on a different service.'], 2,
          'The tickets were sold after the 10:05. Both services stopped at Orchard Junction, and the pupil reports getting off there. We cannot tell the exact arrival time.'),
        language('Fix a confusing sentence', 'The train had already left when the six pupils bought their tickets. “Already” refers to the departure in relation to ___.',
          'Choose the event that gives the past perfect its reference point.', ['the purchase of the tickets', 'the later publication of the newsletter', 'the printing of the timetable'], 0,
          'The sentence compares leaving with buying. Retell the events in time order, then tell them from the ticket-counter moment looking back.'),
        speaking('Put the Saturday story on the air', 'Two roles in a radio studio',
          'The presenter has a listener who saw the train leave. The reporter has the two stopping patterns, the office note and the diary, but no record of the train’s arrival time.',
          'Interview each other. Ask a question the records can answer and a follow-up they cannot settle. Swap roles, then agree on a one-sentence correction. Alone, perform both parts and say which answer is an inference.',
          'Could a listener tell the difference between the departure the witness saw and the visit the group actually made?'),
        writing('Write a feature for the local paper', 'The editor’s request',
          '“We reported a missed visit. Readers have now sent us more papers. Tell the story of the mistake, show how the sources fit together, and leave one real question open.”',
          'Write a 140–190 word article for readers who have not seen the first report. Give it an informative title.',
          ['Explain why the original claim seemed plausible.', 'Combine at least two records accurately to correct the account.', 'Name an uncertainty and make the sequence easy to follow.'],
          'One missed train, one successful visit\n\nImagine watching a train to Lake End pull away while six pupils are still in a queue for tickets. You might easily think their Saturday outing had ended at the ticket counter. That was the story we printed last week.\n\nHere is what the view from platform two left out. The ticket clerk sold the group six returns to Orchard Junction after the Lake End train had gone. According to the timetable, the Hill Farm train also stopped there. It left seven minutes after the first train, from the other platform. In a diary written that evening, one of the pupils describes facing backwards on the journey and getting off by the orchard.\n\nWe cannot tell from the papers how much time the group spent at the orchard. We can say that missing the first train did not cost them their visit. Thanks to the readers who lent us the timetable and the diary.',
          'Draw an arrow between each event and its source. If you have given a time that none of the records gives, revise the claim.'),
        reflection('Tell the sequence without the papers', 'On another day a café closes at four but the bookshop upstairs stays open. Invent a misleading report and correct it using two pieces of evidence. Try one sentence using the past perfect.',
          'Say which difficulty took more time: interpreting the records or finding words for the sequence.')
      ]
    },
    {
      id: 'en-6-autumn-interview', grade: 6, term: 1, unit: 4, title: 'Whose Story Is on the Tape?',
      summary: 'Plan an oral-history exhibit that respects different memories and a speaker’s wishes.',
      goal: 'I can negotiate how to represent someone’s account for a new audience.',
      steps: [
        listening('A message from a former school cook',
          'Yes, that is me laughing on the old tape. I had forgotten I called the first bread rolls stones. I am happy for the class to hear it. There is a name just after that, though. The boy who helped me carry the trays was terribly shy. It is his story as much as mine, and he has not heard what I said about him. Could you stop the clip before his name? If you cannot do that, I will happily come in and tell the bit about the bread again. I would rather do that than lose the whole story.',
          'Under what condition would the cook accept the original clip?', ['The shy boy’s part is replayed twice.', 'The pupils remove the laughter at the beginning.', 'The playback ends before the other person is identified.'], 2,
          'The cook offers a new telling only if the original cannot be shortened. Her concern is about naming another person.'),
        reading('A display team’s meeting notes',
          'Paz wants a lively opening for the exhibit. In one interview a former pupil says the whole school cheered when the dining hall reopened. The tape even contains a little cheer, which Paz wants to play as visitors walk in.\n\nDot interviewed a pupil from the same class. He remembers a very quiet lunch: a window would not shut, and the wind kept lifting the napkins. Dot took him a copy of the old menu. He immediately pointed to Thursday’s orange pudding. The menu shows that the hall reopened on Monday. Dot thinks he might be remembering a later lunch. He still has no doubt about the napkins.\n\nThe two pupils had both been seven at the time. One heard the tape in the first interview and told the display team, “I can remember cheering, but I cannot tell you where that particular cheer came from. Does it sound like children to you?” The team now has two sorts of question. One concerns what happened that week. The other concerns what a sound on an interview recording can actually prove.',
          'Which display note would treat the evidence most carefully?', ['The accounts may refer to different lunches, and the recorded cheer needs a source.', 'Thursday’s menu proves that there was no cheering on Monday.', 'A cheer on an interview recording proves it was made on the day of reopening.'], 0,
          'The Thursday pudding suggests a possible date for one memory. Hearing a cheer on an interview tape does not date or identify it.'),
        language('An editor’s summary', 'The former pupil remembers the napkins clearly, ___ he is unsure on which day the window stuck.',
          'Which connector expresses the relationship between the two claims?', ['unless', 'although', 'until'], 1,
          'Although allows a vivid memory and uncertainty about its date to stand together. Use it to describe something you remember clearly but cannot place in time.'),
        speaking('Negotiate the opening of the exhibit', 'Three choices for the first thirty seconds',
          'Play the cheer with a spoken question about its source. Read two memories side by side. Ask a visitor what they remember about their first school lunch before playing a clip.',
          'One partner is in charge of the welcome, the other is checking what speakers have agreed to share. Compare the options. Ask for a compromise and agree how to label your choice. Alone, explain the strongest objection to your own first choice.',
          'Can your partner say both what a visitor will hear and what the exhibit can actually claim?'),
        writing('Review a proposed exhibit', 'The junior history magazine',
          'Review the exhibit as it is currently planned. Describe one moment that might engage a young visitor, evaluate a choice the team faces, and say what would make you recommend it to a class.',
          'Write a 140–190 word review. Make clear that you have read the plan and that the finished exhibit is still to come.',
          ['Make the status of the plan clear and describe a concrete moment.', 'Evaluate a choice with attention to evidence or permission.', 'Give a reasoned recommendation for a class.'],
          'A lunch worth listening to?\n\nI have just read the plan for an exhibit about a school dining hall. Its best moment may be a sheet of paper. Show a visitor the old menu and then let them hear someone recognise Thursday’s orange pudding. Suddenly a menu becomes a way into a real person’s memory.\n\nI am less sure about playing a cheer as everyone walks through the door. It would make a lively welcome, but where did the sound come from? If even the person on the interview tape is unsure, the team could invite visitors to ask that question before playing it.\n\nI would recommend the finished exhibit to our class if we could hear two accounts together and decide what each one adds. I would also want the cook to hear the exact part of her recording being used. A visit about listening should begin by listening to the people who made it possible.',
          'Ask a reader to mark one observed fact and one prediction. Is it clear that the exhibit is still being planned?'),
        reflection('Plan a new interview', 'Choose a harmless classroom memory. Ask someone what they remember and what they would be happy for you to repeat. If practising alone, write the two questions you would ask.',
          'Choose one listening or interaction skill to revisit in a fresh conversation next term.')
      ]
    },
    {
      id: 'en-6-spring-night-reader', grade: 6, term: 2, unit: 1, title: 'A Window on the Night Shift',
      summary: 'Read a slow-burning mystery and make a personal recommendation to a reading group.',
      goal: 'I can trace a recurring detail and explain its effect on different readers.',
      steps: [
        listening('A young reader at the book swap',
          'I was halfway through the night-shift story before I realised I had been reading the clock times like a list of clues. I thought there would be a thief to catch. My friend read the same pages and said she liked meeting all the people who were awake while the town slept. At first I wanted to tell her she had missed the point. Then she asked me who would have noticed the last light if nobody had been making bread that early. I still enjoy looking for clues. These days I pay rather more attention to who is in a position to find them.',
          'What has changed about the reader’s way of reading?', ['He has stopped trying to solve mysteries before the ending.', 'He now notices why particular people can discover particular clues.', 'He expects every unexplained light in a story to reveal a thief.'], 1,
          'He still enjoys clues. His friend’s question draws his attention to the people whose work puts them where a clue can be seen.'),
        reading('The window opposite — an original story',
          'At a quarter past four each morning, when the first tray of bread went into the oven, a square of light appeared in the empty building opposite. Nita had noticed it on Monday, her first morning helping Aunt Sal. On Tuesday she noticed the curtain move. On Wednesday she went to the bakery door for a better look and let a slice of cold air into the kitchen.\n\n“Whoever it is likes an early start,” said Sal. She dusted a line of flour off the clock. Nita knew that tone. Her aunt was willing to listen to an answer, although she had no intention of supplying one.\n\nThe next morning Nita set her alarm ten minutes early. She put her coat over her pyjamas and went straight to the square. From the pavement she could see right through the empty building. The window in its back wall framed a row of smaller windows on the hill. The light was coming from one of those. She had solved the puzzle and felt oddly cross about it. A perfectly good mystery had turned into a trick of two windows lining up.\n\nShe hurried into the bakery. Aunt Sal had her hand on the oven door, waiting. “I didn’t want you to miss the first tray,” she said. Nita looked down at her coat and remembered the alarm she had set. The clock said five past four. She asked her aunt to wait. Ten minutes later, as she watched from the bakery, the square of light appeared. This time she left the door shut.\n\nAfter school she climbed the hill. Behind the small window an old man was winding the handle of a clock almost as tall as his front door. He let her count the turns. “I set to work at a quarter past. If the bakery lights are on when I look down, I know Sal is up and working too,” he said. It occurred to Nita that, from here, her own aunt appeared inside the frame of the empty building. She thought she would keep that part of the puzzle for Sal to discover.',
          'Why does the ending change the significance of the first tray of bread?', ['The tray proves both clocks have always shown precisely the same time.', 'Nita discovers that her aunt deliberately arranged a trick with the old man.', 'The bakery window lets Nita and the man on the hill glimpse each other’s working mornings.'], 2,
          'At first the tray marks Nita’s moment to look. At the end the man explains that he looks down at the bakery in return. The connection is more than the windows lining up.'),
        language('Build a word in context', 'The old man’s ___ on a distant light surprises Nita. Use a noun formed from RELY.',
          'Which form belongs after the possessive and before “on”?', ['reliance', 'reliable', 'reliably'], 0,
          'Reliance is the noun. He relies on the light; the light is a reliable signal. Use two members of the family to describe a different routine.'),
        speaking('Recommend the story to two readers', 'At the book swap',
          'Reader A loves puzzles but gives up if a mystery moves slowly. Reader B likes stories about people’s jobs and usually avoids anything advertised as a mystery.',
          'Make a different thirty-second recommendation to each reader without revealing the ending. Let a partner choose one role and ask a question you have not prepared. Alone, record both recommendations and explain why you chose different details.',
          'Which detail tempted each reader? Could they find out the ending for themselves if they took the book home?'),
        writing('Review a story for your reading group', 'The group’s new review page',
          'Tell readers what kind of experience The Window Opposite offers. Discuss one detail worth noticing, judge the pace or ending without spoiling it, and say who would enjoy the story.',
          'Write a 140–190 word review. Give enough of the situation for a new reader to follow your judgement.',
          ['Introduce the story and evaluate a concrete detail.', 'Discuss pace or ending without revealing the solution.', 'Recommend a suitable reader with a reason.'],
          'Set your alarm for this one\n\nA bakery, an empty building and a light that comes on before sunrise are all this story needs. Nita is helping her aunt bake the first tray of bread when she notices something that seems out of place. I liked the way the smell of a perfectly ordinary morning sat next to the strange light across the square.\n\nThe story moves at the speed of a person watching from a window. You might find the first few mornings slow if you expect a chase. I found myself counting them along with Nita. Even the moment when her aunt wipes flour off the clock turned out to be worth a second look.\n\nChoose this one if you enjoy a puzzle that makes familiar places look different. I would read it with a friend who likes people more than clues. You may both reach the final page with very different favourite moments to talk about.',
          'Let a reader who has not seen the story read your review. Ask what they now expect and remove anything that gives the discovery away.'),
        reflection('Start an independent reading trail', 'Choose any story, comic or short factual piece you want to read next. Name what attracted you and one detail you want to follow. After reading, tell someone whether the detail changed meaning.',
          'Keep a brief reading note in your own words and use it to introduce the piece to another reader.')
      ]
    },
    {
      id: 'en-6-spring-lantern', grade: 6, term: 2, unit: 2, title: 'Messages Across the Courtyard',
      summary: 'Test a classroom signal and explain why success changes with the conditions.',
      goal: 'I can interpret a small trial and design a clearer test of an explanation.',
      steps: [
        listening('A pupil who received the first signal',
          'Everyone congratulated me on reading six flashes correctly. They were a little less impressed when I explained that I had helped write the message. I knew it finished with two short flashes, and that was exactly what I wrote down. To be honest, a pigeon flew past at that point and for a second all I could see was its wing. When we tried a message I had never seen, I asked for the last part again. I actually felt better about that result. At least this time I could tell which part of the signal I needed to see.',
          'Why did asking for a repetition make the pupil feel better?', ['The second message had fewer flashes to remember.', 'The repetition made both trials produce the same result.', 'The unfamiliar message exposed what the pupil had actually observed.'], 2,
          'Knowing the first message made a correct answer ambiguous. The second attempt revealed where the receiver needed more information.'),
        reading('Notebook from the courtyard signal team',
          'Each sender held up a yellow card for a short or a long flash. A receiver copied the sequence from the opposite side of the courtyard. On Monday all eight messages reached the right receivers. We had shown everyone the eight cards before we started, so that they would understand what to do.\n\nOn Tuesday the senders drew fresh cards from a bag. Four of the eight messages arrived correctly. A breeze moved the branches of the tree behind the senders, and the afternoon sun caught the classroom windows. Two receivers said the cards were hard to see. One receiver saw the cards perfectly but kept forgetting the middle of the message before writing it down.\n\nThe first line of our report said, “Sunlight cuts our success rate in half.” We have crossed that out in pencil. The second trial shows that our signal is less dependable in at least one new situation. It leaves us with a choice of questions. We could show unfamiliar messages against two backgrounds, or find out whether a receiver remembers a long sequence better when permitted to make marks as it arrives. Our next page has room for one of those comparisons.',
          'Which change would help the team investigate the effect of background?', ['Use unfamiliar messages of comparable length in both locations.', 'Compare Monday’s familiar messages with Tuesday’s longer unfamiliar ones.', 'Let receivers write notes only when using the clearer background.'], 0,
          'Keeping familiarity and length similar makes background easier to compare. Changing note-taking at the same time would blur the result.'),
        language('Completing a report', 'Having ___ the familiar messages from the new ones, we were able to compare like with like.',
          'Which word fits both the structure and the meaning?', ['separating', 'separated', 'separation'], 1,
          'Having separated shows a completed action before the comparison. Use the pattern to describe how you prepared a fair game or test.'),
        speaking('Discuss two receiver stations', 'Descriptions of two possible sites',
          'Station A faces a plain brick wall across a wide yard. There is a place to rest a notebook. Station B is closer to the sender, with a tree behind the yellow card. The receiver there has to stand.',
          'Compare what might be easier at each station. Explain one conclusion a comparison of these two sites could support and one it could not settle. Ask a partner to improve the test and defend one shared choice. Alone, propose a change and challenge it yourself.',
          'Could a new team repeat your test? Tell them exactly which conditions you kept alike.'),
        writing('Write a practical article for science club', 'Try a new signal',
          'Explain the challenge and one trap in testing it. Give readers a fair trial they can carry out with a partner and tell them what to record even if their message is wrong.',
          'Write 140–190 words. A reader with two paper cards and a pencil should be able to start from your article.',
          ['Explain why a familiar message can make a result misleading.', 'Describe a workable comparison with one deliberate change.', 'Tell readers which observations to record and why.'],
          'Can you see my message?\n\nStand across a room from a friend and hold up a card for a short flash or a long one. Three flashes make a message. It sounds simple until you try reading a message that you did not help to invent. If you already know the ending, a lucky guess can look exactly like excellent eyesight.\n\nTry putting your sender against a plain wall, then against a busy noticeboard. Keep the distance and the length of the messages the same. Have the sender invent fresh combinations before you start and mix up the order of the two backgrounds. The receiver can make a mark for each flash.\n\nKeep both the message sent and the marks written down, even when they disagree. Write a question mark if you missed something. Comparing the marks afterwards may tell you whether one background hides short flashes in particular. Swap jobs and find out whether your friend has the same experience.',
          'Have a partner explain your comparison back to you. Clarify any instruction that would let more than one condition change at once.'),
        reflection('Find a fresh way to check', 'How would you test whether short spoken messages are easier to remember than long ones? Explain which feature of the card experiment you can reuse and which must change.',
          'Compare your new test with the old one. Keep one phrase you used precisely and revise one claim that went beyond the comparison.'),
        listening('Two receivers compare their notes',
          'Pia said, “I missed the last flash again. There is nothing wrong with the background this time, so perhaps I just forget things.” “Hang on,” said Len. “I watched from right behind you. Your pencil was moving before the card went down.” “Of course,” said Pia. “I wanted to record the flash while I could still remember it.” Len tapped the notebook. “What did you write when the card went up?” “A short mark. If it stays up, I change that mark into a long one.” She paused. “Except that, when I am looking down to make the mark, I cannot see how long the card stays up.” Len offered to hold the notebook next time. Pia laughed. “That is kind, but then we would be testing a team of two. Can I try keeping my finger on the page and making the mark without looking down?”',
          'Why does Pia suggest the finger-on-the-page trial?',
          ['She wants to keep observing the card while recording her own answer.', 'She wants Len to record the length while she remembers the order.', 'She thinks the card must stay up until the receiver has finished writing.'], 0,
          'Len’s observation helps Pia locate the point where she loses sight of the flash. Her proposal changes how she writes while leaving the receiving task with one person.')
      ]
    },
    {
      id: 'en-6-spring-publishing', grade: 6, term: 2, unit: 3, title: 'A Page Worth Passing On',
      summary: 'Choose an independent publishing project and edit it with a reader in mind.',
      goal: 'I can adapt a piece after feedback and test the revision with a new reader.',
      steps: [
        listening('The editor of a tiny class magazine',
          'Our first issue looked splendid on the table. What surprised me was where it ended up. A pupil tore out the directions for folding a paper frog and took them to her brother. At first I winced at the gap in the page. Then he came back with three frogs and a question about the last fold. It was the first useful letter our magazine received. For issue two I suggested a spare copy of the instructions by the door. I still want one complete copy for our shelf. The others, I think, ought to have a chance to go somewhere.',
          'What does the editor now value alongside keeping a complete copy?', ['Keeping the identity of all readers secret.', 'Letting readers use a piece and respond to it.', 'Making all contributions fit on detachable pages.'], 1,
          'A brother actually tried the instructions, made frogs and asked a precise question. The spare copy makes that kind of exchange easier.'),
        reading('Two project proposals and a reader’s note',
          'Proposal from Liv\nI want to make a folded booklet about the view from our street in the early morning. Each page will describe a different sound. I could leave the source of each sound under a flap. My first draft says “a tick, then a scrape” on three pages. I know which sound belongs to a shutter because I was standing beside it, but I am beginning to see why a reader might not.\n\nProposal from Mo\nMy cousin wants to learn the string game I play with my grandfather. I drew six pictures of my hands and sent them to her. She ended up with a knot. Looking at the pictures again, I realised I had drawn them from my own side of the table. She was following them as if she were sitting opposite me. I could start again from the learner’s side or ask her to sit beside a demonstrator.\n\nA reader replies\nPlease let me try the next draft before you tell me what you meant. Once you have explained the shutter or shown me the loop, my success will tell you what I remember about your explanation. You still will not know what a new reader could do with the page alone.',
          'What does the reader want the authors to find out?', ['How well the new draft works for somebody without a personal explanation.', 'Which project has the most impressive subject.', 'Whether a practiced learner can recall all six drawings.'], 0,
          'An explanation changes the test. A fresh reader can show which details or instructions the page actually communicates.'),
        language('Changing an adjective into a noun', 'Mo changed the ___ of the drawings so the learner could see the game from the same side. Use a noun based on ORIENT.',
          'Which form fits the meaning and the position?', ['oriented', 'orienting', 'orientation'], 2,
          'Orientation is the direction or position something takes. Tell another learner how orientation matters when following a map or a diagram.'),
        speaking('Hold an editorial meeting', 'Choose the piece you actually want to make',
          'Pitch a real interest: a practical skill, a favourite story, a small investigation or a place you know well. The editor can offer one page, one reader and time for a single revision.',
          'Describe your audience and pitch your idea. The editor asks what the reader should be able to do, feel or understand. Swap roles. Agree one thing a fresh reader can try. Alone, explain your project aloud, then write yourself the hardest editorial question.',
          'Finish the sentence “We will know this page is working when a reader …” using something you could actually observe.'),
        writing('Make a page for a real reader', 'Choose your publication',
          'Write either a how-to article for a beginner or a review for someone deciding whether to try a book, game or activity. Choose your topic. Give your piece to a willing reader when you have finished.',
          'Write 140–190 words. Name the intended audience in a heading or opening. A how-to needs usable steps and a way to check the result. A review needs an example, a judgement and a reasoned recommendation.',
          ['Use an identifiable how-to or review for a specific audience.', 'Develop the chosen topic with concrete details.', 'Give usable steps and a check, or a judgement and recommendation.'],
          'A sketchbook for people who think they cannot draw\n\nTake one scrap of paper, fold it in half and find a chair with a view of something you usually walk straight past. I chose our front door because I was convinced there was nothing left to notice about it. Draw only the outline for one minute. A crooked line is perfectly welcome.\n\nNow look for three details that interrupt the outline. I found a bent corner, a bell shaped like a pear and a shiny patch where small hands always push. On the other half of your paper, draw just those three things a little larger. Add one word to each if you like.\n\nHand the folded page to someone who knows the place. Can they guess what you looked at before they open it to see the outline? If they can explain their guess, you have probably captured something more interesting than a perfectly straight door.',
          'Ask a fresh reader to try the instructions or make a choice from the review before you explain anything. Record their first question and revise one passage.'),
        reflection('Show what the edit changed', 'Keep both drafts. Write down the reader’s question, read the old words and your revision aloud, then try the new version with another reader. If nobody is available today, save one precise question for later.',
          'Which part was already clear? Which detail changed what a reader could do or understand? Use that evidence to choose your next independent project.'),
        {
          writingPractice: true, kind: 'writing',
          title: "Edit a guide for a new reader",
          instruction: "Rewrite the guide for a first-time visitor and add a short note to the editor. Use the two readers’ comments to explain one revision.",
          materialLabel: "Draft and reader comments",
          material: "Draft for the school fair: “Bring it to the usual place. Fill in the slip and wait for your number.”\nFirst-time visitor: “What can I bring, and where is the usual place?”\nHelper: “Families with more than one book kept joining the queue again.”\nConfirmed details: Bring up to three used children’s books. The exchange desk is beside the main gate. Fill in one slip for all your books. When your number appears, choose one different book for each book accepted.\nWrite a guide and an editor’s note, 140–190 words altogether.",
          response: "A guide for a first-time visitor …",
          wordLimit: [140, 190],
          review: {
            criteria: [
              "Write a usable guide with the location, what to bring, the one-slip rule, and how the exchange works.",
              "In a separate note to the editor, explain a concrete revision and connect the guide’s changes to both readers’ comments.",
              "Give newcomers clear, welcoming directions and use a different, explanatory voice for the editorial note."
            ],
            example: "Your first book swap\n\nBring up to three used children’s books to the exchange desk beside the main gate. If this is your first visit, you can start there with just one book. Fill in a single slip for everything you are offering, even when you bring two or three books. Keep your number and look at the display. When your number appears, come back to the desk. For each book the helper accepts, you can choose a different one to take home.\n\nNote to the editor\n\nI replaced “the usual place” with a landmark the visitor can find on a first visit. I also moved the one-slip rule next to the instruction about bringing several books. That is where a family decides whether to leave the queue and join it again. These changes answer the two questions before either reader needs to interrupt the person at the desk."
          },
          feedback: "Follow the guide as a family carrying two books. Then check whether the editor’s note explains the changes that helped.",
          observe: "六年级分清对外指南与对内编辑说明。家长可以拿两本书模拟流程来核对可用性。"
        }
      ]
    },
    {
      id: 'en-6-spring-open-day', grade: 6, term: 2, unit: 4, title: 'Who Gets to Show the School?',
      summary: 'Try an optional B2 First for Schools readiness sample, or explore the school-tour question at your own pace.',
      goal: 'I can compare proposals, sustain a discussion and write for two different audiences.',
      steps: [
        listening('A pupil guide thinks back',
          'On our first open day I marched my visitors to the science room because the telescope was the thing I remembered from my own tour. Hardly anyone asked a question. Later, while we waited for a door to open, a younger girl asked where she could eat lunch if she came on her own. Three people started talking at once. My teacher suggested dropping the telescope next time. I would keep it. It gives a group something to look at together before anyone is ready to speak. I would leave a gap after it, though, and invite each visitor to choose the next stop.',
          'How does the guide want to change the next tour?', ['Keep a common starting point and let visitors influence what follows.', 'Ask visitors to plan the whole route before they meet.', 'Replace science with a talk about eating lunch alone.'], 0,
          'The guide accepts that the first route left little room for questions. The telescope still serves as a shared way into the visit.'),
        reading('A teacher’s letter and a pupil guide’s margin notes',
          'Dear Guides,\nLast year a visitor reached the gate with a pocket full of leaflets and still had no idea where to find the office. This year every tour must visit the office and the lunch hall. Beyond that I would like you to decide the route yourselves. Please write down why you chose each stop. I can give our visitors the same information on paper if they miss a tour. What only a guide can offer is the chance to discover which question matters to the person standing beside them.\n\nIn the margin, guide Ari has written: “We could send a map before the visit and ask each family to circle a stop. I tried that with my cousin. He circled the gym, although he hates sport, because it was the only label he recognised. It was only when I showed him the costume cupboard that he began to ask about joining a club. We should invite visitors to change their minds during the tour.”\n\nAt the bottom the teacher replies: “Keep that last sentence. I will make sure every guide has a key to the cupboard. You will still need a route you can finish before the buses leave.”',
          'Which qualification does the teacher add to Ari’s idea?', ['All families should choose a club before arriving.', 'A change of plan must still fit a real limit on the visit.', 'Only the teacher can decide whether a new interest is worth following.'], 1,
          'The key shows support for Ari’s suggestion. The bus departure limits how far a group can follow an unexpected interest.'),
        language('Complete a transformation', 'Visitors are welcome to suggest another stop, provided that the tour finishes on time.\nVisitors are welcome to suggest another stop as ___ the tour finishes on time.',
          'Choose the words that preserve the condition.', ['soon as', 'far from', 'long as'], 2,
          'As long as and provided that both make permission conditional here. Give a different example in which a plan is possible under one condition.'),
        // NASA Glenn photos GRC-2025-CN-00014 and GRC-2025-CN-00015, credit NASA/Lily Hammel.
        // https://www.nasa.gov/newsletters/aerospace-frontiers/nasa-glenn-joins-cosis-big-science-celebration-2/
        { ...speaking('Compare visits and reach a decision', 'Two ways to explore a science fair',
          'Photos by NASA/Lily Hammel. What might visitors learn in these two situations? Then plan how to welcome visitors at your own school.',
          'Speak for about a minute comparing what visitors might learn in each scene. Ask your partner which would help a shy visitor. Then discuss a pupil-led tour, a printed map and a drop-in question desk. Decide together which two to offer. Alone, compare the scenes and practise a reply to an objection; try the discussion with a person another day.',
          'Ask your partner to name a reason you gave, an idea of theirs you responded to and one step you took towards a joint decision.'),
          pictures: [
            { src: 'assets/english-roadmap/grc-00014.webp', alt: 'At a science fair, a visitor wears a headset and reaches out with both hands.' },
            { src: 'assets/english-roadmap/grc-00015.webp', alt: 'At another stand, a visitor looks down at a tabletop with coloured light and objects beside a screen.' }
          ] },
        { examWriting: 'B2', ...writing('Write the class essay', 'English class discussion',
          'Should pupils be responsible for showing new families around a school? Discuss what pupils know about daily life, how to give reliable information and a third idea of your own.',
          'Write a 140–190 word essay for your teacher. Address both notes and add your own idea. Take a position and give reasons.',
          ['Develop the two supplied notes and a different third idea.', 'State and support a position on pupil responsibility.', 'Organise the essay clearly for a teacher.'],
          'Pupils can answer questions that adults might never think to ask. A teacher can list the lunch rules, but a pupil can tell a visitor where a new arrival is likely to find someone to sit with. This makes pupils valuable guides to daily life.\n\nHowever, a friendly answer still needs to be accurate. A guide who joined the drama club last year may give the wrong meeting time for this year. I would give each guide a short sheet of current details and show them who to ask about anything missing.\n\nI would also think about the guides themselves. Some pupils would love to lead a group but others might prefer to draw a map or answer questions at a quiet desk. Sharing the responsibility would make room for different talents. I believe pupils should lead much of the visit, with an adult available to check information and a choice of jobs for those who help.',
          'Ask a reader to identify the third idea and the view you reached. Revise one weak connection without copying their wording.') },
        { examWriting: 'B2', ...writing('Choose a second writing task', 'Choose one audience',
          '2 · ARTICLE for the school magazine: “One small corner worth visiting.” Describe the place, explain what it tells you about the school, and help a newcomer make the most of it.\n\n3 · EMAIL from a new guide: “I have two quiet visitors and twenty minutes. Where could I start, how can I find out what interests them, and what if we run late?” Write a friendly reply to Alex.\n\n4 · STORY for a young readers’ magazine. Begin with these words: “When I unfolded the map, my classroom had disappeared.” Your story must include a visitor and a difficult decision.',
          'Choose one of the three tasks. Write 140–190 words for the reader you choose.',
          ['Choose one task and address its intended reader.', 'For the article, describe a place, its importance and a visitor tip. For the email, answer where to start, how to find interests and what to do if late. For the story, use the given opening and include a visitor and a difficult decision. Assess only the chosen task.', 'Use examples and organise them in a form that suits the genre.'],
          'Hi Alex,\n\nI would start at the big map beside the office. It gives you all something to look at together and you can show the visitors where to find help before you leave. Try to keep this first stop short so there is time for something they choose.\n\nInstead of asking a quiet visitor which subject they like best, I might offer two very different stops. Would they like to see a costume being made or a seed growing under glass? They can point to one on the map if they do not feel ready to talk. Ask what caught their eye once you get there.\n\nLeave enough time to walk back to the gate. If an interesting question comes up just before the end, give them a name or a desk where they can find out more later. A promise to visit every room would only leave everybody in a hurry. Enjoy your first tour!\n\nJules',
          'Read the piece as a visitor, a guide or a young magazine reader. What could that person picture, do or feel? Ask for one concrete improvement and revise independently.') },
        reflection('Choose what to do after the sample', 'Compare your first speaking attempt and both drafts with something you did on a different topic. With a teacher or family member, name one task you could do independently and one that needed help. Was the difficulty language, an unfamiliar format, organisation or time? Choose a fresh task and a date to revisit it. Continue a reading or publishing project if that better fits your interests and workload.',
          'This classroom sample gives you work to discuss. If you and your family are considering B2 First for Schools, a teacher can review fresh official tasks and your speaking and writing alongside your available time before you agree on exam preparation.')
      ]
    }
  ];
});
