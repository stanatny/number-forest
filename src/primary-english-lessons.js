/* Shared course materials for the primary English pilot and its writing reviewer. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LESSONS = factory();
})(globalThis, function () {
  'use strict';
  return [
    {
      id: 'pre-en-17', grade: 0, title: 'A Cat on the Map',
      summary: 'Read a little word and show what it means.',
      goal: 'I can put sounds together to read a new word.',
      steps: [
        {
          title: 'Read a familiar word', instruction: 'Point to each letter. Slide the sounds together.',
          materialLabel: 'Word card', material: 'map',
          audio: 'Point to the letters. Say their sounds. Now slide them together.',
          feedback: 'A map shows you where things are. Trace a path on your hand.',
          observe: '请先确认孩子学过这几个字母音，观察能否自己合音。只有操作提示可点听。'
        },
        {
          title: 'Try a new word', instruction: 'Read this word to your partner. Try the action on the table.',
          materialLabel: 'Word card', material: 'tap',
          feedback: 'Tap the table with one finger. How did the last letter sound?',
          observe: '首次尝试前遮住提示性图片、暂停示范。孩子能否读出三个音并合音？能否用动作说明词义？分别记录。'
        },
        {
          title: 'Make the cat move', instruction: 'Make a pretend cat with one hand. Read the line. Use your other hand to act it out.',
          materialLabel: 'Action card', material: 'Pat a cat.',
          audio: 'Make a pretend cat with one hand. Read the line and show your partner what to do.',
          feedback: 'One hand is the cat. The other hand gives it a gentle pat.',
          observe: '换了新动作词后，能否先读出词，再轻拍假想的小猫？可用手势或中文说明。'
        }
      ]
    },
    {
      id: 'pre-en-21', grade: 0, title: 'Can I Have a Ticket?',
      summary: 'Choose a trip, ask for a ticket and answer the clerk.',
      goal: 'I can ask for what I want and answer one more question.',
      steps: [
        {
          title: 'Meet the clerk', instruction: 'Listen. Hold up the number of fingers you hear.',
          audio: 'Welcome to the ferry! Two tickets for the park. Here you are.',
          feedback: 'Two fingers for two tickets. Now it is your turn to travel.',
          observe: '请家长当售票员。先看孩子能否听懂数量，不要求复述整句。'
        },
        {
          title: 'Buy your ticket', instruction: 'Pick the park or the bay. Tell your partner where you want to go. Ask for a ticket.',
          audio: 'Hello, traveller! Where would you like to go?',
          feedback: 'Did the clerk hear where you want to go? Take your pretend ticket.',
          observe: '请等孩子自己向售票员提出请求，可接受短句。若只说出地名，成人可以自然回应再给一次机会。'
        },
        {
          title: 'One more question', instruction: 'Listen to the clerk. Pick a seat and tell the clerk your choice.',
          audio: 'Would you like a seat by the window or a seat by the door?',
          feedback: 'Give your ticket to your partner. Swap jobs and sell the next one!',
          observe: '看孩子能否听清新的二选一问题，再自行表达选择；可记孩子原话，不要求打字。'
        }
      ]
    },
    {
      id: 'primary-1-book-club', grade: 1, title: 'Find the Book Club',
      summary: 'Use an invitation and listen for a change of room.',
      goal: 'I can use a short note and tell a friend when the plan changes.',
      steps: [
        {
          title: 'Read the invitation', instruction: 'Where does the card tell you to go?',
          materialLabel: 'Club card', material: 'BOOK CLUB\nFriday · Room 2\nBring a book.',
          options: ['Room 1', 'Room 2', 'Room 3'], answer: 1,
          feedback: 'The card says Room 2. Point to the number that helped you.',
          observe: '给孩子自己读卡片的时间。观察能否指出作答所依据的文字。'
        },
        {
          title: 'Listen to the club message', instruction: 'Which room should you go to today?',
          audio: 'Hello, book club! Room two is closed today. Please come to room three. See you there!',
          options: ['Room 1', 'Room 2', 'Room 3'], answer: 2,
          feedback: 'Go to Room 3 today. The message changed the room.',
          observe: '先收起音稿。留意孩子是否把原房间与变更后的房间分清，可重听。'
        },
        {
          title: 'Help a friend', instruction: 'Your friend missed the message. Say where to go and what to bring.',
          response: 'My message to a friend …',
          feedback: 'Can your friend find Room 3 and bring a book? Try saying it a second way.',
          observe: '孩子可以口头留言，由成人选择是否记原话。地点来自广播，携带物来自原卡片，分开观察。'
        }
      ]
    },
    {
      id: 'primary-1-lost-and-found', grade: 1, title: 'A Note for Lost and Found',
      summary: 'Find the right school bag and leave its owner a note.',
      goal: 'I can describe an object and tell someone where to find it.',
      steps: [
        {
          title: 'Read the labels', instruction: 'Mia needs her bag. Which bag matches her card?',
          materialLabel: 'Mia’s card', material: 'MY BAG\nBlue with a yellow star.\nMia',
          options: ['Blue · yellow star', 'Blue · red star', 'Red · yellow star'], answer: 0,
          feedback: 'Mia’s bag is blue and the star is yellow. Both details match.',
          observe: '两种相似干扰分别只匹配一条线索。观察孩子能否读出颜色和标记。'
        },
        {
          title: 'Find the pick-up place', instruction: 'Listen to the helper. Where can Mia collect her bag?',
          audio: 'I found Mia’s bag by the gate. I put it on the desk in the library. Mia can pick it up there.',
          options: ['At the gate', 'In the library', 'In the classroom'], answer: 1,
          feedback: 'The helper found the bag by the gate. Mia can collect it in the library.',
          observe: '区分“在哪发现”和“现在去哪拿”。如需重听，请把两处地点作比较。'
        },
        {
          title: 'Leave Mia a note', instruction: 'Tell Mia which bag you found and where it is now. Write a line or two on paper or here.',
          response: 'Hi Mia, …',
          feedback: 'Read your note to a partner. Can they pick the right bag and find it?',
          observe: '是否有辨认物品的细节和领取地点？可以让孩子先口述再落笔，记录真实帮助程度。'
        }
      ]
    },
    {
      id: 'primary-3-reply-to-sam', grade: 3, title: 'A Letter for Sam',
      summary: 'Listen to the new club plan and write back to a friend.',
      goal: 'I can answer a friend’s questions and use details from two sources.',
      steps: [
        {
          revision: 2,
          title: 'Listen to the club notice', audioLabel: 'Club notice', instruction: 'Where should Sam go, and can his sister come?',
          audio: 'A quick change for Friday’s book club. The library is being painted, so we are meeting in the art room. Your brothers and sisters are welcome. We have spare chairs, but please bring a book you would like to share.',
          options: ['Library · bring his sister', 'Art room · bring his sister', 'Art room · go alone', 'Library · go alone'], answer: 1,
          feedback: 'The art room is our new meeting place. Sam’s sister is welcome too.',
          observe: '分别核对地点和访客信息，留意是否因听到第一个地点就选错。'
        },
        {
          revision: 2,
          title: 'Find the art room', instruction: 'Sam turns left and stops at the first door on his right. What should he do next?',
          materialLabel: 'School guide', material: 'Start at the front doors. Walk past the school office and turn left. The art room is the second door on the right.',
          options: ['Go in through this door.', 'Cross to the door opposite him.', 'Go to the next door on his right.'], answer: 2,
          feedback: 'Sam turns left, then looks for the second door on his right. Give the route aloud while your partner traces it.',
          observe: '先看孩子能否把转向、门的次序和位置读准。答完后，让同伴按孩子说的路线走一遍。'
        },
        {
          title: 'Write back', instruction: 'Write about 100 words to Sam. Use the club news and the route. Choose your own book and say why you chose it. Reread your reply and improve one detail.',
          materialLabel: 'Sam’s email', material: 'Hi! I’m looking forward to Friday. Which book should I bring? How do I get to the new room from the front doors? My little sister loves stories. Can she come too?\nSee you soon,\nSam',
          response: 'Hi Sam, …',
          feedback: 'Read Sam’s three questions again. Can he choose a book, find the room and make a plan with his sister?',
          observe: '按来信三个问题、路线清楚程度和表达连贯性给一条具体反馈；孩子自行修改。'
        }
      ]
    },
    {
      id: 'primary-5-who-picks-the-books', grade: 5, title: 'Who Picks the Books?',
      summary: 'Weigh two views and make a case for your own book-club rule.',
      goal: 'I can compare two viewpoints, build an argument and revise it for a reader.',
      steps: [
        {
          revision: 2,
          title: 'Listen to the librarian', audioLabel: 'Librarian’s view', instruction: 'Which change does the librarian want the club to try?',
          audio: 'Last term our book club voted for a detective novel. Everyone loved its cover, but several younger readers gave up after chapter one. I still want pupils to suggest titles. Before we vote, I would like everyone to try a page from each book and say how it feels to read.',
          options: ['Let two groups vote for different books.', 'Vote first, then try a page of the winning book.', 'Try a page of each book, then vote.'], answer: 2,
          feedback: 'She wants pupils to have a voice and to check that they can read the book they choose.',
          observe: '答后请孩子用录音里的一个细节解释，这条新规则想解决什么问题。'
        },
        {
          revision: 2,
          title: 'Read Tess’s letter', instruction: 'Why does Tess tell the club about the funny comic?',
          materialLabel: 'Letter to the club', material: 'Dear Book Club,\nWhen adults picked every title last year, my friends stopped bringing their own ideas. This year our vote led me to a funny comic I would never have opened. Let each member put a book on the list, even if nobody else has heard of it yet.\nTess',
          options: ['To show how other members helped her discover a book.', 'To explain why funny books are easier for new readers.', 'To describe how she persuaded her friends to vote for her book.'], answer: 0,
          feedback: 'Tess says she would never have opened the comic on her own. Tell a partner one rule both Tess and the librarian might accept.',
          observe: '观察孩子是否能从来信找出依据，再用自己的话比较两人的主张。'
        },
        {
          title: 'Write an essay for your teacher', instruction: 'Your English teacher wants your view. Write a 140–190 word essay. Discuss pupils’ choice, reading difficulty and one idea of your own. Give your view and support it with examples. Ask a reader which reason is least clear, then revise that part.',
          materialLabel: 'Essay question', material: 'Should pupils choose all the books for a school reading club?',
          response: 'My essay …',
          feedback: 'Underline a reason and the example that supports it. Check that your conclusion answers the question.',
          observe: '看有没有讨论两个给定要点、提出新角度、举例支撑并采纳反馈。词数是写作条件之一。'
        }
      ]
    },
    {
      id: 'primary-2-a2-key', grade: 2, checkpoint: 'A2 Key for Schools',
      title: 'An Afternoon at the Library',
      summary: 'Read a notice, match a reader to a message and write a note to a friend.',
      goal: 'I can understand a short message and give a friend the details they need.',
      steps: [
        {
          title: 'A message about the class trip', audioLabel: 'Trip message',
          instruction: 'What time should you be at school on Friday?',
          audio: 'Here is a message about our class trip. Our tickets say ten o’clock. That is when the farm opens. The bus leaves school at nine o’clock. Please be at school at a quarter to nine, so we have time to find our seats.',
          options: ['At 8:45.', 'At 9:00.', 'At 10:00.'], answer: 0,
          feedback: 'Be at school at 8:45. The bus leaves at nine, and the farm opens at ten.',
          observe: '孩子能否分清到校、发车和开门三个时间，并把 a quarter to nine 对应到数字？'
        },
        {
          title: 'Read the notice', instruction: 'What should children do today?',
          materialLabel: 'Notice on the library door',
          material: 'ART CLUB TODAY\nLeave your pictures with Jo at the front desk. The art room is full today. Come back on Friday to see your pictures on the wall.',
          options: ['Give their pictures to Jo.', 'Put their pictures on the wall.', 'Bring their pictures back on Friday.'],
          answer: 0,
          feedback: 'Jo is collecting the pictures today. Friday is the day to come and look at them.',
          observe: 'A2 读写第1部分选项节选。能否区分今天要做的事与周五才发生的事？'
        },
        {
          title: 'Read three messages', instruction: 'Who can go to the library only in the morning on Saturday?',
          materialLabel: 'Messages from three friends',
          material: 'Kim\nI have a swimming lesson at ten on Saturday. I can go to the library after lunch. I want to look at the new comics.\n\nBen\nMy sister and I play football after lunch on Saturday. We can go to the library before that. It opens at nine.\n\nEva\nI’m free all day on Saturday. I can meet you at the library whenever you like. My bus stops outside.',
          options: ['Kim', 'Ben', 'Eva'], answer: 1,
          feedback: 'Ben is free before lunch and has football afterwards. Kim is free later, and Eva can come at any time.',
          observe: 'A2 读写第2部分的三文本匹配节选。观察孩子如何用 only 排除也能在上午出门的 Eva。'
        },
        {
          title: 'Write a note to Pat', instruction: 'Write 25 words or more in English. Include all three things in your note.',
          materialLabel: 'Your note',
          material: 'You want to go to a library with your friend Pat.\n• Invite Pat to come with you.\n• Tell Pat when to meet you.\n• Say what you would like to do there.',
          response: 'Hi Pat, …',
          feedback: 'Read your note as Pat. Would you know you were invited, when to meet and what you could do together?',
          observe: 'A2 读写第6部分。核对三个交际点、信息顺序和基本用语。写够25词只是任务条件之一。'
        }
      ]
    },
    {
      id: 'primary-3-b1-preliminary', grade: 3, checkpoint: 'B1 Preliminary for Schools',
      title: 'The First School Broadcast',
      summary: 'Read a real-world message and a student’s account, then reply to an email.',
      goal: 'I can infer how someone felt and respond to a friend’s email in detail.',
      steps: [
        {
          title: 'Listen to a young reporter', audioLabel: 'Reporter’s account',
          instruction: 'What surprised the reporter about the interview?',
          audio: 'I was worried my questions for the school cook were too ordinary. I nearly spent lunch writing some clever ones instead. When I asked about her first meal at school, she laughed and told me a story she had never told the pupils. I forgot to look at the rest of my list. Afterwards my editor said that story was the best part of the interview.',
          options: ['The cook was ready for every question on the list.', 'The editor preferred the questions prepared at lunch.', 'A simple question brought out a good story.'], answer: 2,
          feedback: 'The reporter worried about asking ordinary questions. One of those questions led to an unexpected story the editor liked.',
          observe: '能否将开头的担心、采访中的转折和编辑的评价联系起来，而非只抓住 cook 或 editor？'
        },
        {
          title: 'Read a message', instruction: 'Why did Ana send this message?',
          materialLabel: 'Radio club group chat',
          material: 'The interview is still on Friday, but the hall is being used for a concert. If you know somewhere quiet where six of us can sit, could you tell me before lunch?\nAna',
          options: ['To ask where the interview could take place.', 'To find out who can move the interview to another day.', 'To invite other students to join the interview team.'], answer: 0,
          feedback: 'The day and group are already settled. Ana needs a suggestion for a different place.',
          observe: 'B1 阅读第1部分节选。能否把暂时的场地困难与发消息的交际意图区分开？'
        },
        {
          title: 'Read Jo’s account', instruction: 'Why does Jo feel differently about the machine at the end of the story?',
          materialLabel: 'Jo writes for the school magazine',
          material: 'The first thing I noticed about the radio club was the red light outside the studio. If it was on, someone’s voice was going out to every classroom. I wanted that voice to be mine. When I joined, though, our teacher put me in charge of a machine with six little buttons. I spent a whole lunch break learning which one started the music.\n\nOur first guest was Mr Green, who had worked in the school kitchen for thirty years. Before the programme, he and I were getting some water when he told me about his first day. He had made enough soup for everybody but had forgotten the spoons. We both laughed. I thought he would be a wonderful guest.\n\nAs soon as the red light came on, Mr Green seemed to forget how to talk. He gave very short answers to the presenter, and the last question on her list arrived four minutes too early. I could see her looking at me through the glass. My hand was already on the music button when I remembered the spoons. I wrote one word on a piece of paper and held it against the window.\n\nThe presenter understood. By the time Mr Green finished telling his story, people in the nearest classroom were laughing so loudly that we could hear them through the wall. After school, two girls told the presenter how much they had enjoyed her last question. She started to explain whose idea it had been, but the bus arrived.\n\nAt the next meeting our teacher asked if anybody wanted to present the new show. For once I kept my hand down. I had already pulled my chair up to those six buttons. I wondered what else I might notice from there.',
          options: [
            'It means she can avoid the part of a broadcast she still finds frightening.',
            'It might give her a better chance of presenting a programme of her own.',
            'It helps her show listeners who really thought of an interesting question.',
            'It gives her a chance to guide a programme even when listeners cannot see her.'
          ], answer: 3,
          feedback: 'At first Jo wants to be heard. Later she notices something the presenter misses and helps the interview from behind the glass. She chooses the same seat again.',
          observe: 'B1 阅读第3部分四选一节选。请孩子把开头想主持、录音间的纸条、结尾选座位三处证据连起来。'
        },
        {
          title: 'Reply to Leo', instruction: 'Write an email of about 100 words. Use all four notes to reply to Leo.',
          materialLabel: 'Leo’s email and your notes',
          material: 'Hi!\nOur class can make a radio show next week! How do you feel about that?\n[Give your reaction.]\n\nWe could interview a teacher or a pupil. Which would you prefer, and why?\n[Choose and explain.]\n\nCan you meet in the studio on Tuesday after school?\n[You are busy. Suggest another time.]\n\nWhat shall I bring to the meeting?\n[Make a suggestion.]\n\nSee you,\nLeo',
          response: 'Hi Leo, …',
          feedback: 'Check that Leo can tell how you feel, which guest you prefer and why, when you can meet and what he should bring.',
          observe: 'B1 写作第1部分。按内容、交际达成、组织和语言评阅，查看四条提示是否都得到自然回应。'
        }
      ]
    },
    {
      id: 'primary-5-b2-first', grade: 5, checkpoint: 'B2 First for Schools',
      title: 'Who Gets a Say?',
      summary: 'Choose a word in context, interpret a magazine article and develop an argument.',
      goal: 'I can interpret a writer’s change of view and support a position in an essay.',
      steps: [
        {
          title: 'Listen to a student photographer', audioLabel: 'Exhibition interview',
          instruction: 'How does the speaker feel about the way the photographs were chosen?',
          audio: 'I had expected the judges to pick the sharpest pictures, so I was rather disappointed when mine stayed in its envelope. The winning photo was a little blurred. But you could tell, just from the way the two runners were looking at each other, why finishing together mattered more to them than coming first. I would still ask the judges to explain their choices next time, especially to beginners. As for entering that particular picture in the exhibition, though, I can see their point.',
          options: ['The judges gave a good explanation but chose the wrong photograph.', 'The judges made a fair choice but could have explained it better.', 'The judges should have separate rules for beginners and experienced photographers.'], answer: 1,
          feedback: 'The speaker comes to appreciate what the winning picture communicates, while still wanting clearer explanations from the judges.',
          observe: '能否分开说出对获奖作品的认同，以及对评选过程仍保留的意见？'
        },
        {
          title: 'Complete the article', instruction: 'Which word fits the gap?',
          materialLabel: 'An article about school projects',
          material: 'Each term our school council considers ideas for a small project. In the past, teams had to explain their idea in a speech. A confident speaker could usually count on getting plenty of votes, even when nobody was quite sure what the project would cost. This year the council decided to (1) _____ that problem into account. Each team was given a table where it could show its calculations, sketches and materials. Visitors had time to ask questions before they voted. The change made the final choice harder: several ideas that had sounded quite ordinary in a speech turned out to be worth a second look.',
          options: ['bring', 'take', 'keep', 'make'], answer: 1,
          feedback: 'The expression “take something into account” means to consider it when making a decision. The council changed how it organised the vote.',
          observe: 'B2 阅读与英语运用第1部分四选一完形节选。检查是否识别完整搭配 take something into account。'
        },
        {
          title: 'Read the magazine article', instruction: 'What does the writer suggest by comparing the two versions of the map?',
          materialLabel: 'A map of our own · by Maya Bell',
          material: 'Our school was preparing a map for new pupils. I was asked to draw it because I had won an art prize. Receiving the news, I pictured a small signature in the corner and my drawing pinned inside every classroom. I spent two evenings drawing just the roof of the sports hall. Each tile had its own tiny patch of shadow. On the third evening my brother pointed out that the school had two sports halls. My picture showed the prettier one, which was hardly ever open.\n\nThe teacher suggested I try the map on someone who had never seen the school. I took my cousin along on a quiet afternoon and asked her to find the library. She held the sheet in both hands, turned it around twice and set off with such purpose that I thought the experiment was over. It took me a moment to realise she was following a pupil carrying a book. My cousin laughed when she saw my face. On paper, she explained, both buildings looked much the same from the front gate.\n\nAt our next meeting, everyone had a proposal. The caretaker recommended marking the doors that stayed locked in wet weather; the music teacher wanted every practice room included. Both suggestions were perfectly reasonable. By the time I had fitted them in, however, the print was so small that even I had to bring the page up to my nose. Asking everybody had produced a remarkably fair map, if fairness meant giving each person an equally unreadable sentence.\n\nThat Friday I stood by the gate with a blank sheet. This time I asked three new pupils to take me to the library and talk as they walked. None of them used the building names. Two mentioned a tree shaped like an umbrella; one listened for the piano in a room just before the turning. The tree went onto the next map. The piano didn’t, because on Mondays that room was empty. For the first time I could explain why one detail had earned its space and another had lost it.\n\nA month later the school office put the new map on its website. There were still a few mistakes. Someone pointed out a path that a wheelchair could not get along, for example, and we added another route. The two maps now hang above my desk. People assume I keep the first as a reminder of how much my drawing has improved. In fact I still prefer its roof, and on a rainy afternoon I might well draw those tiles again. But when a visitor asks for directions, I know which sheet I want them to be holding. The interesting part of the job, it turns out, began when I stopped imagining what my work would look like on a wall and watched what someone actually did with it.',
          options: [
            'The early map would still be her first choice if it included the most recent corrections.',
            'The later map owes its success to finding space for each suggestion that the school received.',
            'The artistic detail she values and the information a visitor needs can lead to different choices.',
            'The advantage of the later map lies in the greater accuracy of its drawings of the buildings.'
          ], answer: 2,
          feedback: 'Maya still values the first roof as a drawing. For directions she chooses the other sheet, whose details were tested with people using it. The locked doors and piano show why she could not simply include every suggestion.',
          observe: 'B2 阅读与英语运用第5部分四选一节选。看孩子能否结合末段的保留态度和试用经过，排除“收录所有意见”和“画得更准”两种误读。'
        },
        {
          title: 'Write an essay', instruction: 'Your English class has been discussing how schools make decisions. Write an essay for your teacher in 140–190 words. Discuss both notes, add a different idea of your own and give reasons for your view.',
          materialLabel: 'Essay question',
          material: 'Should pupils have a say in how their school spends its money?\n\nWrite about\n1. how well pupils understand what the school needs\n2. the time it takes to reach a decision\n3. one idea of your own.',
          response: 'Write your essay here …',
          feedback: 'Find the part that shows your position. Check how you developed each of the two notes and your own idea. Does your conclusion follow from your reasons?',
          observe: 'B2 写作第1部分必答议论文。按内容、交际达成、组织、语言评阅，检查两项给定观点和独立的第三项，注意论据、衔接和结论。'
        }
      ]
    }
  ];
});
