/* Original Grade 3 and Grade 4 English Harbour materials. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnglishRoadmapMiddle = factory();
})(globalThis, function () {
  'use strict';

  function listening(audioLabel, audio, instruction, options, answer, feedback) {
    return {kind: 'listening', title: 'Listen closely', audioLabel, audio, instruction, options, answer, feedback};
  }

  function reading(materialLabel, material, instruction, options, answer, feedback) {
    return {kind: 'reading', title: 'Read and decide', materialLabel, material, instruction, options, answer, feedback};
  }

  function speaking(title, instruction, material, feedback, observe) {
    return {kind: 'speaking', title, instruction, materialLabel: 'Partner card', material, feedback, observe};
  }

  function writing(title, instruction, materialLabel, material, criteria, example, feedback, wordLimit) {
    return {kind: 'writing', title, instruction, materialLabel, material, response: 'Write in your own words…',
      review: {criteria, example}, feedback, ...(wordLimit ? {wordLimit} : {})};
  }

  // The B1 photograph is NASA mission image ISS059-E-006475, locally encoded as WebP.
  // https://www.nasa.gov/image-article/astronauts-anne-mcclain-david-saint-jacques-prepare-enjoy-pizzas/
  const bell = "Mina's part in the school play lasted three seconds. When the clock in the story reached midnight, she rang a silver bell behind the curtain. She practised alone because nobody else needed to learn how to ring a bell.\n\nOn Friday she reached under the bench and closed her hand around an empty string. She looked inside every box. The play had already started. From her hiding place she could see Ollie, who played the sleepy king. His silver crown was too big. Every time he leaned forward, he pushed it back up.\n\nThe king lay down. Mina picked up two metal cups and tapped them together twelve times. At the last tap Ollie sat up so quickly that his crown fell over his eyes. The audience laughed. He lifted it just enough to look out and said his next line. Nobody missed the bell.\n\nThe next morning Mina found it in the king's box. She put it back under the bench. Then she left the cups there too.";
  const townBook = "When a branch fell across the path to Fern Pool, our class wanted to carry it away. I took a photograph so I could show the ranger how untidy the place looked. She noticed something I hadn't seen. A group of children were sitting along the branch to draw the pool. Behind them, there was room for people to walk past.\n\nI returned on a wet morning. Water had spread across the only space beside the branch, and a man with a pushchair had turned round. In my first photograph that space had looked enormous. I wrote the time and the weather under each photograph and put them side by side in our class book. A week later the ranger moved one end of the branch away from the path. You can still sit on it. We now leave several blank pages after each entry in the book. You never know what the next visitor will notice.";
  const windowStory = "Leo came to the old station with a large notebook. For the first time in many years, the waiting room was open. The town wanted ideas for its future. As editor of his class magazine, Leo was going to find out what people wanted. He had already chosen his headline: A Café for the Station. Everybody liked cake.\n\nAn old woman stood in the middle of the room with her eyes closed. Leo asked what sort of café she would like. She opened one eye. 'Would I be allowed to sit here without buying anything?' she asked. His list of questions didn't have a place for that answer. He wrote it down the side of the page.\n\nAt the far end a boy was moving his hands along a dusty wall. He had found some lines in the wood. Each line had a name and a number beside it. Families used to measure children's height here while they were waiting for trains. Leo had planned to take a picture of the front door, but he held his notebook beside the lines so that the numbers would show up in the photograph.\n\nAt home he tried his headline above the picture. It looked like a story about another building. He wrote a new one and asked his sister to read the page. 'But which idea won?' she asked. He had forgotten to say. He added the date of the next meeting. This time, when he went to cover the meeting, the first page of his notebook was empty.";
  const ribbon = "When Mo found the parcel on the doorstep, he thought his aunt had sent the red boots she had promised. Inside were two small paper boats and a piece of blue ribbon. On the back of the ribbon his aunt had drawn a bridge. Mo put the boats away. He had wanted something he could actually use.\n\nOn Saturday the rain stopped. Mo went down to the bridge with his younger cousin. The water below looked quite still. His cousin threw in a leaf. It stayed near the bank. Then a second leaf, farther out, went racing under the bridge. Mo ran home and brought back the boats and the ribbon. He tied the ribbon around a post where they could stand well back from the edge.\n\nTheir first boat turned round and came back. They cheered louder than if it had finished the race. It could go again. Later, Mo drew a little map of the two bits of water on the back of the parcel paper. When his aunt finally brought the boots, there were boats all over the kitchen table. He asked her to stay until the rain stopped.";
  const drawer = "At our first lunch meeting, the new writing club seemed to have a very simple job. We would fill the empty glass case beside the office with stories. There was space for four sheets of paper. Most visitors would pass it on their way to somewhere else.\n\nI brought in a mystery with a beautiful first page. Jo brought in a story about an umbrella. It ended halfway down the page. My first thought was that Jo hadn't tried very hard. While I was finding smaller letters for my last three paragraphs, Jo took both stories downstairs. A group waiting for the office began to read. A boy finished the umbrella story just as the office door opened. On his way out he looked at the last line again and laughed. My mystery was still on its first sheet when his turn came.\n\nAll afternoon I wondered what the boy had found so funny. I took Jo's sheet home. In the last line, the reader discovers that the person borrowing the umbrella is the same person who lost it years ago. You could go back and find two tiny clues near the beginning. I hadn't seen them in my rush to count the lines.\n\nThe next week we met in an empty classroom. Jo asked whether the mystery could appear in parts. I said I'd rather write another ending, one that would fit the space. We tried both. My new ending sounded as if the detective had caught a train before he had finished his work. We put the first part in the case with a question under it and a drawer for answers. By Friday there were six different guesses in the drawer. I kept the sheet with my hurried ending on it. When I'm tempted to cut a page just to make it short, I like to read it again.";

  return [
    {
      id: 'en-g3-t1-ferry', grade: 3, term: 1, unit: 1, title: 'Which Ferry Are We Catching?',
      summary: 'Rebuild a trip after the timetable changes, then explain the plan to a friend.',
      goal: 'I can distinguish an old plan from a new one and help a friend act on the change.',
      steps: [
        listening('Message from the trip leader',
          "The ferry office has just called. The boat we booked isn't running on Saturday morning. I asked about the next boat at eleven, but we'd miss the island walk. So we're going on Sunday instead, on the nine o'clock boat. Keep Saturday's tickets. The office will accept them. I'll let the island guide know.",
          'What should someone who booked the trip do?',
          ['Change their ticket at the office on Saturday.', 'Use the same ticket for an early Sunday crossing.', 'Get a later Saturday boat and meet the guide there.'], 1,
          'The eleven o’clock boat was considered and rejected. The leader settles on Sunday at nine and explains that the old tickets will work.'),
        reading('Island walk · notice at the pier',
          'Walkers with return boat tickets can collect a free map from the island café. Collect yours before joining the guide. The café is closed when the walk ends. Extra maps cost one coin.',
          'What must a walker do to get a free map?', ['Ask the guide to bring it on the walk.', 'Pay a coin when the walk finishes.', 'Show a return ticket at the café before the walk.'], 2,
          'A return ticket gets one free map. The café closes before the walkers return.'),
        speaking('Work out a meeting place', 'Invite a partner to meet before the boat leaves. Ask one question, listen to the answer and agree on a place.',
          'Traveller A has a heavy bag and wants to sit down. Traveller B wants to buy breakfast. There is a bench by the ticket desk and a café with seats across the road. You have fifteen minutes.',
          'Can each of you explain where to meet and how that choice helps the other traveller?', '观察是否听取同伴的需求后改变或补充约定；记录需要哪一级提示。'),
        writing('Send the new plan', 'Reply to Kim in 70–100 words. Explain the changes clearly enough for Kim to join you.',
          'A message from Kim', 'I put our ferry trip in my Saturday diary. Is that still right? Do I need another ticket? Where shall we meet and what can we do when we arrive?',
          ['Give the new crossing as Sunday at nine.', 'Tell Kim the original ticket will work.', 'Offer a clear meeting place and a plausible activity after arrival.'],
          'Hi Kim, put the trip under Sunday instead. Our boat leaves at nine, so how about meeting on the bench next to the ticket desk at a quarter to nine? Keep the ticket you already have. We can use it on Sunday. On the island we could get a map from the café and choose somewhere to have lunch after our walk. I’ll look out for you by the desk. See you there!',
          'Cover the original message and read your reply aloud. If Kim still has to ask which day or which ticket, edit that part first.', [70, 100])
      ]
    },
    {
      id: 'en-g3-t1-bell', grade: 3, term: 1, unit: 2, title: 'The Bell Behind the Curtain',
      summary: 'Follow a problem backstage and tell how a small action changed a performance.',
      goal: 'I can keep events in order and show what a character learns through an action.',
      steps: [
        listening('A stage helper remembers',
          "I was holding the paper moon high above the stage when the string slipped. I thought I'd ruined the whole scene. The girl playing the baker looked up and said, 'The moon's coming down for a loaf!' Everyone laughed. I still check the string twice now, but when I think of that night, it's her quick answer I remember.",
          'What impressed the helper most?', ['The baker made a mistake seem part of the play.', 'The audience helped fix a broken string.', 'A second check kept the moon above the stage.'], 0,
          'The helper remembers the baker turning the falling moon into a joke. Checking the string is a habit the helper formed later.'),
        reading('Backstage story', bell, 'Why does Mina leave the cups under the bench at the end?',
          ['She hopes Ollie will ring them in the next show.', 'She has found a second way to do her job.', 'She thinks they sound more like a clock than the bell.'], 1,
          'The cups let the scene continue when the bell was missing. Keeping both shows she wants a spare plan.'),
        reading('The king on stage', 'The king lay down. Mina tapped the cups. At the last tap Ollie sat up so quickly that his crown fell over his eyes. The audience laughed. He lifted it just enough to look out and said his next line.',
          'What happened immediately before the audience laughed?', ['Ollie moved his crown so he could see.', 'Mina looked for two cups.', 'Ollie’s crown slid over his eyes.'], 2, 'The crown fell as Ollie sat up. He lifted it after the audience laughed.'),
        speaking('Tell the other side', 'Tell the story as Ollie in four or five connected sentences. Your partner should interrupt once to ask what you saw or heard. Reply in character.',
          'Think about where Ollie was standing. Which part of Mina’s search could he have known about? Swap roles and retell a different stage accident.',
          'Notice which details a person on stage could actually see or hear.', '看孩子是否分清两个人物知道的信息，并回应提问。'),
        { examWriting: 'B1', ...writing('Write a backstage story', 'Write about 100 words for a school story page. Start with the line on the card. Make up an event, a solution and an ending that shows how someone feels.',
          'Opening line', 'As the curtain went up, I realised one thing was missing.',
          ['Begin with the supplied opening and develop a missing object or person.', 'Link the problem to a believable response.', 'Give the reader a clear outcome and a sign of someone’s feelings.'],
          'As the curtain went up, I realised one thing was missing. The actor playing the queen had left her letter on my chair. I could see her hand reaching into an empty pocket. I folded the letter into a paper bird and sent it past the curtain. It landed at her feet. “News from my brother!” she cried, picking it up. She read every word as if a bird always brought her letters. At the end she drew a tiny pair of wings on the page and gave it back to me. I still keep it in my desk.',
          'Circle your time words. If the reader has to guess when an action happens, move it or add one useful link.') }
      ]
    },
    {
      id: 'en-g3-t1-seeds', grade: 3, term: 1, unit: 3, title: 'The Seed Drawer',
      summary: 'Learn how a seed exchange works and show a new reader how to join in.',
      goal: 'I can explain a process and decide which detail a beginner needs.',
      steps: [
        listening('Interview with a seed helper',
          "At first we wrote just the plant names on the packets. Children kept asking what the plants looked like. We put up pictures, but then another problem appeared. Children were taking handfuls because they didn't know how many seeds to plant. Now each packet holds enough for one small pot. The pictures are still up, and people can always come back for another packet.",
          'Which problem did the smaller packets solve?', ['People could not recognise the plants.', 'The seed pictures took up too much space.', 'People were unsure how many seeds to use.'], 2,
          'The pictures helped people recognise the plants. Packing for one pot answered the later question about quantity.'),
        reading('How our seed exchange works',
          'You can borrow seeds from our library even if you have never grown a plant. Choose one packet and enter its number in the drawer book. The number helps the team find your packet again if you have a question. Plant the seeds at home or in a pot at school. When the plant makes seeds, you can bring some back. Sometimes a plant makes no seeds. In that case, tell the helpers what happened. A short note about a pot that failed is useful too.',
          'Why would a helper value a note about a plant that made no seeds?', ['It gives the exchange information about a growing attempt.', 'It excuses the grower from writing down a packet number.', 'It lets the helper promise a better result next time.'], 0,
          'The exchange asks for news even when there are no seeds to return. Growers can contribute what they noticed.'),
        speaking('Run the seed desk', 'Take turns as a visitor and a helper. Give an explanation and then answer a question you have not seen.',
          'The visitor has room for one pot and is worried about getting it wrong. The helper has a drawer book and small packets. Ask what might happen if no seeds grow.',
          'A visitor should leave knowing one action to take now and what to do if something goes wrong.', '观察能否把读到的规则应用到访客新增的问题，而非照读说明。'),
        writing('Introduce an exchange', 'Write an article of about 100 words for younger readers. Tell them what they can take, what to do first and how they can help later.',
          'School magazine call', 'Something to try at lunchtime! Introduce the seed exchange. Explain one thing a nervous first-time grower might ask.',
          ['Identify what a visitor can take and how to record it.', 'Explain how to contribute later, including what to do if there are no seeds.', 'Address a new grower directly or use clear, welcoming language.'],
          'There is a garden waiting in the library drawer! You can take a small packet of seeds for one pot. Before you go, write the packet number in the drawer book so a helper can answer questions about it. When your plant makes seeds, bring a few back for the next grower. Worried about an empty pot? You can still help. Tell someone what happened. A note from a grower is something everyone can learn from, even when there is nothing green to show.',
          'Read your opening to someone unfamiliar with the exchange. Replace one word or instruction they find confusing.'),
        {
          writingPractice: true, kind: 'writing', examWriting: 'B1',
          title: "Reply to a worried grower",
          instruction: "Write a friendly email of about 100 words. Reply to all four points in the message.",
          materialLabel: "Email from Noor",
          material: "Hi!\nI borrowed seeds for the first time and nothing has appeared yet. Did this ever happen to you?\n[Tell Noor.]\n\nWhat should I try next?\n[Suggest something.]\n\nCould we look at the pot together?\n[Suggest when.]\n\nI have lost the packet. How can I find out which seeds I borrowed?\n[Explain about the packet number in the drawer book.]\n\nThanks,\nNoor",
          response: "Hi Noor, …",
          review: {
            criteria: [
              "React to Noor’s experience or answer whether this has happened to you.",
              "Suggest one reasonable next step for the pot.",
              "Respond to the idea of meeting and give a usable time or alternative.",
              "Explain that the packet number in the drawer book can help identify the seeds."
            ],
            example: "Hi Noor, I know how you feel. I once checked my pot every morning for a week before the first green tip appeared. Try finding out how long these seeds usually take before you change anything. I would love to see your pot. Could you bring it to the library at lunchtime on Friday? We can look at the number you wrote in the drawer book and ask a helper which seeds were in that packet. Then we can make a little sign for the pot together, so you will not have to remember the name. See you soon, Ash"
          },
          feedback: "Read your letter as Noor. Which of her questions would she still need to ask?",
          observe: "三年级约100词作为篇幅参考；请核对来信的四个意思，接受合情理的不同建议。"
        }
      ]
    },
    {
      id: 'en-g3-t1-path', grade: 3, term: 1, unit: 4, checkpoint: 'B1 progress check', title: 'A New Look at Fern Pool',
      summary: 'Use a fresh account and interview to check how independently you can explain a decision.',
      goal: 'I can follow a change of mind and take part in a discussion about a shared place.',
      steps: [
        listening('Visitor interview',
          "I went to Fern Pool for the birds. My brother had lent me his camera and I wanted a photo for my wall. I waited under the trees, but all the birds were on the other side. Across the path a child was watching a line of ants carry tiny pieces of leaf. After ten minutes with her I'd forgotten about the birds. The camera went home empty. I didn't, though. I had a story for my brother.",
          'How did the visitor feel about the visit by the end?', ['Sorry to have spent so long under the trees.', 'Pleased to have discovered something unexpected.', 'Eager to return with a more suitable camera.'], 1,
          'The empty camera contrasts with the story the visitor took home. Watching the ants changed what made the visit worthwhile.'),
        reading('From the Fern Pool book', townBook, 'Why does the class now leave blank pages?',
          ['It wants to collect drawings to replace the photographs.', 'The ranger needs space to describe the work she does.', 'Another visit can reveal something the first visitor missed.'], 2,
          'The wet-day visit changed the writer’s view of the path. Leaving space lets future observations change the record again.'),
        speaking('Plan a visitor stop', 'Compare two possible places for a visitor stop. Ask a partner for a reason, respond with your own view and try to agree.',
          'A bench by the pool has a view but very little shade. A seat under the trees stays cool but is farther from the water. Imagine a family stopping for a short break.',
          'Remember one thing your partner said that affected your final choice.', '分别记录能否解释两种选择、听取理由和共同决定。换到新场地时再看是否还需要问句提示。'),
        writing('Answer the visitor', 'Write an email of about 100 words. Reply to all four notes from a friend who has never been to Fern Pool.',
          'An email from Kit', 'Could I come on your next walk? [React.] Would it be better to bring a notebook or a camera? [Choose and explain.] I can’t stay all afternoon. [Suggest a short plan.] What should I look for? [Give an idea.]',
          ['React to the invitation request and select a notebook or a camera with a reason.', 'Suggest a plan that fits a short visit.', 'Name something Kit could look for and make the email easy to follow.'],
          'Hi Kit, I’d love it if you came along. I’d take a notebook because you could draw what you see and add a few words about the weather. We could go straight to the water, spend twenty minutes there and walk back to the gate together. That should leave you plenty of time to get home. Look under the trees on the way. There may be small things moving along the ground even if the birds have all flown off. I wonder what you will notice first!',
          'Save the first version. Ask a reader which note was hardest to find. Improve just that part and try a different invitation another day.')
      ]
    },
    {
      id: 'en-g3-t2-notebook', grade: 3, term: 2, unit: 1, title: 'A Reporter’s Empty Page',
      summary: 'Follow an interview past the first question and find what makes a reporter change his approach.',
      goal: 'I can connect details from different paragraphs and ask a question that follows an answer.',
      steps: [
        listening('A young interviewer',
          "My first question for the train driver was about speed. He said the best part of his day actually came when his train wasn't moving. I almost went on to my next question about engines. Instead, I asked him what happened when he stopped. He told me about a small boy on a platform who waved with both arms every Tuesday. That answer became the first line of my article.",
          'Why did the interviewer get a detail worth writing about?', ['The driver had read the list of questions before the interview.', 'The interviewer followed an unexpected part of an answer.', 'The boy on the platform explained why he liked trains.'], 1,
          'The surprising remark about stopping led to the follow-up. The prepared question about engines would have taken the conversation elsewhere.'),
        reading('A new use for the station', windowStory, 'Why does the writer mention the empty first page at the end?',
          ['Leo expects the meeting to be too short for a full report.', 'Leo has decided that pictures can tell the whole story.', 'Leo wants to discover the story before deciding what to write.'], 2,
          'At the start Leo already has a headline. The question in the margin and the unexpected photograph show why he changes his method.'),
        speaking('Interview without a script', 'One partner invents a memory of a bus stop or waiting room. The reporter asks a first question, listens, then asks about a detail in the answer. Swap roles.',
          'Choose a noise, an object or an unexpected meeting as a starting point. The reporter should be able to tell the group one detail they could not have predicted.',
          'Ask your partner which follow-up made it easiest to tell the rest of the story.', '看追问是否接续对方刚提到的信息。可以使用虚构经历。'),
        writing('File the report', 'Write an article of about 100 words for the school magazine. Introduce the waiting room, describe two discoveries and explain what readers can do next.',
          'Reporter’s brief', 'The old station has opened its waiting room. The town has asked for ideas and will hold another meeting. Use the account you read. You may invent the next meeting time.',
          ['Introduce the purpose of opening the waiting room.', 'Use two accurate and distinct details from Leo’s visit.', 'Give readers a relevant next action in a coherent article.'],
          'What should happen to the old waiting room? The town is asking us. One visitor wondered if people could sit inside without having to buy a drink. Another found something worth keeping on the wall. There are lines where families once measured how tall their children were. Before choosing paint or chairs, why not look for a detail someone else might have missed? The next town meeting is a chance to share your idea. You could even draw what the room would look like with your change.',
          'Underline the two discoveries. Replace any sentence that merely lists an object with one that explains why a visitor cared.')
      ]
    },
    {
      id: 'en-g3-t2-sound', grade: 3, term: 2, unit: 2, title: 'Build a Sound Trail',
      summary: 'Connect ideas across a missing sentence and negotiate how to introduce an unfamiliar place.',
      goal: 'I can follow a contrast across sentences and make a decision with another speaker.',
      steps: [
        listening('The trail designer',
          "When we tested the sound trail, the loudest stop was near a lorry gate. Everyone found it easily. The quiet stop was by a wooden fence. We nearly dropped that one because it took so long to notice anything. Then one visitor asked why everyone had gone silent. A moment later she heard a tiny tapping behind the wood. It was the first time the whole group had stopped talking at once. That convinced me to keep it.",
          'Why did the designer keep the stop by the fence?', ['It changed the way the group listened together.', 'Its tapping was easier to hear than the lorries.', 'It was the only stop the visitors could find alone.'], 0,
          'The quiet sound made the group pause and listen. At first its quietness had seemed a reason to remove the stop.'),
        listening('Nell and Sol check the route',
          "Sol, I would begin the walk by the clock. It is the one place everyone knows. What do you think?\n\nI can see your point, Nell, but somebody who arrives late could miss the group. The ticket desk has a helper who could tell them where we went.\n\nThat might work, Sol. The clock can still be our first listening stop.\n\nGood idea, Nell. Let's ask the helper if we can leave a route card on the desk.",
          'What do Nell and Sol agree to do?', ['Replace the clock with the ticket desk as a listening stop.', 'Ask about leaving information for late arrivals at the ticket desk.', 'Ask the helper to bring late arrivals to the clock.'], 1,
          'Nell keeps the clock as a listening stop. Sol’s idea of using the desk leads them to ask about leaving a route card.'),
        reading('How we tested the labels',
          'Our first trail labels included the names of every sound. Visitors hurried past, reading out each name. We asked a second group to try the trail with blank labels. [ … ] They listened for longer but could not tell where one stop ended and another began. For the last test we used labels with questions. “Can you hear a sound that repeats?” was one of them.',
          'Which sentence belongs in the gap?', ['Everyone decided to finish the walk another day.', 'This time there was a different difficulty.', 'That was why we made the names even larger.'], 1,
          '“This time” moves to the second trial. The sentence after the gap gives the new difficulty.'),
        speaking('Choose three trail stops', 'Discuss the three places. Suggest the best starting place, invite a different suggestion and agree where to finish. Then explain the choice together.',
          'The pond has soft splashes and very little room. A metal bridge makes a different sound when each person crosses. The clock square is spacious but busy. Your group includes a visitor who walks slowly.',
          'Did the slower visitor’s needs change your route? Give one point from each speaker.', '记录有没有比较选择、回应异议、共同决定；单方面说完三条建议不代表已互动。'),
        writing('Invite a sound hunter', 'Write an email of about 100 words. Answer Lou’s questions and pass on the new meeting arrangement.',
          'Lou’s email', 'A sound walk sounds strange! Why should I try it? Which stop would you show me first? Can we meet at the pond? [The path to the pond is closed. Suggest another place.] Should I bring anything?',
          ['Explain the appeal of a sound walk and choose a first stop.', 'Explain the closed pond path and propose a usable alternative meeting place.', 'Answer the question about what to bring in a friendly reply.'],
          'Hi Lou, it felt strange to me too until I heard how different our footsteps sounded on the metal bridge. Let’s make that our first stop. Listening with someone else is fun because we usually notice different things. We can’t meet at the pond this time because the path is closed. Could you wait by the clock in the square instead? Bring a pencil if you want to draw a map of the sounds. You won’t need a recorder. I’ll bring the paper. See you on the trail!',
          'Read the reply as Lou. Make one edit if an idea sounds interesting but still leaves Lou unsure what to do.')
      ]
    },
    {
      id: 'en-g3-t2-boats', grade: 3, term: 2, unit: 3, title: 'Two Paper Boats',
      summary: 'Notice a clue in a story ending and shape a magazine contribution for a particular reader.',
      goal: 'I can explain a character’s change of mind and build a clear ending of my own.',
      steps: [
        listening('A magazine editor on endings',
          "Last month a story ended with a girl winning a race. The writer then added three lines to explain how happy she felt. I asked her what the girl did with the medal. She said the girl put it beside her grandfather's old running shoes. We tried ending the story there. The readers could work out the feeling for themselves, and they asked who had owned the shoes.",
          'Why did the editor prefer the new ending?', ['The race results were easier to understand.', 'It told the readers everything about the grandfather.', 'An action helped readers understand the girl’s feelings.'], 2,
          'Putting the medal by the shoes gave the readers a clue. The editor wanted to leave room for them to think.'),
        reading('The parcel on the step', ribbon, 'What does Mo’s final invitation tell us?', ['He wants his aunt to see what the boats have come to mean to him.', 'He thinks he needs his aunt to show him how to wear the boots.', 'He wants his aunt to replace the boats that disappeared under the bridge.'], 0,
          'Mo has filled the table with boats. Asking his aunt to stay until the rain stops suggests he wants to share the discovery with her.'),
        speaking('Tell the aunt', 'Mo wants to tell his aunt about the first race. Speak as Mo. Your partner asks what surprised you and whether you would change the boat.',
          'Tell the events in your own order. Explain why a boat coming back might be a good thing. Your partner may offer a different explanation.',
          'Which part of your answer depended on your partner’s question?', '看能否用连续话语说明经过，追问以后调整叙述或解释理由。'),
        { examWriting: 'B1', ...writing('Write for the rainy-day issue', 'Write about 100 words. Choose one task. When you revise, focus on what your last sentence does for the reader.',
          'Two calls for contributions', 'ARTICLE: What could someone make on a wet afternoon? Say what it is, how to get started and why you recommend it.\n\nSTORY: Begin “There was a tiny mark on the back of the box.” Use the mark in what happens next and give the story an ending.',
          ['Complete one chosen genre: article or story.', 'For the article, explain an activity, how to begin and its appeal. For the story, use the opening, develop the mark as a clue and resolve an event.', 'Connect ideas clearly and use an ending that fits the chosen piece.'],
          'There was a tiny mark on the back of the box. At first I thought it was dirt. Then I saw a second little arrow on the shelf. I followed the arrows round the classroom until I reached our tallest cupboard. Underneath it was a flat parcel. I pulled it out and found a picture of our class, but with one face missing. Our teacher handed me a pencil. It was my first rainy afternoon at that school. Now, on the classroom wall, I am standing beside everyone else.',
          'For an article, check whether a reader can actually begin. For a story, read the first and last lines together and see what has changed.') },
        {
          writingPractice: true, kind: 'writing', examWriting: 'B1',
          title: "The message in the boat",
          instruction: "Write a story of about 100 words. Begin with the opening line. Show how the note changes what someone does.",
          materialLabel: "The magazine’s opening line",
          material: "“The paper boat stopped beside my shoe.”\nThe boat is carrying a note. Write for the school story magazine. Choose who sent the note, what it says and how your narrator responds.",
          response: "The paper boat stopped beside my shoe. …",
          review: {
            criteria: [
              "Begin with the supplied opening line.",
              "Make the note and its meaning clear.",
              "Show how the narrator acts because of the note, and give the story an ending."
            ],
            example: "The paper boat stopped beside my shoe. Inside, in tiny writing, someone had asked, “Have you seen my yellow duck?” I looked along the gutter. A patch of yellow was stuck under the drain cover. I usually hurried home through that street, but today I fetched a long twig. A small boy watched as I pulled the toy out. He had made six boats and sent them down six different streets. We sat on the step drying the duck with my scarf. Then we wrote “Found!” on the back of his note and folded one last boat together."
          },
          feedback: "Find the sentence where the note changes the narrator’s next action. Does the ending follow from it?",
          observe: "核对起始句、转折行动和结尾，鼓励保留孩子自己的叙事声音。"
        }
      ]
    },
    {
      id: 'en-g3-t2-station', grade: 3, term: 2, unit: 4, checkpoint: 'B1 Preliminary for Schools (PET)', title: 'The Story in the Glass Case',
      summary: 'Try original B1 listening and reading questions, two pieces of writing and a face-to-face speaking sequence.',
      goal: 'I can use new B1 material to show what I understand and what I can say and write independently.',
      steps: [
        listening('Interview with an exhibition helper',
          "People ask whether it bothered me when nobody took a photograph of our model. To be honest, I was too busy watching a visitor push the tiny doors. We had spent days painting them and he hardly looked at the colours. He wanted to know which way they opened. I showed him, and straight away he started telling another visitor how to use the building. I went home thinking that we should let more things on the model move.",
          'What did the helper learn from the visitor?', ['An attractive colour made people ask better questions.', 'Being able to try a feature helped someone understand it.', 'Visitors needed a helper to explain every part of the model.'], 1,
          'The visitor used the movable doors to understand the building and then explained it to someone else.'),
        reading('Message in the magazine group', 'Thanks for offering your drawings of the show. I already have enough for the cover. Could you bring them on Thursday anyway? There are three spaces beside the readers’ letters, and one of yours might fit. — Bee',
          'Why does Bee want the drawings?', ['To consider one for a different part of the magazine.', 'To replace the drawing already chosen for the cover.', 'To give three drawings back to their readers.'], 0,
          'The cover is already supplied. Bee suggests a possible space beside the letters.'),
        reading('Four sheets of paper', drawer, 'What changes in the writer’s view of Jo’s story?', ['The ending seems less clever once the writer finds the clues.', 'The writer begins to think it would work better in several parts.', 'The writer decides it needs another paragraph for a busy reader.', 'The writer sees that its short length hides careful planning.'], 3,
          'The writer first judges the number of lines. Reading slowly at home reveals two earlier clues that make the short ending work.'),
        { examWriting: 'B1', ...writing('Part one · reply to Val', 'Write an email of about 100 words. Respond to all four notes independently.',
          'Email from Val', 'Hi!\nOur class can put on a small exhibition! What do you think?\n[React.]\n\nShould we show models or drawings?\n[Choose and explain.]\n\nCan we meet on Wednesday?\n[You’re busy. Suggest another day.]\n\nWhat could we ask visitors to do?\n[Suggest something.]\n\nSee you,\nVal',
          ['React to the exhibition and choose models or drawings with a reason.', 'Make clear Wednesday is unsuitable and suggest a different day.', 'Suggest something visitors could do. Use an intelligible, connected email.'],
          'Hi Val, I love the idea of filling that empty room with our work. I’d choose models because people can walk round them and spot a different detail from each side. Wednesday is difficult for me. I’m helping with the school play then. Would Thursday after lunch work for you? I think we should give each visitor a small card and ask them to draw the detail that surprised them most. We could hang up the cards beside the models on the last day. What do you think?',
          'Save this first version for a reader. Check whether each note has a clear reply, then improve one unclear part.') },
        { examWriting: 'B1', ...writing('Part two · write for the magazine', 'Choose the article or the story. Write about 100 words independently.',
          'Choose one', 'ARTICLE: Our magazine wants articles about a place where people can learn a skill. What can people do there? What makes it a good place to learn?\n\nSTORY: Begin “When the last visitor left, a small envelope was still on the chair.” Tell what happened next.',
          ['Choose and sustain one form. For the article identify a place and skill. For the story use the required opening.', 'Explain what learners do and why the place helps, or develop a connected sequence involving the envelope.', 'Use an ending and language appropriate for magazine readers.'],
          'The best place to learn to draw in our town is a little room behind the library. You can choose a cup, a toy or even a shoe from a shelf and draw it from two sides. I like this place because everyone draws the same objects differently. Last week I could not get the shape of a handle right. Another visitor turned the cup round and showed me the space inside the handle. If you go, look at someone else’s page before you rub out your own lines. You might see something new.',
          'Keep the first draft. Ask a reader to point to a clear explanation or a turning point, then revise the part they had to reread.') },
        speaking('Conversation · a short interview', 'Take turns asking and answering two questions. Give a detail after each answer. You may imagine all your examples.',
          'What do you enjoy making or collecting? Where would you like to show someone your work? Ask one further question about something your partner mentions.',
          'A listener should learn a detail that was not already in the question.', '单记听懂提问和回答相关性，不用书面答案代替口语表现。'),
        Object.assign(speaking('Long turn · describe a photograph', 'Speak for about one minute. Describe what is happening in this colour photograph. Your partner listens until you finish.',
          'You may describe the people, the place and the things around them. If you guess, make that clear. No special knowledge of space is needed.',
          'Ask which part of the scene your partner could picture most clearly. Try a different picture on another day.', '观察连续描述、词句范围和可理解度；记录是否需要额外引导。'),
          {image: 'assets/english-roadmap/iss-pizza.webp', imageAlt: 'Two people preparing small pizzas in a cabin filled with equipment and food packets.', materialLabel: 'Photograph · NASA, ISS059-E-006475'}),
        speaking('Discussion · choose a welcome activity', 'A visiting class is coming for an afternoon. Discuss the choices together, ask for your partner’s opinion and agree which activity would help everyone join in. Then talk about another activity you enjoy doing with other people.',
          'Possible activities: prepare a snack together · draw a map of the school · tell short stories · play a team game · make a welcome poster.',
          'Which suggestion did your partner make? Explain why you accepted, adapted or disagreed with it.', '分别记录发起建议、回应、协商和延伸对话。口语由真人观察。真实报考准备度另用未练过的官方材料和相应量表核查。')
      ]
    },
    {
      id: 'en-g4-t1-courtyard', grade: 4, term: 1, unit: 1, title: 'Who Uses the Courtyard?',
      summary: 'Set two opinions beside a visitor count and decide whose experience each source describes.',
      goal: 'I can explain how evidence supports part of a claim and ask about the part it leaves open.',
      steps: [
        listening('A conversation reported by the caretaker',
          "The music teacher asked me to close the courtyard at lunchtime because, she said, the noise came through her window. The games leader wanted it open because the hall was full. I went upstairs to hear for myself. The shouting was loudest while teams were being picked by the window. Once the game started farther away, I could hear every note on the piano. We haven't settled the whole question, but at least we know one change worth trying.",
          'Which trial would best follow from the caretaker’s visit?', ['Hold the next music lesson in the crowded hall.', 'Choose teams away from the music-room window.', 'Stop games whenever anyone is practising upstairs.'], 1,
          'The loudest part was team selection under the window. Moving this part would test the caretaker’s observation.'),
        reading('Two letters and a count',
          'Letter from Bea: I sat on the courtyard wall for the first time on Tuesday. My friends and I drew leaves for half an hour. I keep hearing that the courtyard belongs to the football players. Nobody asked us to move.\n\nLetter from Jay: We generally play in the middle and leave the wall free. Yesterday we had extra players, though, and the ball kept hitting the wall. I can see why people would stop drawing.\n\nDuty notebook: Tuesday, 12:25 — eight playing, four drawing. Wednesday, 12:25 — fifteen playing, two walking away from the wall. Each count was taken once. No one asked the two people where they were going.',
          'Which conclusion do these sources support?', ['People who left the wall on Wednesday were definitely upset.', 'Bea drew for half an hour on both days without a problem.', 'Different numbers of players might affect how people can use the wall.'], 2,
          'Jay connects extra players with the ball hitting the wall. The counts fit that possibility, but nobody checked why the two people left.'),
        speaking('Chair a courtyard meeting', 'Ask a partner to speak for either the musicians or the players. Summarise their concern accurately before proposing one change. Swap roles and give a reason for accepting or altering it.',
          'You can move a meeting point, divide the space or suggest a trial period. The music group and the games group both need a usable space at lunchtime.',
          'Let each speaker identify the sentence where the other person understood their concern.', '留意能否准确重述对方的具体顾虑，再提出有针对性的回应。'),
        writing('A message to the council', 'Write 90–120 words for the school council. Recommend one trial, explain why it may work and say what the council should check.',
          'Council brief', 'The council can try one inexpensive change for a week. Refer to a particular observation from the interview or the letters. Say what further information would help.',
          ['Recommend one practical change the council can test.', 'Use a specific observation accurately and explain its link to the proposal.', 'Identify one thing to check before keeping the change.'],
          'I suggest choosing the teams near the far gate for a week. When the caretaker went upstairs, the music was hardest to hear while the players were picking teams beside the window. The game itself was quieter once it moved into the middle. Moving the meeting point could help the music group without taking the players’ space away. Each day, ask someone in the music room how much of the lesson they could hear. We should also check whether the new meeting point blocks the gate before we decide to keep it.',
          'Underline the observation in your draft and draw a line to the proposal it supports. Add the missing link if someone would have to guess.', [90, 120]),
        {
          writingPractice: true, kind: 'writing',
          title: "Two counts at the courtyard gate",
          instruction: "Write a report of 100 to 125 words for the school council. Compare the two counts, explain one limit and propose a fairer check.",
          materialLabel: "Two gate counts",
          material: "The garden gate was open for ten minutes at lunchtime on each day. On sunny Tuesday, 18 pupils came in. On rainy Thursday, 7 came in. A council member writes, “This proves pupils do not like the garden on Thursdays.” The team can do two more counts next week.",
          response: "To the school council, …",
          wordLimit: [100, 125],
          review: {
            criteria: [
              "Compare the two counts accurately, including which count was higher.",
              "Explain why the counts alone cannot show that Thursday is unpopular; the weather or another plausible difference could affect them.",
              "Describe a practical follow-up that makes the comparison fairer and explain what it would help the council learn."
            ],
            example: "Eighteen pupils used the garden gate on Tuesday and seven on Thursday during the same ten minutes. That is a real difference, but it does not tell us what pupils think of Thursdays. Tuesday was sunny, while on Thursday some pupils may have stayed inside because of the rain. We could count again on a Tuesday and a Thursday with similar weather. The gate should be open for the same ten minutes at lunch both times. If the numbers were still very different, we could ask pupils about their other lunchtime activities before deciding to close the gate on a particular day."
          },
          feedback: "Underline the observation and circle the explanation. Could the observation also fit a different explanation?",
          observe: "重点看是否区分计数与原因。合理的控制条件和不同的调查办法均可。"
        }
      ]
    },
    {
      id: 'en-g4-t1-shade', grade: 4, term: 1, unit: 2, title: 'A Cooler Lunch Seat',
      summary: 'Compare two trials, interpret a small table and describe what the measurements can show.',
      goal: 'I can interpret a comparison, name a limit and propose a fairer test.',
      steps: [
        listening('A science reporter’s field note',
          "On Monday I asked three pupils which bench felt coolest. All three picked the stone one. I had been ready to write that stone was the best material for a bench. Then I noticed all the wooden ones were in full sun. On Tuesday I used two small boards, one of each material, on the same table. Now a difference would be easier to explain. Testing benches where people really sit still matters, but it answers a slightly different question.",
          'What distinction is the reporter making?', ['A test can compare a material or compare actual places to sit.', 'A question answered by three pupils never deserves another test.', 'A board on a table feels exactly like a bench in the playground.'], 0,
          'The first test mixed location with material. The boards in one place made the material comparison fairer, while the original seats could still matter to users.'),
        reading('Science club field report',
          'We wanted to know where to hold a short reading break on a warm day. We put matching bottles of water at two benches. Both started at 18 degrees.\n\nDay one, after twenty minutes: bench by the wall, 24 degrees. Bench under a tree, 20 degrees.\nDay two, after twenty minutes: wall, 22 degrees. Tree, 22 degrees.\n\nOn the second day a cloud covered both benches for most of the test. The team had expected to find the same difference twice. Instead, it decided to record the sky as well as the temperatures next time. The bottles told the team something about each spot. They did not tell the team whether a child could read there comfortably. Noise, space and the shape of the seat might matter too.',
          'Which statement belongs in the report?', ['The tree kept the bottle four degrees cooler on each day.', 'The observations give a reason to record cloud cover in future tests.', 'The wall is always the least comfortable place for reading.'], 1,
          'The four-degree difference appeared only on day one. The cloud on day two offers an explanation worth checking, and the test measured water temperature.'),
        reading('Words from the report', 'The second set of readings was the same at the two benches. The team could not draw a firm _____ about the best seat in every kind of weather.',
          'Choose a word that fits both the meaning and the words around it.', ['ending', 'notice', 'conclusion', 'argument'], 2,
          'We draw a conclusion from evidence. A firm conclusion would need stronger evidence across different conditions.'),
        speaking('Question a test designer', 'One partner suggests the tree for a weekly reading break. The other asks what happened on day two and what the test still leaves out. Reply with evidence. Then design one new comparison together.',
          'Imagine you can borrow two thermometers, two matching bottles and one notebook. Decide what to keep the same, what to change and what to record.',
          'Explain why the comparison you designed would answer your question.', '看孩子能否先讲结果，再区分观察与可能原因，并回应追问。'),
        writing('Write the science column', 'Write 100–130 words for the school science page. Compare the two days, explain a possible reason and propose a next step. Make the difference between a finding and a guess clear.',
          'Reporter’s figures', 'All bottles began at 18°. Wall/tree after twenty minutes: day one 24°/20°, day two 22°/22°. Clouds covered both benches for much of day two.',
          ['Report the different outcomes on both days accurately.', 'Offer a possible explanation without treating it as proven.', 'Describe a useful further observation or test and explain why it would help.'],
          'Where should we sit with a book? On the first day the bottle at the wall reached 24 degrees, four degrees higher than the bottle under the tree. The next day both bottles reached 22 degrees. A cloud covered the benches for much of that test, so the weather may help explain the change. Two days are a small sample. We could repeat the test and write down how long each bench stays in the sun. I would also ask readers how noisy each spot feels. A bottle can tell us about temperature, but it cannot tell us how easy it is to follow a story.',
          'Check the numbers first. Then find a phrase that shows the reader where your explanation is still uncertain.', [100, 130])
      ]
    },
    {
      id: 'en-g4-t1-library', grade: 4, term: 1, unit: 3, title: 'A Library at Number Eight',
      summary: 'Follow a narrator’s mistake about a reader and recommend a story using evidence from the ending.',
      goal: 'I can distinguish what a narrator guesses from what actually happens and support a recommendation.',
      steps: [
        listening('Book circle recording',
          "The first time I read the story I thought the neighbour was being rude. Whenever somebody offered her a book, she shook her head and walked off. I didn't pay much attention to the small print on all the books. When I read the last page, I went back and noticed how close she held the bus timetable to her face. That's the detail I want to discuss, even though my favourite line is the joke about the cat.",
          'Why does the speaker want the group to discuss the timetable?', ['It contains the joke the speaker liked best.', 'It tells the reader what the neighbour usually reads.', 'It offers another explanation for the neighbour’s behaviour.'], 2,
          'On rereading, the speaker connects small print with holding the timetable close. The joke is a separate personal favourite.'),
        reading('The chair at Number Eight',
          "Every Friday I set a box of books outside Number Eight. I put a chair beside it in case anyone wanted to stay. For three weeks a little girl in a green coat went past without stopping. She looked at the chair, looked at me and then ran to catch up with her father. I decided she was too busy to read. On the fourth Friday I took the chair indoors so I could use it to mend the kitchen clock.\n\nWhen I looked out again, the girl was sitting on the doorstep, turning the pages of a book about cats. Her father had a book on his knee too. 'Where did the owner go?' she asked when I came outside. I said the books belonged to everybody. She pointed at the place where the chair usually stood. She had thought someone was saving the box for the person who sat there.\n\nThe following week the chair went back. So did a second, smaller one. I had painted two words on the backs. The tall chair said WELCOME. The little chair said TOO.",
          'How did the two characters originally understand the chair?', ['The narrator saw an invitation, but the girl saw a place reserved for someone.', 'Both thought it was meant for a reader who needed help choosing.', 'The girl saw an invitation, but the narrator wanted to keep her away.', 'Both assumed the chair had been borrowed from the girl’s house.'], 0,
          'The narrator puts the chair out for whoever wants to stay. The girl takes the empty chair as a sign that the books are being kept for someone else.'),
        speaking('Try the two readings', 'First tell a partner what the narrator thought the girl wanted. Then speak as the girl. Compare the two accounts and decide which scene would make a good cover.',
          'Choose between the first Friday, the missing chair or the painted chairs. Ask why your partner chose that scene. Use one detail that is visible in the story.',
          'A listener should hear whose view is being described before the two accounts meet.', '观察角色视角、引用依据和对不同读者想法的回应。'),
        writing('Recommend a short story', 'Write a review of 100–130 words for a reading circle. Give the title, explain what makes one detail interesting and say who might enjoy the story. Keep a surprise for the reader.',
          'Bookshop window card', 'This month’s short story is The Chair at Number Eight. Readers have asked for something they can discuss with a friend. You may recommend it with a reservation.',
          ['Identify the story and give a clear recommendation or qualified opinion.', 'Use a specific event or object and explain why it matters.', 'Identify a likely audience or discussion question while leaving a reason to read on.'],
          'If you like guessing what someone else is thinking, try The Chair at Number Eight. The narrator leaves books and a chair outside, then decides that a girl who keeps walking past must be too busy to read. I liked how much the author makes us notice one ordinary chair. Its place on a doorstep means something different to the two people looking at it. The story is short enough to read twice with a friend. After the first reading, ask each other what you thought the girl was waiting for. I would save the very last lines for when you can read them together.',
          'Ask which detail makes a reader want to open the story. Change the sentence that gives away more of the ending than you intended.', [100, 130])
      ]
    },
    {
      id: 'en-g4-t1-workshop', grade: 4, term: 1, unit: 4, checkpoint: 'B1 to B2 progress check', title: 'The Open Workshop',
      summary: 'Reconcile two accounts of a busy afternoon and recommend an arrangement that can be tested.',
      goal: 'I can use a fresh interview and records to explain a difference and suggest a practical change.',
      steps: [
        listening('A workshop volunteer',
          "Before opening day I wanted every visitor to finish a model boat to take home. I got worried when two girls spent half an hour swapping wheels between little carts instead. Neither had anything finished. Then they called me over and showed me why one cart ran farther on the same push. I still like having boats for people who want a clear end to the afternoon. But next time I'd leave one table with no instructions at all.",
          'What is the volunteer’s view now?', ['Each visitor should decide whether to finish a boat before arriving.', 'There is room for a fixed project and for open experiments.', 'Carts are easier for visitors to finish than model boats.'], 1,
          'The cart experiment changed what the volunteer counted as worthwhile. A clear project still suits some visitors.'),
        reading('Two notes after opening day',
          'From the door volunteer: We let people in as soon as they arrived. Five families queued for a boat table while two tables in the back room stood empty. I thought we had printed too few signs for the back room.\n\nFrom the back-room helper: Several families read my sign and came to ask about the free tables. When they saw boxes of loose pieces, they asked when the boat lesson started and went back to the queue. One family stayed, made a tiny bridge and invited the next family in to try it. Soon both back tables were busy.\n\nBoth notes concern the same first half-hour. Neither volunteer counted how many people passed through the door later.',
          'Which proposal addresses evidence the door volunteer could not see?', ['Print the same sign again in twice as many colours.', 'Move all the loose boxes into the boat room.', 'Give people an example of what they might do with the loose pieces.'], 2,
          'Families found the back room but some left when faced with loose pieces. An example made the possibilities visible.'),
        speaking('Agree on next Saturday', 'The door volunteer and back-room helper each have a different first idea. Discuss the two proposals, decide what to try and agree how to tell whether it helped.',
          'Proposal A: book every table in advance. Proposal B: keep open tables and show what is possible there. The workshop has one extra helper but no money for new furniture.',
          'Explain your final idea in one sentence that includes a concern raised by the other person.', '本轮先听独立讨论，记录依赖了怎样的提示；下次换新方案单独观察。'),
        writing('Brief next week’s volunteers', 'Write 100–140 words for next Saturday’s volunteers. Describe the difficulty, compare two possible responses and recommend one. Name a result they should look for.',
          'Workshop handover', 'Visitors queued for model boats. Two open tables were available in a back room. Some families read the sign and left. A family building a bridge later drew others in. One extra helper is available.',
          ['Explain why the queue can coexist with empty tables, using a detail from the accounts.', 'Compare two plausible arrangements and support the recommendation.', 'Give volunteers one observable sign to record after trying the change.'],
          'Please keep an eye on the back room during the first half-hour. Some families found the sign but turned away after seeing loose pieces. More signs might help people find the room, although they would still need an idea when they arrived. I suggest asking our extra helper to start a small bridge at one table. Visitors could try changing it or build something different. Keep the boat lesson open for families who prefer instructions. Write down how many people stop to try the loose pieces before and after the helper starts. That will tell us more than counting everyone at the door.',
          'Have one reader tell you exactly what they would do at opening time. Revise any instruction they had to guess.', [100, 140])
      ]
    },
    {
      id: 'en-g4-t2-mistakes', grade: 4, term: 2, unit: 1, title: 'The Museum of Useful Mistakes',
      summary: 'Trace a failed design, check how word forms fit a label and explain a useful change.',
      goal: 'I can show how an early mistake led to a later design, using accurate time links and word forms.',
      steps: [
        listening('Interview with the museum guide',
          "My favourite exhibit looks like a box with a crooked handle. At first I thought we should straighten the handle before visitors saw it. Then the inventor came in. She explained that a straight handle used to catch her sleeve every time she opened the lid. She had bent it herself. We left the box exactly as it was and changed the label instead. Now people pause in front of an object they used to pass without a second look.",
          'What changed the guide’s attitude towards the handle?', ['Learning that its shape solved a problem.', 'Seeing how easily another handle could be made.', 'Discovering that a visitor had bent it by accident.'], 0,
          'The guide had taken the bend for damage. The inventor’s experience showed it was deliberate.'),
        reading('An object with two lives',
          'Exhibit 12: A wooden stand for sheet music. The first version had a wide, smooth bottom edge. It looked neat on a drawing. During practice, pages slowly slipped down until their last line was hidden. The maker cut a shallow groove along the edge. Thin sheets stayed in place, but thick books would no longer open flat.\n\nA second pupil lent the maker a thick songbook. Together they tried a strip of rough cloth held on with two clips. It could be moved for a single page or taken off for a book. The first stand is on display alongside the later one. Look closely and you can see where the clips have rubbed away the paint.',
          'Why are both versions on display?', ['To show that grooving wood requires less skill than fixing clips.', 'To let visitors choose which paint lasted longer.', 'To show how solving one problem revealed a different user’s need.'], 2,
          'The groove helped loose sheets but made thick books difficult to use. The removable strip responded to both needs.'),
        reading('Language on a museum label', 'Our first stand was ATTRACTIVE, but pages slipped off. The clips added to its _____ because they could be moved for books of different sizes. Choose the form of USE that describes the quality the clips added.',
          'Which form completes the explanation?', ['usefully', 'usefulness', 'users', 'using'], 1,
          'The phrase “added to its” needs a noun for the quality being improved. “Usefulness” names how helpful the stand is.'),
        speaking('Find out what failed first', 'Take the roles of an inventor and a visitor. Invent a problem with a school object. The visitor asks what happened before and after one change, then suggests a user who might still have trouble.',
          'Possible objects: a lunch box that leaks, a bookmark that falls out or a pencil case that tips over. Use “at first” and “once we had tried…” if they help.',
          'Check that the listener can explain the order of the trials and name one question that remains.', '观察时态与时间词是否支持准确的先后关系，是否会依照追问补充。'),
        writing('Write the two labels', 'Write two connected museum labels totalling 100–130 words. Choose your own invented object. Explain the first version, what somebody noticed and the changed design.',
          'The display team', 'Label A goes beside an early object. Label B goes beside its later version. Include one detail visitors can look for. In the second label, return to the difficulty you described in the first.',
          ['Identify an early design and a specific difficulty in use.', 'Explain a change and show how it addresses that difficulty.', 'Connect the two labels and give visitors a concrete visible detail.'],
          'First version: This pencil pot stood on a narrow wooden foot. When a pupil lifted the last long ruler out, the pot fell across the drawing. You can see a small blue mark where a wet pen hit the wood.\n\nLater version: The maker first put stones inside the pot, but they took up too much space. Look underneath the second pot. Its foot is wider, and the stones now sit inside that foot. During the next drawing lesson the ruler came out easily and the paper stayed clean. The pupils kept the old pot to remind visitors what happened before the change.',
          'Ask a reader to put the events in order without looking at the labels. Check a time link or a pronoun wherever the order became unclear.', [100, 130])
      ]
    },
    {
      id: 'en-g4-t2-two-books', grade: 4, term: 2, unit: 2, title: 'Two Books for One Journey',
      summary: 'Read contrasting extracts, check a word in context and present a recommendation that admits a drawback.',
      goal: 'I can support a literary choice and use a new expression accurately in another situation.',
      steps: [
        listening('A library volunteer reporting two views',
          "Some readers told me they wanted a book short enough to finish on the bus. I thought that meant a collection of short stories would easily win. Another group said that a long story in short chapters would give them something to look forward to on the way home. When we had a vote, the two groups were nearly equal. So I'm asking readers what kind of ending they want at their bus stop before I suggest a title.",
          'What does the volunteer now ask about?', ['Whether the reader wants the trip to last longer.', 'Whether the reader wants to finish a whole story or pause partway through.', 'Whether the reader has voted for a favourite title already.'], 1,
          'Both groups want manageable reading on a bus. They differ on finishing a story or being left with a reason to return.'),
        listening('Ida and Ben discuss a book for a bus journey',
          "Ben, I just finished the little story you gave me. I laughed when I read the last line.\n\nI could lend it to you for the journey, Ida.\n\nThat is kind, but now I know what happens. I would rather spend the ride finding out who hid the key in the longer book.\n\nFair enough, Ida. The ending is the part you remember, then. For me the fun comes on the second reading. Once I know where everything is going, I look back and see which words tricked me into expecting something else.\n\nI hadn't thought of that, Ben. Maybe we could swap on the way home. I can tell you my guess about the key, and you can show me which words you mean.",
          'Why would Ben choose the short story for another journey?', ['He hopes a friend has added a different ending to it.', 'He wants to check whether Ida has understood his idea about the key.', 'Knowing the ending lets him notice how the writer shaped his expectations.'], 2,
          'Ida wants to find out what happens next. Ben explains that rereading lets him notice the words that led him towards a different ending.'),
        reading('Two first pages',
          'The Spare Key, a mystery in sixteen short chapters: The morning bus had almost reached the bridge when Eda felt something cold inside her glove. It was a key, with a bus ticket folded around it. The ticket was for yesterday. The seat beside her was empty. Across the road a boy in a green cap was tapping his wrist and looking straight at her.\n\nThe Minute Garden, a collection of complete, one-page stories: A gardener left one square of a perfect lawn uncut. On Monday a beetle climbed a tall stem there. On Tuesday a small boy lay down to watch it. On Wednesday three grown-ups joined him. By Friday someone had put a little rope around the rest of the grass to keep the crowd off the tidy part.',
          'Which claim about the two extracts is best supported?', ['Both explain where their main characters will go the next day.', 'Both leave the reader wondering who owns the objects they mention.', 'The key starts an unanswered question, while the garden closes with a reversal.'], 2,
          'The ticket and waiting boy set up a mystery. The garden story ends with the tidy lawn needing protection from people visiting the untidy patch.'),
        reading('A pocket dictionary entry', 'draw, verb. 1: make a picture with lines. 2: pull or attract towards something. 3: reach an equal score.\n\nThe little patch of long grass drew a crowd. Which new sentence uses draw in the same way?',
          'Transfer the meaning to a different situation.', ['The music from the open door drew people into the hall.', 'Could you draw the path from the square to the bridge?', 'The teams drew after a late goal by the visitors.'], 0,
          'In both sentences, something attracts people. Making a picture and finishing with equal scores are different uses.'),
        speaking('Be a bookseller who listens', 'Ask a partner what they want to feel when the bus stops. Recommend one book, quote or describe one clue and acknowledge something the other book offers. Let your partner challenge your recommendation.',
          'Choose a reader: someone who dislikes an unfinished story, someone who likes guessing what happens next, or someone who will read aloud with a friend.',
          'Repeat the recommendation for a different reader. What did you have to change?', '分别观察理解词义后能否迁移、是否根据读者回应调整推荐；允许不同选择。'),
        writing('Review a travel read', 'Write a 110–140-word review for readers on the school bus. Compare the two openings, select one for a particular reader and acknowledge a limitation of your choice.',
          'Review desk', 'Use The Spare Key and The Minute Garden. Your reader will have ten minutes on the bus today and another ten minutes tomorrow. Give a concrete detail from each extract.',
          ['Compare a specific feature from each opening accurately.', 'Recommend one book for an identifiable reader and explain why.', 'Acknowledge a genuine limitation or a reason another reader might choose differently.'],
          'If your bus ride is ten minutes long, would you rather close the book with a smile or with a question? The Minute Garden gives you a whole story in a page. I liked the tiny crowd around the one untidy spot and the joke about the tidy grass at the end. The Spare Key gives you a cold key, yesterday’s ticket and a boy who seems to know something. It is the one I would put into the bag of a reader who enjoys guessing all day. You can think about the boy between journeys. If an unfinished mystery makes you impatient, though, the garden is the better stop today.',
          'Have a reader name the person your review is for. If they cannot, revise one sentence so the reason for the choice fits that person.', [110, 140]),
        {
          writingPractice: true, kind: 'writing',
          title: "A page for the bus book club",
          instruction: "Write a review of 115 to 145 words for the bus book club. Compare how the two openings work and explain which one suits your reader.",
          materialLabel: "Two new opening lines",
          material: "The Empty Seat opens, “Each morning someone left a different button on seat nine. This morning there was a key.”\nThe Long Way Home opens, “From the top deck I counted the orange roofs until Grandma’s little blue door came into view.”\nThe bus book club wants a page for a reader who enjoys either mysteries or quiet stories about places.",
          response: "For readers who enjoy …",
          wordLimit: [115, 145],
          review: {
            criteria: [
              "Describe a meaningful difference in the effects of the two openings, using details from each.",
              "Recommend one opening for a clearly identified reader and explain the match.",
              "Acknowledge a reason another reader might prefer the other opening."
            ],
            example: "If you like trying to solve a puzzle before the hero does, take the seat beside The Empty Seat. The buttons are strange enough, but the key makes you wonder what it might open. You already have a question to carry through the first chapter. The Long Way Home gives a quieter pleasure. Counting the orange roofs slows the journey down, and the single blue door sounds like a place the traveller knows well. I would lend the first book to our club’s mystery fans for the ride home. Someone who has just moved house might choose the second instead. A familiar door could matter more to that reader than a whole handful of keys."
          },
          feedback: "Ask a reader what in each opening helped them understand your recommendation.",
          observe: "看孩子能否从两处具体文字推断阅读感受，并顾及另一类读者。"
        }
      ]
    },
    {
      id: 'en-g4-t2-envelopes', grade: 4, term: 2, unit: 3, title: 'The Postcard That Came Back',
      summary: 'Resolve ambiguous references, hear a complicated sequence and retell it for a real audience.',
      goal: 'I can keep track of who did what and improve a confusing passage without changing the events.',
      steps: [
        listening('The postcard organiser',
          "We sent five cards to the next class on Monday. By Thursday only four replies had come. I assumed one card had got lost. On Friday a pupil brought me the fifth card, still in its envelope. The children who received it had loved the drawing so much that they wanted the artist to sign it. They'd sent it back with a blank card for their reply. The reply hadn't disappeared. It hadn't been written yet.",
          'What explains the missing reply?', ['The organisers had accidentally sent only four cards.', 'The original artist kept the fifth card without posting it.', 'Its readers wanted a signature before completing the exchange.'], 2,
          'The fifth original came back for a signature. The blank card was there so the recipients could still write their reply.'),
        reading('The editor’s reply',
          'Original draft: Leila gave Rose the postcard after she had drawn the bridge. She noticed there was no stamp and took it back.\n\nWhat actually happened: Rose drew a bridge in her sketchbook. Leila copied the drawing onto a card and handed the card to Rose. Then Leila saw the empty space in the top corner. Leila took the card to the post office. Rose kept the sketchbook.\n\nThe editor asks for an accurate version that a new reader can follow without seeing this list of events.',
          'Which replacement keeps the events and makes the people clear?', ['Rose drew the bridge. Leila copied it onto a postcard for Rose, then took the card to buy a stamp.', 'Leila drew the bridge and gave Rose a postcard. Rose took her own drawing to buy a stamp.', 'Rose copied Leila’s bridge onto the card before carrying both the card and the sketchbook to the post office.'], 0,
          'The accurate version names both artists’ actions and gives the final trip to Leila. A repeated “she” could have suggested either person.'),
        reading('Keep the order of events', 'The cards had already left the classroom when the organiser found the list. Begin with “By the time”. Keep the order of the events.',
          'Which version keeps the meaning?', ['By the time the cards left the classroom, the organiser had found the list.', 'By the time the organiser found the list, the cards had already left the classroom.', 'By the time the organiser left the classroom, the cards had already found the list.'], 1,
          'The cards leave first. The later event comes after “by the time”; “had already left” points back to the earlier one.'),
        speaking('Rebuild a handover', 'Invent a handover using three objects from the card. Tell it to a partner without showing notes. Your partner asks for clarification whenever “it” or “they” becomes unclear. Tell it again with one improvement.',
          'Use a sketchbook, a postcard and a stamp. Two or three people can handle them. End by saying where the three objects are now.',
          'Ask your partner to name the location of each object. See whether the second telling made that easier.', '让同伴实际指认三件物品的最后去向，据此选择一处指代来改。'),
        writing('Retell a mix-up', 'Write 110–145 words for a school newsletter about a mix-up with a parcel, note or card. Give the initial belief, the actual sequence and the discovery. Edit one reference to make the people or objects clearer.',
          'Newsletter request', 'Our readers like true-to-life stories with an unexpected explanation. Invent all people and events. Keep a copy of your first draft and make your final version understandable on its own.',
          ['Set up a specific mix-up and explain what someone first thought.', 'Reveal what actually happened in a connected sequence with a clear outcome.', 'Use names, pronouns and time links clearly enough for a reader to track who handled what.'],
          'On Tuesday two pupils left identical envelopes on the drama table. One held a painted invitation and the other held a list of jobs. When Eli opened his envelope he found “Sweep the floor” at the top. He thought the club had forgotten his invitation. By the time his friend Noor came in, Eli had already swept half the hall. Noor showed him a bright card with his name inside. She had picked up his envelope on her way to the job board. They swapped envelopes and finished the floor together. The next morning someone had drawn a little broom on the back of Eli’s invitation. This time he knew exactly why.',
          'Ask a reader to point to the moment the mistaken belief changes. If they lose track, replace one unclear pronoun or move one event.', [110, 145])
      ]
    },
    {
      id: 'en-g4-t2-quiet-room', grade: 4, term: 2, unit: 4, checkpoint: 'B1 to B2 bridge', title: 'Room for a Different Voice',
      summary: 'Interpret a speaker’s reservation, test a writer’s reasoning and defend a proposal to two audiences.',
      goal: 'I can distinguish a claim from its evidence, qualify a recommendation and adapt it after a challenge.',
      steps: [
        listening('Interview with a discussion leader',
          "When we tried written questions in our author talk, I expected the quietest pupils to send the most. I counted the cards afterwards and thought I'd been proved right. Then a boy told me his table had written six cards between them, all in the same person's handwriting. It was a good talk and I would use the cards again. I just wouldn't wave the pile around as proof that everybody had a chance to speak.",
          'What reservation does the speaker express?', ['Written questions took up more of the talk than expected.', 'The cards helped the talk but their number did not show who participated.', 'One pupil had stopped the other children from suggesting questions.'], 1,
          'The table shared the writing. A pile of cards cannot identify the contributors, even though the speaker liked using it.'),
        reading('The chair beside the door',
          'For years our school invited its guest storytellers to perform at the front of the hall. A storyteller could see two hundred faces at once. I used to count all those faces as listeners. When I joined the team planning the next visit, I wanted to add another row of chairs. I thought it a shame that anybody had to miss the event.\n\nThe visiting storyteller, Ren, asked to see the hall on an ordinary morning. We sat in the last row while a class rehearsed a song. I could hear the piano perfectly. The words were harder to catch when the singers turned to face one another. Ren asked what we would lose if half the audience heard a different story in the library. I said the pupils would have less to talk about together afterwards. She asked how I knew they talked about it now.\n\nThat afternoon I waited beside the hall door. People came out talking about lunch and a pair of lost gloves. Two boys were arguing about the fox in the story. When I asked what the fox had promised, each had heard a different word. They were enjoying the argument so much that I left them to it. I had found a conversation and a listening problem in the same place.\n\nIn the end we divided the audience but asked both storytellers to begin with the same lost key. Some pupils met the key in a forest; others found it under a kitchen table. At lunch a girl who had never before said anything to me about a school visit wanted to know where my key had ended up. I have stopped counting empty chairs by the hall wall. I keep a chair for myself beside the door.',
          'Why does the writer finish with the chair beside the door?', ['The chair is where the writer can count how many pupils attended.', 'The writer is still looking for a way to give every pupil the same story.', 'The chair represents a decision to learn from what listeners do after an event.', 'The writer wants to sit farther from the hall because the music is too loud.'], 2,
          'At first the writer measures success by occupied chairs. Waiting at the door reveals what pupils hear and talk about. Its value continues after the plan changes.'),
        reading('A phrase for the planning notes', 'We cannot _____ for granted that a room full of people can all hear the same words. During rehearsal we should listen from the last row.',
          'Which pair completes the expression?', ['take it', 'leave it', 'put it', 'keep it'], 0,
          '“Take it for granted that…” means to accept something as true without checking. Listening in the last row would check this assumption.'),
        reading('Evidence from a second school', 'In the hall, 50 pupils listened and 8 wrote a question. In the library, 20 listened and 6 wrote a question. Each pupil could send one. The speakers and the stories were different.\n\nHall: 8 of 50 sent one. Library: 6 of 20 sent one.',
          'Which statement could the school defend from these results?', ['The library speaker was better at answering questions.', 'A smaller share of library listeners sent a question.', 'Changing only the room caused more questions to be asked.', 'A larger share of library listeners sent a question, and several differences could explain it.'], 3,
          'Six out of twenty is a larger share than eight out of fifty. The speakers and stories also differed, so the room alone cannot explain the result.'),
        speaking('Negotiate a guest visit', 'Plan a visit with a partner. Compare both venues, give one piece of evidence and agree on one detail to check. Then switch roles: what would someone who disagrees ask?',
          'The hall can hold everyone in one sitting. The library needs two sittings but allows pupils to sit nearer the guest. Your guest has only an hour. Consider time, hearing and ways to ask questions.',
          'Explain an advantage of the option you did not choose. Identify one condition that would change your decision.', '观察比较选择、支持理由、接纳异议与协商；提示量和口语流畅度与书面意见分开记录。'),
        writing('Make a recommendation', 'Write 120–155 words to the visit organiser. Compare the hall and library, recommend an arrangement and support it with evidence. Address one objection and name a way to check your idea.',
          'Planning note', 'The hall seats everyone. The library needs two sessions. In a different school, 8 of 50 hall listeners and 6 of 20 library listeners submitted questions after different talks. Only an hour is available. You may also draw on the storyteller’s account.',
          ['Compare the two arrangements and give a clear recommendation for the available hour.', 'Use an accurate detail as evidence and acknowledge an objection or a limit.', 'Give a practical way to test the recommendation and organise the ideas for an organiser.'],
          'I suggest two shorter library sessions with the same opening story. Pupils could sit near the guest and still have something to discuss together at lunch. In the other school a larger share of library listeners submitted a question, although the speakers were different. The figures give us a reason to try the room, rather than a promise about what will happen here. Two sessions do take time. We could run each for twenty minutes and allow ten minutes for the changeover, leaving a few minutes for delays. After each session, ask two pupils at the back to describe the opening. If they missed important words, we should move the chairs before the next group arrives. The first group can help us choose a better position.',
          'Keep your first draft. Ask someone to challenge your strongest claim. Add one sentence that answers the challenge or narrows the claim.', [120, 155]),
        writing('Transfer the idea to a new event', 'Another class is hosting a nature talk outdoors. Write a 60–85-word message to the host. Adapt one idea from the visit discussion to this different event and explain how to check whether it works.',
          'Message from the outdoor host', 'We will stand beside the pond. There are only twelve visitors, but people walking past can be noisy. What should I try? I can move the group or change how I invite questions.',
          ['Suggest a concrete action suitable for twelve listeners outdoors.', 'Explain its connection to the noise or to listener participation.', 'Describe an observable check that could guide a further change.'],
          'Try a half-circle with the host facing the path and the listeners looking away from it. Everyone can stand quite close in a group of twelve. Before the talk starts, ask a person at each end to repeat a short practice sentence. If the sound of people passing covers a word, move a little farther from the path and try again. Leave a gap for anyone who wants to ask a question.',
          'Compare the two drafts. Circle one idea you reused and underline what you changed to fit the smaller, noisier group.', [60, 85])
      ]
    }
  ];
});
