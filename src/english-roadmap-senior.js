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

  function writing(title, materialLabel, material, instruction, criteria, example, feedback, wordLimit = [140, 190]) {
    return {
      kind: 'writing', title, materialLabel, material, instruction, response: 'Write your own draft here …',
      ...(wordLimit ? { wordLimit } : {}), review: { criteria, example }, feedback,
      observe: '保留初稿。读者指出一处读不明白或还想知道的地方，由孩子自己选词或调整段落。分别记录首次独立表现和修改后的变化。'
    };
  }

  function reflection(title, instruction, feedback) {
    return {
      kind: 'reflection', title, instruction, feedback,
      observe: '请孩子换材料独立再试，在纸上留下一个修改或新用法，记下仍需要哪种帮助，下次用新材料复核。'
    };
  }

  const anchors = [
    {
      id: 'en-5-autumn-bench', grade: 5, term: 1, unit: 3, title: 'The Bench by the Gate',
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
        {revision: 2, ...shortDraft(
          "One playground rule and a reason",
          "Your class can try a sign on a shared bench. One pupil wants company; another wants a quiet rest.",
          "Write three or four sentences for your class. Suggest a rule, give a reason and show one way it would work for a pupil. You can begin “When someone sits here, …”.",
          ["Suggest a workable rule for the shared space.", "Give a reason and connect it to a concrete example."],
          "I would put a sign on the bench that pupils can turn over. One side could say “Come and chat” and the other “Quiet break”. A new pupil could invite someone over, while a tired runner could still have a rest.",
          "Underline your reason. Could a classmate show you how to use your rule?")},
        reflection('Test your reasoning somewhere new', 'Imagine the same rule in a crowded library. Say whether your reason for the playground rule still works there. Write your clearer reason beside the original.',
          'Read the two versions aloud. Which detail could only belong to the library?')
      ]
    },
    {
      id: 'en-5-autumn-soundwalk', grade: 5, term: 1, unit: 6, title: 'A Walk with Your Ears',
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
      id: 'en-5-autumn-substitute', grade: 5, term: 1, unit: 9, title: 'When the Owl Forgot Her Line',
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
        {revision: 2, ...shortDraft(
          "Write the backstage moment",
          "Begin with “From where I stood, the mistake looked like part of the show.” Choose a narrator who can see only part of the stage.",
          "Write one scene in a paragraph. Show what your narrator noticed, what they first thought and which detail changed their mind.",
          ["Keep the narrator in a clear position and describe something they can notice.", "Use a concrete detail to change the narrator’s understanding."],
          "From where I stood, the mistake looked like part of the show. One dancer ran behind my curtain just as I lifted the paper snow. I thought she was waiting for my signal. Then she held out a shoe with a broken strap. Suddenly I understood why the others had slowed down.",
          "Circle the detail that lets your reader work out what changed.")},
        reflection('Change the witness', 'Tell the same incident from a seat at the back. Which detail in your draft disappears? Replace it with one that witness could actually notice.',
          'Compare the two accounts. Different witnesses may disagree while each describes the event honestly.')
      ]
    },
    {
      id: 'en-5-autumn-seed', grade: 5, term: 1, unit: 12, title: 'A Library of Seeds',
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
      id: 'en-5-spring-panel', grade: 5, term: 2, unit: 3, title: 'The Missing Comic Panel',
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
      id: 'en-5-spring-weather', grade: 5, term: 2, unit: 6, title: 'The Puddle on Page One',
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
        {revision: 2, ...shortDraft(
          "Send a short letter to the editor",
          "Friday’s headline reads “New path solves the mud problem.” The organiser watched the finish, and Bilal reported on a different part of the route.",
          "Write a brief letter. Recognise one sound observation, then narrow the headline and suggest one place to check next.",
          ["Report an observation accurately and distinguish its location from the whole route.", "Suggest a more precise claim and one useful further check."],
          "Dear Editor, the new path helped families stay dry near the finish. That is good news, but it does not tell us about the lower gate. Could the headline say “Drier finish for Friday’s race”? A visit to the gate after the next shower would give readers a fuller picture.",
          "Check the place words in your reply. Do they match what each witness could see?")},
        reflection('Narrow a fresh headline', 'A poster claims “Everybody loves Wednesday lunch” after six pupils volunteer comments. Rewrite the headline and explain which missing information matters most.',
          'Check that the new headline still tells the reader something worth knowing.')
      ]
    },
    {
      id: 'en-5-spring-games', grade: 5, term: 2, unit: 9, title: 'The Two-Minute Game',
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
        {revision: 2, ...shortDraft(
          "Build a paragraph about a game",
          "Are the easiest games always the best for a school club? A new member hopes to join quickly, while a returning player wants a new challenge.",
          "Choose a view and develop one paragraph. Use a specific game example. Acknowledge why a player might reasonably prefer another choice.",
          ["Connect a concrete game example to a view about difficulty.", "Acknowledge a different player’s need or a limit on the claim."],
          "A quick start matters when a new member arrives halfway through lunch. A game with a single move lets them join before the bell. Yet if that is the only move, an experienced player might soon lose interest. I would begin with the easy version and let the group add one rule when everyone is ready.",
          "Circle the sentence that makes room for the other player’s view.")},
        reflection('Try the argument with a new activity', 'Would the easiest song be the best song for a new choir? Give one reason from your game paragraph that transfers and one new difficulty the choir faces.',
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
      id: 'en-5-spring-fossil', grade: 5, term: 2, unit: 12, title: 'The Object with Two Labels',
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
      id: 'en-6-autumn-footsteps', grade: 6, term: 1, unit: 3, title: 'Footsteps Behind the Curtain',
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
        {revision: 2, ...shortDraft(
          "Develop the strongest reason",
          "The theatre is considering whether to show young visitors how a sound illusion is made. You may support either view or suggest a condition.",
          "Draft a single argument paragraph. Start with a claim, use one concrete scene and explain how it answers one possible objection.",
          ["Use a specific example to support a position about showing the trick.", "Address an objection or a condition for making the idea work."],
          "I would keep the backstage door closed during the first show. If children saw the little spoon before they heard the giant, his first footstep would lose its surprise. Afterwards, the same spoon could start a different adventure: guessing what else makes such a wonderful noise.",
          "Read only your example and conclusion. Can your reader see how one supports the other?")},
        reflection('Find your next practice target', 'Retell Lio’s change of mind without rereading, then check the ending. Mark what would most improve your next attempt: finding evidence, understanding the wording, or organising your explanation. Give your own example.',
          'Agree on a fresh passage to try later. Record how much help you needed and which method you want to reuse.')
      ]
    },
    {
      id: 'en-6-autumn-subtitles', grade: 6, term: 1, unit: 6, title: 'Words at the Bottom of the Screen',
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
        {revision: 2, ...shortDraft(
          "Send Robin a practical editing note",
          "Robin’s film opens with a girl hearing an odd noise in a tent. Only later does the camera show a zip moving in the wind. Robin wants a first caption and a way to check it.",
          "Reply in one short email. Suggest a caption, specify when it appears and tell Robin one question to ask a new viewer.",
          ["Propose a sound caption and a timing that preserve the scene’s meaning.", "Give Robin a viewer question or test that checks the edit."],
          "Hi Robin, try “A light rattle” just as the girl turns her head. If the words appear before the sound, some viewers may start looking too soon. Ask a new viewer what they thought was making the noise before the camera showed the zip. Their answer can help you judge the timing.",
          "Does your question invite the viewer to describe their experience?")},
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
      id: 'en-6-autumn-timetable', grade: 6, term: 1, unit: 9, title: 'The Train That Nobody Caught',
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
        {revision: 2, ...shortDraft(
          "Correct the train report",
          "A local paper said six children never arrived after missing the Lake End train. Use the records you read to correct the report.",
          "Draft a headline and one short paragraph. Reconstruct the route using two records and tell readers one detail the evidence leaves open.",
          ["Use two distinct sources accurately to reconstruct the journey.", "Separate a supported event from a detail the sources cannot establish."],
          "A missed train, a different route\nThe group missed the Lake End train, but the clerk sold six tickets to Orchard Junction. The timetable shows a later train stopping there. Those two records explain how the children could continue their visit. They do not tell us what the children said to each other while they waited.",
          "Have a reader underline each piece of evidence and circle the remaining question.")},
        reflection('Tell the sequence without the papers', 'On another day a café closes at four but the bookshop upstairs stays open. Invent a misleading report and correct it using two pieces of evidence. Try one sentence using the past perfect.',
          'Say which difficulty took more time: interpreting the records or finding words for the sequence.')
      ]
    },
    {
      id: 'en-6-autumn-interview', grade: 6, term: 1, unit: 12, title: 'Whose Story Is on the Tape?',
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
      id: 'en-6-spring-night-reader', grade: 6, term: 2, unit: 3, title: 'A Window on the Night Shift',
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
        {revision: 2, ...shortDraft(
          "Write the heart of a book review",
          "A new reading group is choosing whether to read The Window Opposite. Some readers enjoy watching for clues; others prefer a fast chase.",
          "Write a spoiler-free review paragraph. Use one moment, explain its effect on you and recommend the story to a particular kind of reader.",
          ["Use a specific moment to explain the story’s effect while protecting the ending.", "Make a reasoned recommendation to an identifiable reader."],
          "When Nita spots a light before sunrise, the first tray of bread is still in the oven. I liked the small puzzle hidden inside an ordinary morning. A reader who follows little changes across several days may enjoy the slow pace more than a reader hoping for a chase.",
          "Would your reader know what experience to expect without knowing how the mystery ends?")},
        reflection('Start an independent reading trail', 'Choose any story, comic or short factual piece you want to read next. Name what attracted you and one detail you want to follow. After reading, tell someone whether the detail changed meaning.',
          'Keep a brief reading note in your own words and use it to introduce the piece to another reader.')
      ]
    },
    {
      id: 'en-6-spring-lantern', grade: 6, term: 2, unit: 6, title: 'Messages Across the Courtyard',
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
        {revision: 2, ...shortDraft(
          "Write the method your partner needs",
          "Another pair has two paper cards and wants to try your short-and-long-flash signal. They need a fair comparison.",
          "Write two short paragraphs: directions first, then a way to record results and spot one possible source of error.",
          ["Give usable directions for a comparison with one feature changed.", "Specify what to record and one possible error or limit on the result."],
          "Stand the same distance apart for both tests. Send three short or long flashes against a plain wall, then try a fresh combination against a busy noticeboard. Keep the card size the same.\n\nWrite down each message sent and the one received before comparing them. Repeating the same message risks teaching the reader what to expect.",
          "Ask a fresh pair which feature they would change and which they would keep the same.")},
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
      id: 'en-6-spring-open-day', grade: 6, term: 2, unit: 9, title: 'Who Gets to Show the School?',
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
    },
    {
      id: 'en-6-spring-publishing', grade: 6, term: 2, unit: 12, title: 'A Page Worth Passing On',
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
        {revision: 2, ...shortDraft(
          "Publish one revised section",
          "Choose a paragraph from your guide, review or checkpoint draft and identify its intended reader. If you need a starting point, write a short guide to finding a quiet corner of the library.",
          "Revise one section for that reader. Keep the original and explain one change. The new section can be a short paragraph; you may include the rest of your piece if it helps.",
          ["Make a concrete revision that serves the intended reader.", "Identify what changed and explain its effect on usefulness or meaning."],
          "Original: Find a quiet chair upstairs.\nFor a first-time visitor: At the top of the library stairs, turn left by the clock. The blue chair beside the atlas shelf faces away from the door.\nI added two landmarks because my reader stopped at the stairs. I would hand the new directions to someone who has never visited and ask them to show me the chair.",
          "Invite a fresh reader to try the revision. Save their question beside the two versions.")},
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
    }
  ];

  function lesson(id, title, summary, goal, steps) {
    return { id, title, summary, goal, steps };
  }

  // A short draft is assessed on the communicative task. Word counts on full
  // exam tasks are retained on the original lessons and their saved drafts.
  function shortDraft(title, material, instruction, criteria, example, feedback) {
    return writing(title, 'Your brief', material, instruction, criteria, example, feedback, null);
  }

  const workshops = {
    'en-5-autumn-bench': [
      lesson('en-5-bench-ask', 'May I Sit Here?', 'Invite a schoolmate to sit with you and listen to what they want.', 'I can check what someone wants before giving advice.', [
        listening('After the bell', 'I sat down by the gate to tie my shoe. Ben rushed over with a skipping rope and asked me to join in. That was kind of him. I wanted a rest first, though. I wish he had asked what I felt like doing.', 'What did the speaker want first?', ['A different game.', 'A quiet break.', 'Help with the knot.'], 1, 'Ben offered a game. Listen again for the word “first”: the speaker wanted a rest.'),
        reading('Two messages', 'Jo: There is room on our bench. Would you like company or a little time on your own?\nRen: Company, please. I would rather chat than play today.', 'Which reply fits Ren’s answer?', ['Come and tell me about your day.', 'I will leave you alone, then.', 'Here is a ball for the match.'], 0, 'Ren wants company and chooses chatting. The reply follows both clues.'),
        speaking('Try the invitation', 'At the climbing frame', 'A classmate is standing by the climbing frame. You have a ball and time to talk.', 'Offer two choices. Your partner picks one or suggests something else. Reply to what you hear. On your own, try two different replies aloud.', 'Did your last sentence change when your partner made a different choice?')
      ]),
      lesson('en-5-bench-reason', 'One Good Reason for a Sign', 'Use one playground observation to support a suggestion.', 'I can link a claim to a detail I actually observed.', [
        listening('A lunchtime count', 'Yesterday nobody used the shady seat until Lee put a small sign beside it. After that, two new pupils sat down. Lee thinks the sign helped. I agree it is worth trying again, but it was also much sunnier after lunch.', 'Why does the speaker want another trial?', ['The sign fell down.', 'Nobody used the seat.', 'Sunshine might have made a difference too.'], 2, 'The sign and the weather both changed. A second trial could help separate their effects.'),
        reading('From the playground diary', 'Monday: gate bench empty. Tuesday: a sign said “Sit here for a chat”. Two children showed each other their sticker books there. Wednesday: rain all lunch; the class stayed inside.', 'What can the diary tell us?', ['Every pupil likes the sign.', 'Two children used the bench on Tuesday.', 'Rain makes people like signs.'], 1, 'The diary describes two children. It has no information about everyone else.'),
        shortDraft('Make a case in three sentences', 'The class can keep the chat sign for one more week. Use the diary to help the class decide.', 'Give your view, add one detail, then say what to watch for next week. You can start with “I would … because …”.', ['Give an opinion about keeping the sign.', 'Use a specific diary detail and suggest one observation for next week.'], 'I would keep the sign for another week. On Tuesday two children shared their stickers on the bench. I would see whether anyone used it on another dry day.', 'Underline the detail someone else could check.')
      ])
    ],
    'en-5-autumn-soundwalk': [
      lesson('en-5-soundwalk-listen', 'The Sound Behind the Gate', 'Give a walker a clue about a sound without naming its source.', 'I can describe a sound using what I hear.', [
        listening('At the school gate', 'First there was a long hiss as the bus pulled away. Then I heard three quick taps, a pause and three more taps. I could not see what made them. In my notebook I drew three dots, a gap and three more dots.', 'Which sound did the dots record?', ['Six taps in two groups.', 'One long hiss.', 'Three buses passing.'], 0, 'The gap in the drawing stands for the pause between the two groups.'),
        reading('A stop on the walk', 'Stand by the garden wall. Wait until the gate closes. Listen for a scratch followed by a soft thud. Even with your eyes closed, you can follow its rhythm.', 'Which detail tells the visitor what to listen for?', ['Where the wall is.', 'What time to leave.', 'Two sounds in a particular order.'], 2, '“Followed by” puts the scratch before the thud.'),
        speaking('Give a sound clue', 'A sound from your day', 'Imagine a pencil case opening, a door closing or a ball bouncing.', 'Describe the order, speed or loudness without naming the object. A partner says what they heard in your words. Alone, make and describe two contrasting rhythms.', 'Could your listener tap or repeat the rhythm from your clue?')
      ]),
      lesson('en-5-soundwalk-pause', 'Leave a Little Silence', 'Write a stop on an audio walk for a younger visitor.', 'I can give directions and leave time for the listener to try them.', [
        listening('Testing a track', 'The recording told us to stop at the fountain and listen for a splash. Before we could try, the voice was already describing the next street. I pressed pause. My little sister heard a bird drinking where I had only heard water.', 'What would help the next listeners?', ['A louder voice.', 'A quiet gap after the instruction.', 'A different street name.'], 1, 'The problem was having time to try the instruction.'),
        reading('Two lines for the guide', 'Draft: Listen for the fountain as you walk towards the bridge.\nEdit: Stop at the wide stone step. Listen for ten seconds. Which sound is closest to you?', 'How does the edit help a first-time visitor?', ['It tells them exactly what the bird sounds like.', 'It gives the answer right away.', 'It gives a place to stop and a task to try.'], 2, 'The step and the ten-second task make the direction usable.'),
        shortDraft('Record a stop on paper', 'A family will pause beside a tree, a window or a gate. They have never taken this walk.', 'Write a short script. Tell them where to stand, invite them to listen and leave room for different answers.', ['Give a clear location and a listening instruction.', 'Include a pause and an open question about what visitors notice.'], 'Stand beside the library window. Close your eyes and listen for ten seconds. Which sound seems furthest away? Tell your walking partner before you move on.', 'Read the script aloud and actually leave the pause.')
      ])
    ],
    'en-5-autumn-substitute': [
      lesson('en-5-stage-view', 'What Could the Mouse See?', 'Retell a stage mishap from one place in the room.', 'I can distinguish what a witness saw from what they guessed.', [
        listening('The child behind the curtain', 'When the crown rolled off the stage, I was behind the curtain holding the next costume. I heard a laugh and saw the crown roll past my shoe. I never saw who dropped it. Later, the king told me he had sneezed.', 'Which detail did the speaker see?', ['The king sneezing.', 'Someone throwing a crown.', 'The crown rolling past a shoe.'], 2, 'The crown was visible. The king supplied the explanation later.'),
        reading('A note from the front row', 'I saw the king lift a hand to his nose. Then his crown fell. The curtain shut before I saw where it went.', 'Which line could this witness honestly add?', ['I heard the crown hit the floor.', 'I saw a mouse catch it backstage.', 'I know exactly where it stopped.'], 0, 'The curtain blocks the view, but the witness can still hear the fall.'),
        speaking('Tell it from your spot', 'Choose your seat', 'A paper star falls during a play. One pupil is in the front row and one is behind a screen.', 'Retell the fall from one spot. Your partner asks “Did you see that, or did someone tell you?” Swap places. Alone, tell the two accounts yourself.', 'Keep the speaker in one place. Change a detail when the view changes.')
      ]),
      lesson('en-5-stage-thought', 'Show It in a Gesture', 'Show how an actor feels without using a word for the feeling.', 'I can support an inference with a visible action.', [
        listening('Before the first line', 'Nia held the paper moon so tightly that one corner bent. When her friend pointed at the first word, Nia took a breath and loosened her fingers. By the last line she was holding the moon up for everyone to see.', 'Which change suggests Nia feels more at ease?', ['Her friend moves the moon.', 'Her grip becomes looser.', 'The paper changes colour.'], 1, 'The change in her fingers gives the listener a clue about her feelings.'),
        reading('A backstage paragraph', 'My first line would not come. I looked down at the yellow tape by my shoe. Then I heard my brother whisper the first word. The tape was still there, but I could finally look up.', 'What gives the narrator a way to begin?', ['Noticing a new mark.', 'Seeing a different costume.', 'Hearing a familiar voice.'], 2, 'The whisper provides the word that lets the narrator look up.'),
        shortDraft('Write a tiny scene', 'A young actor loses a prop or forgets a word. Choose someone who is close enough to notice.', 'Write a short paragraph from that person’s viewpoint. Use one action before help arrives and a different action afterwards.', ['Keep one viewpoint and give a plausible source of help.', 'Show the change through two actions the narrator could notice.'], 'The fox kept folding the corner of her map. From beside her I pointed to the painted tree where she had left her bag. She unfolded the map, held it high, and walked towards the tree.', 'Circle the two actions. Would a reader infer a change without being told its name?')
      ])
    ],
    'en-5-autumn-seed': [
      lesson('en-5-seed-label', 'Read the Seed Packet', 'Find one instruction and one uncertainty on a seed label.', 'I can follow a practical instruction and ask about missing information.', [
        listening('A packet at the desk', 'These beans came from our school garden. The owner put six in each packet. Plant two in a pot and bring back the packet when it is empty. We have not tried growing them on a windowsill yet.', 'What does the volunteer still need to find out?', ['Whether they grow on a windowsill.', 'How many beans are in a packet.', 'Where to return the packet.'], 0, 'The volunteer has instructions for using the packet, but no windowsill results yet.'),
        reading('Borrower’s card', 'Mint seeds. Put a little water on the soil every day. We last tested this packet in May. Write down the date when you see the first leaves.', 'What should a borrower record?', ['The month printed on the card.', 'When the first leaves appear.', 'The price of the packet.'], 1, 'The date comes from watching the plant grow.'),
        speaking('Borrow a packet', 'At the seed desk', 'You are growing a plant in a small space. Ask a volunteer for advice.', 'Ask one question the mint card answers and one it leaves open. Swap roles and give an honest reply to each. Alone, speak both parts.', 'Use “The card says …” for a fact and “We have not tried …” for a gap.')
      ]),
      lesson('en-5-seed-test', 'A Claim That Fits the Pots', 'Turn two observations into a helpful note for the next borrower.', 'I can explain a result without promising it will always happen.', [
        listening('Two pots on a shelf', 'One pot stood by the window and one by the door. The window pot grew first. Then I remembered I had watered that pot twice. Next time I will measure the water and give both pots the same amount.', 'Why change the watering next time?', ['Both pots died.', 'The door was open.', 'The two pots received different amounts.'], 2, 'Water as well as position could explain the result.'),
        reading('The growing log', 'Same day, same shelf. Pot A: three seeds, three shoots. Pot B: three seeds, one shoot. A note on the edge says “Pot B dried out on Friday.”', 'Which conclusion fits the log?', ['Pot A had more shoots in this trial.', 'Seeds in Pot B can never grow.', 'All shelves should have only one pot.'], 0, 'The two counts describe this trial. They do not tell us what always happens.'),
        shortDraft('Advise the next gardener', 'A friend thinks the seeds in Pot B should all be thrown away. They have seen the two counts.', 'Write a short reply. Use the numbers, mention one uncertainty and suggest a fair next try.', ['Compare the results accurately.', 'Give a possible explanation and a practical test before discarding the seeds.'], 'Three shoots appeared in A and only one in B. That might be because B dried out. I would try the remaining seeds with equal amounts of water before deciding whether to keep them.', 'Check which sentence describes a fact and which describes a possibility.')
      ])
    ],
    'en-5-spring-panel': [
      lesson('en-5-comic-sequence', 'Between Two Pictures', 'Tell a partner what might happen between two comic panels.', 'I can distinguish a pictured event from an inference.', [
        listening('Two drawings', 'In my first drawing, a girl puts a full bottle in her bag. In the next, her notebook is dripping and the bottle is empty. We never see the spill. My cousin worked it out before she turned the page.', 'Which event does the reader work out?', ['The girl bought a notebook.', 'The bag was empty.', 'Water escaped from the bottle.'], 2, 'The empty bottle and the wet notebook are clues on either side of the missing event.'),
        reading('A two-panel script', 'First: Max stands by a shut gate with a parcel. Next: the parcel is on a doorstep beyond the gate. Max waves from the path.', 'Which detail would help explain the delivery?', ['The owner opens the gate for Max.', 'The parcel has stripes.', 'The path is long.'], 0, 'Opening the gate connects the two actions.'),
        speaking('Tell the missing moment', 'A new comic', 'Panel one: a child in dry shoes beside a puddle. Panel two: wet shoes hanging on a line.', 'Suggest a possible middle event. Ask a partner for another explanation. Say which extra mark could distinguish them. Alone, voice both versions.', 'Use “I can see …” for a visible clue and “Perhaps …” for what happened between panels.')
      ]),
      lesson('en-5-comic-recipe', 'Does the Reader Need Another Panel?', 'Explain a simple action to someone drawing a comic.', 'I can choose a step that helps a beginner follow a sequence.', [
        listening('A folding comic', 'My comic went straight from a flat sheet to a paper hat. My brother asked where the corners went. I added a close-up showing one corner meeting the middle line. He folded his hat without another question.', 'Why was the close-up useful?', ['It showed the finished colour.', 'It showed where a corner had to go.', 'It made the sheet larger.'], 1, 'The brother needed the movement between the start and the finish.'),
        reading('A reader tries the instructions', 'Frame 1: an open lunch box and a length of ribbon. Frame 2: a box tied with a bow. Reader: “I can tie the bow, but how does the ribbon stay underneath?”', 'Which panel should the artist add?', ['A child eating lunch.', 'Two different colours of ribbon.', 'A hand setting the box on the middle of the ribbon.'], 2, 'The reader identified a missing step before tying the bow.'),
        shortDraft('Give the artist a working note', 'Choose the lunch-box comic or a simple action you can do. Your reader has never tried it before.', 'Write one paragraph. Describe the starting picture, the small action to show close up and how a reader can check the result.', ['Describe the starting point and a useful middle action.', 'Give the reader a visible way to check the result.'], 'First show the ribbon lying flat on the table. In the close-up, place the box in its middle and lift both ends. Before tying them, check that the ends reach equally far above the lid.', 'Could somebody try the action using only your paragraph?')
      ])
    ],
    'en-5-spring-weather': [
      lesson('en-5-weather-where', 'One Puddle, Two Places', 'Compare two weather reports from the same afternoon.', 'I can keep a claim tied to its time and place.', [
        listening('A lunch-break report', 'At half past twelve water covered the step by the gym. The reporter wrote that the whole school was flooded. I walked past the library ten minutes later and my shoes stayed dry. I never went near the football field.', 'Which place did the speaker personally find dry?', ['The library path.', 'The whole field.', 'The gym step.'], 0, 'The speaker went past the library and explicitly says they did not see the field.'),
        reading('Two messages', '12:40, Pia: I used the front gate. My bike went through a deep puddle.\n12:45, Ali: From the side gate I rode all the way to the shed on dry ground.', 'Can both messages be true?', ['Only if one cyclist made a mistake.', 'Yes, they used different routes.', 'Only if the shed has two doors.'], 1, 'The routes differ, so the reports can both describe the same lunchtime.'),
        speaking('Interview two witnesses', 'A report for the noticeboard', 'A playground monitor and a visitor report wet and dry paths.', 'Ask each witness “Where were you?” and “When?” Give a one-sentence report that leaves room for both. Alone, play the two roles.', 'Does the report tell a reader exactly which path you mean?')
      ]),
      lesson('en-5-weather-headline', 'Repair the Headline', 'Write a correction for readers who saw an exaggerated headline.', 'I can narrow a claim and explain why the wording changed.', [
        listening('A reporter’s correction', 'I wrote “Every match cancelled” because our game stopped at one. On the way home I saw the younger team finishing theirs on the far pitch. By then the paper had been printed, so we put a correction by the sports desk.', 'Which word caused the problem?', ['Match.', 'Finishing.', 'Every.'], 2, 'The younger team played on. One stopped game cannot support “every”.'),
        reading('The sports desk', 'Notice at 1:10: the near pitch is closed until tomorrow.\nNote at 2:00: the far pitch is open for practice.\nOld headline: Football stops across the school.', 'Which replacement fits the two notices?', ['Near pitch closed; practice can continue on far pitch.', 'All football returns tomorrow.', 'Near pitch now safe for practice.'], 0, 'The replacement keeps both the closure and the place where practice can continue.'),
        shortDraft('Send an editor a correction', 'A poster says “Every playground game stopped today.” You saw the basketball game pause for ten minutes. Your friend played table tennis indoors throughout lunch.', 'Write a short letter to the editor. Say what happened, explain which words need changing and suggest a headline.', ['Use both observations accurately.', 'Explain the change you want and offer an accurate headline.'], 'Dear Editor, I saw basketball pause for ten minutes, but my friend played table tennis all lunch. “Every” makes it sound as if her game stopped too. How about “Basketball pauses during lunch”? That describes what we know. Thank you for checking.', 'Read your headline alone. Does it promise more than the witnesses know?')
      ])
    ],
    'en-5-spring-games': [
      lesson('en-5-game-priorities', 'Who Is the Game Easy For?', 'Explain why two players disagree about the same game.', 'I can identify what matters most to each speaker.', [
        listening('After the first round', 'I liked the two-minute limit because everybody got a turn. Tess had a different worry. By the time she worked out what each card meant, the bell had already rung. She wants one practice go before anyone starts the clock.', 'What change would address Tess’s worry?', ['Adding more players.', 'Trying the cards before the timed round.', 'Collecting cards as the bell rings.'], 1, 'She needs time to learn the cards, even though she might enjoy a quick round later.'),
        reading('Two scorecards', 'Finn: A good game keeps everyone involved. We managed four rounds.\nMina: I want a choice that matters. I threw the dice each time but could never choose my move.', 'What matters most to Mina?', ['Winning four rounds.', 'Throwing a larger die.', 'Making a decision during play.'], 2, 'For Mina, having a turn is different from having a choice.'),
        speaking('Ask before you change a rule', 'Make one round better', 'One player wants more turns. Another wants more time to think.', 'Take a role each. Give a reason, then ask your partner which part matters most. Agree on one rule to try. Alone, argue each side aloud.', 'Say what each player gains from your rule, and what they might still miss.')
      ]),
      lesson('en-5-game-third-idea', 'A Reason of Your Own', 'Find a third idea for an argument about school games.', 'I can add a point that develops an argument in a new direction.', [
        listening('Planning an opinion', 'My notes said “Games should be quick” and “Games should be fair”. My third idea was “They should not last too long”. When I read it aloud I heard the problem. I changed it to “Players should be able to teach the game to a newcomer”.', 'Why did the writer change the third point?', ['It repeated the point about time.', 'The writer disliked all games.', 'The teacher wanted exactly one reason.'], 0, 'A new wording about length still gives the same idea. Teaching newcomers adds a different issue.'),
        reading('A draft plan', 'Question: Should everyone learn the same playground game?\nNote 1: making friends.\nNote 2: freedom to choose.\nPossible third ideas: joining new people; the cost of equipment; choosing another game.', 'Which third idea adds a different angle?', ['Joining new people.', 'The cost of equipment.', 'Choosing another game.'], 1, 'Equipment introduces a practical issue that neither of the first two notes covers.'),
        shortDraft('Grow the third point', 'Consider the question about learning the same playground game. You can use equipment, space, weather or an idea of your own.', 'Write one body paragraph. State a fresh point, illustrate it with a specific example and show how it affects your answer.', ['Develop a distinct third idea.', 'Use a concrete example and link it to your position.'], 'Equipment matters too. If everyone learns a game with a special bat, the only child who owns one may have to bring it every day. I would teach one game that uses chalk or no equipment at all, so anyone could start it.', 'Cover the first sentence. Does the example still show your reason?')
      ])
    ],
    'en-5-spring-fossil': [
      lesson('en-5-fossil-possibility', 'It Looks Like a Shell', 'Describe a mystery object before trying to name it.', 'I can separate a visible feature from a possible explanation.', [
        listening('Looking at an object', 'The little stone had six lines across one side. I was ready to call it a shell. Our guide pointed out that someone could also have pressed a toy into soft clay. She asked us to draw the lines before choosing a label.', 'What could the visitors record straight away?', ['Who made the toy.', 'How old the shell was.', 'The lines on one side.'], 2, 'The lines can be seen. Their source is still uncertain.'),
        reading('Two labels', 'Label A: A grey disk with a small hole in the middle.\nLabel B: A button from a sailor’s coat. Found near a harbour; its owner is unknown.', 'Which fact would most help check the coat story?', ['A matching button still attached to a dated coat.', 'A bigger picture of the harbour sky.', 'The colour of the shelf.'], 0, 'A securely identified matching example would help test the suggestion.'),
        speaking('Guide a visitor', 'An object with a scratch', 'Imagine a small wooden wheel with a deep scratch on its edge.', 'Give one observation and two possible explanations. Ask a visitor what evidence would help them choose. Alone, answer your own question with a specific clue.', 'Can the visitor tell which words describe what you know and which words introduce possibilities?')
      ]),
      lesson('en-5-fossil-labels', 'Write Both Sides of the Label', 'Draft two fair explanations of an object for museum visitors.', 'I can compare interpretations and qualify a conclusion.', [
        listening('A second opinion', 'I thought the grooves were made by teeth. Then Rosa showed me an old comb with teeth the very same distance apart. That does not prove a comb made the marks. It gives us another object to compare with our first idea.', 'What did the comb provide?', ['A date for the object.', 'Another explanation to test.', 'Proof that the first idea was impossible.'], 1, 'The matching distance gives a reason to investigate, without settling the question.'),
        reading('The visitor file', 'Clay piece: a row of four equal dots.\nIdea A: made with a small tool.\nIdea B: left by the points of a plant.\nNote: the marks on the back have not been photographed yet.', 'Which next step could add evidence?', ['Choose the more exciting label.', 'Remove all uncertain ideas.', 'Photograph the back and compare marks on both sides.'], 2, 'The unseen surface may reveal a pattern. Excitement alone cannot decide.'),
        shortDraft('Invite a comparison', 'Write a museum label about the row of dots or invent a similar object. Visitors will see the object next to your words.', 'Write two linked paragraphs. Start with evidence visitors can see, explain two possibilities and finish with something to look for or test.', ['Connect both possibilities to the visible evidence.', 'Use appropriate uncertainty and invite a relevant comparison.'], 'Four deep dots run across this piece of clay. A pointed tool might have made the pattern, especially if someone measured the gaps. A plant with four sharp tips might have left it too.\n\nTurn the display mirror towards the back. Does the pattern continue? A photograph of both sides would let us compare the marks with each possible source.', 'Underline the words that show how sure you are.')
      ])
    ],
    'en-6-autumn-footsteps': [
      lesson('en-6-stage-sound', 'A Trick You Can Hear', 'Track a listener’s changing explanation of a backstage sound.', 'I can tell when a new detail makes someone change their mind.', [
        listening('Three knocks', 'When I heard three heavy knocks, I pictured a giant at the castle door. Then I went behind the stage. A girl tapped a hollow box with a tiny spoon. The sound seemed different once I could see her hand, though she played exactly the same knocks.', 'What changed for the listener?', ['The way the sound was made.', 'The number of knocks.', 'Their idea of what was making the sound.'], 2, 'The girl repeats the sound in the same way. Seeing the spoon changes the listener’s explanation.'),
        reading('A rehearsal diary', 'Before rehearsal I wanted a real horse on stage. Then Mo shook two shells inside a bucket. A child in the corridor asked when the rider would arrive. I stopped writing my list of things a horse would need.', 'Which moment most helps explain the last sentence?', ['The listener imagined a rider from the sound alone.', 'The bucket was heavy.', 'Mo needed a longer shopping list.'], 0, 'The listener’s question shows the sound already persuaded someone.'),
        speaking('Tell the turning point', 'Before and after', 'A child first hears rain in a theatre, then sees rice falling onto a drum.', 'Tell the discovery from that child’s position. Your partner interrupts with “When did you change your mind?” Answer with a specific moment. Alone, try the account from the drummer’s position too.', 'Put a detail after “until” or “when” so your listener can locate the change.')
      ]),
      lesson('en-6-stage-argument', 'When Should We Reveal the Trick?', 'Develop a reason and answer a possible objection.', 'I can qualify an opinion about revealing how something works.', [
        listening('After the magic show', 'I wanted the magician to tell me the secret straight away. My cousin covered her ears. We agreed he could give a demonstration after the curtain call in the smaller room. I could follow him there while she kept the surprise.', 'What does the plan let the audience do?', ['Decide whether to hear the explanation.', 'Choose how to perform the trick.', 'Watch only the curtain call.'], 0, 'The separate demonstration lets each cousin decide.'),
        reading('Two rehearsal comments', 'Lee: Showing the trick encourages people to make their own.\nAri: It can spoil the moment if we explain too early.\nEditor: Think about the word “when” before you choose a side.', 'Which claim answers both comments?', ['Every trick should be secret forever.', 'Offer an explanation after the scene to viewers who want one.', 'Everyone likes the same surprises.'], 1, 'Its timing protects the surprise and its invitation makes learning possible.'),
        shortDraft('Test one argument', 'A museum plans to explain how a talking puppet works. Some visitors want to make one; others love the surprise.', 'Draft a paragraph for the organiser. Give a reason, acknowledge the other view and set one condition for your suggestion.', ['Give a reason for your recommendation and acknowledge another view.', 'State a practical condition that addresses the concern.'], 'An explanation could make a child want to build a talking puppet of their own. Yet the opening scene works because the voice seems to come from nowhere. I would offer a short demonstration after the show, in a room visitors can choose to enter.', 'Cover the sentence about the other view. Does the condition now seem less necessary?')
      ])
    ],
    'en-6-autumn-subtitles': [
      lesson('en-6-caption-clue', 'A Caption That Keeps the Surprise', 'Choose what to reveal in a caption before the camera turns.', 'I can describe an audible clue without giving away its hidden source.', [
        listening('At the film club', 'There is a scratching noise before the curtain moves. The first caption said “A kitten scratches”. I knew the kitten was there three seconds before my friend did. When we tried “A light scratching sound”, we both waited to see what would appear.', 'What was wrong with the first caption?', ['It described the sound too quietly.', 'It named the source before it appeared.', 'It appeared after the kitten left.'], 1, 'The sound can be heard now; the animal’s identity is revealed later.'),
        reading('A scene list', '0:01 The screen shows a closed cupboard. A soft clink is heard.\n0:04 The door opens; two cups slide into view.', 'Choose a first caption that matches what is known at 0:01.', ['Two cups fall from the cupboard.', 'The door opens slowly.', 'Something clinks softly.'], 2, 'The source is still out of sight at the earlier time.'),
        speaking('Caption a hidden sound', 'Outside the classroom', 'A squeak is heard before a pupil wheels a trolley through the door.', 'Offer two captions: one before the trolley appears and one afterwards. Ask a partner what they can infer from each. Alone, say what the viewer knows at each moment.', 'Only the later caption may safely name what the viewer can now see.')
      ]),
      lesson('en-6-caption-time', 'Give the Reader a Second', 'Revise a caption after hearing from a test viewer.', 'I can balance timing, meaning and reading effort.', [
        listening('A test screening', 'The caption told me exactly why the door opened, but it took me so long to read that I missed the actor hiding a letter. A shorter caption would let my eyes return to the picture. Please keep the warning bell, though; it explains why she hurried.', 'What should the edit preserve?', ['The sound that explains the actor’s rush.', 'Every word of the long caption.', 'A description of the hidden letter.'], 0, 'The viewer specifically asks to keep the warning bell.'),
        reading('Two caption drafts', 'Scene: spectators are watching a runner. A whistle blows before the runner stops.\nA. The official at the end of the field blows a whistle loudly.\nB. A sharp whistle.', 'When might B work better?', ['When no sound is heard.', 'When the official gives a long speech.', 'When the viewer has little time to read before the runner moves.'], 2, 'The shorter caption signals the cue and lets eyes return to the action.'),
        shortDraft('Write to the caption editor', 'A viewer missed a child hiding a key while reading “The heavy wooden door at the end of the corridor slams loudly.” The sound makes the child jump.', 'Give a replacement caption. In a short email, explain what you kept, what you removed and how you would check it.', ['Offer a concise caption that retains the relevant sound.', 'Explain an editorial choice and propose a viewer test.'], 'Dear Sam, try “Door slams”. It keeps the sudden sound that makes the child jump. The corridor is already visible, so readers can look back at the key sooner. Show the edit to a new viewer and ask what the child did just after the noise.', 'Read the caption at the speed of the action. Could you still watch the key?')
      ])
    ],
    'en-6-autumn-timetable': [
      lesson('en-6-rail-order', 'Put the Messages in Order', 'Use times to reconstruct a journey that went wrong.', 'I can order events even when the messages reach me out of order.', [
        listening('A message arrives late', 'The message saying “The gate is open” reached my phone at ten. I ran down, but the gate was shut. My aunt had sent the message at nine, when she went through. The caretaker closed it at half past nine.', 'What happened second?', ['The message reached the phone.', 'The aunt passed through the gate.', 'The caretaker closed the gate.'], 2, 'The aunt went at nine, the gate closed at nine thirty, and the phone received the message at ten.'),
        reading('A station board', '08:40 The bus leaves the school.\n09:10 Kim posts a photo of the bus at school.\nPhoto details: taken 08:35.', 'Why does the late post fit the board?', ['The photo was taken before the bus left.', 'Posting the photo made the bus return.', 'The times are all for different days.'], 0, 'Taking a photo and sharing it are separate events.'),
        speaking('Reconstruct a mix-up', 'Three times', 'A parcel is packed at 2:00, collected at 2:30 and reported missing at 2:45 by someone looking on the old shelf.', 'Tell a partner the events in the order they happened. Answer one follow-up using “by the time”. Alone, retell them from the last event looking back.', 'Do your time words distinguish the event from the later report?')
      ]),
      lesson('en-6-rail-correction', 'Write Only What the Records Show', 'Draft a correction using two records with different limits.', 'I can distinguish a supported sequence from an unanswered question.', [
        listening('A railway volunteer', 'The timetable showed an eight o’clock train. In my report I wrote that it ran empty. Then I found the repair note: that train was cancelled. A timetable can tell me what was planned. It cannot tell me by itself what actually ran.', 'Which claim did the volunteer withdraw?', ['A train was planned for eight.', 'An empty train had run.', 'The repair note existed.'], 1, 'The timetable proves the plan; the repair note changes the account of what happened.'),
        reading('Two dated records', 'Poster printed Monday: a boat leaves at two on Friday.\nFriday harbour log: strong wind; no boats left between one and four.\nThere is no passenger list.', 'Which question remains open?', ['Was a two o’clock trip advertised?', 'Did a boat leave at two?', 'How many people intended to take the trip?'], 2, 'Neither record counts the people who wanted to travel.'),
        shortDraft('Correct the boat report', 'Old report: “The two o’clock boat left without any passengers.” Your audience has the report but no access to the poster or harbour log.', 'Write a correction in one or two paragraphs. Explain the plan, the actual event and one thing the sources cannot tell you.', ['Use the poster and the harbour log for different purposes.', 'Clearly identify the unsupported claim or remaining uncertainty.'], 'Monday’s poster advertised a two o’clock trip. However, the harbour log says no boats left during those hours on Friday because of the wind. Calling it an empty trip is misleading: the boat never left. We have no passenger list, so we cannot say how many people had hoped to go.', 'Can a reader tell what happened without having seen either record?')
      ])
    ],
    'en-6-autumn-interview': [
      lesson('en-6-voice-permission', 'Which Words May We Share?', 'Ask an interviewee what may go on a class noticeboard.', 'I can distinguish permission to listen from permission to publish.', [
        listening('After an interview', 'You can play the part where I explain how we made the costumes. Please leave out my story about the missing shoe; I promised my sister I would ask her first. You can tell your class that making a costume took us two weeks.', 'What can the class play now?', ['The account of making the costumes.', 'The missing-shoe story.', 'Anything the speaker said off the recording.'], 0, 'The speaker gives permission for the costume explanation and holds back the shoe story.'),
        reading('An interview card', 'Mae: You may write my advice in the school leaflet. If you want to include my name, please show me the page first.', 'The leaflet must be printed today and Mae is away. What fits her words?', ['Print her full name in large letters.', 'Use the advice without naming Mae.', 'Publish her entire interview.'], 1, 'She agreed to the advice. The separate condition applies to using her name.'),
        speaking('Check before sharing', 'A class display', 'Invent a harmless memory about a school play. Decide which part could appear on a class display.', 'Interview a partner. Ask what you may quote and whether you may include a name. Read your proposed line back. Alone, give two possible replies and adapt the line to each.', 'Repeat the agreed condition in your own words and let the speaker correct you.')
      ]),
      lesson('en-6-voice-context', 'One Sentence from a Long Interview', 'Introduce a quotation so it still carries the speaker’s meaning.', 'I can supply context and represent a speaker fairly.', [
        listening('A cut in a recording', 'I said “I hated rehearsing in the hall when it was empty. Once the chairs filled up, I loved it.” The cut version ended just after “hall”. It sounded as if I had disliked every rehearsal, which surprised my friends.', 'What meaning did the cut lose?', ['The name of the speaker’s friends.', 'The number of seats in the hall.', 'The speaker’s feeling changed with the audience.'], 2, 'Ending early removes the condition and the later change of feeling.'),
        reading('A sentence for an exhibit', 'Interview: “I never enjoyed running until my neighbour began keeping me company.”\nCaption draft: Pat never enjoyed running.', 'Which caption keeps Pat’s point?', ['Pat began to enjoy running with a neighbour.', 'Pat’s neighbour always disliked running.', 'Pat had to give up running.'], 0, 'The time word “until” introduces the part the draft loses.'),
        shortDraft('Edit the exhibit note', 'A pupil said: “The garden looked empty in winter until we found tiny tracks between the beds.” A label says “The pupil found the garden empty.” The pupil has agreed to an anonymous caption.', 'Write a replacement caption and a note to the editor explaining your change. Keep the pupil anonymous.', ['Represent both the first impression and the later discovery.', 'Explain how the change makes the anonymous caption fairer.'], 'A pupil first thought the winter garden was empty, then noticed small tracks between the beds.\n\nI have kept both moments because the discovery changes the meaning of the first impression. The revised label invites visitors to look closer without naming the speaker.', 'Would the speaker recognise the change of mind in your caption?')
      ])
    ],
    'en-6-spring-night-reader': [
      lesson('en-6-reader-motif', 'The Mug That Comes Back', 'Notice a repeated object and explain what changes around it.', 'I can use two details to explain how a story changes.', [
        listening('A reader remembers a mug', 'At the start he set out two mugs and drank alone. At the end I heard two spoons stirring. The writer never said his sister was home, but I went back to that first empty mug and suddenly it mattered.', 'What makes the second scene different?', ['The mugs are a new colour.', 'Somebody appears to be sharing the drink.', 'The boy has stopped using spoons.'], 1, 'Two spoons stirring contrast with drinking alone at the start.'),
        reading('The chair by the window', 'On Monday the new pupil stacked her books on the spare chair. On Friday she moved them to the floor when she saw Tom coming with his lunch.', 'What does the movement suggest?', ['She is making room for company.', 'She has finished every book.', 'Tom asked her to go home.'], 0, 'Clearing the chair reverses the earlier action as another pupil approaches.'),
        speaking('Make the object matter', 'A key at the start and end', 'A child first hides a key in a pocket. At the end, they place it in a friend’s hand.', 'Give two possible meanings for the change. Ask a partner what extra story detail would favour one reading. Alone, narrate one version and explain how a single detail could change it.', 'Support your reading by returning to the object in both scenes.')
      ]),
      lesson('en-6-reader-audience', 'Recommend It Without the Ending', 'Write a recommendation that gives one reader a reason to try a story.', 'I can adapt the same evidence to a reader’s interest.', [
        listening('Two people choose a story', 'I wanted to tell my brother who knocked in the last chapter. Then he said the fun was in working it out. I told him instead about the muddy footprints by the locked door. My aunt wanted to know whether the book would make her laugh, so I described the detective’s talking hat.', 'Why does the speaker choose different details?', ['The readers have different interests.', 'Only one reader is allowed to know the title.', 'The story has two separate endings.'], 0, 'The brother wants clues; the aunt wants to know about the humour.'),
        reading('A club shelf card', 'Two friends exchange notes without meeting. A folded paper bird appears with every reply. The story is quiet, funny in places, and slowly reveals who is writing.', 'Which detail best helps someone who enjoys collecting clues?', ['The book fits a small shelf.', 'The writer sometimes makes jokes.', 'A paper bird accompanies each reply.'], 2, 'The repeated bird is a detail the reader can follow while solving the mystery.'),
        shortDraft('Write two shelf notes', 'Recommend the paper-bird story to a mystery fan and to a reader who likes friendship stories.', 'Write two brief recommendations. Choose a different detail or a different reason for each reader. Leave the identity a surprise.', ['Tailor each recommendation to its intended reader.', 'Use story evidence without revealing the mystery.'], 'For mystery fans: keep an eye on the folded bird in every reply. Could a small change in its shape give the writer away?\n\nFor friendship readers: the friends grow closer through notes even though they cannot meet. See how much a reply can mean to someone who is waiting.', 'Swap the audience labels. If both notes still fit equally well, make one reason more specific.')
      ])
    ],
    'en-6-spring-lantern': [
      lesson('en-6-lantern-variable', 'Change One Thing', 'Compare two signal tests and find which one can answer a question.', 'I can design a fair comparison and explain a limitation.', [
        listening('A test with signal cards', 'Our yellow card was easy to spot when I stood near the window, but the blue card was hard to see from the back row. I was about to choose yellow. Then my partner reminded me I had moved. We tried both colours from the same chair.', 'Why try the colours again?', ['There were too few cards in the packet.', 'The window had been closed.', 'Distance changed along with colour.'], 2, 'A colour comparison needs the distance to stay the same.'),
        reading('Two plans', 'Question: Does a darker background make the signal clearer?\nPlan A: same cards, same reader, same distance; change the background.\nPlan B: move closer for the darker background and use bigger cards.', 'Which feature of A makes the answer clearer?', ['It makes all signals easy.', 'It changes only the feature in the question.', 'It uses a new reader each time.'], 1, 'In B, a result could come from size or distance instead of the background.'),
        speaking('Plan a fair trial', 'The card signal', 'Choose to test either letter size or distance. Your partner has one minute to set up your test.', 'Explain what will change, what will stay the same and what result to count. Invite your partner to point out a possible problem. Alone, challenge your own instructions aloud.', 'Could another pair repeat the comparison from your instructions?')
      ]),
      lesson('en-6-lantern-procedure', 'Instructions Someone Can Test', 'Edit a procedure so a second pair can repeat a trial.', 'I can specify a measurement and describe what a result would mean.', [
        listening('Two teams compare notes', 'Both teams wrote “Stand back a bit”. Our team took two steps; the other team crossed the whole room. Their readers missed more letters. We marked a line five metres from the sign and asked everyone to try again.', 'Which change makes the teams’ results easier to compare?', ['Using the same marked distance.', 'Letting each team choose a colour.', 'Giving one team more letters.'], 0, 'The line replaces two different meanings of “a bit”.'),
        reading('A draft method', 'Stand three metres away. Your partner holds up five different letters. Count the letters you name correctly. Change the background and repeat. Record both scores out of five.', 'What does a score of four mean here?', ['Four readers joined in.', 'Four metres away was best.', 'The reader identified four of the five letters.'], 2, 'The method states what is counted and how many chances each reader has.'),
        shortDraft('Make a repeatable method', 'A class wants to compare small and large letters. The draft says “Stand across the room, try both sizes and see which is best.”', 'Rewrite the method as a short set of instructions. Include a fixed distance, a way to count results and one limit on your conclusion.', ['Specify a repeatable distance and comparison using the same scoring rule.', 'State what the result can show and one limit.'], 'Mark a line four metres from the board. Show five small letters, then five large letters, for the same time each. Write how many the reader names correctly each time. This tests one reader at four metres; other distances or readers may give different results.', 'Hand the method to someone new. Which decision would they still have to guess?')
      ])
    ],
    'en-6-spring-open-day': [
      lesson('en-6-open-compare', 'Two Ways Into the Science Room', 'Practise comparing and speculating before the timed photo task.', 'I can compare two scenes directly and give a reason for a suggestion.', [
        listening('An open-day visitor', 'With the whole class watching the demonstration, I could see the big reaction but could not stop the guide to ask why. At the small table I missed the big moment. I did get to repeat the test myself, which helped me understand it.', 'What advantage did the small table have for this visitor?', ['A larger reaction.', 'A chance to try the test again.', 'A demonstration that ended earlier.'], 1, 'Repeating the test helped the visitor understand it.'),
        reading('Two scenes in words', 'Scene A: a guide holds a tall model above a crowd. Pupils at the back stand on tiptoe.\nScene B: three pupils turn parts of a small model at a table while the guide sits beside them.', 'Which comparison uses a visible clue from both scenes?', ['Both groups must know all the answers.', 'Nobody in either group can see a model.', 'The high model serves a crowd; the table model lets a small group explore.'], 2, 'The height, crowd and pupils turning parts support the comparison.'),
        speaking('Give a one-minute comparison', 'A visiting class', 'Use the two scenes above. Choose either a nervous visitor or a visitor who learns by testing.', 'Compare the groups directly. Say what your visitor might find easier in each, using one detail from each scene. Give your partner a turn to question one inference. Alone, give the comparison aloud and then question it.', 'Check for a comparison, a visible detail and language such as “might” for an inference.')
      ]),
      lesson('en-6-open-plan', 'Plan Two Different Pieces', 'Plan a teacher’s essay and a visitor’s article before independent writing.', 'I can adapt evidence, organisation and tone to two different readers.', [
        listening('At the planning desk', 'My first plan gave a balanced argument about whether our school needs a guide. I was about to copy it for the visitor magazine. Then I realised a family turning up on Saturday would need a starting point, an example and a reason to join in.', 'Why does the second plan need changing?', ['The second reader needs useful information for a visit.', 'The first argument had to be longer.', 'The school has cancelled Saturday.'], 0, 'A visiting family reads with a different purpose from a teacher assessing an argument.'),
        reading('Prompt cards', 'Essay for a teacher: Should pupils run the tour? Consider confidence, local knowledge and one idea of your own.\nArticle for families: Help a visitor choose a first stop.', 'Where does “Try the magnet table beside the hall entrance” fit most naturally?', ['As proof that all pupils are confident.', 'As practical direction in the family article.', 'As the whole conclusion to the essay.'], 1, 'The specific direction helps a family act on the article.'),
        shortDraft('Sketch two plans, then try two openings', 'An open day will offer a pupil-led tour, a map and a question desk. A teacher wants your opinion; a family wants help choosing.', 'For the essay, outline two given ideas and an idea of your own. For the article, choose a first stop and a detail to bring it to life. Draft one opening for each reader.', ['Give the essay a position and three distinct lines of reasoning.', 'Give the family article a concrete opening that serves a visitor.'], 'Essay plan: confidence; knowing the building; training guides to handle surprises. Opening: Pupils can guide guests well if they practise responding to questions they did not expect.\n\nArticle plan: start at the desk; a pupil pins coloured routes to a map. Opening: Before choosing a corridor, look for the bright pins by the front door.', 'Read each opening on its own. Could a reader guess who it is for?')
      ])
    ],
    'en-6-spring-publishing': [
      lesson('en-6-publish-feedback', 'Find the Edit a Reader Needs', 'Use a real reader’s question to identify one revision after the checkpoint.', 'I can turn feedback on a draft into a specific edit.', [
        listening('At the editing table', 'My reader liked my opening but said she could not get from the entrance to the hall using my guide. I nearly added another description of the door. Then I asked where she got stuck. It was the turn just after the stairs.', 'Which edit would solve the reader’s problem?', ['A description of the door handle.', 'A longer introduction.', 'A direction at the turn after the stairs.'], 2, 'The follow-up locates the actual point of difficulty.'),
        reading('A guide and a note', 'Guide: Leave the hall and meet us by the tree.\nReader: I can see three trees from the hall. Is it the one beside the bike rack?', 'Which edit answers the question?', ['Meet at the tree beside the bike rack.', 'Trees are good meeting places.', 'Please arrive as soon as possible.'], 0, 'A visible landmark identifies one tree among several.'),
        speaking('Interview a reader', 'Bring a checkpoint draft or use the tree guide', 'Choose one line a new reader might struggle to follow.', 'Let a partner try it, then ask where it became confusing. Suggest an edit and ask what they would do now. Alone, imagine two interpretations and make the intended one clearer.', 'Record the exact question that led to your edit.')
      ]),
      lesson('en-6-publish-retest', 'Did the Revision Work?', 'Compare an old and a revised paragraph using a new reader task.', 'I can test whether my edit made a difference and explain the evidence.', [
        listening('A second reader', 'I showed my rewritten club invitation to my brother and asked if he liked it. He said yes. That did not tell me whether the time was clear, so I asked when he would leave home. His answer showed he had spotted the new start time.', 'Which question gave useful evidence?', ['Whether he liked the invitation.', 'When he would leave home.', 'Whether he preferred blue paper.'], 1, 'His planned action showed whether he had understood the time.'),
        reading('Two invitations', 'Draft A: Meet at the field after lunch.\nDraft B: Meet by the small goal at 1:20. Bring your drawing book.\nA new reader points to the main gate on a map.', 'What still needs checking?', ['Whether a drawing book fits in a bag.', 'Whether 1:20 is after noon.', 'Whether the reader can locate the small goal.'], 2, 'The reader’s action shows a possible problem with location.'),
        shortDraft('Show the effect of one revision', 'Use one of your earlier pieces or improve Draft B for a visitor who knows only the main gate. Keep your first wording.', 'Write the revised passage and a short editor’s note. Give a reader a question or action that tests your change. Report their answer if available, or say what evidence you would look for.', ['Make a specific change for the intended reader.', 'Explain how a reader’s response would show whether the edit worked.'], 'From the main gate, turn left and follow the white line to the small goal. Meet there at 1:20 with your drawing book.\n\nI added a route from the place the visitor recognises. I would give a new reader the map and ask them to trace the route. I would watch where they turn, rather than asking if the sentence sounds nice.', 'Could a different reader try your test without seeing your editor’s note?')
      ])
    ],
  };

  return anchors.flatMap(anchor => [
    ...workshops[anchor.id].map((workshop, offset) => ({
      ...workshop, grade: anchor.grade, term: anchor.term,
      coverLessonId: anchor.id, unit: anchor.unit - 2 + offset
    })),
    anchor
  ]);
});
