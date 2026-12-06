/* Original partner activities and practice materials for the family English route. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnglishRoadmapJunior = factory();
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';

  function activity(title, instruction, feedback, observe) {
    return { title, instruction, feedback, observe };
  }

  function hearing(title, instruction, audio, feedback, observe) {
    return { ...activity(title, instruction, feedback, observe), audio };
  }

  function page(title, instruction, materialLabel, material, feedback, observe) {
    return { ...activity(title, instruction, feedback, observe), materialLabel, material };
  }

  function illustrated(step, ...frames) {
    if (frames.length === 1) {
      const [image, imageAlt] = frames[0];
      return { ...step, image, imageAlt };
    }
    return { ...step, pictures: frames.map(([src, alt]) => ({ src, alt })) };
  }

  function choice(step, options, answer) {
    return { ...step, options, answer };
  }

  function writing(title, instruction, response, criteria, example, feedback, observe) {
    return { ...activity(title, instruction, feedback, observe), response, review: { criteria, example } };
  }

  function pre(id, stage, term, unit, title, summary, goal, steps) {
    return { id: 'en-' + id, grade: 0, stage, term, unit, title, summary, goal, steps };
  }

  function primary(id, grade, term, unit, title, summary, goal, steps) {
    return { id: 'en-' + id, grade, term, unit, title, summary, goal, steps };
  }

  const preschool = [
    pre('tiny-table', '小班', 1, 1, 'A Place for Bear',
      'Set a little table for a pretend guest.', 'I can hear a request and give someone an object.', [
        illustrated(activity('Meet your guest', 'Point to Bear, the cup and the spoon as a grown-up names them. Find a real spoon and cup. Make one hand into Bear and let him touch each thing.',
          'Give Bear a little wave. Put both things within reach.', '先用孩子熟悉的实物建立词义，第一遍由成人边说边示范。'),
          ['assets/preschool/props/teddy.webp', 'A teddy bear.'],
          ['assets/preschool/props/cup.webp', 'A cup with a handle.'],
          ['assets/preschool/props/spoon.webp', 'A spoon.']),
        hearing('Bear asks for help', 'Listen to Bear. Give Bear what he asks for.',
          'Hello! A spoon, please. Thank you!', 'Bear can stir his soup with the spoon. Let him have a little taste.',
          '第二遍先等孩子自己递物。记录独立行动、手势帮助或需要重示范。'),
        activity('Serve another guest', 'Swap jobs. Choose something for your guest by pointing or asking. Can your guest find it?',
          'Your guest can name what you chose. Try again with a bowl at your next meal.', '可用动作、中文或英语表达；换物品时再观察理解。')
      ]),
    pre('sock-puppets', '小班', 1, 2, 'Two Socks Say Hello',
      'Turn a pair of socks into talkative puppets.', 'I can join a greeting and respond to an action word.', [
        illustrated(activity('Wake a puppet', 'Point to the sock. Put one over your hand, or make your hand into a puppet. Gently wake it and say hello together.',
          'Make your puppet look at the person who spoke.', '成人先演示一次，可以只让孩子看、摸或挥手。'),
          ['assets/preschool/bay-cards/sock.webp', 'A sock to turn into a hand puppet.']),
        hearing('Follow the puppet', 'Let your puppet listen. Show what it wants you to do.',
          'Hello, little sock! Wave to me. Wave, wave! Now rest.',
          'Let the two puppets wave at each other and settle down.', '观察听到 wave 和 rest 时的动作；先保持成人手偶不动。'),
        activity('Choose a goodbye', 'Your puppet is leaving. Give it a wave, a nod or a word. Let the other puppet answer.',
          'Try the same goodbye at the door with someone in your family.', '记下孩子自己发起的告别方式。')
      ]),
    pre('folded-page', '小班', 1, 3, 'Who Is Behind the Page?',
      'Share a tiny lift-the-flap story with a partner.', 'I can find a story character and show what happens.', [
        illustrated(page('Make a little book', 'Show how you would turn a page of this book. Fold a piece of paper over your partner’s thumb. Let a grown-up read the little book while the thumb peeps out.',
          'Read together', 'Little Mouse is hiding. One ear peeps out. Hello, Little Mouse!',
          'Open the flap to say hello to the mouse.', '由成人指读，孩子翻页、找角色即可。'),
          ['assets/preschool/props/book.webp', 'An open book with pages to turn.']),
        hearing('Be the mouse', 'Close your flap. Listen and make the mouse do what happens in this telling.',
          'Little Mouse is hiding. A nose peeps out. Sniff, sniff! Back into bed.',
          'A little sniff, then your mouse disappears. Can your partner find it again?', '把耳朵换成鼻子，观察孩子是否听懂了新动作。'),
        activity('Choose who hides next', 'Draw a face or use a finger for a new animal. Show a partner where it hides. Ask them to write its name if you like.',
          'Lift your new flap together. Let the animal answer in its own way.', '记录孩子命名或指认的原意；文字可由成人代写。')
      ]),
    pre('kitchen-beat', '小班', 2, 1, 'The Table Has a Beat',
      'Play a short hand rhyme and invent an ending.', 'I can join a rhythm and decide how the game ends.', [
        hearing('Join the rhyme', 'Put your hands near the table. Listen once. Play along when you feel ready.',
          'Tap, tap, tap. Hands in my lap. Tap, tap, tap. Time for a nap!',
          'Rest your hands on your lap for the quiet ending.', '孩子可敲、看、停或换游戏，记录是否期待停顿。'),
        activity('Leave a gap', 'Ask a partner to start the rhyme and stop after “Hands in my …”. Finish with a movement, a sound or a word.',
          'Did your hands show where the rhyme was going? Try a quiet round.', '能预期动作和能补出英文词分别观察。'),
        illustrated(activity('Make a new ending', 'Find your knees in the picture and on your body. Tap them this time. Pick an ending. Your partner watches and copies you.',
          'Play your new ending once more, or wave goodbye to the game.', '看孩子换位置、换结尾后是否还主动参与。'),
          ['assets/preschool/bay-actions/knee.webp', 'A child pointing to a knee.'])
      ]),
    pre('sleepy-laundry', '小班', 2, 2, 'The Laundry Basket',
      'Give a toy helper a job with real clothes.', 'I can follow a short request and choose a job for someone else.', [
        illustrated(activity('Open the basket', 'Touch the pictures as a partner names the towel, basket and sock. Put a real sock and towel beside a basket.',
          'Let a toy sit by the basket. It can be your helper.', '允许用盒子和小块布代替。先示范 basket、sock、towel。'),
          ['assets/preschool/bay-cards/towel.webp', 'A towel.'],
          ['assets/preschool/props/basket.webp', 'A basket with a handle.'],
          ['assets/preschool/bay-cards/sock.webp', 'A sock.']),
        hearing('Give the helper a job', 'Listen. Put one thing where the helper asks.',
          'The towel is wet. Towel in the basket, please!', 'The towel can go in for washing. Show the helper what is left.',
          '在没有手指提示时观察孩子能否选择物品和放置位置。'),
        activity('Change the job', 'Put the things back. Choose a job for your partner or toy. Point to a thing or ask for it.',
          'Let your helper check with you before moving it. Try with a different piece of clothing.', '把材料换成家里另一件衣物，自主表达与跟着成人重复分开记。')
      ]),
    pre('puddle-book', '小班', 2, 3, 'Dot Makes a Puddle',
      'Make marks and tell a new page of a rainy story.', 'I can follow a shared story and give my picture a meaning.', [
        illustrated(page('Read with your finger', 'Look at the weather in the picture. Ask a partner to read. Walk two fingertips down your arm like Dot.',
          'Our little story', 'Dot walks. Drip, drop. Dot stops. A puddle!',
          'Point to where your pretend puddle is.', '成人指书名和行首，再从左向右读；孩子可只做动作。'),
          ['assets/preschool/bay-actions/rainy.webp', 'Rain falling outdoors.']),
        hearing('Listen to the next page', 'Use your fingers for Dot. Show what she does next.',
          'Dot looks down. Splash! She jumps in. Now her two little feet are wet!',
          'Make two wet footprints with your fingertips. Where will Dot go now?', '允许用动作、中文或英文说明；区分听懂和英语表达。'),
        activity('Give Dot another page', 'Make a puddle mark on paper. Tell or show someone what happens there. Ask them to write your words beside the mark.',
          'Let your partner read your own page back to you. Change a word or a mark if you want.', '保留孩子自己给图的意思或标题。')
      ]),
    pre('fruit-post', '中班', 1, 1, 'Fruit for a Friend',
      'Deliver pretend fruit and listen for who gets it.', 'I can make a choice and answer a second question.', [
        activity('Open the fruit stall', 'Pretend one hand holds a pear and one holds a plum. Let a partner ask which fruit you want. Point or tell them.',
          'Let the seller name the fruit you picked, then put it in your pretend bag.', '接纳孩子自选的水果，成人用短句自然回应。'),
        hearing('Make the delivery', 'Set out two toys as Fox and Owl. Listen and make the delivery.',
          'Fox wants to look. Owl wants to eat. Here is a plum for Owl. Thank you!',
          'Owl gets the plum. Let Fox come and ask for something else.', '先不指角色，观察孩子能否听懂真正接收者。'),
        illustrated(activity('Be the customer', 'Pick something to buy from this new stall. Ask for it. Wait for “Who is it for?” Tell the seller or show them. Change jobs and send a different gift.',
          'Can your new customer choose both the gift and its owner?', '换成玩具店再试，分别记孩子自己说了什么、成人提供了什么。'),
          ['assets/languages/apple.webp', 'An apple.'],
          ['assets/preschool/props/pear.webp', 'A pear.'],
          ['assets/preschool/bay-cards/bread.webp', 'A loaf of bread.'])
      ]),
    pre('snail-letter', '中班', 1, 2, 'A Parcel for Snail',
      'Follow a small delivery and predict its ending.', 'I can show who did what and check a guess.', [
        illustrated(page('Meet the parcel', 'Point to a place under the leaf where a tiny snail could sleep. Ask a grown-up to read. Make one hand Snail and the other Bird. Guess where Bird will put the parcel.',
          'Read together', 'Snail lives under a leaf. Bird brings a little parcel. Snail is asleep.',
          'Keep your guess. Let both hands freeze while you listen to the ending.', '允许以指认、中文或英语预测，不在听前判定对错。'),
          ['assets/preschool/props/leaf.webp', 'A leaf that could shelter a tiny snail.']),
        hearing('Find the ending', 'Move your hands to show what Bird does at the end.',
          'Bird taps the leaf. No answer. Bird puts the parcel beside the leaf and flies away. Snail wakes up. A present!',
          'Bird leaves the parcel beside the leaf. Was that where you guessed?', '观察能否区分鸟放下包裹和蜗牛醒来两个事件。'),
        activity('Tell it backwards and forwards', 'Draw a leaf, a parcel and a bird. Use them to tell a partner the start and the end. Let your partner ask who was asleep.',
          'Swap jobs. Make a new parcel and decide who gets it this time.', '理解与英语表达分开记录，观察换角色后是否能直接回应。')
      ]),
    pre('rhyme-pockets', '中班', 1, 3, 'Two Rhyme Pockets',
      'Hear which words have matching endings.', 'I can listen to the end of a familiar word and pick its sound partner.', [
        activity('Try two pockets', 'Cup your hands like two pockets. A partner says “bee, tree” into one and “goat, boat” into the other. Join in or listen.',
          'Stretch the end of each pair together. Can you hear the matching part?', '先确认 bee、tree、goat、boat 的口语意思，再比较声音。'),
        hearing('Choose a pocket', 'Listen for the thing Mia finds. Point to its rhyme pocket or tell your partner which word goes with it.',
          'Mia finds a coat. She puts her coat near a goat. Which pocket fits the coat: tree or boat?',
          'Coat goes with boat. Whisper the pair and listen to the ending.', '这里听韵脚，无须认字；可让成人重复两个候选词。'),
        activity('Make a silly pair', 'Choose tree or boat. You and a partner invent two silly rhyming names, or use the real words you know.',
          'Say the names in a little rhyme. Your partner can draw the one that makes you laugh.', '愿意时让成人代写孩子的名字或短句，观察声音和表达。')
      ]),
    pre('toy-hotel', '中班', 2, 1, 'The Tiny Toy Hotel',
      'Ask for a place to sleep and respond to a guest.', 'I can ask a follow-up question that helps my guest.', [
        illustrated(activity('Set up two beds', 'Use this bed as an idea. Set up two pretend beds, one near a door and one near a window. Be the guest. Pick where you would like to sleep.',
          'Tell or show the hotel helper your choice. Ask if the bed is ready.', '先让孩子说明自己的选择，成人等待再回应。'),
          ['assets/preschool/props/bed.webp', 'A little bed.']),
        hearing('Listen to the traveller', 'Your partner holds two toys. Which one needs a quiet bed? Give that toy the quiet spot.',
          'Little Duck wants to sing. Little Frog is very sleepy. A quiet bed for Frog, please!',
          'Frog can rest while Duck sings. Make a quiet sign for Frog’s bed.', '需要图片或重听时如实记录，别把成人补充的信息算作独立听懂。'),
        activity('Ask before you choose', 'Welcome a new toy. Ask where it wants to sleep and what it needs. Listen to your partner’s answers before you make its bed.',
          'Tell the guest which bed is ready. Try giving a doll a room tomorrow.', '换住客或房间，再观察孩子能否发问、听答并接话。')
      ]),
    pre('little-fox-bell', '中班', 2, 2, 'Fox and the Bell',
      'Act out a shared story, then listen for a changed detail.', 'I can connect a familiar recording with its story and notice a change.', [
        illustrated(page('Share the story', 'Pretend to hold the bell in the picture. Ring it once. Read with a grown-up. Choose who will be Fox and who will be Duck.',
          'Read together', 'Fox rings a bell. Duck peeps out. Fox gives Duck a red leaf. Duck rings the bell.',
          'Play your part as the grown-up reads again.', '一起说清动作与意义，可指故事第一词和阅读方向。'),
          ['assets/preschool/props/bell.webp', 'A handbell.']),
        hearing('Act without the page', 'Look away from the page. Listen and act out the same story.',
          'Fox rings a bell. Duck peeps out. Fox gives Duck a red leaf. Duck rings the bell.',
          'Who rang the bell last? Show your partner.', '先看孩子能否将相同内容的声音连到情节。'),
        hearing('What is different today?', 'Listen to a new visit. Show or say what Duck gets this time.',
          'Fox rings a bell. Duck peeps out. This time Fox gives Duck a feather. Duck rings the bell.',
          'Give Duck a pretend feather. Tell a partner what might happen on your next visit.', '只改变一个细节，先让孩子用动作或中文证明理解，再邀请英语表达。')
      ]),
    pre('sound-gallery', '中班', 2, 3, 'Our Sound Gallery',
      'Listen closely to the starts of familiar words and make a gallery label.', 'I can join sounds in a word and give my drawing a name.', [
        illustrated(activity('Make a sound together', 'A grown-up names the pictures: sun, sock, shell. Point to the two that start with the soft hiss in sun. Ask the grown-up to show you the letter s.',
          'Sun and sock start with the same sound. Trace s with a finger while your partner makes that sound.', '先玩熟悉口语词，再联系一个字母；不要求抄写。'),
          ['assets/languages/sun.webp', 'The sun.'],
          ['assets/preschool/bay-cards/sock.webp', 'A sock.'],
          ['assets/preschool/props/shell.webp', 'A shell.']),
        hearing('Make two word parts into one', 'Listen for two parts. Put them together. Act out the thing you hear or draw it in the air.',
          'I drew one thing. Its name has two parts. Tea. Pot. Put the parts together. What did I draw?',
          'A teapot! Use one arm for its handle and one for its spout.', '先用自然可单独读出的两个词做口语合成。需要示范可另用 rain 和 coat；不先画出目标。'),
        activity('Give the gallery a new picture', 'Let a grown-up secretly choose a short word you know. They say its first sound, pause, then say the rest. Join the sounds. Draw or act out what you heard and tell them the label you want.',
          'Ask for the whole word and compare it with your guess. Let your partner write your label and read it back.', '成人可在不让孩子看字时读 /f/ 加 ish（fish），前后不要加元音。若太难，继续合成熟悉的双音节词。分别观察合音和口述命名。')
      ]),
    pre('sound-suitcase', '大班', 1, 1, 'The Sound Suitcase',
      'Try a listening game, two new word cards and a spelling game.', 'I can show which sounds I already know and which ones I still need.', [
        hearing('Pack a pretend case', 'Make one hand a case. Listen and act it out without looking at any words.',
          'Put a pin in the case. Shut the case. Oh! Open it again. I need my pin!',
          'Show where the pin is at the end. Explain in any language or show a partner.', '第一周分次看无文字听懂、主动说话、认读和选字，不以旧档案代替当前表现。'),
        page('Try two word cards', 'Try these only with sounds you have learned. Read one word at a time. Show the action or object.',
          'Word cards', 'sit     pin', 'For sit, take a seat. For pin, use two fingers for a tiny pretend pin.',
          '先核对 s、a、t、p、i、n 的既教范围；未教记为未教。请区分独立合音、理解和提示。'),
        activity('Build a new word', 'Cover the cards. A partner says “tin”. Tap once for each sound, then choose letters from s, a, t, p, i, n. Tell your partner what your tin can hold.',
          'Touch t, i, n in order. Try making the word with letter tiles before picking up a pencil.',
          '用摆字母区分音形选择与执笔困难；结合已有课程列出四周只沿一条顺序的补教目标。')
      ]),
    pre('mud-kitchen', '大班', 1, 2, 'A Pretend Kitchen',
      'Add two sounds and use a tiny recipe while playing chef.', 'I can blend taught sounds and spell a short kitchen word.', [
        activity('Meet m and d', 'Ask a partner to say “mat” and “dip”. Watch m and d as you hear their first sounds. Tap one counter for each sound in mat.',
          'Put m beside the letters you know. Slide m, a, t together.', '在前一组已教音上加入 m、d。发短辅音 d 时避免加元音。'),
        page('Read the new recipe', 'Read both short lines if you know the sounds. Show the cook where Dan dips and where Dan sits.',
          'Two lines', 'Dan dips.\nDan sits.', 'Show Dan dipping first and sitting next. What changed between the two lines?',
          'dips、sits 末尾 s 都读 /s/；若词尾或字母未教，成人代读并单记。'),
        hearing('Tell the cook', 'Listen to the visitor. What would you give them? Answer the visitor in your own words.',
          'I have some jam in a pot. I need something to dip in it. Have you got any bread?',
          'Offer some pretend bread or suggest something else to dip. Let the visitor answer.', '丰富的口头材料可超出解码范围，观察请求与回应。'),
        activity('Write a kitchen label', 'A partner says “pan” while the letters are covered. Build it from sounds. Draw something for your pan and tell someone what it is.',
          'Read your label to the cook. Point to the middle letter as you say its sound.', '先拆音再摆字母，愿意时才动笔。')
      ]),
    pre('log-dog', '大班', 1, 3, 'Who Sits on a Log?',
      'Read a little outdoor scene and change the animal.', 'I can read new short words and check what the sentence means.', [
        activity('Add c, o and g', 'Say “cot” with a partner. Tap three sounds, then build it with c, o and t. Swap t for g and read the new word.',
          'A cog is a wheel with teeth. Use your fingers to make two pretend cogs turn.', '本轮增加 c 作 /k/、短 o 和 g；新词先由孩子解码，再解释词义。'),
        page('Read a new scene', 'Read the lines. Use a hand for each animal and act them out.',
          'Scene card', 'Dog sits on top.\nCat can dig.', 'One animal stays on top and one moves the ground. Which is which?',
          '先独立读出两句，再用动作说明内容。对陌生字母和拼读困难分开记录。'),
        hearing('Something changes', 'Listen to the next part. Move the animal that changes places.',
          'The cat digs a hole. The dog hops down and sits in the hole. The cat looks in.',
          'Move the dog down. Tell the cat what you can see inside.', '分别观察新音频的听懂和用自己词句描述。'),
        activity('Make another scene', 'Cover the card. Your partner says “dog” or “dig”. Choose letters to spell the word you hear. Use it to start a different scene.',
          'Show your partner how changing one vowel changes the meaning.', '在新画面复用同一音形；两至四周保留独立样本与帮助记录。')
      ]),
    pre('hen-den', '大班', 2, 1, 'A Den for Hen',
      'Read and act a short sentence in two different places.', 'I can use new letter sounds in a whole sentence and a label.', [
        activity('Add h, e and b', 'Say “hen” and “bed” slowly with a grown-up. Touch h and e in hen. Change the first sound in bed to make the name “Ted”.',
          'Read hen once more, then trade h for p. Show what a pen does.', '本单元加 h、短 e、b，替换首音时沿用已学的 t。'),
        page('Read Hen’s line', 'Read the two lines with the sounds you know. Show where Hen goes.',
          'Two lines', 'Hen sits in bed.\nHen sits on Meg.', 'Point to the word that tells you where Hen sits each time.',
          '换用人名 Meg 后能否自己合音，再说清 Hen 坐在哪里？'),
        hearing('Hear what Hen needs', 'Listen. Find a pretend thing that would help Hen.',
          'Hen is wet. Her bed is wet too. Please give Hen a dry towel.',
          'Wrap Hen in a pretend towel. Tell your partner where she can sleep now.', '能递对物品和能自己提出新的睡觉地方，两项分看。'),
        activity('Make a sign for the den', 'A partner says “den”. Build the word from three sounds. Draw Hen inside. Choose your own words to tell a visitor about the den.',
          'Read your sign aloud and show the visitor inside.', '把字母选择和手写分别观察。')
      ]),
    pre('ship-shop', '大班', 2, 2, 'The Little Ship Shop',
      'Read a new two-letter spelling and open a pretend shop.', 'I can notice when two letters stand for one sound.', [
        activity('Meet sh', 'Say “ship” and “shop”. Use one counter for sh, one for the short vowel and one for p. Put the two letters sh beside the first counter.',
          'There are three sounds in each word. Which sound changes?', '先确认短元音，再把 sh 作为一个音联系两个字母。'),
        page('Read two signs', 'Read a sign to your partner. Which names a place to buy things? Which names something that can float?',
          'Shop signs', 'ship     shop', 'Shop names the place. Ship names something you might buy in it.',
          '不给语音或插图提示，区分独立合音和词义。'),
        hearing('Be the shopkeeper', 'Listen to the customer. Use your hands to show the thing the customer wants, then tell them what is for sale.',
          'I would like something small that can sail on water. Do you have one?',
          'Show the customer a little ship. Ask where they would like to sail it.', '换买卖身份，听孩子能否独立回应并接续话题。'),
        activity('Make a new label', 'Learn short u with a partner: say “up” and point to u. Cover the words. Your partner says “shut”. Build it with sh and two more letters. Put your sign on a closed pretend shop.',
          'Touch one sound at a time. Read the sign to a new customer.', '将已教 sh 迁移至新词，未教短 u 先教再练，勿作独立测试。')
      ]),
    pre('chick-lunch', '大班', 2, 3, 'Lunch with Chick',
      'Read new words, follow Chick’s story and make your own line.', 'I can read a fresh line and spell a word for my own message.', [
        activity('Try ch and ck', 'Listen to a grown-up say “chick”. Tap three sounds. Fit ch, i and ck below the taps. Compare the starts of “ship” and “chip”.',
          'Use one counter for each pair of letters that makes a single sound.', '先教 ch 与词末 ck；确认此前短元音、n、s 与 p 已会。'),
        page('Read a fresh line', 'Read once without a picture. Which animal does the sitting? Show where it sits.',
          'New reading card', 'Chick sits on Pip.', 'Make Chick with one hand and Pip with the other. Let Chick sit on Pip.',
          '先观察已教音形的首次认读和含义；允许用中文或动作作答。'),
        hearing('What is Pip asking for?', 'Listen to the rest of lunch. Show what Pip needs and tell Pip one thing about it.',
          'Chick sits on Pip. Pip cannot reach his cup. Could you pass me a drink? he asks. Chick hops down.',
          'Pass Pip a pretend drink. Let Pip ask what is inside.', '口语材料可比自读材料丰富，记录复述和自己表达的差别。'),
        activity('Write a word for a new page', 'Cover the reading card. A partner says “chip”. Spell it using counters or letters. Now draw a different lunch and say or write a short line for it.',
          'Read or tell your own line to someone. See whether they can point to the right thing.', '在新音频、初见读物、交流和短拼写上各保留一次表现，用于入学后调整。')
      ])
  ];

  const gradeOne = [
    primary('garden-shed', 1, 1, 1, 'In the Garden Shed',
      'Read a short job card and help someone find a tool.', 'I can read a new word, follow a request and write a useful label.', [
        activity('Build two tool words', 'With a partner, say and build “peg” and “pin” using letters. Cover the words. Have your partner say one and make it again.',
          'Read your word back. Check the middle sound before you change anything.', '用已教音形，自行拼写与照着选字分别记录。'),
        choice(page('Read the job card', 'What does Meg put in the pot?', 'Job card',
          'Meg digs. Meg gets a pot. A red peg sits in it.', 'Point to peg. Read “Meg” and “peg” again. Which letter changed?',
          '首次阅读先不给图或范读，区分读错与词义困难。'), ['A pin.', 'A red peg.', 'A seed.'], 1),
        choice(hearing('Listen to the gardener', 'What does the gardener need you to bring?',
          'I have the little pot here. The peg is in it. Please fetch my big red bag.',
          'Fetch the bag. The pot and the peg are already with the gardener.', '看孩子能否区分已有的物品与新请求。'), ['A pot.', 'A peg.', 'A bag.'], 2),
        activity('Give someone a job', 'Pretend you are the gardener. Ask for a tool. When your partner brings it, tell them where to put it. Swap jobs.',
          'Did your partner pick a tool from your words? Change its place and play again.', '换人换地点试一次，记录孩子独立表达的信息。'),
        writing('Label a shelf', 'Choose a thing for the garden shelf. Say its name, then write a label and one sentence telling a helper where it goes.',
          'My label and sentence …', ['The label names a garden object.', 'A complete sentence tells the helper where that object goes.'],
          'Pot. The pot goes on the mat.', 'Cover the object. Can your helper find the right place by reading your sentence?',
          '读回意思后只挑一个音形问题，让孩子改完在另一张标签里复用。'),
        {
          writingPractice: true, kind: 'writing',
          title: "A tag for a lost tool",
          instruction: "Write a tag for a lost garden tool. Name the tool and give one clue to help its owner find it.",
          materialLabel: "The lost-tool basket",
          material: "Pretend you found a garden tool. You choose the tool and what it looks like. The owner will read your tag.",
          response: "My tag …",
          review: {
            criteria: [
              "Name a garden tool.",
              "Add one clue about its colour, size or another detail that would help the owner recognise it. A short label is enough."
            ],
            example: "A red spade."
          },
          feedback: "Cover the tool. Ask someone to pick it out using your tag.",
          observe: "家长可画两件相近的工具，让孩子检查标签能否帮助认领。拼写尝试可辨认且意思清楚即可。"
        }
      ]),
    primary('lunch-bell', 1, 1, 2, 'Before the Lunch Bell',
      'Find out what a class does before lunch and tell a visitor.', 'I can put two actions in order and ask about a school routine.', [
        choice(hearing('A visitor listens in', 'What should the class do first?',
          'Lunch is nearly ready. Wash your hands first. Then put your name card on a table. We eat when the bell rings.',
          'First wash your hands. Next comes the name card. Can you act out the two jobs?', '先不给文字流程，观察能否听出先后。'), ['Wash their hands.', 'Eat lunch.', 'Put down their cards.'], 0),
        choice(page('Read a child’s reply', 'Why does Kit need help?', 'Kit’s message',
          'I can see my lunch. I can see my cup. I cannot see my name card. Can you help?',
          'Kit can see two things and needs help with the third. Point to the word cannot.', '同一短文中能否区别肯定与否定。'), ['The cup is empty.', 'The lunch is cold.', 'The name card is missing.'], 2),
        activity('Interview a visitor', 'Ask a partner what they do before lunch. Ask what comes next. Swap and answer about your day.',
          'Tell one thing that is the same in both routines, or show how they differ.', '回答后追问，逐渐减少替孩子代答。'),
        writing('Tell a visitor your routine', 'Think about your day. Say two things you do before or at lunch. Write them as two complete sentences in order.',
          'My lunch routine …', ['Two sentences describe two actions the writer does around lunch.', 'A reader can tell which action comes first.'],
          'I get my cup first. Then I sit with my friend.', 'Ask the visitor to mime your two sentences. Change one word if the order is unclear.',
          '先看动作和顺序，选一句帮助补全。保留修改前后的版本。')
      ]),
    primary('games-drawer', 1, 1, 3, 'The Games Drawer',
      'Read playground rules and invite someone into a game.', 'I can choose a game, ask a real question and write an invitation.', [
        choice(page('Pick the right game', 'Jo is alone. Which game on this card can Jo start now?', 'Games drawer',
          'BALANCE: Stand on one foot and count to ten. You can play alone.\nPASS: Two people pass a beanbag back and forth.',
          'Jo can start Balance now. Pass needs two people.', '用条目找信息，并让孩子指出支持判断的词。'), ['Pass.', 'Balance.', 'Both need two people.'], 1),
        choice(hearing('A friend has a plan', 'Where does the friend want to play?',
          'Our classroom is small, and the yard is wet. Let us play in the hall. We can take the beanbag.',
          'The hall is the place the friend chooses. What made the other places hard to use?', '观察会否把先听到的地点当作最终地点。'), ['In the yard.', 'In the classroom.', 'In the hall.'], 2),
        activity('Invite a player', 'Pick any game. Invite a partner. Let them accept or ask for a different game. Ask where you should play.',
          'Say the final game and place to check you agree.', '让同伴真的接受或另提建议，观察孩子是否回应变化。'),
        writing('Write a small invitation', 'Write a friend an invitation. Name a game you want to play and a place to meet.',
          'Dear friend, …', ['The message invites a friend to play a named game.', 'It tells the reader a place to meet.'],
          'Hi May, can we play tag? Meet me by the tree.', 'Read it as your friend. Could you say yes and find the game?',
          '在新情境再写一张邀请，只提醒曾漏掉的一项。')
      ]),
    primary('moon-window', 1, 1, 4, 'A Window for the Moon',
      'Read a little story and tell how someone solved a problem.', 'I can find a problem in a story and write a short ending.', [
        choice(page('Read the tiny story', 'Why does Bea move to the kitchen?', 'Bedtime story',
          'Bea wants to draw the moon. At her bedroom window, she can only see a big tree. She runs to the kitchen. At this window, there is the moon!',
          'The bedroom tree blocks her view. The kitchen gives Bea a different view.', '词义不熟时解释词义，再观察是否能读懂原因。'), ['She is hungry.', 'She wants a pencil.', 'She wants to see the moon.'], 2),
        choice(hearing('What goes in the picture?', 'What does Bea add to her drawing?',
          'My moon is big and round. I thought I could see a bird below it. Look again! It is a little plane. I will draw that too.',
          'Bea adds the plane after she looks again.', '区分最初以为看到的东西与最后确认的东西。'), ['A plane.', 'A bird.', 'A tree.'], 0),
        activity('Choose a different window', 'Describe one thing you can see from a real or pretend window. Your partner asks about its colour or shape. Answer and swap.',
          'Use one detail from your partner’s answer to draw what they saw.', '能否根据追问补出一个新细节。'),
        writing('Finish Bea’s evening', 'Imagine what Bea does with her drawing. Write one or two sentences to give her story a new ending.',
          'At the end …', ['The ending says what Bea does with, or what happens to, the drawing.', 'At least one complete sentence makes the ending clear.'],
          'Bea puts the moon picture by her bed. Now she can see it every night.', 'Tell someone the story and read them the ending. Does the ending fit what Bea wanted?',
          '接受不同合理结尾，再让孩子修改一句最不清楚的话。')
      ]),
    primary('visitor-with-a-bowl', 1, 2, 1, 'A Visitor with a Bowl',
      'Listen to a picnic message and turn three pictures into a little story.', 'I can give a picture story a beginning, middle and ending.', [
        choice(hearing('An extra place at the picnic', 'What will the speaker put beside the blanket?',
          'My sandwiches are on the blanket. There is water in my bag. I will put a bottle beside the blanket in case anyone needs a drink.',
          'The bottle will be beside the blanket. The sandwiches stay on it.', '独立听取物品和位置。'), ['A sandwich.', 'A bottle.', 'A blanket.'], 1),
        choice(page('A sign for the picnic', 'Which visitor can use the water?', 'A sign on the gate',
          'PEOPLE AND PETS WELCOME. Ask before you give a pet any food. Fresh water is here for every pet.',
          'Every pet may have water. Point to the words that helped you.', '把告示与故事画面分开读，核对信息来源。'),
          ['Only a pet with its owner.', 'Only a pet carrying food.', 'Every pet.'], 2),
        activity('Plan your story', 'Draw three boxes or use three fingers. Tell a partner who might visit a picnic, what the visitor wants and how it leaves. Ask what part they liked.',
          'Listen to your partner’s choice. Add one detail to the part they liked.', '口述作为组织帮助，写作时不由成人先写好整段。'),
        { ...writing('Tell the puppy’s story', 'Look at all three pictures. Write a short story. Tell what the puppy does first, what happens next and how the visit ends.',
          'My three-picture story …', ['The puppy arrives with a bowl, gets water and leaves.', 'The sentences show the order of the three events.'],
          'A puppy brings a bowl to the picnic. Piper gives it a drink. Then the happy puppy runs home.',
          'Ask a reader to point to each picture as they read. Add a missing event if you find one.',
          '根据三幅图有序成段；可自己选择人名、连接词和额外细节。'),
          materialLabel: 'Three pictures', material: 'Look from left to right.',
          pictures: [
            { src: 'assets/preschool/story/puppy-arrives.webp', alt: 'A puppy brings an empty blue bowl to a picnic.' },
            { src: 'assets/preschool/story/puppy-drinks.webp', alt: 'The puppy drinks from the bowl while Piper kneels beside it.' },
            { src: 'assets/preschool/story/puppy-home.webp', alt: 'The puppy runs towards a cottage as its new friends wave.' }
          ] }
      ]),
    primary('chalk-trail', 1, 2, 2, 'The Chalk Trail',
      'Follow a written trail and pass on a new instruction.', 'I can put a spoken change into a written message.', [
        choice(page('Follow the chalk marks', 'What comes just after the star?', 'A trail for a friend',
          'Start by the gate. Follow the blue dots to the star. At the star, turn left. Stop at the bench and read the clue.',
          'Turn left at the star. Point to the words that tell you when to stop.', '区分读路线的先后、方向和地标。'), ['Turn left.', 'Read the clue.', 'Go back to the gate.'], 0),
        choice(hearing('The trail maker calls', 'Where should a walker look for the clue now?',
          'Hello, trail walkers. Rain has made the bench wet. I have moved the clue. Look under the big red box. The star and the dots are still there.',
          'The clue is under the big red box now. The route to the star has stayed the same.', '听后再核对哪些信息更新、哪些仍适用。'), ['On the bench.', 'Under the big red box.', 'Behind the gate.'], 1),
        activity('Guide a finger walker', 'Make a new trail on the table with three small things. Tell a partner where to start and when to turn. Let the walker ask a question.',
          'See where the walker stops. Try one clearer direction if they get lost.', '不代替孩子指路线，观察其能否听问题并补充说明。'),
        writing('Help the next walker', 'Write a note for someone coming later. Say where the clue is now and why it moved.',
          'Note for the walker …', ['The note puts the clue under the big red box.', 'It explains that rain or the wet bench caused the move.'],
          'Look under the big red box for your clue. The rain made the bench wet.', 'Would a new walker know where to look? Reread the word that shows its position.',
          '复核位置与原因，改清楚后换地标口头再试。')
      ]),
    primary('bean-journal', 1, 2, 3, 'Two Beans by the Window',
      'Read a plant diary and describe a change for someone else.', 'I can use a diary to tell what changed and what stayed the same.', [
        choice(page('Read the diary', 'Which change did the writer actually see?', 'Bean diary',
          'Monday: Two beans sit on damp paper in a jar.\nWednesday: One bean has a tiny white root. The other bean looks the same.\nFriday: Both beans have roots. One root is much longer.',
          'On Wednesday one bean has a root. On Friday both do. Which date tells you each fact?',
          '给初见信息文本独立阅读的机会；若难，区分词义与句意。'), ['Both beans had long roots on Monday.', 'One root was gone on Friday.', 'The second bean grew a root by Friday.'], 2),
        choice(hearing('Hear the next entry', 'What is the newest thing the writer sees?',
          'I saw roots last week, so roots are old news. This morning there is one green leaf above the paper. I drew it before school.',
          'The green leaf is new. The roots were there last week.', '听出新旧信息，而非按重复次数作答。'), ['A green leaf.', 'A new jar.', 'A white root.'], 0),
        activity('Compare two days', 'Choose two dates in the diary. Tell a partner one change. Your partner asks “How do you know?” Point to the entry and explain.',
          'Now ask your partner about a different day.', '要求从文中找证据，接受简短、意思清楚的表述。'),
        writing('Write the next diary page', 'Imagine you check the beans tomorrow. Write two or three sentences. Tell what you see now and one thing that has changed since the last entry.',
          'Tomorrow’s bean diary …', ['The entry describes an imagined observation of the beans.', 'It makes a clear comparison with an earlier observation.'],
          'Today I can see two little green leaves. Yesterday I could only see one.', 'Can someone sketch your new observation? Change a number or describing word if they need it.',
          '写清观察、差异，再选一个时态或常用词修改。'),
        {
          writingPractice: true, kind: 'writing',
          title: "Tell the next bean helper",
          instruction: "Write a note for the next helper. Tell them what you see and what they should do next.",
          materialLabel: "What the helper sees",
          material: "Here is today’s bean pot. There are two small leaves. The soil feels dry. A little jug of water is beside the pot.",
          response: "Dear helper, …",
          review: {
            criteria: [
              "Report a detail from today’s pot, such as the leaves or dry soil.",
              "Give the next helper a useful action that fits the report."
            ],
            example: "My bean has two leaves. Please give it some water."
          },
          feedback: "Read the note to a helper who has not seen the pot. What do they think they should do?",
          observe: "请孩子指出哪一句说观察、哪一句告诉别人怎么做。允许清楚的简短祈使句。"
        }
      ]),
    primary('saturday-desk', 1, 2, 4, 'Saturday at the Welcome Desk',
      'Use a timetable, hear a visitor’s plans and leave a message.', 'I can bring details from reading and listening into a short exchange and note.', [
        choice(page('Read a fresh timetable', 'Mina wants to do something before lunch and take her work home. Which activity fits?', 'Saturday at the centre',
          '10:00 — Paper birds: Make a bird to keep.\n11:00 — Puppet stage: Watch the morning show.\n14:00 — Paint a pot: Take your pot home.',
          'Paper birds starts before lunch and gives Mina something to keep.', '年末用初见材料，记录独立读出和核对两条条件需要的提示。'), ['Paint a pot.', 'Paper birds.', 'Puppet stage.'], 1),
        choice(hearing('A visitor leaves a message', 'What should Mina bring for the visitor?',
          'Hi Mina! We can meet at the welcome desk. I have the paper for both of us, but I forgot my pencils. Could you bring an extra pencil for me?',
          'Mina can bring a spare pencil. The visitor already has paper for both of them.', '记录是否需要重听，区分漏听、词义和信息整合困难。'), ['Some paper.', 'A pot.', 'An extra pencil.'], 2),
        activity('Work at the welcome desk', 'Be the visitor or the helper. Ask when the activity starts and where to meet. Answer using the timetable and message. Swap and choose a different activity.',
          'Can the visitor explain the plan without looking? Supply one detail if they ask for it.', '初试后更换活动再问答，记录能否听对方再接话。'),
        writing('Send Mina your plan', 'Write Mina a short note. Name the activity you can make and keep before lunch, say when it starts and remind her what to bring for you.',
          'Hi Mina, …', ['The note identifies the paper-bird activity.', 'It gives the 10 o’clock start.', 'It asks Mina to bring a spare pencil.'],
          'Hi Mina, let’s make paper birds. It starts at ten. Please bring me an extra pencil. See you there!',
          'Underline your activity, time and request. Can Mina act on all three?', '一年级末查 A2 准备度；结合四项新表现选补教点，与教师明确负责人及复核时间。')
      ])
  ];

  const gradeTwo = [
    primary('pool-passes', 2, 1, 1, 'Two Visitors, Three Passes',
      'Match a visitor to a swimming session and settle a change by phone.', 'I can use a restriction, a time and a spoken change to make a plan.', [
        choice(page('Match the visitor', 'Nora can come only after lunch. She cannot swim yet and wants a teacher. Which pass should she pick?', 'Passes at the pool',
          'Splash Start · 10 to 11 · First lessons with a teacher.\nPool Pals · 2 to 3 · A teacher helps children try the water for the first time.\nFast Lanes · 3 to 4 · For swimmers who can already swim a length by themselves.',
          'Pool Pals starts after lunch and welcomes beginners. One other pass fits the time but needs swimming experience.',
          '找出限制词，并核对每一张卡，区分定位、词义与整体理解。'), ['Splash Start.', 'Pool Pals.', 'Fast Lanes.'], 1),
        choice(hearing('Hear the return call', 'Which meeting plan is right for this visit?',
          'Hello Nora, it is Jo from the pool. The front door is normally open at half past one, but it is being painted today. Come to the side door at a quarter to two. Your lesson still begins at two.',
          'Meet at the side door at 1:45. Two is the lesson time.', '能否把正常入口、当天入口、集合时间与上课时间分开。'),
          ['Front door at 1:30.', 'Side door at 2:00.', 'Side door at 1:45.'], 2),
        activity('Call the pool with a question', 'Be a visitor and choose a pass. Ask your partner one question about it. Your partner answers as the helper and asks when you can come. Change roles.',
          'Repeat the pass and the agreed time so the helper can correct a misunderstanding.', '听清对方后追问，用量表中的交流与回应给一条建议。'),
        writing('Update the adult taking Nora', 'Write the adult a message. Give the pass Nora needs, the new meeting time and the correct place.',
          'Nora’s plan …', ['The message identifies Pool Pals as Nora’s pass.', 'It gives 1:45 as the meeting time.', 'It sends Nora to the side door.'],
          'Nora needs the Pool Pals pass for her first lesson. Please take her to the side door at a quarter to two.',
          'Read it as the adult. Could you get Nora to the right place before her lesson?', '找出最影响行动的遗漏，修改后用另一份时间表做迁移。')
      ]),
    primary('badge-making', 2, 1, 2, 'An Invitation to Make Badges',
      'Find what to bring, arrange a visit and write an A2 invitation.', 'I can write a friendly invitation of at least 25 words that answers three questions.', [
        choice(page('Read the club notice', 'Which thing must every visitor bring?', 'Saturday makers’ table',
          'Badge hour · Open from two until four. We have paper, pens and pins for making badges. Please bring a small box so your finished badge can get home safely. Friends are welcome.',
          'The club supplies the making materials. Each visitor needs a box to carry the badge.',
          '先确认要求和“已提供”的区别。'), ['A small box.', 'Colour pens.', 'A packet of pins.'], 0),
        choice(hearing('A friend calls back', 'When is Alex able to meet?',
          'Thanks for calling! My piano lesson finishes at two. Dad can drop me at the club half an hour later. I have to leave at four, so let us meet as soon as I get there.',
          'Two plus half an hour is 2:30. Four is when Alex has to leave.', '能否把相对时间换算成约定时间。'), ['At 2:00.', 'At 2:30.', 'At 4:00.'], 1),
        activity('Design a badge together', 'Choose two different designs with a partner. Ask which one they prefer and why. Listen, suggest a change and agree on a design.',
          'Describe your shared design to someone else using a detail your partner suggested.', '不背固定对话，换设计时观察能否自主追问。'),
        { examWriting: 'A2', ...writing('Write Alex the invitation', 'Write Alex an email of at least 25 words. Invite Alex to make badges, say when to meet and tell Alex what to bring. Reread as Alex before you send it.',
          'Hi Alex, …', ['The writer invites Alex to make badges.', 'The meeting time is 2:30 and the email asks Alex to bring a small box.', 'The greeting and message are clear enough for Alex to act on the invitation.'],
          'Hi Alex, would you like to make badges with me on Saturday? Let’s meet at half past two. Please bring a small box to carry your badge home.',
          'Find the invitation, the time and the thing to bring. If one is hard to find, revise that part.',
          'A2 邮件至少25词。先回应交际点，再看组织和语言；过几天换新邀请再写。'), minWords: 25 },
        {
          writingPractice: true, kind: 'writing', examWriting: 'A2',
          title: "A note for the badge collector",
          instruction: "Write at least 25 words to the badge collector. Describe your badge, say where to meet you and ask one question.",
          materialLabel: "A message from Lee",
          material: "Hi! I collect the badges people make for our class show. What does your badge look like? Where can I meet you to collect it? Ask me one thing about the show. Lee",
          response: "Hi Lee, …",
          wordLimit: [25, null],
          review: {
            criteria: [
              "Describe the badge so Lee can recognise it.",
              "Give Lee a clear place to meet.",
              "Ask Lee a question about the class show."
            ],
            example: "Hi Lee, my badge is a little yellow moon with a blue star. Meet me by the library door after lunch. Can my little sister come to the show?"
          },
          feedback: "Pretend you are Lee. Which badge will you collect and where will you go?",
          observe: "对照来信核对描述、地点、提问。可用不同的颜色、图案、地点和问句。"
        }
      ]),
    primary('shell-picture-story', 2, 1, 3, 'What Happened to the Shell?',
      'Listen to a storyteller, read a short ending and write your own picture story.', 'I can connect three pictures in an A2 story of at least 35 words.', [
        choice(hearing('Hear a writer at work', 'What does the writer decide to change in her story?',
          'At first I wrote that my friends found treasure in the sand. I like that surprise. But nobody knew why they were digging. I am going to add a line at the beginning about their missing key. I will keep the treasure at the end.',
          'She adds a reason for digging at the beginning. She keeps her surprise ending.', '听出作者要保留什么、要修改什么。'), ['Who finds the treasure.', 'How the story ends.', 'Why the friends start digging.'], 2),
        choice(page('Read a different ending', 'How can we tell the child is pleased?', 'The crooked cake',
          'The cake leaned to one side, and its five candles bent like little trees. Lou looked at it. Then she smiled and put the biggest strawberry on the very top. “The best hill in town!” she said.',
          'Lou smiles and gives the cake a special name. Either detail helps the reader understand her feeling.',
          '先看人物行为、话语，再推断感受。'), ['She smiles and names the cake.', 'She takes all the candles away.', 'She asks for a new cake.'], 0),
        activity('Trade story ideas', 'Tell a partner about a time something nearly fell. Let your partner ask what happened next. Swap and ask why the moment mattered.',
          'Add one sound, thought or feeling to the moment your partner asked about.', '看孩子是否回应听者的问题，再练连贯叙述。'),
        { examWriting: 'A2', ...writing('Write the harbour story', 'Look at the three pictures. Write a story of at least 35 words that tells what happens in all three. Give it your own beginning or an extra detail.',
          'My harbour story …', ['The story follows the pictured shell falling, being caught in a hat and being handed to the friend.', 'The events form a readable sequence, with plausible original details welcome.', 'A reader can tell which characters are involved and follow the ending.'],
          'Piper was walking by the harbour wall when a pink shell rolled off the edge. She quickly held out her yellow hat and caught it. Finn came to look, so she put her hat back on and gave him the shell.',
          'Touch each picture while reading your story. Check a reader knows who did each action.',
          'A2 看图故事至少35词。检查三图内容、次序和可读性；熟悉图片的孩子另换未练三图复核。'),
          materialLabel: 'Three harbour pictures', material: 'Read the pictures from left to right.', minWords: 35,
          pictures: [
            { src: 'assets/preschool/story/shell-rolls.webp', alt: 'A pink shell rolls off a low wall as Piper stands below holding a hat.' },
            { src: 'assets/preschool/story/shell-caught.webp', alt: 'Piper holds the hat open and catches the falling shell.' },
            { src: 'assets/preschool/story/shell-given.webp', alt: 'Piper wears the hat again and passes the shell to Finn.' }
          ] }
      ]),
    primary('quiet-exhibition', 2, 1, 4, 'An Exhibition You Can Hear',
      'Use a new visitor notice, interview a listener and write to the host.', 'I can select details independently and explain a choice in connected sentences.', [
        choice(page('Choose a room for a visitor', 'Luis arrives at three. He likes making things, but loud sounds hurt his ears. Which room works best?', 'The sound exhibition',
          'Echo Room: Try our big drums any time from two to five. Ear covers are available, but it is still a loud room.\nMaking Room: Make a small paper shaker at a quiet table. Open from half past two to four. You can test your shaker outside later.\nListening Room: Hear soft music with a guide. Doors close at three. Please arrive fifteen minutes before the doors close.',
          'The Making Room is open, quiet and gives Luis something to make.', '学期中后段用未练材料按要求独立做；需要重读题意或成人提醒时记录。'),
          ['The Echo Room.', 'The Making Room.', 'The Listening Room.'], 1),
        choice(hearing('Hear the host’s request', 'Which job does the host want someone to do before the exhibition opens?',
          'I have finished the signs, and Sam has put the paper on the tables. We still need to find out whether a new visitor can follow the signs from the gate. Could one of you walk the route and tell me where you get stuck? After we open, you can help people make shakers.',
          'The host wants someone to test the route. Helping with shakers is a later job.', '听懂主要意图，再区分已经做完和还需做的事。'),
          ['Make some paper shakers.', 'Put the paper out.', 'Try the route from the gate.'], 2),
        activity('Listen to a visitor', 'Be the host. Ask a visitor what they enjoy and what they find hard. Suggest a room and explain your choice. The visitor changes one preference. Respond before you swap.',
          'Could your partner tell why you chose that room? Ask about one detail you still need.', '记录持续互动和说明原因，A2 稳定部分继续向 B1 衔接。'),
        { ...writing('Send the host a report', 'Imagine you tried the route as the host asked. Write at least 25 words. Say which room you tried to reach, describe one thing that helped or confused you and suggest one improvement.',
          'Hello, …', ['The report names the room the writer tried to reach.', 'It describes a helpful or confusing feature of the route and proposes a relevant improvement.', 'A readable message of at least 25 words gives the host usable feedback.'],
          'Hello, I tried to find the Making Room. The arrow at the gate helped me, but I stopped near the stairs because there was no sign. Could you put another arrow there?',
          'Circle the change you want the host to make. Can they tell where or why it would help?',
          '结合不同新任务看四项稳定性。与教师核对口语写作和薄弱项后再商量 KET 窗口，不把一次课堂得分换算成正式分数。'), minWords: 25 }
      ]),
    primary('two-kinds-of-shade', 2, 2, 1, 'Where Did the Puddle Go?',
      'Compare outdoor observations and explain a change to a new observer.', 'I can find the main idea in a short science account and support it with a detail.', [
        choice(page('Read the playground report', 'What does the class have good reason to say?', 'Report from the playground',
          'After a shower, two shallow puddles formed beside our class door. At ten o’clock a patch of sunshine reached one puddle. The other stayed in the shade of a tall wall. We marked the edge of each puddle with chalk. At noon there was dry ground inside both chalk lines. The sunny puddle had shrunk much more.\n\nWater can go into the air even when nobody can see it happen. This is called evaporation. Our two puddles gave us something to watch. Next time we want to start with the same amount of water in two identical trays, because the puddles were different sizes.',
          'Both puddles shrank and one shrank more. The class gives a reason to repeat the comparison more carefully.',
          '先抓主旨，再凭细节解释新词 shrunk 或 evaporation 是否影响全段理解。'),
          ['Only water in sunshine can go into the air.', 'Both puddles shrank, but the sunny one changed more.', 'The two puddles had the same size at the start.'], 1),
        choice(hearing('The observers meet again', 'Why does the speaker want to move one tray?',
          'We filled the trays with the same cup this morning. One is in the sun and one is under the roof. I have just seen drops from a wet towel falling into the tray under the roof. If we leave it there, our marks will tell us about the towel as well as the water going into the air. Let us find a dry shady spot for that tray and start again.',
          'Drips add water to one tray, so the comparison would be hard to interpret.', '听主要意图和关键变化，观察识音、词义及解释各需要哪类支持。'),
          ['The tray has a hole in it.', 'The group wants two sunny trays.', 'Extra water is dripping into it.'], 2),
        activity('Explain an observation', 'Tell a partner what happened to the two puddles. They choose one question about the chalk, the sunshine or the next test. Answer with a detail and ask for their prediction.',
          'Repeat your partner’s prediction before giving your own. Give one reason.', '逐渐撤去关键词，看能否从单句答问发展为解释并接话。'),
        writing('Guide a new observer', 'Write a connected paragraph for a classmate who missed the test. Explain what the class marked, what changed and how the next test could be fairer. Use enough detail for the classmate to picture it.',
          'Our puddle report …', ['The paragraph explains the chalk marks and what happened to both puddles.', 'It proposes a fairer comparison, such as equal water in identical trays or preventing extra drips.', 'The observations and suggested change are linked so a classmate can follow the explanation.'],
          'We marked the edges of two puddles with chalk. Later there was dry ground inside both lines, but the sunny puddle had become much smaller. Next time we could put equal amounts of water in two trays of the same size. Then we could compare a sunny place with a dry, shady place.',
          'Check one word that shows a change and one sentence that explains the next test.', '从连贯段起步，重看内容后只改一处影响理解的句子，再用另一观察主题试写。')
      ]),
    primary('empty-chair', 2, 2, 2, 'The Empty Chair on Stage',
      'Follow a rehearsal from two viewpoints and tell part of the story again.', 'I can explain a character’s choice and write a connected sequence from another viewpoint.', [
        choice(page('Read what Ren noticed', 'Why does Ren put an extra chair by the stage?', 'Ren’s rehearsal diary',
          'When we practised our play on Monday, Jo read the baker’s lines perfectly. Tuesday was different. In front of a room full of families, she did not speak at all. I held the paper closer, thinking she had lost her place. Jo shook her head. I remembered how easy it was for us to talk when we were sitting side by side at lunch.\n\nI pulled an empty chair to the edge of the stage and sat beside her. I asked, very quietly, what she would like from the baker’s shop. She whispered, “A roll, please.” I passed her a pretend roll. When the teacher came back, Jo was laughing. We still had a whole page to practise, but we had found a way to start.',
          'Ren remembers an easier way to talk and tries it onstage. The chair gives Jo a familiar kind of conversation.',
          '先问主要问题，再找周一、周二和午餐的线索。接受合理转述。'),
          ['Ren thinks a familiar, quiet conversation might help Jo start.', 'Ren needs somewhere to leave the paper.', 'The teacher asks Ren to add a seat for the audience.'], 0),
        choice(hearing('Jo tells her side', 'What was Jo worried about before Ren sat down?',
          'I knew all my words. At home I could say them while I was brushing my hair! But when I looked up from the paper, there were so many faces waiting. I thought everyone would laugh if I made a mistake. Then Ren spoke as if there were only two of us. I could answer one little question. Next time I want to try the first two lines myself.',
          'Jo fears how the audience might react to a mistake. Remembering the words was not the problem.', '观察能否从人物的话中听出意图、感受及下一步计划。'),
          ['She had forgotten her first line.', 'People might laugh at a mistake.', 'Ren would play the baker instead.'], 1),
        activity('Choose how to help next time', 'One partner wants to rehearse in pairs. The other suggests a small audience. Give a reason for each idea, ask how Jo might feel and agree on the first step.',
          'Report both your plan and one reason your partner gave.', '协商中要听取对方意见再作决定，可接受不同方案。'),
        writing('Tell it as Jo', 'Write a short story in Jo’s voice. Start when the families arrive. Tell how Jo feels, what Ren does to help and what Jo would like to try next. Link the events.',
          'When the families arrived, …', ['Jo narrates a feeling or worry when the audience arrives.', 'The story explains Ren’s quiet conversation or chair and how it helps Jo.', 'The events follow one another and lead to a plausible next step in Jo’s own voice.'],
          'When the families arrived, I could see my first line, but I could not say it. I was afraid of making a mistake. Ren sat next to me and asked what I wanted from the shop. For a moment it felt like lunchtime with a friend. I answered, and then I could smile. Next time I want to try speaking before Ren helps me.',
          'Read the story aloud as Jo. Fix one place where the reader might lose track of who is speaking.', '从感受、原因、事件组织中选一项反馈，并保留初稿和改稿。')
      ]),
    primary('rainy-replacement', 2, 2, 3, 'A Rainy-Day Choice',
      'Compare activity offers and negotiate a replacement for a cancelled walk.', 'I can weigh two needs and write a friendly email explaining our plan.', [
        choice(page('Find the option that fits', 'The group wants to work together and includes a child who cannot stand for long. Which detail is most useful?', 'Messages from two activity leaders',
          'From Anya, puzzle maker\nAt my puzzle table, each person gets one piece of a town map. The group has to put the map together and use it to find a surprise. There are chairs all around the table. We have space for eight. Please tell me by Friday how many places you need.\n\nFrom Leo, dance leader\nI teach a dance in a big circle. Everyone learns the steps together, so nobody has to dance alone. We stand for the whole session and move around the hall. People can take a seat at the side whenever they need a rest, although they will miss some steps.',
          'At the puzzle table the whole group can work together while seated. A chair at the side of the dance is a different arrangement.',
          '对比两份用途相同的信息，核对合作与可坐着参加两个条件。'),
          ['Everyone can do the puzzle around a table with chairs.', 'The dance is taught in a big circle.', 'A dancer can sit at the side for a rest.'], 0),
        choice(hearing('A new voice message', 'What must change in the group’s plan?',
          'This is Anya. I saved six places for your group, as you asked. A family has just called to ask about the two places left at the table. You told me your two cousins might come too. If they are coming, please let me know by Thursday lunchtime. I need to give the other family an answer that afternoon. Everyone can still come at the usual time on Saturday.',
          'They need to confirm the two cousins earlier. Saturday’s activity time is unchanged.', '抓住新增期限和用意，尤其注意原先周五与新的截止时间。'),
          ['The group must meet on Thursday instead of Saturday.', 'The cousins must join the dance class.', 'The group must confirm its extra places by Thursday lunchtime.'], 2),
        activity('Agree on the activity', 'Your partner enjoys moving and you enjoy puzzles. Explain what each visitor needs. Ask about one concern and agree on an activity or a workable plan for both.',
          'Give the final plan in two or three sentences, including one idea you heard from your partner.', '在回应、理由及连贯性中选一点反馈；减少成人逐题提示。'),
        writing('Email one of the cousins', 'Write your cousin a friendly email. Explain the group’s choice and why it works. Ask whether the cousin can come and make clear when you need an answer for Anya.',
          'Hi, …', ['The email communicates an activity choice and a reason linked to the group.', 'It asks whether the cousin can come.', 'It makes clear that Anya needs the final numbers by Thursday lunchtime, so an earlier reply can work.'],
          'Hi Kim, our walk is cancelled, so we are going to try the town puzzle instead. We can sit around one table and everyone gets a piece of the map. Would you like to come on Saturday? Anya is saving six places for us, but she needs to know about the last two by Thursday lunchtime. Could you tell me on Wednesday evening? I hope we get to find the surprise together!',
          'Read the message as the cousin. Could you decide whether to come and answer in time?', '可逐渐接近约100词，不以每次字数判断达标。在新的约人邮件里复用反馈。'),
        {
          writingPractice: true, kind: 'writing', examWriting: 'A2',
          title: "A windy afternoon",
          instruction: "Look at the three pictures. Write a story of at least 35 words that tells what happens in all three. Give it your own beginning or an extra detail.",
          materialLabel: "Three harbour pictures",
          material: "Follow pictures 1, 2 and 3.",
          pictures: [
            { src: 'assets/preschool/story/hat-on.webp', alt: 'Two friends stand on a wooden jetty. One is wearing a red hat.' },
            { src: 'assets/preschool/story/hat-blows.webp', alt: 'The wind carries the red hat out over the water. The friends reach after it.' },
            { src: 'assets/preschool/story/hat-caught.webp', alt: 'One friend holds a net over the water. The red hat is inside the net.' }
          ],
          response: "One afternoon …",
          wordLimit: [35, null],
          review: {
            criteria: [
              "Include the friends on the jetty and the hat one of them is wearing.",
              "Show how the hat gets blown towards the water and how one friend catches it in a net.",
              "Connect all three scenes into an understandable story. The writer can invent names, dialogue, feelings and other details."
            ],
            example: "Piper wore her favourite red hat to the harbour. She was showing Finn a little boat when a gust of wind lifted her hat right off her head. Finn picked up a fishing net and caught the hat just before it hit the water. Both friends cheered."
          },
          feedback: "Point to each picture as you read your story. Could a friend follow what happened from beginning to end?",
          observe: "请孩子按顺序对照三幅图。在描述清楚图中事件的前提下，人物名字、台词、心情和结尾细节都可以自己决定。"
        }
      ]),
    primary('minute-of-quiet', 2, 2, 4, 'One Minute of Quiet',
      'Read an account, follow an interview and write an article for new pupils.', 'I can use evidence, explain an idea to a reader and revise my own connected writing.', [
        choice(page('Read a new school account', 'What did the class change after its first experiment?', 'The quiet-minute experiment',
          'Our class wanted to make a sound map of the school. We set off with our notebooks at lunchtime, but the first maps were almost empty. That surprised us. The playground had sounded very noisy when we arrived. In fact, our group had spent most of the time chatting about what to draw. We had heard our friends, but almost nothing behind their voices.\n\nThe next day we stood still for one minute before picking up our pencils. Sal noticed a squeak from the old gate. I could hear a ball bouncing somewhere behind the wall, even though I could not see the game. Afterwards we compared our notes. We marked the gate on the map but put a question mark beside the ball. Nobody could tell exactly where it had been.\n\nWhen the display went up, a new pupil added the sound of a trolley near the kitchen. She had noticed something the rest of us walked past every day.',
          'They listened in silence before drawing and marked uncertainty when they could not locate a sound.', '用未练的连续材料找主旨和支持细节，区分阅读技能和词汇困难。'),
          ['They chose a quieter time when no games were being played.', 'They listened before drawing and showed which location was uncertain.', 'They asked one pupil to decide where every noise came from.'], 1),
        choice(hearing('Listen to the new pupil', 'Why does the new pupil want visitors to add to the map?',
          'I used the sound map to find the kitchen on my first day. I thought the trolley went past the kitchen every hour because I heard it twice. On Friday I waited for it, but no trolley came. The cook told me it is used only when big boxes arrive. That made me wonder how many other sounds change from day to day. I would like people to write the time beside anything new they hear, so we can find out together.',
          'A sound the pupil expected was missing. Dated or timed observations could show when sounds really happen.',
          '记录听清事件变化、原因、意图时所需帮助；不按题数机械换算 B1 成绩。'),
          ['To collect observations showing when sounds actually occur.', 'To prove the trolley passes every hour.', 'To find a louder place for new pupils to stand.'], 0),
        activity('Design one more listening stop', 'Choose a quiet corner or a busy doorway with a partner. Each of you gives a reason, asks a follow-up question and responds. Agree how to show a sound you cannot locate.',
          'Explain your plan to a visitor. Can the visitor tell what to do and why you chose it?', '用新搭档或地点再交流，记下独立叙述、接话及原因说明。'),
        { ...writing('Write for the new-pupil paper', 'Write an article for new pupils about making a sound map. Aim for about 100 words. Explain the quiet-minute method, include one real detail from the account or interview and suggest a place or time for a new observation. Reread and improve one part.',
          'My article …', ['The article explains listening quietly before drawing or recording.', 'It includes at least one accurate source detail and proposes a new observation place or time.', 'Connected ideas and explanations make the article useful to a new pupil; about 100 words is a flexible aim.'],
          'What can you hear in our school? Stand still and listen for one minute before opening your notebook. You may notice something that disappears when everyone is talking. Our class heard a squeaky gate and a ball bouncing behind a wall. We could not see the game, so we put a question mark on the map. Try the front steps just before school begins. You could compare the sounds with the same place after lunch. Add the time beside your drawing so the next person knows when to listen. I wonder whether the gate squeaks in the rain too.',
          'Read your article as a new pupil. Make one instruction or example more precise, then try the same advice on a different topic.',
          '学期末用未背熟的听读说写看 B1 进展，记录独立度和提示量。与教师选三年级补教重点、负责人及复核时间。'), targetWords: 100 }
      ])
  ];

  return [...preschool, ...gradeOne, ...gradeTwo];
});
