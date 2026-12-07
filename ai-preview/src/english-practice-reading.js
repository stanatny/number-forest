/* Original shortened Cambridge for Schools practice: extracts sample each part without reproducing exam papers. */
(function (root, build) {
  const reading = build();
  if (typeof module === 'object' && module.exports) module.exports = reading;
  else root.EnglishPracticeReading = reading;
})(globalThis, function () {
  'use strict';
  // Numbered gaps and matching tasks present the same source text for every related question.
  function sharedText(part, passage, questions, choices) {
    return questions.map((question, index) => ({
      part, passage, ...(choices ? {choices} : {}), ...question,
      groupId: questions[0].id, numberInGroup: index + 1, groupSize: questions.length
    }));
  }
  function paper(level, title, questions) {
    const section = {a2:'Reading and Writing', b1:'Reading', b2:'Reading and Use of English'}[level];
    return {title, items:questions.map(item => ({
      ...item,
      part:section + ' · Part ' + item.part,
      // B2 Part 1 contributes to Reading; Parts 2–4 contribute to Use of English.
      skill:level === 'b2' && [2,3,4].includes(item.part) ? 'Use of English' : 'Reading'
    }))};
  }
  const a2 = [
    paper('a2','Lost and found',[
      {id:'a2-lost-notice',part:1,passage:'POOL NOTICE\nThe pool closes at three today. After that, ask at the sports shop for anything you have lost here.',prompt:'What should swimmers do after three?',choices:['Leave their things by the pool.','Go to the sports shop for help finding their things.','Take things from the sports shop to the pool.'],answer:1,explanation:'The pool closes at three. After that, swimmers can ask about lost things at the sports shop.'},
      {id:'a2-lost-message',part:1,passage:'Dad, I left my coat at school. Please don’t come back for it. Ben has it and will give it to me on the bus tomorrow. — Eva',prompt:'What does Eva want her dad to know?',choices:['He needs to meet Ben at the bus stop.','She wants to buy a coat tomorrow.','She already has a plan to get her coat back.'],answer:2,explanation:'Eva tells Dad he can go home. Ben will give her the coat on the bus tomorrow.'},
      ...sharedText(2, "Mum: I found a small key in the park and took it to the café.\n\nTom: I lost my pencil case on the train. I am going to ask about it this afternoon.\n\nKim: I put a notice about my gloves on the school door. A girl saw it and gave them back to me.", [
        {
          id: "a2-lost-owners",
          prompt: "Read the three accounts. Who got something back after writing about it?",
          answer: 0,
          explanation: "Kim put up a notice about her gloves. Someone read it and gave them back."
        },
        {
          id: "a2-lost-finder",
          prompt: "Who handed in something that belonged to somebody else?",
          answer: 1,
          explanation: "Mum found a little key and took it to the café. Tom and Kim lost things of their own."
        }
      ], ["Kim", "Mum", "Tom"]),
      ...sharedText(3, "On Monday I saw my name on a lunch box in the lost-property cupboard. It was blue, just like mine, so I put it in my bag. At home I opened it. Inside was a note saying, “Good luck at your football match, Alex!” I do not play football. The next morning I asked the football teacher for help. There was another Alex on the team. He had my lunch box, and I had his. We swapped them and laughed. Now mine has a little yellow boat on the top. — Alex", [
        {
          id: "a2-lost-clue",
          prompt: "When did Alex first think the lunch box was somebody else’s?",
          choices: ["When he read the message inside it.", "When he saw its colour at school.", "When he found a yellow boat in his bag."],
          answer: 0,
          explanation: "Both boxes were blue and had the same name. The football note was the clue: Alex never plays football."
        },
        {
          id: "a2-lost-mark",
          prompt: "Why is there a yellow boat on Alex’s lunch box now?",
          choices: ["To tell his football teacher where to meet him.", "To make his box easier to recognise.", "To thank the other Alex for his lunch."],
          answer: 1,
          explanation: "The two children have the same name and the same blue box. A yellow boat helps Alex spot his box."
        }
      ]),
      ...sharedText(4, "Our school has a table for lost things. If pupils cannot [1] ___ a scarf or a shoe, they look there after class. In winter the table is often so [2] ___ that the teacher has to bring another one. Each Friday the club writes a list of the things that are still there.", [
        {
          id: "a2-lost-look",
          prompt: "Choose the word for gap 1.",
          choices: ["carry", "find", "wear"],
          answer: 1,
          explanation: "Children come to the desk when they cannot find their scarves or shoes."
        },
        {
          id: "a2-lost-full",
          prompt: "Choose the word for gap 2.",
          choices: ["empty", "thin", "full"],
          answer: 2,
          explanation: "The teacher brings another table because there is no space left on the first one."
        }
      ]),
      ...sharedText(5, "Hi Leo,\nIs this your water bottle? I found it under the table next [1] ___ the window. I know we both have green bottles. Is the name on yours the same colour [2] ___ the lid? Mine is yellow, but this one is blue. Write back soon!\nAnya", [
        {
          id: "a2-lost-note",
          prompt: "Write one word for gap 1.",
          answers: ["to"],
          explanation: "“Next to the window” means beside the window."
        },
        {
          id: "a2-lost-colour",
          prompt: "Write one word for gap 2.",
          answers: ["as"],
          explanation: "“The same colour as” compares the colours of two things."
        }
      ])
    ]),
    paper('a2','The school garden',[
      {id:'a2-garden-path',part:1,passage:'GARDEN CLUB\nPlease walk around the new grass. Use the path behind the shed to reach the carrots.',prompt:'What should visitors do?',choices:['Walk on the grass to reach the shed.','Go behind the shed to get to the carrots.','Leave the carrots on the path.'],answer:1,explanation:'Visitors must keep off the new grass. The path behind the shed goes to the carrots.'},
      {id:'a2-garden-plan',part:1,passage:'Hi Dan, there’s no need to bring a spade. We have plenty. Could you bring the red bucket instead? The blue one is broken. — Liz',prompt:'What does Liz ask Dan to bring?',choices:['The blue bucket.','An extra spade.','The red bucket.'],answer:2,explanation:'There are enough spades and the blue bucket is broken. Liz asks for the red bucket.'},
      ...sharedText(2, "Sally: I draw a different leaf each week and write its name under the picture.\n\nMo: I write the names of the plants on little sticks and put them in the ground.\n\nJack: I take a photo each morning. My teacher puts the pictures on our classroom wall.", [
        {
          id: "a2-garden-team",
          prompt: "Read the three accounts. Who makes things that tell visitors what is growing in the garden?",
          answer: 0,
          explanation: "Mo writes the names on little sticks and puts them by the plants so visitors can read them."
        },
        {
          id: "a2-garden-drawing",
          prompt: "Who draws pictures to keep a record of the shapes of plants?",
          answer: 2,
          explanation: "Sally draws a different leaf each week and writes its name. Jack takes photos, and Mo labels plants."
        }
      ], ["Mo", "Jack", "Sally"]),
      ...sharedText(3, "In April our class planted peas in two pots by the window. Every Friday I measured the plants with a ruler. My friend took photos. One morning we found a plant on the floor. Its long stem was all right, but the pot was broken. We put the plant in a bigger pot. At our summer show, I wanted to take that plant with me. It was too heavy, so I took my notebook and my friend brought the photos. People could see how much the plant grew each week. — Ella", [
        {
          id: "a2-garden-pot",
          prompt: "Why did Ella’s class move one plant?",
          choices: ["It needed to go to the summer show.", "The plant was not near the window.", "Its first pot was broken."],
          answer: 2,
          explanation: "The pea plant’s stem was fine after the fall, but its pot broke."
        },
        {
          id: "a2-garden-record",
          prompt: "What could visitors learn from the notebook and photos together?",
          choices: ["How the plant changed from week to week.", "How much the bigger pot cost.", "How many children visited the show."],
          answer: 0,
          explanation: "Measuring the plant and taking pictures each week shows visitors how it grew."
        }
      ]),
      ...sharedText(4, "There is a little garden behind our school wall. People outside cannot see the purple flowers, but they can [1] ___ them on warm days. Our youngest club members also check how tall the sunflowers are. They use a [2] ___ and put the numbers in a notebook each Friday.", [
        {
          id: "a2-garden-smell",
          prompt: "Choose the word for gap 1.",
          choices: ["touch", "hear", "smell"],
          answer: 2,
          explanation: "People cannot see the flowers, but on warm days they can smell them."
        },
        {
          id: "a2-garden-measure",
          prompt: "Choose the word for gap 2.",
          choices: ["ruler", "basket", "plate"],
          answer: 0,
          explanation: "A ruler shows how tall a sunflower is."
        }
      ]),
      ...sharedText(5, "Hi Dan,\nWe take care [1] ___ the young plants in the holidays. My family can water them on Monday and Friday. We need help on the days in between. Would you like [2] ___ help on Tuesday? You can bring your little sister too!\nLiz", [
        {
          id: "a2-garden-day",
          prompt: "Write one word for gap 1.",
          answers: ["of"],
          explanation: "“Take care of the plants” means look after them. The families take turns watering them."
        },
        {
          id: "a2-garden-help",
          prompt: "Write one word for gap 2.",
          answers: ["to"],
          explanation: "The invitation is “Would you like to help?” Put “to” before “help”."
        }
      ])
    ]),
    paper('a2','Sports day',[
      {id:'a2-sport-watch',part:1,passage:'SPORTS DAY\nFamilies can watch from the seats by the gate. Please keep the ground beside the running track free for the teams.',prompt:'Where should families go to watch?',choices:['To the running track with the teams.','To the seats near the gate.','To the ground between the teams.'],answer:1,explanation:'The seats by the gate are for people watching. The space beside the track is for the teams.'},
      {id:'a2-sport-shoes',part:1,passage:'Mia, my trainers are wet. Can I use your old pair for the race? Mine should be dry by tomorrow. — Ali',prompt:'Why is Ali writing?',choices:['To ask to borrow something today.','To tell Mia her shoes are wet.','To ask Mia to buy new trainers.'],answer:0,explanation:'Ali’s shoes are wet. He asks to use Mia’s old shoes for the race.'},
      ...sharedText(2, "Jade: I ran in two races last year. This time I am writing down the runners’ times for the teacher.\n\nSam: Last year I helped with the drinks. Today I am in the long jump.\n\nMatt: I only came to watch last year. This year I am here to watch my brother again.", [
        {
          id: "a2-sport-pupils",
          prompt: "Read the three accounts. Who has changed from doing a sport to helping at the event?",
          answer: 2,
          explanation: "Jade ran in two races last year. This year she helps the teacher record the results."
        },
        {
          id: "a2-sport-spectator",
          prompt: "Who has chosen to do the same thing both years?",
          answer: 1,
          explanation: "Matt watched last year and has come to watch his brother this year. The other two have new jobs."
        }
      ], ["Sam", "Matt", "Jade"]),
      ...sharedText(3, "I was the last runner in our team. When I got the red bag from Polly, two teams were already in front of us. I ran as fast as I could. Near the line I heard my dad calling, but I kept looking straight ahead. We came second. Later our teacher gave each team a picture from the race. In ours, all four runners were smiling, even Polly, who usually hates having her photo taken. I put it above my desk. — Ruby", [
        {
          id: "a2-sport-bag",
          prompt: "What did Ruby do when she heard her dad?",
          choices: ["She passed the bag to Polly.", "She kept her eyes in front of her.", "She turned to wave at him."],
          answer: 1,
          explanation: "Ruby hears Dad call, but she keeps looking ahead."
        },
        {
          id: "a2-sport-picture",
          prompt: "What was unusual about the team picture?",
          choices: ["It showed the teacher running too.", "Ruby took it before the race.", "Polly looked happy to be in it."],
          answer: 2,
          explanation: "Polly usually dislikes photos. In the team picture she is smiling."
        }
      ]),
      ...sharedText(4, "At our sports day, the last race is for the youngest pupils. When each runner crosses the line, the older children [1] ___ their hands. The runners can hear them all the way back to the seats. There is water by the gate because everyone gets [2] ___ after running on a hot afternoon.", [
        {
          id: "a2-sport-crowd",
          prompt: "Choose the word for gap 1.",
          choices: ["clap", "wash", "hold"],
          answer: 0,
          explanation: "People clap their hands to cheer. The runners can hear them."
        },
        {
          id: "a2-sport-bottle",
          prompt: "Choose the word for gap 2.",
          choices: ["thirsty", "noisy", "careful"],
          answer: 0,
          explanation: "It is hot and the runner drinks a whole bottle of water. The runner is thirsty."
        }
      ]),
      ...sharedText(5, "Hi Ali,\nYou can borrow my green shirt for the race. It is the same size [1] ___ the yellow one you wore yesterday. You can pick it up from my house after school. Please ring the bell twice. My baby brother is too young [2] ___ open the door, so one of us will answer.\nMia", [
        {
          id: "a2-sport-lane",
          prompt: "Write one word for gap 1.",
          answers: ["as"],
          explanation: "“The same size as” compares how big the two items of clothing are."
        },
        {
          id: "a2-sport-brother",
          prompt: "Write one word for gap 2.",
          answers: ["to"],
          explanation: "“Too young to open the door” means the child is too young to do it."
        }
      ])
    ])
  ];
  const b1 = [
    paper('b1','The school magazine',[
      {id:'b1-mag-message',part:1,passage:'Club writers: please send the names of your articles by Tuesday. We only need the finished articles on Friday. The names will help us plan the front page. — Sal',prompt:'What must writers do first?',choices:['Finish their articles by Tuesday.','Help Sal design the whole front page.','Tell Sal what their articles are called.'],answer:2,explanation:'Only the titles are due on Tuesday. The finished articles are due on Friday.'},
      ...sharedText(2, "Joe is new to magazines. He wants to make his recorded interviews clearer. He can only go on Thursdays after school.\n\nLena already writes articles. She is free after class on Tuesdays and would like someone to help her decide what to cut when an article is too long.\n\nA · Photo desk. On Thursdays after class, our photographer helps beginners choose the best pictures from a school event. Bring your own photographs.\n\nB · Sound room. On Thursday mornings, new reporters learn to remove background noise from recorded conversations.\n\nC · Voices club. Beginners meet after school on Thursdays. Bring a noisy recording and learn to make the speaker easier to hear.\n\nD · Editors’ team. Experienced writers work in pairs after school every Tuesday, finding shorter ways to say things without losing the important details.\n\nE · First lines. On Tuesday afternoons, reporters planning their first article write interview questions and try them out on the group.", [
        {
          id: "b1-mag-match",
          prompt: "Which group best suits Joe? Match the two people to different groups. Three groups are extra.",
          answer: 2,
          explanation: "Voices club welcomes beginners, teaches interview recording and meets after school on Thursdays."
        },
        {
          id: "b1-mag-match-lena",
          prompt: "Which group best suits Lena? Use the same five descriptions.",
          answer: 3,
          explanation: "The Editors’ team meets on Tuesdays and cuts existing articles together. The other Tuesday group plans first interviews."
        }
      ], ["A · Photo desk", "B · Sound room", "C · Voices club", "D · Editors’ team", "E · First lines"]),
      ...sharedText(3, "When we planned a magazine article about the school play, I expected to photograph the actors in their costumes. Priya, who builds the scenery, invited me to the hall after the show instead. The stage was dark except for the light from a door. My first picture showed a grey wall and a few empty boxes. Then Priya put her torch inside one box. Looking through a hole in the side, I could see a whole tiny street made of card. I chose that photograph for the article. A week later three pupils asked Priya if they could join her team. Until then, none of them had known that the windows in the stage wall actually had little rooms behind them.", [
        {
          id: "b1-mag-aim",
          prompt: "What did the photograph chosen for the article show?",
          choices: ["The actors choosing costumes.", "A part of the scenery the audience could not normally see clearly.", "The reason the actors had left the hall early.", "Priya teaching a new volunteer how to paint a wall."],
          answer: 1,
          explanation: "The photo shows a cardboard street inside a box. The audience could hardly see that detail from their seats."
        },
        {
          id: "b1-mag-detail",
          prompt: "What happened after the article appeared?",
          choices: ["The cast asked to change the costumes.", "The pupils tried building a street for the next issue.", "Priya was asked to take another photograph.", "Some readers wanted to help with scenery themselves."],
          answer: 3,
          explanation: "Three pupils asked Priya if they could join the scenery team after the article appeared."
        }
      ]),
      ...sharedText(4, "Our first magazine contained a puzzle with no answer on the page. Some readers thought we had forgotten it. [1] ___ Once they knew when to look for it, several pupils sent us solutions of their own.\n\nThere was a problem with one of those letters. The writer had found a second way of solving the puzzle. [2] ___ When they both reached the same answer by the new route, we decided to print the reader’s method beside ours.", [
        {
          id: "b1-mag-gap",
          prompt: "Choose the sentence for gap 1. Each sentence can be used once. Three sentences are extra.",
          answer: 0,
          explanation: "The promise of an answer next time explains why this issue had none. It also gives “that” in the next sentence a meaning."
        },
        {
          id: "b1-mag-gap-check",
          prompt: "Choose the sentence for gap 2.",
          answer: 3,
          explanation: "“They both” refers to two editors. They got the same result when they tested the reader’s method separately."
        }
      ], ["We explained that the solution would appear in the next issue.", "All the letters arrived a week after the second issue appeared.", "One reader wanted a larger copy of the puzzle for the classroom wall.", "Two editors tried that method separately, without looking at one another’s work.", "We asked the artist to make the cover of our next issue easier to recognise."]),
      ...sharedText(5, "The printer needs our finished pages on Monday. If we want to [1] ___ that deadline, the final editing meeting has to be on Friday. To make the best use of that afternoon, we ask writers to [2] ___ their work to us by email on Thursday. Then everyone can read it before they meet.", [
        {
          id: "b1-mag-deadline",
          prompt: "Choose the word for gap 1.",
          choices: ["earn", "catch", "hold", "meet"],
          answer: 3,
          explanation: "To “meet a deadline” means to finish the work on time."
        },
        {
          id: "b1-mag-send",
          prompt: "Choose the word for gap 2.",
          choices: ["collect", "send", "borrow", "save"],
          answer: 1,
          explanation: "The writers send their work to the editors by email. “Send” fits both the action and the direction."
        }
      ]),
      ...sharedText(6, "Asha and Len interviewed one another’s grandparents. Their story in our magazine carries two names instead [1] ___ one. Asha’s conversation was much longer [2] ___ Len’s, but they agreed to give each speaker half a page. They chose the details together.", [
        {
          id: "b1-mag-byline",
          prompt: "Write one word for gap 1.",
          answers: ["of"],
          explanation: "“Instead of one” explains that two names will take the place of one."
        },
        {
          id: "b1-mag-question",
          prompt: "Write one word for gap 2.",
          answers: ["than"],
          explanation: "“Longer than” compares the lengths of two interviews."
        }
      ])
    ]),
    paper('b1','A nature trail',[
      {id:'b1-trail-notice',part:1,passage:'TRAIL UPDATE\nThe lake path is open. Beyond the wooden seat, please turn left onto the marked path. The little bridge ahead is being repaired.',prompt:'What should walkers do when they pass the seat?',choices:['Continue towards the bridge for a better view.','Leave the lake path and follow the marked turn.','Turn back because the whole trail is closed.'],answer:1,explanation:'The lake path stays open. Visitors turn left at the wooden seat to avoid the bridge under repair.'},
      ...sharedText(2, "Ivy can walk for only half an hour. She wants to learn about tracks left by animals and prefers an activity led by a person.\n\nRavi has one hour on Saturday morning. He wants to go without a group and use his phone to find out what lives under the water.\n\nA · Mud detectives. A guide helps you name footprints on a 25-minute walk. Even when the ground is dry, she has some prints to show you.\n\nB · Dawn chorus. A guide takes you round the lake to hear morning bird calls. Allow twenty minutes.\n\nC · Footprint hunt. Walk on your own and use the pictures in our app to name land animals from their tracks. Allow twenty minutes.\n\nD · Woodland clues. Our guide explains tracks and nests along a seventy-minute trail, with stops to draw what you find.\n\nE · Pond watch. Download the guide before the walk. On the forty-minute route you choose where to stop and use short videos to identify water insects. Open all weekend.", [
        {
          id: "b1-trail-match",
          prompt: "Which activity best suits Ivy? Match the two people to different activities. Three activities are extra.",
          answer: 0,
          explanation: "Mud detectives has a guide, takes less than half an hour and teaches visitors about animal tracks."
        },
        {
          id: "b1-trail-match-ravi",
          prompt: "Which activity best suits Ravi? Use the same five descriptions.",
          answer: 4,
          explanation: "Pond watch is a forty-minute, self-guided Saturday activity. Ravi can use his phone to identify water insects."
        }
      ], ["A · Mud detectives", "B · Dawn chorus", "C · Footprint hunt", "D · Woodland clues", "E · Pond watch"]),
      ...sharedText(3, "Dad took me on the new nature trail the week before it opened. An app invited me to record sounds, and I quickly collected six: a stream, some birds, even the rattle of a loose sign. I rushed to the end hoping to add a seventh. Dad, who had recorded nothing, asked me what the birds had been doing. I could not tell him. I followed the trail again that afternoon and left my phone in my bag. Near the stream I watched two birds carrying grass to the same bush. I still like listening to my six recordings, but the part of the walk I remember best is missing from my phone.", [
        {
          id: "b1-trail-return",
          prompt: "Why did the writer follow the trail again?",
          choices: ["The app had lost the six recordings.", "Dad asked for a recording of the loose sign.", "A question showed the writer how much had gone unnoticed.", "There had been no birds near the stream that morning."],
          answer: 2,
          explanation: "Dad asked what the bird was doing. The writer had recorded it without watching it, so went back for a closer look."
        },
        {
          id: "b1-trail-view",
          prompt: "What is the writer’s opinion of the app at the end?",
          choices: ["It should only record birds that are easy to recognise.", "It can be enjoyable, although it cannot replace careful observation.", "It is only worth using when an adult comes along.", "It needs to tell people the fastest way to finish."],
          answer: 1,
          explanation: "The writer still likes the six recordings. The most memorable moment came after putting the phone down and watching."
        }
      ]),
      ...sharedText(4, "At the start of our nature walk we gave every visitor a card showing six colours but no pictures. [1] ___ That is why the same card could be used even after the spring flowers had gone.\n\nIn August, however, a visitor said one box on his card still looked empty at the end. It was the one marked white. [2] ___ He looked up at the clouds and laughed. There had been white above him for the whole walk.", [
        {
          id: "b1-trail-link",
          prompt: "Choose the sentence for gap 1. Each sentence can be used once. Three sentences are extra.",
          answer: 3,
          explanation: "Visitors can look for anything matching each colour. The activity works even when a particular flower is out of season."
        },
        {
          id: "b1-trail-link-sky",
          prompt: "Choose the sentence for gap 2.",
          answer: 1,
          explanation: "The boy looked down for something white. The guide’s reminder explains why he next looked up and spotted a cloud."
        }
      ], ["The card showed which flowers were safe to pick that spring.", "The guide reminded him that he need not limit his search to things on the ground.", "He handed his coloured pencils to a visitor who had arrived without any.", "The idea was to find anything outdoors that matched each colour.", "At first he decided to paint that empty box green instead."]),
      ...sharedText(5, "When our reporters entered the bird hide, the guide asked them to [1] ___ their voices. A bird was feeding near the water, and he did not want anyone to frighten it. As the group watched, he told them to [2] ___ attention to the bird’s feet: these were the easiest way to tell it from a similar bird.", [
        {
          id: "b1-trail-quiet",
          prompt: "Choose the word for gap 1.",
          choices: ["bend", "lower", "sink", "fold"],
          answer: 1,
          explanation: "To “lower your voice” is to speak more quietly. A quiet voice is less likely to disturb the birds."
        },
        {
          id: "b1-trail-attention",
          prompt: "Choose the word for gap 2.",
          choices: ["use", "spend", "count", "pay"],
          answer: 3,
          explanation: "“Pay attention to” means notice something carefully. The next sentence explains why the animal’s feet matter."
        }
      ]),
      ...sharedText(6, "By the time we reached the last sign, the rain [1] ___ already stopped. We took off our raincoats and studied the map. We had to choose between following the river [2] ___ climbing the hill. As the hill path looked muddy, we stayed beside the water.", [
        {
          id: "b1-trail-signs",
          prompt: "Write one word for gap 1.",
          answers: ["had"],
          explanation: "The rain stopped before the walkers reached the last sign. “Had stopped” marks the earlier event."
        },
        {
          id: "b1-trail-choice",
          prompt: "Write one word for gap 2.",
          answers: ["and"],
          explanation: "Use “between A and B” to name two choices."
        }
      ])
    ]),
    paper('b1','The book exchange',[
      {id:'b1-swap-note',part:1,passage:'You may take a book today even if you have left yours at home. Please bring one to add to the shelf by Friday. — Library team',prompt:'What does the library team allow pupils to do?',choices:['Take a book now and bring a different one later.','Keep every book they bring until Friday.','Add a book only after reading everything on the shelf.'],answer:0,explanation:'A visitor can take a book now and put a different one on the shelf by Friday.'},
      ...sharedText(2, "Kai wants a true story about a journey. His bus ride is short, so he wants a book he can read a few pages at a time.\n\nNell loves making things and has never repaired a book before. She wants simple instructions she can follow with materials already in her classroom.\n\nA · Moving House. One long, invented story follows a family travelling to a new city. The author also draws the streets they visit.\n\nB · Over the Pass. Read a climber’s diary from a real trip in the mountains. There is a separate short entry for each day.\n\nC · Train Tricks. Short travel puzzles use train times and prices. All the answers appear at the end.\n\nD · One Long Summer. A true account of a sea voyage told in three long chapters. Each chapter follows a different member of the crew.\n\nE · Mending Pages. This guide shows first-time readers how to fix torn pages and covers with paper, glue and scissors. Every step has a picture.", [
        {
          id: "b1-swap-match",
          prompt: "Which book best suits Kai? Match the two people to different books. Three books are extra.",
          answer: 1,
          explanation: "Over the Pass is a real travel diary. Its short daily entries fit the reader’s short journeys."
        },
        {
          id: "b1-swap-match-nell",
          prompt: "Which book best suits Nell? Use the same five descriptions.",
          answer: 4,
          explanation: "Mending Pages shows each repair step with pictures and uses paper, glue and scissors already in the classroom."
        }
      ], ["A · Moving House", "B · Over the Pass", "C · Train Tricks", "D · One Long Summer", "E · Mending Pages"]),
      ...sharedText(3, "Our class had been sending its oldest books to the exchange shelf. Although it was full, hardly anything ever left it. One morning I put my favourite book there. I nearly took it back when I saw that a younger pupil had picked it up. But the next day he left a note explaining which character he wanted to meet. I had always imagined I would enjoy sharing a book because someone else might like it as much as I did. I had not expected a reader half my age to notice something I had missed. Now I choose what to give away much more carefully, and I always leave a blank card inside.", [
        {
          id: "b1-swap-first",
          prompt: "How did the writer feel when a pupil first took the favourite book?",
          choices: ["Sorry that there were too few books on the shelf.", "Surprised that the pupil had read it before.", "Unsure about giving up a book that mattered so much.", "Pleased that the pupil had left a note that morning."],
          answer: 2,
          explanation: "The writer almost took the much-loved book back when another reader picked it up."
        },
        {
          id: "b1-swap-card",
          prompt: "Why does the writer now leave a blank card inside a book?",
          choices: ["To find out the address of its next reader.", "To tell readers which character to like.", "To keep a list of every book the class owns.", "To give the next reader a chance to share a new idea."],
          answer: 3,
          explanation: "A young reader noticed something the writer had missed. The blank card invites the next reader to share a thought too."
        }
      ]),
      ...sharedText(4, "At our first book exchange every owner wrote a long description of their book. Few visitors had time to finish even one description. [1] ___ With only one line to read, people found it much easier to choose.\n\nOne boy sent in the question “What would you do with a key that opened every door?” We did not know which book it belonged to. [2] ___ The next morning he brought in the correct title and we put his question beside the right book.", [
        {
          id: "b1-swap-link",
          prompt: "Choose the sentence for gap 1. Each sentence can be used once. Three sentences are extra.",
          answer: 1,
          explanation: "One question takes much less space than a long description. That explains the reference to “one line”."
        },
        {
          id: "b1-swap-link-title",
          prompt: "Choose the sentence for gap 2.",
          answer: 4,
          explanation: "The team could not tell which book the question was about. The message explains why the boy returns with the title."
        }
      ], ["Several writers later asked for a second copy of their descriptions.", "For the next exchange we asked for a single question about each story instead.", "The other owners refused to write questions about their favourite books.", "The book already had both the boy’s name and its title on the front.", "We left him a message asking him to identify it before we made the display."]),
      ...sharedText(5, "An extra shelf took up very little room, yet it made a real [1] ___ to the number of books we could display. We then invited pupils to [2] ___ part in choosing a name for it. More than sixty suggestions arrived in a single afternoon.", [
        {
          id: "b1-swap-space",
          prompt: "Choose the word for gap 1.",
          choices: ["difference", "choice", "variety", "distance"],
          answer: 0,
          explanation: "To “make a difference to” something is to have a real effect on it."
        },
        {
          id: "b1-swap-part",
          prompt: "Choose the word for gap 2.",
          choices: ["make", "take", "keep", "get"],
          answer: 1,
          explanation: "To “take part in” an activity is to join it."
        }
      ]),
      ...sharedText(6, "Our new reading club meets on Fridays. Members can borrow as many [1] ___ three books for the weekend, but they must return them on Monday. This week a younger class chose the titles. We are looking forward [2] ___ hearing which ones the older pupils recommend.", [
        {
          id: "b1-swap-ticket",
          prompt: "Write one word for gap 1.",
          answers: ["as"],
          explanation: "“As many as three” tells you the highest number of books you can take."
        },
        {
          id: "b1-swap-finish",
          prompt: "Write one word for gap 2.",
          answers: ["to"],
          explanation: "Use “look forward to” with a noun or an -ing form, here “hearing”."
        }
      ])
    ])
  ];
  const b2 = [
    paper('b2','Voices from the neighbourhood',[
      ...sharedText(1, "Some elderly interviewees used local street names that no longer appear on maps. Our editors [1] ___ pains to preserve those names exactly as the speakers used them. With the help of a retired postman we eventually managed to [2] ___ down a handwritten list of the old names. Readers can now locate the streets without our having to change the interviews.", [
        {
          id: "b2-history-pains",
          prompt: "Choose the word for gap 1.",
          choices: ["made", "took", "gave", "held"],
          answer: 1,
          explanation: "To “take pains to” do something is to take particular care. The editors worked hard to keep the old street names."
        },
        {
          id: "b2-history-track",
          prompt: "Choose the word for gap 2.",
          choices: ["arrive", "lean", "reach", "track"],
          answer: 3,
          explanation: "To “track down” a document is to find it after a search. A retired postman helped find the old list."
        }
      ]),
      ...sharedText(2, "Far [1] ___ settling the disagreement about the market’s opening day, the recording gave researchers two further dates to investigate. One turned out to be the date of a festival. The other matched a photograph, on the back of [2] ___ a visitor had written “our first Saturday here”. It gave the researchers a new lead, although they still needed independent evidence.", [
        {
          id: "b2-history-far",
          prompt: "Write one word for gap 1.",
          answers: ["from"],
          explanation: "“Far from” introduces an outcome the event did not bring about. The dispute actually grew."
        },
        {
          id: "b2-history-which",
          prompt: "Write one word for gap 2.",
          answers: ["which"],
          explanation: "“On the back of which” refers to the photograph and tells us something more about it."
        }
      ]),
      ...sharedText(3, "A street plan confirms that our witness named every market stall in the right order. Even the researcher was impressed by the [1: ACCURATE] ___ of her memory. We originally kept the interview on one computer. To make the recording [2: ACCESS] ___ to residents who cannot visit the archive, we have now placed a copy on our public website.", [
        {
          id: "b2-history-accurate",
          prompt: "Form one word from ACCURATE for gap 1.",
          answers: ["accuracy"],
          explanation: "The map confirmed every stall’s position. The researcher admired the accuracy of the speaker’s memory."
        },
        {
          id: "b2-history-access",
          prompt: "Form one word from ACCESS for gap 2.",
          answers: ["accessible"],
          explanation: "To “make something accessible to” people is to make it possible for them to use it."
        }
      ]),
      {id:'b2-history-point',part:4,passage:'Printing every page of the transcript is pointless.\n\nThere ___ every page of the transcript.',prompt:'Complete the second sentence with two to five words, including POINT unchanged. Keep the meaning the same.',answers:['is no point in printing','is no point printing'],explanation:'Both “there is no point printing” and “there is no point in printing” mean printing would serve no purpose.'},
      ...sharedText(5, "When we recorded former workers from the riverside factory, two of them remembered the final whistle quite differently. In one account, everyone went silent; in the other, a cheer rose from the yard. Our first exhibition label simply said that workers heard a whistle. It was accurate, and almost entirely beside the point. Neither speaker had been trying to tell us what a whistle sounded like. One had just lost a trade she had spent years learning; the other had already accepted a place at college. We put the two recordings side by side, with a short note about where each person had been standing. A visitor later asked which one we believed. I was tempted to send him straight to the factory records, until I realised those records could establish the closing date but would have little to say about how that afternoon felt. That is where the recordings earn their place. — Mina, volunteer editor", [
        {
          id: "b2-history-label",
          prompt: "Why does Mina describe the first label as “almost entirely beside the point”?",
          choices: ["It settled a dispute the workers themselves wanted to keep private.", "It confused visitors about the sounds heard inside the factory.", "It kept the one detail both speakers shared and lost what mattered to each of them.", "It was written before the team knew exactly when the factory closed."],
          answer: 2,
          explanation: "The label kept the fact that both people heard a whistle. It left out their different circumstances and feelings about the factory closing."
        },
        {
          id: "b2-history-records",
          prompt: "What distinction does Mina make in the final three sentences?",
          choices: ["A record can confirm the timing of an event while personal accounts reveal its meaning to different people.", "Someone standing nearer an event is likely to remember the date more accurately.", "Official records and personal accounts are equally useful for settling questions about dates.", "The personal details of an interview become reliable only after a visitor checks them."],
          answer: 0,
          explanation: "The closing date can be checked in a record. What the afternoon felt like comes from the people who experienced it."
        }
      ]),
      ...sharedText(6, "We used to file every interview under the speaker’s surname. That worked until a visitor wanted all the accounts of the old ferry. [1] ___ Within a month we could bring up every mention of a school or street, regardless of who had mentioned it.\n\nThe new index brought difficulties of its own. Two local bridges had both been called the Red Bridge. [2] ___ Only when those positions appeared alongside the entries could a visitor tell the crossings apart.", [
        {
          id: "b2-history-gap",
          prompt: "Choose the sentence for gap 1. Use each sentence once. One sentence is extra.",
          answer: 2,
          explanation: "A surname index could not bring up all the ferry recordings. A place index explains how the team could then find every mention of a school or street."
        },
        {
          id: "b2-history-gap-maps",
          prompt: "Choose the sentence for gap 2.",
          answer: 0,
          explanation: "“Those positions” refers to the points residents marked on a map. They distinguish two bridges with the same name."
        }
      ], ["We therefore asked residents to mark the location of each one on a map.", "We decided that all personal surnames should be spelt in capitals.", "We added a second index, organised around places mentioned in the recordings."]),
      ...sharedText(7, "A · Leila. I put an old map on the table and give every speaker a pencil. When two people draw the same lane in different places, I keep both copies. What matters to me is finding out which landmarks people used to describe their part of town.\n\nB · Jo. I send a rough edit to everyone I interview. One man felt that his false start and correction explained his change of mind better than my tidy version did. I restored those few seconds; the sequence on our website is the one he chose.\n\nC · Amir. Visitors often walk straight past addresses the interviews refer to because the buildings have changed. I photograph the streets as they look now and set the new pictures beside the extracts. That helps walkers work out where to stop.\n\nD · Kit. After an interview I list the things the speaker was unsure about. Those questions guide my next visit to the records office. It is surprising how often a comment about everyday life gives me a reason to open a box that nobody has requested for years.", [
        {
          id: "b2-history-roles",
          prompt: "Read sections A–D. Which volunteer lets contributors influence the final form of their own accounts? The same section may be chosen again.",
          answer: 1,
          explanation: "Jo let the speaker hear the first edit and accepted their request to keep a slip. The speaker could shape the final account."
        },
        {
          id: "b2-history-verify",
          prompt: "Who uses the recordings to decide what to investigate in a different collection?",
          answer: 3,
          explanation: "Kit took questions raised in interviews to the local archive, using one source to guide a check of another."
        }
      ], ["Leila", "Jo", "Amir", "Kit"])
    ]),
    paper('b2','Room for bicycles',[
      ...sharedText(1, "Residents remember a row of painted bicycles above the shop door. A newly discovered letter may [1] ___ light on why they were put there. The owner wrote that he could not [2] ___ the expense of an electric sign, so he persuaded an artist to paint several damaged frames instead. That detail helps explain an unusual feature of the street.", [
        {
          id: "b2-cycle-light",
          prompt: "Choose the word for gap 1.",
          choices: ["lay", "release", "deliver", "shed"],
          answer: 3,
          explanation: "To “shed light on” something is to help explain it. The letter offers a clue about the bicycle above the shop door."
        },
        {
          id: "b2-cycle-expense",
          prompt: "Choose the word for gap 2.",
          choices: ["spend", "afford", "charge", "lend"],
          answer: 1,
          explanation: "To “afford the expense” is to have enough money to pay for something. The shopkeeper used the frame because the electric sign cost too much."
        }
      ]),
      ...sharedText(2, "The road by the river was closed on account [1] ___ flooding. By midday the water had fallen, yet the police kept the barriers in place. It was not [2] ___ the bridge engineer had examined the supports that the first riders were allowed through. The wait was longer than the repair had been.", [
        {
          id: "b2-cycle-account",
          prompt: "Write one word for gap 1.",
          answers: ["of"],
          explanation: "“On account of” gives a reason and is followed by a noun or noun phrase."
        },
        {
          id: "b2-cycle-until",
          prompt: "Write one word for gap 2.",
          answers: ["until", "till"],
          explanation: "“It was not until” or “It was not till” shows that the bridge opened only after its supports had been checked."
        }
      ]),
      ...sharedText(3, "The two sets of figures for bicycle deliveries are not directly [1: COMPARE] ___ because only the second includes weekend journeys. Before drawing any conclusions, the research team requested a full [2: EXPLAIN] ___ of how the data had been collected. The courier supplied notes about routes, days and delivery times.", [
        {
          id: "b2-cycle-compare",
          prompt: "Form one word from COMPARE for gap 1.",
          answers: ["comparable"],
          explanation: "“Comparable” is an adjective after “are”. Measurements that are directly comparable can be compared fairly."
        },
        {
          id: "b2-cycle-explain",
          prompt: "Form one word from EXPLAIN for gap 2.",
          answers: ["explanation"],
          explanation: "“A full explanation of how” introduces an account of the method. The article “a” calls for a singular noun."
        }
      ]),
      {id:'b2-cycle-had',part:4,passage:'As soon as Lee joined the cycle path, his tyre burst.\n\nHardly ___ joined the cycle path when his tyre burst.',prompt:'Complete the second sentence with two to five words, including HAD unchanged. Keep the meaning the same.',answers:['had Lee','had he'],explanation:'After “hardly” at the start, put “had” before the subject. The tyre burst just after Lee joined the cycle path.'},
      ...sharedText(5, "At our Saturday bicycle workshop, volunteers used to reach for the tools the moment a rider described a problem. We could send ten people home in an hour, each with a bicycle that worked. It looked like success until one boy returned with another loose brake cable. He remembered the volunteer telling jokes, but had no idea what she had done to his bike. We tried handing the tools to the riders instead. The room got quieter: it takes more concentration to explain how a cable should feel than to tighten it yourself. We now finish fewer repairs before lunch. However, one girl recently came back to show us an old bicycle she had fixed for her little brother. We had never worked on that particular model. If our only measure were the number of jobs completed on Saturday, her achievement would show up nowhere. — Vic, workshop volunteer", [
        {
          id: "b2-cycle-count",
          prompt: "What did the boy’s second visit make the volunteers realise?",
          choices: ["Humour made cyclists too impatient to wait for help.", "Getting home with a working bike did not mean the rider had learnt to repair it.", "A bicycle that needed attention twice was probably unsafe to ride.", "Young riders struggled because the team used tools they could not buy."],
          answer: 1,
          explanation: "The boy remembered a joke but could not explain the brake repair. Returning a working bike did not show that its owner had learnt how to fix it."
        },
        {
          id: "b2-cycle-attitude",
          prompt: "What makes the girl’s return especially encouraging for Vic?",
          choices: ["She completed more repairs than the whole Saturday team.", "She showed the volunteers a quicker way to teach beginners.", "She applied what she had learnt to a bike the workshop had never handled.", "She recognised the same fault the boy had described earlier."],
          answer: 2,
          explanation: "She repaired a different model on her own. She could use her new skill in a new situation."
        }
      ]),
      ...sharedText(6, "New lockers seemed an obvious answer to bike theft at the station, yet few cyclists used them during the first month. [1] ___ Once a notice showed that any travel card would open a locker, use rose sharply.\n\nThe rise brought an unexpected complaint. Tall riders could get the upper lockers open, but smaller passengers often stood beside them looking helpless. [2] ___ With that new step in place, a child could finally reach the lock without an adult lifting them.", [
        {
          id: "b2-cycle-gap",
          prompt: "Choose the sentence for gap 1. Use each sentence once. One sentence is extra.",
          answer: 0,
          explanation: "The sign corrected the belief that passengers had to buy a key. That explains why more people used the unchanged lockers."
        },
        {
          id: "b2-cycle-gap-step",
          prompt: "Choose the sentence for gap 2.",
          answer: 2,
          explanation: "Shorter passengers could not reach the upper locks. The folding platform is the “new step” mentioned next."
        }
      ], ["Interviews revealed that many passengers assumed a separate key had to be bought.", "The station made replacement cards available at the ticket counter.", "In response, the makers fitted a folding platform below each upper door."]),
      ...sharedText(7, "A · Mari. When a bridge closed, I put diversion arrows at each turning. Several riders still missed the first turn. Watching them approach, I realised they had to choose a lane before my sign came into view. Moving it back a few metres solved the problem.\n\nB · Dan. Guidebooks disagreed about the length of a shortcut. I measured the distance twice and found the official figure was almost exactly right. I put the result on our website because people kept writing to ask how long the route really was.\n\nC · Ellie. I write about sharing paths, and my own experience is entirely from the saddle. Before each article is printed, a friend who uses a wheelchair reads it and tells me which suggestions would be awkward from her position. I often change the wording afterwards.\n\nD · Sol. People praised the new racks outside my shop and then left their bikes elsewhere. Their concern turned out to be whether anybody walking past after dark could see a person trying to cut a lock. Now I am asking the council for better lighting.", [
        {
          id: "b2-cycle-voices",
          prompt: "Read sections A–D. Who found that the position of some information affected whether riders could act on it in time? The same section may be chosen again.",
          answer: 0,
          explanation: "Mari moved the sign to a point before the turn. Riders needed time to change direction."
        },
        {
          id: "b2-cycle-reader",
          prompt: "Who regularly checks whether their advice makes sense to another kind of path user?",
          answer: 2,
          explanation: "Ellie asked a wheelchair user to read each article before publication. That helped her account for other people using the streets."
        }
      ], ["Mari", "Dan", "Ellie", "Sol"])
    ]),
    paper('b2','What a museum chooses to show',[
      ...sharedText(1, "An old receipt [1] ___ doubt on the date printed on a clock’s label. It describes a clock with the same unusual blue dial two years before ours was supposedly made. The curator is keeping an open [2] ___ for now: there may once have been a second clock like it. She has asked a specialist to inspect the marks inside the case.", [
        {
          id: "b2-museum-doubt",
          prompt: "Choose the word for gap 1.",
          choices: ["caught", "held", "cast", "sent"],
          answer: 2,
          explanation: "To “cast doubt on” a claim is to give someone reason to question it. The receipt is older than the date on the label."
        },
        {
          id: "b2-museum-mind",
          prompt: "Choose the word for gap 2.",
          choices: ["thought", "view", "mind", "sense"],
          answer: 2,
          explanation: "To “keep an open mind” is to wait for enough evidence before reaching a conclusion."
        }
      ]),
      ...sharedText(2, "A visitor discovered a button under a display case. It was by no [1] ___ certain that the button belonged to the coat inside, even though the materials looked similar. The curator asked staff to leave the objects exactly [2] ___ they were until both could be photographed. The original positions might help to explain how the button got there.", [
        {
          id: "b2-museum-means",
          prompt: "Write one word for gap 1.",
          answers: ["means"],
          explanation: "“By no means certain” expresses strong doubt. Finding a button under the case does not establish where it came from."
        },
        {
          id: "b2-museum-where",
          prompt: "Write one word for gap 2.",
          answers: ["where", "as"],
          explanation: "“Exactly where they were” keeps the objects in place. “Exactly as they were” also works here and keeps their condition unchanged."
        }
      ]),
      ...sharedText(3, "The caption for two pieces from different centuries was unintentionally [1: LEAD] ___ because it suggested that they formed a pair. The editor accepted [2: RESPONSIBLE] ___ for the mistake and added the date of each piece. She then invited a reader unfamiliar with the display to check the new wording.", [
        {
          id: "b2-museum-lead",
          prompt: "Form one word from LEAD for gap 1.",
          answers: ["misleading"],
          explanation: "A misleading caption gives someone the wrong idea. A misled person has been given that wrong idea."
        },
        {
          id: "b2-museum-responsible",
          prompt: "Form one word from RESPONSIBLE for gap 2.",
          answers: ["responsibility"],
          explanation: "“Accept responsibility for” means agree to take charge of something. “Responsibility” is the noun."
        }
      ]),
      {id:'b2-museum-have',part:4,passage:'A specialist is going to clean the painting for us next week.\n\nWe are going to ___ by a specialist next week.',prompt:'Complete the second sentence with two to five words, including HAVE unchanged. Keep the meaning the same.',answers:['have the painting cleaned','have our painting cleaned'],explanation:'Use “have” followed by the object and a past participle when someone else does the work. The painting is what gets cleaned.'},
      ...sharedText(5, "A travelling exhibition offered us a painted chest, but the owner would lend it for only three weeks. Our term lasted ten. I had nearly turned the offer down when a colleague asked whether the empty weeks might be worth exhibiting too. After the chest went home, we kept its outline on the floor and displayed the letters that had made the loan possible. I expected complaints. Instead, pupils began asking who decided which objects travelled and why museums sometimes refused one another. A teacher told me that when the chest had been present, her class had asked almost entirely about the pattern on its lid. I would happily borrow the chest again. What I would hesitate to borrow is a second object simply to fill its place. The empty space had allowed a different kind of curiosity to surface, one that our usual timetable left little room for. — Rae, gallery designer", [
        {
          id: "b2-museum-assistant",
          prompt: "Why does Rae report the teacher’s comments about the class?",
          choices: ["They show that the chest and its absence prompted different lines of enquiry.", "They explain why the pupils preferred borrowing objects to visiting galleries.", "They suggest that few pupils noticed the design when the chest was on display.", "They reveal why the owner had agreed to lend the chest for only three weeks."],
          answer: 0,
          explanation: "With the chest present, pupils asked about its lid. With it gone, they asked how a museum loan works. The teacher connects these two kinds of enquiry."
        },
        {
          id: "b2-museum-solution",
          prompt: "What is Rae reluctant to do in a future exhibition?",
          choices: ["Accept an object whose owner might ask questions about its display.", "Display correspondence unless the pupils have requested it.", "Show the chest again after pupils have studied the pattern on it.", "Replace an object automatically without considering what its absence could teach."],
          answer: 3,
          explanation: "Rae would lend the chest again. Its empty space raised questions of its own, so a replacement need not be automatic."
        }
      ]),
      ...sharedText(6, "Our catalogue described the miniature railway as a single purchase in 1912. Then a restorer noticed that the wheels on the back carriage were a different size. [1] ___ The invoice she found confirmed that the carriage had been ordered separately, almost twenty years later.\n\nThe restorer still wanted to know who had actually built it. The invoice gave only the name of the shop that sold it. [2] ___ Those initials matched the signature of a local maker in our collection of trade letters. The gap in the catalogue could at last be filled.", [
        {
          id: "b2-museum-gap",
          prompt: "Choose the sentence for gap 1. Use each sentence once. One sentence is extra.",
          answer: 1,
          explanation: "The different wheels suggested a later addition. Searching old bills explains how the restorer found the invoice in the next sentence."
        },
        {
          id: "b2-museum-gap-name",
          prompt: "Choose the sentence for gap 2.",
          answer: 2,
          explanation: "The shop was not the maker. The letters scratched into the seat are “those initials” that help identify who made it."
        }
      ], ["The shop later asked permission to sell postcards showing the engine.", "She wondered whether that carriage was a later addition and went through the old bills.", "Examining the underside of a seat, she noticed two letters scratched into the wood."]),
      ...sharedText(7, "A · Oren. I put photographs taken with the same sort of camera together. Visitors can see how shorter exposures changed what it was possible to photograph. They can follow that development even if they do not remember any of the dates from the entrance panel.\n\nB · Bea. When a borrowed portrait went home, I left its hook empty. Instead of putting another picture there, I asked visitors to write down what they remembered seeing. Regular visitors returned to compare their memories with other people’s notes.\n\nC · Noor. I hung two maps side by side because they showed different uses of the same land. People assumed the newer one corrected mistakes in the older one. I added an explanation of what each mapmaker had been asked to record.\n\nD · Jules. Beside a small clay pot I showed a film of someone making a similar one. Visitors sometimes watched the hands in the film several times before looking at the pot. A few even tried moving their own fingers in the same way.", [
        {
          id: "b2-museum-curators",
          prompt: "Read sections A–D. Which curator changed a display after discovering that visitors had inferred a relationship the curator had not intended? The same section may be chosen again.",
          answer: 2,
          explanation: "Visitors thought one map corrected an older map. Noor changed the label to explain their different purposes."
        },
        {
          id: "b2-museum-absence",
          prompt: "Who made an absent object the starting point of an activity for visitors?",
          answer: 1,
          explanation: "Bea left the hook of a missing portrait empty and asked visitors to write down their impressions."
        }
      ], ["Oren", "Bea", "Noor", "Jules"])
    ])
  ];
  return {a2, b1, b2};
});
