(function (root) {
  'use strict';

  // Listening passages belong to the question, so a child can meet a new story in the assessment.
  const lessons = [];
  function listen(cue, prompt, correct, other, another, reason) {
    return {cue, prompt, correct, options:[correct, other, another], reason};
  }
  function read(prompt, correct, other, another, reason) {
    return {prompt, correct, options:[correct, other, another], reason};
  }
  function lesson(number, title, goal, pages, questions, transfer) {
    const units = ['Harbour Friends', 'Look and Find', 'Listen and Move', 'Story Detectives', 'Sounds and Signs', 'Harbour Adventures'];
    lessons.push({
      id: 'pre-en-' + String(number).padStart(2, '0'),
      subject: 'english',
      title,
      topic: units[Math.floor((number - 1) / 4)],
      goal,
      pages: pages.map(([title, text]) => ({title, text})),
      questions: questions.map(({cue, prompt, correct, options, reason}, index) => {
        // Give each lesson a mix of answer positions independent of the distractor wording.
        const answer = (number + index) % options.length;
        const ordered = options.slice(options.length - answer).concat(options.slice(0, options.length - answer));
        return {prompt, options:ordered, answer:ordered.indexOf(correct), explain:reason, ...(cue ? {listen:cue} : {})};
      }),
      transfer
    });
  }
  const L = listen, R = read;

  lesson(6, 'The Missing Lunchbox', 'Listen for an object, its colour and its place.', [
    ['At the bench', 'Finn brings two lunchboxes. One is red and one is blue. A lunchbox holds food until it is time to eat.'],
    ['Look in two places', 'Piper puts the red box on the bench. She puts the blue box under the bench. Look high for on. Look low for under.'],
    ['Listen for both clues', 'Finn asks for the blue lunchbox. A blue cup is the right colour, but it cannot hold his lunch.'],
    ['A note on the lid', 'The red box has a big K. Find little k on its name tag. Now tell a friend where to look.']
  ], [
    L('Find the red lunchbox.', 'What are we looking for?', 'A red lunchbox','A blue lunchbox','A red cup','Listen for both red and lunchbox.'),
    L('My box is under the bench.', 'Where should you look?', 'Below the bench','On the seat','In the tree','Under means below.'),
    L('The cup is blue. The lunchbox is yellow.', 'What colour is the lunchbox?', 'Yellow','Blue','Green','Yellow tells us about the lunchbox.'),
    L('Look in the bag for my apple.', 'What is in the bag?', 'An apple','A cup','A bench','The apple is inside the bag.'),
    R('Which tag matches the big K on the lid?', 'k','j','l','K and k are the two forms of the same letter.'),
    L('There is a red box on the bench and a red bag under it.', 'Which red thing is under the bench?', 'The bag','The box','Both','Listen past red to hear where each thing is.'),
    L('My lunchbox is blue. My bottle is blue, too. Please bring my drink.', 'What should you bring?', 'The blue bottle','The blue lunchbox','A red cup','The bottle holds the drink.'),
    L('The lunchbox is on a chair. The chair is by the door.', 'Where do you find the lunchbox?', 'On the chair','Under the chair','In the door','By the door tells you about the chair. The box is on it.'),
    L('Please give Piper her green bag. My green box can stay here.', 'What goes to Piper?', 'The green bag','The green box','Both green things','Only the bag should move.'),
    R('Your friend needs a red box and sees a red cup, too. What could you say?', 'The red box, please.','Something red, please.','The cup, please.','The red box names both clues.')
  ], 'Hide a lunchbox and a cup. Say where one is. Let your friend find it, then swap jobs.');

  const rainStory = 'Piper heard a tap at the door. She opened it, but nobody was there. Tap, tap! Finn pointed up. Rain was falling from a leaf onto an empty tin. Piper moved the tin. The tapping stopped.';
  lesson(15, 'A Rainy Day Mystery', 'Listen for a sound, a clue and an explanation.', [
    ['Hear a clue', 'Close your eyes. Imagine a drop of water landing in a bowl. Plip! Something can make a sound even when you cannot see it.'],
    ['Guess, then listen', 'Finn hears a splash. He thinks a fish jumped. Piper shows him her wet boot. She stepped into a puddle!'],
    ['Look for proof', 'Which clue changed the story? A wet boot fits a foot stepping into water. It does not tell us the colour of a fish.'],
    ['Tell it back', 'First Finn heard a splash. Then he saw a wet boot. At last he knew what had made the sound. Now listen for a different mystery.']
  ], [
    L(rainStory, 'Where did Piper hear the tapping?', 'At the door','At the shop','At the gate','The first tap came from the door.'),
    L(rainStory, 'What happened when Piper opened the door?', 'She saw nobody.','A bird flew in.','Finn gave her a tin.','The story says nobody was there.'),
    L(rainStory, 'Who pointed up?', 'Finn','Piper','A visitor','Finn pointed up to show Piper a clue.'),
    L(rainStory, 'What caught the raindrops?', 'An empty tin','A full bag','A red boot','Drops from the leaf landed on the tin.'),
    L(rainStory, 'Where did the drops fall from?', 'A leaf','A tap in the sink','A roof tile','Finn pointed to the leaf above the tin.'),
    L(rainStory, 'Which happened first?', 'Piper opened the door.','Finn pointed up.','Piper moved the tin.','She opened the door before Finn showed her the leaf.'),
    L(rainStory, 'Why did the tapping stop?', 'The tin moved away.','The door opened.','Finn went home.','With the tin out of the way, the drops could no longer tap it.'),
    L(rainStory, 'Which order fits the story?', 'Tap, look, move the tin.','Look, move the tin, tap.','Move the tin, tap, look.','They heard a sound, found its source, then moved the tin.'),
    L('At night Finn hears a scratch. He sees a twig rubbing the window. He holds the twig still. The scratching stops.', 'What made this new sound?', 'The twig','The rain','The window latch','Holding the twig still stopped the sound.'),
    L('Piper hears little bells. She thinks it is a bike. Then a goat walks past with a bell on its neck.', 'Which clue changes her guess?', 'The bell on the goat','The colour of the bike','The size of the gate','The goat carries something that can make the sound.')
  ], 'Make a small sound behind a book. Give a friend one clue. Ask, “What made the sound?”');
  lesson(1, 'Hello, Harbour!', 'Greet someone, hear a name and take a turn speaking.', [
    ['Meet the pals', 'Finn waves his wing. Hello! Piper waves her paw. Hello! A wave can say hello before you speak.'],
    ['Names', 'Listen to my whole sentence. My name is Finn. Now you try. My name is ...'],
    ['A day at the harbour', 'Say good morning when the day begins. When you leave a friend, wave and say goodbye.'],
    ['Four little boats', 'Match the marks on the boats. A goes with a, B with b, C with c and D with d. Say hello to a boat as it goes by.']
  ], [
    L('Hello, Piper!', 'What is Finn doing?', 'Saying hello','Saying goodbye','Going to sleep','Hello is a greeting.'),
    L('My name is Finn.', 'Whose name did you hear?', 'Finn','Piper','Sam','Listen after my name is.'),
    L('Wave to your friend.', 'What can your hand do?', 'Wave','Clap','Point down','Move your hand from side to side.'),
    L('Good morning!', 'When would you say this?', 'At the start of the day','At bedtime','When leaving at night','Morning is the early part of the day.'),
    R('Which little letter goes with A?', 'a','b','c','A and a have the same name.'),
    L('Piper says, “Hello, Finn!” Finn says, “Hello, Piper!”', 'Who speaks first?', 'Piper','Finn','Both together','Piper greets Finn first.'),
    R('Which little letter goes with D on the boat?', 'd','b','c','Little d has its tall line on the right.'),
    L('Goodbye! I am going home.', 'Which gesture fits?', 'Wave as a friend leaves','Cover your ears','Point to your shoes','A goodbye wave suits a friend who is leaving.'),
    L('Hello! What is your name?', 'How could you reply?', 'My name is Sam.','Good night.','A blue boat.','The speaker asks for a name.'),
    L('Piper meets a new friend at breakfast.', 'What can she say?', 'Good morning!','Good night!','Stop!','Breakfast is a good time for a morning greeting.')
  ], 'Greet a toy, say your name, then let the toy greet you. Use your own name.');

  lesson(2, 'Move with Me', 'Follow action words and hear a change in the instruction.', [
    ['Follow my feet', 'Stand up tall. Sit down low. You can show that you heard the words with your whole body.'],
    ['Two hand sounds', 'Clap your hands together. Tap a table with one finger. Clap sounds louder than a gentle tap.'],
    ['Stop and go', 'When I say go, walk. When I say stop, freeze. Take turns being the caller.'],
    ['Find the flags', 'A little b flag sits by a big B boat. A little c flag sits by a big C boat. Point, then wave.']
  ], [
    L('Stand up.', 'What should you do?', 'Stand','Sit','Clap','Stand means get up on your feet.'),
    L('Clap your hands.', 'What meets in the middle?', 'Your hands','Your feet','Your elbows','Bring your hands together for a clap.'),
    L('Touch your nose.', 'Where should your finger go?', 'To your nose','To your knee','To your ear','Listen for nose.'),
    L('Stop!', 'Which action fits now?', 'Freeze','Walk faster','Jump twice','Stop means hold still.'),
    L('Tap twice.', 'How many taps?', 'Two','One','Three','Twice means two times.'),
    R('Which big flag goes with little b?', 'B','D','C','B is the big partner of b.'),
    L('Walk to the boat. Stop by the boat.', 'Where do your feet stop?', 'By the boat','By the tree','By the shop','Walk until you reach the boat.'),
    L('Touch your knee, not your nose.', 'What do you touch?', 'Your knee','Your nose','Your mouth','Not tells you to leave your nose alone.'),
    R('A friend is walking towards a puddle. What could you call?', 'Stop!','Sit on the puddle!','Good night!','Stop asks your friend to freeze.'),
    L('Wave, then sit.', 'What happens last?', 'Sit','Wave','Stand','Then comes before the second action.')
  ], 'Be the caller. Give a friend two different commands, one at a time. Watch what each command does.');

  lesson(3, 'My Family Boat', 'Hear who someone is and introduce one family member.', [
    ['On the boat', 'Piper points to her family. This is my mum. This is my dad. They wave from the boat.'],
    ['Listen for whose', 'Finn says, “This is my sister.” His sister has a green hat. My tells you whose sister he means.'],
    ['Two seats', 'A brother sits next to his sister. Grandma takes a seat at the front. Who sits where?'],
    ['Two new flags', 'The E boat has a little e flag. The F boat has a little f flag. Put two family photos beside two flags.']
  ], [
    L('This is my sister.', 'Who is being introduced?', 'A sister','A dad','A grandma','Listen for sister.'),
    L('My dad steers the boat.', 'Who is steering?', 'Dad','Mum','Grandma','Dad is doing the steering.'),
    L('My grandma has a blue bag.', 'What does Grandma carry?', 'A bag','A cup','A hat','The bag belongs to Grandma.'),
    L('This is Finn. His brother is on the boat.', 'Who is on the boat?', 'His brother','His sister','His mum','Listen to the name of the family member.'),
    R('Which tag goes with big E?', 'e','f','a','Big E and little e have the same name.'),
    L('Piper says, “This is my mum.”', 'Whose mum is she?', "Piper's","Finn's","Sam's",'My means the person speaking.'),
    L('Mum sits at the back. Dad sits at the front.', 'Who sits at the front?', 'Dad','Mum','Both','Listen to the second sentence for the front seat.'),
    R('Which big letter belongs to little f?', 'F','E','B','F is the big partner of f.'),
    L('Finn says, “My sister has a hat. I have a scarf.”', 'Who wears the scarf?', 'Finn','His sister','Both','I means Finn in this sentence.'),
    R('You want a friend to meet your brother. What could you say?', 'This is my brother.','Where is my bag?','See you soon.','This is introduces someone.')
  ], 'Introduce someone from your family or a pretend family of toys. Say “This is my ...” and add a name if you like.');

  lesson(4, "What's in My Bag?", 'Listen for familiar objects and say who owns one.', [
    ['Open the bag', 'A book, a pencil and a key come out of Finn’s bag. A pencil draws. A key opens a lock.'],
    ['Whose is it?', 'Piper holds up a book. Finn says, “It is my book.” He takes back his own book.'],
    ['In or out', 'Put a shell in a bag. Take the shell out. Look inside the bag again. What changed?'],
    ['The two handles', 'One bag has G and g on its handles. The other has H and h. Find the matching pair.']
  ], [
    L('Take out the key.', 'Which thing do you need?', 'A key','A pencil','A book','The key opens a lock.'),
    L('Put the shell in the bag.', 'Where does the shell go?', 'Inside the bag','On your head','Beside the bag','In means inside.'),
    L('My pencil is short.', 'What is short?', 'A pencil','A bag','A rope','Short describes the pencil.'),
    L('I have a book. I turn a page.', 'What do you turn?', 'A page','A lock','A handle','Books have pages to turn.'),
    R('Choose the little letter for G.', 'g','h','f','Big G goes with little g.'),
    L('Finn says, “My book is here.” Piper says, “My pencil is here.”', 'Who has the pencil?', 'Piper','Finn','Both','Piper calls the pencil hers.'),
    L('A key is in the bag. A shell is beside the bag.', 'What is outside the bag?', 'The shell','The key','Both','Beside the bag means outside it.'),
    R('Which pair belongs together?', 'H and h','G and f','B and d','H and h are two forms of the same letter.'),
    L('My bag holds something I can draw with.', 'What might it be?', 'A pencil','A shoe','A key','A pencil can leave a mark on a page.'),
    R('Someone asks whose book this is. It belongs to you. What do you say?', "It's my book.","It's her bag.","I'm a book.",'My book shows that the book belongs to you.')
  ], 'Put three safe objects in a bag. Ask “What is in my bag?” Take one out and say “It is my ...”.');
  lesson(5, 'Colours on Deck', 'Listen for a colour and a noun together.', [
    ['At the paint pot', 'A red flag flaps beside a blue flag. Flags can be the same shape and different colours.'],
    ['Look twice', 'Piper wants the blue cup. Finn finds a blue sock. It has the right colour, but Piper still needs a cup.'],
    ['Give a clear clue', 'Say the colour before the thing. A green boat. A yellow coat. Swap just one word and see what changes.'],
    ['Flags in pairs', 'Big I and little i share one flagpole. Big J and little j share another. Look for the dot on each little letter. L and l mark the lamp by the dock.']
  ], [
    L('Find the blue flag.', 'Which one?', 'Blue flag','Red flag','Blue sock','Both blue and flag must match.'),
    L('Paint the boat green.', 'What will be green?', 'The boat','The coat','The deck','Paint goes on the boat.'),
    L('A yellow coat, please.', 'Which item fits?', 'Yellow coat','Blue coat','Yellow boat','Listen to the first sound of coat.'),
    L('The sock is red. The cap is green.', 'What is red?', 'The sock','The cap','Both','The first sentence describes the sock.'),
    R('Which little letter belongs with J?', 'j','i','l','The tail curves down on little j.'),
    L('Piper wants a green cup. Finn brings a green flag.', 'What did Finn get right?', 'The colour','The object','Both','Both things are green, but she needs a cup.'),
    L('Take the blue flag off the pole. Leave the red one.', 'Which flag stays up?', 'Red','Blue','Neither','Leave the red one means keep it on the pole.'),
    R('Which pair labels the lamp by the dock?', 'L and l','J and i','I and j','Big L and little l mark the same lamp.'),
    L('A blue hat is on a red boat.', 'What colour is the hat?', 'Blue','Red','Green','Listen for the colour just before hat.'),
    R('A friend sees two cups. Only one is yellow. Ask for that cup.', 'The yellow cup, please.','A cup, please.','The yellow flag, please.','Naming the colour and object makes the request clear.')
  ], 'Choose two things of one colour. Give a clue with a colour and a name. Can a friend pick the exact thing?');

  lesson(7, 'Where Is Teddy?', 'Use in, on, under and next to to find a toy.', [
    ['A hiding place', 'Piper hides a teddy in a box. The sides of the box go all around the toy.'],
    ['Look high and low', 'On the bed means on its top. Under the bed means below it. Slide your hand from one place to the other.'],
    ['A place beside', 'The chair is next to the bed. Next to means beside. Teddy can be beside a box without being inside it.'],
    ['Map drawer', 'A drawer marked M and m has the map. A drawer marked N and n has a note. Find a small letter to match each big label.']
  ], [
    L('Teddy is in the box.', 'Where do you reach?', 'Inside the box','Under the box','Beside the box','In means inside.'),
    L('The bear is on the bed.', 'Where is the bear?', 'On top of the bed','Under the bed','In a box','On the bed means on its top.'),
    L('Look under the chair.', 'Where do you look?', 'Below the seat','On the seat','By the door','Under is below.'),
    L('My toy is next to the lamp.', 'Which place matches?', 'Beside the lamp','Inside the lamp','Above the lamp','Next to means beside.'),
    R('Which drawer label matches M?', 'm','n','h','M and m name the same letter.'),
    L('Teddy is in a box. The box is under a chair.', 'Which thing is directly around Teddy?', 'The box','The chair','The bed','Teddy is inside the box.'),
    L('The toy was on the bed. Now it is beside the bed.', 'Where should you look now?', 'Beside the bed','On the bed','Inside the box','Now tells us the new place.'),
    R('Which pair can label the same drawer?', 'N and n','M and h','N and m','N and n belong together.'),
    L('Piper moves the box. Teddy stays still on the rug.', 'What stayed in its place?', 'Teddy','The box','Both','Only the box moved.'),
    R('Teddy is below your chair. What clue can you give?', 'Look under my chair.','Look on my chair.','Look in my bag.','Under tells the searcher to look below.')
  ], 'Hide a toy. Give a clue using in, on, under or next to. Let someone else hide it for you.');

  lesson(8, 'At the Snack Shop', 'Ask for a snack and listen to a reply.', [
    ['At the counter', 'Piper has bread, apples, milk and water. Which can you drink? Water and milk both go in a cup.'],
    ['A polite request', 'Finn asks, “Can I have an apple, please?” Piper hands him one apple and says, “Here you are.”'],
    ['Change the order', 'Now ask for two apples. Listen for the number as well as the food. You can say, “Thank you.”'],
    ['Two signs', 'O goes with o on the orange sign. P goes with p on the pear sign. Point to the sign you want.']
  ], [
    L('Can I have an apple, please?', 'Which food does Finn want?', 'Apple','Pear','Bread','Listen for apple after have.'),
    L('Water, please.', 'Which thing would you pour?', 'Water','Bread','A pear','Water is a drink.'),
    L('Two pears, please.', 'How many pears?', 'Two','One','Three','The order asks for two.'),
    L('Here you are.', 'Someone gives you your snack. What can you say?', 'Thank you.','Good night.','Who are you?','Thank you fits when receiving something.'),
    R('Which letter goes with big O?', 'o','p','q','Both O and o are round.'),
    L('One apple for me and one for Finn.', 'How many apples go on the plate?', 'Two','One','None','One for each of two friends makes two.'),
    L('I would like milk, not water.', 'Which cup goes to Piper?', 'Milk','Water','An empty cup','Listen to what comes before not.'),
    R('Which little letter starts pear?', 'p','o','e','Pear starts with the sound at the start of Piper.'),
    L('There is no bread today. We have apples and pears.', 'What can you buy today?', 'A pear','Bread','An egg','Pears and apples are on sale.'),
    R('You would like a drink. Which request would help?', 'Can I have some water?','Where is my coat?','Can I have a pencil?','Ask for something you can drink.')
  ], 'Set up a snack shop with toys. Take an order, repeat it back and give the right number of items.');

  lesson(9, 'Dress for the Weather', 'Choose what to wear from a spoken weather clue.', [
    ['Check the sky', 'Rain makes the path wet. Wind blows leaves. Bright sun makes a shadow. Listen for the weather before you choose clothes.'],
    ['Try them on', 'A coat keeps you warm. Boots keep your feet dry. A sun hat shades your face.'],
    ['Hear a change', 'Piper says, “It was sunny. Now it is raining.” Choose for the weather now.'],
    ['Look at a label', 'The raincoat has a big R and a little r. The quilt has a big Q and a little q. Trace each pair in the air.']
  ], [
    L('Rain is falling. Keep your feet dry.', 'What should you put on?', 'Boots','A sun hat','A scarf','Boots cover your feet.'),
    L('The sun is bright. Shade your face.', 'What helps?', 'A sun hat','Mittens','Socks','A sun hat makes shade on your face.'),
    L('The wind is cold on my neck.', 'What would cover it?', 'A scarf','A boot','A cap','A scarf wraps around your neck.'),
    L('Put on your coat.', 'What are you putting on?', 'A coat','A hat','A shoe','Listen for coat.'),
    R('Which label matches Q?', 'q','p','r','Q goes with little q.'),
    L('Yesterday it rained. Today the sun is shining.', 'What is the weather like today?', 'Sunny','Rainy','Snowy','Today tells you which clue to use.'),
    L('Boots first, then a raincoat.', 'Which goes on last?', 'The raincoat','The boots','A scarf','Then introduces the last item.'),
    L('The wind took my hat, but my scarf stayed on.', 'What flew away?', 'The hat','The scarf','The coat','The wind took the hat.'),
    R('Which little letter marks the R rail?', 'r','q','n','Little r belongs with R.'),
    L('It is cold when Finn leaves home. He already has boots and a scarf. His hands feel cold.', 'What else might he need?', 'Mittens','More boots','A sun hat','Mittens cover cold hands.')
  ], 'Look out of a window. Give a weather clue. A friend chooses one thing to wear and says why.');

  lesson(10, 'Pack for a Picnic', 'Hear a short packing list, including what to leave out.', [
    ['In the basket', 'A picnic basket can hold a plate, a cup and a sandwich. A blanket goes under everyone when they sit.'],
    ['Check the list', 'Piper says, “Pack a cup and a spoon.” Put one item in for each word you hear.'],
    ['Take one out', 'Finn says, “Leave the fork at home.” It can stay on the shelf even if it would fit in the basket.'],
    ['Read two tags', 'Big S and little s label the spoon bag. Big T and little t label the towel bag. Which tag is yours?']
  ], [
    L('Pack a spoon.', 'Which item goes in?', 'A spoon','A fork','A towel','A spoon can scoop food.'),
    L('Bring the picnic blanket.', 'What will you sit on?', 'A blanket','A plate','A cup','Spread the blanket on the ground.'),
    L('Put in one cup and one plate.', 'Which pair fits?', 'Cup and plate','Cup and fork','Spoon and plate','You heard cup and plate.'),
    L('Leave the fork on the shelf.', 'Where does the fork stay?', 'On the shelf','In the basket','Under the blanket','Leave means it stays there.'),
    R('Which little letter belongs to big S?', 's','t','r','S and s label the same bag.'),
    L('Bring two plates, but only one spoon.', 'What do you need two of?', 'Plates','Spoons','Baskets','The number two goes with plates.'),
    L('The fruit goes in the bag. The bag goes in the basket.', 'Where does the fruit go first?', 'In the bag','On the blanket','Under a plate','The bag holds it before the bag goes into the basket.'),
    R('Which pair can mark the towel bag?', 'T and t','T and s','S and r','T and t have the same letter name.'),
    L('We packed a cup and a spoon. The list says cup, spoon and sandwich.', 'What is missing?', 'A sandwich','A cup','A spoon','Compare the three things on the list with the two packed things.'),
    L('A cup is in the basket. Take it out and put in a bottle instead.', 'What is in the basket now?', 'A bottle','A cup','Both','Instead means the bottle takes the place of the cup.')
  ], 'Lay out four real or pretend items. Give a friend a two-item picnic list and check the basket together.');

  lesson(11, 'First, Then', 'Keep two actions and their order in mind.', [
    ['Two words for order', 'First clap. Then wave. Did you wave at the end? First marks the starting action.'],
    ['Two places', 'Put a cup on a bench. Now put a bag under the bench. One thing is high and one thing is low.'],
    ['Two clues together', 'First put the blue cup on the chair. Then give Finn the red bag. Listen for the colours as well as the order.'],
    ['Be the caller', 'Pick two safe actions you can do in a room. Tell a friend which comes first, then which comes next.']
  ], [
    L('First clap. Then wave.', 'Which action comes first?', 'Clap','Wave','Sit','First tells you to clap.'),
    L('First stand. Then sit.', 'How do you finish?', 'Sitting','Standing','Jumping','Then sit is the last instruction.'),
    L('First take a cup. Then take a spoon.', 'Which thing do you take second?', 'A spoon','A cup','A fork','The spoon comes after the cup.'),
    L('First put the bag on the chair. Then sit on the rug.', 'Where does the bag go?', 'On the chair','On the rug','Under the chair','The first action gives the bag a place.'),
    L('First put the red cup under the bench. Then give Piper the blue bag.', 'What do you do first?', 'Put the red cup under the bench.','Put the blue cup on the bench.','Give Piper the blue bag.','Listen to the action after first.'),
    L('First put the red cup under the bench. Then give Piper the blue bag.', 'What does Piper receive?', 'A blue bag','A red cup','A blue cup','The second action gives Piper the bag.'),
    L('Take the hat off before you put on the scarf.', 'Which happens first?', 'Take off the hat.','Put on the scarf.','Take off the scarf.','Before tells you the hat comes off first.'),
    L('Tap the box, then open it.', 'Which order fits?', 'Tap, open','Open, tap','Tap, close','The tap happens before the box opens.'),
    L('First fetch the green book. Then put it in the bag.', 'What does it mean here?', 'The green book','The bag','The word first','The book you fetched is what you put away.'),
    L('First wave to Finn. Then wave to Piper. Finn has just had his wave.', 'What comes next?', 'Wave to Piper.','Wave to Finn again.','Sit down.','Only the second greeting is left.')
  ], 'Give a two-step instruction using two objects. Swap jobs and deliberately change the order.');

  lesson(12, 'Follow My Map', 'Listen for a landmark and follow a two-stop route.', [
    ['A short route', 'A path joins the gate, the tree and the shop in that order. Start at the gate and walk past the tree to the shop.'],
    ['A turn', 'Hold up your left hand and your right hand. Try a left turn, then a right turn. Walk with one finger on the table.'],
    ['At the bridge', 'Cross the bridge means go to the other side. Stop before the bridge means stay on this side.'],
    ['Listen for the beginning', 'Boat and bag begin with the same sound. Map and mat do, too. Say the words slowly with a friend.']
  ], [
    L('Start at the gate.', 'Where do you begin?', 'The gate','The shop','The bridge','Start names the beginning.'),
    L('Go past the tree and stop at the shop.', 'Where do you stop?', 'The shop','The tree','The gate','Past the tree means keep going.'),
    L('Stop before the bridge.', 'Should you cross the bridge?', 'No, stop on this side.','Yes, cross it.','Go under it.','Before the bridge means you have not crossed it.'),
    L('At the tree, turn left.', 'Which turn do you take?', 'Left','Right','Turn around','Listen for left.'),
    L('Walk from the gate to the pond. Then go to the tree.', 'Which stop comes before the tree?', 'The pond','The shop','The boat','The pond is the first stop after the gate.'),
    L('Bag. Boat.', 'Which word starts like both words?', 'Bed','Map','Sun','Bag, boat and bed start with the same sound.'),
    L('Map. Mat.', 'Which word starts differently?', 'Cat','Moon','Milk','Cat starts differently from map and mat.'),
    L('Start at the tree. Walk back to the gate.', 'Where do you finish?', 'The gate','The tree','The shop','Back to the gate gives your destination.'),
    L('You will see a blue gate and a green gate. Go through the green one.', 'Which entrance will you use?', 'The green gate','The blue gate','Both gates','The colour picks the right entrance.'),
    L('Turn right at the tree, not at the shop. You are at the shop now.', 'Where should you wait to turn?', 'At the tree','At the shop','At the pond','The turn belongs to the tree.')
  ], 'Lay down a toy gate, a tree and a shop. Guide a friend between two of them. Try a new starting place.');

  const hatStory = 'Finn hung his yellow hat on a hook. Piper saw a gust of wind lift it off the hook. It landed beside a sleepy dog. Piper picked it up and gave it back to Finn.';
  lesson(13, 'Who Took the Hat?', 'Track the owner, the finder and the thing that moved.', [
    ['Whose hat?', 'Finn has a yellow hat. Piper has a green one. Listen to the names as well as the colours.'],
    ['Follow the action', 'A red hat falls. A cat sits beside it. Sitting near the hat does not mean the cat made it fall.'],
    ['Listen again', 'Ask two different questions. Who found it? Whose was it? The owner and the finder can be different.'],
    ['Ticket stubs', 'U and u mark one ticket. V and v mark another. Find both sizes of each letter.']
  ], [
    L(hatStory,'Whose hat was lost?', "Finn's","Piper's","The dog's",'Finn hung up his own hat.'),
    L(hatStory,'Where was the hat at first?', 'On a hook','On the dog','In a box','Finn hung it on a hook.'),
    L(hatStory,'What colour was the lost hat?', 'Yellow','Green','Red','Listen for yellow before hat.'),
    L(hatStory,'What lifted the hat?', 'The wind','The dog','A wave','A gust of wind lifted it off the hook.'),
    R('Which little ticket matches V?', 'v','u','w','Big V goes with little v.'),
    L(hatStory,'What was the dog doing?', 'Resting near the hat','Carrying the hat','Hiding the hat','The dog was sleepy beside the hat.'),
    L(hatStory,'Who picked up the hat?', 'Piper','Finn','The dog','Piper found it beside the dog.'),
    L(hatStory,'Which order fits?', 'Hang, blow, return','Blow, return, hang','Return, hang, blow','Finn hung it before the wind moved it. Piper returned it last.'),
    R('Choose the pair for one ticket.', 'U and u','U and y','V and u','The two forms of U go on one ticket.'),
    L('Piper drops her green hat. Finn finds it under his seat and gives it back.', 'In this new story, who owns the hat?', 'Piper','Finn','The dog','Piper drops her own hat. Finn only finds it.')
  ], 'Place a toy hat by two toys. Tell who lost it, who found it and how it moved. Swap the owners and tell it again.');

  const boatStory = 'Piper wanted to cross a stream. Her little boat had only one seat. Finn found a wide board and two empty boxes. Together they made a raft. They sat side by side and floated across.';
  lesson(14, 'A Boat for Two', 'Listen for a problem, a plan and a result.', [
    ['One seat', 'This boat has one seat. Two friends want to ride together. Is there room for both?'],
    ['Two kinds of boat', 'A raft can be a flat board that floats. Side by side means next to each other.'],
    ['Find the problem', 'When a story begins, ask what the friends need. Then listen for something that helps them get it.'],
    ['Dock signs', 'W and w mark the wide dock. X and x mark the crossing. Look for a little label to match each big sign.']
  ], [
    L(boatStory,'What did Piper want to cross?', 'A stream','A road','A field','A stream is a small flow of water.'),
    L(boatStory,'How many seats did the little boat have?', 'One','Two','Three','Only one seat made it too small for both.'),
    L(boatStory,'Who found a board?', 'Finn','Piper','A sailor','Finn found the materials.'),
    L(boatStory,'What did the friends build?', 'A raft','A bridge','A roof','They used a board and boxes to make a raft.'),
    R('Which small dock sign goes with W?', 'w','v','x','W and w have the same letter name.'),
    L(boatStory,'Why did they make a raft?', 'To ride together','To catch a fish','To hide the boxes','Two friends needed more space than one seat.'),
    L(boatStory,'How did they sit at the end?', 'Next to each other','Back on the bank','Under the board','Side by side means next to each other.'),
    R('Which label matches little x?', 'X','W','V','X is the big partner of x.'),
    L(boatStory,'Which happened before they floated across?', 'They made a raft.','They put it away.','They walked home.','They had to build it before riding on it.'),
    L('Now Piper finds a boat with two seats. She and Finn want to cross the stream.', 'What is different this time?', 'Both friends already have a seat.','The stream is gone.','There are three friends.','A two-seat boat solves their first problem.')
  ], 'Make a pretend boat with room for one toy. Ask how two toys could cross together. Tell the problem and your plan.');

  const crabStory = 'Piper saw a crab with a lid on its back. The lid fell into a hole. The crab reached down but could not lift it. Finn slid a stick under the lid and lifted it out. The crab scuttled away with its lid.';
  lesson(16, 'Tell It with Pictures', 'Retell one story in order and use a detail to explain why.', [
    ['Make a story strip', 'Draw a closed bag, an open bag and a shell outside the bag. Put the pictures in order and tell what happened.'],
    ['Who does it?', 'Say a name at the start. Piper opened the bag. She took out a shell. She means Piper.'],
    ['What changed?', 'A problem makes the middle of a story interesting. The shell got stuck. A friend tipped the bag and helped.'],
    ['Listen to a new one', 'The new story has a crab, a lid and a stick. Listen for which one gets stuck and how a friend helps.']
  ], [
    L(crabStory,'Who carried a lid?', 'A crab','A fish','A seal','The lid was on the crab at first.'),
    L(crabStory,'Where did the lid fall?', 'Into a hole','Into a bag','Onto the deck','The hole trapped the lid.'),
    L(crabStory,'Who brought the stick into the story?', 'Finn','Piper','The crab','Finn used the stick.'),
    L(crabStory,'What did the crab try before Finn helped?', 'Reaching down','Jumping up','Calling a boat','It reached down to get the lid.'),
    L(crabStory,'Which picture comes first?', 'A lid on a crab','A lid in a hole','A stick under the lid','The crab carried the lid before it fell.'),
    L(crabStory,'Which picture belongs in the middle?', 'The lid in the hole','The crab leaving with the lid','Finn waving goodbye','The middle shows the problem before the rescue.'),
    L(crabStory,'Why did Finn slide the stick under the lid?', 'To lift the lid out','To catch the crab','To draw a map','The stick helped lift something the crab could not lift.'),
    L(crabStory,'Which words tell the ending?', 'The crab got its lid back.','The lid fell in.','The crab reached down.','It left carrying the lid again.'),
    L('A shell rolls off a wall. Piper catches it in a hat. She gives it to Finn.', 'Which three pictures tell this new story?', 'Roll, catch, give','Catch, give, roll','Give, roll, catch','The catch comes after the roll and before the gift.'),
    L('Finn finds a rope. He uses it to pull up a bucket.', 'Who does he mean?', 'Finn','The bucket','The rope','Finn is the person named before he.')
  ], 'Make three quick drawings for a new little story. Mix them up. Retell it with “first”, “then” and “at last”.');

  lesson(17, 'A Cat on the Map', 'Blend familiar sounds into short words and change one letter.', [
    ['Meet the map', 'A cat sits on a map. Say cat slowly, then say it smoothly. The first sound comes from c, the middle sound from a, the last from t.'],
    ['Change the start', 'Cat and mat end alike. Move from c to m at the start. Now the cat can sit on a mat.'],
    ['Change the end', 'Map and mat start alike. In map your lips close for the last sound. In mat your tongue taps near your teeth.'],
    ['Two last flags', 'Y goes with y. Z goes with z. Finn and Piper may use different names for the last letter, but both point to the same flag.']
  ], [
    R('Read the word cat. Which word is exactly the same?', 'cat','cap','mat','Look at the first, middle and last letters.'),
    R('Read the word map. Which thing helps you find a route?', 'map','mat','cat','A map shows places and routes.'),
    R('Which word ends with p?', 'map','mat','cat','Look at the last letter of map.'),
    R('Change the first letter of cat to m. What word do you get?', 'mat','cap','map','Keep a and t and put m at the start.'),
    L('Cat. Hat.', 'Which word rhymes with both?', 'Mat','Map','Cup','Cat, hat and mat share the same ending sound.'),
    R('A cat can sit on this. Read the word ending in t.', 'mat','map','cap','A mat can be a small covering on the floor.'),
    R('Which word would you put next to a picture of a cap?', 'cap','cat','map','Cap ends in p, and cat ends in t.'),
    R('Which flag makes a pair?', 'Y and y','Y and v','Z and s','Big Y and little y are partners.'),
    R('Which little label belongs with Z?', 'z','s','x','Little z matches big Z.'),
    R('Read the note: “Cat on mat.” Where is the cat?', 'On the mat','On the map','In the cap','Mat ends with t. The cat is on it.')
  ], 'Make a cat, mat and map card. Swap one letter in a word and ask a friend to read the new word.');

  lesson(18, 'Signs by the Sea', 'Read short signs and choose the action they ask for.', [
    ['Two beach gates', 'One gate says IN. The other says OUT. Use IN to enter. Use OUT to leave.'],
    ['On the path', 'STOP asks you to wait. GO tells you that you can move. Look at all the letters on a sign.'],
    ['Quiet corner', 'A sign says NO DOGS beside a little garden. A child can go in, but a dog stays outside.'],
    ['Make a sign', 'Write SHOP on a little card to mark your toy shop. Try adding OPEN when customers can come in.']
  ], [
    R('Read the sign IN. Which way do you go?', 'Into the place','Out of the place','Over the roof','IN points to the entrance.'),
    R('Which sign tells you to leave?', 'OUT','IN','GO IN','OUT is the way out.'),
    R('Which sign asks you to wait?', 'STOP','SHOP','GO','STOP means stop moving.'),
    R('Which word names a place to buy something?', 'SHOP','STOP','SHIP','A shop sells things.'),
    R('The gates say IN, OUT and STOP. Which one is the exit?', 'OUT','IN','STOP','An exit is a way out.'),
    R('The sign says NO DOGS. Which animal must stay outside?', 'A dog','A cat','A bird','NO DOGS names the animal that cannot go in.'),
    R('The shop sign says OPEN. Can you visit now?', 'Yes, it is open.','No, it is shut.','Only at night.','Open tells visitors they may come in.'),
    R('Read GO SLOW. How should you walk?', 'Slowly','As fast as possible','Backwards','Slow tells you how to go.'),
    R('A friend is about to run onto a slippery dock. Which sign could help?', 'GO SLOW','SHOP','OUT OF MILK','Going slowly can help on a slippery surface.'),
    R('The gate reads OUT. The shop reads OPEN. You want to buy a snack. Which sign helps?', 'OPEN','OUT','Both mean closed','OPEN tells you the shop is ready for customers.')
  ], 'Make IN, OUT and STOP signs for a pretend harbour. Let someone follow them without hearing you read them.');

  lesson(19, 'Tickets, Please', 'Read the destination and small details on a ticket.', [
    ['Ticket window', 'A ticket can tell you where to go. BAY means the bay. PARK means the park. Look for the whole word.'],
    ['Find your seat', 'One ticket says BAY, seat 2. The place is the bay. The number marks your seat.'],
    ['Two similar tickets', 'PARK 1 and PARK 3 go to the same place. Their seat numbers are different.'],
    ['Ask at the window', 'Finn says, “One ticket to the park, please.” Ask where a friend wants to go before you give out a ticket.']
  ], [
    R('Which ticket says BAY?', 'BAY','DAY','BAG','BAY ends in Y.'),
    R('Which ticket will take you to the park?', 'PARK','PIER','BAY','Read the whole word PARK.'),
    R('Your ticket says BAY 2. Which seat is yours?', 'Seat 2','Seat 1','Seat 3','The number marks the seat.'),
    R('Which word names a boat landing?', 'PIER','PARK','PEAR','A pier is a place to board a boat.'),
    R('Find the park ticket for seat 3.', 'PARK 3','PARK 2','BAY 3','Both the word and the number must match.'),
    R('Which two tickets share a destination?', 'BAY 1 and BAY 3','BAY 1 and PARK 1','PIER 2 and BAY 2','The word BAY gives the same destination.'),
    L('One ticket to the pier, please.', 'Which ticket can you hand over?', 'PIER','PARK','BAY','Pier and park start alike but end differently.'),
    L('My ticket says park, seat two. The seat is wet. I can use seat four instead.', 'Where is the new seat?', 'PARK 4','BAY 4','PARK 2','Only the seat number changes.'),
    R('Read the stub: “BAY 1, one child.” Who is the ticket for?', 'One child','Two children','One adult','The words on the stub tell who can use it.'),
    R('You need two tickets to the park. What do you ask?', 'Two tickets to the park, please.','One ticket to the bay, please.','Where is the shop?','Give both the number of tickets and the place.')
  ], 'Write two tickets with different places and seats. Let a friend read one and lead a toy to its seat.');

  lesson(20, "Piper's Little Note", 'Read a short practical note and act on what it says.', [
    ['A note by the cup', 'Piper writes: “Finn, put the cup in the bag. From Piper.” Finn is the reader. Piper is the writer.'],
    ['Read the action', 'Look at put, get and take. What you do changes when the action word changes.'],
    ['Small words matter', 'On the box and in the box send you to different places. Run your finger along the little words.'],
    ['Write back', 'A short reply can be “Done! Finn.” You can also draw where you put the cup and show your friend.']
  ], [
    R('Read: “Get the hat.” What should you get?', 'The hat','The cat','The map','Hat and cat have different first letters.'),
    R('Read: “Put the shell in the bag.” Where should it go?', 'Inside the bag','On the bag','By the bag','In means inside.'),
    R('Read: “To Finn. From Piper.” Who wrote this note?', 'Piper','Finn','Both','From gives the writer.'),
    R('Read: “To Finn. From Piper.” Who should read it?', 'Finn','Piper','Nobody','To gives the reader.'),
    R('Read: “Put the red pen on the mat.” What colour is the pen?', 'Red','Blue','Green','Red describes the pen.'),
    R('Which note asks for a cup in a box?', 'Put the cup in the box.','Put the cup on the box.','Put the box in the cup.','The thing going inside is the cup.'),
    R('Read: “Get a bag. Put the map in it.” What does it mean?', 'The bag','The map','The note','The bag is the container for the map.'),
    R('Read: “Leave my hat here.” Should you take the hat away?', 'Leave it here.','Take it home.','Hide it outside.','Leave it here tells you to keep it in this place.'),
    R('Read: “Put my pen on the desk, then shut the box.” What do you do last?', 'Shut the box.','Get a pen.','Open the desk.','The action after then comes last.'),
    R('Someone did what the note asked. Which reply fits?', 'Done!','Who is that?','I need a ticket.','Done tells the writer the job is finished.')
  ], 'Leave a note for a toy or a friend with a place and an action. Watch whether the reader can follow it.');

  lesson(21, 'Can I Have a Ticket?', 'Make a request, hear a follow-up question and clarify it.', [
    ['A real request', 'At the counter, say “Can I have a ticket to the bay, please?” The seller needs to know the place and the number of tickets.'],
    ['One more question', 'Piper asks, “One or two?” Finn holds up two fingers. “Two, please.” That little answer is enough.'],
    ['Repair a mix-up', 'If the seller gives you a park ticket but you asked for the pier, try “The pier, please.” Then check the word printed on it.'],
    ['Leave the counter', 'The seller says “Here you are.” Take the ticket and say thank you. Give someone else a turn at the counter.']
  ], [
    L('Can I have a ticket to the bay, please?', 'Where does the traveller want to go?', 'The bay','The park','The shop','Listen for the place after to.'),
    L('Two tickets, please.', 'How many tickets should the seller give?', 'Two','One','Three','Two gives the number of tickets.'),
    L('One or two?', 'Which reply gives the missing information?', 'Two, please.','The pier.','Yes, it is.','The seller asks for a number.'),
    L('The bay or the park?', 'What kind of answer does the seller need?', 'A place','A colour','A time','The seller names two places.'),
    L('Here you are. Two tickets to the bay.', 'You get exactly what you asked for. What could you say?', 'Thank you.','A green bag.','Which colour?', 'Thank the person who helped.'),
    R('Your order is one ticket to the pier. Which printed ticket fits?', 'PIER, one ticket','PARK, one ticket','PIER, two tickets','Check the destination and the number.'),
    L('Piper asks for two tickets to the park. Finn gives her one.', 'What can Piper say to fix it?', 'Two tickets, please.','The bay, please.','One is too many.','The place is right but she needs one more ticket.'),
    L('Finn wants a ticket to the bay. The seller says, “The park?”', 'What can Finn repeat?', 'The bay, please.','Two apples, please.','Yes, the park.','Repeat the right destination.'),
    L('I have my ticket, but I cannot find my seat.', 'Which question would help?', 'Where is my seat?','Can I have some milk?','What is your name?','Ask about the information you still need.'),
    R('Your friend is the seller. You and your toy want to visit the bay together. Place the order.', 'Two tickets to the bay, please.','Three tickets to the park, please.','One pear, please.','Count yourself and your toy, then name the bay.')
  ], 'Set up a ticket counter. Choose your own destination, ask for a ticket and answer the seller’s next question.');

  lesson(22, 'Give Finn Directions', 'Build a clear route and check someone else’s directions.', [
    ['Build a little harbour', 'Put a gate, a tree and a bench in a row. Stand Finn at the gate. Walk him to the tree, then on to the bench.'],
    ['Look from the traveller’s side', 'Face the way Finn is going before you use left or right. Try a turn yourself, then give him the instruction.'],
    ['Ask when unsure', '“Which gate?” is a good question when a map shows two gates. Reply with a colour or a landmark.'],
    ['Check the route', 'Let the traveller say the route back. If the order is wrong, say which stop comes first.']
  ], [
    L('Start by the red gate.', 'Which place is the start?', 'The red gate','The blue gate','The red shop','Listen for colour and place.'),
    L('Go past the pond and stop at the tree.', 'What do you pass?', 'The pond','The tree','The gate','You pass the pond on your way to the tree.'),
    L('Go straight to the bench.', 'Do you turn before the bench?', 'No, go straight.','Yes, turn left.','Yes, turn right.','Straight means keep the same direction.'),
    L('Cross the bridge, then turn right.', 'When do you turn?', 'After crossing the bridge','Before the bridge','On the way home','The word then puts the turn after the crossing.'),
    L('Stop at the gate next to the lamp, not the gate next to the tree.', 'Which landmark marks the right gate?', 'A lamp','A tree','A pond','The first description gives the correct gate.'),
    R('Finn sees two shops. Which direction is most helpful?', 'Stop at the shop with the blue door.','Stop somewhere.','Go to a place.','The blue door identifies one shop.'),
    L('First go to the tree. Then go to the pond. Finn repeats, “Pond, then tree.”', 'How can you help him?', 'The tree comes first.','Yes, that is right.','Skip both stops.','He has put the two stops in reverse order.'),
    L('Walk to the bridge. Do not cross. Turn left before it.', 'Will Finn reach the other side of the bridge?', 'No, he turns before it.','Yes, he crosses twice.','Yes, he goes underneath.','The route keeps him on this side.'),
    L('Finn asks, “The red gate or the blue gate?” Piper wants the blue one.', 'What is a clear answer?', 'The blue gate.','Over there.','Yes, a gate.','Name the colour to remove the doubt.'),
    L('The path goes gate, tree, bench. You start at the bench and walk back to the gate.', 'What do you pass on the way?', 'The tree','Another gate','Another bench','Walking back reverses the route but the tree is still in the middle.')
  ], 'Make a three-stop map. Give directions from both ends. Let the traveller ask when something could mean two places.');

  const windyStory = 'On Monday morning, Finn put on his red hat and walked to the boat with Piper. The wind blew his hat into the water. Piper caught it with her net. Finn went back to the boat to get a towel. Together they dried the hat and set off again.';
  lesson(23, 'One Windy Morning', 'Listen to a new story and find a reason the pictures cannot tell you.', [
    ['Listen for a reason', 'In a practice story, a scarf falls in a puddle. A friend hangs it on a fence to dry. Ask why the scarf went on the fence.'],
    ['Pictures and voices', 'A picture can show a wet scarf. The voice might tell you who dropped it or where they were going. Listen for details you cannot see.'],
    ['Retell with three actions', 'Try this little practice story. A gull picks up a stick, drops it on a rock and flies away. Show pick up, drop and fly with your hands.'],
    ['Ready for the first listen', 'The next story is new. Listen to the whole adventure before you choose. You can hear it again if you need a clue.']
  ], [
    L(windyStory,'What did Finn put on before he left?', 'A red hat','A blue scarf','A green coat','He put on his red hat on Monday morning.'),
    L(windyStory,'Who walked with Finn?', 'Piper','A sailor','His sister','Piper and Finn walked to the boat together.'),
    L(windyStory,'What pushed the hat into the water?', 'The wind','A net','A gull','The wind blew the hat away.'),
    L(windyStory,'What did Piper use to catch the hat?', 'A net','A bag','A towel','Piper caught it with her net.'),
    L(windyStory,'Which three pictures are in order?', 'Hat on, hat blows away, hat caught','Hat caught, hat on, hat blows away','Hat blows away, hat caught, hat on','Finn wore the hat before it blew away. Piper caught it afterwards.'),
    L(windyStory,'Why did Finn go back to the boat?', 'To get a towel','To buy a new hat','To find a ticket','Listen for the reason just after went back to the boat.'),
    L(windyStory,'Where was the hat when Piper caught it?', 'In the water','On a fence','Inside the boat','The wind had blown it into the water.'),
    L(windyStory,'What did the friends do together at the end?', 'Dried the hat','Caught a fish','Built a boat','Together they dried the wet hat.'),
    L(windyStory,'Which tool comes after the net in this story?', 'The towel','The bucket','The rope','The net catches the hat. The towel dries it afterwards.'),
    L('On Tuesday Piper drops a glove into the water. Finn lifts it out with a stick. The glove is wet.', 'What might help them next, just as in the hat story?', 'A dry towel','More water','Another stick to get it out','The glove is already out. Now a towel can help dry it.')
  ], 'Retell the adventure to someone who has not heard it. Tell them why Finn went back. Ask them to tell the story in a different order for you to fix.');

  const picnicStory = 'Finn and Piper took a basket to the harbour for a picnic. They put their blanket under a tree. Before they could eat, a small puppy ran up, carrying an empty bowl. Piper poured some water into the bowl. Finn moved their sandwiches onto the bench. The puppy drank, wagged its tail and ran back home.';
  lesson(24, 'The Harbour Picnic', 'Use story listening, independent word reading and a new request together.', [
    ['Get the ears ready', 'Practise with a different meal. A bird is thirsty. Finn gives it water. What does the bird need, and what does Finn do?'],
    ['Get the eyes ready', 'Read the signs CUP, MAP and BAG. Cover them, then choose one to label something on your own table.'],
    ['Get a question ready', 'Piper asks, “Can I have some water, please?” Finn asks, “Where is the basket?” Choose the question that fits what you need.'],
    ['Try a fresh story', 'Listen before you choose. Think about what happens first, what changes and how the friends help. You can listen again.']
  ], [
    L(picnicStory,'Where did the friends spread the blanket?', 'Under a tree','On a bench','By a window','They put their blanket under a tree.'),
    L(picnicStory,'What did the puppy bring?', 'An empty bowl','A full basket','A sandwich','The puppy ran up carrying an empty bowl.'),
    L(picnicStory,'Which happened before the friends could eat?', 'A puppy ran up.','The puppy ran home.','They washed the bowl.','The story introduces the puppy before lunch begins.'),
    L(picnicStory,'Why did Piper pour water?', 'The puppy needed a drink.','The blanket was dirty.','The sandwiches were hot.','The empty bowl and the puppy drinking show what it needed.'),
    L(picnicStory,'Where did Finn move the sandwiches?', 'Onto the bench','Under the blanket','Into the bowl','Finn put the sandwiches on the bench.'),
    L(picnicStory,'Which order tells the puppy’s part?', 'Arrive, drink, run home','Drink, run home, arrive','Run home, arrive, drink','First the puppy came with a bowl. It drank before running home.'),
    L(picnicStory,'Who poured and who moved the food?', 'Piper poured. Finn moved it.','Finn poured. Piper moved it.','The puppy did both.','The two friends had different jobs.'),
    R('Read the new note: “Put my cup in the bag.” Where does the cup go?', 'In the bag','On the mat','By the bowl','Follow the place word in the note.'),
    R('You want to borrow a blanket at a new picnic. What can you say?', 'Can I have a blanket, please?','Where is the boat?','My name is Finn.','Ask for the item you need.'),
    L('At a different picnic a child holds out a cup and says, “I am thirsty.”', 'What could you offer?', 'Some water','A ticket','A map','A thirsty person needs a drink, just like the puppy.')
  ], 'Set out a pretend picnic. Tell one part of the story from memory, read a new note and make a fresh request of your own.');

  const card = (id, label, symbol = '', art = '') => ({id, label, symbol, art});
  const step = (prompt, choices, answer) => ({prompt, choices, answer});
  function action(course, question, prompt, interaction) {
    const target = lessons.find(item => item.id === 'pre-en-' + course).questions[question - 1];
    target.prompt = prompt;
    target.interaction = interaction;
  }
  const cup = card('cup', 'Cup', '🥤');
  const bottle = card('bottle', 'Bottle', '🍼');
  const spoon = card('spoon', 'Spoon', '🥄');
  const tree = card('tree', 'Tree', '🌳');
  const pond = card('pond', 'Pond', '🪷');
  const shop = card('shop', 'Shop', '🏬');
  const gate = card('gate', 'Gate', '🚪');
  const boat = card('boat', 'Boat', '', 'assets/languages/boat.webp');
  const bridge = card('cross', 'Cross the bridge', '🌉');
  const finn = card('finn', 'Finn', '', 'assets/languages/companions/fanfan-wave.webp');
  const piper = card('piper', 'Piper', '', 'assets/languages/companions/paopao-wave.webp');

  action('10', 10, 'Change what is in the picnic basket.', {kind:'steps', steps:[
    step('Take one thing out.', [bottle, spoon, cup], 'cup'),
    step('Put one thing in.', [spoon, bottle, cup], 'bottle')
  ]});
  action('11', 5, 'Listen and carry out both instructions.', {kind:'steps', steps:[
    step('Pick up the first item.', [card('blue-cup','Blue cup','🔵 🥤'),card('red-cup','Red cup','🔴 🥤'),card('red-bag','Red bag','🔴 👜')], 'red-cup'),
    step('Where will you put it?', [card('on','On the bench','⬆'),card('under','Under the bench','⬇'),card('beside','Beside the bench','↔')], 'under'),
    step('Pick up the next item.', [card('blue-bag','Blue bag','🔵 👜'),card('red-bag','Red bag','🔴 👜'),card('blue-cup','Blue cup','🔵 🥤')], 'blue-bag'),
    step('Who will receive it?', [finn, piper], 'piper')
  ]});
  action('12', 5, 'Walk to the two stops in order.', {kind:'steps', steps:[
    step('Choose your first stop after the gate.', [tree, shop, pond], 'pond'),
    step('Choose your next stop.', [tree, boat, shop], 'tree')
  ]});
  action('22', 4, 'Follow the route in the order you hear.', {kind:'steps', steps:[
    step('Choose your first move.', [card('stop','Stop before the bridge','✋ 🌉'),bridge,card('under','Go under the bridge','⬇ 🌉')], 'cross'),
    step('Choose your next move.', [card('left','Turn left','⬅'),card('right','Turn right','➡'),card('back','Go back','↩')], 'right')
  ]});
  action('22', 10, 'Trace the walk back from the bench.', {kind:'steps', steps:[
    step('Choose the landmark on the way.', [gate, tree, pond], 'tree'),
    step('Choose your last stop.', [shop, pond, gate], 'gate')
  ]});
  function scene(id, title, symbol) {
    return card(id, title, symbol, 'assets/preschool/story/' + id + '.webp');
  }
  action('16', 9, 'Which three pictures tell this new story?', {kind:'order', cards:[
    scene('shell-given','Give the shell','🐚'),scene('shell-rolls','Roll off the wall','🌊'),scene('shell-caught','Catch the shell','👒')
  ], answer:['shell-rolls','shell-caught','shell-given']});
  action('23', 5, 'Put the three hat pictures in story order.', {kind:'order', cards:[
    scene('hat-caught','Catch the hat','🥅'),scene('hat-on','Put on the hat','🧢'),scene('hat-blows','Hat in the wind','💨')
  ], answer:['hat-on','hat-blows','hat-caught']});
  action('24', 6, 'Put the three puppy pictures in story order.', {kind:'order', cards:[
    scene('puppy-drinks','Drink from the bowl','🥣'),scene('puppy-home','Run home','🏠'),scene('puppy-arrives','Arrive with a bowl','🐶')
  ], answer:['puppy-arrives','puppy-drinks','puppy-home']});

  // Pictures support spoken comprehension. Print-recognition tasks keep their words unillustrated.
  const symbols = {
    apple:'🍎', pear:'🍐', bread:'🍞', egg:'🥚', sandwich:'🥪', water:'💧', milk:'🥛',
    cup:'🥤', bag:'👜', hat:'🧢', cap:'🧢', coat:'🧥', raincoat:'🧥', scarf:'🧣', sock:'🧦', socks:'🧦',
    boot:'🥾', boots:'🥾', mittens:'🧤', shoe:'👟', 'sun hat':'👒', 'more boots':'🥾🥾',
    pencil:'✏️', book:'📖', key:'🔑', rope:'🪢', shell:'🐚', page:'📄', lock:'🔒', handle:'🚪',
    boat:'⛵', deck:'🪵', bench:'🪑', chair:'🪑', bed:'🛏️', blanket:'🟩', lunchbox:'🍱', box:'📦',
    flag:'⚑', bottle:'🍼', tin:'🥫', fork:'🍴', spoon:'🥄', plate:'🍽️', towel:'🧺', basket:'🧺', bowl:'🥣',
    gate:'🚪', tree:'🌳', pond:'🪷', shop:'🏪', bridge:'🌉', park:'🌳', bay:'🌊', road:'🛣️', field:'🌱', stream:'🏞️',
    net:'🥅', gull:'🐦', wind:'💨', wave:'👋', clap:'👏', stand:'🧍', sit:'🪑', jump:'🦘',
    standing:'🧍', sitting:'🪑', jumping:'🦘', freeze:'✋', 'point down':'👇', 'walk faster':'🚶💨', 'jump twice':'🦘🦘',
    hands:'👐', feet:'🦶', nose:'👃', ear:'👂', mouth:'👄', knee:'🦵', 'saying hello':'👋', 'going to sleep':'😴',
    mum:'👩', dad:'👨', sister:'👧', brother:'👦', grandma:'👵', dog:'🐶', crab:'🦀', fish:'🐟', seal:'🦭',
    red:'🔴', blue:'🔵', yellow:'🟡', green:'🟢', rainy:'🌧️', sunny:'☀️', snowy:'🌨️', 'empty cup':'🥤',
    one:'1', two:'2', three:'3', none:'0', left:'⬅️', right:'➡️', 'turn around':'↩️',
    'cup and plate':'🥤 🍽️', 'cup and fork':'🥤 🍴', 'spoon and plate':'🥄 🍽️',
    map:'🗺️', mat:'▧', sun:'☀️', moon:'🌙', cat:'🐱', lamp:'💡', ticket:'🎟️', bucket:'🪣', roof:'🏠', raft:'🛶',
    sailor:'🧑‍✈️', leaf:'🍃', twig:'🌿', rain:'🌧️', door:'🚪', bowlful:'🥣'
  };
  const colour = {red:'🔴', blue:'🔵', green:'🟢', yellow:'🟡'};
  function noun(label) {
    return label.toLowerCase().replace(/^(?:(?:to|at|by) |(?:a|an|the|my|his|your) )+/g,'').replace(/[.!?]$/,'');
  }
  function optionSymbol(label) {
    if (label === 'A wave') return '🌊';
    const word = noun(label);
    if (symbols[word]) return symbols[word];
    const [shade, ...rest] = word.split(' ');
    const object = symbols[rest.join(' ')];
    return colour[shade] && object ? colour[shade] + ' ' + object : '';
  }
  const illustrations = {finn:finn.art, piper:piper.art, dog:'assets/languages/dog.webp',
    cat:'assets/languages/cat.webp', apple:'assets/languages/apple.webp', boat:boat.art, water:'assets/languages/water.webp'};
  for (const course of lessons) {
    for (const q of course.questions) {
      if (!q.listen) continue;
      if (q.interaction) continue;
      const images = q.options.map(label => illustrations[noun(label)]);
      const icons = q.options.map(optionSymbol);
      if (images.every(Boolean)) q.optionArt = images;
      else if (icons.every(Boolean) && new Set(icons).size === icons.length) q.optionSymbols = icons;
    }
  }

  // The two printed words in each lesson are tested without a spoken answer.
  // Listening targets are drawn from the teaching, instructions and stories.
  const focus = [
    ['AB','hello morning goodbye name wave boat','My name is …','wave boat'],
    ['CD','stand sit clap nose knee stop feet','Touch your …','nose feet'],
    ['EF','mum dad sister brother grandma','This is my …','dad grandma'],
    ['GH','bag book pencil key shell','This is my …','key book'],
    ['IJ','red blue yellow green flag','The …, please.','red blue'],
    ['KL','lunchbox bottle bench apple chair box','Where is …?','apple chair'],
    ['MN','teddy bed lamp under beside inside','Where is …?','teddy bed'],
    ['OP','water milk pear bread shop','Can I have …?','milk pear'],
    ['QR','boots coat scarf hat rainy mittens','It is …','boots coat'],
    ['ST','spoon cup plate blanket basket','Put … in …','spoon cup'],
    ['QT','first then give put','First …, then …','bag hat'],
    ['RS','gate tree bridge pond map left right','Go to …','tree bridge'],
    ['UV','wind hook hat dog','Whose … is this?','hook wind'],
    ['WX','boat stream seat board raft','This is my …','seat raft'],
    ['UX','door rain leaf tin goat bell','What made …?','leaf bell'],
    ['VW','crab lid hole stick roll catch','First …, then …','crab hole'],
    ['YZ','cat map mat cap','This is my …','cat map'],
    ['GJ','dog garden sign gate go stop','Go to …','dog shop'],
    ['IL','ticket seat park bay pier child','Can I have …?','ticket park'],
    ['PQ','desk pen shut note','Put … in …','pen box'],
    ['ZD','seller one two','Can I have …?','one two'],
    ['BH','turn straight bridge gate pond lamp','Go to …','left right'],
    ['KN','net towel glove stick wet','First …, then …','net glove'],
    ['FY','puppy bowl water blanket','Can I have …?','puppy bowl']
  ];
  const wordPictures = {
    wave:['👋','A hand moves from side to side.','clap','sit'],
    boat:['⛵','A small sailing vessel.','goat','boot','boat'],
    nose:['👃','The part of a face used to smell.','knee','ear'], feet:['🦶🦶','Two bare body parts used for walking.','hands','eyes'],
    dad:['👨‍👧','A father with his child.','sister','brother'], grandma:['👵','An older woman with grey hair.','dad','brother'],
    key:['🔑','A small metal thing for opening a lock.','pen','book'], book:['📖','Open pages bound together.','box','bag'],
    red:['🟥','A square in the usual colour of ripe strawberries.','blue','yellow'], blue:['🟦','A square in the usual colour of a clear sky.','green','red'],
    apple:['🍎','A round red fruit with a stalk.','pear','egg','apple'], chair:['🪑','A single seat with a back.','bed','box'],
    teddy:['🧸','A soft toy bear.','kitten','puppy'], bed:['🛏️','Furniture for sleeping.','box','bench'],
    milk:['🥛','A glass of white drink.','bread','pear'], pear:['🍐','A green fruit that is narrow at the top.','bread','egg'],
    boots:['🥾🥾','A pair of sturdy high shoes.','mittens','hat'], coat:['🧥','Outdoor clothing with sleeves.','scarf','sock'],
    spoon:['🥄','A piece of cutlery used for soup.','fork','plate'], cup:['☕','A small drinking container with a handle.','fork','plate'],
    bag:['👜','A container with handles for carrying things.','book','box'], hat:['🎩','Something worn on the head.','mat','coat'],
    tree:['🌳','A tall trunk with a green crown.','gate','pond'], bridge:['🌉','A crossing above water.','bench','boat'],
    hook:['🪝','A curved thing used to hang something.','hat','stick'], wind:['🌬️ 🍃','Air is blowing leaves along.','rain','snow'],
    seat:['💺','A place for one person to sit.','bag','box'], raft:['🪵🪢 🌊','Logs tied together to float.','rock','roof'],
    leaf:['🍃','A green blade from a branch.','twig','tin'], bell:['🔔','A metal object that rings.','bowl','ball'],
    crab:['🦀','A sea creature with two claws.','cat','seal'], hole:['🕳️','An opening in the ground.','hill','hat'],
    cat:['🐈','An animal with whiskers that meows.','cap','mat','cat'], map:['🗺️','A drawing that shows places and routes.','mat','cap'],
    dog:['🐕','An animal usually heard barking.','log','cat','dog'], shop:['🏪','A small place where things are sold.','ship','shell'],
    ticket:['🎟️','A paper pass for a ride.','pocket','basket'], park:['🌳 🛝','An outdoor place with trees and a slide.','pier','path'],
    pen:['🖊️','A tool for writing in ink.','pan','pin'], box:['📦','A square cardboard container.','bag','book'],
    one:['●','A single dot.','two','three'], two:['● ●','A pair of dots.','one','three'],
    left:['⬅️','An arrow pointing towards the side where English print starts.','right','up'], right:['➡️','An arrow pointing towards the side where English print ends.','left','down'],
    net:['🥅','A mesh for catching things.','hat','jet'], glove:['🧤','A hand covering with separate fingers.','boot','sock'],
    puppy:['🐶','A young dog.','kitten','rabbit'], bowl:['🥣','A deep round dish.','fork','cup']
  };
  const lettersByLesson = {1:[5,7],2:[6],3:[5,8],4:[5,8],5:[5,8],6:[5],7:[5,8],8:[5],9:[5,9],10:[5,8],13:[5,9],14:[5,8],17:[8,9]};
  const repliesByLesson = {1:[9,10],2:[9],3:[10],4:[10],5:[10],6:[10],7:[10],8:[4,10],19:[10],20:[10],21:[3,5,7,8,9,10],22:[6,7,9],24:[9]};
  const soundsByLesson = {8:[8],12:[6,7],17:[5]};
  for (const c of lessons) {
    const [letters, targets, frame, words] = focus[Number(c.id.slice(-2)) - 1];
    c.englishFocus = {letters, listeningWords:targets.split(' '), spokenFrame:frame,
      cards:words.split(' ').map(word => {
        const [symbol, description, other, another, art] = wordPictures[word];
        return {word, symbol, description, distractors:[other,another], art:art ? 'assets/languages/'+art+'.webp' : ''};
      })};
    const n = Number(c.id.slice(-2));
    c.questions.forEach((q,index) => {
      const i = index + 1;
      if (lettersByLesson[n]?.includes(i)) q.skill = 'Letter matching';
      else if (repliesByLesson[n]?.includes(i)) q.skill = 'Choosing a reply';
      else if (soundsByLesson[n]?.includes(i)) q.skill = 'Sound awareness';
      else if (n === 19 && (i===7 || i===8)) q.skill = 'Listening and print';
      else q.skill = q.listen ? 'Listening' : 'Word reading';
      if (q.skill === 'Letter matching' || q.skill === 'Word reading') {
        q.silentPrompt = true;
        q.silentOptions = true;
      }
      if (q.skill === 'Listening and print' || (n === 8 && i === 8)) q.silentOptions = true;
    });
  }

  // Each pair is taught on this lesson's dock before it appears in the main practice.
  // Positions keep the lesson's story, language goal and final transfer in the same sequence.
  const studioPlan = [
    [1,3,'wave','boat','clap','sit'], [2,7,'nose','feet','hands','ear'],
    [1,4,'dad','grandma','sister','brother'], [1,4,'book','key','bag','box'],
    [2,7,'red','blue','yellow','green'], [3,4,'chair','apple','box','bed'],
    [3,6,'teddy','bed','box','bench'], [2,3,'milk','pear','bread','egg'],
    [2,4,'boots','coat','hat','scarf'], [1,6,'spoon','cup','fork','plate'],
    [2,6,'bag','hat','box','book'], [1,8,'tree','bridge','gate','pond'],
    [3,6,'wind','hook','rain','hat'], [2,3,'seat','raft','boat','roof'],
    [3,5,'bell','leaf','tin','twig'], [2,6,'hole','crab','fish','seal'],
    [1,4,'map','cat','cap','mat'], [4,6,'dog','shop','cat','ship'],
    [2,4,'ticket','park','pier','bay'], [4,5,'pen','box','bag','book'],
    [2,4,'one','two','three','four'], [2,8,'left','right','up','down'],
    [4,9,'glove','net','boot','hat'], [2,3,'puppy','bowl','cup','fork']
  ];
  const artRoot = 'assets/preschool/bay-cards/';
  const sharedProps = new Set('key book cup spoon plate fork bag hat boots coat scarf mittens pencil box bottle basket shell net crab bell tin leaf map mat lamp bed teddy chair bench lunchbox milk pear'.split(' '));
  const standardArt = {apple:'apple', boat:'boat', cat:'cat', dog:'dog', water:'water', sun:'sun', moon:'moon'};
  const ourProps = new Set('blanket blue-bag blue-bottle blue-coat blue-cup blue-lunchbox boot bowl bread bridge cap cup-fork cup-plate dad egg feet flag-blue flag-red gate glove grandma green-bag green-box hole hook nose park pen pond puppy raft red-bag red-cup red-lunchbox shoe shop sock spoon-plate sun-hat ticket towel tree wave wind yellow-boat yellow-coat'.split(' '));
  function artFor(word) {
    if (sharedProps.has(word)) return 'assets/preschool/props/' + word + '.webp';
    if (standardArt[word]) return 'assets/languages/' + standardArt[word] + '.webp';
    if (ourProps.has(word)) return artRoot + word + '.webp';
    return '';
  }
  const getArt = word => artFor(({seat:'chair',raincoat:'blue-coat'})[word] || word);
  const shapeWords = new Set('red blue green yellow one two three four left right up down'.split(' '));
  const corrections = {
    wave:'A hand moves from side to side.', boat:'A little boat floats on the water.', nose:'You smell with your nose.', feet:'These are two feet.',
    dad:'This is a dad with his child.', grandma:'This is Grandma.', book:'The book has pages.', key:'A key opens a lock.',
    red:'This sail is red.', blue:'This sail is blue.', chair:'This is a chair.', apple:'This is an apple.',
    teddy:'The toy bear is a teddy.', bed:'This is a bed.', milk:'The glass holds milk.', pear:'This green fruit is a pear.',
    boots:'These are boots.', coat:'This is a coat.', spoon:'You can eat soup with a spoon.', cup:'This is a cup.',
    bag:'This is a bag.', hat:'This is a hat.', tree:'This is a tree.', bridge:'The bridge crosses the water.',
    wind:'The wind blows the leaves.', hook:'A coat can hang on this hook.', seat:'This seat is for one person.', raft:'The logs make a raft.',
    bell:'This is a bell.', leaf:'This is a leaf.', hole:'There is a hole in the sand.', crab:'The crab has two claws.',
    map:'A map shows places and routes.', cat:'This is a cat.', dog:'This is a dog.', shop:'This is a shop.',
    ticket:'This is a ticket.', park:'The park has a slide.', pen:'You can write with a pen.', box:'This is a box.',
    one:'There is one ticket.', two:'There are two tickets.', left:'The arrow points left.', right:'The arrow points right.',
    glove:'The glove covers one hand.', net:'The net has a long handle.', puppy:'A puppy is a young dog.', bowl:'The puppy ran up carrying an empty bowl.'
  };
  // Reuse the two companions’ verified recordings for the same printed nouns.
  const spokenLabels = {
    "ear":"To your ear",
    "tin":"An empty tin",
    "hole":"Into a hole",
    "bowl":"An empty bowl",
    "apple": "Apple",
    "bag": "BAG",
    "bay": "BAY",
    "bed": "Bed",
    "bench": "A bench",
    "blue": "Blue",
    "boat": "The boat",
    "book": "A book",
    "boot": "A boot",
    "boots": "Boots",
    "box": "The box",
    "bread": "Bread",
    "bridge": "A bridge",
    "chair": "The chair",
    "clap": "Clap",
    "coat": "A coat",
    "crab": "A crab",
    "cup": "Cup",
    "dad": "Dad",
    "dog": "A dog",
    "egg": "An egg",
    "feet": "Your feet",
    "fish": "A fish",
    "fork": "A fork",
    "gate": "The gate",
    "grandma": "Grandma",
    "green": "Green",
    "hands": "Your hands",
    "hat": "A hat",
    "key": "A key",
    "leaf": "A leaf",
    "left": "Left",
    "milk": "Milk",
    "net": "A net",
    "nose": "Your nose",
    "one": "One",
    "park": "PARK",
    "pear": "PEAR",
    "pier": "PIER",
    "plate": "A plate",
    "pond": "A pond",
    "raft": "A raft",
    "rain": "The rain",
    "red": "Red",
    "right": "Right",
    "roof": "A roof",
    "scarf": "A scarf",
    "seal": "A seal",
    "ship": "SHIP",
    "shop": "SHOP",
    "sister": "A sister",
    "sit": "Sit",
    "spoon": "A spoon",
    "teddy": "Teddy",
    "three": "Three",
    "ticket": "A ticket",
    "tree": "A tree",
    "twig": "The twig",
    "two": "Two",
    "wave": "Wave",
    "wind": "The wind",
    "yellow": "Yellow"
  };
  const picturePrompt = 'Look at the picture. Which word belongs with it?';
  const pairPrompt = 'Match the pictures to their words.';
  const spellPrompt = 'Look at the picture. Build its word with the letters.';
  const pairLessons = new Set([1,2,3,5,9,12,15,19,21,22,23,24]);
  const tokens = words => [...new Set(words)].map(word => ({id:word,label:word}));
  function practiceWords(c, n, plan) {
    const [first,second,word,other,decoyA,decoyB] = plan;
    const item = (id, target, skill, prompt, alternatives) => {
      const opts = [target, ...alternatives];
      const offset = (n + id) % opts.length;
      const printed = opts.slice(offset).concat(opts.slice(0,offset));
      const options = printed.map(label=>spokenLabels[label] || label);
      return {prompt, options, answer:printed.indexOf(target), explain:corrections[target],
        silentOptions:true, skill, bay:{printed,kind:skill==='Picture words'?'picture':'',word:target,art:getArt(target)}};
    };
    const picture = item(first,word,'Picture words',picturePrompt,[decoyA,decoyB]);
    c.questions[first-1] = picture;
    const paired = pairLessons.has(n);
    const next = item(second,other,paired?'Picture pairs':'Word building',paired?pairPrompt:spellPrompt,[word,decoyA]);
    next.bay.kind = paired?'pairs':'spelling';
    if (paired) {
      next.bay.faces = [other,word].map(label=>({label,art:getArt(label)}));
      next.interaction = {kind:'steps',steps:[other,word].map((answer,i)=>({
        prompt:'Read the matching word.', choices:tokens(i?[word,decoyB,other]:[decoyA,other,word]),answer
      }))};
    } else {
      const bank = [...new Set([...other, ...(other.length < 4 ? 'sat' : 'de')])].sort();
      next.interaction = {kind:'steps', steps:[...other].map(answer=>({prompt:'Pick a letter.', choices:tokens(bank), answer}))};
    }
    c.questions[second-1] = next;
  }
  function orderWords(q) {
    const sentence = q.options[q.answer];
    const printed = sentence.split(/\s+/);
    if(printed.length<2 || printed.length>8)return;
    const toId = label=>label.toLowerCase().replace(/[.!?,]/g,'').replace(/'/g,'-');
    const options = q.options.flatMap(s=>s.split(/\s+/));
    if(options.some(w=>!/^[-a-zA-Z'!?.,]+$/.test(w))) return;
    const words = printed.map(toId);
    // The printed capitals and punctuation mark sentence boundaries. Keep proper names and I intact.
    const optionsById = new Map(options.map(label=>[toId(label),label]));
    for(const label of printed) optionsById.set(toId(label),label);
    const choices = [...optionsById].map(([id,label])=>({id,label})).sort((a,b)=>a.id.localeCompare(b.id));
    const distractors=choices.filter(c=>!words.includes(c.id));
    q.bay = {kind:'reply', sequence:printed};
    q.interaction = {kind:'steps',steps:words.map((id,i)=>({prompt:'Build your reply.',
      choices:choices.filter(c=>words.includes(c.id) || c===distractors[i % Math.max(1,distractors.length)]),answer:id}))};
    q.skill = 'Building a reply';
  }
  const replies = {1:9,3:10,4:10,5:10,6:10,7:10,8:10,20:10,21:10,22:9,24:9};
  const cleanNoun = raw => raw.toLowerCase().replace(/^(?:(?:a|an|the|your|some|to|by) )+/g,'').replace(/[.!?]$/,'');
  const equivalents = {
    'blue sock':'sock','red sock':'red-sock','red cap':'red-cap','red boat':'red-boat',
    'red bag':'red-bag','dry towel':'towel','his sister':'sister',
    'red flag':'flag-red','blue flag':'flag-blue','red lunchbox':'red-lunchbox','blue lunchbox':'blue-lunchbox',
    'red cup':'red-cup','blue cup':'blue-cup','blue bottle':'blue-bottle','green bag':'green-bag','green box':'green-box',
    'yellow boat':'yellow-boat', 'blue coat':'blue-coat','yellow coat':'yellow-coat',
    'cup and plate':'cup-plate','cup and fork':'cup-fork','spoon and plate':'spoon-plate',
    'sun hat':'sun-hat','empty bowl':'bowl','full basket':'basket','blue bag':'blue-bag','point down':'point-down'
  };
  function prop(label) {
    const noun = cleanNoun(label), key = equivalents[noun] || noun;
    return {label,key,art:getArt(key)};
  }
  function applyStudio(c,n) {
    // Printed words introduced during teaching use the same artwork as their practice.
    for(const card of c.englishFocus.cards) {
      const art = getArt(card.word);
      if(art) card.art = art;
    }
    practiceWords(c,n,studioPlan[n-1]);
    if (replies[n]) orderWords(c.questions[replies[n]-1]);
    for(const q of c.questions) {
      if (q.bay) continue;
      if(q.interaction) {
        if(q.interaction.kind==='steps') {
          for(const step of q.interaction.steps) for(const card of step.choices) {
            card.art ||= prop(card.label).art;
            card.symbol='';
          }
        }
        continue;
      }
      delete q.optionSymbols;
      const targets=q.options.map(prop);
      const others=targets.filter(t=>t.key!=='both' && !t.key.startsWith('both '));
      if(others.length===2 && others.every(t=>t.art)) {
        const both=targets.find(t=>t.key==='both' || t.key.startsWith('both '));
        if(both) both.parts=others.map(t=>t.art);
      }
      if(targets.every(t=>t.art || t.parts || shapeWords.has(t.key)) && q.skill!=='Letter matching') {
        q.bay={kind:q.silentOptions?'labelled-props':'listen-pictures', targets};
        if(targets.every(t=>t.art) && new Set(targets.map(t=>t.art)).size===targets.length) q.optionArt=targets.map(t=>t.art);
        else delete q.optionArt;
      } else if(q.skill==='Letter matching') {
        const target=q.options[q.answer];
        const paired = target.includes(' and ');
        const face = paired ? '' : (target.toUpperCase()===target ? target.toLowerCase() : target.toUpperCase());
        q.bay={kind:'flags',face};
      } else if(n===19 || (n===21 && q.options.some(t=>/^(?:BAY|PIER|PARK)[ ,\d]/.test(t)))) {
        q.bay={kind:'tickets'};
      } else if(n===18 && q.options.every(t=>t===t.toUpperCase())) {
        q.bay={kind:'signs'};
      } else if(q.skill==='Choosing a reply') {
        q.bay={kind:'dialogue'};
      }
    }
  }
  for(const c of lessons) c.previousQuestions = c.questions.map(q=>JSON.parse(JSON.stringify(q)));
  for(const c of lessons) applyStudio(c,Number(c.id.slice(-2)));

  // Anchors are percentages of the working surface. Children touch places on one
  // physical set, instead of deciding between three sentences about a position.
  const sets = {
    '6-2': {props:[['bench',39,57,41],['tree',79,39,28]],points:{'Below the bench':[39,82],'On the seat':[40,55],'In the tree':[79,33]}},
    '6-8': {props:[['chair',31,54,32],['gate',77,48,31]],points:{'On the chair':[30,51],'Under the chair':[29,84],'In the door':[77,54]}},
    '7-1': {props:[['box',47,51,38]],points:{'Inside the box':[47,45],'Under the box':[47,83],'Beside the box':[78,60]}},
    '7-2': {props:[['bed',32,53,45],['box',78,59,25]],points:{'Under the bed':[32,80],'On top of the bed':[30,48],'In a box':[78,53]}},
    '7-4': {props:[['lamp',46,57,34]],points:{'Above the lamp':[46,19],'Beside the lamp':[78,60],'Inside the lamp':[46,56]}},
    '7-7': {props:[['box',23,55,28],['bed',70,53,36]],points:{'Inside the box':[23,50],'On the bed':[69,48],'Beside the bed':[49,78]}},
    '20-2': {props:[['bag',47,56,40]],points:{'Inside the bag':[47,61],'On the bag':[47,33],'By the bag':[77,68]}}
  };
  const mapLessons = new Set([12,22]);
  for(const c of lessons) {
    const number=Number(c.id.slice(-2));
    c.questions.forEach((q,i)=>{
      const set=sets[number+'-'+(i+1)];
      if(set && !q.interaction && q.options.every(o=>set.points[o])) {
        q.bay={kind:'set',props:set.props.map(([word,x,y,width])=>({art:getArt(word),x,y,width})),points:q.options.map(o=>set.points[o])};
      } else if (mapLessons.has(number) && !q.interaction && q.bay?.kind==='listen-pictures' &&
        q.bay.targets.every(t=>['gate','tree','shop','pond','bridge','boat'].includes(t.key))) {
        q.bay.kind='map';
      }
    });
  }

  // A story detective must connect an observed clue to its meaning.
  // Both parts are graded together. All candidate clues are visible before checking.
  const evidence = [
    [15,7,'What did Piper move?', ['tin','bag','hat'],'tin'],
    [23,6,'Which tool did Finn fetch?', ['net','towel','ticket'],'towel'],
    [24,4,'What did the puppy carry?', ['bowl','basket','cup'],'bowl']
  ];
  for(const [lesson,position,prompt,things,thing] of evidence) {
    const course=lessons.find(c=>Number(c.id.slice(-2))===lesson), q=course.questions[position-1];
    q.bay={kind:'evidence'};
    q.skill='Connecting story clues';
    q.interaction={kind:'steps',steps:[
      {prompt,choices:things.map(id=>({id,label:id,art:getArt(id)})),answer:thing},
      {prompt:'What does this clue tell you?',choices:q.options.map((label,i)=>({id:'reason-'+i,label})),answer:'reason-'+q.answer}
    ]};
  }

  const palCards=[piper,finn];
  const objects = (...keys)=>keys.map(id=>({id,label:id,art:getArt(id)}));
  const tray=(prompt, choices, answer)=>({prompt,choices,answer});
  function tasks(lesson,position,kind,steps) {
    const question=lessons.find(c=>Number(c.id.slice(-2))===lesson).questions[position-1];
    question.bay={kind};
    question.interaction={kind:'steps',steps};
    question.skill=kind==='write-ticket'?'Reading tickets':kind==='turns'?'Who did what':'Following instructions';
  }
  tasks(1,6,'turns',[tray('Who says hello first?',palCards,'piper'),tray('Who answers?',palCards,'finn')]);
  tasks(4,6,'turns',[tray('Who has the book?',palCards,'finn'),tray('Who has the pencil?',palCards,'piper')]);
  tasks(7,9,'handling',[tray('What moved?',objects('box','teddy','chair'),'box'),tray('What stayed still?',objects('box','chair','teddy'),'teddy')]);
  tasks(9,7,'handling',[tray('Put on the first thing.',objects('coat','boots','scarf'),'boots'),tray('Put on the next thing.',objects('hat','coat','boots'),'coat')]);
  tasks(11,7,'handling',[tray('What comes off?',objects('hat','coat','scarf'),'hat'),tray('What goes on?',objects('scarf','hat','coat'),'scarf')]);
  tasks(14,9,'handling',[tray('What could seat just one?',objects('raft','boat','bridge'),'boat'),tray('What did they build to cross together?',objects('boat','bridge','raft'),'raft')]);
  const ticketStops=['PARK','BAY','PIER'].map(label=>({id:label.toLowerCase(),label}));
  const ticketSeats=['1','2','3','4'].map(label=>({id:'seat-'+label,label}));
  for(const [i,seat] of [[5,3],[8,4]]) {
    tasks(19,i,'write-ticket',[tray('Choose the destination.',ticketStops,'park'),tray('Stamp the seat number.',ticketSeats,'seat-'+seat)]);
  }
  tasks(20,9,'handling',[tray('What goes on the desk?',objects('pen','hat','map'),'pen'),tray('What do you shut?',objects('bag','box','book'),'box')]);
  tasks(23,8,'handling',[tray('What did they dry?',objects('hat','net','coat'),'hat'),tray('What did they dry it with?',objects('glove','towel','scarf'),'towel')]);
  tasks(24,7,'turns',[tray('Who poured the water?',palCards,'piper'),tray('Who moved the sandwiches?',palCards,'finn')]);

  // Publish together in teaching order; the catalogue may load each subject independently.
  // Each table lays out the setting without enacting the event the learner must infer.
  const harbourMaterials=[
    ['boat','wave'],['shoe','chair'],['boat','dad','sister'],['bag','pencil','rope'],
    ['red-cup','blue-cup'],['bench','blue-lunchbox','red-lunchbox'],['teddy','bed','chair'],['bread','cup','milk'],
    ['blue-coat','sun-hat','boots'],['basket','blanket','plate'],['book','chair','bag'],['tree','gate','shop'],
    ['hat','hook','dog'],['raft','box','boat'],['tin','bell','gate'],['crab','hole','shell'],
    ['cat','mat','map'],['gate','shop'],['ticket','map'],['cup','box','map'],
    ['ticket','park','shop'],['map','gate','tree'],['towel','net','hat'],['bowl','bench','blanket']
  ];
  const movementArt='assets/preschool/bay-actions/';
  const drawn='sit stand clap goodbye knee ears point-nose point-shoes jump walk freeze mum sam sister grandpa mouth morning bedtime night-boat rope sunny rainy snowy bag-pencil sandwich bucket gull sailor stream road field roof seal fish door fence twig latch shelf red-boot red-box ocean-wave blue-gate green-gate red-gate red-shop blue-scarf green-coat red-hat yellow-hat harbour-water'.split(' ');
  const names={piper:'paopao',finn:'fanfan'};
  function learningArt(key){
    if(key==='bay-scene')return 'assets/languages/bay-scene.webp';
    if(names[key])return 'assets/languages/companions/'+names[key]+'-wave.webp';
    if(drawn.includes(key))return movementArt+key+'.webp';
    return getArt(key);
  }
  // These aliases describe the WHOLE answer, rather than guessing from one word in a sentence.
  const pictureNames={
    'saying hello':'wave','saying goodbye':'goodbye','going to sleep':'bedtime',
    'at the start of the day':'morning','at bedtime':'bedtime','when leaving at night':'night-boat',
    'wave as a friend leaves':'goodbye','cover your ears':'ears','point to your shoes':'point-shoes',
    'to your ear':'ears','to your nose':'point-nose','to your knee':'knee',
    'walk faster':'walk','jump twice':'jump','your knee':'knee','your nose':'nose','your mouth':'mouth',
    'his sister':'sister', "the dog’s":'dog', "the dog's":'dog', "sam's":'sam', "finn's":'finn', "piper's":'piper',
    'more boots':'boots','a sun hat':'sun-hat','an empty cup':'cup',
    'go to sleep':'bedtime','sit down.':'sit',
    'a blue scarf':'blue-scarf','a green coat':'green-coat','a red hat':'red-hat',
    'the red shop':'red-shop','the red gate':'red-gate','the blue gate':'blue-gate','the green gate':'green-gate',
    'the park':'park','the shop':'shop','at the shop':'shop','at the tree':'tree','at the pond':'pond',
    'the rope':'rope','a dry towel':'towel','a red boot':'red-boot','at the door':'door','at the gate':'gate',
    'the window latch':'latch','the rain':'rainy','the bay':'bay-scene','a sailor':'sailor','the dog':'dog','the wind':'wind'
  };
  function conceptPicture(option){
    const printed=option.toLowerCase();
    const key=pictureNames[printed] || cleanNoun(printed);
    const art=learningArt(key);
    return art ? {key,art,label:option} : null;
  }
  const positionQuestions={
    '4-2':['shell',{'On your head':['sam','above'],'Beside the bag':['bag','beside'],'Inside the bag':['bag','in']}],
    '10-4':['fork',{'Under the blanket':['blanket','under'],'On the shelf':['shelf','on'],'In the basket':['basket','in']}],
    '10-7':['apple',{'Under a plate':['plate','under'],'In the bag':['bag','in'],'On the blanket':['blanket','on']}],
    '11-4':['bag',{'On the rug':['mat','on'],'Under the chair':['chair','under'],'On the chair':['chair','on']}],
    '13-2':['yellow-hat',{'On the dog':['dog','on'],'In a box':['box','in'],'On a hook':['hook','on']}],
    '17-10':['cat',{'On the map':['map','on'],'In the cap':['cap','in'],'On the mat':['mat','on']}],
    '20-6':['cup',{'Put the box in the cup.':['cup','in','box'],'Put the cup in the box.':['box','in'],'Put the cup on the box.':['box','on']}],
    '23-7':['red-hat',{'On a fence':['fence','on'],'Inside the boat':['boat','in'],'In the water':['harbour-water','in']}],
    '24-5':['sandwich',{'Into the bowl':['bowl','in'],'Onto the bench':['bench','on'],'Under the blanket':['blanket','under']}],
    '24-8':['cup',{'By the bowl':['bowl','beside'],'In the bag':['bag','in'],'On the mat':['mat','on']}]
  };
  function sceneAnswers(course,index,q){
    if(q.bay.kind!=='story-choices')return;
    const position=positionQuestions[Number(course.id.slice(-2))+'-'+(index+1)];
    if(position){
      q.bay={kind:'positions',targets:q.options.map(label=>{
        const [base,where,object]=position[1][label];
        return {label,base:learningArt(base),object:learningArt(object||position[0]),where};
      })};
      return;
    }
    const signs={Left:'←',Right:'→','Turn around':'↶','No, go straight.':'↑','Yes, turn left.':'←','Yes, turn right.':'→'};
    if(q.options.every(t=>signs[t])){q.bay={kind:'turn-arrows',signs:q.options.map(t=>signs[t])};return;}
    if(q.options.every(t=>['None','One','Two'].includes(t))){
      q.bay={kind:'servings',counts:q.options.map(t=>({None:0,One:1,Two:2})[t]),dish:learningArt('plate'),food:learningArt('apple')};return;
    }
    if(q.options.every(t=>t.length===1)){q.bay={kind:'flags',face:''};return;}
    const both=q.options.findIndex(label=>label==='Both'||label==='Both gates');
    if(both>=0){
      const single=q.options.map(conceptPicture);
      const faces=single.filter(Boolean);
      if(faces.length===2){
        single[both]={label:q.options[both],parts:faces.map(f=>f.art)};
        q.bay={kind:'labelled-props',targets:single};
      }
    }
  }
  function mountHarbourScenes(course){
    const n=Number(course.id.slice(-2));
    const props=harbourMaterials[n-1].map(learningArt);
    for(const [index,q] of course.questions.entries()){
      if(!q.bay){
        const faces=q.options.map(conceptPicture);
        q.bay=!q.interaction && faces.every(Boolean) && new Set(faces.map(f=>f.art)).size===faces.length
          ? {kind:'listening-cards',targets:faces}
          : {kind:q.interaction?'story-work':'story-choices'};
      }
      sceneAnswers(course,index,q);
      if(n<=4 && ['picture','spelling','pairs','reply'].includes(q.bay.kind)){
        q.bay.supported=true;
        q.bay.example=q.bay.kind==='reply'
          ? {context:'Someone helped you.',model:'Thank you.',line:'Thank you.'}
          : {art:'assets/languages/cat.webp',model:q.bay.kind==='spelling'?'c · a · t':'cat',line:'Cat'};
      }
      q.bay.scene={backdrop:'assets/languages/bay-scene.webp', props};
    }
  }
  lessons.forEach(mountHarbourScenes);
  const towelLabel=lessons.find(c=>c.id==='pre-en-10').questions[7];
  towelLabel.bay.scene.props=[learningArt('towel'),learningArt('bag')];
  const colourPair=lessons.find(c=>c.id==='pre-en-05').questions[3];
  const sock=movementArt+'red-sock.webp', cap=movementArt+'green-cap.webp';
  for(const card of colourPair.bay.targets){
    if(card.key==='sock')card.art=sock;
    if(card.key==='cap')card.art=cap;
    if(card.key==='both')card.parts=[cap,sock];
  }
  const redThings=lessons.find(c=>c.id==='pre-en-06').questions[5];
  const redBox=learningArt('red-box'),redBag=learningArt('red-bag');
  for(const card of redThings.bay.targets){
    if(card.key==='box')card.art=redBox;
    if(card.key==='bag')card.art=redBag;
    if(card.key==='both')card.parts=[redBox,redBag];
  }
  const door=lessons.find(c=>c.id==='pre-en-06').questions[7].bay.props.find(prop=>prop.art.endsWith('gate.webp'));
  if(door)door.art=learningArt('door');
  const wave=lessons.find(c=>c.id==='pre-en-13').questions[3].bay.targets.find(card=>card.key==='wave');
  wave.art=learningArt('ocean-wave');
  // A glass of drinking water and an empty glass must be distinguishable by sight.
  const drinks=lessons.find(c=>c.id==='pre-en-08').questions[6];
  for(const card of drinks.bay.targets){
    if(card.label==='Water')card.art=movementArt+'water-glass.webp';
    if(card.label==='An empty cup')card.art=movementArt+'empty-glass.webp';
  }

  // Keep the stimulus on one side of a reading task. A labelled picture next to
  // every printed answer lets a child complete it by comparing the pictures alone.
  function at(lesson, number) {
    return lessons.find(c => Number(c.id.slice(-2)) === lesson).questions[number-1];
  }
  function printTask(lesson, number, kind, details={}) {
    const q=at(lesson,number);
    q.bay={...q.bay,kind,...details};
    delete q.optionArt;
    return q;
  }
  printTask(17,2,'word-to-pictures',{face:'map'}).displayPrompt='Read the word on the sign. Which picture matches?';
  printTask(17,3,'printed-options');
  printTask(17,6,'printed-options');
  printTask(17,7,'read-label',{art:getArt('cap'),word:'cap'}).displayPrompt='Read the labels. Which one belongs on this picture?';
  printTask(19,1,'read-label',{art:'assets/languages/bay-scene.webp',word:'bay'}).displayPrompt='Look at the harbour. Which ticket is for this place?';
  printTask(20,1,'word-to-pictures');
  const note=at(20,6);
  printTask(20,6,'read-position',{sample:note.bay.targets[note.answer]}).displayPrompt='Read the notes. Which one describes the picture?';
  note.bay.sample.art='assets/preschool/bay-positions/cup-in-box-813169978c3879c5.webp';
  at(13,2).bay.targets.find(target=>target.where==='in').art='assets/preschool/bay-positions/hat-in-box-db1a9df8a0d801bf.webp';
  // Listening for the initial sound requires hearing "pear", not seeing its first letter.
  for(const edition of ['questions','previousQuestions']) {
    const sounds=lessons.find(c=>c.id==='pre-en-08')[edition][7];
    sounds.displayPrompt='Listen. Which little letter starts the word?';
  }

  // Children still hear directions on print tasks. The tested letter, word or full
  // written note stays on the page; an existing recording supplies the oral instruction.
  const independentDirections = {
    '17.2':'Match the pictures to their words.', '17.3':'Which word ends with p?',
    '17.6':'A cat can sit on this. Read the word ending in t.', '17.7':'Look at the picture. Which word belongs with it?',
    '17.10':'Which place matches?', '18.2':'Which sign tells you to leave?',
    '18.3':'Which sign asks you to wait?', '18.5':'Which sign tells you to leave?',
    '18.9':'A friend is about to run onto a slippery dock. Which sign could help?',
    '19.1':'Which ticket can you hand over?', '19.3':'Which ticket can you hand over?',
    '19.5':'Which ticket can you hand over?', '19.6':'Which two tickets share a destination?',
    '20.1':'Match the pictures to their words.', '20.2':'Which place matches?',
    '20.6':'What does it mean here?', '21.6':'Which ticket can you hand over?',
    '24.8':'Which place matches?'
  };
  for(const course of lessons){
    const number=Number(course.id.slice(-2));
    for(const edition of [course.questions,course.previousQuestions]){
      edition.forEach((q,index)=>{
        if(!q.silentPrompt)return;
        q.spokenPrompt=q.skill==='Letter matching' ? 'Which pair belongs together?'
          : independentDirections[number+'.'+(index+1)] || 'What does it mean here?';
      });
    }
  }

  (root.PreschoolCourses ||= []).push(...lessons.sort((a, b) => a.id.localeCompare(b.id)));
})(globalThis);
