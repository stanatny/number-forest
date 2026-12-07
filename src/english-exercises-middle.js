/* Additional guided practice for the Grade 3 and Grade 4 workbook. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnglishExercisesMiddle = factory();
})(globalThis, function () {
  'use strict';

  const prompts = {
    detail: 'Which detail is correct?',
    plan: 'Which plan meets the requirements?',
    note: 'Which message gives the reader what they need?',
    order: 'What happened just before this?',
    after: 'What happens next?',
    why: 'What explains the change?',
    meaning: 'What do these words mean here?',
    edit: 'Which change makes the meaning clearer?',
    ask: 'Which question would help most?',
    reply: 'Which reply fits the message?',
    evidence: 'Which detail supports the idea?',
    infer: 'What can you work out from the clues?',
    limit: 'What do we still need to find out?',
    link: 'Which sentence connects the ideas correctly?',
    view: 'Which statement gives the speaker’s view?',
    headline: 'Which heading fits the whole piece?',
    gap: 'Which words fit the gap?',
    compare: 'Which comparison is fair?',
    sound: 'Listen again. Which statement matches what you hear?'
  };
  const labels = {
    detail: 'Field note', plan: 'A new situation', note: 'Message desk', order: 'Story strip',
    after: 'Next step', why: 'Change of plan', meaning: 'Words in context', edit: 'Editing desk',
    ask: 'Interview card', reply: 'Inbox', evidence: 'Evidence file', infer: 'Between the lines',
    limit: 'What we know', link: 'Connecting ideas', view: 'Two points of view', headline: 'News desk',
    gap: 'Word workshop', compare: 'Compare the accounts'
  };
  const courses = {};
  function lesson(id, rows) {
    const seed = Array.from(id).reduce((sum, letter) => sum + letter.codePointAt(0), 0);
    courses[id] = rows.map(([previousRow, question, revision = {}], index) => {
      const [type, title, source, best, other, third, feedback] = previousRow;
      const shift = (seed + index + Math.floor(index / 3)) % 3;
      const rotate = options => options.slice(shift).concat(options.slice(0, shift));
      const previousStep = {
        kind: type === 'sound' ? 'listening' : 'reading', title, instruction: prompts[type],
        options: rotate([best, other, third]), answer: (3 - shift) % 3, feedback
      };
      if (type === 'sound') previousStep.listenFrom = source;
      else { previousStep.material = source; previousStep.materialLabel = labels[type]; }
      return {
        ...previousStep, ...revision,
        options: revision.options ? rotate(revision.options) : previousStep.options,
        instruction: question, readQuestion: question, previousStep
      };
    });
  }

  lesson('en-g3-t1-ferry-ticket-note', [
    [
      ['sound','Check the tickets',0,'The speaker already has the tickets.','The friend must buy both tickets.','The blue gate sells tickets.','The speaker says “I have our boat tickets.”'],
      "Who needs to buy the boat tickets?"
    ],
    [
      ['detail','Find the boarding time','River Pier: meet at 8:40. Walk on board at 8:55. Boat leaves at 9:05.','You can step on the boat at 8:55.','The boat sets off at 8:55.','The group meets at 9:05.','Walk on board tells you when passengers get on.'],
      "When and where does Mia expect to see her friend?",
      {
        title: "Under the pier clock",
        materialLabel: "Message and ticket",
        material: "Ferry ticket: Oak Pier, 09:20. Mia’s message: “Meet under the clock at the pier on our ticket. I’ll be there ten minutes before we sail.”",
        options: ["At 09:10 under the clock at Oak Pier.", "At 09:20 on the boat at Oak Pier.", "At 09:30 beside the Oak Pier ticket office."],
        feedback: "Counting back ten minutes gives 09:10. Mia names the clock as the meeting point."
      }
    ],
    [
      ['meaning','Which side of the gate?','Stay just outside the green gate until Rosa comes out to get you.','Wait before going through.','Go straight to the boat.','Look for Rosa on deck.','Rosa will come out, so the friend stays on the street side.'],
      "Where should Rosa’s friend wait until she appears?"
    ],
    [
      ['note','Leave a note on the fridge','Mum needs to meet you before the trip. Meet at noon by the stone steps.','Meet me at the stone steps at twelve.','We have a good trip today.','See you near some steps later.','The note gives Mum both a time and a recognisable meeting place.'],
      "What should the fridge note tell Mum about the meeting?"
    ],
    [
      ['ask','Spot the missing detail','Ollie texts: Meet me at a quarter past two. There are three stops along the river.','Which stop shall I come to?','Is that the same as 2:15?','Shall I bring my blue bottle?','Ollie supplied the time but left the meeting place open.'],
      "What does Ollie’s friend still need to ask before setting out?"
    ],
    [
      ['edit','Make a landmark useful','A sign says WEST DOOR. The other two doors have no signs. Lee writes: Meet me at a door.','Change “a door” to “the door marked WEST”.','Change “meet” to “find”.','Add “It is a nice door.”','A detail the friend can actually see identifies the door.'],
      "How could Lee help a visitor recognise the right door?"
    ],
    [
      ['plan','Arrive in time','It takes ten minutes to walk from the bus stop to the pier. Your friend is waiting at 4:20.','Get off the bus at 4:10.','Start walking at 4:20.','Leave the pier at 4:10.','A ten-minute walk from 4:10 ends at the meeting time.'],
      "What should a passenger do on reaching the closed gate?",
      {
        title: "The guard at the gate",
        materialLabel: "Boarding sign",
        material: "A sign at the gate reads: “Have your ticket ready. The guard will open the gate for you. Once through, follow the blue line down to your boat.”",
        options: ["Show the guard their ticket.", "Follow the blue line to find the guard.", "Open the gate and wait for the ticket check."],
        feedback: "The guard checks tickets on this side of the gate and opens it for passengers."
      }
    ]
  ]);

  lesson('en-g3-t1-ferry-three-replies', [
    [
      ['sound','Listen for a change of day',0,'The picnic will now be on Friday.','The clock must be brought to the picnic.','Friday is the day to buy a drink.','The opening sentence changes the day of the island picnic.'],
      "What has changed about the picnic?"
    ],
    [
      ['detail','Count the requests','Jill writes: Can I bring May? How much is a child ticket? Tell me when you finish.','Jill wants three pieces of information.','Jill is offering three tickets.','Jill has answered when the trip ends.','The last sentence is a request even without a question mark.'],
      "What should Max add to finish his reply to Liz?",
      {
        title: "Liz’s three questions",
        materialLabel: "Message thread",
        material: "Liz writes: “Can I bring my cousin? Is there somewhere for coats? When do you need our names?” Max answers: “He’s welcome. There’s a box under each seat for coats.”",
        options: ["Please send both names by Thursday.", "Your cousin can use the seat beside you.", "The coat boxes are easy to reach."],
        feedback: "Max has already answered the questions about the cousin and the coats. Liz still needs a deadline."
      }
    ],
    [
      ['note','Match each answer','Dan asks what to wear, where to wait and whether he needs lunch.','Wear boots. Wait at Pier B. Lunch is included.','The food was nice. I have new boots.','Pier B is open. We ate there twice.','Each short sentence answers one of Dan’s questions.'],
      "Which reply answers all of Dan’s questions about the trip?"
    ],
    [
      ['ask','Follow up on the picnic bag','Tom asked about a coat, a cup and a map. Rae replies: Bring your coat. I have the map.','Do I need my own cup?','Which coat do you own?','Can you draw another map?','The cup is the only part Rae left unanswered.'],
      "What should Tom ask Rae about before he packs?"
    ],
    [
      ['meaning','Read the invitation carefully','If you would like a seat by the window, please let me know tonight.','Tell the writer tonight if you want that seat.','Sit by the window tonight.','Wait until the journey to choose any seat.','Tonight is the deadline for replying.'],
      "What must you do tonight if you want a window seat?"
    ],
    [
      ['edit','Help the reader match the replies','Ava asks where to get a ticket and where to meet. The answer just says: At the hut and the flag.','Buy your ticket at the hut. Meet me by the flag.','The flag and the hut are both small.','Meet there and get one there.','Two verbs show which place goes with which action.'],
      "What does the ferry notice mean for someone bringing only a bank card?",
      {
        title: "A card at the pier",
        materialLabel: "Ticket-office notice",
        material: "Ticket-office notice: “Card payments only at the desk. Already booked online? Go straight to the green gate and show your booking number. We do not print online tickets here.”",
        options: ["They can buy a ticket at the desk. If they booked online, they can go to the gate.", "They must go online before paying by card at the desk.", "They must collect a printed ticket before showing their booking number."],
        feedback: "The desk accepts cards for new tickets. An existing booking number works at the gate."
      }
    ],
    [
      ['reply','Explain an uncertain answer','Can you bring your brother? Do we need coins? Dad has not decided about Ben. The lockers take coins.','I’ll ask Dad about Ben. Bring coins for the lockers.','Yes, Ben will be there. The lockers are free.','Maybe. See you on board.','The reply answers what is known and explains what still needs checking.'],
      "How can you reply about both Ben and the lockers?"
    ]
  ]);

  lesson('en-g3-t1-ferry', [
    [
      ['sound','Work out why eleven was rejected',0,'That crossing would arrive too late for the walk.','The guide cannot work on Sundays.','The office refused to exchange tickets.','The caller considered eleven but realised the group would miss the island walk.'],
      "Why did the caller decide against the eleven o’clock crossing?"
    ],
    [
      ['detail','Read the latest update','8:00 board: use Pier 1. 8:20 announcement: Pier 1 is closed; walk to Pier 3. Departure still 9:00.','Only the pier has changed.','Only the sailing time has changed.','Both the time and the pier have changed.','The later announcement replaces the pier and keeps nine o’clock.'],
      "Who needs to leave North Pier after the update?",
      {
        title: "Two piers, two boats",
        materialLabel: "Departures board",
        material: "8 am board: “North Pier: Moss Island and Little Bay.” 9 am update: “Moss Island passengers, please make your way to East Pier. Little Bay boat as shown.”",
        options: ["People travelling to Moss Island.", "People travelling to Little Bay.", "Everyone booked on a morning boat."],
        feedback: "The update moves the Moss Island sailing and leaves the Little Bay sailing at North Pier."
      }
    ],
    [
      ['meaning','Make sense of instead','We cannot take bikes on this crossing. Hire them on the island instead.','Get bikes after the crossing.','Cancel cycling for the entire day.','Hire a bigger boat for the bikes.','Instead introduces another way to carry out the cycling plan.'],
      "What are cyclists advised to do about bikes on this trip?"
    ],
    [
      ['plan','Catch the return boat','The early return leaves at 3:05. The walk ends at 3:00, twenty minutes from the pier. The next return is 4:10.','Take the 4:10 return.','Book the 3:05 return after the walk.','Walk to the pier for 3:00 after finishing.','The group reaches the pier around 3:20.'],
      "Which return sailing can the walkers actually reach?"
    ],
    [
      ['note','Tell the friend who missed the call','An earlier text said to buy a second ticket. The office has since agreed to stamp the original.','Keep your first ticket and ask for a stamp.','Buy two tickets and keep both.','Throw the old ticket away before you arrive.','The newer information changes what the friend should do.'],
      "What should your friend do with the ticket they already have?"
    ],
    [
      ['ask','Identify the remaining uncertainty','The captain confirms a new boat and time. A poster says the island café closes early on Sundays.','Will the café be open when our boat arrives?','Could we still take the Saturday sailing that was cancelled?','When did we originally plan to sail?','The answer affects whether to pack lunch for the new day.'],
      "What would be useful to check before promising lunch at the café?"
    ],
    [
      ['link','Write a clear explanation','The boat still sailed. The class stayed ashore because the return service was cancelled.','Although the outward boat ran, the class could not get back.','Because the class stayed ashore, both boats ran.','Until the boat sailed, the return service was busy.','Although separates the available outward trip from the missing way home.'],
      "Why is the caller leaving this message?",
      {
        title: "The missed call",
        materialLabel: "Voice message transcript",
        material: "Voice message: “Our boat has been cancelled. I’ve found two places on the eleven o’clock ferry. I’ll wait by its ticket desk. Could you ring me before you leave home?”",
        options: ["To suggest another crossing and arrange to meet.", "To ask a friend to cancel two ferry tickets.", "To explain why the eleven o’clock ferry will be late."],
        feedback: "The cancellation creates a problem. The later ferry and its ticket desk give the friend a new plan."
      }
    ]
  ]);

  lesson('en-g3-t1-bell-stage-order', [
    [
      ['sound','Find the final moment',0,'The stage became visible again.','The lights went out after the torch shone.','The audience left before the torch came on.','At last introduces the moment the audience could see.'],
      "What happened at the very end of the stage sequence?"
    ],
    [
      ['order','Just before the curtain rose','Mara pinned on her badge, checked the clock and raised the curtain.','She checked the clock.','She pinned on the badge.','She bowed to the audience.','The clock check sits directly between the badge and the curtain.'],
      "How should the dancers change their entrance next time?",
      {
        title: "An early entrance",
        materialLabel: "Rehearsal notes",
        material: "The stage manager’s sheet says: “Blue light. Drum. Dancers on.” In rehearsal, the dancers walked on as soon as the light changed. The drummer was still waiting.",
        options: ["Wait for the drum after the blue light.", "Ask for the blue light after they come on.", "Start walking while the drummer waits for the light."],
        feedback: "The blue light cues the drummer. The drum is the dancers’ signal."
      }
    ],
    [
      ['after','Finish the cue sheet','Cue 1: knock twice. Cue 2: wait for a voice. Cue 3: open the door. You have just heard “Come in!”','Open the door.','Knock twice again.','Wait for the first knock.','The voice is the signal for the third action.'],
      "Which cue should the helper follow on hearing the voice?"
    ],
    [
      ['meaning','Read before carefully','Before the fox spoke, the drummer tapped once.','The tap came first.','The fox spoke first.','Nobody tapped until the fox left.','Before places the tap earlier than the speech.'],
      "How do the drummer’s tap and the fox’s speech fit together?"
    ],
    [
      ['gap','Join two actions','The bell rang. ___ the dancers came out.','Then','Tomorrow','Because of','Then can introduce what happened next in the past.'],
      "Which word connects the bell with the dancers’ entrance?"
    ],
    [
      ['detail','Two things at once','While Kit carried the painted tree, Liv held the curtain open.','Liv was holding the curtain as Kit passed.','Kit had to wait until Liv left.','Liv carried the tree after Kit sat down.','While shows that the actions overlapped.'],
      "What was Liv doing as Kit carried the tree?"
    ],
    [
      ['edit','Repair a mixed-up caption','The pictures show an empty chair, an actor sitting down, then the actor standing to sing.','Put “She sat down” between the chair and the song.','Put the song before the empty chair.','Put “She stood up” before she sat down.','The middle caption bridges the empty chair and the song.'],
      "Which caption matches the photograph of the dancers bowing?",
      {
        title: "The final bow",
        materialLabel: "Stage notes",
        material: "Stage notes: “The pianist plays through the whole bow. Stop playing when the dancers have stood up again.”",
        options: ["The dancers bow while the music is playing.", "The dancers bow as soon as the music stops.", "The pianist begins the tune after the dancers bow."],
        feedback: "The instruction to play through the bow puts the music and the bow at the same time."
      }
    ],
    [
      ['note','Help the next stage helper','The lights must go blue after the whistle but before the giant appears.','Whistle → blue lights → giant.','Blue lights → giant → whistle.','Giant → whistle → blue lights.','The two time words place blue lights in the middle.'],
      "Which cue card puts the blue lights in the right place?"
    ]
  ]);

  lesson('en-g3-t1-bell-missing-prop', [
    [
      ['sound','Find what still got played',0,'The last two notes were played with a pencil.','The whole tune was played under the stage.','The last note was left out.','The pencil took the stick’s place for the ending.'],
      "How did the helper finish the musical cue?"
    ],
    [
      ['infer','An empty hook','The pirate reached for the key. The hook was empty. His partner shaped her hand like a key and turned an imaginary lock.','They could continue without finding a real key.','The pirate found the key under the hook.','The stage door was actually locked.','The hand movement let the audience imagine the missing object.'],
      "What did the partner’s hand movement allow the pirates to do?"
    ],
    [
      ['plan','Choose a new sound','The scene needs soft footsteps on dry leaves. The leaf bag has gone. The helper has paper, a metal tray and a whistle.','Gently crush the paper near the microphone.','Blow the whistle once.','Strike the tray as hard as possible.','A gentle crumple makes a rustling sound that fits dry leaves.'],
      "How could the helper recreate the missing leaf sound?"
    ],
    [
      ['link','Show the cause','Lina could not ring the cracked bell. She tapped two spoons.','Since the bell was cracked, Lina used the spoons.','Lina cracked the bell because she heard spoons.','Although she used spoons, the bell had never cracked.','The crack is the problem that leads to the substitute.'],
      "Why did the actor open her umbrella the second time?",
      {
        title: "An umbrella saves the scene",
        materialLabel: "Rehearsal diary",
        material: "Maya closed her umbrella, just as she had practised. Then the paper moon behind Eli fell to pieces. “Open it again in front of him,” whispered the stage helper. Eli gathered the pieces while the audience watched Maya twirl the umbrella.",
        options: ["To give Eli time to clear the broken moon out of sight.", "To show the audience how the paper moon had fallen apart.", "To repeat the end of the scene because Eli had missed his cue."],
        feedback: "The umbrella drew attention to Maya while Eli dealt with an unexpected problem."
      }
    ],
    [
      ['ask','Before borrowing a prop','Jo offers a glass bowl as a drum. The helper has not tried the sound and must keep the bowl safe.','Can we test it gently before the scene?','Shall we keep using the bowl without trying it first?','Can the audience see the bowl from the back?','A gentle test checks suitability while protecting the borrowed object.'],
      "What should the helper ask Jo before using the glass bowl?"
    ],
    [
      ['evidence','Did the substitute work?','The helper shook rice in a jar for rain. As the sound began, the actors opened their umbrellas on time.','The actors recognised their cue.','The helper used nearly the same amount of rice each night.','The actors knew which umbrellas belonged to them.','Responding at the intended moment shows the new cue did its job.'],
      "What do the actors’ umbrellas tell us about the sound effect?"
    ],
    [
      ['edit','Finish the report','The real door buzzer failed. Vic hummed its two notes from the wings. The actor opened the door.','Add how the actor responded to show the fix worked.','Call the real buzzer louder than usual.','Remove the failed buzzer from the story entirely.','A solution makes sense alongside the original problem and the result.'],
      "Which detail tells the stage manager the spoons can replace the block?",
      {
        title: "A sound that carries",
        materialLabel: "Repair log",
        material: "Repair log: “Wooden knocking block split. Tried tapping two spoons together behind the door. From the other side, Ella heard the signal and opened the door on time.”",
        options: ["An actor heard the cue from the far side of the door.", "The block broke before the scene began.", "Both spoons fitted behind the door."],
        feedback: "The effect has to reach the actor at the right moment. Ella’s response tests that."
      }
    ]
  ]);

  lesson('en-g3-t1-bell', [
    [
      ['sound','What does the helper do nowadays?',0,'Checks the string more carefully.','Leaves the paper moon on the floor.','Asks the baker to speak before every scene.','The helper says the string now gets checked twice.'],
      "What does the helper do differently at shows now?"
    ],
    [
      ['order','Find the previous event','A puppet fell sideways. Bea caught it. She made it bow. The children clapped. What happened just before the bow?','Bea caught the puppet.','The children clapped.','The puppet first tipped over.','The catch made the unexpected bow possible.'],
      "Which event set the whole chain in motion?",
      {
        title: "The slipping hat",
        materialLabel: "Interview transcript",
        material: "After the show, Mo says: “They laughed when my hat fell off. It slipped as I bowed. And I only bowed because the music had ended.”",
        options: ["The music stopped.", "Mo’s hat fell.", "The audience laughed."],
        feedback: "Mo gives the story backwards. The music ending prompted the bow that made the hat slip."
      }
    ],
    [
      ['infer','A quiet change in the actor','On Monday Eli covered his ears at the audience’s laugh. At the next show he paused after the joke and waited for them.','He has started to welcome their laughter.','He wants to stop telling the joke.','He thinks nobody heard him.','This time Eli deliberately leaves room for the audience to respond.'],
      "How has Eli’s reaction to the audience changed?"
    ],
    [
      ['edit','Make learning visible','The rehearsal ended with “Pia learned to share the spotlight.” Which ending would show it happening?','Pia stepped aside and held the lamp above her partner.','Pia said, “I have learned many things.”','The spotlight at school was yellow.','Her action gives the partner the light the reader saw her keep earlier.'],
      "Which action would show Pia sharing the spotlight?",
      { material: "The rehearsal ended with “Pia learned to share the spotlight.”" }
    ],
    [
      ['meaning','The show went on','The crown tore. Luis held the two pieces above his head and the show went on.','The actors continued despite the accident.','The actors moved to another theatre.','The crown was repaired before anyone acted.','Holding up the pieces kept the scene moving.'],
      "What does the writer mean by “the show went on”?"
    ],
    [
      ['link','Leave the cause intact','A painted window fell. The actor pointed out at the real evening sky, so nobody left the story.','Seeing the real sky gave the actor a way to continue.','The sky fell because the window was painted.','Nobody noticed that it was evening until the show finished.','The window accident and the quick response belong in that order.'],
      "What does Mo’s new habit tell us about the first performance?",
      {
        title: "The paper key",
        materialLabel: "Prop notebook",
        material: "Last week a paper key tore just as Mo tried to unlock the castle. This week he pulls gently on each new key before giving it to the actor.",
        options: ["It taught him to check whether a prop can stand up to use.", "It made him want the actor to open the door more quickly.", "It convinced him to replace the castle with another scene."],
        feedback: "Mo now tests the paper before the scene where the old key tore."
      }
    ]
  ]);

  lesson('en-g3-t1-seeds-pot-label', [
    [
      ['sound','Remember the order at the pot',0,'The grower planted and watered before writing the date.','The grower dated the stick before planting.','The bean grew before the date went on the stick.','The grower introduces writing the date with “Next”.'],
      "When did the grower write the date on the pot?"
    ],
    [
      ['order','Before the first drink','Fill a pot, press a hole, drop the seed in, cover it, then water.','Cover the seed.','Press the hole.','Fill the pot.','Covering is the last action before watering.'],
      "What problem has Kay made for herself?",
      {
        title: "Four blank labels",
        materialLabel: "Potting note",
        material: "Potting note: “Write the plant name on a dry label first. Plant the seed, cover it and push the label into the soil.” Kay planted four different seeds and then reached for four blank labels.",
        options: ["She may no longer know which plant name belongs to each pot.", "She cannot add a label until the seeds have leaves.", "She needs to take the seeds out before she can water them."],
        feedback: "Filling in each label while its seed is known keeps the pots from getting mixed up."
      }
    ],
    [
      ['after','Follow the bean card','Soak overnight. The next morning, drain the beans before putting them on damp cotton. The night is over.','Pour off the soaking water.','Add another night of soaking.','Put dry cotton into the soaking bowl.','Drain means to let the water run away.'],
      "What should happen to the beans the morning after soaking?"
    ],
    [
      ['why','Turn the label round','Ink washed off the top of a label. Bea wrote under the folded flap next time.','The flap protected the writing from water.','The plant could read upside down.','The fold made the soil warmer.','Under the flap, drops cannot land directly on the words.'],
      "Why did Bea write under the flap the next time?"
    ],
    [
      ['edit','How much water?','The class scoop holds one spoonful. The packet says to give exactly two spoonfuls. A label says “Add some water.”','Write “Give two scoops of water.”','Write “Water it well.”','Write “Fill the whole pot.”','Two scoops is a quantity a beginner can repeat.'],
      "A drop has just appeared on the tray. What does the label tell you to do?",
      {
        title: "The first drop",
        materialLabel: "Care label",
        material: "Window-box label: “Add water slowly until the first drop comes out underneath. Leave the box on its tray.”",
        options: ["Stop pouring and leave the box there.", "Empty the box and begin watering again.", "Pour until the tray below is full."],
        feedback: "The first drop underneath marks the point at which to stop."
      }
    ],
    [
      ['meaning','A word on the tray','Keep the cotton damp. If water runs out when you squeeze it, squeeze again.','A little wet, without dripping.','Completely under water.','Dry enough to crack.','The squeeze test explains how damp the cotton should be.'],
      "What does damp mean on the cotton tray card?"
    ],
    [
      ['plan','Choose a useful set of labels','Three pots hold the same kind of pea, planted on different Fridays. You want to compare their ages.','Give each pot its planting date.','Write “pea” only on all three pots.','Give all three pots today’s date.','Dates distinguish batches of the same kind.'],
      "Which labels would let the gardener compare the ages of the peas?"
    ],
    [
      ['note','Tell the absent helper','After watering, empty the saucer so the roots do not sit in water.','Water the pot, then tip out the saucer to protect the roots.','Empty the saucer every time before the jug is full.','Leave water in the saucer to mark the date.','Both the order and the reason are preserved.'],
      "What instruction should the helper get about the saucer?"
    ]
  ]);

  lesson('en-g3-t1-seeds-friendly-guide', [
    [
      ['sound','A job the grower understands',0,'The grower already knows how to water the plant.','The grower needs the school open all weekend.','The grower has forgotten the plant’s name.','The worry begins after the speaker says watering is familiar.'],
      "Which part of plant care is already familiar to the speaker?"
    ],
    [
      ['infer','Find the real worry','“The shoot looks fine. My little brother likes pulling things out to see the roots.”','The grower wants to keep the young plant safe.','The grower cannot recognise a root.','The grower wants to dig up every shoot.','The brother’s habit could damage a healthy shoot.'],
      "What is really worrying the grower about the new shoot?"
    ],
    [
      ['reply','Answer without guessing','“There is a white patch on a leaf. Is it dust? I have only seen it from the door.”','Could you look more closely and describe the patch?','It is definitely dust; throw the pot away.','White leaves always mean the plant is fine.','A closer description supplies evidence before anyone decides.'],
      "How should the garden helper respond to the report of a white patch?"
    ],
    [
      ['detail','Use the care rota','Friday: Ed. Saturday: Jo. Sunday: Noor. Ed is going away after Friday afternoon.','Jo is the first weekend helper.','Ed must return on Sunday.','Noor has both weekend days.','Saturday is the first day after Ed leaves.'],
      "Which piece of advice answers the grower’s actual worry?",
      {
        title: "Labels washed clean",
        materialLabel: "Seed club inbox",
        material: "Seed club inbox: “My two pots are healthy. Last night the ink washed off both labels. I still have the packets with pictures of the leaves. I promised to take the basil, not the mint, to our club.”",
        options: ["Compare the leaves with the pictures on the packets before labelling the pots again.", "Write on both labels in waterproof ink now and choose either pot to take.", "Take both empty seed packets to the club and leave the plants at home."],
        feedback: "The grower needs to identify the basil before relabelling. The packet pictures offer a way to do this."
      }
    ],
    [
      ['ask','Make advice fit the room','A grower asks where to put a pot. The flat has two windows and one stays dark all day.','Which window gets daylight?','Would you prefer a round pot or a square one?','How many packets of seeds do you have left?','The light available matters to choosing a growing place.'],
      "What would you ask before choosing one of the grower’s windows?"
    ],
    [
      ['edit','Use a kind but useful opening','“My first seed still hasn’t come up.” Pat’s packet says shoots may take ten days. Today is day four.','It can take ten days. Shall we mark day ten on your calendar?','You must have done it wrong.','Buy a much larger pot right now.','The packet gives a reassuring reason to wait and a day to check.'],
      "What would be the most useful reply to Pat?",
      {
        title: "Two days of waiting",
        materialLabel: "Message and seed packet",
        material: "Pat’s message: “I planted my beans on Monday. It’s Wednesday and I can’t see anything. Have I done it wrong?” The packet says they usually appear after about a week.",
        options: ["Two days is early. Keep following the packet and check again next week.", "Plant a new bean each morning until you can see a shoot.", "Dig one bean up today to find out how tall it is."],
        feedback: "The packet gives Pat a reason to wait and a sensible time to check again."
      }
    ],
    [
      ['note','Pass on two instructions','The caretaker can visit once on Sunday. The mint needs water only if the soil feels dry.','Please feel the soil on Sunday and water it if it is dry.','Give the mint water every hour.','Keep the window closed on Sunday.','The message states both the visit and the condition for watering.'],
      "What should the Sunday caretaker do about the mint?"
    ]
  ]);

  lesson('en-g3-t1-seeds', [
    [
      ['sound','A feature that stayed',0,'Visitors can still look at pictures of the plants.','Visitors now need to bring photographs.','Visitors can take only one packet for the whole year.','The speaker says the pictures are still up and visitors can return.'],
      "What can visitors still do at the seed exchange?"
    ],
    [
      ['order','Prepare a sharing packet','Cut a small envelope. Count six seeds into it. Fold the top. Write the name across the fold. What comes before folding?','Counting the seeds.','Writing across the fold.','Putting the finished packet away.','Seeds go inside before the top closes.'],
      "Why does the helper record the packet number?",
      {
        title: "At the exchange desk",
        materialLabel: "Exchange rules",
        material: "Exchange desk: “Choose a packet. Tell the helper its number before taking it home. Later we will ask how seeds from each packet grew.”",
        options: ["To connect later growing reports with the right seeds.", "To decide which seeds each visitor is allowed to choose.", "To find out who has been waiting in line the longest."],
        feedback: "The number links the packet taken home to a later report on its seeds."
      }
    ],
    [
      ['meaning','Read a conditional instruction','If no shoots appear by May, ask at the garden desk.','Ask in May only if you are still waiting for shoots.','Ask before planting any seeds.','Remove every shoot in May.','If sets a condition on the advice.'],
      "When does the packet say to contact the garden desk?"
    ],
    [
      ['plan','Pick information for a beginner','A child has one short window box. Peas need something tall to climb. Cress grows on damp cotton.','Start with cress and explain how to wet the cotton.','Offer tall peas without mentioning support.','Hand over an envelope with no growing directions.','The first option matches the space and gives a usable first step.'],
      "What advice best fits the child with the short window box?"
    ],
    [
      ['evidence','Why use pictures of full-grown plants?','One child points to two almost identical brown seeds and asks which one will give yellow flowers.','The seeds look alike before they grow.','The desk contains two envelopes.','The child points with one hand.','Pictures of the grown plants answer a question their seeds cannot.'],
      "Why would pictures help the child choosing seeds for yellow flowers?"
    ],
    [
      ['edit','Make a warning useful','A packet says “Be careful!” Children discover its tiny seeds blow off an open table.','Open the packet indoors, away from wind.','Be very, very careful!','These seeds are really interesting.','The revision gives the reader a specific way to prevent loss.'],
      "Which short notice should the club put on the garden gate?",
      {
        title: "Seeds in the wind",
        materialLabel: "Garden gate",
        material: "Twice the wind blew tiny seeds out of open bags. The club has put a table in the shed where visitors can open packets and tip the seeds into pots.",
        options: ["Bring unopened packets into the shed for planting.", "Leave your planted pots in the shed until spring.", "Ask for a new packet if your garden is windy."],
        feedback: "Keeping packets closed on the way to the shed prevents seeds from blowing out."
      }
    ],
    [
      ['reply','Respond to a second grower','“I can only visit on Mondays. This tray must stay damp every day.”','Could you share the watering with someone who visits midweek?','Water it seven times on Monday.','Keep the tray empty until next month.','A shared rota covers the days the grower cannot visit.'],
      "What could the Monday visitor do about the tray during the week?"
    ]
  ]);

  lesson('en-g3-t1-path-two-visits', [
    [
      ['sound','What happened between visits?',0,'It rained between the two walks.','The path was closed for a week.','The speaker wore new boots on Monday.','The speaker says the second visit followed the rain.'],
      "What happened between the speaker’s visits to the path?"
    ],
    [
      ['compare','Look at the two sketches','Monday sketch: three flat stones above the water. Thursday sketch from the same step: only the tallest stone shows.','More of the stones are covered on Thursday.','Someone took away two stones.','The tallest stone grew taller.','The sketches show a difference in what can be seen; they do not show stones moving.'],
      "What change can you actually see in the two sketches?"
    ],
    [
      ['gap','Signal the earlier visit','___ I walked here, the reeds were short. This morning they reached my elbow.','The first time','Tomorrow when','Until next week','The first time introduces the earlier observation.'],
      "Which picture belongs to the photographer’s last visit?",
      {
        title: "One stem in three photos",
        materialLabel: "Photo notes",
        material: "Three photographs of the same stem lie on a desk: a closed green bud, a dry seed head, an open yellow flower. A note says the photographer visited before flowering, during flowering and after the petals fell.",
        options: ["The dry seed head.", "The closed green bud.", "The open yellow flower."],
        feedback: "The dry head is what remained after the petals had fallen."
      }
    ],
    [
      ['evidence','A busier bridge','Tess writes, “There were more walkers today.” Which notebook entry backs her up?','I counted twelve today and five yesterday at noon.','Today I counted twelve walkers; yesterday I forgot to count.','Yesterday I counted walkers at noon and cyclists at three.','The counts compare walkers at the same time.'],
      "Which notebook entry would back up Tess’s claim about walkers?",
      { material: "Tess writes, “There were more walkers today.”" }
    ],
    [
      ['limit','What the footprints cannot tell you','On Tuesday there were paw prints by the puddle. On Wednesday the puddle and the prints were gone.','Whether the animal also passed on Wednesday.','Whether a puddle was visible on Tuesday.','Whether the Wednesday surface showed prints.','When the surface changes, missing marks do not prove a missing animal.'],
      "What remains uncertain after the puddle disappears?"
    ],
    [
      ['edit','Mark the change precisely','A note says “It looked different.” The writer saw a green bud open into a white flower.','A white flower now stood where the green bud had been.','The path was a path again.','It became a different kind of garden.','The reader can picture the earlier and later stages.'],
      "What change can the walker report from those two visits?",
      {
        title: "The puddle by the post",
        materialLabel: "Field notes",
        material: "Monday’s path note: “Water reaches the red post.” Thursday’s note: “The ground beside the post is dry.” No one visited between those days.",
        options: ["Water was by the post on Monday but was gone by Thursday.", "The water disappeared on Tuesday morning.", "The whole path stayed dry all week."],
        feedback: "The notes establish two observations. They give no time for the change between them."
      }
    ],
    [
      ['note','Warn tomorrow’s walker','The upper path stayed dry both days. On the second visit water covered the low stepping stones.','Take the upper path if the low stones are still under water.','All paths are flooded every day.','The low crossing is always open.','The warning uses the observation while allowing conditions to change.'],
      "What advice about the crossing could tomorrow’s walker use?"
    ]
  ]);

  lesson('en-g3-t1-path-visitor-notes', [
    [
      ['sound','What is already arranged?',0,'The speaker can meet by the pond on Friday.','The speaker has already found a chair.','The speaker wants to swim on Saturday.','The meeting is offered before the question about seating.'],
      "Which part of the visit has the speaker already agreed to?"
    ],
    [
      ['detail','Read the key','Map key: triangle = shelter; circle = bench; star = gate. A triangle stands beside the east gate.','There is cover beside the east gate.','The east gate is drawn as a bench.','Every bench is under a roof.','The triangle marks a shelter.'],
      "Where should Sam’s friend look for him?",
      {
        title: "A triangle in the rain",
        materialLabel: "Map and text",
        material: "Map key: triangle = shelter, square = shop, circle = lookout. Sam texts: “The rain’s getting heavy. Meet me at the triangle; we can wait under its roof.”",
        options: ["At the shelter.", "At the shop.", "At the lookout."],
        feedback: "The triangle in this map key marks the shelter mentioned in Sam’s text."
      }
    ],
    [
      ['plan','Help someone carrying a pram','Oak route: two steps, ten minutes. Mill route: smooth, fifteen minutes. Visitor: I need a route with no steps.','Suggest the Mill route and mention the extra time.','Suggest the fastest route only.','Tell the visitor both routes have steps.','The smooth route meets the visitor’s stated need.'],
      "Which route should the visitor with the pram take?"
    ],
    [
      ['reply','Answer two map questions','“Can we fill our bottles? Where is the tap?” Map: DRINKING WATER beside the small bridge.','Yes. Use the tap beside the small bridge.','Take a map and a pencil.','The river goes under the bridge.','The reply covers both availability and location.'],
      "How should you answer the questions about drinking water?"
    ],
    [
      ['meaning','Which turn?','Pass the first wooden post. Turn left at the next one.','Use the second wooden post.','Turn before reaching any post.','Go left at both posts.','The next one comes after the first post.'],
      "Where is the turn in the instructions about wooden posts?"
    ],
    [
      ['ask','Avoid pointing to the wrong gate','A visitor texts “I’m by the gate.” The map shows a red gate and a green gate on opposite sides of the pond.','Which colour gate can you see?','How deep is the pond?','Did you buy the map today?','The colour tells you which route to give.'],
      "Which instruction would send a wheelchair user off the marked route?",
      {
        title: "A turn by the bench",
        materialLabel: "Visitor card",
        material: "Visitor card: “For a step-free walk to the pool, enter at the east gate. Follow the path to the bench, then turn left. There are steps beside the west gate.”",
        options: ["Turn left as soon as you pass through the east gate.", "Use the east entrance rather than the west entrance.", "Walk as far as the bench before turning."],
        feedback: "The turn comes at the bench, not immediately inside the east gate."
      }
    ],
    [
      ['edit','Make a route work for a first visit','“Go our usual way.” A newcomer has never walked with the class.','Start at the bell and follow the blue arrows.','Walk where everybody already knows.','Go there from here.','A visible starting point and sign work without shared memories.'],
      "Which directions would work for someone new to the walk?"
    ]
  ]);

  lesson('en-g3-t1-path', [
    [
      ['sound','Think about the empty camera',0,'The visitor had hoped to take a picture for the wall.','The visitor went out mainly to meet the ant watcher.','The visitor took a photo of the brother.','The camera belonged to the brother, but the planned photo was for the visitor’s wall.'],
      "What had the visitor originally wanted to do with the camera?"
    ],
    [
      ['infer','An unexpected stop','Nell had planned to race to the lookout. She crouched beside a spider’s web and waved the others on.','Something beside the path became more interesting than arriving first.','Nell was telling everyone to race faster.','The lookout had closed.','Waving the others on lets Nell stay behind to watch.'],
      "Why does Nell let the other walkers go ahead?"
    ],
    [
      ['evidence','A view of a fallen tree','“Clear that tree,” said Ben. Then he spotted tiny holes and watched bees come and go. “Could we move the path instead?”','Ben proposes leaving the tree where it is.','Ben saw that the tree was heavy.','Ben had already dug a new path.','Changing the path would keep the bees’ home in place.'],
      "What made the visitor take back the request?",
      {
        title: "Beetles under bark",
        materialLabel: "Field diary",
        material: "Field diary: “I asked the ranger to clear the old trunk. Then she lifted a loose piece of bark and I saw beetles underneath. I crossed out my request.”",
        options: ["Seeing that animals were using the fallen trunk.", "Finding that the trunk was too heavy to move.", "Hearing that the ranger had already cleared the path."],
        feedback: "The beetles gave the visitor a reason to keep the trunk where it was."
      }
    ],
    [
      ['meaning','An expression about attention','The tiny tracks caught my eye, though I had walked past them all spring.','I noticed the tracks this time.','The tracks hurt my eye.','I made tracks with my shoes.','The speaker contrasts noticing them now with passing them before.'],
      "What has the writer asked the ranger to protect?",
      {
        title: "The reeds beside the nest",
        materialLabel: "Letter to a ranger",
        material: "Ranger’s letter: “Thank you for showing me the nest by the bend. Please leave the reeds around it standing. The reeds blocking the footbridge can still be cut.”",
        options: ["The small patch of reeds around the nest.", "Every reed from the bridge to the bend.", "The footbridge from the reeds growing by it."],
        feedback: "The writer singles out one patch and agrees that reeds at the footbridge can be cut."
      }
    ],
    [
      ['reply','Build on a partner’s concern','“I like the pond-viewing deck, but everyone has to stand up to see.”','Could we add a lower opening as well, so seated visitors can watch?','Yes, everyone should stand for the whole visit.','The deck was built last year.','The suggestion keeps the view and addresses the problem for seated visitors.'],
      "How could the deck be improved for visitors who sit down?"
    ],
    [
      ['compare','Two visitors, one change','Iris wants signs beside every bird nest. Mo says crowds might gather too close. Both want more people to learn about birds.','They share an aim but differ about where to put information.','Mo wants to keep all bird facts secret.','Both want crowds beside every nest.','Mo’s concern is the location and its effect on the birds.'],
      "What do Iris and Mo actually disagree about?"
    ],
    [
      ['headline','A title for the walk','A child came to count ducks, found the water empty and spent the afternoon mapping the insects on the reeds.','A Different Discovery at the Water','The Day the Reeds Disappeared','Proof That Ducks Never Visit','The title captures the change in focus without inventing a cause.'],
      "Which title reflects the child’s unexpected afternoon by the water?"
    ]
  ]);

  lesson('en-g3-t2-notebook-follow-up', [
    [
      ['sound','Find the personal connection',0,'The drawing is connected with a ride the speaker shared with a sister.','A driver drew on every ticket.','The ticket can still be used next week.','The face on the back brings back their first ride together.'],
      "What makes the drawing personal to the speaker?"
    ],
    [
      ['ask','Follow one surprising word','A clock repairer says, “My trickiest customer was a pigeon.”','How did a pigeon become your customer?','What time does your repair shop close?','Do you like your shop?','The follow-up picks up the unexpected word in the answer.'],
      "Which follow-up would explore the repairer’s surprising customer?"
    ],
    [
      ['detail','Separate question and answer','Q: Who first lent you a camera? A: My aunt. She showed me how to wait for a bird to land.','The aunt did two things for the speaker.','The bird belonged to the aunt.','The speaker bought the first camera.','The aunt both lent the camera and taught a technique.'],
      "Which follow-up would help a reporter explore what changed Ali’s mornings?",
      {
        title: "The first train",
        materialLabel: "Reporter’s notebook",
        material: "Asked why he opens the station early, Ali says: “I used to dread the empty platform. Then a passenger began leaving me a drawing on the first train.”",
        options: ["What was in the first drawing you found?", "How much is a single ticket from here?", "At what hour does the station shut?"],
        feedback: "The passenger’s drawings are the new detail linked to Ali’s change of feeling."
      }
    ],
    [
      ['edit','Open up a yes-or-no question','“Was the first jump scary?” You want a story about the moment before the jump.','What do you remember seeing just before you jumped?','Was the jump a jump?','You were scared, weren’t you?','The new wording invites a scene in the speaker’s own words.'],
      "How could the reporter invite the jumper to tell a story?"
    ],
    [
      ['reply','Show that you listened','“I missed my stop because I was drawing the driver’s hat.”','That hat caught your attention. What did it look like?','What time do all buses finish?','I never draw anything at all.','The reply uses a detail the speaker actually introduced.'],
      "Which follow-up picks up the detail about the driver?"
    ],
    [
      ['limit','When an answer is vague','“We met there after the match.” The reporter knows the day and the names but has never heard where “there” was.','The meeting place.','Who the two people were.','Which day they met.','There points to a place that the reader cannot identify yet.'],
      "What fact would most naturally come next in the gardener’s account?",
      {
        title: "An unexpected apple",
        materialLabel: "Interview extract",
        material: "A gardener tells a reporter: “I expected our first apple to grow on the tallest tree. In fact it grew somewhere quite different.”",
        options: ["Where the first apple actually grew.", "How many apples a local shop had sold.", "When the gardener bought a taller ladder."],
        feedback: "The gardener has set an expected place against a surprising one and has yet to name that place."
      }
    ],
    [
      ['why','Follow a different thread','A swimmer is asked about medals but describes the neighbour who taught her to float. The reporter puts the medal list aside.','The answer offers a personal story to explore.','The swimmer has refused to speak.','The reporter has forgotten how to write.','The neighbour is a lead that comes from listening.'],
      "Why does the reporter put aside the list of swimming medals?"
    ],
    [
      ['note','Keep an accurate interview note','“I think the race was in May. I know my cousin ran beside me.”','Month uncertain; cousin definitely ran beside the speaker.','Race definitely in May; cousin possibly watched.','Cousin won the race in June.','The speaker uses different levels of certainty for the two details.'],
      "Which note preserves the difference between a memory and a guess?"
    ]
  ]);

  lesson('en-g3-t2-notebook-headline-clues', [
    [
      ['sound','Notice who used the station',0,'Three children had found a use for the long bench.','The reporter met three train drivers.','The children were waiting for a delayed train.','The bench had become a reading corner for the children.'],
      "What did the station reporter learn about the bench?"
    ],
    [
      ['headline','A surprise in the lost-property box','Six scarves went into the box on Monday. By Friday children had read the name tags and returned five.','Name Tags Bring Five Scarves Home','Every Missing Scarf Found','School Buys Six New Scarves','Five returned scarves is the supported news.'],
      "Which headline reports what happened to the lost scarves?"
    ],
    [
      ['evidence','Test the draft headline','Headline: “Visitors prefer evening tours.” Which finding would support it?','Visitors who tried both tours chose the evening one in a survey.','The first evening tour ended at seven.','An evening guide had a new jacket.','A comparison by visitors gives evidence of preference.'],
      "What evidence would justify the headline about evening tours?",
      { material: "Draft headline: “Visitors prefer evening tours.”" }
    ],
    [
      ['limit','A quick poll','A reporter asked four keen cyclists whether they liked the new bike rack. All four said yes.','What other pupils think of the rack.','How the four cyclists answered.','Whether the reporter spoke to cyclists.','The group leaves other pupils’ opinions open.'],
      "Which line could appear above these poll results?",
      {
        title: "Eight replies at lunchtime",
        materialLabel: "Poll results",
        material: "Music-room poll: Eight regular users replied. Six wanted it open longer and two wanted the present hours. Pupils who did not use the room were not asked.",
        options: ["Most of the regular users who replied want longer hours.", "Three quarters of the school want a longer school day.", "Regular users agree the room should close earlier."],
        feedback: "Six of eight respondents is a majority. The poll concerns these users and the room’s hours."
      }
    ],
    [
      ['edit','Remove an invented fact','“Sick Owl Rescued” is the headline. The ranger says the owl was healthy but trapped in a shed.','Change “Sick Owl” to “Trapped Owl”.','Change “Owl” to “Eagle”.','Add “After a Week of Illness”.','The ranger established a problem with the shed, not the owl’s health.'],
      "How should the owl headline change after the ranger’s report?"
    ],
    [
      ['why','Update the sports page','A draft says “Match Cancelled”. A new notice moves it indoors at the same time.','Readers still need to come, but to a different place.','The original draft is more exciting.','The new notice cancels all indoor games.','A useful headline must reflect the latest arrangement.'],
      "Which headline should the reporter publish?",
      {
        title: "A rumour about the team",
        materialLabel: "Interview transcript",
        material: "A rumour said the team was leaving town. The coach told the school reporter: “Only Tuesday’s match is moving. We are back on our usual pitch on Friday.”",
        options: ["Tuesday Match Moves to Different Pitch", "Town Team Leaves Its Home Ground for Good", "Friday Match Takes Tuesday’s Place"],
        feedback: "Only the place of Tuesday’s match changes; the team returns on Friday."
      }
    ],
    [
      ['compare','Find the responsible wording','Two shops reported fewer paper bags this month after offering baskets. There are twenty shops in town.','Two shops used fewer paper bags.','All shops have stopped using paper.','Baskets always save every shop money.','Only the measured shops and result belong in the claim.'],
      "What can a reporter say about paper bags in this town?"
    ]
  ]);

  lesson('en-g3-t2-notebook', [
    [
      ['sound','Identify a missed opportunity',0,'Reading the next planned question immediately would have missed the boy on the platform.','The driver only wanted to talk about engines.','The boy travelled on the train every Tuesday.','The follow-up about stopping led to the boy’s story.'],
      "What could the reporter have missed by sticking to the planned list?"
    ],
    [
      ['infer','Put two paragraphs together','The first paragraph describes a blank patch on the concert poster. The last shows a new singer signing that same patch.','The empty space has become a place for the new performer.','The poster was thrown away before the concert.','The singer removed all the other names.','The repeated patch links the opening problem to the ending.'],
      "How does the blank patch link the beginning of the article to the end?"
    ],
    [
      ['ask','Get behind a surprising habit','A potter says, “I leave one ugly cup in my window.”','What does keeping that particular cup remind you of?','How many windows are there in town?','Wouldn’t you rather be a singer?','The question explores the potter’s choice.'],
      "Which question would explore the potter’s reason for keeping the cup?"
    ],
    [
      ['edit','Keep the quotation accurate','“I almost gave up after the first race,” said Tala. A report says she gave up racing.','Write that she considered stopping.','Write that she never entered a race.','Write that she stopped before the first race.','Almost distinguishes a thought from the action itself.'],
      "What does the draft get wrong about the volunteer?",
      {
        title: "After the library closes",
        materialLabel: "Transcript and draft",
        material: "Transcript: “I sometimes stay after closing to sort the returns.” Draft: “The volunteer stays late every night to put books away.”",
        options: ["How often the volunteer stays late.", "What the volunteer helps to organise.", "Whether the work happens after closing."],
        feedback: "Sometimes describes occasional work. Every night claims it happens each night."
      }
    ],
    [
      ['evidence','Check a link across notes','Note 1: “I promised my granddad a song.” Note 2: “He recognised the tune at the concert.”','The concert fulfilled an earlier promise.','The grandfather wrote the concert programme.','The singer first heard music at the concert.','The promise in one note explains why the reaction in the other matters.'],
      "What connection do the notes reveal between the promise and the concert?"
    ],
    [
      ['headline','Choose an angle','A baker is asked about selling bread. Instead, she describes teaching a child to read the old family recipe aloud.','A Family Recipe Finds a New Reader','Baker Sells Every Loaf in Town','A Child Opens a Second Bakery','The first title follows the personal story actually told.'],
      "Which fact best explains the choice of wall for the photograph?",
      {
        title: "The band photograph",
        materialLabel: "School news",
        material: "A photo found under the library stairs showed six children with instruments. No one knew who they were until a grandparent recognised her old school band. The photo will now hang outside the music room.",
        options: ["The people in it have been identified as the school band.", "The picture was found inside the school library.", "There are six children in the photograph."],
        feedback: "The school band gives the photograph a direct connection to the music room."
      }
    ],
    [
      ['reply','Invite a correction','You wrote that the coach started playing at eight. Your recording could also say eighteen.','Could you confirm how old you were when you started?','I will print eight because it is shorter.','Could you invent a better age for the story?','Checking with the source resolves a detail the reporter could mishear.'],
      "How can the reporter check the coach’s age without making a guess?"
    ]
  ]);

  lesson('en-g3-t2-sound-map-a-sound', [
    [
      ['sound','Pass or pause?',0,'Walk past the gate without stopping there.','Start at the bench.','Listen below the taps.','The verbs give three different jobs to the taps, gate and bench.'],
      "What should the sound walkers do at the gate?"
    ],
    [
      ['order','Before crossing','Begin by the shed. Pass the drums. Cross the line. Listen at the wall. What comes before the line?','Passing the drums.','Listening at the wall.','Returning to the shed.','The drums are the last landmark on that side of the line.'],
      "What will the walkers do just before crossing the line?",
      { material: "Begin by the shed. Pass the drums. Cross the line. Listen at the wall." }
    ],
    [
      ['after','Follow the second arrow','The arrows read: window → tap → stone → steps. You have just reached the tap.','Go to the stone.','Go back to the window.','Skip straight to the steps.','The stone is next in the marked direction.'],
      "A walker has just reached the lion. What should they do next?",
      {
        title: "Past the stone lion",
        materialLabel: "Route card",
        material: "Guide’s card: “Set off from the red fountain. Keep walking past the stone lion. Turn at the first path after the lion and stop at the clock to listen.”",
        options: ["Pass it and take the next path towards the clock.", "Stop beside it and start recording there.", "Turn back to listen by the fountain."],
        feedback: "The lion identifies where to look for the turn. The listening stop is the clock."
      }
    ],
    [
      ['meaning','Face the right way','With your back to the hall, listen on your left.','Face away from the hall first.','Stand inside the hall facing its door.','Keep turning around as you listen.','The hall fixes which way you face, so left is clear.'],
      "How should a visitor stand before following the instruction about the left?"
    ],
    [
      ['edit','Replace a vague stop','A trail says “Stop over there.” A listener can see a yellow post and three ordinary trees.','Stop beside the yellow post.','Stop where we stopped last week.','Stop when you get somewhere.','A single visible landmark helps a new walker find the stop.'],
      "Which message would help a late walker find the group?",
      {
        title: "Catching up on the walk",
        materialLabel: "Guide’s message",
        material: "An echo walk has two stops, the oak and the old arch. The guide’s message reads: “We’ve finished at the oak. Catch up where your voice bounces back under the stones.”",
        options: ["Wait underneath the old arch.", "Look for the tallest branch at the oak.", "Meet halfway between the tree and the stones."],
        feedback: "The group has already left the oak. The stone roof and the echo identify the arch."
      }
    ],
    [
      ['detail','Read a sound map key','A wavy line means running water; a dot means one short tap. The bridge has three dots beneath it.','Listen for short taps at the bridge.','A stream runs over the bridge.','Walk across the bridge three times.','The dots describe a sound rather than a walking instruction.'],
      "What should visitors listen for where the map shows three dots?"
    ],
    [
      ['plan','Pick a safe listening stop','The first plan puts listeners in a doorway. A marked space beside it lets people hear the same bell.','Use the marked space and leave the doorway clear.','Stay in the doorway until everybody hears it.','Close the doorway to all visitors.','The sound is audible from a place that keeps the route open.'],
      "Where could the group listen without blocking the entrance?"
    ],
    [
      ['note','Direct a late walker','The group has left the garden tap and will wait under the arch after the drum wall.','Walk past the drum wall and meet us under the arch.','Wait at the garden tap until tomorrow.','Stop at the wall and start the whole trail again.','The message names a landmark to pass and the actual meeting point.'],
      "How can a late walker find the group after the garden tap?"
    ]
  ]);

  lesson('en-g3-t2-sound-link-a-route', [
    [
      ['sound','A stop for later',0,'The playground sound depends on equipment that will be available at lunch.','The fountain is locked until lunch.','The group decides to skip every outdoor stop.','The ropes will be unlocked at lunch, so the original stop need not be lost forever.'],
      "Why is the playground stop being saved for later?"
    ],
    [
      ['why','A change by the shed','The bird shelter had been the quiet stop. Work began on its roof, so the guide took the group to the hedge.','Roof work made the intended listening difficult.','The hedge had moved nearer to the shed.','The guide wanted a louder quiet stop.','Work on the roof explains the new location.'],
      "Why did the guide lead the group away from the bird shelter?"
    ],
    [
      ['link','Keep the contrast','The gate bell is easy to hear. The path beside it is too narrow for our whole group.','The bell is clear, but we need a wider place to stand.','The bell is clear because the path is narrow.','The wider the path, the quieter the bell was.','But joins the advantage and the practical difficulty.'],
      "Which version keeps both parts of the trail notice?",
      {
        title: "A different river stop",
        materialLabel: "Trail notice",
        material: "Trail notice: “The old river platform is closed. The bridge is open and you can still hear the water from there.” The guide wants a single sentence showing the difficulty and the good news.",
        options: ["The platform is closed, but you can still hear the river from the bridge.", "The platform is closed because people can hear water on the bridge.", "When the bridge closes, the river platform will open."],
        feedback: "But contrasts the lost platform with a listening place that remains available."
      }
    ],
    [
      ['gap','Explain a new first stop','We tried the piano first. It was being tuned, ___ we listened to the ticking clock instead.','so','unless','before','So introduces the consequence of the tuning.'],
      "Which word links the piano problem to the choice of the clock?"
    ],
    [
      ['limit','Check the substitute','A map shows another fountain behind the greenhouse. It does not say when the water is turned on.','Whether the replacement will make a sound during the walk.','Whether a greenhouse is on the map.','Whether a fountain uses water.','A marked location cannot confirm its operating hours.'],
      "What should the guide check before using the greenhouse fountain?"
    ],
    [
      ['note','Explain the changed order','The lunch bell will interrupt the quiet garden stop at twelve. Move the garden stop to eleven.','Visit the garden at eleven so we can hear it before the bell.','Come at twelve because the garden has gone.','Do not visit the garden on any day.','The new instruction makes the changed time and reason clear.'],
      "Why did the guide move the recording stop upstream?",
      {
        title: "Noise beside the mill",
        materialLabel: "Guide’s notebook",
        material: "Guide’s notes: “We used to stop beside the mill for the stream recording. Since the new machines arrived, even my microphone hardly picks up the water. We’ll stop farther upstream this week.”",
        options: ["The noise at the mill now hides the sound they want.", "The stream has stopped flowing past the mill.", "The group needs to record the new machines from a distance."],
        feedback: "The problem is hearing the stream over the machinery."
      }
    ],
    [
      ['plan','Keep the purpose','A trail promises two contrasting sounds. The drum room closes. The remaining stop is a soft ticking clock.','Add a stop where basketballs hit the floor.','Use another tiny clock in the same room.','Remove the listening part from the walk.','A loud bouncing sound keeps the promised contrast.'],
      "Which new stop would give a contrast to the soft ticking clock?"
    ]
  ]);

  lesson('en-g3-t2-sound', [
    [
      ['sound','The quiet visitor',0,'Someone noticed the silence before hearing the tapping.','The whole group heard the tapping straight away.','The fence was the loudest part of the trail.','The visitor first asked why everyone had gone silent.'],
      "What did the visitor notice before the tapping began?"
    ],
    [
      ['view','Two listeners at a drain','Gus: “No one hears the drip unless we wait.” Em: “That is why it works. It makes us slow down.”','They agree on the wait but attach different value to it.','Em thinks the drip is the loudest sound.','Gus says the drain makes no sound at all.','Both notice the wait; Em treats it as a useful part of listening.'],
      "How do Gus and Em differ in their response to the dripping drain?"
    ],
    [
      ['infer','A visitor’s pencil','During the first bell a guide kept talking. At the second bell the guide lifted a hand. Two children immediately began sketching the sound.','The silent signal left space to notice the bell.','The second bell was necessarily much louder.','Children cannot draw and listen together.','The change in the guide’s signal explains the new opportunity to hear.'],
      "What can the guide learn from the children sketching at the second bell?"
    ],
    [
      ['ask','Invite a joint decision','Your partner likes the busy hall. You like the quiet stairs. The walk can include both.','Which should come first so visitors notice the contrast?','Why are you always wrong about sounds?','Can I choose everything myself?','The question uses both ideas and gives the partner a real decision.'],
      "What do Al and Bea still need to find out?",
      {
        title: "After the playground games",
        materialLabel: "Two walkers",
        material: "Al: “This playground is too loud for my recording.” Bea: “The games finish at four. Shall we try then?” Al: “Yes, if we can finish before the gate closes.”",
        options: ["How long the gate stays open after the games.", "Whether games are being played now.", "Whether Al wants to record the games themselves."],
        feedback: "The suggested quiet time solves the noise problem. Al’s condition depends on the closing time."
      }
    ],
    [
      ['plan','Test an unfamiliar route','A first-time visitor misses a turn when following the printed map; the designer knows the route by heart.','Ask a new walker to try a clearer map without guidance.','Ask the designer to walk it again from memory.','Remove the missing turn from the map.','A new walker tests whether the directions themselves work.'],
      "How could the map designer find out whether the new turn is clear?"
    ],
    [
      ['reply','Keep a useful disagreement','“The ticking stop takes too long for our shortest tour.” The long tour has free time.','Let’s keep it on the long tour and try a quicker stop on the short one.','Both tours must be the same length from now on.','Nobody likes quiet stops, then.','The reply accounts for the time limit without dismissing the stop.'],
      "What does the same dripping sound mean to the two children?",
      {
        title: "What the recording brought back",
        materialLabel: "Club notebook",
        material: "Ina and her older brother Rob played a recording of drops hitting a metal roof. Ina, who had never visited the building, imagined a drum. Rob reached for a photo of their old house: “That’s exactly how my room sounded in winter.”",
        options: ["Ina imagines an instrument; Rob remembers a place he once lived.", "Ina remembers a rainy trip; Rob imagines someone playing music.", "Ina recognises their old home; Rob is unsure what the sound is."],
        feedback: "Ina compares the sound with an instrument. Rob connects it with a home Ina has never visited."
      }
    ]
  ]);

  lesson('en-g3-t2-boats-boat-test', [
    [
      ['sound','Describe the first trial',0,'The boat turned round before the flag was moved.','The boat sank when the flag was removed.','A second flag was added to make it heavier.','The first observation was turning round; moving the flag was the change.'],
      "What happened before the speaker moved the boat’s flag?"
    ],
    [
      ['detail','Read the trial log','Trial A: coin at the front, nose under water. Trial B: same coin in the middle, deck stays dry.','The coin’s position changed.','The coin’s weight doubled.','A new sheet of paper was used.','The log identifies a change of position with the same coin.'],
      "What was changed between the two coin trials?"
    ],
    [
      ['order','Rebuild the repair','Maya noticed a drip, found a tiny gap, folded the edge again and launched the boat. What came before refolding?','Finding the gap.','Launching the boat.','Adding another sailor.','The gap showed her which fold to change.'],
      "What does the second run tell the boat maker?",
      {
        title: "A taped seam",
        materialLabel: "Boat trial log",
        material: "Boat trial log: “First run: water got through the paper seam. Change: covered the seam with tape. Second run: the inside stayed dry.” Other boats had not yet been tested.",
        options: ["The taped seam kept water out in that test.", "The tape made the boat the fastest in the group.", "All paper boats need tape on every edge."],
        feedback: "A dry inside answers the original leak problem for this boat and test."
      }
    ],
    [
      ['gap','Describe a result','I lifted both sides. This time the boat ___ upright until the end.','stayed','stay','staying','The second trial happened in the past, so stayed fits.'],
      "How should the pupil correct the report?",
      {
        title: "Seven seconds longer",
        materialLabel: "Stopwatch record",
        material: "Stopwatch card: before repair, 18 seconds afloat; after repair, 25 seconds afloat. In the report, a pupil writes: “The boat floated for seven seconds after the repair.”",
        options: ["It floated for seven seconds longer after the repair.", "It floated for twenty-five seconds longer after the repair.", "It floated for eighteen seconds on the second run."],
        feedback: "The second run lasted 25 seconds. Seven seconds is the increase over the first run."
      }
    ],
    [
      ['evidence','Support the claim about a leak','The maker says the second fold kept water out longer.','The first boat leaked after ten seconds; the second after a minute.','The second boat was tested for a full minute, but nobody checked when it first leaked.','The second boat carried more coins before it sank.','The times measure how long each boat stayed dry.'],
      "Which record supports the maker’s claim about the second fold?"
    ],
    [
      ['limit','Two changes at once','On the second run, Jay changed the sail and pushed the boat harder. It went farther.','Which change helped it travel farther.','Whether the second run went farther.','Whether the sail was changed.','Two differences leave more than one possible explanation.'],
      "What can Jay’s two runs leave uncertain?"
    ],
    [
      ['edit','Give the reader a useful result','“I moved the mast. It was better.” The boat then stayed upright in the basin.','After I moved the mast, the boat stayed upright.','After I moved something, things changed.','I built a much better thing.','The revision tells the reader what better looked like.'],
      "Which sentence tells the reader what improved after the mast moved?"
    ],
    [
      ['plan','Try a fair third run','To test whether a shorter mast helps a boat turn, there are two similar boats and one fan.','Keep the fan setting fixed and change only the mast length.','Change the mast and switch off the fan.','Use a heavier boat for the short mast.','Keeping the wind and boat alike makes the mast comparison useful.'],
      "How should the sailors use the fan to test the shorter mast?"
    ]
  ]);

  lesson('en-g3-t2-boats-last-line', [
    [
      ['sound','The plan beyond today',0,'The speaker hopes to build another boat with Ruth.','The speaker wants the desk cleared of paper.','Ruth has already won a second race.','Leaving the materials out signals a future activity together.'],
      "What does the sailor hope to do with Ruth later?"
    ],
    [
      ['infer','Read the ribbon','After the last race, Hal untied the winner’s ribbon and put half in Jo’s palm.','Hal wants to share the achievement.','Hal forgot who Jo was.','Hal plans to throw away both pieces.','Giving Jo part of the award shows what winning together means to him.'],
      "What is Hal showing Jo by dividing the winner’s ribbon?"
    ],
    [
      ['edit','Trade an adjective for an action','A lost toy washes up beside Tia. The ending says, “She felt relieved.”','Tia let out the breath she had been holding and hugged it.','Tia experienced a very big emotion.','The toy was an object made in winter.','The breath and hug let readers recognise relief.'],
      "Which action best shows Ella keeping her promise?",
      {
        title: "A scarf at the finish",
        materialLabel: "Story extract",
        material: "Ella’s teammate crossed the finish line looking straight ahead. Ella had promised to let him see the club colours as he passed. A bright scarf lay beside her.",
        options: ["She waved the scarf above her head as he passed.", "She folded the scarf and placed it under her chair.", "She whispered the club’s name while he looked ahead."],
        feedback: "The promise is to show the colours. Waving the bright scarf makes them visible."
      }
    ],
    [
      ['evidence','Which detail earns the ending?','The story ends with Wen waving his rival over to help mend a sail.','Earlier Wen pushed away a tool his rival offered.','Earlier Wen could already repair the sail without help.','Earlier Wen watched the same rival sail past the jetty.','The earlier refusal makes his invitation show a change.'],
      "Which earlier detail would make Wen’s final invitation surprising?"
    ],
    [
      ['meaning','A gesture at the landing','“Your turn,” Ada said, sliding her carefully folded boat towards her little brother.','She is trusting him with something she made.','She would rather test the boat herself before he takes it.','She is asking him to build his own instead.','Sliding it towards him puts her invitation into action.'],
      "What does Ada’s gesture with the folded boat suggest?"
    ],
    [
      ['link','Connect the last line to the opening','The story opens with Tom hiding a failed boat in his desk. At the end he teaches a younger child how to fix that same mistake.','The problem Tom once hid becomes something he can share.','Tom has never made a mistake himself.','The younger child built the first boat for Tom.','The same mistake connects the two scenes in a new way.'],
      "What does the ribbon mean to the storyteller?",
      {
        title: "A marker on the bank",
        materialLabel: "Story ending",
        material: "At my first practice my boat sank by the willow. I left a blue ribbon on a low branch there. Today, as the boat rounded the next bend, I could hardly see the ribbon behind it. I smiled, although the finish was still far ahead.",
        options: ["A reminder that the boat has already gone farther than it did before.", "A prize left for the first sailor who reaches the bend.", "A warning that the race must finish before the willow."],
        feedback: "The ribbon marks where the first attempt ended. Seeing it behind the boat reveals progress before the official finish."
      }
    ],
    [
      ['headline','Title after reading the ending','Nia demands the largest sail. When a small child’s boat tears, she cuts her sail in two, and both boats set off.','Enough Sail for Two','The Race Nobody Started','How to Measure the Deepest Lake','The title follows the last action and its meaning.'],
      "Which title fits Nia’s decision at the end of the race?"
    ]
  ]);

  lesson('en-g3-t2-boats', [
    [
      ['sound','A question readers asked',0,'Readers wanted to know about the owner of the shoes.','Readers wanted the rules of the race rewritten.','Readers thought the medal was lost.','After the new ending they asked who had owned the shoes.'],
      "What did readers want to know about the shoes?"
    ],
    [
      ['infer','A second look at a rival','Mal had called the other crew lucky. Watching them test the same sail four times, he folded his arms, then picked up his own notebook.','Mal is beginning to value the work behind their success.','Mal wants to stop testing boats.','Mal knows the other crew copied his notes.','Picking up the notebook is a response to seeing repeated testing.'],
      "What does Mal’s notebook suggest about his view of the other crew?"
    ],
    [
      ['evidence','Support a change of mind','Which pair of details shows a sailor changing her mind about help?','She refuses the spare rope at first; later she calls the other sailor over.','Her rope is long; her coat is red.','She ties a knot twice; the boat is blue.','The later invitation contrasts with the earlier refusal.'],
      "Which pair of actions would show a sailor changing her mind about help?",
      { material: "The story editor wants two moments: a sailor’s first response to an offer of help and a later action that shows a change." }
    ],
    [
      ['order','Track the evidence and the decision','The boat stuck twice. Noor inspected the keel. She removed a weed caught there. The next run was smooth. What happened before she removed it?','She examined the keel.','The next run finished.','The boat ran smoothly.','Looking below helped Noor find the cause of the sticking.'],
      "Why did Ali choose Jo for the rescue boat?",
      {
        title: "The rescue captain",
        materialLabel: "Diary and event",
        material: "Ali wrote, “Jo just wants a medal.” Halfway through the race, Jo turned back to help a younger sailor. The next week Ali asked her to captain the club rescue boat.",
        options: ["Her decision during the race showed she would put someone else first.", "She had finished the race sooner than the younger sailor.", "She had asked Ali for a job before the race."],
        feedback: "By turning back, Jo gave Ali direct evidence that challenged his first opinion."
      }
    ],
    [
      ['gap','Let the time link work','I thought ours would win ___ I saw the other boats sail into the wind.','until','so that','because of','Until marks the point when the thought changed.'],
      "Which account describes Tom’s response accurately?",
      {
        title: "The last whistle",
        materialLabel: "Official’s account",
        material: "Race official: “The red flag was up while Tom was rowing. He kept going until he heard the whistle. Then he put down both oars.”",
        options: ["Tom stopped rowing after he heard the whistle.", "Tom stopped rowing just before the whistle sounded.", "Tom put down one oar as soon as the flag went up."],
        feedback: "He continued despite the flag and put both oars down after the sound."
      }
    ],
    [
      ['edit','End without explaining twice','The ending reads: “She put the cracked boat beside her prize. She valued both. Both mattered to her.”','End after she puts the boat beside the prize.','Repeat the last sentence in bigger letters.','Replace the action with “She had feelings.”','Placing the two objects together already lets the reader infer their value.'],
      "Where could the writer stop to let the two boats speak for themselves?"
    ],
    [
      ['reply','Give a writer precise advice','A friend’s racing story jumps from “I hated losing” to “I was happy.”','Show me one thing the winner did that changed your feeling.','Explain how many people entered, even if the feeling never changes.','Describe the race in more detail but leave out what followed it.','A moment between the feelings makes the change believable.'],
      "What information would make the change in the racer’s feelings believable?"
    ]
  ]);

  lesson('en-g3-t2-station-short-exhibit', [
    [
      ['sound','How did visitors change the plan?',0,'Their first move was to lift the lid.','They asked for a longer speech first.','They refused to touch the box.','The guide noticed the visitors’ action and revised the introduction.'],
      "What did the visitors actually do first at the exhibit?"
    ],
    [
      ['plan','Let a visitor try a signal','Three buttons light three lamps on a model station. A visitor has one minute.','Ask the visitor to press one button and watch which lamp lights.','List the dates when train lamps were invented.','Tell the visitor that buttons exist.','One action with a visible result fits a short visit.'],
      "How could a child try the model signal during a one-minute visit?"
    ],
    [
      ['detail','Read the label first','Turn the handle slowly. When the red line reaches the window, stop and look inside.','The line tells you when to stop turning.','The window must be removed first.','The handle works only backwards.','The red line is the signal to stop.'],
      "The flag is still up when you leave. What have you forgotten to do?",
      {
        title: "Resetting the signal",
        materialLabel: "Exhibit label",
        material: "Exhibit label: “Turn the handle once and watch the green flag rise. Press the small button to lower the flag for the next visitor.”",
        options: ["Press the small button.", "Turn the handle a second time.", "Hold the green flag while turning."],
        feedback: "The final instruction resets the exhibit so the next visitor can start with the flag down."
      }
    ],
    [
      ['edit','Make an instruction possible','A child writes “Learn the whole station.” The exhibit has a wheel that rings a bell.','Turn the wheel once and listen for the bell.','Find out everything about trains today.','Have an amazing station experience.','A visitor can carry out the action and notice the result.'],
      "What should Finn do differently to get a printed card?",
      {
        title: "A silent postcard press",
        materialLabel: "Visitor instructions",
        material: "Postcard press: “Slide a blank card into the slot. Pull the lever once. Take out your card when the bell rings.” Finn pulled the lever, then slid his card in and heard no bell.",
        options: ["Put the card in before pulling the lever.", "Wait for the bell before putting the card in.", "Take the card out before pulling the lever."],
        feedback: "The card must already be in the press when the lever operates it."
      }
    ],
    [
      ['ask','Invite a prediction','A covered tube rattles when tilted. Before opening it, the guide wants visitors to guess what is inside.','What do you think is rolling inside, and why?','Can you read the answer I just displayed?','What colour is the outside of the tube?','The question connects an observable sound to a possible explanation.'],
      "What could the guide ask before opening the rattling tube?"
    ],
    [
      ['meaning','Understand the limit on a label','You may try the spare handle. Please leave the original behind the glass.','Touch the spare, and keep the original protected.','Open the glass to compare the handles by touch.','Remove both handles before turning either.','The two objects have different rules.'],
      "What is a visitor allowed to handle at this display?"
    ],
    [
      ['reply','Help a shorter child','“I can hear the whistle but I cannot see the light from here.” A marked step is available.','Try the marked step so you can see when the whistle sounds.','Listen harder and you will see it.','You have already heard enough.','The step gives access to the missing visual part of the activity.'],
      "What would help the child see the light as well as hear the whistle?"
    ],
    [
      ['note','Introduce the visitor card','One side shows a shape. Visitors slide it under the lamp to make a shadow on the screen.','Pick a shape and slide it under the lamp. Watch the screen.','The lamp was made in an old factory.','Please leave all the shapes in the drawer.','The introduction gives a first action and tells the visitor where to look.'],
      "How can the visitor use the card to change the shadow?"
    ]
  ]);

  lesson('en-g3-t2-station-readers-letter', [
    [
      ['sound','Why look at the gate at home?',0,'An item in the magazine led the reader to notice a familiar gate.','Someone had drawn on the reader’s magazine.','The reader wanted to repair the station gate.','The page about the old gate made the reader notice similar marks.'],
      "Why did the reader notice the gate differently at home?"
    ],
    [
      ['detail','Mark the notes on a letter','Val wants a date, a time, a meeting point and an idea for rainy weather. “Saturday, two o’clock, outside the shop.”','The wet-weather idea is missing.','The day is missing.','The meeting point is missing.','The three details given leave the fourth note unanswered.'],
      "What does the editor still need from the reply?",
      {
        title: "A drawing for the paper",
        materialLabel: "Editor’s email",
        material: "Editor: “May we print your drawing? Whose name belongs underneath? Where should we send the original?” Reply: “Yes, please use it. It’s my sister’s drawing, so put her name under it.”",
        options: ["An address for returning the original drawing.", "Permission to print a picture in the paper.", "The name of the person who owns the paper."],
        feedback: "The reply gives permission and explains the credit. The editor also asked where to return the original."
      }
    ],
    [
      ['reply','Respond to an offer','“I could draw a map for your magazine if that helps.” The editor needs one by Wednesday.','Yes, please! Could you send it by Wednesday?','I enjoyed drawing your map last week.','Thank you for the map you already sent.','The editor accepts an offer and names the deadline.'],
      "How should the editor reply to the offer of a drawing?"
    ],
    [
      ['note','Explain a decision kindly','A reader suggests printing on both sides. The reverse of each sheet is used for a treasure hunt.','Thanks for the idea. We keep one side clear for the hunt.','We forgot what the paper was for.','Your idea is always useless.','The reply acknowledges the suggestion and explains the practical reason.'],
      "Which reply best keeps the invitation open?",
      {
        title: "An invitation from May",
        materialLabel: "Invitation",
        material: "May invited Bea to visit the exhibit at ten on Saturday. Bea has a swimming lesson then and wants to visit with May at another time.",
        options: ["I have swimming at ten. Would Saturday afternoon work for you?", "I hope you enjoy the exhibit at ten on Saturday.", "I can come at ten if the exhibit has pictures of swimming."],
        feedback: "Bea explains her difficulty and suggests another time to meet May."
      }
    ],
    [
      ['edit','Help the reader follow an email','One paragraph jumps from an invitation to the price, back to the invitation, then to bus times.','Keep the invitation details together, then cover costs and travel.','Remove the price even though the reader asked about it.','Mix up the lines so each paragraph looks different.','Grouping related answers helps the reader find each one.'],
      "How could the writer organise the invitation and travel details?"
    ],
    [
      ['gap','Leave a friendly invitation','If you come next Friday, we ___ show you how we print the front page.','can','did','were','Can describes a possible offer for a future visit.'],
      "Which word completes the offer to demonstrate the printing?"
    ],
    [
      ['ask','Tell the editor what is unclear','The editor writes “Send the picture soon.” You can finish Friday, but the magazine may print on Thursday.','What is the latest day you can use my picture?','Will the magazine have pages?','Can you tell me how old the station is?','The deadline decides whether Friday is useful.'],
      "What does the illustrator need to ask before promising the picture?"
    ]
  ]);

  lesson('en-g3-t2-station', [
    [
      ['sound','Distinguish reaction from expectation',0,'The moving doors interested the visitor more than the painted colours.','The helper thought the visitor disliked the model.','The visitor took photographs of every door.','The visitor explored the way the doors opened and taught somebody else to use them.'],
      "How did the visitor’s experience differ from the expectation about the model?"
    ],
    [
      ['headline','A heading for the article','The smallest item in our exhibition was a bent ticket punch. People queued to hear the pattern of clicks it still made.','The Little Tool People Came to Hear','Why Nobody Stopped at the Ticket Desk','The Day We Sold Our Last Ticket','The title links the object with the reason it drew attention.'],
      "Which title captures the change described in the article?",
      {
        title: "The model’s hidden wheel",
        materialLabel: "Young curator’s notes",
        material: "A child could see the model train but not the wheel behind it. She suggested a mirror. The curator tried one the next morning, and visitors could watch the hidden wheel turn.",
        options: ["A Visitor’s Idea Reveals a Hidden Wheel", "Model Train Gets a New Set of Wheels", "Curator Removes Mirror from Train Display"],
        feedback: "The wheel stayed where it was. A visitor’s suggestion made it visible."
      }
    ],
    [
      ['reply','Answer the editor’s note','The editor asks where to put an audio button and why. Children who cannot reach the top shelf must be able to press it.','Place it on the low rail so visitors can find and use it easily.','Our museum already owns an audio button.','I love listening to things. How about you?','A specific position and a reason answer both parts.'],
      "Where should the editor place the visitor information, and why?"
    ],
    [
      ['evidence','Describe a photo accurately','A photo shows a child with one hand on a lever; a friend is bending towards the model window.','The two children appear to be trying the model together.','The two children built the entire model themselves.','The lever has just broken inside the wall.','Their visible positions support a cautious description of the action.'],
      "Which caption reports only what the photographer could see?",
      {
        title: "A silent photograph",
        materialLabel: "Photo editor",
        material: "A silent photograph shows Jo pointing at a label beside a model. Two children are looking at the same label. The photographer did not hear their conversation.",
        options: ["Jo points at the label as two children look at it.", "Jo explains to two children how the model was made.", "Jo asks two children who wrote the label."],
        feedback: "The pointing and looking are visible. The picture does not establish what anyone said."
      }
    ],
    [
      ['plan','Respect two wishes','Your partner wants a display children can touch. You want the old clock kept safe. An accurate working copy is available.','Put the original behind glass and let visitors test the copy.','Put both clocks behind glass and invite touching.','Take the original to pieces for each visitor.','The idea protects the original while keeping a hands-on activity.'],
      "How can the display satisfy both the collector and the visitors?"
    ]
  ]);

  lesson('primary-3-reply-to-sam', [
    [
      ['sound','Pack for the changed club meeting',0,'Visitors should bring a book they would like to share.','Visitors need their own chairs.','Each member must bring painting tools.','The update distinguishes spare chairs from the book each visitor should bring.'],
      "What should visitors take to the changed club meeting?"
    ],
    [
      ['detail','Combine a sign and a text','Sign: West door shut after 4. Sam: I will arrive at 4:15. The east door stays open until 5.','Sam should use the east door.','Sam can use the west door at 4:15.','Both doors close at four.','The arrival falls between the two closing times.'],
      "What update should you send Sam before the visit?",
      {
        title: "Sam at the entrance",
        materialLabel: "Sign and text",
        material: "Sam texts: “I’ll wait at the main entrance.” A sign there reads: “Main entrance closed for repairs. Enter through the side gate on Hill Road.”",
        options: ["Meet at the Hill Road gate; the main entrance is shut.", "Stay at the main entrance until the side gate shuts.", "Go to Hill Road after we have entered through the main doors."],
        feedback: "The sign replaces the original meeting entrance with an open one and names its road."
      }
    ],
    [
      ['note','Write a useful first sentence','Sam knows the date. He has not heard that the reading circle moved upstairs to Room 6.','On the same day, come upstairs to Room 6.','Thank you for your really nice email.','Did you know that it is Thursday?','The opening gives Sam the change he needs to act on.'],
      "How could Sam be told about the room change in the first sentence?"
    ],
    [
      ['ask','Check access before replying','Sam will bring a friend who cannot use stairs. The map shows a lift but says nothing about repairs.','Is the lift working on the day of the club?','Is Room 6 bigger than Room 5?','Is the library ever open on a Friday morning?','The lift’s current status affects whether the route works.'],
      "What should you check before recommending the upstairs route?"
    ],
    [
      ['link','Explain a detour','The shortcut beside the stage is locked during rehearsal.','Go round the hall because the stage shortcut is locked.','The stage is locked because you went round the hall.','Go round the hall unless there is a hall.','The locked shortcut explains the detour.'],
      "How can you explain why Sam needs to walk around the hall?"
    ],
    [
      ['edit','Replace a confusing ending','“Meet Kim by the steps with the sign. It is red.” You mean Kim is holding a red sign.','Meet Kim by the steps. She will be holding a red sign.','It will be there by it.','Meet the red steps holding Kim.','Giving the sign to Kim removes the uncertainty.'],
      "Which reply lets Sam prepare for both changes?",
      {
        title: "Practice moves indoors",
        materialLabel: "Club notice",
        material: "Sam asks: “Where is practice today? Shall I wear my usual muddy boots?” A club note says practice has moved into the hall and only clean shoes are allowed on its floor.",
        options: ["We’re practising in the hall, so bring clean shoes.", "Your usual boots are fine if you wait just outside the hall.", "Bring clean shoes and meet at our usual outdoor pitch."],
        feedback: "The reply gives the new indoor place and the shoes required there."
      }
    ],
    [
      ['reply','Cover a request for advice','Sam asks which book to share and how long to talk. The club note says two minutes per reader.','Choose one scene you like and tell us about it in two minutes.','Bring any book; I have forgotten about the time.','Tell the entire story until everyone leaves.','The reply combines advice with the club’s time limit.'],
      "Which advice would help Sam prepare a short contribution?"
    ]
  ]);

  lesson('primary-3-b1-preliminary', [
    [
      ['sound','Why did the reporter leave the list alone?',0,'A real story from the cook held the reporter’s attention.','The cook asked for no questions at all.','The editor had written the list in another language.','The first answer was so engaging that the reporter forgot to check the list.'],
      "Why did the reporter stop following the prepared list?"
    ],
    [
      ['infer','Hear a change in confidence','Before the broadcast Ana tapped her notes without looking up. After a listener sent thanks she offered to introduce tomorrow’s guest.','Ana feels readier to take part again.','Ana wants the listener to present instead.','Ana has decided to leave the radio club.','Volunteering for another job is the clue to her changed feeling.'],
      "What does putting the notes face down suggest about the presenter?",
      {
        title: "When the notes go down",
        materialLabel: "Presenter’s journal",
        material: "“My introduction shook on the page as I read it. Then a guest smiled and said, ‘Ask me about my first race.’ A few minutes later, my notes were face down and we were still talking.”",
        options: ["They feel confident enough to continue in their own words.", "They have finished speaking and are waiting to leave.", "They are looking for the part about the guest’s first race."],
        feedback: "They keep talking after putting away the script. The change follows the guest’s encouragement."
      }
    ],
    [
      ['edit','Answer a friend in an email','“Should I join, even though I am shy?” A first draft lists the radio equipment.','Add a small first job the friend could try and explain why.','List the prices of all the microphones.','Copy the same equipment list again.','The friend needs advice about taking part, not an inventory.'],
      "What is missing from the email to the friend who wants to help?"
    ],
    [
      ['meaning','Read the last line twice','“My hands had stopped shaking before the red light went out.”','The speaker became calmer during the broadcast.','The speaker was calm only after going home.','The red light repaired the speaker’s hands.','Before the light went out places the change while the programme was still live.'],
      "Which announcement stays closest to the producer’s note?",
      {
        title: "Next week’s guest",
        materialLabel: "Producer’s note",
        material: "Producer’s note: “Our guest might return next week if her race finishes in time.” The presenter wants to mention this at the end of today’s programme.",
        options: ["She may join us next week, depending on the race.", "She has agreed to join us as soon as next week’s show starts.", "She will return only if she wins the race next week."],
        feedback: "The visit is possible and depends on time. The note says nothing about winning."
      }
    ],
    [
      ['evidence','Support a review of the interview','Mina calls the interview lively. Which detail from her notes would help a reader see why?','The guest beat a rhythm on the desk and asked listeners to echo it.','The guest kept to the six minutes she had been given.','The broadcast used a live microphone at the desk.','The rhythm and invitation show what made it lively.'],
      "Which moment supports the reviewer's claim about involving listeners?",
      { material: "Mina is writing a review for the radio club. Her opening line reads: “Our guest made the interview feel lively.”" }
    ],
    [
      ['reply','Deal with an equipment problem','Leo offers to lend a recorder and asks when to deliver it. Recording begins at noon; you need half an hour to test it.','Thanks! Could you bring it by half past eleven so we can test it?','Thanks for the recorder you gave us yesterday.','Noon is nice; we can test it after recording begins.','The reply accepts the offer and works back from the start time.'],
      "How should the team answer the offer of spare recording equipment?"
    ]
  ]);

  lesson('en-g4-t1-courtyard-count-one-gate', [
    [
      ['sound','Find the counting position',0,'The speaker stood at the garden gate during lunch.','The speaker walked round every gate.','The speaker counted in a classroom before lunch.','The place and time are both named at the beginning.'],
      "Where was the speaker standing, and at what time?"
    ],
    [
      ['detail','Visitors or visits?','Miro went in, came out for his coat and went in again. The gate counter made two marks.','The marks record entries, not two different children.','Two different children must have gone in.','Miro never came out.','One person can account for more than one entry.'],
      "What can the observer safely write beside the number 30?",
      {
        title: "A counter already running",
        materialLabel: "Gate counter",
        material: "When Rosa began her ten-minute turn at the east gate, the counter showed 12 from an earlier shift. She left it running. When her ten minutes ended, the display showed 30.",
        options: ["Eighteen entries during my ten-minute turn.", "Thirty entries during my ten-minute turn.", "Forty-two entries between the start of my turn and the end."],
        feedback: "Twelve entries had already been counted before Rosa arrived. Subtracting those from thirty gives eighteen during her turn."
      }
    ],
    [
      ['edit','Add the counting period','A heading reads: North gate, 17 arrivals. The observer worked from 12:20 to 12:30 only.','North gate: 17 arrivals between 12:20 and 12:30.','Exactly 17 children used the courtyard today.','The north gate was the busiest all week.','The revised sentence keeps the count within the observed time.'],
      "Which heading gives the north-gate tally a useful time limit?"
    ],
    [
      ['compare','Check like against like','North gate: 12 arrivals in ten minutes. South gate: 14 in half an hour.','The two totals cover different lengths of time.','The south gate was certainly busier every minute.','Both observers watched for ten minutes.','Time must be taken into account before comparing how busy the gates were.'],
      "Why is it difficult to compare the two gate totals?"
    ],
    [
      ['gap','Choose the countable noun','We counted the number of ___ through the gate, including people who returned.','entries','minutes','names','An entry is an act of going in and can happen more than once per person.'],
      "Which word describes the tally when the same person can be counted again?"
    ],
    [
      ['limit','What about the others?','Lena counts seven people entering from the hall. Another entrance behind the trees is out of sight.','How many people entered from both places together.','How many Lena saw at the hall entrance.','Whether the trees blocked her view.','The unobserved entrance leaves part of the total unknown.'],
      "What can a count from just one entrance leave unknown?"
    ],
    [
      ['plan','Write a count another child can repeat','A partner wants to repeat Tuesday’s count next week under the same conditions.','Record the gate, start and end times, and what one mark means.','Record only how busy the courtyard felt.','Count only children wearing your favourite colour next time.','Clear conditions let another observer use the same method.'],
      "Which job should tomorrow’s observer take?",
      {
        title: "Another observer tomorrow",
        materialLabel: "Counting log",
        material: "Kai’s log: “East gate, 12:20–12:30. Count anyone entering. Total 14.” Tomorrow the head wants another count that can be compared with Kai’s.",
        options: ["Count people coming in at the east gate over the same ten minutes.", "Count people standing inside the east gate at 12:30.", "Count people coming in or going out of either gate for ten minutes."],
        feedback: "A comparison needs the same gate, direction of travel and time window."
      }
    ]
  ]);

  lesson('en-g4-t1-courtyard-two-voices', [
    [
      ['sound','Place the musician’s report',0,'The report comes from someone practising by the far bench.','The musician checked every seat.','The musician was speaking through a closed window.','From where I sat limits the report to one place.'],
      "Where was the musician when giving this account?"
    ],
    [
      ['compare','Two honest accounts','At the arch, Noor hears every bounce. By the fountain, Dan says the same ball game is almost silent.','Their positions may explain why the same game sounds different.','One of them must have invented the ball game.','Dan’s account proves the arch is quiet.','The listeners describe what reaches two different places.'],
      "How could both witnesses be right about the sound of the game?"
    ],
    [
      ['evidence','A detail from the front row','A reader says children at the front followed the poem easily.','Three front-row children joined in precisely at the repeated line.','The front row was closer to the poet than the last row.','Several children asked afterward for a copy of the poem.','Joining in at the right line gives observable evidence about that row.'],
      "Which sentence could a reporter fairly base on Ana’s account?",
      {
        title: "Beside the drum",
        materialLabel: "Witness account",
        material: "“I sat beside the drum during the show,” Ana wrote. “When the guide explained the game, I could hear the beat but missed her words.”",
        options: ["The drum made it hard for Ana to follow the guide from her seat.", "The guide forgot to explain how to play the game.", "Children at the far end heard the beat instead of the instructions."],
        feedback: "Ana reports her experience at a particular seat. She does not describe the far end or say the guide was silent."
      }
    ],
    [
      ['ask','Compare places fairly','The gardener heard the singers before lunch; the teacher listened afterwards. Both blame the seat.','Were the same people singing when each of you listened?','Did the singers rehearse in that courtyard last year?','Which seats are usually reserved for the choir?','A different group could explain the difference as well as the seats.'],
      "What would help you compare the two accounts of the singing?"
    ],
    [
      ['link','Give both accounts room','Liv found the fountain relaxing. Mo, beside the water pump, struggled to hear her friend.','While Liv enjoyed the water, Mo found it hard to follow a conversation.','Liv found the fountain relaxing, so Mo heard every word.','Neither could hear the water pump at any point.','While keeps two different reactions to the same setting.'],
      "What best explains why their accounts of the yard sound so different?",
      {
        title: "One yard, one afternoon",
        materialLabel: "Two reports",
        material: "Both reporters sat at the courtyard clock. “So quiet I could hear a pencil roll,” wrote Tess before the rehearsal bell. “Our voices disappeared under applause,” wrote Dan as the outdoor rehearsal ended.",
        options: ["They described different moments on either side of the rehearsal.", "They heard the same moment from opposite ends of the yard.", "Dan took the pencil sound for applause while Tess was writing."],
        feedback: "The reporters stayed in the same place. The bell and the end of rehearsal place their reports at different moments."
      }
    ],
    [
      ['edit','Report a voice accurately','At one table Omar says, “We missed the last line.” A reporter writes, “Nobody heard the poem.”','Omar’s table missed the ending.','Every visitor missed every line.','The poet stopped speaking before the ending.','The revision preserves the group and the part of the poem Omar actually described.'],
      "How should the report describe what Omar’s table heard?"
    ],
    [
      ['plan','Listen from the untested seat','A helper has checked the two benches closest to the drum. Pupils at the doorway still report trouble.','Stand in the doorway during the same tune.','Test the near benches with a different drum.','Count the number of benches in silence.','The doorway report must be checked from that position.'],
      "Where should the next listener stand to fill the remaining gap?"
    ],
    [
      ['note','Write a joint conclusion','Both partners heard the whistle. Only the partner by the gate could make out the words after it.','The whistle reached both places; the spoken message was clear only by the gate.','The whistle and every word reached everyone equally.','Nothing at all could be heard away from the gate.','The conclusion separates hearing a signal from understanding speech.'],
      "What could the listeners report together about the whistle and the message?"
    ]
  ]);

  lesson('en-g4-t1-courtyard', [
    [
      ['sound','Identify the games leader’s reason',0,'The indoor hall had no room for the players.','The leader thought the piano was too quiet.','The players wanted to practise beside the music window.','The leader wanted the courtyard open because the hall was full.'],
      "Why did the games leader bring the players into the courtyard?"
    ],
    [
      ['evidence','Examine a council claim','The council says the new line helps children wait. Three lunches were filmed before and after the line was painted.','Compare how often children joined out of turn in the two sets of films.','Count the total people in the queue only after the line was painted.','Compare the waiting time at another water point each Friday.','Joining out of turn is directly related to the claim about waiting.'],
      "How could the council use the films to test its claim?"
    ],
    [
      ['limit','Make a careful inference','During one sunny lunch, eight children chose a shaded bench and two chose sunny seats.','Whether the pattern would be similar on cooler days.','Whether any child sat in the shade that day.','How many sunny-seat choices were recorded.','A sunny-day sample cannot represent every kind of weather.'],
      "What can a single hot lunchtime leave uncertain about seat choice?"
    ],
    [
      ['view','Balance competing needs','The coach wants a clear court for running. The art club wants a safe place for chalk pictures. Both use the court at noon.','The groups need an arrangement for sharing space or time.','The coach wants to remove all art from school.','The art club has asked for the running team to close.','Neither preference rules out finding an arrangement for both.'],
      "What do the running coach and the chalk artists need to agree on?"
    ],
    [
      ['edit','Make a trial measurable','A report ends: “Let’s improve lunchtime.” The issue is queues at the water point.','Add a second jug for a week and record how long pupils wait.','Say that queues are rather interesting.','Ask if people like water in general.','The revision proposes a change and an observable result.'],
      "Which smaller headline would fit the evidence under that poster?",
      {
        title: "Tuesday’s back-gate count",
        materialLabel: "Council poster",
        material: "Council poster: “Our back gate is barely used. Six people came through it on Tuesday, 12:10–12:20.” The front gate was outside the observer’s view.",
        options: ["Six Entries at Back Gate During Tuesday’s Ten-Minute Count", "Few Pupils Used Either Gate Throughout Tuesday Lunch", "Front Gate More Popular Than Back Gate at Lunch"],
        feedback: "The observer saw one gate for ten minutes. The number does not tell us about the other gate or the rest of lunch."
      }
    ],
    [
      ['compare','Choose the comparison with the fewest changes','The school wants to know whether moving the whistle farther from a window helps a reader indoors.','Use the same whistle, reader and room, varying the whistle’s position.','Use a different whistle and close the window on the second day.','Move the reader to a different floor each time.','The first plan helps separate position from the other changes.'],
      "How could they get a more useful comparison tomorrow?",
      {
        title: "Two queues at lunchtime",
        materialLabel: "Meeting notes",
        material: "Two pupils want to decide which gate needs a wider entrance. Yesterday they watched the front gate during a rush, then went to the back gate after the bell.",
        options: ["Watch one gate each during the same rush and count people entering.", "Watch the back gate after the bell for twice as long.", "Stand together where they can see the front queue most clearly."],
        feedback: "Simultaneous counts include the same arrival period at both gates."
      }
    ],
    [
      ['reply','Answer a challenge to your report','“But our class was on a trip the day you counted!”','You’re right. I’ll repeat the count with your class back before describing a usual day.','That proves the courtyard is always empty.','I’ll leave out the date so the number looks normal.','The reply explains how to check a fair objection.'],
      "How should the observer respond to the class that was away?"
    ]
  ]);

  lesson('en-g4-t1-shade-two-readings', [
    [
      ['sound','Notice when both readings were taken',0,'The speaker made both readings at noon.','The wall was measured in the morning and the tree at midnight.','The speaker checked only the tree.','At noon sets the time for the pair of measurements.'],
      "When did the speaker take the two temperature readings?"
    ],
    [
      ['detail','Read the whole caption','At 10:00 the metal rail read 24°C. At 14:00 it read 29°C. Both readings came from the shaded end.','The shaded end was five degrees warmer in the afternoon.','The sunny end was 29°C at 10:00.','Shade cooled the rail by five degrees.','The change is from 24 to 29 at the same end.'],
      "What do the two shaded-end readings tell you about the rail?"
    ],
    [
      ['compare','Choose an accurate sentence','At noon Bench A was 22°C and Bench B was 25°C. Yesterday nobody recorded either bench.','Bench A was three degrees cooler than B at noon.','Bench A cooled by three degrees overnight.','Both benches always stay three degrees apart.','Two simultaneous readings compare the benches at one time only.'],
      "Which claim about the two benches is supported by the noon figures?"
    ],
    [
      ['gap','Compare with than','The wall felt warm, but the path beside it was even ___ than the wall.','warmer','warmest','warming','The sentence compares two surfaces and already supplies than.'],
      "What correction does the guide need to make?",
      {
        title: "Two seat readings",
        materialLabel: "Thermometer record",
        material: "At noon, the thermometer on the north seat read 19°C and the one on the south seat read 24°C. A guide wrote: “The south seat was five degrees cooler.”",
        options: ["The south seat was five degrees warmer.", "The north seat was five degrees warmer.", "The seats differed by nineteen degrees."],
        feedback: "Twenty-four is five more than nineteen. The higher reading was on the south seat."
      }
    ],
    [
      ['limit','Do the readings explain why?','At 2 pm the red seat was warmer than the grey seat. The notebook does not say which was in sunlight.','Whether colour caused the difference.','Which seat was warmer at two.','Whether two seats were measured.','The sunlight information is needed before blaming colour.'],
      "What can the red and grey seat readings leave unresolved?"
    ],
    [
      ['edit','Keep units with the numbers','A sign says “Fountain: 19. Wall: 25.” Someone asks if the numbers are minutes.','Add °C and a heading giving the time of measurement.','Make both numbers bigger on the page.','Put a picture of a watch after each number.','Units tell readers these are temperatures; the heading places them in time.'],
      "Which caption uses both readings without adding a claim about other days?",
      {
        title: "A caption for Monday",
        materialLabel: "Science display",
        material: "Two labels have fallen off a display. The notebook says: “At noon on Monday the shaded step read 18°C. The sunny step in the same yard read 23°C.”",
        options: ["The shaded step was five degrees cooler at Monday’s noon check.", "The sunny step stays at twenty-three degrees on bright days.", "The shaded step cools by five degrees every lunchtime."],
        feedback: "The readings support one comparison at a particular time and place."
      }
    ],
    [
      ['evidence','Support a cautious claim','The class writes “The shade stayed cooler throughout our three checks.”','At 10, 12 and 2 the shaded reading was lower than its sunny partner.','Only the last shaded reading was written down.','Three pupils said they liked trees.','The records must cover every check mentioned in the claim.'],
      "Which measurements back up the claim about all three shade checks?"
    ]
  ]);

  lesson('en-g4-t1-shade-change-one-thing', [
    [
      ['sound','Identify a shared condition',0,'Both pots were moved into the shade.','Only Kim’s pot was in the shade.','Neither pot received any water.','Both pots means the new position was shared even though the watering differed.'],
      "What happened to both pots during the demonstration?"
    ],
    [
      ['plan','Test two covers','Two matching jars are filled with water at the same temperature. You want to test a cloth cover.','Cover one jar and leave both beside the same window.','Cover both jars and move one outside.','Cover the colder jar and heat the other one.','Only the presence of the cover needs to differ.'],
      "How could the pupils test a cloth cover with their matching jars?"
    ],
    [
      ['limit','Spot another possible cause','An ice cube wrapped in felt lasted longer than one wrapped in paper, but the felt cube began twice as large.','Whether the material or the starting size mattered more.','Which cube lasted longer in this trial.','Whether paper and felt are different materials.','Starting size is a second difference.'],
      "Why is it hard to say how much the cloth helped?",
      {
        title: "The wrapped mug",
        materialLabel: "Experiment log",
        material: "Nora tested two equally warm mugs. She wrapped the blue one in cloth and stood it indoors. She left the red one unwrapped on the outside step. The blue mug stayed warmer.",
        options: ["Only the wrapped mug also stood inside.", "The mugs were equally warm at the start.", "The mug outside had no cloth on it."],
        feedback: "Wrapping and location both changed. Either could affect the difference at the end."
      }
    ],
    [
      ['detail','Name the outcome','Investigators change the colour of a card under a lamp and record its temperature every minute.','Temperature is what they measure.','Time is the colour they change.','The lamp is the result they record.','The outcome is the reading collected during the test.'],
      "What are the investigators measuring in the card experiment?"
    ],
    [
      ['edit','Replace a vague comparison','“Our test was fair because we were careful.” Both tubs held 100 ml of water and stood on one shelf.','Say that the water amounts and shelf position matched.','Say only that the tubs looked nice.','Remove the amounts to make the report shorter.','Concrete matching conditions make the claim checkable.'],
      "How could the report explain precisely how the tubs were kept comparable?"
    ],
    [
      ['why','Predict the effect of a moving shadow','During the test a tree shadow falls across one of two boards, though both began in sun.','The boards may now receive different amounts of sunlight.','Both boards must now cool at exactly the same rate.','Any difference can still only come from the board material.','The new shadow introduces another possible cause.'],
      "What problem does the moving tree shadow introduce?"
    ],
    [
      ['ask','Plan a repeat','Two pupils disagree about how long the cups stood outside before measurement.','What time did each cup go out and what time was it checked?','Were the cup labels clearly visible during the test?','Did the two cups begin at the same temperature?','The times tell whether the cups had equal exposure.'],
      "Which instruction should the team change for its next test?",
      {
        title: "Two different waits",
        materialLabel: "Test instructions",
        material: "Cup test: one covered cup and one uncovered cup sit together. The team pours equal amounts from the same jug. The helper reads the covered cup after five minutes and the other cup after twelve.",
        options: ["Take both readings after the same wait.", "Take off the cover just before starting the timer.", "Use water from different jugs to save time."],
        feedback: "Different waiting times could change the temperatures independently of the cover."
      }
    ],
    [
      ['link','Report without overstating','The yellow board felt cooler in one trial. We used only one board of each colour.','The result suggests a difference, but we should repeat it with more boards.','All yellow objects everywhere must be cooler.','Since we had two boards, no further check is possible.','The link keeps the finding while acknowledging the small test.'],
      "How cautiously should the team report its result about the yellow board?"
    ]
  ]);

  lesson('en-g4-t1-shade', [
    [
      ['sound','Find a reason to keep field tests',0,'They tell us about benches in the places people actually use them.','They keep every bench equally sunny.','They made the reporter stop comparing materials.','The speaker values real bench tests even though they answer a different question.'],
      "Why does the speaker still want to take measurements outside?"
    ],
    [
      ['compare','Two fair but different questions','Test A uses equal squares of wood and metal under one lamp. Test B compares the seats pupils normally choose outdoors.','A compares materials more directly; B studies the seating experience.','Only B controls light and area.','Both prove why every pupil chose a seat.','The controlled set-up and the real choices have different purposes.'],
      "How do the two tests answer different questions about seats?"
    ],
    [
      ['evidence','Strengthen a materials report','One wooden square and one stone square under equal light gave different readings.','Repeat with several squares of each material, using the same light.','Ask one pupil which colour looks coolest.','Move the coolest square to a darker shelf.','Replicating the comparison tests whether one unusual square affected it.'],
      "What would strengthen the comparison between wood and stone?"
    ],
    [
      ['meaning','A possible explanation','“Wet leaves may explain why this corner felt cooler.”','The writer offers an idea that still needs testing.','Wet leaves have been proved the only cause.','The writer knows the leaves were dry.','May marks a possible cause rather than a demonstrated one.'],
      "How could Ben show how certain the evidence really is?",
      {
        title: "A cloud crosses the bench",
        materialLabel: "Science club log",
        material: "Tuesday log: “The west bench felt cooler. During the reading a cloud hid the sun above it.” Ben writes, “The cloud was the reason for the lower reading.”",
        options: ["The cloud may have contributed to the lower reading.", "The cloud had already cooled both benches equally.", "The west bench was cooler on every cloudy day."],
        feedback: "The timing makes the cloud a possible influence. One observation cannot establish the cause."
      }
    ],
    [
      ['limit','Handle a missing measurement','Thursday’s sheet has a sunny reading but an empty box for shade. Other days have both.','The size of Thursday’s sun–shade difference.','Whether Thursday has a sunny reading.','Whether the boxes exist for other days.','The pair is incomplete; a difference cannot be calculated for that day.'],
      "Why should the club avoid calling this a four-degree shade difference?",
      {
        title: "The broken thermometer",
        materialLabel: "Missing reading",
        material: "The sunny-seat thermometer failed at noon. The shaded seat read 20°C at noon. At 3 pm someone replaced the broken thermometer and got 24°C in the sun.",
        options: ["Sun and shade were measured at different times.", "The new thermometer was put in the shade.", "The club had no reading from the shaded seat."],
        feedback: "Conditions might have changed between noon and three. The available numbers are not a matched pair."
      }
    ],
    [
      ['note','Offer practical advice','A trial found the covered bench cooler at lunch, but seats were tested only on hot days.','Try the covered bench on hot lunchtimes; check again in cooler weather.','Remove every uncovered bench immediately.','Use the lunchtime readings to describe every winter morning.','The advice stays within the conditions actually tested.'],
      "What advice follows from the bench trial on hot days?"
    ]
  ]);

  lesson('en-g4-t1-library-guess-or-see', [
    [
      ['sound','Separate the first impression from the event',0,'Jo hurried away carrying the last book.','Jo said she wanted every book for herself.','The speaker saw Jo hiding the cart.','Carrying the book was observed; wanting it for herself was a guess.'],
      "What did the witness actually see Jo do?"
    ],
    [
      ['detail','Read a witness note','I saw an envelope under the library door at nine. I did not see who pushed it through.','The envelope was there at nine.','It was pushed through exactly at nine.','The librarian put it there.','Seeing the envelope establishes its presence, not the sender or delivery time.'],
      "What does the witness know for certain about the envelope?"
    ],
    [
      ['infer','Use more than one clue','The reader leaned towards the page and asked for a brighter lamp.','The reader may need more light to see the print.','The reader certainly dislikes the story.','The reader wrote the book.','The actions suggest a difficulty seeing; the text gives no reason to judge the story.'],
      "What do the reader’s two actions suggest about the lamp?"
    ],
    [
      ['edit','Label a guess fairly','“Moss stole the bookmark.” The only thing we know is that Moss picked it up from the floor.','Moss picked up the bookmark; I wondered what he would do with it.','Moss definitely took it to sell.','Nobody ever touched the bookmark.','The action can be reported directly while the purpose remains open.'],
      "Which part of the narrator’s account is a guess?",
      {
        title: "Behind the library door",
        materialLabel: "Mystery opening",
        material: "Library mystery: “Something scratched behind the closed door. I couldn’t see through the glass. Perhaps a branch was brushing the wood.”",
        options: ["A branch made the scratching sound.", "The narrator heard something behind the door.", "The narrator could not see through the glass."],
        feedback: "The sound was heard. Perhaps introduces a possible cause that the narrator did not see."
      }
    ],
    [
      ['evidence','Change your first reading','A picture shows a girl covering a book. You think she is hiding it from a friend. What later detail supports a different view?','She lifts her coat after the rain stops and hands the book over dry.','She has two buttons on her coat.','The book contains many words.','Protecting the book from rain gives the earlier action another purpose.'],
      "How should the narrator change the note about the wet marks?",
      {
        title: "Wet marks to the desk",
        materialLabel: "Witness account",
        material: "“I saw a line of wet marks leading to the library desk. Someone must have walked in with wet boots, I thought. Then the librarian showed me the dripping umbrella she had just carried that way.”",
        options: ["Keep the observation but mention the umbrella as another possible cause.", "Remove the wet marks from the account because they were imagined.", "Say the umbrella proves nobody with wet boots used the library."],
        feedback: "The marks remain an observation. The umbrella gives another explanation without ruling out boots."
      }
    ],
    [
      ['gap','Use a cautious verb','I heard running feet in the hall. I ___ that the runner was late, but I never saw a clock.','guessed','proved','measured','The sound alone does not establish lateness.'],
      "Which verb shows that the runner’s lateness was an assumption?"
    ],
    [
      ['ask','Check a motive with the person','The librarian moves a pile of books away just as children approach.','What are you moving those books for?','Why won’t you let children have any books?','Who told you that children dislike reading?','An open question checks the reason without building in an accusation.'],
      "What could you ask to learn the librarian’s reason for moving the books?"
    ]
  ]);

  lesson('en-g4-t1-library-recommend-a-book', [
    [
      ['sound','Track the reader’s action',0,'The reader returned to the opening picture after finishing.','The reader skipped the ending entirely.','The reader looked for muddy shoes outside the school.','The last page prompted another look at an early detail.'],
      "What did the reader do after finishing the book?"
    ],
    [
      ['plan','Match a reader with a book','Luca enjoys solving things from pictures. The Brass Button repeats tiny objects in the corners of each illustration.','Recommend The Brass Button and invite Luca to look for the objects.','Recommend it solely because its cover costs more.','Tell Luca every solution before he opens the book.','The visual clues fit the reader’s stated pleasure.'],
      "What makes The Brass Button a good match for Luca?"
    ],
    [
      ['edit','Give a clue without the solution','A review contains the sentence “The gardener hid the key in the boot.”','Try “Keep an eye on the pair of boots by the door.”','Print the gardener’s confession above the title.','List the page on which the gardener admits everything.','The hint invites a search while leaving the answer to the reader.'],
      "Which message would interest the friend while leaving the puzzle for them?",
      {
        title: "A town of stopped clocks",
        materialLabel: "Book recommendation",
        material: "A mystery opens with every clock in a town stopping at once. The final page explains what caused it. Amir wants to recommend it to a friend who enjoys solving a puzzle on a train.",
        options: ["Every clock stops at the same minute. What could connect them?", "Read the final explanation before looking at the first clock.", "The cause is hidden in the clockmaker’s pocket on page two."],
        feedback: "The first message offers the opening puzzle and lets the reader work on it independently."
      }
    ],
    [
      ['evidence','Back up a claim about humour','A reviewer calls a book funny because the reader knows more than the hero.','The picture shows a goat behind him while he tells us the shed is empty.','The hero carries a picture of the goat in his pocket.','The narrator introduces the hero before describing the shed.','The gap between picture and narration creates the joke.'],
      "What makes this scene good evidence for the reviewer’s description?",
      {
        title: "A detective interviews a sock",
        materialLabel: "Reviewer’s notebook",
        material: "Mara wants to know why a reviewer called a mystery funny. The reviewer’s notebook mentions a serious detective solemnly asking a lost sock to name its last owner.",
        options: ["The detective treats an ordinary sock like a witness who can speak.", "The detective follows a serious lead about where the sock was made.", "The detective recognises the owner as soon as the sock appears."],
        feedback: "A formal interview with an object that cannot answer creates the humour."
      }
    ],
    [
      ['reply','Recommend to a nervous reader','“I like mysteries but don’t enjoy frightening surprises.” The story solves a missing-lunch puzzle through funny mistakes.','You might enjoy this gentle mystery; the mix-ups matter more than scares.','All mysteries are terrifying, so skip it.','It has a lunchbox on the cover, so it must be scary.','The reply connects both the reader’s interest and their concern to the book.'],
      "How could the missing-lunch story be recommended to this reader?"
    ],
    [
      ['meaning','Identify a reviewer’s promise','“The first page gives you everything you need, if you look twice.”','An early detail may help solve the story later.','The story ends on its first page.','You must buy the book twice.','Looking twice suggests that a detail can be missed on the first reading.'],
      "What is the reviewer promising about the first page?"
    ],
    [
      ['headline','Choose the book-club heading','A reviewer explains how a plain shopping list turns into clues when the story is read a second time.','A List Worth Reading Twice','The Cheapest Groceries in Town','Why Nobody Should Read the Ending','The heading captures the review’s focus without revealing the solution.'],
      "Which heading fits the review about the shopping list?"
    ]
  ]);

  lesson('en-g4-t1-library', [
    [
      ['sound','Use the timetable detail',0,'The neighbour held the timetable very close to her face.','The timetable contained the cat joke.','The neighbour said she never took a bus.','How she held the print is the physical clue the reader noticed on returning to the story.'],
      "What did the neighbour do with the timetable?"
    ],
    [
      ['infer','Give a gesture a second meaning','Every Tuesday Ari refuses a thick novel. Later, a picture shows him reading short poems aloud to a little sister.','Refusing one kind of book does not show he dislikes reading.','Ari cannot read to himself at all.','Ari has never seen a novel before.','The later picture shows reading in a different setting and form.'],
      "What does the picture of Ari and his sister add to the earlier scene?"
    ],
    [
      ['evidence','Words or actions?','The narrator calls the new reader untidy. The picture shows her using scraps of paper to mark pages for three younger pupils.','The scraps may serve a helpful purpose the narrator missed.','The narrator counted every page correctly.','The pupils have finished all three books.','The image offers another explanation for the scraps.'],
      "How should a reader describe the narrator’s first remark?",
      {
        title: "The sealed envelope",
        materialLabel: "Book extracts",
        material: "Before opening a sealed envelope the narrator says, “It feels thin. I bet there’s nothing inside.” In the next chapter, a small key falls out of it.",
        options: ["It was a guess that a later event proved mistaken.", "It was a discovery about a different envelope.", "It was a warning that somebody had already removed the key."],
        feedback: "The narrator had only felt the envelope. The key contradicts the guess about its contents."
      }
    ],
    [
      ['view','Two reviews of an unanswered question','Meg loves wondering who left the window open. Sol says the story promised an answer and never gave one.','Meg likes the open ending; Sol wants the mystery settled.','Both disliked how quickly the answer was given.','Sol never expected a solution.','The disagreement concerns what an ending owes its reader.'],
      "How do Meg and Sol respond differently to the open window?"
    ],
    [
      ['edit','Keep the surprise in a review','“Read the last line, where we discover that the neighbour can…” The reviewer wants to protect the ending.','Write “A small detail in the last line made me rethink her visits.”','Copy the whole last page instead.','Say nothing at all about the effect of the book.','The change describes the effect while preserving the discovery.'],
      "How can the reviewer mention the last line without revealing its surprise?"
    ],
    [
      ['ask','Invite discussion of narrator reliability','The narrator often says “I was sure,” then changes the account after a second look.','Which later detail makes you question an early judgement?','Which chapter takes longest to read aloud?','Is the same narrator named on the back of the book?','The question invites evidence for judging the narrator’s first impressions.'],
      "Which question would help a group test the narrator’s early certainty?"
    ],
    [
      ['note','Connect a recommendation to a reader','Ivo likes stories that reward a second reading. Each page of The Spare Key shows an object its narrator ignores.','Look at what the narrator skips; those objects make the second reading different.','This book is good because books are things we read.','Avoid the pictures: they add nothing.','The recommendation names a feature linked to Ivo’s preference.'],
      "Who is most likely to enjoy the way this book is told?",
      {
        title: "Two memories of a parcel",
        materialLabel: "Reading club",
        material: "Two witnesses remember the same parcel, one as blue and one as green. Only in the last chapter does the reader learn why. Imani likes testing accounts against clues; Max likes mysteries explained immediately.",
        options: ["Imani, because she can weigh the memories before the ending.", "Max, because the witnesses settle the colour question at once.", "Both equally, because each witness has a separate ending."],
        feedback: "The delayed explanation gives Imani time to investigate. It goes against Max’s preference."
      }
    ]
  ]);

  lesson('en-g4-t1-workshop-visitor-journey', [
    [
      ['sound','A sign that did help',0,'The large red sign helped the visitor find the building.','The red sign marked the group table inside.','The visitor got lost on the way to the door.','The outside sign worked; the uncertainty came after entering.'],
      "Which part of the visit did the large red sign make easier?"
    ],
    [
      ['detail','Read the arrival trail','At 1:02, Nils signed in. At 1:04, he collected an apron. At 1:14, he finally found his table.','Finding the table took longer than getting the apron.','Nils spent ten minutes signing in.','Nils went to the table before collecting an apron.','The gap after the apron is ten minutes, compared with two between sign-in and apron.'],
      "Which stage of the visit appears to have delayed Nils?"
    ],
    [
      ['infer','Where is the instruction missing?','All visitors find the paint shelf. Several then carry unopened pots round the room looking for brushes.','The route from the paint shelf to the brushes may need marking.','Nobody can find the paint shelf.','The visitors want to take pots home.','The repeated search happens after the paint has been found.'],
      "Where would a reminder have saved this visitor an extra trip?",
      {
        title: "The ticket before the tools",
        materialLabel: "Visitor’s account",
        material: "A visitor picked up a ticket at the workshop door and found her numbered bench. There she discovered that her tools were still at the entrance. She returned through the queue to collect them.",
        options: ["At the ticket desk, before visitors walk to their benches.", "Under each finished model as visitors prepare to leave.", "On the way from the benches back to the ticket desk."],
        feedback: "A reminder at the door reaches visitors while the tools are still beside them."
      }
    ],
    [
      ['after','Read the welcome card','Collect a name strip, hang your coat, then take the strip to the helper in yellow. You have just hung your coat.','Take the strip to the helper in yellow.','Collect a second coat.','Return to the entrance for your first strip.','The card gives a third action after hanging the coat.'],
      "What should the visitor do immediately after hanging up a coat?"
    ],
    [
      ['ask','Check a first-time visitor’s words','“I knew what to make, but then I waited.” The organiser wants to locate the exact problem.','What were you waiting for, and where were you standing?','Which activity did you like once the making began?','Would you come to this workshop again next year?','The answer can identify the point at which progress stopped.'],
      "What should the organiser ask to locate the visitor’s wait?"
    ],
    [
      ['edit','Make an arrow understandable','The station has a red paint table and a red tool cupboard. A sign says “Go to the red one.”','Go to the red table by the sink to collect your brush.','Go to the red thing as usual.','Go left somewhere after the red place.','Object, landmark and purpose identify one destination.'],
      "Which replacement sign works for people arriving from either door?",
      {
        title: "Aprons by the piano",
        materialLabel: "Workshop sign",
        material: "Visitors enter a hall from two opposite doors. A note saying “Turn left for an apron” sends them to opposite walls. All the aprons hang beside the only piano.",
        options: ["Collect an apron from the hooks beside the piano.", "Collect an apron from the first hooks on your left.", "Collect an apron on the wall behind you as you enter."],
        feedback: "The piano stays in one place. Left and behind depend on the visitor’s direction."
      }
    ],
    [
      ['plan','Test the first-time route','The author of a new set of signs can find her own way perfectly.','Ask a newcomer to follow the signs and note the first pause.','Ask the author to repeat the route blindfolded.','Add more signs before observing anyone.','A newcomer can reveal a gap hidden by the author’s familiarity.'],
      "Who could give the designer the best test of the new signs?"
    ],
    [
      ['note','Prepare the second helper','Three families reached the badge table without help. All three asked what to do after collecting a badge.','Keep the badge route and explain the next step at the table.','Move the badge table outside because no one found it.','Tell the families they missed the entrance.','Their first difficulty arose after receiving the badge.'],
      "What should the badge-table helper explain to arriving families?"
    ]
  ]);

  lesson('en-g4-t1-workshop-plan-a-trial', [
    [
      ['sound','Define the observation period',0,'The helper will observe for one hour on Friday.','The helper will observe every afternoon this week.','The table will be tested after the workshop closes.','From one until two gives a one-hour window.'],
      "When will the helper observe the workshop trial?"
    ],
    [
      ['plan','Check a tray label','Pupils keep returning rulers to the wrong tray. Try one change that directly addresses the problem.','Label the ruler tray and count misplaced rulers before and after.','Add a clock and count visitors’ coats.','Buy longer pencils and count all the windows.','The change and measure both concern putting rulers away.'],
      "How could the team test whether a label improves ruler returns?"
    ],
    [
      ['detail','Read the two columns','Before stickers: 8 wrong drawers out of 20 returns. After stickers: 3 wrong drawers out of 20 returns.','Fewer items went to the wrong drawer in the second set.','Only three items in total were returned after stickers.','The stickers removed every mistake.','The wrong-drawer count fell while the total number of returns stayed equal.'],
      "What changed in the drawer records after the stickers were added?"
    ],
    [
      ['limit','Notice a second change','On sticker day, an extra helper stood beside the drawers. No helper stood there on the earlier day.','Whether the helper contributed to the improvement.','Whether there were stickers on the second day.','Whether there was a helper beside the drawers on the earlier day.','The helper is another possible explanation for the improvement.'],
      "What can the drawer trial leave uncertain about the helper?"
    ],
    [
      ['edit','Define what to count','A plan says “Count confusion.” The team needs a mark two observers could make consistently.','Mark each time a visitor asks where to put a finished model.','Mark visitors who look like difficult people.','Mark any colour you dislike.','The specific question can be heard and recorded by either observer.'],
      "What do the girl’s two ticks represent?",
      {
        title: "Two ticks at the desk",
        materialLabel: "Volunteer tally",
        material: "At a workshop desk, a volunteer made one tick every time anyone asked for directions. One girl asked on arrival and came back with a second question five minutes later.",
        options: ["Two requests from one visitor.", "Two visitors arriving at different times.", "One request that the volunteer failed to answer."],
        feedback: "The rule counts questions each time they are asked. The same person can appear twice."
      }
    ],
    [
      ['ask','Check whether it lasts','A sign reduced questions during Friday’s quiet first hour.','Does the same sign help when a large group arrives together?','Were the same labels still on the drawers at closing time?','Can we use the first hour again to describe a whole busy day?','The next trial tests the change under different visitor conditions.'],
      "Which repeat would help them judge what the label itself changes?",
      {
        title: "What changed at the tray?",
        materialLabel: "Trial notes",
        material: "The team counted eight help requests with a plain tray on Monday morning. On Tuesday afternoon it added a large label, moved the tray beside the door and counted two requests.",
        options: ["Keep the tray in one place and compare matching sessions with and without the label.", "Keep the label on and move the tray to a different table every hour.", "Use an unlabelled tray in the morning and remove it for the afternoon."],
        feedback: "Comparing labels at a fixed position in matching sessions removes the other obvious changes."
      }
    ],
    [
      ['link','Give a cautious recommendation','A small trial of numbered drawers worked well, but there was no time to test the busy session.','Keep the numbers for another trial during the busy session.','The numbers will solve all problems forever.','Remove the numbers because the first trial showed nothing.','A promising first result supports trying the idea under the untested condition.'],
      "What should the team do before recommending numbers for every session?"
    ]
  ]);

  lesson('en-g4-t1-workshop', [
    [
      ['sound','Recall what the children demonstrated',0,'They compared how far carts went with the same push.','They finished two boats to take home.','They showed the helper why both carts needed paint.','Equal pushes allowed the children to compare the wheels.'],
      "What did the children show the speaker about their carts?"
    ],
    [
      ['compare','Read two measures of success','A display counts 22 finished kites. A notebook records nine children testing changes to their tails, including some children with unfinished kites.','The display and notebook describe different parts of participation.','All nine testers failed to finish a kite.','Exactly 31 different children took part.','A child can appear in both records, and an experiment need not end in a finished kite.'],
      "How can the display and the notebook give different pictures of participation?"
    ],
    [
      ['infer','Interpret the empty shelf','A helper thinks the empty shelf means no models were made. Families say they carried models home as soon as the glue dried.','The empty shelf alone cannot measure what was made.','Families took the shelf home too.','All the glue must have been faulty.','Finished models may have left the shelf before the helper checked.'],
      "What should the organiser check before accepting the helper’s claim?",
      {
        title: "The empty shelf at four",
        materialLabel: "Closing checklist",
        material: "Closing checklist, 4:00: “Return shelf empty.” There is no earlier shelf record. A helper tells the organiser nobody returned any tools that day.",
        options: ["Whether anyone cleared returned tools before four.", "Whether the closing checklist names the shelf.", "Whether a staff member wrote down the time."],
        feedback: "Tools returned earlier might have been taken off the shelf before the single observation."
      }
    ],
    [
      ['evidence','Support a change to instructions','The organiser says a sample join would help beginners.','New makers repeatedly ask how the two pieces fit before starting.','The workshop ran on a Saturday.','The joins in the organiser’s own project are old.','The repeated question identifies the exact difficulty the sample would answer.'],
      "What observation would justify adding a joining diagram?"
    ],
    [
      ['ask','Hear an under-represented voice','Every interview so far is with someone who stayed to the end. Several newcomers left within ten minutes.','What happened between your arrival and your decision to leave?','Which prize did you collect at the closing ceremony?','Can you confirm the workshop suited every visitor?','Early leavers can describe an experience the existing interviews miss.'],
      "What could the organiser ask someone who left without making anything?"
    ],
    [
      ['note','Offer a useful pilot','The volunteer has one spare table and two Sundays to test open-ended making.','Offer free building at one table and note what visitors try there.','Remove all planned projects straight away.','Count open-ended projects only when every piece is glued down.','The small trial keeps a choice and records the exploration it aims to allow.'],
      "How could the workshop try free building on a small scale?"
    ],
    [
      ['edit','Keep evidence and judgement separate','“Nine people left early because it was boring.” A register records departure times only.','Nine left early; ask them why before deciding what to change.','The register proves every visitor disliked making things.','Nine people said the room was boring in interviews.','Departure times establish when, not why.'],
      "Why would the organiser want the number attending each session?",
      {
        title: "Fewer requests for directions",
        materialLabel: "Visitor report",
        material: "Before a map went up, eight visitors asked for directions. After it went up, three did. The second session had fewer visitors, and neither session recorded how many people attended.",
        options: ["To see whether requests fell simply because fewer visitors came.", "To find out which visitors had drawn the new map.", "To decide whether a visitor can ask more than one question."],
        feedback: "Totals from sessions of different sizes can mislead. Attendance would put the requests in context."
      }
    ]
  ]);

  lesson('en-g4-t2-mistakes-first-design', [
    [
      ['sound','Think about the revised bag',0,'The second bag had two short handles.','The first bag had no string at all.','The maker stopped running after the first test.','The change described after the swinging problem is a pair of short handles.'],
      "How was the second bag different from the first?"
    ],
    [
      ['detail','Read the maker’s two sketches','First scoop: round handle rolls off table. Second scoop: one flat side on handle. Both hold the same amount.','The handle shape changes while the scoop size stays the same.','The second scoop is meant to hold twice as much.','Both handles are completely round.','The sketches distinguish the targeted change from an unchanged feature.'],
      "Which feature did the soft pads improve in this trial?",
      {
        title: "Pads for the folding stand",
        materialLabel: "Maker’s log",
        material: "Maker’s log: “The folding stand held my book, but its feet scratched the table. I fitted soft pads. After the next trial the table had no fresh marks.”",
        options: ["How the stand touched the table.", "How firmly the stand held the book open.", "How easily the stand folded away."],
        feedback: "The problem and the observed improvement both concern marks on the table."
      }
    ],
    [
      ['why','A useful mistake in the rain','The first label was written in washable ink and disappeared in rain. The revised label had its words pressed into the metal.','Pressed letters could remain when rain washed over them.','The maker wanted to make the labels heavier.','The words needed to be invisible outdoors.','The new design addresses the same rainy conditions that caused the failure.'],
      "Why did the pressed letters suggest a better label for wet weather?"
    ],
    [
      ['evidence','Show that the handle helps','A child adds a wider grip to a stamp after fingers slip on the old one.','With wet fingers, the same child makes ten clear prints with the new grip.','The shop sells more of the wider grips after changing its window display.','The stamp makes a sharp print when a helper uses it with dry fingers.','The second test recreates the slipping condition and records the result.'],
      "What evidence would show that the altered grip helps the child print?"
    ],
    [
      ['limit','What did the test leave out?','A new umbrella hook holds a light, dry umbrella for an hour. Pupils normally hang dripping umbrellas on it.','Whether it supports a heavier wet umbrella.','Whether it supported the dry umbrella.','Whether the test lasted an hour.','The normal load can differ from the one tested.'],
      "What might the stand test leave unanswered about umbrellas?"
    ],
    [
      ['gap','Name the result of the change','A strip of rubber stopped the lunch tray from ___.','sliding','slid','to slide','From is followed by the -ing form here.'],
      "Which demonstration should Jia give?",
      {
        title: "A lining for the clip",
        materialLabel: "Design notebook",
        material: "An umbrella clip slid down a smooth rail. Jia lined the inside of the clip with rubber. She wants to show visitors whether the change solved the original problem.",
        options: ["Put the lined clip on the same rail and watch whether it slips.", "Compare the new lining’s colour with the umbrella fabric.", "Time how long it takes a visitor to unfold the umbrella."],
        feedback: "Testing the grip on the original surface checks the problem that prompted the change."
      }
    ],
    [
      ['edit','Make the diagram caption useful','Caption: “Later we improved it.” The first wheel rubbed against the box, so the maker added a spacer.','A spacer moved the wheel away from the box so it could turn freely.','The box was very impressive later.','We changed a lot of interesting things.','The caption links the part added to the problem it solved.'],
      "Which caption explains what the spacer did for the wheel?"
    ],
    [
      ['plan','Choose an affordable next attempt','A cardboard pencil case opens in a schoolbag. The folded lid still fits. The maker has one elastic band and no glue.','Try the band round the closed case, then carry it in the bag.','Replace the lid with a larger metal door.','Test it only while it sits open on the desk.','The proposed change and test match both the available material and the problem.'],
      "How could the maker test the band before buying a new case?"
    ]
  ]);

  lesson('en-g4-t2-mistakes-museum-label', [
    [
      ['sound','Which explanation was a visitor’s guess?',0,'People thought the bowl might have fallen.','The maker said the bowl split after a visitor touched it.','The speaker saw someone drop it on the floor.','The speaker corrects the common guess by giving the oven explanation.'],
      "What did visitors guess about the damaged bowl?"
    ],
    [
      ['order','Before the repair patch','In 1980 a kite flew for the first time. In 1981 a branch tore the sail. A cotton patch was sewn on in 1982.','A branch tore the sail.','The cotton patch was sewn on.','The finished patch was placed in a museum.','The tear in 1981 explains the later patch.'],
      "Which detail on the label would correct the visitor’s impression?",
      {
        title: "A gold line on a bowl",
        materialLabel: "Museum label",
        material: "A bowl cracked after it was fired. The potter repaired it and painted a gold line directly over the repair. A visitor thought the line had always been part of the pattern.",
        options: ["The gold decoration was added after the crack was mended.", "The bowl had already been fired before the visitor saw it.", "The gold line can be seen clearly from the front."],
        feedback: "Its position in the repair sequence explains why the line was added."
      }
    ],
    [
      ['headline','Label a pair of objects','Case One holds a spoon bent by accident. Case Two holds the first handle made curved on purpose after that accident.','From an Accidental Bend to a New Handle','Two Identical Spoons from One Day','The Handle That Always Had to Be Straight','The title preserves the difference between the accident and the planned version.'],
      "Which title would link the two handles in the display?"
    ],
    [
      ['edit','Identify which part is original','“This is the 1910 cart,” says a label. Its wheels were replaced in 1965.','The cart body dates from 1910; the wheels were fitted in 1965.','Every part of this cart was made in 1910.','The cart first existed in 1965.','The revised label dates the body and the replacement parts separately.'],
      "What can the museum say about the ages of the cart and its wheels?"
    ],
    [
      ['meaning','Read “still” on a label','The box still bears its first coat of green paint beneath the later blue layer.','Some original paint remains beneath the blue.','The first paint was blue.','The green paint was added after the blue.','Still tells readers something from the earlier version remains.'],
      "What does “still” tell the visitor about the original paint?"
    ],
    [
      ['evidence','Choose a note to display','The label claims the cabinet maker deliberately left one drawer smaller.','A workshop note says, “Keep the lower drawer small for the maps above it.”','The drawer looks slightly darker today.','Visitors like the sound the handle makes.','The workshop instruction gives evidence of the maker’s intention.'],
      "Which note would support the explanation for the small drawer?"
    ],
    [
      ['limit','Leave room for uncertainty','Old photographs show a bell without a ribbon in 1930 and with one in 1940. No repair record survives.','The exact year when the ribbon was attached.','Whether a ribbon is visible in the 1940 photograph.','Whether the earlier photograph shows a bell.','The photos set an interval rather than a precise date.'],
      "What can the museum date from the evidence it has?",
      {
        title: "A receipt for a handle",
        materialLabel: "Exhibit records",
        material: "A receipt from 1930 lists a replacement handle. An undated wooden box in the display now has this handle. Nothing in the records says when the box was made.",
        options: ["The purchase of the replacement handle.", "The making of the box and its original handle.", "The first time anyone used the box."],
        feedback: "The dated receipt concerns the handle. The box itself has no date in these records."
      }
    ]
  ]);

  lesson('en-g4-t2-mistakes', [
    [
      ['sound','What did the museum actually alter?',0,'The label explaining the box.','The shape of the crooked handle.','The inventor’s sleeve.','The guide kept the object as it was and changed its explanation.'],
      "What did the museum change after hearing from visitors?"
    ],
    [
      ['gap','Choose a word form for a label','The first stand was unstable. The maker added a wider base to improve its ___.','stability','stable','stably','Its needs a noun naming the quality improved.'],
      "Which word names Nia’s role in the bridge project?",
      {
        title: "Nia and the model bridge",
        materialLabel: "Museum caption",
        material: "In the display, a portrait shows Nia, aged twelve, with her first model bridge. The label begins: “At twelve, the young ___ built a bridge from bent wire.”",
        options: ["inventor", "invention", "inventive"],
        feedback: "The gap needs a word for a person. An invention is the thing made, and inventive describes someone."
      }
    ],
    [
      ['link','Keep the time relationship','The lid had already split by the time the delivery arrived. The new hinges came in that delivery.','The split happened before the new hinges arrived.','The delivery caused the lid to split after the hinges were installed.','The hinges were installed before the lid existed.','Had already split places the damage earlier than the delivery.'],
      "How does the sentence place the split in relation to the hinges?"
    ],
    [
      ['evidence','Explain an unlikely design','A stamp has two unequal legs. A drawing shows the taller leg resting on the lower edge of a sloping desk, with the top level.','The unequal legs let the stamp stand level on a slope.','One leg definitely broke during delivery.','The inventor could never measure equal lengths.','The drawing shows how the asymmetry serves a practical purpose.'],
      "Why might a stamp have been given legs of different lengths?"
    ],
    [
      ['edit','Decide what belongs between two labels','Label A ends with a jammed wheel. Label B opens with a smoother axle.','Add how the maker noticed rough wood rubbing against the wheel.','Describe the new axle’s colour without explaining why the wheel stuck.','Delete the jam so the first wheel seems perfect.','A relevant observation connects the first problem to the later design decision.'],
      "What does the second set show about the maker?",
      {
        title: "An accident on the clay",
        materialLabel: "Maker’s account",
        material: "A wet brush left a rough line across a clay cup. The maker noticed that the rough part was easier to hold. Every cup in her next set had a rough band around its handle.",
        options: ["She deliberately used something she had first discovered by accident.", "She tried to hide a brush mark she thought customers would dislike.", "She could get the same result only while the clay was wet."],
        feedback: "The repeated band turns an accidental useful texture into a planned feature."
      }
    ],
    [
      ['reply','Handle a challenge to a museum story','A visitor says a bent hook looks damaged. The notebook calls it a “new curve” but does not describe its use.','We know the curve was recorded as new; its purpose still needs evidence.','We can say exactly whose coat it held.','Everything bent in a museum must be broken.','The wording supports a design change but does not establish its purpose.'],
      "What can the curator safely say about the new curve?"
    ]
  ]);

  lesson('en-g4-t2-two-books-choose-an-opening', [
    [
      ['sound','Meet the passenger’s time limit',0,'The passenger wants a whole adventure to end before the stop.','The passenger prefers a long unfinished chapter.','The passenger has an hour to read.','The wish to finish is stronger here than a wish for a long adventure.'],
      "What matters most to the passenger before the next stop?"
    ],
    [
      ['plan','Pick a book for a stop-start trip','Zia gets off twice to change buses. Book A tells one joke per page. Book B puts one puzzle across twelve pages with no breaks. She wants easy stopping points.','Offer A, because each page is complete.','Offer B, because a break in the puzzle will be compulsory.','Tell her that both books stop at exactly the same places.','A complete page makes interruptions easier to manage.'],
      "Which book fits a journey with frequent interruptions?"
    ],
    [
      ['detail','Read the contents page','Small Voyages: eight stories, each four pages. The Missing Stair: one story in eight four-page chapters.','The books organise the same chapter length in different ways.','Both books contain eight complete stories.','Neither has a natural stopping point before the final page.','One offers separate endings; the other continues a single story.'],
      "Which plan fits Lina’s journey?",
      {
        title: "Six pages on the bus",
        materialLabel: "Contents page",
        material: "Contents: “Feather, pp. 1–6. The Red Kite, pp. 7–16. Shell Song, pp. 17–21.” Lina wants to read one complete story before getting off the bus and can manage about six pages.",
        options: ["Start with Feather and stop before page seven.", "Start The Red Kite and stop when she reaches page twelve.", "Read the first two pages of each of the three stories."],
        feedback: "Feather fits six pages and gives Lina a complete ending before she gets off."
      }
    ],
    [
      ['ask','Find out about the reader','Lei says, “I don’t mind a short chapter if the story feels bigger.”','Would you enjoy carrying one mystery over several rides?','Would you prefer the book with the heavier cover?','Should all stories use the same size letters?','The question checks whether a continued plot is the attraction.'],
      "What question would help you recommend a book for several rides?"
    ],
    [
      ['evidence','Which opening makes a promise of suspense?','A review claims the reader will want to keep going immediately.','The key turned from the inside, though the room was supposed to be empty.','The visitor shut the only window and returned the key to its hook.','At last we reached the door, turned the key and stepped into our own kitchen.','The unexplained action creates a question about what is behind the door.'],
      "Which opening creates suspense about an apparently empty room?"
    ],
    [
      ['meaning','An ending described as self-contained','“Each chapter is self-contained; tomorrow you can start another without remembering a name.”','Each chapter makes sense as a complete piece.','Each chapter ends halfway through one long sentence.','The chapters have to be read twice in order.','The second part explains what the reader need not carry forward.'],
      "What does the reviewer mean by a self-contained chapter?"
    ],
    [
      ['compare','Match two different moods','Eda wants to laugh before training. Kim wants to think about a clue all afternoon. Both have five minutes.','A short comic scene may suit Eda and a brief mystery opening may suit Kim.','They must want the same book since they have equal time.','Both readers need a complete dictionary first.','Time is shared, but the desired reading experience differs.'],
      "How could the recommendations reflect Eda’s and Kim’s different moods?"
    ],
    [
      ['note','Give a reason a friend can use','A friend asks why you suggest The Lantern Steps for tomorrow’s two rides. Its chapters each end at another door.','You can finish one short chapter now and carry its question to the return trip.','I chose it because it is a book with a title.','There are doors in the story, so you will definitely like it.','The reason connects the book’s structure to how the friend will read it.'],
      "What feature makes Little Windows a better fit for Jo today?",
      {
        title: "A reader new to the town",
        materialLabel: "Book club review",
        material: "Jo joins a club reading stories set in an imaginary town. She has missed the earlier club meetings and is worried about all the place names. Little Windows opens with a street sketch and a key. Stone Steps begins with a message that refers to six streets by name.",
        options: ["Its opening map lets her find each setting as she meets it.", "It asks her to learn the street names before the first chapter.", "It opens with a list of characters who appeared at the earlier meetings."],
        feedback: "Jo needs help finding her way through an unfamiliar setting. The map and its key provide that help."
      }
    ]
  ]);

  lesson('en-g4-t2-two-books-compare-readers', [
    [
      ['sound','A different response to the same pause',0,'For one reader the wait would mean worrying about the dog.','Both readers wanted to forget the dog.','Sam knew the ending before the lights went out.','The second voice explains the discomfort caused by the same pause Sam enjoyed.'],
      "Why did one reader dislike waiting to learn what happened to the dog?"
    ],
    [
      ['compare','Two readers of the same silence','“The blank page let me imagine the cave,” says Len. “I thought the printer had left a page out,” says Flo.','Len treats the blank as deliberate; Flo reads it as a possible error.','Both believe the printer made a mistake.','Neither noticed the blank page.','Both refer to the same feature but interpret its purpose differently.'],
      "How do Len and Flo interpret the blank space on the page?"
    ],
    [
      ['evidence','Make a preference convincing','Ari prefers the opening told by a dog because familiar things feel surprising.','The dog calls a lift a room that secretly changes floors.','The dog names the floors as the lift passes each one.','The back cover calls the narrator a brave dog.','The unusual description makes an everyday lift sound new.'],
      "Which example would support a reader’s praise for the dog’s viewpoint?"
    ],
    [
      ['gap','Compare while giving credit','___ Paz enjoys an unanswered question, Lily prefers an ending she can settle in her mind.','While','Because of','Until after','While lets the two preferences stand alongside each other.'],
      "What do Lia and Jay disagree about?",
      {
        title: "A warning or a rest?",
        materialLabel: "Two reviews",
        material: "Lia called the sudden quiet in chapter four “a warning to keep still”. Jay described exactly the same silence as “a chance for the characters to rest.”",
        options: ["The feeling that the silence creates.", "Whether the characters have become quiet.", "Which chapter contains the silent scene."],
        feedback: "Both name the same moment. Their interpretations of its mood differ."
      }
    ],
    [
      ['edit','Represent both readers fairly','A reviewer writes “Lily dislikes exciting books.” Lily actually says she loves adventure once she knows the animal is safe.','Lily enjoys excitement but wants some reassurance about the animal.','Lily reads only books without animals.','Lily never finishes adventure stories.','The revision keeps the condition on Lily’s enjoyment.'],
      "Which idea could both readers agree on?",
      {
        title: "The empty chair",
        materialLabel: "Panel discussion",
        material: "At the end of a picture book there is an empty chair. Ara says it makes the goodbye feel final. Jin says a chair left ready looks as if somebody might come back.",
        options: ["The empty chair matters to the ending, even though they read it differently.", "The person who left is sure to return for the chair.", "The artist should show who is sitting there."],
        feedback: "Both base their interpretations on the chair. Their disagreement is over what it suggests."
      }
    ],
    [
      ['ask','Go beyond “I liked it”','Both friends call the ending memorable. One remembers the line; the other remembers an illustration.','Which word or image stayed with each of you, and why?','Would you both give the book the same number of stars?','How long did each of you spend reading that final chapter?','The question invites specific, comparable evidence from each reader.'],
      "What question would move the book discussion beyond saying “I liked it”?"
    ],
    [
      ['reply','Recommend without dismissing a friend','Nia likes neat endings. Karim loves a final unanswered question. They are choosing books for different train rides.','Nia might take the solved puzzle; Karim might take the mystery that ends at the locked door.','They should both take the longest book whatever happens.','Karim has misunderstood books because he likes puzzles.','Different recommendations respect both preferences.'],
      "How could Nia and Karim each get a mystery that suits them?"
    ]
  ]);

  lesson('en-g4-t2-two-books', [
    [
      ['sound','Consider the volunteer’s first prediction',0,'The volunteer expected separate short stories to win easily.','The vote gave the long story every vote.','Nobody wanted to read on the journey home.','The expected easy win contrasts with the nearly equal vote that followed.'],
      "What did the volunteer expect before asking readers to choose?"
    ],
    [
      ['compare','Compare how openings work','Story A begins with a narrator asking you to keep a secret. Story B opens with a list of facts that cannot all be true.','A invites trust; B invites the reader to investigate.','A gives a timetable; B asks for a promise.','Both reveal a mystery’s solution in the first line.','The invitation and the contradictory facts create different reasons to read on.'],
      "What different invitations do openings A and B offer the reader?"
    ],
    [
      ['meaning','Carry an expression into a new setting','A review says the final line “left me hanging”. Which new situation uses the expression in the same sense?','The call ended before I heard who had won, leaving me hanging.','I left my jacket hanging from a peg.','The clock left a mark hanging above the shelf.','The reviewer means waiting for a resolution, not being physically suspended.'],
      "What would Mei probably tell a friend about visiting the tower?",
      {
        title: "A queue at the tower",
        materialLabel: "Travel diary",
        material: "After climbing a tower, Mei writes, “The queue was long and the stairs were steep, but that view was worth the wait.”",
        options: ["Allow time for the queue because the view makes it worthwhile.", "Visit only when there is no queue because the view is ordinary.", "Spend longer in the queue so the climb will seem easier."],
        feedback: "Worth the wait shows that the reward justified the inconvenience for Mei."
      }
    ],
    [
      ['edit','Compare features, not just scores','“I give one book five and the other four.” The audience wants to choose what to read on a bus.','Explain where each story lets readers pause and what they carry away.','Give separate scores for the covers and the authors’ portraits.','Add how many copies the shop has sold without describing the books.','The revision supplies a distinction readers can use for their journey.'],
      "Which reason best supports giving Dan Lantern Tales?",
      {
        title: "A book for short trips",
        materialLabel: "Book swap",
        material: "Lantern Tales has a separate story in every chapter. River Chase follows one adventure from start to finish. At the book swap, Dan asks for something he can read on short trips several days apart.",
        options: ["He can finish one episode without needing to remember a continuing plot.", "He can stop anywhere because both books tell exactly the same story.", "He can skip the final chapters to find out how the single adventure ends."],
        feedback: "Separate stories suit reading in short, widely spaced sessions."
      }
    ],
    [
      ['note','Write the final recommendation','Both books are short. One wraps up its joke; the other ends with footsteps behind the hero. Your reader wants something to think about later.','Choose the footsteps: the question at the end will follow you off the bus.','Choose the joke because all short books have identical endings.','Choose neither because a book must be long to raise a question.','The recommendation uses the ending and the reader’s reason for choosing.'],
      "Which recommendation fits a reader who enjoys taking a question off the bus?"
    ]
  ]);

  lesson('en-g4-t2-envelopes-name-the-owner', [
    [
      ['sound','Separate the drawing from its container',0,'Mia owns the drawing she put in the speaker’s folder.','Lee drew the picture before Mia collected it.','The original speaker borrowed the folder from Mia.','Her drawing belongs to Mia, while my folder belongs to the speaker.'],
      "Who owns the drawing inside the speaker’s folder?"
    ],
    [
      ['detail','Track a borrowed notebook','Ravi lent Tess his notebook. Tess copied one page for Lou and returned the notebook.','Lou has a copy and Ravi has the original.','Tess now owns Ravi’s whole notebook.','Lou returned the original notebook to Tess.','Copying a page does not transfer ownership of the notebook.'],
      "Who has the original notebook after the copying is done?"
    ],
    [
      ['edit','Clarify the owner of the coat','“Lena gave Bea her coat.” The writer means the coat already belonged to Bea and Lena was returning it.','Lena returned Bea’s coat to her.','Lena gave her coat to her.','Bea gave Lena the coat she owned.','Naming Bea as the owner makes the handover unambiguous.'],
      "Which sentence makes clear to whom the coat belongs?"
    ],
    [
      ['ask','Resolve a genuinely unclear pronoun','“Mira met Eva after she had posted the cards.” Either girl could have posted them.','Which girl posted the cards?','Which address did the girls put on the cards?','Did Mira and Eva meet each other?','The uncertainty is the identity behind she.'],
      "What would you need to ask before reporting who posted the cards?"
    ],
    [
      ['link','Keep a chain of ownership clear','Maks owns the camera. Jia borrows it. Finn carries the bag containing it.','Finn carries the bag with Maks’s borrowed camera inside.','Finn owns everything inside the bag he carries.','Jia gave her own camera to Maks.','The sentence separates the item’s owner from the person carrying it.'],
      "Who carried the folder between its owner and the teacher?",
      {
        title: "Ana’s folder comes back",
        materialLabel: "Office log",
        material: "Office log: “Ana gave her folder to Kit. Kit delivered it to Mr Cole. After lunch, Mr Cole handed it straight back to Ana.”",
        options: ["Kit.", "Ana.", "Mr Cole."],
        feedback: "Kit receives the folder from Ana and takes it to Mr Cole before its return."
      }
    ],
    [
      ['gap','Choose the possessive','This envelope belongs to us, but the two maps inside belong to the visiting team. The maps are ___.','theirs','their','they','The maps are theirs is complete without a following noun.'],
      "Which edit keeps the ownership clear?",
      {
        title: "The twins’ blue folder",
        materialLabel: "Handover note",
        material: "The twins left their blue folder with their coach overnight. A teammate later wrote: “The coach returned his blue folder to the twins.”",
        options: ["The coach gave the twins their blue folder back.", "The coach gave the twins his blue folder back.", "The twins gave their coach his folder back."],
        feedback: "The twins already owned the folder. The coach was looking after it temporarily."
      }
    ],
    [
      ['note','Leave a clear desk note','Theo found Sal’s pass in Ari’s tray. Theo will leave the pass with the coach. Sal needs to collect it.','Sal, your pass was in Ari’s tray. Please collect it from the coach.','Ari, Theo will collect your tray from Sal.','It was in his thing. She has it now.','The note names the owner, the former location and the new collection point.'],
      "Which desk note would tell Sal how to get the pass back?"
    ]
  ]);

  lesson('en-g4-t2-envelopes-rebuild-a-route', [
    [
      ['sound','Identify the middle link',0,'The speaker carried the card from the classroom to the office.','Max collected the card before it reached school.','The office sent the card back to the classroom.','The speaker took it to the office after it arrived in class.'],
      "What part did the speaker play in the card’s journey?"
    ],
    [
      ['order','What happened before collection?','Dated log: Mon, parcel left at sports hall. Tue, coach passed it to Lee. Wed, Lee gave it to reception. Thu, owner collected it.','Lee took the parcel to reception.','The coach collected it from the owner.','The owner left it at the hall.','The Wednesday handover immediately precedes the Thursday collection.'],
      "Where did Lee take the parcel before it was collected?"
    ],
    [
      ['detail','One parcel, two journeys','Bev carried an empty tube to the art room. Jules put the poster into it and carried it to the office.','The poster travelled only on the second journey.','Bev carried the poster to the art room.','The empty tube stayed at the office all day.','The poster was added after the first journey ended.'],
      "How did the parcel’s second journey differ from its first?"
    ],
    [
      ['edit','Untangle a flashback','“I gave the card to Kay. Earlier Pat had slipped it under my door.” You want an account in time order.','Pat slipped the card under my door. Later I gave it to Kay.','Kay slipped my door under the card before I met Pat.','I gave Pat the card after Kay posted it to me.','Earlier marks Pat’s delivery as the first action.'],
      "Who held the card immediately before the person telling this story?",
      {
        title: "The card at the fountain",
        materialLabel: "Courier’s account",
        material: "“By the time I delivered the card to the office, it had already changed hands twice. Luis found it by the fountain and gave it to the caretaker, who passed it to me.”",
        options: ["The caretaker.", "Luis.", "The office worker."],
        feedback: "The caretaker passed it to the speaker, who then delivered it to the office."
      }
    ],
    [
      ['gap','Use the earlier past','By the time the office closed, someone ___ the package to the caretaker.','had taken','will take','is taking','Had taken shows that delivery was already complete at closing time.'],
      "Which ending puts the van’s departure at the right time?",
      {
        title: "A runner misses the van",
        materialLabel: "Post-office note",
        material: "Post-office note: “The runner reached the counter at 4:05. The van had left at 4:00.” A caption begins, “By the time the runner reached the counter, the van ___.”",
        options: ["had already left", "was about to leave", "would leave five minutes later"],
        feedback: "The van left five minutes before the runner arrived. Had already left marks that earlier event."
      }
    ],
    [
      ['limit','Find the missing link','The log shows an envelope at the music room at 10 and at the office at 11. Neither helper signed the delivery box.','Who carried it between those two places.','Whether it was at the office at eleven.','Whether a music room appears in the record.','The times settle the locations but do not name the carrier.'],
      "What information is missing between the two places in the log?"
    ],
    [
      ['note','Hand over without losing a step','The captain needs both locations and who moved the note. Mai took it from the boat to the tower; Yan brought it back.','Mai took the note to the tower. Yan returned it to the boat.','Yan made two trips to the tower with the boat.','The note once spent time in several places.','The note identifies both directions and the person responsible for each one.'],
      "Which account names the carrier on each part of the note’s journey?"
    ]
  ]);

  lesson('en-g4-t2-envelopes', [
    [
      ['sound','Understand the empty reply card',0,'A new blank card travelled back with the unsigned drawing.','The fifth reply contained a complaint about the picture.','The four other replies had not reached the class.','The class received the drawing and a blank card for a reply still to be written.'],
      "What came back with the unsigned drawing?"
    ],
    [
      ['infer','Revisit the missing parcel','The delivery book says a scarf was collected. Its owner insists she never signed. Later a photograph shows a second scarf with the same striped wrapper.','Two lookalike parcels may explain the disagreement.','The owner certainly signed both receipts.','The delivery book proves that both scarves reached the same person.','The photograph creates another possible explanation; it does not identify the collector.'],
      "How might the two accounts of the missing parcel both be true?"
    ],
    [
      ['edit','Repair a reference across sentences','“Ada gave Luna the poster. She folded it.” A witness saw Luna fold the poster.','Ada gave Luna the poster, and Luna folded it.','She gave her the poster, and she folded it.','Luna gave her folded poster back before Ada arrived.','Naming the person at the change of action preserves the witness’s account.'],
      "How should Rosa describe what she did?",
      {
        title: "Eva’s postcard",
        materialLabel: "Message",
        material: "Malik gave Rosa a postcard and said, “This is for your cousin Eva. Could you pass it on when you see her?” The next week Rosa posted the card.",
        options: ["I forwarded Eva’s postcard to her.", "I returned Malik’s postcard to him.", "I sent my own postcard to Malik’s cousin."],
        feedback: "Eva is the intended recipient. Rosa acts as the person passing it on."
      }
    ],
    [
      ['link','Hold belief apart from discovery','Lio thought the blank envelope meant the picture had gone missing. In fact it was stuck to the flap.','Although Lio believed it was lost, the picture had stayed in the envelope.','The picture disappeared because Lio later found it.','The blank envelope proves the sender forgot to draw.','The sentence keeps the first impression and the discovery separate.'],
      "Which sentence keeps Lio’s belief distinct from the picture’s real location?"
    ],
    [
      ['evidence','Check a proposed timeline','Could the note have been written after the show? The only dated photograph shows the note pinned beside the stage before the first actor arrived.','The photograph rules out writing that same note after the show.','The note can only have been written during the final song.','The photograph proves exactly who wrote it.','An object visible beforehand already existed, although its author remains unknown.'],
      "When was the new stamp most likely put on the postcard?",
      {
        title: "Back on the mat",
        materialLabel: "Returned mail",
        material: "“I found the postcard on my own mat again. I had posted it on Monday. Across the front was a fresh stamp: ADDRESS UNKNOWN.”",
        options: ["After it was posted and before it arrived back at the writer’s home.", "After the writer picked it up from the mat for the second time.", "Before the writer addressed and posted it on Monday."],
        feedback: "The stamp explains its return and was already on the postcard when the writer found it."
      }
    ],
    [
      ['headline','Choose an accurate ending','Three families thought a map had been taken. The cleaner eventually unfolded the noticeboard cover: the map was still pinned underneath it.','Missing Map Had Never Left the Board','Cleaner Admits Taking Everyone’s Map','New Map Still Needed After Search','The first heading reports the discovery without inventing blame.'],
      "Which headline fits the discovery about the missing map?"
    ]
  ]);

  lesson('en-g4-t2-quiet-room-listen-from-the-back', [
    [
      ['sound','Compare the two listening points',0,'The speaker’s voice was clear beside the piano.','The fan was louder than the voice everywhere.','Listeners beside the piano heard only the ends of sentences.','The listener reports a difference between the piano and the last row.'],
      "At which listening point did the speaker report a clear voice?"
    ],
    [
      ['evidence','Measure understanding at a seat','The organiser says the final instruction was clear in the back corner.','A listener there repeats the correct room number and meeting time.','A listener there notices that someone is speaking.','The speaker can hear the microphone beside the stage.','Repeating the information tests understanding rather than mere audibility.'],
      "Which part of the instruction needs checking at the back of the room?",
      {
        title: "A ticket from the box",
        materialLabel: "Listening check",
        material: "The host said, “Take a blue ticket from the box.” A pupil in the back row wrote down “Take a ticket from the box” and picked up a yellow one.",
        options: ["The word giving the ticket colour.", "The instruction to take a ticket.", "The place where the tickets are kept."],
        feedback: "The pupil followed the action and found the box, but their written words omit the colour."
      }
    ],
    [
      ['limit','Avoid a stronger claim than your test','One back-row listener correctly repeated three words when the window was closed.','Whether other listeners can follow full sentences with the window open.','Whether that listener repeated three words.','Whether the window was closed for that check.','Other people, longer speech and a different room condition remain untested.'],
      "What does the single listening test leave unknown about the open window?"
    ],
    [
      ['plan','Keep the test comparable','You want to know if a hanging curtain improves speech at the back.','Use the same speaker, phrase and listener position with the curtain open and closed.','Move the listener closer when you close the curtain.','Test loud music first and a whispered word second.','Holding the other conditions steady makes the curtain the main difference.'],
      "Why do the two perfect results tell us little about hearing across the room?",
      {
        title: "The middle row",
        materialLabel: "Test report",
        material: "In a seat test, the front-row volunteers repeat an instruction after hearing it once. The middle-row volunteers see the instruction on a card before hearing it. Both groups repeat every word correctly.",
        options: ["One group could use what it had already read.", "The groups repeated exactly the same words.", "The front group was closer to the middle group."],
        feedback: "Seeing the script provides a second way to know the words, so hearing alone was not compared."
      }
    ],
    [
      ['ask','Check exactly what was missed','A pupil says, “I could hear the teacher, but I went to the wrong table.”','Which table number did you hear when the teacher gave the instruction?','Could you hear when the teacher started and stopped speaking?','Did you see the teacher pointing towards the tables?','The answer separates hearing a voice from understanding the information.'],
      "How could the helper check exactly which part of the instruction was lost?"
    ],
    [
      ['edit','Describe the listening condition','The report says, “It worked behind.” The test took place at the last seat, with the fan off.','At the last seat I heard every word while the fan was off.','It worked for everybody in every room.','The fan makes no difference at any time.','A useful report names the seat and the condition that was actually tested.'],
      "Which sentence gives the conditions under which every word was heard?"
    ],
    [
      ['compare','Choose the more informative record','Trial A records only “good” at the back. Trial B records that the child repeated both names but missed the date.','B shows which information arrived and which did not.','A shows more about the words the child understood.','Both records prove all listeners heard every word.','The specific items can guide a further check.'],
      "Why would record B be more helpful for planning the next sound check?"
    ],
    [
      ['reply','Respond to the front-row helper','“It was loud enough here, so the whole class must have heard it.”','Could we check the last row too, using the same instruction?','Then the pupil at the back must have invented the problem.','Let’s move every listener to the front before checking the back.','The reply suggests a direct check at the position still in question.'],
      "How should the team follow up the helper’s front-row report?"
    ]
  ]);

  lesson('en-g4-t2-quiet-room-weigh-two-plans', [
    [
      ['sound','Hear an agreed benefit',0,'The speaker agrees that the circle of chairs made joining in easier.','The speaker thinks chair position can never matter.','Neither group had enough time to talk.','I agree about the chairs introduces agreement before the caution about extra time.'],
      "What benefit does the speaker recognise in the circle of chairs?"
    ],
    [
      ['compare','Choose what each plan offers','Plan A uses written cards for private questions; Plan B gives partners time to rehearse speaking. The goal is to hear from pupils who avoid the microphone.','A removes the need to speak aloud; B prepares pupils to speak.','Both require every pupil to read a card aloud in public.','Neither gives quieter pupils a way to take part.','The two plans reduce different barriers.'],
      "How do the two plans give quiet pupils different ways to contribute?"
    ],
    [
      ['evidence','Support a limited recommendation','A pair rehearsal was tried with one class. Six pupils who had been silent in the first discussion contributed after rehearsal.','More previously silent pupils contributed during this trial.','Pair rehearsal will work equally well in all classes.','The six pupils now prefer public speeches.','The observation supports a claim about this group and occasion.'],
      "What can the trial show about pupils who had previously stayed silent?"
    ],
    [
      ['limit','Separate speaking time from arrangement','Eight children in a circle had fifteen minutes; sixteen children in rows had ten. More of the circle spoke.','Whether size, time or seating explains the difference.','Which group had longer.','Whether there were chairs in rows.','Group size and time changed along with seating.'],
      "What remains uncertain when the team changes seating and speaking time together?"
    ],
    [
      ['plan','Design the follow-up','The organiser wants to compare question cards and partner talk with the same class.','Try similar topics for equal times and record how many different pupils contribute.','Give the cards to the smallest group twice as long.','Count how many pencils are on the teacher’s desk afterwards.','The plan makes contributions more comparable and measures the intended outcome.'],
      "Which follow-up would answer the organiser’s new question?",
      {
        title: "A question from the back",
        materialLabel: "Committee notes",
        material: "Committee notes: “More pupils spoke in the circle. Our observer counted speakers only.” The next organiser asks, “Did the pupils at the back understand the instructions better too?”",
        options: ["Ask back-row listeners to repeat the instructions they hear.", "Count how many people volunteer to speak in the circle again.", "Ask the speaker whether the room looks full from the front."],
        feedback: "Listening comprehension needs its own check. A count of speakers does not supply it."
      }
    ],
    [
      ['gap','Add a careful qualification','The card box drew useful questions. ___, a single confident table wrote most of them.','However','Therefore','For instance, every pupil','However signals the limitation that follows the positive finding.'],
      "Which sentence accurately records the chair’s recommendation?",
      {
        title: "A circle in the field",
        materialLabel: "Chair’s proposal",
        material: "The small discussion circle worked well indoors. The next event will be in an open field. The chair recommends the circle there on one condition: even the people at its edge must be able to hear.",
        options: ["Use a circle outdoors if the people at its edge can hear.", "Use the circle outdoors because people at its edge could hear indoors.", "Use the circle only indoors until every pupil has spoken."],
        feedback: "The chair’s condition concerns hearing at the new outdoor event."
      }
    ],
    [
      ['note','Write to the next organiser','A short trial found partner talk helped pupils prepare, but there was no chance to check a large hall.','Use partner talk again, then check whether pupils can hear each other in the hall.','Guarantee it will work in every hall without further checks.','Cancel all talk because the first room was small.','The recommendation uses the evidence and names the remaining question.'],
      "What should the organiser recommend after the partner-talk trial?"
    ]
  ]);

  lesson('en-g4-t2-quiet-room', [
    [
      ['sound','Challenge what a pile can show',0,'Six cards in the same handwriting could contain ideas from a whole table.','Every card definitely came from a different writer.','Only the loudest children wrote cards.','One person can write down other children’s ideas, so handwriting does not identify every contributor.'],
      "Why might a pile of cards underestimate the number of contributors?"
    ],
    [
      ['limit','Two meanings of participation','A report says “all pupils participated” because every table submitted a question. Each table held six pupils.','Whether each individual offered an idea.','Whether each table submitted something.','Whether the tables had pupils at them.','A table-level result cannot establish individual participation.'],
      "What should the report say to match the record?",
      {
        title: "Five cards, two voices",
        materialLabel: "Meeting record",
        material: "Five pupils each handed in a question card. The host had time to read only two of the cards aloud. The event report says, “Five pupils had their questions heard by the audience.”",
        options: ["Five pupils submitted questions and two of the cards were read aloud.", "Two pupils submitted questions and five cards were read aloud.", "Five pupils read their own question cards aloud to the audience."],
        feedback: "Handing in a card and having it read aloud are separate events with different totals."
      }
    ],
    [
      ['evidence','Measure whose voices reach the event','The host wants to check whether pupils who usually stay quiet can contribute without naming them in a public report.','Invite anonymous exit slips asking whether each pupil shared an idea and how.','Display a public list of the pupils the host guessed were shy.','Weigh the pile of cards and treat its weight as a head count.','The slips ask about individual experience and keep the published record private.'],
      "How could the organiser learn whose ideas reached the discussion?"
    ],
    [
      ['plan','Adapt the idea to a windy field','The host wants written questions on an outdoor nature walk. Loose paper blew away in rehearsal.','Clip cards to boards and collect them in a closed pouch at each stop.','Use even smaller loose slips and leave them on the grass.','Require every child to shout across the field instead.','The plan retains a written option and solves the outdoor obstacle.'],
      "Which change preserves the original benefit and solves the new problem?",
      {
        title: "Question cards in the wind",
        materialLabel: "Outdoor rehearsal",
        material: "At an indoor event quiet pupils could put written questions in a box. For the next event on a windy field, organisers still want a written option. In rehearsal, loose slips blew away on the walk to the box.",
        options: ["Give each group a lidded box at its own stop.", "Read every question aloud before carrying it across the field.", "Move the same open box to the far end of the field."],
        feedback: "A nearby closed box protects the slips and retains a way to participate without speaking."
      }
    ],
    [
      ['reply','Revise after useful criticism','“Your question box helps confident writers, but some visitors cannot write quickly.”','Offer a partner or helper to take down the visitor’s own words, then check the wording with them.','Ask the quickest writer to invent questions for the whole group.','Remove all ways of asking questions except writing.','The change keeps the visitor’s idea while reducing the writing barrier.'],
      "How could a visitor who finds writing difficult still contribute in their own words?"
    ]
  ]);

  return courses;
});
