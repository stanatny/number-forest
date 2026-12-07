/* Extra classroom questions for the first two primary grades.
   A number in the source column replays an earlier recording from the same lesson.
   The keyed answer is written first here; the child sees the alternatives in a stable mixed order. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnglishExercisesJunior = factory();
})(globalThis, function () {
  'use strict';
  const courses = {};
  function lesson(id, rows) {
    let seed = Array.from(id).reduce((hash, letter) => Math.imul(hash, 31) + letter.charCodeAt(0) >>> 0, 7);
    const positions = {};
    for (const size of [2, 3]) {
      const matching = rows.filter(row => (row[6] ? 3 : 2) === size);
      const slots = matching.map((_, i) => (i + seed % size) % size);
      for (let i = slots.length - 1; i > 0; i--) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const j = Math.floor((seed / 4294967296) * (i + 1));
        [slots[i], slots[j]] = [slots[j], slots[i]];
      }
      positions[size] = slots;
    }
    courses[id] = rows.map(([title, source, instruction, right, other, feedback, third]) => {
      const options = third ? [right, other, third] : [right, other];
      const answer = positions[options.length].pop();
      const ordered = options.slice(options.length - answer).concat(options.slice(0, options.length - answer));
      const step = {title, instruction, options: ordered, answer, feedback};
      if (typeof source === 'number') step.listenFrom = source;
      else if (typeof source === 'object') step.audio = source.audio;
      else { step.materialLabel = 'Read'; step.material = source; }
      return step;
    });
  }

  lesson('en-cup-or-bag', [
    ['Already packed', 1, 'Which thing is already there?', 'Pip has a bag.', 'Pip has a cup.', 'Pip says the bag is here.'],
    ['A drink for Dot', {audio:'A cup of milk, please.'}, 'What will you hand over?', 'A cup.', 'A hat.', 'Dot asks for a cup to drink from.'],
    ['Ready to go', 'My hat is on. My bag is by the door. Get my bag.', 'What will you pick up?', 'The bag.', 'The hat.', 'The hat is already on.'],
    ['Little and big', {audio:'Two cups! The little one, please.'}, 'Which one does the speaker want?', 'The little cup.', 'The big cup.', 'Both are cups. Listen for little.'],
    ['A tag for a drink', 'My red cup', 'What gets this tag?', 'A cup.', 'A bag.', 'The last word names the thing.'],
    ['A present for Sam', {audio:'Sam has a cup. Give him the red bag.'}, 'What should Sam get?', 'The red bag.', 'Another cup.', 'He has his cup already.'],
    ['Ask for a bag', 'I have two books. I want to carry them.', 'What could you ask for?', 'A bag, please.', 'A drink, please.', 'You can put the books in a bag.'],
    ['Two jobs', 'Put the cup in the bag.', 'What goes inside?', 'The cup.', 'The bag.', 'The bag holds the cup.']
  ]);
  lesson('en-tap-the-label', [
    ['Put it down', 1, 'Where should it go?', 'On the mat.', 'In the bag.', 'The bag goes on the mat.'],
    ['Slide the sounds', 'm · a · p', 'Which word can you make?', 'map', 'mat', 'The last sound is p.'],
    ['Change the start', 'mat → change m to s', 'Which word do you get?', 'sat', 'sam', 'Keep a and t. Read s-a-t.'],
    ['Finish the word', 'ma_  •  a mat for your feet', 'Which letter is missing?', 't', 'p', 'Mat ends with t.'],
    ['A matching pair', 'cat   hat', 'Which word ends like these?', 'mat', 'map', 'Cat, hat and mat all end in at.'],
    ['The first sound', {audio:'The first word is mat. The next word is map.'}, 'What do both words start with?', 'm', 't', 'Both begin with the same humming sound.'],
    ['Pick the label', 'A cat sits on a mat.', 'Which word names the animal?', 'cat', 'mat', 'C-a-t names the animal. M-a-t names its mat.'],
    ['A new door sign', 'Pat has a mat. Put the name on the door.', 'Which word is the name?', 'Pat', 'mat', 'P-a-t is the name of the child.'],
    ['One letter changed', 'mat   →   map', 'Which part changed?', 'The last sound.', 'The first sound.', 'Both begin with ma. The ending changes.']
  ]);
  lesson('en-garden-shed', [
    ['Inside the pot', 2, 'What is in the pot?', 'The peg.', 'The bag.', 'The gardener says the peg is in the pot.'],
    ['Read the tin', 'PINS', 'What goes in this tin?', 'A pin.', 'A pot.', 'Pin starts with p and ends with n.'],
    ['Hang the picture', 'Get a peg. Clip up the picture.', 'What will you fetch?', 'A peg.', 'A pen.', 'A peg clips the picture in place.'],
    ['Name the pot', 'p · o · t', 'Which word can you make?', 'pot', 'top', 'Read the sounds in the given order.'],
    ['Follow Meg', 'Meg: Put the pot in my bag.', 'Where does the pot go?', 'In the bag.', 'On the peg.', 'Look for the words in my bag.'],
    ['A word for planting', 'Fill it with soil. Put a seed in it.', 'Which label fits?', 'pot', 'peg', 'A pot can hold soil and a seed.'],
    ['After the rain', 'The little fork is dry. The big fork is wet. Bring the dry fork.', 'Which fork should you get?', 'The little one.', 'The big one.', 'Only the little fork is dry.']
  ]);
  lesson('en-hands-before-lunch', [
    ['After the wash', 0, 'What happens next?', 'Get the cup.', 'Wash again.', 'After washing, you get your cup.'],
    ['A place for your bag', 'First hang up your bag. Then sit down.', 'What do you do before sitting?', 'Hang up the bag.', 'Open the bag.', 'Hanging the bag comes first.'],
    ['Ready for soup', 'Pick up your bowl. Then get a spoon.', 'What do you pick up last?', 'A spoon.', 'A bowl.', 'Then tells you to get the spoon second.'],
    ['Tap and towel', 'Wash. Dry.', 'Which thing do you use last?', 'A towel.', 'The tap.', 'Use the towel to dry your hands.'],
    ['Follow the two jobs', {audio:'First close the box. Then pass it to me.'}, 'What happens before you pass the box?', 'Close it.', 'Open it.', 'Close it first so the things stay inside.'],
    ['Fill, then carry', 'Fill the jug. Carry it to the table.', 'Which jug is ready to carry?', 'A full jug.', 'An empty jug.', 'The first job is to fill it.'],
    ['What went wrong?', 'The card says: Put on a bib. Then eat. Max starts eating first.', 'What did Max miss?', 'Putting on his bib.', 'Sitting at lunch.', 'The bib goes on before the food.'],
    ['A two-step message', 'You want Jo to get a plate before she gets bread.', 'Which message fits?', 'Get a plate. Then get bread.', 'Get bread. Then get a plate.', 'The plate is ready to hold the bread.']
  ]);
  lesson('en-find-a-name-card', [
    ['On the table already', 1, 'What does the child have?', 'The plate is here.', 'The cup is here.', 'The speaker says they have their plate.'],
    ['One letter matters', 'Pip: desk 1.   Pat: desk 2.', 'Where should Pat sit?', 'Desk 2.', 'Desk 1.', 'The name with a in the middle is Pat.'],
    ['Red and yellow', 'Meg has a red card. Mel has a yellow card.', 'Who has the yellow card?', 'Mel.', 'Meg.', 'Mel ends in l. Look at the last letter.'],
    ['One empty space', 'On the tray: a cup and a spoon. I still need my bowl.', 'Which question helps?', 'Where is my bowl?', 'Where is my cup?', 'The cup is there. The bowl is missing.'],
    ['Name by the window', 'Sun seat: Kim. Window seat: Kit.', 'Which name goes by the window?', 'Kit.', 'Kim.', 'Read Kit all the way to the t.'],
    ['Find the owner', {audio:'This blue book is for Kim. Kit has the red book.'}, 'Who gets the blue book?', 'Kim.', 'Kit.', 'Listen for the last sound in Kim.'],
    ['Answer the question', 'Ted: Where is my pencil? Jo: It is by your name card.', 'Where should Ted look?', 'By his card.', 'By the door.', 'Jo tells Ted where to look.'],
    ['Choose one useful word', 'I have my book. My seat is here. I cannot see my bag. Where is my ___?', 'Which word fits the gap?', 'bag', 'seat', 'Only the bag is missing.']
  ]);
  lesson('en-lunch-bell', [
    ['The signal', 0, 'When can the children start eating?', 'When the bell rings.', 'When the cards arrive.', 'The speaker saves eating for the bell.'],
    ['Next to your name', 'First put the mat down. Put the plate on it. Last, set out a cup.', 'What goes on the mat next?', 'The plate.', 'The cup.', 'The plate goes down before the cup.'],
    ['Ask about the order', 'I know we sit down. I want to know the next job.', 'Which question helps?', 'What do we do next?', 'Where is the table?', 'Next asks about the order of jobs.'],
    ['Lunch is over', 'After lunch: stack the plates, then wipe the table.', 'What must be done before wiping?', 'Stack the plates.', 'Get more food.', 'The plates must be out of the way.'],
    ['Before the queue', 'Go to the tap before you join the lunch line.', 'Where do you go first?', 'To the tap.', 'To the line.', 'Before puts the tap first.'],
    ['The missing step', 'Get bread. ___ . Eat the sandwich.', 'Which step fits the middle?', 'Put cheese inside.', 'Wash the empty plate.', 'Make the sandwich before eating it.'],
    ['Tell a new child', 'Our class hangs coats before washing hands.', 'Which note gives the same order?', 'Hang your coat. Then wash.', 'Wash. Then hang your coat.', 'Hanging the coat comes first in this class.']
  ]);
  lesson('en-draw-one-game', [
    ['Name the game', 1, 'Which game does the speaker suggest?', 'Catch.', 'Hop.', 'The invitation says come and play catch.'],
    ['One pair of hands', 'Make a tower with your own blocks.', 'How many people must play?', 'One is enough.', 'You need a partner.', 'You can build it yourself.'],
    ['Pass it back', 'Roll the ball to a friend. Your friend rolls it back.', 'Who else do you need?', 'A partner.', 'Nobody.', 'A second person sends the ball back.'],
    ['Tap an invitation', 'You want Pia to play tag with you.', 'What could you say?', 'Come and play tag with me.', 'I am going home now.', 'The first message invites Pia to join.'],
    ['Use the place clue', 'Meet me beside the slide for a game.', 'Where should you wait?', 'By the slide.', 'By the swing.', 'Beside the slide means next to it.'],
    ['Before a friend arrives', 'Hop over a line. Clap with a partner. You are on your own.', 'Which game can you start?', 'Hop over a line.', 'Clap with a partner.', 'The hopping game needs only you.'],
    ['Join the pair', 'You throw. I catch. Then we swap.', 'What do you do after you swap?', 'Catch.', 'Throw again.', 'You take the other job.'],
    ['A useful answer', 'Can you play ball with me in the yard?', 'Which reply answers the invitation?', 'Yes, meet you in the yard!', 'My bag is green.', 'The reply says yes and confirms where to meet.']
  ]);
  lesson('en-dry-place-to-play', [
    ['What changed?', 0, 'Why did the meeting place change?', 'The yard is wet.', 'The hall is shut.', 'The speaker gives the wet yard as the reason.'],
    ['Keep the game', 'The park is muddy. Bring your skipping rope to my porch instead.', 'What should you still bring?', 'The rope.', 'A ball.', 'The place changes, but you still need the rope.'],
    ['Cross out the old place', 'Old note: by the pond. New note: in the shed.', 'Which place should you cross out?', 'The pond.', 'The shed.', 'The pond was on the first note.'],
    ['Tell Kai', 'Kai is waiting under the tree. The group has moved to the gym.', 'What should you tell Kai?', 'Come to the gym.', 'Stay under the tree.', 'The gym is the new meeting place.'],
    ['Weather plan', 'Sun: play outside. Rain: play under the roof. It is raining.', 'Where should they play?', 'Under the roof.', 'Outside in the rain.', 'Follow the rain plan today.'],
    ['One detail stays', 'We will still meet at ten. Meet at my door, not the gate.', 'What stays the same?', 'The time.', 'The place.', 'Still tells us that ten has not changed.'],
    ['A complete update', 'The sand is too wet. Play in Room 4 after lunch.', 'Which note will help a late friend?', 'Come to Room 4 after lunch.', 'Come to the sand after lunch.', 'The new note must name Room 4.']
  ]);
  lesson('en-games-drawer', [
    ['Pack for the hall', 1, 'What could they take to play with?', 'A beanbag.', 'A kite.', 'The friends can take the beanbag indoors.'],
    ['Read the game card', 'MIRROR: Stand opposite a friend. Copy the way they move.', 'What does the second player do?', 'Copies a movement.', 'Hides a card.', 'A mirror player does what the other player does.'],
    ['An empty square', 'Draw a square on the floor. Jump into it and out again.', 'What do you need to draw?', 'A square.', 'A circle.', 'Jump across the lines of your square.'],
    ['Ask before you start', 'Kim: Let us play Snap. Jo has never played it.', 'Which question helps Jo?', 'How do you play?', 'What colour is your coat?', 'Jo needs to learn the rules.'],
    ['Say which game', 'Meet me by the blue door. We can play ___.', 'What is missing from the invitation?', 'The game.', 'The meeting place.', 'The note already names the blue door.'],
    ['Share the rules', 'PUSH: Slide a counter along the table. CATCH: Toss a soft ball.', 'Which game uses a table?', 'Push.', 'Catch.', 'The Push rules tell you to slide a counter.'],
    ['A different plan', 'Eli: I cannot run today. Do you know a game we can play sitting down?', 'Which invitation fits?', 'Play cards with me at the table.', 'Race me round the field.', 'Eli can sit to play cards.']
  ]);
  lesson('en-moon-at-the-door', [
    ['Light in the sky', 1, 'What has the light?', 'A little plane.', 'A boat.', 'The red light is on the plane.'],
    ['A shape clue', 'I see a long tail on a red kite.', 'Which words tell the colour?', 'A red kite.', 'A long tail.', 'Red tells us its colour.'],
    ['Cloud spotter', 'A white cloud looks like a big egg.', 'Which word names the thing?', 'Cloud.', 'White.', 'Cloud is its name; white tells you more.'],
    ['A picture label', 'On my page the sun is yellow and round.', 'Which label fits?', 'A round yellow sun.', 'A thin blue moon.', 'Look for both yellow and round.'],
    ['One more detail', 'A star. A small star.', 'What did the second line add?', 'Its size.', 'Its colour.', 'Small tells you about size.'],
    ['Two shapes', 'My balloon is round. My flag has three sides.', 'Which thing has three sides?', 'The flag.', 'The balloon.', 'The flag has three straight sides.'],
    ['Listen for both clues', {audio:'Look! A green kite with a short tail.'}, 'Which kite did the speaker see?', 'Green with a short tail.', 'Green with a long tail.', 'Listen for short as well as green.'],
    ['Help me see it', 'I see a bird. It has blue wings.', 'Which new line keeps both details?', 'I see a bird with blue wings.', 'I see a blue boat.', 'Keep the bird and its blue wings together.']
  ]);
  lesson('en-where-can-i-see', [
    ['What Tom wants', 0, 'What does Tom want to see?', 'A bus.', 'A wall.', 'The wall hides the thing he wants to see.'],
    ['Trouble at the gate', 'Nia wants to watch the ducks. The gate is shut.', 'What is the problem?', 'The gate is shut.', 'The ducks can swim.', 'A shut gate stops Nia getting in.'],
    ['Find the ending', 'A tall hat hides the stage. Mei moves to the front. Now she can ___ .', 'Which ending fits?', 'see the play', 'hide the stage', 'At the front the hat is out of her way.'],
    ['A window to clean', 'Ben cannot see the stars. The glass is dirty. He wipes it.', 'What helps Ben?', 'Cleaning the glass.', 'Closing the curtains.', 'Clean glass lets Ben look through.'],
    ['Name the wish', 'I try to look over the fence. My ball is on the other side.', 'What am I looking for?', 'My ball.', 'My shoes.', 'The ball is beyond the fence.'],
    ['An ending that works', 'The book is too high. Dad gets it down.', 'Which line comes last?', 'I can read it now.', 'The book is still out of reach.', 'Dad has brought the book within reach.'],
    ['Join the two ideas', 'The box stood in front of the toy train. Uma moved the box.', 'What can Uma see now?', 'The toy train.', 'A real bus.', 'The box no longer hides the train.'],
    ['Tell it in order', 'Goal: see a fish. Problem: the water is dark. End: I use a light.', 'Which sentence starts this story?', 'I wanted to see a fish.', 'I switched off my light and left.', 'Start with what the child wants.']
  ]);
  lesson('en-moon-window', [
    ['Check the first idea', 1, 'What did Bea first think she saw?', 'A bird.', 'A boat.', 'Bea first thought it was a bird, then looked again.'],
    ['Moon and curtains', 'Sol looks for the moon. His thick curtains are closed.', 'What could Sol try first?', 'Open the curtains.', 'Draw more curtains.', 'The thick cloth blocks his view.'],
    ['How it ends', 'The moon hid behind a cloud. The wind moved the cloud.', 'Which last line fits?', 'The moon shone again.', 'The moon was in my box.', 'There is clear sky where the cloud was.'],
    ['The helpful change', 'I could not see past the tree. From the back steps I saw the stars.', 'What helped the writer?', 'Looking from another place.', 'Counting the leaves.', 'The back steps gave a clear view.'],
    ['A line in the middle', 'I want to draw the sky. ___. I get a fresh pencil and finish.', 'Which problem fits?', 'My pencil breaks.', 'My paper is blue.', 'A fresh pencil fixes the broken one.'],
    ['Choose the right ending', 'At my window a moth landed on the glass. I watched it open its wings.', 'What could I draw from this window?', 'A moth with open wings.', 'A fish under a bridge.', 'The moth is the thing I saw.'],
    ['Keep the story together', 'Mia moved the plant away from the window so she could see a star.', 'Which title tells the whole idea?', 'A Clear View for Mia', 'How to Plant a Bean', 'Moving the plant helps Mia see the sky.']
  ]);
  lesson('en-picnic-packing', [
    ['Already in the basket', 1, 'What does the puppy already have?', 'A bowl.', 'A bottle.', 'The puppy has its own bowl.'],
    ['A thirsty guest', 'The rabbit has carrots. Its water dish is empty.', 'What does the visitor need?', 'Water.', 'More carrots.', 'The carrots are ready; the water is missing.'],
    ['For a wet dog', 'The dog swims. Now its fur is wet.', 'Which thing can help?', 'A towel.', 'A spoon.', 'A towel helps dry wet fur.'],
    ['A place to sit', 'I have a drink. The grass is wet and I want to sit.', 'What could you bring?', 'A mat.', 'Another drink.', 'A mat gives you a dry place to sit.'],
    ['Listen to the helper', {audio:'The pony has water. It needs some grass to eat.'}, 'What should you bring now?', 'Grass.', 'Water.', 'The pony already has a drink.'],
    ['Match the guest', 'One guest says, “I forgot my sun hat!”', 'What will help on a sunny day?', 'A spare hat.', 'A soup bowl.', 'The guest has asked about a hat.'],
    ['Use two clues', 'Jo has soup in a bowl. She has nothing to eat it with.', 'What does Jo need?', 'A spoon.', 'A second bowl.', 'Jo already has something to hold the soup.'],
    ['A cold visitor', 'I sit by the picnic rug and shiver. I have plenty to eat.', 'Which offer fits?', 'Here is my coat.', 'Here is more bread.', 'Shivering is a clue that the visitor is cold.'],
    ['A helpful question', 'A new dog comes with its owner. You have some dog food.', 'What should you ask first?', 'May I give your dog some food?', 'Can I have your shoes?', 'Ask the owner before feeding a visiting pet.']
  ]);
  lesson('en-hat-in-three-scenes', [
    ['The last action', 1, 'How does the hat story finish?', 'The hat goes back on.', 'The hat blows away.', 'The friend has already caught the hat by the end.'],
    ['Set off', 'Ned gets his cap. He walks out. He reaches the pond.', 'What does Ned do before he goes outside?', 'Ned gets his cap.', 'Ned reaches the pond.', 'He takes the cap before he leaves.'],
    ['A windy middle', 'A scarf was on the rail. ___ . Kim caught it.', 'Which event fits the gap?', 'The wind lifted the scarf.', 'Kim put it in a drawer.', 'The scarf must move before Kim can catch it.'],
    ['Story words', 'First I lost a glove. Next I looked in my bag. ___ I found it.', 'Which word finishes the order?', 'Last', 'First', 'Finding it is the ending here.'],
    ['Before the rescue', 'A ball rolls off the path. A dog runs after it. The dog brings it back.', 'What happens in the middle?', 'The dog runs after it.', 'The ball rolls away.', 'The chase links losing the ball to getting it back.'],
    ['A picture caption', 'Box 1: a hat on a head. Box 2: a hat in a tree. Box 3: Dad holds a ladder.', 'What is Dad getting ready to do?', 'Get the hat down.', 'Hide the hat in his bag.', 'The ladder can help him reach the tree.'],
    ['Fix the order', 'Jo picks up the leaf. Before this, the leaf falls from the tree.', 'Which event is first?', 'The leaf falls.', 'Jo picks it up.', 'It must fall before Jo can pick it up.'],
    ['Keep the same hat', 'The red hat fell. Lina found it. She handed ___ to Sam.', 'Which word fits the gap?', 'it', 'them', 'There is one hat. It stands for the hat.'],
    ['An ending with a change', 'At first my cap was lost. I looked under the bench.', 'Which last line solves the problem?', 'There it was, under my foot!', 'I still had no idea where it was.', 'The first ending tells us the cap is found.']
  ]);
  lesson('en-visitor-with-a-bowl', [
    ['The picnic bag', 0, 'What is in the bag?', 'Water.', 'The blanket.', 'The speaker keeps water in the bag.'],
    ['Meet the visitor', 'One sunny morning our cat walked up to the picnic rug.', 'Which part of a story is this?', 'The beginning.', 'The ending.', 'It introduces the visitor and the place.'],
    ['A clue in the middle', 'The cat sniffed its empty bowl. I brought a jug.', 'What could happen next?', 'I poured some water.', 'I zipped up my coat.', 'The jug can fill the empty bowl.'],
    ['An ending for a puppy', 'First the puppy waited at the rug. Next its owner filled a dish.', 'How could this story end?', 'The puppy drank and lay down.', 'The empty dish was still at home.', 'The filled dish gives the puppy a drink.'],
    ['One guest all the way', 'A little duck came to the blanket. It stood on one foot.', 'Who is “it”?', 'The duck.', 'The blanket.', 'The duck is the visitor standing on one foot.'],
    ['Put in the missing picture', 'First a pup came in from the rain. Last it was warm and dry.', 'Which picture belongs in the middle?', 'A child drying the pup.', 'A child opening a lunch box.', 'Drying the pup explains how the ending happened.'],
    ['Choose a story title', 'A lost kitten came to our rug. We read its tag and its owner came.', 'Which title tells the whole idea?', 'The Kitten Finds Its Owner', 'How to Make a Picnic Rug', 'The kitten and its return are the main events.']
  ]);
  lesson('en-footsteps-to-the-bench', [
    ['First position', 1, 'Where does the walk begin?', 'At the chair.', 'At the box.', 'The first direction says to start at the chair.'],
    ['Stop at the last mark', 'Walk past the log. Stop at the stone.', 'Where does the walk end?', 'At the stone.', 'At the log.', 'Past means keep going; stop marks the end.'],
    ['A finger turn', 'Start at the cup. Turn right at the fork.', 'Which way should your finger turn?', 'Right.', 'Left.', 'The fork is the place to turn right.'],
    ['First step on the path', 'Start by the pen. Pass the ruler. Stop at the rubber.', 'What do you pass?', 'The ruler.', 'The rubber.', 'Do not stop at the ruler; go past it.'],
    ['Between two places', 'Walk from the mat to the desk. Touch the red box on the way.', 'What do you touch before the desk?', 'The red box.', 'The mat again.', 'On the way means before you arrive.'],
    ['Help a new walker', 'Your friend is at a fork. The note says left.', 'What should you say?', 'Take the left path.', 'Go back to the door.', 'Read the direction at the fork.'],
    ['A route in reverse', 'Walk from the bell to the tree. Now walk back the same way.', 'Where will you finish?', 'At the bell.', 'At the tree.', 'Walking back takes you to your starting place.'],
    ['Find the matching route', 'Door first, shelf next, blue chair last.', 'Which direction fits?', 'Go from the door past the shelf to the chair.', 'Start at the chair and stop at the door.', 'Keep the start, middle and end in order.']
  ]);
  lesson('en-new-place-for-a-clue', [
    ['Before the wind', 0, 'Where was the clue at first?', 'On top of the box.', 'Inside the box.', 'Listen for was before the wind moved it.'],
    ['Follow the latest note', 'At nine the key was on my chair. Now it is in my pocket.', 'Where should you look now?', 'In the pocket.', 'On the chair.', 'Now names the new place.'],
    ['Behind or beside?', 'I took the card from behind the lamp and put it beside the clock.', 'Where is the card now?', 'Beside the clock.', 'Behind the lamp.', 'The clock is the new landmark.'],
    ['Old place on a map', 'The star used to be under the bridge. Now it is by the sign.', 'Which old mark should you erase?', 'The mark under the bridge.', 'The mark by the sign.', 'Used to be tells you the old place.'],
    ['Give your friend the update', 'The clue is no longer in the jar. We have put it on the lid.', 'Which message fits?', 'Look on the lid.', 'Look at the bottom of the jar.', 'It is on the lid now.'],
    ['It never moved', 'The red clue moved to the window. The blue clue stayed on the wall.', 'Which clue is in the same place?', 'The blue clue.', 'The red clue.', 'Stayed means it did not move.'],
    ['Which word matters?', 'The card was near the bag. It is NOW under the bag.', 'Which word tells us this is the new place?', 'Now.', 'Was.', 'Now tells a reader where to look today.']
  ]);
  lesson('en-chalk-trail', [
    ['Still on the trail', 1, 'What can walkers still follow?', 'The star and dots.', 'A line of wet benches.', 'The star and dots have not changed.'],
    ['Leave a new note', 'Rain washed away the chalk arrow. Follow the string to the shed.', 'What should the note tell walkers?', 'Follow the string.', 'Look for the chalk arrow.', 'The string replaces the missing arrow.'],
    ['Where it starts', 'Begin at the clock. Turn at the steps. Finish at the shop.', 'Which place belongs at the top of the map?', 'The clock.', 'The shop.', 'Begin tells you where to start.'],
    ['A turn changes', 'We said left at the tree yesterday. Take the right path today.', 'Which way is correct today?', 'Right.', 'Left.', 'Use the new direction at the tree.'],
    ['Find the clue word', 'Walk under the arch to the red star.', 'Which word tells how to pass the arch?', 'Under.', 'Red.', 'Under gives the direction; red describes the star.'],
    ['Do two jobs', 'Touch the post. Then open the little door.', 'What do you do before opening the door?', 'Touch the post.', 'Go inside.', 'Touching the post is the first job.'],
    ['Change one detail', 'Start at the arch and end at the pond. The pond is closed. End at the bench now.', 'Which note is ready to send?', 'Start at the arch. End at the bench.', 'Start at the pond. End at the arch.', 'Only the final place has changed.']
  ]);
  lesson('en-a-seed-in-a-cup', [
    ['The older part', 1, 'What did the child see yesterday?', 'A root.', 'A leaf.', 'The root was already there yesterday.'],
    ['Look up Tuesday', 'Monday: just soil. Tuesday: a green tip.', 'What can you draw for Tuesday?', 'A green tip.', 'Only soil.', 'Read the words after Tuesday.'],
    ['A day for a tall stem', 'Thu: short stem. Sat: tall stem.', 'When is the stem tall?', 'Saturday.', 'Thursday.', 'Sat is short for Saturday.'],
    ['Count the leaves', 'Day 1: one leaf. Day 3: three leaves.', 'What changed?', 'The number of leaves.', 'The colour of the pot.', 'The diary counts one leaf, then three.'],
    ['Finish a diary line', 'Friday: two small leaves. My Friday drawing needs ___.', 'Which words fit the gap?', 'two leaves', 'one flower', 'Copy what the Friday entry shows.'],
    ['Two seed cups', 'Monday: cup A is empty. Cup B holds a bean.', 'Which cup has a bean on Monday?', 'Cup B.', 'Cup A.', 'Look at both the day and the cup letter.'],
    ['An honest entry', 'Kim looks at the soil today. She can see no shoot yet.', 'Which diary line fits?', 'Today I see no shoot.', 'Today I see a tall shoot.', 'Record what Kim really saw.'],
    ['What came first?', 'Tue: one white root. Fri: two green leaves.', 'Which part appeared first?', 'The root.', 'The leaves.', 'Tuesday comes before Friday.']
  ]);
  lesson('en-a-note-for-the-plant', [
    ['Leave one pot alone', 0, 'Which pot can wait?', 'The blue pot.', 'The red pot.', 'The blue soil is still wet.'],
    ['Read a label and act', 'Tall tin: dry soil. Short tin: wet soil.', 'Where should a little water go?', 'In the tall tin.', 'In the short tin.', 'The tall tin holds the dry soil.'],
    ['Do one useful job', 'A stem lies on the floor. The plant needs help standing up.', 'Which job helps?', 'Give it a little stick to lean on.', 'Put its label in a drawer.', 'The stick can support the stem.'],
    ['Give a reason', 'Please move the pot to the window. It is too dark here.', 'Why move the pot?', 'It needs more light.', 'It needs a new name.', 'The note says it is too dark.'],
    ['A clear pot name', 'Two pots are on the sill. Only the pot with a star needs water.', 'Which note is easiest to follow?', 'Water the pot with the star.', 'Water a pot.', 'The star tells the helper which pot.'],
    ['What did you see?', 'Li writes: The soil feels dry, so I will add water.', 'Which part tells what Li noticed?', 'The soil feels dry.', 'I will add water.', 'The first part is the observation.'],
    ['Fix the message', 'Do not water the square pot. It is still damp.', 'Which action matches?', 'Wait before watering it.', 'Fill it with water now.', 'Damp soil already has water in it.']
  ]);
  lesson('en-bean-journal', [
    ['Old news', 1, 'What had the child seen last week?', 'Roots.', 'Green leaves.', 'The child says the roots were there last week.'],
    ['No change here', 'Tuesday: one white flower. Friday: one white flower.', 'What stayed the same?', 'The number and colour.', 'A new leaf each day.', 'Both entries show one white flower.'],
    ['Use both dates', 'Day 2: a short stem. Day 6: a long stem.', 'Which sentence compares the two days?', 'The stem got longer.', 'It was always long.', 'The second entry describes a longer stem.'],
    ['Read the right row', 'Wed: pot A has a root; pot B has none. Fri: both have a root.', 'Which pot got its first root later?', 'Pot B.', 'Pot A.', 'B had no root on Wednesday.'],
    ['A careful caption', 'Mon: two seeds, no roots. Tue: two seeds, one root.', 'Which caption is true?', 'One seed has grown a root.', 'Both seeds are gone.', 'The number of seeds stayed at two.'],
    ['New detail in the drawing', 'On Thursday Eva adds a tiny bud to the same two leaves.', 'What should her new note mention?', 'The bud.', 'A third leaf.', 'The bud is the new part.'],
    ['Check the evidence', 'Monday and Friday drawings both show a yellow pot. Only the stem is taller on Friday.', 'Which sentence needs fixing?', 'The pot turned red on Friday.', 'The stem was taller on Friday.', 'Both drawings show a yellow pot.']
  ]);
  lesson('en-morning-or-afternoon', [
    ['A message for the desk', 1, 'When will the visitor arrive?', 'After lunch.', 'Before lunch.', 'The visitor says after lunch.'],
    ['Early drawing', '9:00 chalk pictures. 3:00 leaf prints.', 'What can you make at nine?', 'Chalk pictures.', 'Leaf prints.', 'Nine is beside chalk pictures.'],
    ['Find the afternoon card', 'Morning: make a mask. Afternoon: sing.', 'Which activity comes later?', 'Singing.', 'Making a mask.', 'The afternoon comes after the morning.'],
    ['One free hour', 'At eleven we read. At twelve we eat. I am free at eleven.', 'What can I join?', 'Reading.', 'Eating.', 'Read the activity next to eleven.'],
    ['Read a clock in words', 'The gate opens at ten. Bells ring at two.', 'When can you hear the bells?', 'At two.', 'At ten.', 'Two belongs to the bells.'],
    ['Same game, new time', 'Ball game: ten this week, three next week.', 'When is the game next week?', 'At three.', 'At ten.', 'Next week has its own time.'],
    ['Ask about the time', 'I want to draw a boat. The sign gives no time.', 'Which question helps?', 'When can I draw a boat?', 'What colour is the boat?', 'When asks for the missing time.'],
    ['Put up a sign', 'The afternoon puppet show begins at four.', 'Which sign fits?', 'Puppets • 4:00', 'Puppets • 9:00', 'Four in the afternoon is the show time.']
  ]);
  lesson('en-bring-one-thing', [
    ['Ready at school', 0, 'What does the speaker already have?', 'Paper and pencils.', 'Glue and string.', 'The speaker has paper and pencils for the class.'],
    ['Check the list', 'We have scissors. Please bring tape.', 'What goes in your bag?', 'Tape.', 'Scissors.', 'Bring the thing the helper asks for.'],
    ['Tea for two', 'I have cups and water. You bring the tea.', 'Which reminder fits?', 'Pack the tea.', 'Buy more cups.', 'The other person has the cups.'],
    ['Add the time', 'Bring a brush to the art desk at nine.', 'When should you bring the brush?', 'At nine.', 'At noon.', 'The reminder gives the time after the place.'],
    ['What is missing?', 'Mia needs a ruler and a pen. A pen is already in her pocket.', 'What should Mia add?', 'A ruler.', 'Another pen.', 'She has the pen already.'],
    ['Make it clear', 'The club needs the blue pot. Ash has a red one too.', 'Which reminder helps Ash?', 'Bring the blue pot.', 'Bring something.', 'The colour identifies the right pot.'],
    ['Ask one question', 'The bus leaves at ten. A note says bring one thing, but the word is wet.', 'Which question should you ask?', 'What should I bring?', 'What time is the bus?', 'The time is clear. The thing to bring is missing.']
  ]);
  lesson('en-saturday-desk', [
    ['Meet the visitor', 1, 'Where will the friends meet?', 'At the welcome desk.', 'Inside the show.', 'The message gives the welcome desk as their meeting place.'],
    ['Pick a ticket', '10:30 puppet show. 11:30 drum game. I want to see puppets.', 'Which time goes on my ticket?', '10:30.', '11:30.', 'The puppet show has the first time.'],
    ['Before you leave', 'Bring your ticket. We have paint and paper.', 'Which thing do you need to pack?', 'A ticket.', 'Paint.', 'The desk has the art materials.'],
    ['Room change', 'Clay table: now in Room 5. Time still two o’clock.', 'Which reminder fits?', 'Room 5 at two.', 'Room 2 at five.', 'Keep the place and time in their right jobs.'],
    ['Choose useful words', 'I want to join the song group. I do not know when it starts.', 'What should I ask?', 'What time is the song group?', 'What colour is the desk?', 'Ask when the group begins.'],
    ['One desk, two people', 'Eve gives out maps. Ray hands out pens. You want to find the art room.', 'Whom should you ask for a map?', 'Eve.', 'Ray.', 'Eve has the maps.'],
    ['A note for Noor', 'Noor needs the place and one thing to bring. Meet in the hall; bring a hat.', 'Which note gives both?', 'Hall. Bring a hat.', 'Hat. Bring a hat.', 'The first note gives a meeting place and an item.']
  ]);
  lesson('primary-1-book-club', [
    ['Closed today', 1, 'Which room is closed?', 'Room Two.', 'Room Three.', 'Room Two is closed, so they move.'],
    ['Find the day', 'READ TOGETHER • Tuesday • Blue room', 'When does the group read?', 'Tuesday.', 'Thursday.', 'Tuesday is the day on the sign.'],
    ['Remember the book', 'Meet Jo at the story corner. Bring your animal book.', 'Which book should you bring?', 'The animal book.', 'A book of songs.', 'The note names the kind of book.'],
    ['Keep the time', 'Book club still starts at four. Use the back door today.', 'What has changed?', 'The door.', 'The time.', 'Still tells us four is the same.'],
    ['Useful reply', 'I have my book. Where do we sit?', 'Which reply helps?', 'Sit on the rug by the shelf.', 'My book is funny.', 'The reader asks for a place.'],
    ['An old and a new sign', 'Old sign: story hut. New sign: story tent.', 'Where should a late reader go?', 'To the tent.', 'To the hut.', 'The new sign sends readers to the tent.'],
    ['Tell both details', 'On Monday meet at the library door with your comic.', 'Which note tells what to bring and where to meet?', 'Bring a comic to the library door.', 'Monday is a book-club day.', 'Comic is the item and the door is the place.']
  ]);
  lesson('primary-1-lost-and-found', [
    ['Found it first', 1, 'Where did the helper first see the bag?', 'By the gate.', 'On the desk.', 'It was found at the gate before it was moved.'],
    ['Match the scarf', 'My scarf is red with white dots.', 'Which scarf belongs to me?', 'Red with white dots.', 'White with red dots.', 'Check both the scarf and its dots.'],
    ['One clear detail', 'Two lunch boxes are green. Only Bo’s has a fox on it.', 'Which detail helps you find Bo’s box?', 'A fox.', 'Its green colour.', 'The fox is on just one box.'],
    ['Place now', 'Found on the swing. Now on Miss Lee’s shelf.', 'Where can the owner collect it?', 'On the shelf.', 'On the swing.', 'Now tells the owner where to go.'],
    ['A note for the owner', 'I found a purple cap in the gym and gave it to the coach.', 'Which message helps the owner?', 'Ask the coach for your purple cap.', 'Leave your cap in the gym.', 'The coach has it now.'],
    ['Check the bag tag', 'Bag tag: SUE. Inside: one pencil case.', 'Who owns the bag?', 'Sue.', 'The helper.', 'Read the name on the tag.'],
    ['Something still missing', 'I found your glove. Is it the left one or the right one?', 'Which answer helps match the glove?', 'It is the left one.', 'I am in Class One.', 'The helper needs to know which hand.']
  ]);
  lesson('en-first-pool-visit', [
    ['At the loan desk', 1, 'Which thing can you borrow?', 'A swimming hat.', 'A towel.', 'The helper offers a hat on loan.', 'A toy.'],
    ['A class for Tess', 'Water Steps: walk in shallow water with a helper. Deep End: you must swim alone. Tess has never swum.', 'Which group fits?', 'Water Steps.', 'Deep End.', 'Tess needs the group with a helper.', 'Either group.'],
    ['Tickets at the desk', 'Children under eight must swim with a grown-up. Hal is seven.', 'Who needs to come in with Hal?', 'A grown-up.', 'Any other child.', 'Hal is under eight.', 'Nobody.'],
    ['Before you get in', 'Please leave your outdoor shoes in a locker. Walk to the pool in your pool shoes.', 'Which shoes go in the locker?', 'Outdoor shoes.', 'Pool shoes.', 'The pool shoes stay on the swimmer.', 'Both pairs.'],
    ['Bring or borrow', 'We lend floats. Each swimmer needs their own water bottle.', 'What should you pack?', 'Your bottle.', 'A float.', 'The notice asks for your own bottle.', 'A locker.'],
    ['Read before booking', 'Family Splash is for children with an adult. Kids Club is for children on their own. A parent wants to swim too.', 'Which ticket fits?', 'Family Splash.', 'Kids Club.', 'The parent is joining the child in the water.', 'Two Kids Club tickets.'],
    ['Find the quiet time', 'Music Swim starts at ten. At eleven the music stops for Quiet Swim. Kim wants a quiet lesson.', 'When should Kim come?', 'At eleven.', 'At ten.', 'Quiet Swim begins after the music stops.', 'Before ten.'],
    ['Ask about one need', 'A notice gives the day and time of first lessons. It does not say if you can borrow goggles.', 'Which question still needs an answer?', 'Can I borrow goggles?', 'What day is the lesson?', 'Look for the detail missing from the notice.', 'When does the lesson start?']
  ]);
  lesson('en-which-meeting-time', [
    ['What stayed on the clock?', 1, 'When does the swimming lesson still start?', 'At two.', 'At a quarter to two.', 'The earlier time is for meeting.', 'At half past one.'],
    ['Meet at the steps', 'Get to the steps at 3:10. The race starts at 3:30.', 'Which time goes beside “Meet”?', '3:10.', '3:30.', 'The earlier time is for arriving at the steps.', '3:40.'],
    ['Two different jobs', 'The coach arrives at twelve. Please be ready five minutes before then.', 'When should you be ready?', '11:55.', '12:00.', 'Five minutes before twelve is eleven fifty-five.', '12:05.'],
    ['Latest message', {audio:'Meet at the pool shop at ten past nine, not at nine. The lesson is still at half past nine.'}, 'Which time changed?', 'The meeting time.', 'The lesson time.', 'Only the meeting time moves to ten past nine.', 'Both times.'],
    ['Right place, right time', 'Pool desk at 4:15. In the water at 4:30.', 'Which note tells a friend when and where to meet?', 'At the pool desk at 4:15.', 'In the water at 4:15.', 'Read the place attached to the earlier time.', 'At the pool desk at 4:30.'],
    ['Early enough?', 'Meet by 1:50 to change together. May can arrive at 1:45.', 'Which message is true?', 'May can meet the group in time.', 'May will be five minutes late.', 'One forty-five is five minutes before one fifty.', 'May must miss the lesson.'],
    ['Pass on a change', 'Meet ten minutes later than 2:00. The show is still at 2:30.', 'Which reminder fits?', 'Meet at 2:10; show at 2:30.', 'Meet at 2:00; show at 2:40.', 'Add ten minutes only to the meeting time.', 'Meet at 2:30; show at 2:10.']
  ]);
  lesson('en-pool-passes', [
    ['The usual door', 1, 'Why use a different entrance today?', 'Someone is painting the front door.', 'The swim begins later.', 'Jo explains the work at the front door.', 'The side door is shut.'],
    ['Check the age rule', 'Star Pass: ages 5–7. Wave Pass: ages 8–10. Tess is eight today.', 'Which pass fits Tess?', 'Wave Pass.', 'Star Pass.', 'Eight is in the Wave age group.', 'Neither pass.'],
    ['A free afternoon', '10:00 Beginners • 2:00 Beginners • 3:00 Deep-water race. New swimmer Dan comes after lunch.', 'Which session fits both clues?', '2:00 Beginners.', '10:00 Beginners.', 'Dan needs a beginners’ session after lunch.', '3:00 race.'],
    ['One pass left', 'Leaf: family swim, Sunday. Shell: family swim, Saturday. Dot: adults only, Saturday. Jo and Mum come on Saturday.', 'Which pass can they share?', 'Shell.', 'Leaf.', 'Shell fits both the day and the family.', 'Dot.'],
    ['A notice at the gate', 'Children may watch free. Everyone who swims needs a ticket. Oli is only watching.', 'What does Oli need to pay?', 'Nothing.', 'The swim price.', 'A watching child is admitted free.', 'The price of two tickets.'],
    ['Change the plan', 'Ned booked the early race. The early race is full now; the later race has places.', 'What should the desk suggest?', 'Ask if Ned can come later.', 'Send him into the early race.', 'There is room later but the change needs checking.', 'Sell him two early tickets.'],
    ['Help two visitors', 'Dee needs a teacher. Mo swims alone. A lesson with a teacher and a free-swim lane run at the same time.', 'Which plan fits both?', 'Dee takes the lesson; Mo uses the lane.', 'Both must use the lane.', 'Match each visitor to the help they need.', 'Mo takes the lesson; Dee uses the lane.']
  ]);
  lesson('en-three-points-for-a-friend', [
    ['Already packed', 1, 'What does the friend already have?', 'A stone.', 'A timetable.', 'The friend has a stone and asks for the time.', 'Some paint.'],
    ['A missing time', 'Come and make a kite in my garden. Bring string. — Eva', 'What is missing from the invitation?', 'When to come.', 'What to make.', 'It names the activity, place and item but gives no time.', 'What to bring.'],
    ['A time that answers', 'Can we meet after school? Tell me a time, please.', 'Which reply helps most?', 'Meet me at four.', 'Bring your coat.', 'The friend asked when to meet.', 'I like school.'],
    ['Two things on the table', 'I have the glue for our paper boats. Please bring some coloured paper.', 'What should the friend bring?', 'Coloured paper.', 'More glue.', 'The writer is bringing the glue.', 'A real boat.'],
    ['Find the activity', 'Meet by the hill at eleven. We will fly kites. Bring your long string.', 'What will the friends do?', 'Fly kites.', 'Climb trees.', 'The middle sentence tells the activity.', 'Make a clock.'],
    ['An invitation for Jo', 'Activity: decorate cakes. Time: two. Item: an apron.', 'Which note gives all three points?', 'Come at two to decorate cakes. Bring an apron.', 'Come to decorate cakes. Bring an apron.', 'The complete note includes two o’clock.', 'Come at two. Bring an apron.'],
    ['Only one question left', 'I know we will draw birds at ten. My bag is empty.', 'What should I ask?', 'What shall I bring?', 'What are we doing?', 'The activity and time are already clear.', 'When do we meet?'],
    ['Make it easy to answer', 'Please bring something for our picnic.', 'Which change makes the item clear?', 'Please bring an apple to share.', 'Please bring a thing.', 'An apple tells the friend exactly what to pack.', 'Please come along.']
  ]);
  lesson('en-repair-a-short-note', [
    ['A reason for the colour', 1, 'What will the blue pencil be used for?', 'Colouring the sea.', 'Drawing the club sign.', 'The speaker wants blue for the sea.', 'Writing a name tag.'],
    ['Look through the reader’s eyes', 'Hi Li, join my game at ten on Monday. See you, Meg.', 'What does Li still need to know?', 'Where to meet.', 'Which day to come.', 'Monday and ten are clear; the place is missing.', 'Which time to come.'],
    ['Fix a vague thing', 'Bring it to art club. The reader has not seen any earlier message.', 'Which line makes “it” clear?', 'Bring your paintbrush to art club.', 'Please do bring it.', 'Naming the brush gives the reader an action.', 'Bring it soon.'],
    ['Cut the repeated point', 'Meet at three. Come at three. Bring a comic.', 'Which line adds new information?', 'Bring a comic.', 'Come at three.', 'The comic adds an item; the other two lines repeat a time.', 'Meet at three.'],
    ['Answer the friend', 'I can bring my coat. Where is the new door?', 'Which reply fixes the gap?', 'Use the door beside the clock.', 'Please bring your coat.', 'The place, rather than the coat, needs explaining.', 'Your coat is fine.'],
    ['Check the day twice', 'The class meets on Friday. Draft: See you on Thursday for our class!', 'What needs changing?', 'Thursday to Friday.', 'Class to lunch.', 'Match the day in the draft to the actual plan.', 'See to saw.'],
    ['Give a useful reason', 'Bring some old newspaper because ___. We will be painting on the tables.', 'Which ending fits?', 'it can cover the tables', 'the tables need more legs', 'Newspaper can keep paint off the tables.', 'the paint is already dry']
  ]);
  lesson('en-badge-making', [
    ['Latest finish', 1, 'When must Alex leave?', 'At four.', 'At half past two.', 'Four is the leaving time, not the arrival time.', 'At two.'],
    ['Choose a meeting slot', 'Badge desk: open 1–4. Jo has football until 2 and can be at the desk by 2:30.', 'Which time works?', '2:30.', '1:30.', 'Choose a time Jo can reach while the desk is open.', '4:30.'],
    ['Materials ready', 'We give everyone a pin and card. Bring a small photo for the front.', 'Which detail belongs in the invitation?', 'Bring a small photo.', 'Buy another pin.', 'The organiser provides the other two items.', 'Make your own card first.'],
    ['Invite rather than report', 'You want your friend to make badges with you next week.', 'Which opening fits?', 'Would you like to make a badge with me?', 'I made a badge yesterday.', 'A question invites the reader to join.', 'My badge is in a box.'],
    ['Answer every question', 'What will we make? When shall we meet? What do I need? Draft: Meet at three with a photo.', 'Which part is still missing?', 'The activity.', 'The meeting time.', 'Add that you will make badges together.', 'The item to bring.'],
    ['Give a reason to come', 'We can make name badges for our reading club.', 'Which sentence adds a useful detail?', 'Then new members can learn our names.', 'We can make name badges.', 'The new sentence explains why the badges will help.', 'They are badges that we can make.'],
    ['Close the invitation', 'The helper needs to count chairs before the club.', 'Which last line helps the plan?', 'Please tell me if you can come.', 'I do not know how many chairs there are.', 'A reply helps the helper count places.', 'Your chair has four legs.']
  ]);
  lesson('en-shell-in-sequence', [
    ['After the gust', 1, 'Why could the speaker not get the hat alone?', 'It was too high.', 'It was too small.', 'The speaker reached up but still could not reach it.', 'It was under a box.'],
    ['A beginning on the beach', 'Ana found a small shell. She washed off the sand and saw a pink line.', 'What happened before the washing?', 'Ana found the shell.', 'Ana saw the clean pink line.', 'Finding the shell starts the sequence.', 'Ana put it in a shop.'],
    ['A helpful middle', 'Ben dropped a marble behind a shelf. ___. At last he held it again.', 'Which event fits the gap?', 'He rolled it out with a ruler.', 'He closed the window.', 'Using the ruler explains how Ben got the marble back.', 'He left his shoes outside.'],
    ['Use a time word', 'First Nia buried a shell. ___ she drew an X in the sand above it.', 'Which word fits the gap?', 'Next', 'Before', 'The X comes after she buries the shell.', 'Because'],
    ['Follow the cause', 'A wave reached the paper flag. The flag fell over.', 'What made the flag fall?', 'The wave.', 'A paper boat.', 'The wave reached the flag just before it fell.', 'A bird.'],
    ['Tell it in order', 'Picture A: Jo wears a necklace. B: Jo finds a shell. C: Dad puts the shell on string.', 'Which order makes a story?', 'B, C, A.', 'A, C, B.', 'Find the shell, make the necklace, then wear it.', 'C, B, A.'],
    ['Keep the same object', 'I gave my shell to Min. She held it up to her ear.', 'What did Min hold?', 'The shell.', 'My hand.', 'It refers to the shell she received.', 'A little bell.'],
    ['Finish the picnic story', 'A bird took our bread. We closed the bag over the other slices.', 'What is a sensible ending?', 'The rest of the bread stayed safe.', 'All the bread was still on the rug.', 'Closing the bag protects the slices that are left.', 'The bird closed our bag first.'],
    ['One event leads to another', 'My paper sail tore, so I used a leaf instead.', 'Which thing happened first?', 'The paper tore.', 'I put on the leaf.', 'So introduces what the child did after the tear.', 'The leaf sailed away.']
  ]);
  lesson('en-bridge-between-pictures', [
    ['After the rescue', 1, 'Where did the speaker put the boat?', 'In a bag.', 'Under the bridge.', 'The speaker tucked the boat in a bag for the trip home.', 'On top of the sail.'],
    ['At the garden wall', 'Frame 1: ball over a wall. Frame 3: ball back in Leo’s hands.', 'Which middle frame connects them?', 'A neighbour throws the ball back.', 'Leo paints his own wall.', 'The neighbour’s action brings the ball back.', 'The ball changes colour.'],
    ['A reader needs the link', 'The front wheel fell off. ___. Pia could ride home.', 'Which line makes the ending clear?', 'Her uncle fitted the wheel again.', 'Her uncle liked the bike.', 'The repaired wheel makes the ride possible.', 'Her uncle waved from home.'],
    ['Find a problem', 'In the first frame a kite is in a tree. In the next frame Mo is fetching a long pole.', 'What problem is Mo solving?', 'The kite is out of reach.', 'The kite has no tail.', 'A long pole can reach up into the tree.', 'The pole is too wet.'],
    ['Choose the order word', 'Ned caught the frog. ___ he carried it gently back to the pond.', 'Which word links the actions?', 'Then', 'Or', 'Then puts carrying after catching.', 'But if'],
    ['Use the picture evidence', 'Picture 2 shows a girl holding a wet map out flat in the sun.', 'Which sentence describes this frame?', 'She spread the map out to dry.', 'She threw the map into the lake.', 'Flat paper in sunshine can dry.', 'She bought a new map.'],
    ['A final check', 'A child opens a broken umbrella, stops by a shop, then walks home under a working umbrella.', 'What should the writer explain at the shop?', 'How the child got a working umbrella.', 'Which street the child lives on.', 'That detail links the broken umbrella to the working one.', 'When the rain began.']
  ]);
  lesson('en-shell-picture-story', [
    ['The surprise that stays', 0, 'Which part will the writer keep?', 'Finding the treasure at the end.', 'A new friend taking the key.', 'The writer wants to explain the digging while keeping the surprise.', 'Starting without a reason.'],
    ['A strong opening', 'Picture 1 shows two children searching an open bag beside the sea.', 'Which first line gives a reason for the search?', 'Our picnic key had fallen out of my bag.', 'We both had two shoes.', 'The missing key gives the characters something to find.', 'The sea was the sea.'],
    ['Build the middle', 'Picture 2: a child lifts a flat rock. Something silver shines underneath.', 'Which line follows the picture?', 'Under the rock, a little silver ring caught her eye.', 'She found a red kite in a tall tree.', 'Use both the place and the silver detail.', 'She closed her bag at home.'],
    ['A clear reference', 'Mila showed Anna a shell. “It has a star on the back,” she said.', 'What has a star?', 'The shell.', 'The bag.', 'It points back to the object Mila showed.', 'Anna’s coat.'],
    ['Explain the change', 'First Tom looked worried. At the end he laughed and held up his key.', 'Which middle event helps the reader?', 'He spotted a key beside his footprint.', 'He sat down without looking.', 'Finding the key explains why Tom feels different.', 'His shoes were the same.'],
    ['Choose a useful extra line', 'A little boat stuck in the sand. A wave came in and lifted it.', 'Which detail develops the story?', 'Mia caught the boat before it floated away.', 'The boat was a boat.', 'Catching it gives someone a new action.', 'Sand is called sand.'],
    ['Check all three frames', 'The frames show a lost toy, a search by the steps, and a child giving it back. Your draft ends at the steps.', 'What should you add?', 'Who returned the toy and how the child felt.', 'A list of all the steps again.', 'The last frame still needs an ending.', 'A different lost toy.']
  ]);
  lesson('en-quiet-room-review', [
    ['Who wants the drums?', 1, 'Who would like to play the drums?', 'The speaker’s brother.', 'The speaker.', 'The brother’s choice is different from the speaker’s.', 'Both children.'],
    ['Pick a corner', 'Blue corner: read quietly on cushions. Green corner: sing with friends. Jo likes stories but dislikes noise.', 'Which place fits Jo best?', 'The blue corner.', 'The green corner.', 'Blue offers both stories and quiet.', 'Either corner.'],
    ['Make and keep', 'Studio A: look at finished masks. Studio B: make a mask and take it home.', 'Which studio suits a child who wants a gift for Dad?', 'Studio B.', 'Studio A.', 'Only B lets the child take a mask home.', 'Neither studio.'],
    ['Time matters too', 'Quiet drawing ends at two. Quiet folding begins at three. Lin arrives at three.', 'Which quiet activity can Lin join?', 'Paper folding.', 'Drawing.', 'Drawing has already finished when Lin arrives.', 'Both activities.'],
    ['One useful question', 'Two rooms are open and both are free. You do not know what your visitor enjoys.', 'What should you ask first?', 'Would you rather listen or make something?', 'How much did you pay?', 'The visitor’s preference helps you choose a room.', 'Are the rooms open?'],
    ['Which reason works?', 'Min asks for a place to sit and draw. The studio has stools and pencils.', 'Which reply explains your choice?', 'Try the studio; it has stools and pencils.', 'Try the studio; you are Min.', 'The reason matches both sitting and drawing.', 'Try a room; rooms have doors.'],
    ['Listen together', 'At Bell Corner everyone rings a bell. At Story Corner everyone listens to a reader. Ari just wants to listen.', 'Where would Ari take part as he wishes?', 'Story Corner.', 'Bell Corner.', 'Story Corner asks him to listen, not play.', 'The empty cloakroom.'],
    ['A changed preference', 'Luz first wanted a quiet seat. Now she asks to dance with others. Choose the calm library or the dance room.', 'Which advice fits her new wish?', 'Try the dance room.', 'Stay in the library.', 'Her latest wish is to dance with others.', 'Wait for a book to arrive.']
  ]);
  lesson('en-a-sign-that-helps', [
    ['What worked at the gate?', 0, 'What did the visitor follow at first?', 'Blue arrows.', 'A red rope.', 'The trouble began after the blue arrows stopped.', 'A drawing of a chair.'],
    ['A turn with no clue', 'The hall sign says “Show upstairs”. At the top there are doors left and right, both shut.', 'Which new sign would help there?', 'Show this way →', 'Thank you for coming!', 'A direction at the two doors helps visitors choose.', 'Show upstairs'],
    ['Find the problem', 'The notice has the room and time. Its letters are so small that children cannot read them.', 'What should the helper change?', 'Make the letters bigger.', 'Move the show later.', 'The difficulty is reading the print.', 'Take the room number off.'],
    ['Be specific', 'A visitor writes: I got lost near the lift because there were two doors.', 'Which suggestion matches?', 'Put an arrow beside the correct door.', 'Sell more tickets.', 'Help is needed where the paths split.', 'Make the music louder.'],
    ['A request from the host', 'Please tell us one place where a visitor might need help.', 'Which reply answers the request?', 'At the blue stairs there is no room sign.', 'I like shows very much.', 'It names a place and its problem.', 'The ticket is in my bag.'],
    ['Test the improvement', 'We added a sign between the lift and the stage door.', 'How can we check that it helps?', 'Ask a new visitor to find the stage door.', 'Count unused sheets of paper.', 'A new visitor can try the route.', 'Ask someone who knows the route to count lights.'],
    ['Change the right detail', 'An arrow points left, but the show has moved to the right-hand room.', 'Which sign should replace it?', 'Show →', 'Show ←', 'The arrow must point right now.', 'Show yesterday']
  ]);
  lesson('en-quiet-exhibition', [
    ['After the doors open', 1, 'Which job comes after opening?', 'Helping visitors make shakers.', 'Testing the route before anyone comes.', 'The host separates the jobs before and after opening.', 'Putting paper out for the first time.'],
    ['Two needs in one visit', 'Brush Room: quiet painting from 1 to 2. Print Room: quiet printing from 2 to 4. Drum Room: loud music all day. Eva arrives at three and wants quiet art.', 'Which room fits both details?', 'Print Room.', 'Brush Room.', 'Only the Print Room offers quiet art at three.', 'Drum Room.'],
    ['Hear the guide', 'The guide begins at 1:20. Be at the door ten minutes early. The talk ends at two.', 'When should the visitors reach the door?', '1:10.', '1:20.', 'Subtract ten minutes from the starting time.', '2:00.'],
    ['A message for a helper', 'The tables are ready. The signs are up. Could you find six chairs for the paper table?', 'Which job is left?', 'Find six chairs.', 'Put up the signs.', 'The first two jobs are already finished.', 'Set up the tables.'],
    ['Find the exact reason', 'Pia tried the drums, then went to the listening room because her ears needed a rest.', 'Why did Pia move?', 'She wanted a softer sound.', 'The drums were broken.', 'Her ears needed a break from the noise.', 'The drums were closed.'],
    ['Make the plan clear', 'Our guide leaves at three. The room closes later, at four.', 'Which sentence is safe to tell a visitor?', 'Come before three if you want the guide.', 'The guide stays until four.', 'The room and the guide have different finishing times.', 'Nobody may visit after three.'],
    ['Use the visitor’s words', 'I want to make a present for my sister. I have to leave in twenty minutes. The card table takes ten minutes; the model table takes an hour.', 'Which advice gives a reason?', 'Make a card; it will be ready before you leave.', 'Choose the model; models are larger.', 'The card can become a present within the time.', 'Just watch; nobody can make a present.']
  ]);
  lesson('en-wet-or-dry', [
    ['Which way did it change?', 1, 'Where is the water compared with the chalk now?', 'Inside the line.', 'Outside the line.', 'Dry ground now separates the water from the old edge.', 'Hidden under the line.'],
    ['What you can see', 'At noon the bench has a wet seat and a dry back.', 'Which sentence describes an observation?', 'The seat is wet.', 'A dog sat on the seat.', 'The wet seat is visible; its cause is unknown.', 'It will rain tonight.'],
    ['A careful label', 'I saw drops on the window this morning. I did not see anyone outside.', 'Which note goes beyond the evidence?', 'Someone threw water at the window.', 'There were drops on the glass.', 'The writer saw drops but did not see who or what caused them.', 'I looked in the morning.'],
    ['Compare two drawings', 'Picture one shows a patch as wide as a book; picture two shows a patch as wide as an eraser.', 'What changed?', 'The patch got narrower.', 'The patch grew wider.', 'An eraser is narrower than the book in the comparison.', 'The book got wet.'],
    ['Look again tomorrow', 'Sam thinks the sunny patch will dry first. He has not checked it yet.', 'Which word fits Sam’s idea?', 'A guess.', 'A measurement.', 'Sam is predicting something he has not observed.', 'A finished record.'],
    ['Separate the two ideas', 'The path is wet. Perhaps a sprinkler was on.', 'Which word introduces a guess?', 'Perhaps.', 'Path.', 'Perhaps tells us the cause is uncertain.', 'Wet.'],
    ['Evidence for a change', 'At nine the water touched the blue tile. At ten it did not reach that tile.', 'Which detail supports “the patch is smaller”?', 'The water no longer reaches the tile.', 'The tile is blue.', 'The tile gives a fixed place for comparing the edges.', 'It was morning.'],
    ['Make a fair statement', 'You hear a splash behind a wall. You cannot see what made it.', 'Which sentence can you honestly write?', 'I heard a splash behind the wall.', 'A child jumped into a puddle.', 'You know the sound, but its source is hidden.', 'A watering can fell over.']
  ]);
  lesson('en-two-cups-in-the-sun', [
    ['Where are the cups?', 0, 'What two places will be compared?', 'Sun and shade.', 'Inside two bags.', 'One cup is in the sun and one is in the shade.', 'Two sunny windows.'],
    ['Start them together', 'One wet cloth goes out at nine; the other goes out at eleven. Both come in at noon.', 'What should be made the same next time?', 'The time they go out.', 'The colour of the clock.', 'They have had different amounts of drying time.', 'The names of the children.'],
    ['Two different dishes', 'Mia wants to test shade. She uses a wide tray for one place and a narrow jar for the other.', 'Which change makes the test clearer?', 'Use two dishes of the same shape.', 'Put a lid on just one dish.', 'Different dishes could also affect the result.', 'Put more water in the tray.'],
    ['Keep the difference you want', 'We want to compare wind and no wind. We have two equal wet cloths.', 'Which set-up fits?', 'Hang one by a fan and one away from the fan.', 'Hang both by the same fan.', 'Keep the cloths alike and change the wind.', 'Dry one before the test.'],
    ['Record a start mark', 'Both jars start with water up to the same green line.', 'Why is the line useful?', 'It shows the starting level in each jar.', 'It makes the water dry faster.', 'Later you can compare each level with its start.', 'It keeps the jars warm.'],
    ['An unexpected drip', 'Water drips from a roof into one test cup. Nobody adds water to the other.', 'What is the fairest next step?', 'Start both again where nothing drips in.', 'Add a new colour label and keep going.', 'The drip adds water to only one cup.', 'Call the fuller cup the winner.'],
    ['Explain the reason', 'Use the same spoon to fill both cups, because ___.', 'Which ending explains the plan?', 'we want them to start with equal amounts', 'we want one cup to start nearly empty', 'Equal amounts make later differences easier to understand.', 'we want to test two kinds of spoon']
  ]);
  lesson('en-two-kinds-of-shade', [
    ['A fair start', 1, 'How did the group measure the water at first?', 'With the same cup.', 'With two different spoons.', 'They started with the same measure in each tray.', 'By counting the drops from the towel.'],
    ['Read for the main idea', 'Rain left two wet marks on a wall. One was under a cover. We drew around both. At lunch each was smaller, but the uncovered mark was almost gone.', 'Which title fits the whole report?', 'Watching Two Wet Marks Change', 'How to Build a Cover', 'The account follows both marks over time.', 'My Favourite Lunch'],
    ['A detail that supports', 'In the sunny tray the water fell two marks. In the shady tray it fell one mark.', 'Which sentence is supported?', 'Water fell farther in the sunny tray.', 'The shady tray gained water.', 'Compare the two marks with the single mark.', 'Sun made all the water vanish.'],
    ['Read a new word', 'Some water changed into water in the air. This change is called evaporation.', 'What does evaporation mean here?', 'Water going into the air.', 'Water turning to ice.', 'The first sentence explains the new word.', 'Rain falling into a cup.'],
    ['Avoid an unfair claim', 'We tried this once, on one warm afternoon.', 'Which ending fits the evidence?', 'In our test, the sunny tray lost more water.', 'Every sunny tray is empty in an hour.', 'One afternoon supports a report about this test.', 'No water can leave a shady tray.'],
    ['A detail belongs', 'Your report explains how the class compared the two puddles.', 'Which fact helps a reader understand the method?', 'We marked each edge with chalk.', 'I wore my new socks.', 'The marks let readers understand how the class saw changes.', 'Monday is my friend’s birthday.'],
    ['A question for next time', 'This time one patch started much larger than the other.', 'What would improve the next comparison?', 'Start with two equal amounts of water.', 'Start without looking at either patch.', 'Equal starting amounts make the changes easier to compare.', 'Give the patches longer names.']
  ]);
  lesson('en-two-views-of-a-play', [
    ['What Leo knew', 1, 'Could Leo read the line?', 'Yes, he could.', 'No, the print was too small.', 'Leo says he could read it. His pause had a different reason.', 'He had no page.'],
    ['Outside and inside', 'I saw Ada hide her face. Ada said, “I was trying not to laugh.”', 'Which detail could another child actually see?', 'Ada hid her face.', 'Ada was thinking of a joke.', 'Her action was visible, but her thoughts were not.', 'Ada forgot her next line.'],
    ['Who tells this part?', 'Rae held up the moon. Tom was the actor. “My arm ached, but I held the moon high.”', 'Who is telling this part?', 'Rae.', 'Tom.', 'The speaker is the person holding the moon.', 'Someone in the audience.'],
    ['A mistaken guess', 'Ben saw Jo stop beside the curtain. He guessed she felt ill. Jo said she was waiting for the bell.', 'Why did Jo stop?', 'She was waiting for the bell.', 'She felt ill.', 'Jo explains her own reason.', 'Ben asked her to sing.'],
    ['Change the viewpoint', 'An actor says, “I could not hear the music behind me.”', 'Which line keeps the actor’s meaning?', 'From the stage, the music was too quiet for me.', 'The audience did not like the music.', 'Stay with what the actor heard.', 'Nobody played any music at all.'],
    ['Two true reports', 'On stage, Su saw bright lamps. From the back row, Dad saw the whole room.', 'Why are their reports different?', 'They looked from different places.', 'One of them must be wrong.', 'A different position gives a different view.', 'Only Dad saw the play.'],
    ['Use the right speaker', 'The helper said, “I turned the light on.” Ana said, “Then I could find my hat.”', 'Who found the hat?', 'Ana.', 'The helper.', 'Ana tells what happened after the light came on.', 'Both children together.'],
    ['Write what you know', 'Your partner whispers, “I dropped a spoon on purpose for the joke.” The audience gasps.', 'Which sentence uses the partner’s viewpoint?', 'I meant the spoon to fall.', 'We thought the actor had made a mistake.', 'The partner knows the drop was planned.', 'We heard something from our seats.']
  ]);
  lesson('en-a-small-first-step', [
    ['A safe audience', 0, 'Who already listens to May at home?', 'Her cat.', 'The whole class.', 'May likes reading to her cat at home.', 'Her new teacher.'],
    ['Read the feeling', 'Zed practised every line, but his hands shook when the visitors sat down.', 'What is Zed most likely feeling?', 'Nervous about the audience.', 'Angry about the chairs.', 'His hands shake as the room fills with people.', 'Bored with the book.'],
    ['Choose a small first step', 'Lili wants to sing but worries about standing in front of everyone.', 'Which offer makes the first try smaller?', 'Sing the first line with me in the empty room.', 'Sing the whole song alone on stage.', 'One line with a friend reduces the pressure.', 'Sing twice as loudly in front of everyone.'],
    ['Ask permission', 'Mo has read one line to a friend. The friend wants to invite a second listener.', 'Which question lets Mo decide?', 'Would you like one more person to listen?', 'Why are you always slow?', 'Mo gets to say yes or wait.', 'Shall I bring everyone in now?'],
    ['A kind response', 'I forgot one word. I feel silly.', 'Which reply helps the reader try again?', 'Take your time. We can try that line together.', 'Nobody else would forget it.', 'The reply offers time and concrete help.', 'Hurry up, we are waiting.'],
    ['Explain the help', 'Pia asks to practise behind the curtain before coming on.', 'Why might this help?', 'She can practise the words without everyone watching.', 'She will never need to speak.', 'The first try has a smaller audience.', 'The curtain will read for her.'],
    ['Notice a small success', 'Jay asked one friend to listen and read the first sentence clearly.', 'Which comment describes what Jay managed?', 'You read one clear sentence to a listener.', 'Now you must read to the whole school.', 'Name the small step that actually happened.', 'You will never feel nervous again.']
  ]);
  lesson('en-empty-chair', [
    ['Jo looks ahead', 1, 'What does Jo want to try next time?', 'Saying the first two lines herself.', 'Giving her part to Ren.', 'The small exchange helps Jo plan a slightly bigger step.', 'Watching from home.'],
    ['A useful question on stage', 'A young actor freezes in a pretend café. Her partner asks, “What would you like to drink?”', 'Why might that question help?', 'It gives her one small thing to answer.', 'It tells her the play has finished.', 'She can respond inside the scene without a long speech.', 'It asks her to start the play again.'],
    ['From the back row', 'I saw Ren move his chair. I could just hear Jo answer him. I could not hear what he asked.', 'Which detail could this narrator report?', 'Ren moved his chair closer.', 'The exact words Ren whispered.', 'The narrator can report the action they saw.', 'What Jo was thinking before she spoke.'],
    ['Show a feeling', 'On Monday Jo chatted with Ren at lunch. On stage, Jo’s hands squeezed the script and her voice was tiny.', 'Which detail best shows her worry on stage?', 'She squeezed the script.', 'She had lunch on Monday.', 'Holding the page tightly is a clue to her feeling.', 'Ren was her friend.'],
    ['Switch the storyteller', 'Jo writes, “Ren sat beside me and I could answer one question.”', 'Which version could Ren tell?', 'I sat beside Jo and heard her answer.', 'Jo sat beside me and asked me to answer her.', 'Keep who sat down and who answered the same.', 'I sat in the back row and missed her answer.'],
    ['Retell the turning point', 'At first Uma was silent. Her partner asked about a bun. Uma answered “A small one, please.”', 'Which event helped the scene move again?', 'A simple question gave Uma a way to answer.', 'The audience left the hall.', 'The answer followed the partner’s easy question.', 'Uma began a long speech by herself.'],
    ['A fair ending', 'After sitting with Ren, Jo spoke one line. She still felt nervous.', 'Which ending fits what happened?', 'Jo took one small step and wanted to practise again.', 'Jo never worried about acting again.', 'Jo made progress, and the text says she still felt nervous.', 'Jo did not speak to anyone.']
  ]);
  lesson('en-two-indoor-tables', [
    ['Places at the table', 1, 'How many places are free now?', 'Three.', 'Two.', 'The message offers two of the three available places.', 'One.'],
    ['Sit and join in', 'Board games: play in a chair. Dance team: perform standing up. Nell wants to sit for the whole activity.', 'Which activity fits?', 'Board games.', 'Dance team.', 'Only the board game lets Nell sit while taking part.', 'Either one.'],
    ['A gift to take away', 'At the colour table, take home your print. At the wall, paint part of a large picture that stays there.', 'Where can Sal make a present to take home?', 'At the colour table.', 'At the wall.', 'The print belongs to its maker.', 'At either place.'],
    ['An indoor partner', 'Word table: play in pairs. Puzzle desk: work alone. Both are indoors. Ari wants a partner.', 'Which detail decides the choice?', 'The word game is played in pairs.', 'Both activities are inside.', 'Working in pairs matches Ari’s wish.', 'Both have tables.'],
    ['Choose a time slot', 'Cut-and-stick runs until three. Paper folding starts at three and ends at four. Jay arrives at 3:15.', 'What can Jay join?', 'Paper folding.', 'Cut-and-stick.', 'Only folding is running after three.', 'Both groups.'],
    ['Give the reason', 'Bea needs a table for three children. The back table seats two. The window table seats four.', 'Which advice explains your choice?', 'Use the window table; it has enough seats.', 'Use the back table; it has two seats.', 'Four places are enough for three children.', 'Choose any table; both have seats.'],
    ['Read a waiting-list note', 'Both clay seats are taken. The drawing table has a free seat now. I can only stay for ten minutes.', 'Which plan works immediately?', 'Start drawing.', 'Take a clay seat straight away.', 'There is a free drawing seat now.', 'Sit in both clay seats.'],
    ['Different wishes', 'Imani likes working quietly. Her brother likes drumming. The music and drawing tables are in different rooms.', 'Which reply checks both children’s wishes?', 'Would you like to draw while he tries the drums?', 'You both like drawing, don’t you?', 'The question recognises different preferences.', 'You must both drum.']
  ]);
  lesson('en-reply-before-friday', [
    ['Date of the game', 0, 'Which day is still the day of the game?', 'Saturday.', 'Thursday.', 'Thursday is for the list; Saturday is for the game.', 'Friday.'],
    ['Read the reply line', 'Our trip is on Sunday. Please reply by Wednesday so we can book the bus.', 'When should the organiser have your answer?', 'By Wednesday.', 'By Sunday evening.', 'By gives the deadline for replying.', 'When the bus arrives.'],
    ['A change of hour', 'First email: Let me know by four. New email: I need your answer by noon instead.', 'Which detail has changed?', 'The time to reply.', 'The day of the activity.', 'Both times concern giving an answer.', 'The place to meet.'],
    ['Still the same friend', 'Tell Ali we still need two tickets. I can collect them on Monday instead of Tuesday.', 'What stays the same?', 'The number of tickets.', 'The collection day.', 'Still applies to two tickets.', 'All the details.'],
    ['A complete update', 'Sewing club: Friday at three. New reply deadline: Tuesday. Old deadline: Thursday.', 'Which message gives the latest plan?', 'Club Friday at three. Reply by Tuesday.', 'Club Tuesday at three. Reply by Friday.', 'Keep the club day apart from the reply deadline.', 'Club Friday at three. Reply by Thursday.'],
    ['Give a reason', 'We need the names before lunch because the coach orders the snacks at one.', 'Why must families reply early?', 'The coach needs a number for the snack order.', 'The activity finishes at one.', 'Knowing the names helps the coach order enough food.', 'Snacks are only for coaches.'],
    ['Reply without guessing', 'The theatre visit is on the 20th. The new note asks for earlier replies but gives no date.', 'Which question gets the missing detail?', 'By which day do you need my answer?', 'Which day is the theatre visit?', 'The visit date is given; the reply date is missing.', 'Is the visit at a theatre?']
  ]);
  lesson('en-rainy-replacement', [
    ['Why reply by lunch?', 1, 'Why does Anya need an answer by Thursday lunchtime?', 'Another family is waiting for the places.', 'The activity has moved to Thursday.', 'She must tell the waiting family that afternoon.', 'The cousins can only come at lunchtime.'],
    ['An indoor match', 'Kite flight: outside with wind. Kite design: inside at a table. We want to work together and stay dry.', 'Which choice fits today?', 'Design kites indoors.', 'Fly kites outside.', 'Designing meets the need to stay dry.', 'Wait outside with the kites.'],
    ['Check two needs', 'Six friends need seats. Corner room seats four for a puzzle; Hall seats eight for a group quiz.', 'Which plan lets everyone sit and take part?', 'The hall quiz.', 'The corner puzzle.', 'Eight seats are enough for all six friends.', 'Four friends only at the puzzle table.'],
    ['Pay attention to “by”', 'Game day: Sunday. To keep the room, send us a number by Friday morning.', 'What must the group do first?', 'Tell the organiser how many will come.', 'Bring everyone to the game on Friday.', 'The organiser needs the number before game day.', 'Collect points on Sunday evening.'],
    ['Explain a choice to the group', 'We planned football. Rain is heavy. The hall has a table game for teams.', 'Which opening explains the new idea?', 'The field is wet, so let’s try the team game inside.', 'We always planned to play at the table.', 'The sentence links the weather and the change.', 'We cannot be a team indoors.'],
    ['A useful last line', 'You have offered a new activity and a time. You still need to know whether your cousin will come.', 'Which line should end the email?', 'Can you tell me if you want a place?', 'I know every seat is taken.', 'A question gives the cousin a clear next step.', 'The new activity has a time.'],
    ['Keep what works', 'The meeting point and time stay the same. Because the garden is wet, the treasure hunt is now inside the house.', 'What should your update change?', 'Where the hunt itself takes place.', 'When the group meets.', 'Only the place of the hunt has changed.', 'Both the meeting point and the time.']
  ]);
  lesson('en-map-a-sound', [
    ['Which part was uncertain?', 0, 'What could the listener not tell?', 'What made the tapping sound.', 'Which side it came from.', 'The sound came from the left, but its maker was hidden.', 'Whether any tapping was heard.'],
    ['Mark the direction', 'I stood at the steps. A bell rang on my right. My map has an arrow for each sound.', 'Which arrow should I draw?', 'An arrow pointing right.', 'An arrow pointing left.', 'The arrow follows the direction of the bell.', 'An arrow pointing behind me.'],
    ['Separate sound and source', 'I heard a squeak behind my back. I did not turn around.', 'Which note is safest?', 'A squeak came from behind me.', 'A mouse squeaked behind my back.', 'Only the sound and direction are known.', 'I saw a rusty gate.'],
    ['Put the listener on the map', 'My dot marks my feet. A star marks the sound. I stood beside the bench.', 'Where should the dot go?', 'Beside the bench.', 'Where I think a bird sat.', 'The dot records the listener’s place.', 'On every sound.'],
    ['An extra clue', 'I heard a ring. Then I saw a child press a bike bell and heard the same ring again.', 'Which detail helps identify the source?', 'Seeing and hearing the bike bell together.', 'The first ring was outdoors.', 'The second time the action and sound matched.', 'The child had a bike basket.'],
    ['Use a question mark', 'The map shows trees to the east. I heard a scratching sound there without seeing its maker.', 'What should a question mark show?', 'An unknown source near the trees.', 'A tree I know fell down.', 'The direction is known but the source is uncertain.', 'The place where I had lunch.'],
    ['Two listeners', 'I faced the door. A tap came from my left. Ben stood in the same place facing the other way.', 'Which detail helps Ben read my map?', 'An arrow showing which way I faced.', 'The colour of my pencil.', 'Left depends on the direction the listener faces.', 'A bigger dot for the same place.'],
    ['Compare two notes', 'Ari wrote “a loud bang near the bin”. Lea wrote “a fox knocked the bin over”. Neither saw what happened.', 'Which note adds an untested guess?', 'Lea’s note.', 'Ari’s note.', 'Lea names a fox without seeing it.', 'Both notes identify a fox.']
  ]);
  lesson('en-write-for-a-new-pupil', [
    ['The reader’s question', 1, 'Which part did the new pupil already understand?', 'How to begin.', 'The best time for every sound.', 'The pupil asks about places and times after saying the start is clear.', 'Who made every sound.'],
    ['Begin a guide', 'Your reader has never made a sound map.', 'Which opening tells the reader what to do first?', 'Stand somewhere safe and listen quietly.', 'My last map had three arrows.', 'A new learner needs an action to start with.', 'Your map is finished now.'],
    ['Add a worked example', 'Draw an arrow in the direction of each sound.', 'Which line shows this instruction in use?', 'I heard a bell on my left, so I drew a left arrow.', 'Sound maps can be fun to make.', 'The writer shows a sound, its direction and a matching mark.', 'Arrows can be red or blue.'],
    ['Make the place useful', 'Listen there at a good time.', 'Which revision helps a pupil new to school?', 'Try the gate after the morning bell.', 'Go there when it is good.', 'It gives a place and a time the reader can find.', 'Find a very good place.'],
    ['Keep the paragraph focused', 'Your paragraph teaches a new pupil how to listen in the garden.', 'Which sentence belongs?', 'Wait quietly beside the tree before drawing.', 'My coat has two large pockets.', 'It helps the reader carry out the garden activity.', 'The library sells pencils.'],
    ['Explain a symbol', 'I draw a question mark if I hear a sound but cannot see its source.', 'What does the reader learn?', 'What to mark for an unknown source.', 'Where all the sounds come from.', 'The sentence explains the use of one mark.', 'How to draw a picture of a bird.'],
    ['A final reread', 'Draft: In the playground at noon I heard bouncing near the wall. That was my sound map.', 'What would most help someone make their own map?', 'An instruction to mark where they stood and listened.', 'Another sentence saying it was noon.', 'A new pupil needs a method as well as an example.', 'The writer’s favourite game.']
  ]);
  lesson('en-minute-of-quiet', [
    ['Check a guess', 1, 'What made the new pupil change an idea about the trolley?', 'The cook explained when it was used.', 'It went past every hour on Friday.', 'Missing the trolley and asking the cook supplied new evidence.', 'The map showed a different kitchen.'],
    ['Compare two attempts', 'On Tuesday the group talked while walking and listed two sounds. On Wednesday they listened in silence and listed seven.', 'Which detail supports listening quietly?', 'They noticed more sounds on Wednesday.', 'They walked on a Tuesday.', 'Compare what they recorded on the two days.', 'Wednesday comes after Tuesday.'],
    ['Say how you know', 'Mei thinks the squeak is the gate. She opens the gate twice and hears the same squeak each time.', 'Which sentence gives evidence for her idea?', 'Opening the gate made the same sound twice.', 'Gates are often green.', 'Mei tested the action and listened for the sound.', 'The garden has a gate.'],
    ['Keep the limits clear', 'I listened by the kitchen for one minute and heard no bell.', 'Which sentence keeps to what I found?', 'I heard no bell during that minute.', 'There is no bell anywhere at school.', 'A minute of listening cannot tell you about all times.', 'The school bell is broken.'],
    ['Choose a stronger example', 'Draft: Listen carefully. You will hear things.', 'Which example makes the advice clearer?', 'When we stopped talking, we heard a soft scrape by the door.', 'Listen carefully because listening is useful.', 'A precise sound and place show what careful listening found.', 'We were at school.'],
    ['A useful change to a map', 'The field sounded quiet at nine but full of voices at lunchtime. Both entries say only “field”.', 'What should the writer add?', 'The time beside each entry.', 'A guess that one listener was wrong.', 'The time helps explain why both reports can be true.', 'The same sound beside both entries.'],
    ['Write a careful ending', 'We heard music on Monday near the hall. We could not tell who was playing.', 'Which ending gives a sensible next step?', 'Next time we can ask who used the hall at that time.', 'The music must be there every Monday.', 'Asking for another piece of evidence can test the idea.', 'We already know the player’s name.']
  ]);
  lesson('primary-2-a2-key', [
    ['Opening time or leaving time?', 0, 'When does the bus actually leave school?', 'At nine.', 'At a quarter to nine.', 'Arrive by a quarter to nine; the bus leaves at nine.', 'At ten.'],
    ['Read the return notice', 'Books go in the blue box when the desk is shut. Ask at the desk when it is open. The desk is closed now.', 'What should you do with your book?', 'Put it in the blue box.', 'Wait at the open desk.', 'The blue box is for returns when the desk is closed.', 'Take a book out of the blue box.'],
    ['Answer the whole message', 'Pat: Shall we look for animal books or comics? Can you meet me after lunch?', 'Which reply answers both questions?', 'Let’s look for comics. Yes, I can come after lunch.', 'Yes, I like books.', 'Pat asked about the books and the meeting time.', 'The library is open today.'],
    ['Choose a helpful subject', 'Your email explains that the reading group has moved from the library garden to the upstairs room.', 'Which subject line helps a friend?', 'New room for reading group', 'Something about a friend', 'The useful change is the new room.', 'The garden yesterday'],
    ['Put the details together', 'Notice: Bring your card to borrow a book. Jo’s message: I will meet you under the clock at two.', 'Which reminder gives all the useful details?', 'Take your card; meet Jo under the clock at two.', 'Take a book; find Jo at the desk at two.', 'It combines the library rule with Jo’s own plan.', 'Leave your card under the clock.'],
    ['Add the missing answer', 'Questions for your note: Where shall we meet? When? What shall I bring? Draft: Meet me at the library door on Saturday at one.', 'Which extra sentence answers the question left over?', 'Bring your favourite comic so we can swap.', 'Saturday is a good day to meet.', 'The draft already gives the place and time; add what to bring.', 'It is the door beside the library.']
  ]);

  // A started round still needs the exact former source, key and answer order.
  // Each new item names the question, the source a child sees, and the evidence for its key.
  function revise(id, slot, title, materialLabel, material, instruction, key, foils, feedback) {
    const previousStep = courses[id][slot];
    const options = foils.slice();
    options.splice(previousStep.answer, 0, key);
    courses[id][slot] = {title, materialLabel, material, instruction, options, answer: previousStep.answer, feedback, previousStep};
  }

  revise('en-cup-or-bag', 4, 'Two labels fell off', 'Packing labels', 'Drinks go in the cup. Books go in the bag. Pip puts BOOKS on the cup.',
    'Where does Pip need to stick BOOKS?', 'On the bag.', ['On the cup.'], 'The label names what goes inside. The bag holds the books.');
  revise('en-cup-or-bag', 6, 'A turn at the desk', 'Pip and Jo', 'Pip: A bag, please.\nJo: The big one?\nPip points to the little bag.',
    'Finish Pip’s reply to Jo.', 'No, the little one, please.', ['Yes, the big one, please.'], 'Pip points to the little bag, so the answer to “The big one?” is no.');
  revise('en-tap-the-label', 1, 'Mend a torn label', 'At the door', 'We wipe our feet on it. Its label has lost a letter: ma_.',
    'Pick the letter that finishes the floor word.', 't', ['p'], 'We wipe our feet on a mat. M-a-t ends in t.');
  revise('en-tap-the-label', 3, 'Off to the wall', 'Two labels', 'MAT is on the floor. Change the last letter to p. Hang the new label on the wall.',
    'What belongs under the new label?', 'A map.', ['A mat.'], 'The first two sounds stay the same. A final p makes map.');
  revise('en-garden-shed', 1, 'A seed needs a home', 'The shelf', 'The shelf has a peg and a pot. Jo needs something that holds soil.',
    'Read the tag Jo should reach for.', 'POT', ['PEG'], 'A pot holds soil. Read all three letters on its tag.');
  revise('en-garden-shed', 5, 'A mix-up at the shed', 'Meg’s note', 'Meg writes, “A pen, please.” Tom brings a peg.',
    'How should Tom fix the mix-up?', 'Fetch something to write with.', ['Fetch another clip.'], 'The last letter in pen tells Tom that Meg wants a writing tool.');
  revise('en-hands-before-lunch', 2, 'A place for the apple', 'Snack jobs', 'Put a plate down. Put the apple on it. Sit down last. Jo has just put down the plate.',
    'What is Jo ready to do now?', 'Set the apple on the plate.', ['Sit down to eat.'], 'The plate must hold the apple before Jo sits down.');
  revise('en-hands-before-lunch', 7, 'Wet hands at lunch', 'By the sink', 'WASH → DRY → EAT\nSam has used the soap and water. His hands are still wet.',
    'Point Sam towards the next thing he needs.', 'A towel.', ['A plate.'], 'Drying is between washing and eating on the sign.');
  revise('en-find-a-name-card', 2, 'Two deliveries', 'Desk cards', 'KIT: kite desk. KIM: drum desk.\nA helper has a drum for one child.',
    'Whose name should the helper read on the desk?', 'Kim.', ['Kit.'], 'Kim ends in m. The card puts Kim at the drum desk.');
  revise('en-find-a-name-card', 7, 'One thing to ask for', 'Kit’s desk', 'My pen is here. My chair is here. My red book is gone.',
    'Help Kit ask only for the thing she cannot find.', 'Where is my red book?', ['Where is my pen?'], 'Kit has the pen and the chair. The red book is missing.');
  revise('en-lunch-bell', 2, 'The bell keeper', 'A lunch rule', 'Open the door after the bell. The bell has not rung yet.',
    'A child reaches for the handle. What can you say?', 'Wait for the bell.', ['Open it now.'], 'After tells you to let the bell ring first.');
  revise('en-lunch-bell', 5, 'The helper’s hands', 'Tray jobs', 'Set the cups on the tray. Fill them with water. Carry the tray out.\nThe cups are already full.',
    'Name the job still left for the helper.', 'Carry the tray out.', ['Put water in the cups.'], 'Full cups tell us the filling job is finished.');
  revise('en-draw-one-game', 2, 'Waiting for a second player', 'Game cards', 'Catch: throw to a friend. Hop: jump on one foot.\nPia is alone for now.',
    'A friend is late. How can Pia start playing now?', 'Hop on one foot.', ['Throw to her friend.'], 'Hopping works while Pia is waiting for a partner.');
  revise('en-draw-one-game', 5, 'Count the hands in play', 'A rule for two', 'I roll to you. You stop the ball. Now you roll it back.',
    'Who has the ball just before the return roll?', 'You do.', ['I do.'], 'You stop the first roll, so you have the ball to roll back.');
  revise('en-dry-place-to-play', 2, 'Fix the ticket', 'Rain plan', 'OLD: jump at the gate. NOW: jump in the hall. Bring the same rope.',
    'Cross out just the out-of-date word on the ticket.', 'gate', ['rope'], 'Gate gives the old place. The rope is still needed.');
  revise('en-dry-place-to-play', 5, 'Meet a friend on the way', 'To Liv', 'The field is wet. The game has moved to my porch. You see Liv walking to the field.',
    'Tell Liv where to turn up for the game.', 'Come to my porch.', ['Wait at the field.'], 'The porch is the new meeting spot.');
  revise('en-games-drawer', 2, 'The missing game piece', 'A board-game box', 'Roll the die. Move a piece that many spaces.\nIn the box: a board and two pieces.',
    'What else must the players find before they start?', 'A die.', ['Another board.'], 'The board and pieces are already there. The die gives the number of spaces.');
  revise('en-games-drawer', 6, 'Can Jo say yes?', 'Text to a friend', '“Jo, come and play with me after lunch!” Jo knows the time. She wants to know what they will play.',
    'Write the next line of Jo’s chat.', 'Is it cards or catch?', ['Is it before lunch?'], 'Jo needs the name of the game. She already knows when to meet.');
  revise('en-moon-at-the-door', 3, 'Under the pink moon', 'Jo’s sketch', 'Jo draws grey clouds and a pink moon. Her helper has two pink stickers.',
    'What shape should the helper use for the moon?', 'A round sticker.', ['A cloud-shaped sticker.'], 'The colour is already right. The round sticker gives the moon its shape.');
  revise('en-moon-at-the-door', 5, 'See it through the window', 'Sky labels', 'One label says “a thin moon”. One says “a pink moon”. Jo wants a word about colour.',
    'Read Jo the colour word on her labels.', 'pink', ['thin'], 'Pink names a colour. Thin tells how the moon looks across.');
  revise('en-where-can-i-see', 2, 'The view upstairs', 'A little story', 'Ben wants to see the moon. Downstairs he sees only leaves. Upstairs he looks over the tree.',
    'Why does Ben climb the stairs?', 'To see past the leaves.', ['To find the tree downstairs.'], 'Looking from higher up solves his problem with the leaves.');
  revise('en-where-can-i-see', 4, 'A star at last', 'Noor’s search', 'Noor looks from her room: no stars. She opens the yard gate and points up. “There!”',
    'Where could the last picture show a star?', 'Over the yard.', ['On the floor of her room.'], 'Noor is pointing up after she reaches the gate.');
  revise('en-moon-window', 1, 'The curtain clue', 'At the window', 'May can see the curtain but no sky. She pulls the curtain back. Now moonlight falls on her face.',
    'What changed outside in this story?', 'Nothing has to change outside.', ['The moon has to come indoors.'], 'Opening the curtain changes May’s view of the moon.');
  revise('en-moon-window', 6, 'A title for all three frames', 'Three sky pictures', '1. The moon shines. 2. A cloud covers it. 3. It shines again.',
    'Name the story so the ending belongs in it too.', 'The Moon Comes Back', ['The Moon Stays Hidden'], 'Comes Back fits the final picture as well as the cloud in the middle.');
  revise('en-picnic-packing', 2, 'Look inside the basket', 'Picnic list', 'For the puppy: water and a bowl. For the rabbit: a carrot. The bowl and carrot are already in the basket.',
    'Pack the one thing the puppy still needs.', 'Water.', ['A carrot.'], 'The bowl is ready for the puppy. The carrot belongs to another visitor.');
  revise('en-picnic-packing', 8, 'Before you offer help', 'At the picnic', 'A friend holds an empty plate. You have grapes and bread. You do not know which food she wants.',
    'Let your friend choose her food.', 'Would you like grapes or bread?', ['Here are your grapes.'], 'The question lets your friend tell you her choice.');
  revise('en-hat-in-three-scenes', 2, 'How the red hat got up there', 'Story pictures', 'First Lee wears a red hat. In the last picture he takes it off a branch.',
    'Pick a middle picture that joins the other two.', 'The wind blows the hat into a tree.', ['Lee buys a hat in a shop.'], 'The wind explains how the hat moved from Lee’s head to the branch.');
  revise('en-hat-in-three-scenes', 7, 'Read the last frame', 'Behind the log', 'A hat rolls behind a log. Bo cannot see it. He walks round the log and smiles.',
    'What can Bo probably say now?', 'Here is my hat!', ['The hat is on my head again already.'], 'Bo has found it. The story has not said that he has put it back on.');
  revise('en-visitor-with-a-bowl', 3, 'The last frame at supper', 'Puppy’s supper', 'Nia fills a bowl with food. The puppy eats it all.',
    'How should an artist draw the bowl at the end?', 'With no food inside.', ['With all the food still inside.'], 'The words eats it all tell the artist that the bowl is empty.');
  revise('en-visitor-with-a-bowl', 6, 'One visitor throughout', 'Picture story', 'A cat waits by the gate. A child sets out food. Two last pictures are ready.',
    'Finish the strip using the same visitor.', 'The cat eats from the dish.', ['A rabbit runs through the grass.'], 'The waiting cat gives the food in the middle picture a purpose.');
  revise('en-footsteps-to-the-bench', 3, 'Find the middle sign', 'A short walk', 'Start at the pond. Cross the bridge. Stop at the bench.',
    'Put your finger on the place between the start and finish.', 'The bridge.', ['The bench.'], 'You cross the bridge on the way from the pond to the bench.');
  revise('en-footsteps-to-the-bench', 6, 'Turn round at the pond', 'Three stops', 'Walk from the gate to the tree, then to the pond. Turn round and go back.',
    'After leaving the pond, what will you pass first?', 'The tree.', ['The gate.'], 'The return trip reaches the tree before the gate.');
  revise('en-new-place-for-a-clue', 1, 'Where to stick the new pin', 'Two map notes', 'MON: clue under the log. TUE: clue beside the pond.\nIt is Tuesday.',
    'Place a pin on today’s map.', 'Beside the pond.', ['Under the log.'], 'Tuesday is the newer note and names the pond.');
  revise('en-new-place-for-a-clue', 4, 'Keep one good word', 'Edit the sign', 'Yesterday: RED KEY AT GATE. Today the same key is at the shed.',
    'A helper will replace GATE. Can RED stay?', 'Yes, the key is still red.', ['No, the key changed colour too.'], 'Only the place has changed. Colour is still a useful clue.');
  revise('en-chalk-trail', 2, 'Copy the new turn', 'A trail message', 'The old arrow points left. Pip says, “Today take the other turn!”',
    'Where should the new arrow point?', 'To the right.', ['To the left.'], 'The other turn from left is right.');
  revise('en-chalk-trail', 5, 'Tell a friend where to stop', 'A chalk message', 'Cross the bridge. Pass the gate. Stop on the star. Mia writes, “Stop at the gate.”',
    'Repair the last word of Mia’s note.', 'star', ['bridge'], 'The walker passes the gate and stops on the star.');
  revise('en-a-seed-in-a-cup', 2, 'Return the loose picture', 'Seed diary', 'Mon: only soil. Wed: one new leaf. Sat: two leaves.\nA drawing has one leaf.',
    'Where does the loose drawing belong?', 'On Wednesday’s page.', ['On Saturday’s page.'], 'Only the Wednesday entry matches one leaf.');
  revise('en-a-seed-in-a-cup', 3, 'The day with no drawing', 'Our seed book', 'Tue: a white root. Wed: no entry. Thu: a small leaf.',
    'What can we tell a friend about Wednesday?', 'The book does not tell us what we saw.', ['The plant had no root that day.'], 'A missing entry tells us about the record. It does not prove the root was gone.');
  revise('en-a-note-for-the-plant', 2, 'One watering can', 'Plant labels', 'RED: wet soil. BLUE: dry soil. Water only dry soil.',
    'A helper has time for one pot. Send her to the right colour.', 'Blue.', ['Red.'], 'Watering the blue pot follows the rule about dry soil.');
  revise('en-a-note-for-the-plant', 5, 'A reason to wait', 'Message for Jo', 'Finn writes, “Do not water the bean today. I just gave it a drink.”',
    'Why is waiting helpful today?', 'The bean has had water already.', ['The bean never needs water.'], 'Today’s note refers to a recent drink. Tomorrow the pot may be dry again.');
  revise('en-bean-journal', 2, 'Read both dates', 'Green pot', 'Mon: short stem, one leaf. Fri: tall stem, one leaf.',
    'What should Friday’s artist draw taller than before?', 'The stem.', ['The leaf count.'], 'The stem grows taller. There is still just one leaf.');
  revise('en-bean-journal', 5, 'Find an honest caption', 'Two pots on Friday', 'Red pot: two leaves. Blue pot: two leaves. Jo writes, “The red plant has more leaves.”',
    'Correct Jo’s comparison using the two entries.', 'They have the same number of leaves.', ['The blue plant has more leaves.'], 'Both entries say two. Neither plant has more leaves in these records.');
  revise('en-morning-or-afternoon', 2, 'Pick a ticket after lunch', 'Fair board', 'Morning: clay animals. Afternoon: drum circle. Jo has school until lunch.',
    'Jo wants a ticket she can use. Give her one for the…', 'drum circle.', ['clay animals.'], 'Jo can come after lunch, when the drummers meet.');
  revise('en-morning-or-afternoon', 6, 'A smudged time', 'A torn music card', 'Piano club: TWO O’CLOCK. The word after two is covered. Sam needs to know whether to come before or after lunch.',
    'Ask for the part of the time Sam is missing.', 'Is that in the afternoon?', ['Is it piano club?'], 'Sam already knows the activity. The covered words should tell him when to come.');
  revise('en-bring-one-thing', 2, 'The last item for a rainy trip', 'Packing check', 'CUP ✓  PEN ✓  BOOTS □\nThe path is muddy today.',
    'Send the reminder that is still needed.', 'Please pack your boots.', ['Please pack your pen.'], 'The pen has a tick. Boots are the only item left to pack.');
  revise('en-bring-one-thing', 5, 'More than one brush', 'Art trip', 'Tom has two brushes. One has a red handle. The other has a blue one. May needs the blue brush.',
    'Can Tom pack the right brush from this note: “Bring a brush”?', 'He needs the colour as well.', ['He needs a different bag.'], 'Mentioning the blue handle tells Tom which brush May wants.');
  revise('en-saturday-desk', 1, 'Send the map to the right desk', 'A fair map', 'Desk A: tickets. Desk B: maps. A child already has a ticket. She cannot find the music tent.',
    'Where can she ask for help finding the tent?', 'Desk B.', ['Desk A.'], 'A map can show her the way. She already has the ticket sold at Desk A.');
  revise('en-saturday-desk', 3, 'Today’s ticket still works', 'Welcome desk notice', 'Map room shut. Use your map ticket at the tent. No new ticket needed.',
    'A visitor is queuing to buy another map ticket. Help him.', 'Take your ticket to the tent.', ['Buy two tickets for the room.'], 'The old ticket still works. Only the map collection place has changed.');
  revise('primary-1-book-club', 1, 'Keep the right bookmark', 'Two club messages', 'TOM: Friday in Room One.\nTOM LATER: Sorry, Thursday in Room One!',
    'Circle the day on the bookmark before you leave.', 'Thursday.', ['Friday.'], 'Tom corrected the day in his later message.');
  revise('primary-1-book-club', 5, 'Save a trip to the wrong door', 'Club update', 'The desk sign still says HALL. Our new note says LIBRARY. Mina is waiting in the hall.',
    'What should you tell Mina now?', 'Come to the library with me.', ['Wait here by the desk sign.'], 'The note is newer than the sign and gives the current meeting place.');
  revise('primary-1-lost-and-found', 3, 'Help Kim recognise her coat', 'Lost coat rail', 'Two red coats hang together. One has stars. Kim’s has dots.',
    'Add the detail that will help Kim pick out her coat.', 'Look for the dots.', ['Look for red.'], 'Red fits both coats. Only one has the dots Kim needs.');
  revise('primary-1-lost-and-found', 6, 'Where to collect the glove', 'Ben’s note', '“I found your glove at the gate. It is with the desk helper now.”',
    'The owner is about to walk to the gate. Where can she collect the glove?', 'From the desk helper.', ['From the gate.'], 'The gate tells where Ben found it. The helper has it now.');

  revise('en-first-pool-visit', 2, 'Tess’s booking slip', 'Saturday swimming', '9:00 — swimmers who can swim alone. 10:00 — beginners, with a helper. 11:00 — lane practice for teams. Tess has never been in a pool.',
    'Book Tess into a class where someone will stay with her.', 'Ten o’clock.', ['Nine o’clock.', 'Eleven o’clock.'], 'The beginners’ class has a helper. Neither of the other sessions suits a first swim.');
  revise('en-first-pool-visit', 5, 'Leaving the loan desk', 'Cap loans', 'Leave your yellow ticket here when you take a cap. Get your ticket back when you return the cap.',
    'Ali has finished swimming and wants his ticket back. What must he do?', 'Hand the cap back to the helper.', ['Leave another ticket on the desk.', 'Keep the cap for his next visit.'], 'The desk keeps the ticket until the loan cap is returned.');
  revise('en-which-meeting-time', 1, 'Catch up with the coach', 'Team notice', 'Meet the coach at eleven. Change at ten past eleven. Go into the water at twenty past. Bea arrives at eleven fifteen.',
    'When Bea arrives, what should the team already be doing?', 'Getting into their swimming kit.', ['Waiting for the coach to arrive.', 'Swimming their first length.'], 'Eleven fifteen is after changing starts and before the team enters the water.');
  revise('en-which-meeting-time', 6, 'Correct just one clock', 'The coach’s text', '“Our race still starts at ten. Meet me at quarter to ten, not half past nine.”',
    'Which time belongs beside MEET on the new team card?', '9:45', ['9:30', '10:00'], 'Quarter to ten is 9:45. Ten is the race time and 9:30 is the old meeting time.');
  revise('en-pool-passes', 2, 'Stamp Jo’s pass', 'The pass window', 'Seal: any age, before noon. Otter: age eight and up, all day. Ray: age six and up, after two. Jo is seven and comes at three.',
    'There are three passes left. Sell Jo the one she can use now.', 'Ray.', ['Seal.', 'Otter.'], 'Jo meets both rules for Ray. It is too late for Seal, and she is too young for Otter.');
  revise('en-pool-passes', 5, 'The side entrance', 'Pool update', 'Main door shut today. Collect your pass at the window beside the small door. Show it there to enter. Leo has gone straight to the small door.',
    'The helper sends Leo back a few steps. What did he miss?', 'Collecting his pass at the window.', ['Meeting a friend inside.', 'Waiting at the closed main door.'], 'Leo needs a pass before the helper at the small door can let him in.');
  revise('en-three-points-for-a-friend', 1, 'A torn invitation', 'From Noor', '“Let’s plant peas at three. Bring a pot. Meet in the hut behind the hall.” Jo has written down the time and the pot.',
    'What should Jo put in the meeting-place box on her card?', 'The hut.', ['The hall.', 'The pot.'], 'The hall helps Jo find the hut. The group meets inside the hut.');
  revise('en-three-points-for-a-friend', 6, 'Reply to a question about kit', 'Two messages', 'Nell: “Making masks at three sounds fun. Do I need to bring anything?” Kit: “We have paper and glue, but we need string.”',
    'Complete Nell’s reply so the organiser knows she can help.', 'I’ll bring some string.', ['I’ll tell you the time.', 'I’ll bring the paper you asked for.'], 'String is the item the group still needs. Nell already knows the time.');
  revise('en-repair-a-short-note', 2, 'Fix the unclear word', 'A reader’s question', '“Please bring it so we can see in the dark.” Max asks, “Bring what?” The group needs a light.',
    'Replace “it” with words that make the request useful.', 'a torch', ['it tomorrow', 'the same thing'], 'A torch gives Max a name and a reason for the item. The other changes still hide its name.');
  revise('en-repair-a-short-note', 6, 'Who is being invited?', 'Sisters at home', '“Hi Ana, please tell Tess I have a spare seat for her. Can she come to the show?” Ana and Tess read the message together.',
    'Tess asks if the spare seat is hers. What should Ana tell her?', 'Yes. I was asked to give you the invitation.', ['No. The message offers the spare seat to me.', 'Yes. We have both been given spare seats.'], 'The message asks Ana to tell Tess. It offers only one spare seat.');
  revise('en-badge-making', 1, 'One empty line in the invitation', 'Badge club', '“We are making badges at four in the hut. Bring ___ . We have pins and paper, but only one pair of scissors.”',
    'Finish the invitation with the item the club needs more of.', 'your own scissors', ['more paper', 'all the pins'], 'The lack of scissors explains the request. The club already has paper and pins.');
  revise('en-badge-making', 5, 'Make the invitation personal', 'A note for Yas', '“Would you like to make badges with me? Meet by the blue door at four.” Yas loves drawing animals.',
    'Add a line that gives Yas a personal reason to come.', 'Could you help me draw a fox for mine?', ['The blue door is blue.', 'I said four o’clock.'], 'The fox idea connects the invitation to something Yas enjoys.');
  revise('en-shell-in-sequence', 3, 'A footprint disappears', 'A line from a story', 'The water reached the sand. A wave washed over the footprint. Now there is no mark.\n“The footprint vanished ___ a wave washed over it.”',
    'Connect the missing footprint to its cause.', 'because', ['before', 'but'], 'Because tells the reader why the footprint vanished.');
  revise('en-shell-in-sequence', 6, 'A sound from an empty bucket', 'At the beach', 'A wave drops a shell into a bucket. Later Jo picks the bucket up. Something rattles.',
    'Why would a reader expect the rattle?', 'The shell can knock against the bucket.', ['The bucket is still empty.', 'Jo lost the bucket before the wave came.'], 'The earlier event puts the shell inside, so it can rattle when the bucket moves.');
  revise('en-bridge-between-pictures', 2, 'Draw what happened between', 'A ball at the wall', 'First frame: a ball is on a high wall. Last frame: Ana is holding it. In the shed she can see a ladder, a towel and some chalk.',
    'What could an artist draw in the middle to explain how Ana got the ball?', 'Ana climbing the ladder.', ['Ana wiping the wall with a towel.', 'Ana drawing a ball on the ground.'], 'Climbing gives Ana a way to reach the high ball.');
  revise('en-bridge-between-pictures', 5, 'Why did the dog leave?', 'Picnic strip', 'First the dog sits beside the basket. In the last picture the children find it beside an apple at the foot of a hill.',
    'Which event links the dog at the picnic to the dog at the bottom?', 'An apple rolls downhill and the dog chases it.', ['The children close the basket before they eat.', 'The dog stays beside the basket all afternoon.'], 'The rolling apple explains both the dog’s new place and the apple in the last picture.');
  revise('en-shell-picture-story', 3, 'Keep the story flowing', 'Nia’s story', '“Nia picked up a shell. The shell felt rough.” Nia wants to avoid saying “the shell” twice.',
    'Read the new second sentence that still describes the shell.', 'It felt rough.', ['She felt rough.', 'They felt rough.'], 'It points back to one shell. She would point back to Nia.');
  revise('en-shell-picture-story', 6, 'Save the surprise', 'Three frames for one story', 'A boy finds a closed box. Something clicks as he shakes it. Inside is a tiny shell.',
    'A writer wants to keep the surprise until the final frame. Which line can open the story?', 'A small box lay in the sand.', ['The boy knew there was a shell inside.', 'At last he saw the shell.'], 'A closed box introduces the mystery without revealing the ending.');
  revise('en-quiet-room-review', 4, 'Find out what a room must offer', 'At the exhibition', 'Both rooms are quiet. In Fern Room you listen to a story. In Elm Room you draw a card to take home. A visitor says, “I know I want quiet.”',
    'Ask one question that would help you choose between the rooms.', 'Would you like to make something to keep?', ['Do you want a quiet room?', 'Do you want to visit the exhibition?'], 'Only the Elm activity gives the visitor an object to take home. Quiet fits both rooms.');
  revise('en-quiet-room-review', 6, 'A room for both friends', 'Club board', 'Ash Room: sing together. Elm Room: sit and draw while your friend reads. Fern Room: a story that everyone must listen to. One friend wants to draw and the other wants to read.',
    'Where can the friends stay together and do different things?', 'Elm Room.', ['Ash Room.', 'Fern Room.'], 'Elm is the only room that allows both activities at the same time.');
  revise('en-a-sign-that-helps', 2, 'At the fork', 'A visitor’s note', '“I followed the arrow until the path split. Then I saw two more paths but no sign.” The show is past the well, not past the tree.',
    'Choose the line to put where the path splits.', 'Show: follow the path past the well.', ['The show is in this park.', 'Keep walking on a path.'], 'The well distinguishes one branch from the other exactly where the visitor must turn.');
  revise('en-a-sign-that-helps', 5, 'Try the changed arrow', 'Outside the hall', 'Eli got lost at the corner. Jo added an arrow there. Now Jo wants to test the change with a visitor who has never been here.',
    'What could Jo watch for when the next visitor comes?', 'Whether the visitor takes the right turn alone.', ['Whether the visitor likes the paint colour.', 'Whether Eli remembers his second visit.'], 'An independent turn by a new visitor tests whether the new sign gives enough help.');
  revise('en-quiet-exhibition', 2, 'Two needs on one ticket', 'Room guide', 'Bird Room: hear birds through headphones, then draw. Drum Room: join a loud circle. Map Room: read in silence. Mia wants sound and Max needs quiet.',
    'Recommend a room the friends can share.', 'Bird Room.', ['Drum Room.', 'Map Room.'], 'Headphones give Mia sound without making the room noisy for Max.');
  revise('en-quiet-exhibition', 5, 'Find the last landmark', 'Ticket booth directions', '“Go under the green arch. Pass the wall map. The small listening booth is just beyond it.” A visitor is now beside the wall map.',
    'Is the visitor already past the listening booth?', 'No. The booth is just ahead.', ['Yes. The booth is before the arch.', 'Yes. The booth is inside the map.'], 'Beyond the map places the booth a little farther along the route.');
  revise('en-wet-or-dry', 2, 'Caption a photograph', 'At the step', 'The picture shows a wet patch beside a boot. There are no people in the picture. Rin writes, “A child spilled a drink.”',
    'Choose a caption that stays with what the photograph shows.', 'The ground beside the boot looks wet.', ['Someone dropped juice beside the boot.', 'The person wearing the boot fell.'], 'Wet ground and a boot are visible. No cause or person is shown.');
  revise('en-wet-or-dry', 3, 'Read the chalk line twice', 'Two dated pictures', 'On Monday the wet edge touched a chalk line. On Tuesday a dry gap showed between the wet edge and the line.',
    'How did the wet edge move between the two pictures?', 'Farther from the line.', ['Closer to the line.', 'Over the line on both days.'], 'The new dry gap separates the edge from the line it touched before.');
  revise('en-two-cups-in-the-sun', 1, 'Before the timer starts', 'Cup test', 'Two matching cups will stand in different places. One is full of water. The other is only half full.',
    'Change one thing now to make the two later readings easier to compare.', 'Give the cups the same starting level.', ['Put the cups in the same place.', 'Read one cup much later than the other.'], 'Matching the starting levels keeps the difference in place as the thing being investigated.');
  revise('en-two-cups-in-the-sun', 5, 'There is a hole!', 'The garden test', 'One cup in the shade loses water. When Tess lifts it, she sees a wet mark under a tiny hole in its base.',
    'Why should Tess repeat the comparison with a different cup?', 'Water could have escaped through the hole.', ['Shade always makes a hole in a cup.', 'There is no way to compare cups of water.'], 'The leak offers a second reason for the lower level. An undamaged cup removes that problem.');
  revise('en-two-kinds-of-shade', 2, 'Choose a report title', 'Notes at noon', 'Both marks were wet at nine. At noon the mark under the tree was still wet. The mark on the open path was dry.',
    'Name this short report without claiming more than the notes show.', 'A wet mark lasted longer under one tree.', ['All trees stay wet in every season.', 'Both marks were dry by noon.'], 'The notes compare these two places on this occasion. They do not describe every tree.');
  revise('en-two-kinds-of-shade', 4, 'Match a number to its place', 'Drying times', 'Under a bench: still wet at one. On an open step: dry at twelve. Both marks were wet at ten.',
    'A label reads “already dry before one”. Where can the label go?', 'On the open step.', ['Under the bench.', 'On both marks.'], 'The step was dry at twelve. The bench mark was still wet at one.');
  revise('en-two-views-of-a-play', 1, 'Give the line to its speaker', 'A stage goes dark', 'Lee sits in the audience. Paz holds a torch behind the curtain. Lee sees a dark stage. Paz sees a loose plug.',
    'Who could say “I saw a loose plug” from their own viewpoint?', 'Paz.', ['Lee.', 'Both of them.'], 'Only Paz has a view of the plug behind the curtain.');
  revise('en-two-views-of-a-play', 5, 'Write from behind the drum', 'The drummer’s place', 'Luca plays behind a curtain. He hears the audience clap. He cannot see their faces.',
    'Select a line Luca can put in his own account.', 'I heard clapping after my last beat.', ['I saw everyone smiling at me.', 'Every person liked my drum best.'], 'Luca can report a sound. He cannot see the faces or know every listener’s favourite part.');
  revise('en-a-small-first-step', 2, 'A smaller rehearsal', 'Nell’s plan', 'Nell can read her line alone. She wants to read it to her class one day. A full room feels too hard today.',
    'What could Nell try between reading alone and reading to everyone?', 'Read to one friend she chooses.', ['Give the whole class two extra lines today.', 'Stop practising the line.'], 'One chosen listener makes a small step towards the class performance.');
  revise('en-a-small-first-step', 6, 'Spot a real success', 'Rehearsal diary', 'Mon: Dan whispered one word to his sister. Thu: Dan read the whole line to the same listener.',
    'Which detail could his sister put on a progress card?', 'He read more of the line on Thursday.', ['He performed the whole play.', 'He read to a bigger audience.'], 'The amount he read changed. The listener stayed the same.');
  revise('en-empty-chair', 2, 'Jo hears the bell', 'Backstage account', 'The bell is Jo’s signal to carry on a chair. Ren sits on the chair after Jo brings it out. Jo is still waiting behind the curtain.',
    'At this point in Jo’s account, what is she waiting to hear?', 'Her bell cue.', ['Ren sitting down.', 'The end of the whole play.'], 'The bell happens before Jo moves the chair. Ren cannot sit in it yet.');
  revise('en-empty-chair', 4, 'Let Ren tell it', 'Rewriting a line', 'The helper wrote, “Ren forgot his first line.” Ren is rewriting the story in his own voice.',
    'How would Ren begin that sentence?', 'I forgot my first line.', ['He forgot my first line.', 'We all forgot his first line.'], 'Ren uses I and my to report what happened to him.');
  revise('en-two-indoor-tables', 1, 'A gift today', 'Indoor activities', 'Clay: sit down and make a pot. Collect it next week. Cards: sit down and take your card home now. Games: sit down and leave the game behind. Lee wants a gift for tonight.',
    'Where can Lee leave with a present in his hand?', 'The card table.', ['The clay table.', 'The games table.'], 'All three tables offer seats. Cards are the only gift ready to take home today.');
  revise('en-two-indoor-tables', 4, 'Ten past ten', 'Today’s tables', 'Clay: nine to ten. Paper birds: ten to eleven. Games: eleven to twelve. Kit comes just after ten.',
    'Kit has half an hour now. What can she make or play?', 'Fold a paper bird.', ['Start the clay group.', 'Join the games group now.'], 'At ten past ten clay has finished. Paper birds are open and games have not begun.');
  revise('en-reply-before-friday', 2, 'Move one date back', 'Two short emails', 'Monday: “Reply by Friday. Our match is on Sunday.” Tuesday: “Please reply a day earlier. The match is on the same day.”',
    'Enter the new reply deadline in your calendar.', 'Thursday.', ['Friday.', 'Saturday.'], 'A day earlier than Friday is Thursday. The change only affects the reply.');
  revise('en-reply-before-friday', 3, 'Read Nina’s promise', 'Nina’s reply', '“Thank you for the update. I will send my answer by Thursday. If I can play, I will see you on Sunday.”',
    'Has Nina promised to play on Sunday?', 'She has promised an answer, not a place on the team.', ['She has already said yes to playing.', 'She has already said no to playing.'], 'If I can play leaves the decision open. Thursday is when she promises to answer.');
  revise('en-rainy-replacement', 2, 'Give the deciding reason', 'Rainy-day spaces', 'The hall has space but no chairs. The studio has space and chairs. Two children need to sit down. “Let’s use the studio because…”',
    'Finish the email with a reason that sets the studio apart.', 'it has chairs for the children.', ['it has space, just like the hall.', 'it is raining in the field.'], 'The chairs explain why the studio works better than the other indoor place.');
  revise('en-rainy-replacement', 5, 'Do the friends know what to do?', 'An email to the picnic group', '“The field is wet. Let’s eat in the hall instead. Tell me by two if you can come.” Omar has already packed his lunch.',
    'What does the organiser still need from Omar?', 'An answer before or at two.', ['A different lunch for the hall.', 'A new plan for the field.'], 'Packing lunch does not tell the organiser whether Omar can come.');
  revise('en-map-a-sound', 1, 'Put a careful mark on the map', 'Mo’s sound notes', '“A thud came from the left. Perhaps a ball hit the wall. I could not see it.”',
    'Choose a label Mo can use without guessing the source.', 'Thud on my left.', ['Ball hit the wall.', 'A ball came from my right.'], 'Mo knows the sound and its direction. Perhaps shows he is guessing about the ball.');
  revise('en-map-a-sound', 6, 'A later clue', 'Near the school gate', 'Asha heard a jingle. Then a cyclist came round the corner. The cyclist carried a bag of keys as well as a bicycle bell.',
    'Did seeing the cyclist settle what made the jingle?', 'No. Either the keys or the bell could have made it.', ['Yes. Seeing a bicycle proves it was the bell.', 'Yes. A bag of keys can never make a sound.'], 'The new clue suggests two possible sources. Asha has not checked which one sounded.');
  revise('en-write-for-a-new-pupil', 2, 'Make the library example useful', 'A guide for your first visit', '“Use the return desk by the entrance.” A new reader has a finished comic and wants to know what “return desk” means.',
    'Which example belongs directly after the guide’s first sentence?', 'For example, give your finished comic to the helper there.', ['Some comics have very bright covers.', 'The entrance was painted last summer.'], 'Handing back the comic shows what to do at that desk.');
  revise('en-write-for-a-new-pupil', 5, 'Explain a symbol to the reader', 'The school map', 'A dot marks a water tap. A star marks an office. The new pupil needs to fill a bottle.',
    'Complete the map guide for the new pupil.', 'Look for a dot to find water.', ['Look for a star to fill your bottle.', 'Every mark on this map means water.'], 'The map key matches water with the dot. Knowing this lets the pupil use the guide alone.');
  revise('en-minute-of-quiet', 2, 'Keep the count and the guess separate', 'A minute of notes', '“I heard three taps from the roof. It might have been birds.” A friend wants one detail she can put in a count.',
    'What exactly did the listener count?', 'Three taps.', ['Three birds.', 'Three different roofs.'], 'The number belongs to the sounds. The listener did not see any birds.');
  revise('en-minute-of-quiet', 5, 'A reader tests the map', 'First and second drafts', 'Draft 1 shows a dot beside the steps. A reader asks, “What does the dot mean?” Draft 2 adds the words “dot = tapping sound”.',
    'How does the change help the next reader?', 'The reader can tell what the symbol stands for.', ['The reader can tell who made the sound.', 'The reader learns the exact time it happened.'], 'The new words explain the symbol. They do not identify a speaker or a time.');
  revise('primary-2-a2-key', 1, 'Collect a reserved book', 'From the library', '“Your book is ready. We close on Friday. Please collect it the day before we close.”',
    'When does the librarian expect the reader to come?', 'Thursday.', ['Friday.', 'Saturday.'], 'The day before Friday is Thursday.');
  revise('primary-2-a2-key', 4, 'A useful reply to the librarian', 'A time clash', '“We can hold your book until six. Shall we expect you at four?” May has swimming at four and can get to the library at five.',
    'Which reply gives the librarian the information she asked for?', 'I have swimming at four. May I come at five?', ['Thank you. I enjoy swimming lessons.', 'Can you tell me where the pool is?'], 'May answers the question about four and suggests a time before the book must be collected.');


  function listenAgain(id, slot, title, instruction, key, foil, feedback) {
    const previousStep = courses[id][slot];
    const options = previousStep.answer === 0 ? [key, foil] : [foil, key];
    courses[id][slot] = {...previousStep, title, instruction, options, feedback, previousStep};
  }

  listenAgain('en-cup-or-bag', 1, 'Inside Dot’s cup', 'Which drink did Dot ask for?', 'Milk.', 'Water.', 'Dot says “a cup of milk”. The cup holds the drink.');
  listenAgain('en-cup-or-bag', 5, 'After Sam’s gift', 'What two things does Sam have at the end?', 'A cup and a bag.', 'A hat and a bag.', 'Sam already has a cup. The red bag is added to it.');
  revise('en-cup-or-bag', 2, 'The bag is missing', 'A school note', 'Dot needs a bag for her books. One is under the desk. A hat is on the chair.',
    'Tell Dot where to look for the missing bag.', 'Under the desk.', ['On the chair.'], 'Dot needs the place of her bag. The chair is where the hat lies.');
  revise('en-tap-the-label', 6, 'Two action cards', 'At the desk', 'PAT the cat.\nTAP the drum.\nKim picks up the drum.',
    'Say the first word on Kim’s drum card.', 'Tap.', ['Pat.'], 'T-a-p starts the drum card. P-a-t starts the cat card.');
  revise('en-tap-the-label', 8, 'A seat for Pat', 'On the floor', 'Pat is tired. There is a mat by her feet. She wants a rest.',
    'Which note would help Pat rest?', 'Pat, sit on the mat.', ['Pat, tap the mat.'], 'Sitting lets Pat rest. Tapping the mat means touching it.');
  listenAgain('en-garden-shed', 0, 'The colour makes a difference', 'You have two big bags. Listen for the colour the gardener needs.', 'Red.', 'Blue.', 'The gardener asks for a big red bag. Big is true of both bags.');
  revise('en-hands-before-lunch', 3, 'An upside-down sign', 'At the tap', 'The new sign says DRY, THEN WASH. Mum says, “Try those jobs. Will your hands be dry at the end?”',
    'How would your hands feel after doing the jobs on that sign?', 'Wet.', ['Dry.'], 'Washing is last on this sign. The order should be changed so drying comes last.');
  revise('en-first-pool-visit', 1, 'At the locker room', 'Pool notice', 'OUTDOOR SHOES STAY HERE. Wear your pool shoes beyond the blue line. Mo has put both pairs of shoes in his locker.',
    'Before he crosses the line, what does Mo need to change?', 'Put his pool shoes back on.', ['Put his outdoor shoes back on.', 'Move the locker beyond the blue line.'], 'Only outdoor shoes must stay in the locker. Mo needs the pool pair beyond the line.');
  revise('en-pool-passes', 3, 'A sign with a tiny word', 'Afternoon entry', '“Free for children under eight.” Eve turns eight today. Her brother will turn eight next month.',
    'Does “under eight” include Eve on her birthday?', 'No. Only her brother still meets that rule.', ['Yes. Both children meet it today.', 'No. Neither child meets it.'], 'A child who is eight is no longer under eight. Her brother is still seven.');
  revise('en-quiet-room-review', 1, 'Read past the first sentence', 'Two visitor reviews', 'Ada: “The music room was busy at noon, but quiet when I came back at four.” Bo: “I went only at noon. It was too noisy for me.”',
    'Do Ada and Bo disagree about the room at noon?', 'No. Both noticed noise or crowds then.', ['Yes. Ada says noon was quiet.', 'Yes. Bo says the room got quieter at four.'], 'Ada’s quiet visit happened later. Bo describes only the earlier time.');
  revise('en-quiet-exhibition', 1, 'What does the visitor mean?', 'Outside the listening room', 'Nell says, “I would love to hear the bell again, but the big drums hurt my ears.” Her friend hears only the first half.',
    'What important thing might the friend miss?', 'Nell likes some sounds but wants to avoid loud drums.', ['Nell wants to avoid every sound.', 'Nell is asking for a louder bell.'], 'But adds a limit to Nell’s wish. She wants the bell while avoiding the drums.');
  revise('en-bridge-between-pictures', 1, 'Could the story still happen?', 'A missing frame', 'Picture one: a boat is stuck in reeds. Picture three: the boat floats free. A writer adds a picture of a duck sleeping on the bank.',
    'Why does the sleeping duck leave the story hard to follow?', 'It does not show how the boat got free.', ['It tells us the ending before the start.', 'It shows the boat moving too soon.'], 'Knowing that a duck is asleep gives no link between a stuck boat and a free boat.');
  revise('en-picnic-packing', 1, 'Put the dish by the right guest', 'Picnic list', 'Pup: bowl. Pip: cup. Tess gives the bowl to Pip.',
    'What went wrong when Tess put out the dishes?', 'The bowl went to the wrong guest.', ['The bowl was too small.'], 'The list puts the bowl beside Pup. Pip should get the cup.');
  revise('en-picnic-packing', 4, 'Lunch in a small box', 'Packing with Jo', 'Jo has a plate. Her sandwich is too big for her box. Dad cuts it in half. Now the lid shuts.',
    'Why did Dad cut the sandwich?', 'To fit it in the box.', ['To make room on the plate.'], 'The box could not close before. Two smaller pieces fit.');
  revise('en-footsteps-to-the-bench', 0, 'A sign at the fork', 'Walk with Bo', 'Two paths go round the tree. One goes left and one goes right. The sign only says TURN.',
    'What does the sign still need to tell Bo?', 'Left or right.', ['Walk or turn.'], 'Bo knows to turn. He still needs to choose a side.');
  revise('en-footsteps-to-the-bench', 1, 'Try the shed route', 'A walking card', '“Walk past the shed.” Kim opens the shed door and walks inside.',
    'How can Kim follow the card this time?', 'Walk by the shed and keep going.', ['Go in and shut the door.'], 'Past means to go by the shed. The card does not ask Kim to enter it.');

  return courses;
});
