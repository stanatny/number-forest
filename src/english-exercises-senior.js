/* Additional English Harbour practice. Each case has a fresh source and separately reasoned answers. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnglishExercisesSenior = factory();
})(globalThis, function () {
  'use strict';

  const lessons = {};
  const instructions = {
    listen: 'Listen again. Which answer does the recording support?',
    detail: 'Find the detail in the text that answers the question.',
    infer: 'Use the clues to choose the best explanation.',
    phrase: 'Choose the wording that keeps the intended meaning.',
    limit: 'Choose the conclusion that the evidence supports.',
    edit: 'Choose the revision that solves the problem.',
    judge: 'Compare the suggestions and choose the one that fits.',
    check: 'Which check would give you the information you need?',
    order: 'Follow the sequence and choose the correct answer.',
    voice: 'Choose the reply that fits the speaker and audience.'
  };
  const observations = {
    listen: '重听后请孩子指出支撑选择的声音细节。',
    detail: '请孩子指出原文中能确定这一细节的词句。',
    infer: '请孩子说明哪条线索支持推断，还有什么不确定。',
    phrase: '请孩子解释改写前后保留下来的意思。',
    limit: '请孩子比较原文证据和结论的适用范围。',
    edit: '请孩子说明修改后的哪一处解决了具体问题。',
    judge: '请孩子比较两个方案，并指出影响选择的条件。',
    check: '请孩子说出怎样的观察结果能回答问题。',
    order: '请孩子指出能排定先后的时间词或关联词。',
    voice: '请孩子解释读者或对话伙伴最需要知道什么。'
  };

  // Rows give the skill, question, answer, two distractors and the reason for the key.
  // The per-case offset and irregular sequence distribute the answer across all three positions.
  const positions = [1, 2, 0, 2, 1, 0, 0, 2, 1];
  function add(id, label, passage, rows) {
    const offset = Array.from(id).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % positions.length;
    lessons[id] = rows.map(([skill, title, correct, firstFoil, secondFoil, feedback, transfer], i) => {
      const answer = positions[(offset + i) % positions.length];
      const options = [firstFoil, secondFoil];
      options.splice(answer, 0, correct);
      const source = skill === 'listen' ? {kind: 'listening', listenFrom: 0}
        : {kind: 'reading', materialLabel: transfer ? 'Try it in a new situation' : label, material: transfer || passage};
      return {title, readQuestion: title, instruction: instructions[skill], ...source, options, answer, feedback, observe: observations[skill]};
    });
  }

  add('en-5-bench-ask', 'At the drawing table',
    'Aya has just joined art club. Max slides a sketch towards her. “I can finish the wheels for you.” Aya covers the page. “I want to draw those myself. Could you hold the ruler still?” Later she hands him a second sheet. “Now let us invent a bicycle together.”', [
      ['listen', 'What was the speaker doing when Ben came over?', 'Tying a shoe.', 'Looking for a lost rope.', 'Calling someone over.', 'The speaker explains why they sat down by the gate.'],
      ['detail', 'What help does the new club member ask for?', 'Holding the ruler.', 'Drawing the wheels.', 'Choosing the bicycle colour.', 'Aya names the part she wants Max to hold.'],
      ['infer', 'Why does Aya cover the first page?', 'She wants control over her drawing.', 'She is done drawing for today.', 'She is hiding the ruler.', 'Her next words explain which part she wants to do herself.'],
      ['voice', 'How could Max check before reaching for the pencil?', 'Would you like help with any part?', 'Which wheel shall I finish first?', 'Do you always draw bicycles?', 'An open offer lets Aya decide whether she wants help at all.'],
      ['phrase', 'What does “those” stand for?', 'The wheels.', 'The sheets.', 'The pencils.', '“Those” refers back to the wheels Max offered to finish.'],
      ['order', 'When does drawing together become welcome?', 'When Aya offers the second sheet.', 'As soon as Max sees the first sketch.', 'When Aya covers the first drawing.', 'The invitation to work together comes with the second sheet.'],
      ['limit', 'What can Max tell about Aya now?', 'The help she wants can change with the task.', 'She likes everyone to finish her work.', 'She always chooses a partner first.', 'She asks for limited help first and invites shared drawing later.'],
      ['judge', 'A new child is staring at a jigsaw. What is a useful first move?', 'Ask whether they want a clue or time to try.', 'Show the correct position of the next piece before asking whether they want a hint.', 'Assume they want to be left alone.', 'Checking the preference gives the child a choice before the helper acts.', 'Kai stands beside a half-built jigsaw, holding one piece. A helper has just arrived and has not heard Kai ask for anything.']
    ]);

  add('en-5-bench-reason', 'The tray by the tap',
    'On Monday, four paintbrushes were left in the sink after art club. On Tuesday, Lina put a tray beside the tap. One brush was left. On Tuesday the club also finished ten minutes early, giving everyone longer to tidy up. Lina wants to keep a record for another week.', [
      ['listen', 'What else changed after the seat sign went up?', 'The weather became sunnier.', 'The seat moved into the shade.', 'A teacher took the sign away.', 'The speaker mentions sunnier weather as another possible reason for using the seat.'],
      ['detail', 'Which count belongs to Tuesday?', 'One brush in the sink.', 'Four brushes in the tray.', 'Ten brushes on the table.', 'One brush was left in the sink on the day of the tray.'],
      ['limit', 'Which sentence belongs in the club diary?', 'Fewer brushes remained on the day with the tray.', 'Every pupil who used the tray put all the brushes back.', 'Early finishes always clear the sink.', 'The counts establish a change, but its cause is still uncertain.'],
      ['infer', 'Why does the earlier finish matter?', 'It gave tidiers more time on the second day.', 'It stopped Lina counting any brushes.', 'It forced the club to use fewer colours.', 'Time to tidy changed at the same time as the tray.'],
      ['check', 'Which pair of sessions would best test the tray?', 'Same tidy-up time, with and without the tray.', 'Two different clubs, both with trays.', 'A short tidy-up on Monday and a longer one on Tuesday.', 'Keeping the available time alike helps isolate the effect of the tray.'],
      ['phrase', 'Which word fits “The tray ___ have helped”?', 'may', 'must always', 'has certainly', '“May have helped” keeps the explanation possible without making it certain.'],
      ['edit', 'Which detail strengthens a new diary entry?', 'Six pupils attended each of the next two sessions.', 'Lina bought her favourite colour of tray.', 'The cupboard has an interesting handle.', 'Attendance helps a reader judge how comparable the sessions were.', 'A craft club is testing a brush tray in another room. Its two diary entries give the number of brushes left, but say little about how busy the sessions were.']
    ]);

  add('en-5-autumn-bench', 'Two letters about a chess table',
    'Ivo writes: “At lunch I counted five different chess opponents. The board has brought us together. Please leave it on the shared table.” Meg replies: “I played Ivo twice myself. A board is a good invitation. But my friend brought her lunch and turned away when she saw pieces spread across the only clear table. Could we keep the game on a tray that lifts off?”', [
      ['listen', 'What part of the bench activity does the helper want to keep?', 'Calling out bus names as a game.', 'Keeping the whole bench for players.', 'Asking every sitter to count buses.', 'The helper likes the game and wants the bench to feel open as well.'],
      ['detail', 'Which observation does Ivo use for his proposal?', 'He counted five different opponents.', 'He sold five chess sets.', 'He watched five people eat there.', 'Ivo reports a count and uses it to argue for keeping the board.'],
      ['infer', 'What do both letter writers value?', 'The chance to meet through a game.', 'A permanent chess-only table.', 'An empty table all lunchtime.', 'Meg calls the board an invitation and has played there herself.'],
      ['limit', 'Which claim goes beyond Meg’s evidence?', 'No one with a lunchbox ever finds a place.', 'One friend walked away.', 'The chess pieces occupied clear space.', 'Meg describes one friend on one occasion, not every pupil.'],
      ['judge', 'How does the tray answer the disagreement?', 'A game can stay ready while the table can be freed.', 'Chess players must switch to a shorter game.', 'Lunch will have its own new room.', 'The proposal makes the existing board movable.'],
      ['voice', 'What could Ivo ask Meg after a trial?', 'Did your friend find room when we lifted the tray?', 'Did another player offer your friend a place in the chess game?', 'Did the chess players find the board easy to carry?', 'This question checks the access problem that Meg actually raised.', 'At a new trial the board sits on a tray. Meg’s friend arrives with lunch. Ivo puts the tray on a side shelf and later asks Meg about the trial.']
    ]);

  add('en-5-soundwalk-listen', 'An afternoon recording',
    'At 2:10 we recorded a low hum. It continued under a much louder clank. Then the hum stopped, but the clank came twice more. Our recorder was behind a solid fence. Mina wrote “a machine for sure”. Sol wrote down the pattern and left a space for the source.', [
      ['listen', 'What happened just before the groups of taps?', 'A bus pulled away with a hiss.', 'A bird called twice.', 'A gate slammed shut.', 'The hiss comes first in the recording described by the speaker.'],
      ['order', 'Which sound continued after the hum stopped?', 'The clank.', 'A whistle.', 'The hiss of water.', 'The clank came twice more after the hum ended.'],
      ['phrase', 'Which note describes volume?', 'The clank was louder than the hum.', 'The hum was near a machine.', 'The clank came twice more.', '“Louder” compares how strong the sounds were.'],
      ['detail', 'Which note describes a continuous sound?', 'A hum ran underneath the clank.', 'There were two final blows.', 'A metal gate was in view.', 'A sound that continues underneath another has not stopped between beats.'],
      ['limit', 'Why does Sol leave the source blank?', 'A fence hid whatever made the sounds.', 'The recording had no sound.', 'Mina had already measured the fence.', 'The pattern can be recorded even when its maker cannot be seen.'],
      ['edit', 'Which replacement for “a machine for sure” sticks to hearing?', 'A steady, low sound followed by sharp knocks.', 'The person behind the fence stopped a motor and shut a metal gate.', 'Two machines broke down.', 'The new note reports qualities of the sound instead of inventing a cause.'],
      ['check', 'How could the group investigate the source?', 'Compare the recording with a sound made in view.', 'Make the recording louder and guess immediately.', 'Delete the quiet section.', 'A known source gives the group something to compare with the hidden one.'],
      ['judge', 'Which sign in a listening map best represents separate clanks?', 'Three short marks with spaces.', 'One unbroken line for the whole track.', 'An arrow labelled “engine”.', 'Separate marks show brief events without naming an unseen source.', 'A visitor to a covered yard hears three brief clanks, each followed by a gap. The source is out of sight. She wants a symbol for her listening map.']
    ]);

  add('en-5-soundwalk-pause', 'Testing the courtyard guide',
    'The guide says, “Reach the arch. Listen for the echo. Turn left by the clock.” Olek tries it with his cousin. She hears the turn instruction, but they have already walked past the arch. In the next version he puts a bell before the listening stop and a quiet gap before the turn.', [
      ['listen', 'Who noticed a bird at the fountain?', 'The speaker’s little sister.', 'The person who recorded the guide.', 'A cyclist crossing the street.', 'The speaker contrasts the sister’s discovery with hearing only water.'],
      ['detail', 'What goes wrong on the first walk?', 'The listeners pass the place for the echo.', 'The clock points the wrong way.', 'The bell hides the first word.', 'They hear the turn instruction after walking past the arch.'],
      ['order', 'Where should the quiet gap go?', 'After reaching the arch and before the left turn.', 'After the walkers have left the clock behind.', 'Before the walkers know where to stop.', 'People need a chance to listen while they are still at the arch.'],
      ['voice', 'Which new line gives walkers control?', 'Pause here and press play when you have tried it.', 'Keep pace with my voice at all times.', 'Listen carefully as you rush to the clock.', 'A pause controlled by the walkers accommodates different listening times.'],
      ['infer', 'What does the bell do in the revision?', 'It tells walkers that a listening stop is coming.', 'It tells them how far they have walked.', 'It proves the echo was recorded indoors.', 'The cue comes before the stop, where it can prepare the walkers.'],
      ['check', 'Which observation would tell Olek that the timing works?', 'New walkers stop at the arch before turning.', 'The bell sounds pleasing in his bedroom.', 'The final recording is longer.', 'Watching walkers shows whether the instruction arrives in time.'],
      ['edit', 'Which ending suits a listener who heard no echo?', 'Try once more, then rejoin the route at the clock.', 'If there is no echo, walk beyond the clock until you come to another arch.', 'Skip the rest of the guide.', 'This gives a specific second chance and a way to continue.', 'Two new walkers try the guide on a windy day. They reach the arch, but the wind covers the echo. The clock is the next clear landmark.']
    ]);

  add('en-5-autumn-soundwalk', 'A map for two first-time visitors',
    'A sound artist records the covered market. Version A names each stall during the walk. Version B gives directions before each aisle and leaves the walk itself quiet. Nessa, who knows the stalls, enjoys hearing footsteps in B. Raf, visiting alone for the first time, asks how to tell when he has reached the fish stall.', [
      ['listen', 'What did the producer keep in the revised track?', 'Directions along the route.', 'A description over every sound.', 'Only the recorded bicycle bell.', 'The producer kept directions so listeners would not worry about losing the route.'],
      ['detail', 'What makes B a good fit for Nessa?', 'She already knows where the stalls are.', 'She wants every sound explained.', 'She is looking for the fish stall.', 'Her familiarity lets her pay attention to the sounds in the gaps.'],
      ['infer', 'What is Raf missing?', 'A cue marking the end of a section.', 'A longer list of all market sounds.', 'A quieter pair of shoes.', 'He asks how to recognise his arrival at a particular stall.'],
      ['judge', 'Which revision helps Raf while keeping Nessa’s favourite feature?', 'Add one arrival landmark, then leave the aisle quiet.', 'Describe all the footsteps throughout the walk.', 'Remove the directions before each aisle.', 'A short landmark helps navigation and preserves the listening space.'],
      ['phrase', 'Which sentence fairly compares the two reviews?', 'B gives Nessa freedom but leaves Raf uncertain at one stop.', 'Both visitors prefer a voice throughout the market.', 'Raf dislikes listening to real places.', 'The comparison recognises each visitor’s experience without exaggerating it.'],
      ['check', 'Which pair should test the next version?', 'Someone who knows the route and someone new to it.', 'Two staff members who both helped choose all the landmarks.', 'Two people listening only at home.', 'The trial needs both kinds of visitor walking the actual route.', 'A railway museum makes a trail with spoken landmarks and quiet sections. It wants the trail to work equally well for regular visitors and newcomers.']
    ]);

  function caseText(id, label, passage, questions) {
    const rows = questions.trim().split('\n').map(line => line.trim().split('|'));
    add(id, label, passage, rows);
  }

  caseText('en-5-stage-view', 'A missing prop',
    'Mara watched from the wings. A green scarf slid under the screen. From behind it came a sneeze. After the show, Jai told her that the scarf had caught on his boot. Mara had seen the scarf move. The screen had hidden Jai the whole time.', `
    listen|How did the speaker learn about the sneeze on stage?|The king told the speaker later.|The speaker saw the king sneeze.|A note fell from the crown.|The king gave this detail after the event.
    detail|Which event did Mara see?|A scarf slid under a screen.|Jai pulled a scarf off his boot.|An actor picked up the scarf.|The account places the moving scarf in Mara’s view.
    infer|Why can Mara report a sneeze but leave the person unnamed?|She heard it from behind the screen.|Jai was the only actor on stage.|She did not notice a green scarf.|Hearing an event does not identify an unseen speaker.
    phrase|Which sentence gives Jai credit for his account?|According to Jai, the scarf caught on his boot.|Obviously the scarf was caught on a boot.|I watched Jai catch the scarf.|“According to” names the person who gave the information.
    limit|What does the order of the scarf and the sneeze establish?|The scarf moved before Mara heard the sneeze.|The scarf caught on the boot because the sneeze shook the screen.|The scarf made Jai sneeze.|Sequence alone does not establish a cause.
    voice|What might Mara reasonably tell the audience?|From my side, only the scarf was visible.|I know how every actor felt.|Everyone had the same view as I did.|Mara can describe the limits of her own position.
    check|Who could best check what actually caught the scarf?|Someone who could see the floor behind the screen.|Someone following the show on the radio.|Someone who only arrived for the bows.|The detail concerns a hidden physical contact.
    edit|Which line would repair “I saw Jai trip”?|I saw the scarf move; Jai later explained how.|I heard that I saw Jai trip.|Jai must have been very embarrassed.|The revision separates observation from a later report.|Mara is editing a witness note. She saw a scarf move but a screen hid Jai’s feet. Jai explained the accident to her later.`);

  caseText('en-5-stage-thought', 'At the curtain',
    'Lou folded her cue card once, then again. When her partner mouthed the first word, Lou unfolded it, lifted her chin and spoke. At the bows she still held the card, now flat against her palm. The story never tells us how she felt.', `
    listen|What happened to the paper moon at first?|One corner bent.|It fell to the floor.|It covered a written cue.|The speaker describes Nia’s grip leaving a visible mark.
    detail|What did Lou do immediately after her partner helped?|She opened the folded card.|She folded it a third time.|She took a bow.|Unfolding comes between the silent cue and speaking.
    infer|Which change suggests growing confidence?|Lou lifts her chin and starts to speak.|Her partner knows the opening word.|The audience sits in rows.|Lou’s own posture and action change together.
    limit|What is uncertain even after Lou speaks?|Whether she has forgotten all her worries.|Whether she looked up after her partner’s silent cue.|Whether she kept the card.|The scene shows what Lou does without giving full access to her feelings.
    phrase|What does “mouthed” mean in this scene?|Formed the word silently with the lips.|Shouted the line across the stage.|Wrote the word on the card.|Lou sees a cue from her partner without a spoken interruption.
    edit|Which detail would show renewed worry?|Her fingers start folding the corner again.|A second spotlight turns on.|The curtain is dark blue.|The repeated gesture links worry to an earlier moment.
    judge|Which pair best supports a reading of change?|A tightly folded card and a flat card at the bows.|A card and a curtain of different colours.|The first word and the final programme.|The two appearances of the same object show how Lou handles it differently.|An illustrator wants a pair of picture details for Lou’s rehearsal poster. The two details should show a change without a word about feelings.`);

  caseText('en-5-autumn-substitute', 'The empty chair',
    '“I dragged an empty chair into the pool of light. I thought I was filling an awkward pause. Then the actor playing Aunt May sat on it and said, ‘Have you come far?’ The visitor answered at once. At supper she told me she had forgotten the first line but still remembered her character’s journey.”', `
    listen|What was the actor in the silver hat looking for?|A floor mark made of tape.|The owl’s missing script.|The child who had whispered.|The actor explains that the slow walk was a search for the mark.
    detail|Who explains the forgotten line?|The actor playing the visitor.|The person moving the chair.|Aunt May during the scene.|The visitor offers the explanation later at supper.
    infer|Why might Aunt May’s question help?|The visitor could answer from the journey she remembered.|It gave the visitor the exact opening words she had forgotten.|It stopped the scene before the audience noticed.|The question gave the visitor a way back into her role.
    limit|Which idea is the narrator’s belief during the pause?|Moving the chair would fill the silence.|Aunt May had planned the whole rescue.|The visitor had lost her script at supper.|“I thought” identifies the narrator’s purpose at that moment.
    edit|Which continuation stays inside the narrator’s view?|I heard her clear answer and stopped dragging the chair.|Inside her head, every lost word returned.|The visitor had definitely been waiting for my chair.|The narrator can report an audible answer and a personal action.
    phrase|Which clause shows hindsight?|Only later did I learn why she had hesitated.|I am pulling the chair towards the light.|May I take this chair?|“Only later” separates what the narrator learned afterwards from what was known on stage.|A pupil is writing a new account of a pause in a play. The reason for the pause was explained afterwards. She wants to mark when she learned it.`);

  caseText('en-5-seed-label', 'A packet from the garden club',
    'Sow three peas in each pot. Cover them with a finger’s width of soil. Set the pots on a bright shelf. Check the soil each morning and water when the top feels dry. Our card says nothing about moving the plants outdoors.', `
    listen|What should a borrower return when the beans are planted?|The empty packet.|The first pot immediately.|All six beans unused.|The owner asks for the packet after its seeds have been used.
    detail|How many peas should go into two pots?|Six.|Three.|Nine.|The instruction gives a rate of three per pot.
    order|Which job comes immediately after sowing?|Cover the peas with soil.|Move them outside.|Wait for the shelf to dry.|Covering is the next step on the card.
    judge|The top still feels damp this morning. What follows the card?|Check again tomorrow without adding water now.|Water immediately because it is morning.|Empty the pots onto the shelf.|Checking is daily; watering depends on dryness.
    phrase|What does “each” tell the grower?|The same number goes into every pot.|Three peas must be shared across all pots.|Only the first pot needs covering.|“Each” applies the instruction to pots individually.
    limit|Which detail does the packet leave open?|When the plants can go outdoors.|How to judge dry soil at the top.|Where to begin growing the peas.|The final sentence identifies a missing next stage.
    voice|Which question would help a grower after the seedlings appear?|At what stage may I move them outside?|Why did you choose a green envelope?|Can I ignore the soil surface?|The grower needs guidance on the step that was left out.
    edit|Which addition makes the shelf direction easier to follow?|Pick a shelf where the plants receive daylight.|Choose the shelf with the most space, even if the window is on the other side of the room.|Keep every shelf empty.|Daylight explains what makes a shelf suitable.|A second growing kit says to leave a pot on a bright shelf. New growers ask how they can recognise a suitable shelf.`);

  caseText('en-5-seed-test', 'Four pots under a lamp',
    'Two pots held old beans and two held new beans. Asha gave all four the same water. Both new pots sprouted first. Her notebook shows that the new pots stood nearest the lamp. Her partner suggests swapping positions in the next trial.', `
    listen|What had happened to the window pot in the first trial?|It had received water twice.|Its seeds were older.|It had been moved to the door.|Unequal watering gave the speaker another possible explanation.
    detail|What did Asha keep alike?|The water given to the pots.|The age of all the beans.|The distance from the lamp.|The text describes equal water and different positions and seed ages.
    limit|Which is a direct result of this trial?|Both pots of new beans sprouted first.|All old beans sprout slowly.|The lamp made the old beans sleep.|The notebook supports an observation about these four pots.
    infer|Why swap the positions?|To see whether the early growth follows the light or the beans.|To give the older beans a second trial while leaving the new ones where they were.|To use fewer pots next time.|Position and age changed together in the original trial.
    check|Which new arrangement separates the two factors?|One old and one new pot near the lamp, with one of each farther away.|Both new pots nearer the lamp again.|All old pots in darkness and all new pots outside.|Each age group gets both positions.
    phrase|Which report shows reasonable caution?|In this trial the new beans sprouted sooner.|New beans can never fail.|Old beans must always be planted first.|“In this trial” keeps the conclusion within the observation.
    judge|Which extra record would help another class repeat the trial?|The distance from each pot to the lamp.|The colour of Asha’s jumper.|The names given to the four pots.|Measured distances let another class recreate the positions.|A second class is trying to repeat a lamp experiment from a notebook. The notes say one tray was near and one far away. The new lamp sits on a longer desk.`);

  caseText('en-5-autumn-seed', 'The bean borrowers’ chart',
    'Of twenty families borrowing climbing beans, twelve sent photographs of plants. Four returned unused seeds and four sent nothing. The club printed “Every family grew a plant”. Bea wants a note for new borrowers, including some with very little garden space.', `
    listen|What happened to the girl’s sunflowers after they came up?|Goats ate them when the gate broke.|The wind carried away the envelopes.|They failed to grow at all.|The notebook still contained useful observations after the plants were lost.
    detail|How many families gave direct photographic evidence?|Twelve.|Sixteen.|Twenty.|Unused seeds and silence are separate categories on the chart.
    limit|What can be said of the four families who sent nothing?|Their results are unknown.|Their beans all failed.|They grew the tallest plants.|No report gives no evidence of success or failure.
    edit|Which opening most accurately replaces the club headline?|Twelve families sent us photos of their bean plants.|Only twelve families attempted to plant beans.|Every photograph shows a large harvest.|The photos establish plants, not every attempt or harvest.
    voice|What would help a borrower with a small space?|We have not tested narrow pots. Could you record what happens in yours?|We guarantee a crop in every pot.|Anyone without a large garden should send no notes.|The advice is honest about missing evidence and invites a useful observation.
    check|What single addition would improve next year’s chart?|Ask every family whether they sowed the seeds before asking about growth.|Count every family that sent a photograph as a success and every silent family as a failure.|Combine unused seeds with failed plants.|It separates an unstarted trial from one that failed after planting.|A bean club sent a form asking only whether seedlings appeared. Several families answered no even though their packets remained unopened.`);

  caseText('en-5-comic-sequence', 'Three frames on a windy path',
    'Frame 1: Kit holds a red kite on a loose string. Frame 2: Kit looks up at an empty hand. A red corner shows among the branches overhead. Frame 3: Kit returns carrying a ladder. No hand or tree is shown touching the kite.', `
    listen|Which object changes from full to empty in the spoken comic?|A bottle.|A notebook.|The girl’s bag.|The bottle and the wet notebook help the reader infer a spill.
    detail|Which detail is actually drawn in the branches?|A red corner.|The whole kite tied in a knot.|A helper on a ladder.|Frame 2 gives one small visual clue.
    infer|Why does Kit probably fetch a ladder?|The kite is likely to be above reach.|The string needs measuring.|Kit has decided to paint the path.|The red corner overhead connects the ladder to the missing kite.
    limit|Which sentence goes further than the drawings?|A particular branch cut the string.|Kit held a kite before the red corner appeared among the branches.|Kit returns with a ladder.|No frame shows exactly how the kite escaped.
    order|Which frame first shows that Kit has lost hold?|The second frame.|The first frame.|The third frame only.|An empty hand appears before the ladder does.
    phrase|Which caption marks an inference as an inference?|The kite seems to have caught in the tree.|The branch certainly snapped the string.|Kit never flew a kite before.|“Seems to” makes clear that the cause has been inferred.
    check|Which added frame would settle how the string broke?|A close view of its contact with the rough bark.|A picture of Kit buying a ladder later.|A map of the town.|It would show the missing physical event.
    edit|Which title leaves the cause open?|Where Did the Kite Go?|The Squirrel That Cut the String|Kit’s Broken Ladder|A question can introduce the mystery without inventing a cause.|Another cover shows a child holding a loose string under a tree. The artist wants to suggest a missing kite but keep the reason for its disappearance open.`);

  caseText('en-5-comic-recipe', 'A paper pocket',
    'Frame 1 shows a square sheet with a dot at its centre. Frame 2 shows a finished pocket. A beginner folds all four corners to the dot and finds there is no opening. An experienced folder leaves the top corner loose. The artist can add one close-up.', `
    listen|What did the brother do after seeing the extra frame?|He folded the hat without another question.|He added his own middle line.|He asked for the whole comic to be redrawn.|His independent attempt shows that the added clue worked.
    detail|What problem does the beginner get?|A pocket with no opening.|A sheet without a centre.|An extra loose corner.|Folding all four corners closes the top.
    judge|Which extra frame would help most?|Three folded corners with the upper corner still free.|The finished pocket in a different colour.|A neat pile of unused squares.|It shows the intermediate state that separates the two attempts.
    phrase|Which verb makes the instruction precise?|Leave the top corner loose.|Deal with the top corner.|Do something to the top corner.|“Leave … loose” describes a visible result.
    infer|Why is the centre dot alone insufficient?|It shows where to fold but not which corners to fold.|It shows how to line up the top flap but leaves out the size of the finished pocket.|Beginners cannot see any corners.|The beginner found the place but chose too many corners.
    check|Who should try the revised comic first?|A new folder who has not seen the finished steps.|The artist who already knows the method.|Someone reading only the title.|An unfamiliar reader can reveal whether the missing step is now clear.
    edit|Which check should follow the close-up?|Can your finger slide under the top flap?|Does your square have a nice colour?|Have you used every corner in the same way?|Testing the opening checks what the pocket needs to do.|A craft stall hands visitors a different pocket pattern. The drawings show the folds clearly. Before dealing out the pockets, the leader needs a quick check that each one opens.`);

  caseText('en-5-spring-panel', 'Two gaps on one page',
    'A comic shows Mina carrying a parcel towards a house. Next she stands indoors, wearing the same coat; a wet umbrella leans by the door. Later she is on an island with the parcel open, although the house was on the mainland. A reader enjoys guessing whom she visited but cannot explain the crossing.', `
    listen|Which unexplained change does the illustrator plan to fix?|The dog gets across a river without wet feet.|The dog enters a shop that smells of bread.|The little brother starts smiling.|The speaker chooses to add information where even the illustrator cannot explain the crossing.
    infer|What helps readers accept the move indoors?|The same coat and the umbrella near the door.|The change from a sealed parcel to one already open on the island.|The open parcel at the end.|The objects connect the arrival to the previous moment.
    detail|Which mystery does the reader enjoy?|Whom Mina visited.|How the tide works.|What colour the parcel is.|The text separates enjoyable guessing from confusion about travel.
    edit|Which single panel explains the crossing while keeping the visit mysterious?|Mina boarding a ferry with the sealed parcel.|The addressee reading the parcel’s label aloud.|The mainland house in another colour.|The ferry supplies the route without disclosing the addressee.
    limit|Which conclusion is best supported by the page?|Different gaps can have different jobs.|Every gap in a comic needs an explanation.|Any confused reader has missed an obvious clue.|One omission invites interpretation and the other blocks the route.
    check|Which question would help the artist test the revision?|How do you think Mina reached the island now?|Did you count the same number of panels as me?|Would you buy this comic?|An answer about the crossing tests the specific change.|A trial reader could not explain how Mina reached an island. The artist has added a partly hidden ferry to the background and wants a fresh reader to test the change.`);

  caseText('en-5-weather-where', 'Three notes from the fair',
    'At 10:00, rain reached the west entrance. At 10:15, Mo photographed a dry mat at the east entrance. At noon the west mat was replaced. Nobody checked the stalls in the centre.', `
    listen|When did the speaker see the step by the gym?|At half past twelve.|At one in the afternoon.|Ten minutes before noon.|The speaker gives the time before describing the library visit.
    detail|Which part of the fair did nobody check?|The central stalls.|The east entrance.|The west mat.|The last sentence marks the missing area.
    limit|What does Mo’s photo show?|One dry mat at a particular time.|An entirely dry fairground.|A dry day at both entrances.|The photo covers one spot at 10:15.
    order|Which event happened last?|The west mat was replaced.|Rain reached the west entrance.|Mo photographed the east mat.|Noon comes after both morning reports.
    check|How could the team compare the entrances more fairly?|Check both places at the same time.|Use the east photo to describe yesterday.|Change both mats first, then report the morning.|A simultaneous check removes the difference in timing.
    phrase|Which word keeps a local report accurate?|“Near” in “Water collected near the west gate.”|“Everywhere” in “Water lay everywhere.”|“Always” in “The gate is always wet.”|“Near” limits the claim to an area actually observed.
    voice|Which reply would help a stallholder asking about the centre?|We have entrance reports. I can check your stall separately.|The west gate was wet, so expect the same depth at your stall until noon.|The new mat covers the whole centre.|The reply says what is known and how to fill the gap.
    edit|Which caption matches the new photograph?|At eight, frost lay on one corner of the field.|Frost covered the field all day.|No grass could be seen anywhere.|One photograph supports a time and a place.|A photo taken at eight shows white frost in a shaded corner and green grass beyond it.`);

  caseText('en-5-weather-headline', 'Sports desk correction',
    'Monday’s headline read “Rain closes summer fair”. The field race stopped at two. Inside the gym, the chess final finished as planned. By three the cake stall had moved under the roof and reopened. A pupil who stayed indoors all afternoon asks for a correction.', `
    listen|Where did the speaker see a match still going on?|On the far pitch.|Inside the printing room.|At the sports desk.|The younger team were finishing their game on the far pitch.
    edit|Which replacement headline fits all three reports?|Field race stops; indoor final continues.|School abandons every outdoor activity.|Chess ends early as runners return.|The new headline narrows the closure and accounts for the unaffected final.
    detail|Which event had certainly restarted by three?|Cake sales.|Field racing.|The chess tournament.|Only the stall is described as reopening.
    limit|Which claim can the indoor pupil personally support?|The gym event continued.|Rain stopped falling at two.|The field was dry by three.|The pupil’s position limits direct observation to the gym.
    phrase|What does “as planned” imply about the final?|The weather did not change its schedule.|The reporter predicted the winner.|The gym had been rebuilt.|The expression refers to the original arrangements.
    check|What would establish whether the race later resumed?|A dated entry from the race organiser.|The chess results board.|A cake receipt printed at three.|The organiser can verify that particular event after the stoppage.
    edit|Which correction should the canteen print?|Soup ran out; sandwiches remained on sale.|Lunch was cancelled for everyone.|All sandwiches have sold out, but soup is available for late arrivals.|The correction identifies exactly what ran out.|A sign said “No lunches left”. A pupil had just bought a sandwich. Only the soup pot was empty.`);

  caseText('en-5-spring-weather', 'A letter about the island path',
    '“Our island is never cut off now,” wrote the newsletter after a dry crossing. A ferry worker sent a photograph taken a week earlier: water covered the final bend. The photographer knew the time but had not measured the depth. The editor decides to publish both accounts.', `
    listen|Why could the reporter no longer measure the puddle?|It had disappeared by the return visit.|The lower gate was locked.|The photo had no shoes in it.|The speaker returned but found the water gone.
    limit|What does the worker’s photograph challenge?|The newsletter’s claim that the path is always available.|The separate observation that the newsletter writer crossed a dry path.|The date of the newsletter itself.|An earlier wet bend challenges “never”, without disproving a later dry crossing.
    detail|Which measurement is missing from the worker’s account?|The depth of the water.|The time the photo was taken.|The position of the bend.|Knowing when and where need not establish depth.
    judge|Why print both accounts?|They describe different crossings that can both be real.|One writer must be dishonest.|Together they establish tomorrow’s tide.|Different dates explain how both observations can be accurate.
    phrase|Which sentence keeps the photograph and its interpretation separate?|Water is visible in the photo; its depth is unknown.|The photo proves the bend was too deep for anyone.|Anyone could safely have walked through.|Only the presence of water is visible.
    check|Which follow-up would support advice to future walkers?|Record the same bend at several tide levels.|Photograph a visitor’s boots indoors.|Repeat the dry-day headline.|Repeated observations across tides make more useful guidance.|A guidebook editor wants to know when a raised crossing is usually wet rather than what happened on one morning.`);

  caseText('en-5-game-priorities', 'Three opinions on a puzzle race',
    'Adi wants no waiting between turns. Liv wants time to read the symbol key. Noa wants the winner to earn points through choices rather than speed alone. The group has one timer, some practice cards and a score sheet.', `
    listen|Why did the first speaker like the time limit?|It left time for everyone to take a turn.|It let Tess read all the symbols.|It removed the need for any rules.|The speaker liked the fairness of turn-taking.
    detail|Whose concern is about understanding the symbols?|Liv’s.|Adi’s.|Noa’s.|Liv asks for reading time before play.
    infer|What might Noa dislike about a speed-only score?|Good decisions could earn nothing.|Fast readers would have to wait forever.|There would be too many symbols.|Noa wants choices to count as well as speed.
    judge|Which change responds directly to Adi?|Prepare the next player’s cards before the bell.|Double every player’s reading time during a turn.|Hide the score until next week.|Prepared cards reduce the gap between turns.
    phrase|Which sentence fairly reports Liv’s priority?|Liv wants to understand the cards before the clock runs.|Liv refuses to use a timer in any game.|Liv wants the fewest possible cards.|Wanting reading time is more specific than rejecting all timing.
    voice|What could Adi ask Noa to clarify?|Which decisions should earn a point?|How many letters are in the key?|Why does Liv dislike reading?|The question explores Noa’s stated concern.
    check|How could the group test whether waiting has fallen?|Time the gaps between turns before and after the change.|Compare the winners’ scores across two rounds with the same number of cards.|Count the designs on the cards.|The measure directly tracks Adi’s concern.
    judge|Which compromise respects both new players?|A quiet practice turn before the scored rounds.|Extra points only for shouting first.|No practice and no score at all.|Practice teaches the symbols while preserving competition.|One player likes competition. A newcomer wants to learn the pieces before the score starts.`);

  caseText('en-5-game-third-idea', 'Planning a game review',
    'Bo has two reasons for recommending a word game: a round fits into a short break, and everyone gets a turn. His draft third reason says “You do not have to play for long.” During a second test, a child who could not read the small print joined in easily when given larger cards.', `
    listen|What new idea did the speaker finally add?|Players should be able to teach a newcomer.|Players should finish more quickly.|Games should have three rounds.|Teaching someone new is a different concern from time or fairness.
    infer|Why is Bo’s draft third reason weak?|It repeats the short-break point.|It contradicts equal turns.|It introduces a difficult new rule.|“Not long” restates how quickly a round finishes.
    judge|Which new reason has evidence from the second test?|Changing the card size helps more people take part.|The game is quickest in the morning.|All players enjoy the same colours.|The second test supplies a specific access example.
    edit|Which supporting sentence develops that new point?|With larger print, Kim recognised the words without help.|Even with four players, the whole round was finished before the bell.|Everyone had one move each.|Kim’s experience shows why print size matters.
    phrase|Which link signals a different consideration?|Another point is who can read the cards.|To put the short time another way…|As I have already said about turns…|“Another point” introduces a distinct consideration.
    check|Which fact would test whether larger cards help others too?|Whether several readers identify the words more easily.|Whether the box weighs more now.|Whether Bo remembers his first score.|The new reason is about being able to read and participate.
    judge|Which third reason gives this review a new direction?|The folding board fits in a schoolbag.|The price is low.|It costs very little to buy.|Portability differs from cost and ease of learning.|A different review already covers price and easy rules. The reviewer also carried the game home in a schoolbag.`);

  caseText('en-5-spring-games', 'Playtest log',
    'Red Group finished in four minutes. One child made every decision while the other three passed cards. Blue Group took eleven minutes. Each player could explain a different choice afterwards. Blue asked for a shorter first page of rules; Red asked for a harder final turn.', `
    listen|Which feature does the designer still want to keep short?|The written rules.|Every conversation between players.|The list of possible moves.|The speaker changes the test of success but still values short rules.
    detail|What did Blue Group ask the designer to shorten?|The first page of rules.|The final turn.|The whole playtest.|The request concerns learning the game before play.
    limit|Which claim follows from these two trials?|A quick finish did not guarantee shared decisions.|Slower groups always understand better.|Red Group could not follow any rules.|Speed and participation pointed in different directions on this occasion.
    infer|Why ask players individually about a choice?|One confident player might otherwise speak for the whole group.|The first volunteer will always explain what the quietest player chose.|A private question will make all four players choose the same move.|Individual replies reveal whose decisions shaped the game.
    edit|Which review best combines both measures?|Red was quicker; Blue shared decisions more widely.|Blue won every contest because it took longer.|Red’s quick finish proves everyone chose well.|The comparison states what each measure actually showed.
    check|Which question tests the new club’s stated aim?|Did a newcomer get a real choice before the finish?|Did the whole group finish faster than the group that played without a newcomer?|Did the champion beat last week’s time?|The goal concerns participation by the newcomer.|A club wants its new game to include a child who has just joined. Its test sheet has room for one question.`);

  caseText('en-5-fossil-possibility', 'An object from the digging tray',
    'A flat piece of clay has four curved grooves, with equal gaps between them. Jules writes “animal claw” on a label. Mira notices a bent garden fork nearby. Neither pupil has seen the marks being made.', `
    listen|What did the guide ask the group to do first?|Draw the lines.|Choose a shell name.|Press a toy into the stone.|The drawing records a visible feature before an explanation is chosen.
    detail|Which description could both pupils check by looking?|Four curved grooves with even gaps.|A claw struck the wet clay yesterday.|The fork belonged to Jules.|The number, shape and spacing are visible.
    infer|Why is the fork relevant?|Its prongs might leave evenly spaced marks.|It proves the marks were made after the pupils arrived.|Its handle can tell us the depth of an animal track.|A nearby tool offers an alternative explanation to investigate.
    phrase|Which label leaves room for both ideas?|Curved grooves, possibly made by claws or a tool.|A claw print, certainly from last winter.|A fork mark with no other possible source.|“Possibly” keeps the two suggested sources open.
    limit|What does finding the fork nearby establish?|A possible tool was present.|This fork made these grooves.|No animal visited the tray.|Location is a clue, not a record of contact.
    check|Which next step would give a useful comparison?|Press the fork into fresh clay and compare the spacing.|Write “fork” over the original label.|Ask which explanation sounds more exciting.|A new impression gives the pupils features to compare.
    edit|Which museum sentence belongs under Observation?|The gaps between the grooves look equal.|The four grooves show where a running animal pushed off the ground.|The fork must have slipped.|This sentence records a feature rather than its possible history.
    judge|Which label suits a mark with two plausible sources?|Round mark; maker still uncertain.|Definitely a button from a coat.|Definitely a coin from yesterday.|A round outline by itself does not identify what made it.|A round dent in wax is the same size as both a button and a coin; neither object was found with it.`);

  caseText('en-5-fossil-labels', 'Notes on a striped rock',
    'Jo thinks the pale stripes mark old layers. Hal suggests scratches made after the rock broke. Three stripes cross the broken edge and continue round it. A fourth stops exactly at the edge. The group has a magnifier but no record of when the break occurred.', `
    listen|What feature of the comb matched the marks?|The spacing between its teeth.|Its colour in daylight.|The length of its handle.|Equal spacing prompted the second possible explanation.
    detail|Which stripe differs from the other three?|The one ending at the broken edge.|The one circling the rock twice.|The one visible only under water.|The others continue around the edge.
    infer|How does the mixed pattern affect the two proposals?|The stripes may not all have one history.|The rock must have broken four times.|All four stripes were drawn yesterday.|Different relations to the edge leave room for different origins.
    limit|What does the group still lack?|A date for the break.|A way to magnify the edge.|Any visible pattern.|The text explicitly separates available tools from missing history.
    phrase|Which wording presents Hal’s idea accurately?|Hal suggests some lines could be later scratches.|Hal has dated every stripe.|Hal denies that the rock ever broke.|It presents an interpretation rather than a proven date.
    check|What magnified detail would help compare the ideas?|Whether a stripe cuts across the exposed surface.|Whether two students prefer Hal’s name for the stripe.|Whether the rock looks equally striped from a distance.|Crossing a broken surface bears on when a mark could have formed.
    edit|Which display note treats both explanations fairly?|Two shapes are present; compare their edges before choosing a source.|The holes look roughly the same size, so a shared cause can already be announced.|No one should examine the holes again.|The wording directs attention to a difference that can be checked.|A wood sample has smooth round holes and ragged holes. Two guides disagree about how they formed.`);

  caseText('en-5-spring-fossil', 'The crescent on the tile',
    'A visitor thinks a dark crescent on a tile is painted on. A pupil thinks it is a shadow from a raised ridge. They draw its position. When the lamp moves, the dark crescent shifts, but a fine black line along the ridge stays exactly where it was.', `
    listen|Which tool helped the guide examine the supposed stamp?|A torch.|A ruler.|A camera timer.|After seeing the ticket sketch, the guide fetched a torch.
    infer|Which observation favours the shadow explanation for the crescent?|The dark shape moves with the lamp.|The tile has a written label.|The case contains a drawing.|Changing the light changes the dark shape’s position.
    limit|Why is “every dark mark is a shadow” too strong?|A fine black line stayed fixed.|All the marks disappeared in daylight.|The tile changed shape.|The stationary line behaves differently from the moving crescent.
    voice|Which response builds on the visitor’s idea?|Let us compare both outlines before and after we move the light.|The curved mark resembles a brushstroke, so let us publish the visitor’s explanation now.|You should have known the answer already.|The response turns the disagreement into a shared test.
    check|Which test would distinguish a surface line from a reflection?|Change the viewing angle and compare the line with a fixed mark.|Ask three viewers to vote without moving the bowl.|Compare a second photograph from exactly the same angle.|Changing the angle while tracking position can reveal a reflection.|A bright streak across a bowl may be a line on the bowl or a reflection in the glass.`);

  caseText('en-6-stage-sound', 'The storm in the hall',
    'At rehearsal Mo hears a shower building beyond the hall. She puts her coat on. Through an open door she sees a percussionist tipping dry peas into a metal bowl. The noise starts and stops with his hand. Mo hangs her coat up; she still checks the window before leaving.', `
    listen|What stayed the same after the listener went backstage?|The pattern of knocks.|The listener’s imagined giant.|The apparent size of the instrument.|The girl played exactly the same knocks after the listener saw her hand.
    detail|What first suggests that Mo expects real rain?|She puts on her coat.|She opens the bowl.|She turns off a lamp.|Her action fits her first interpretation.
    infer|Which clue most clearly connects the sound to the bowl?|The sound follows the movement of the player’s hand.|Mo stops hearing the noise when she covers her ears.|The bowl is close to the open door.|Repeated matching starts and stops link the action to the noise.
    order|When does Mo stop treating the sound as proof of rain?|After seeing the peas poured into the bowl.|Before the first shower sound.|Only after leaving school.|She hangs up the coat after seeing the new evidence.
    limit|Why is checking the window still reasonable?|Finding the stage effect does not establish the weather outside.|Mo has forgotten what dry peas look like.|Stage effects only work on sunny days.|A source for this noise does not rule real rain in or out.
    phrase|Which sentence records the turning point?|What sounded like rain changed meaning when the door swung open.|There were coats and bowls in the hall.|Mo always knew what the noise was.|The sentence links the new observation to the changed interpretation.
    judge|Which cue would let an audience discover the trick gradually?|Show the player’s moving shadow before revealing the bowl.|Announce the ingredients before the first sound.|Play music over the shower effect.|A partial clue invites the audience to revise an initial guess.
    check|How could Ari check the new explanation for the ticking?|Stop the bicycle wheel and listen for the sound to stop.|Compare the clock face with the bicycle wheel and decide which looks older.|Read the clock more carefully.|Changing the suspected source provides a comparison.|Ari blames a ticking clock until she sees a leaf brushing a bicycle wheel that is turning indoors.`);

  caseText('en-6-stage-argument', 'A note to the theatre club',
    '“Print the secret of the vanishing rose in every programme,” says Dev. “Then nobody will go home puzzled.” Yas remembers enjoying both the surprise and the chance to try a trick. She proposes a folded explanation beside the exit, marked “Open after the show if you wish”.', `
    listen|Where could interested spectators learn the secret?|In a smaller room after the curtain call.|On the main stage before the show.|In every seat during the trick.|The separate room lets people decide whether to learn it.
    detail|What concern shapes Dev’s plan?|Some people may leave without understanding.|Some spectators may learn the secret before they want it.|A workshop after the show might spoil the first surprise.|His stated reason is preventing people from going home puzzled.
    infer|Why does Yas put the explanation by the exit?|People can experience the trick before deciding to look.|It will persuade every spectator to read it before leaving.|It will give performers a way to change the trick halfway through.|The timing protects the first experience while offering a choice.
    phrase|Which sentence concedes Dev’s point?|An explanation can help, although its timing matters.|An explanation is useful only if every spectator receives it immediately.|Since surprise matters, there is no case for sharing the method.|It accepts a benefit and adds a qualification.
    limit|What does Yas’s own experience support?|At least one viewer valued both surprise and explanation.|All viewers prefer folded paper.|Every trick needs the same ending.|One person’s experience gives an example, not a universal preference.
    voice|Which question invites a fair exchange?|When would you want the explanation, and why?|Why are real fans never puzzled?|Who ruined the entire show?|The first question allows different preferences.
    judge|Which plan gives the two book groups a similar choice?|Put a clearly marked discussion of the ending on a separate page.|Explain the final chapter in the newsletter’s opening paragraph, then add a warning underneath.|Remove discussion of the book entirely.|Readers can opt into detail after finishing.|One group has finished a mystery; the other is on chapter three. Both use the same club newsletter.`);

  caseText('en-6-autumn-footsteps', 'A workshop after the puppet play',
    'At first Mina would not let children behind the screen: the bird might seem less alive. One afternoon a wheel jammed and a child saw all the strings. He spent the break inventing a way to make the bird limp. Mina now offers a workshop after performances. She still closes the backstage door before the opening scene.', `
    listen|What did the second group try after seeing the sound-making box?|Making a giant tiptoe.|Repairing the stairs.|Writing a new fairy tale.|Learning the secret led the group to experiment with a quieter giant.
    detail|Which event gives Mina an unexpected test of her belief?|A child sees the strings when the wheel jams.|The bird flies perfectly on opening night.|Tickets sell out before lunch.|The accident exposes the mechanism despite Mina’s earlier rule.
    infer|Which reaction makes Mina reconsider?|The child invents a new movement for the bird.|The child laughs at a joke in the script.|The audience buys a second ticket.|Curiosity about the mechanism leads to creative work.
    limit|How far does Mina’s new policy go?|She reveals the method later to those who come.|She wants the strings visible from the beginning.|She no longer cares about surprise.|The closed door at the opening limits the change.
    phrase|Which pair best describes the movement of Mina’s argument?|Protect the illusion; then make room for experiment.|Reject puppets; then replace the whole show.|Expose the trick; then close the workshop.|Both the original value and the new opportunity survive.
    edit|Which ending shows a change of mind without explaining it outright?|She left the finished mask on stage and a box of spare parts by the exit.|She told the audience that showing the tools had always been her plan, even before that first visit.|She cancelled both the performance and the workshop.|The paired objects suggest a performance followed by exploration.|A mask maker once hid every tool. Later she saw a visitor design a new expression after examining the hinges.`);

  caseText('en-6-caption-clue', 'The locked cupboard scene',
    'Before the cupboard door opens there is a tiny rattle, a pause and a second rattle. The camera stays on two children at their desks. Only when the door swings back does a wind-up bird roll out. The director wants everyone to have the same chance of guessing.', `
    listen|How large was the head start caused by the first caption?|Three seconds.|One minute.|Half the scene.|The speaker says the kitten’s identity was revealed three seconds early.
    detail|What can viewers know before the door opens?|A small rattling sound happens twice.|A clockwork bird is making the noise.|The children have put a bird away.|The sound is available before its source appears.
    edit|Which early caption preserves the clue?|[A tiny rattle. Silence. It rattles again.]|[A wind-up bird hits the door twice.]|[The mystery is about to be solved.]|The caption represents the audible pattern without revealing the hidden object.
    order|When is naming the wind-up bird fair?|When the door opens and the bird appears.|As soon as the second rattle repeats the pattern of the first.|Before the children enter.|The image then gives everyone access to the source.
    infer|Why keep the pause in the caption?|It shapes the pattern the audience can use.|It lets the editor name the object before it appears.|It makes the second sound less important than the first.|Timing can be part of the clue even without a name.
    phrase|Which word describes the sound rather than its cause?|Rattling.|Mechanical bird.|Loose spring inside.|Only the first names something available to a listener.
    check|How could the editor check for an accidental spoiler?|Ask two new viewers when they first identify the object.|Ask returning viewers to name the object before the show.|Check whether the object’s name is spelt correctly.|Comparing discovery times can uncover an early reveal.
    judge|Which line gives readers the same information as listeners?|[Soft splashes grow closer.]|[The missing swimmer returns.]|[The rescue succeeds.]|The sound approaches before the picture identifies its maker.|A dark river scene has approaching splashes. The swimmer’s face appears only at the end.`);

  caseText('en-6-caption-time', 'Four seconds on the stairs',
    'As the lift doors open, a bell rings twice. In the next shot a child moves a key behind a plant. The caption reads “A bell somewhere inside the lift is now ringing two times”. A test viewer finishes reading just as the key disappears.', `
    listen|What on-screen action did the long caption make the viewer miss?|An actor hiding a letter.|The door being painted.|A bell falling on the floor.|Reading the explanation drew attention away from the hidden letter.
    detail|Which detail in the long caption might the plot need?|There are two rings.|The phrase “is now ringing”.|The number of words in the caption.|The count distinguishes the signal and fits in a short line.
    edit|Which shorter caption keeps the cue?|[Lift bell rings twice.]|[Something happens.]|[The child hides the key.]|It preserves the source and count without taking over the next shot.
    order|When should the shortened caption appear?|As the bell sounds.|After the key disappears.|Several shots before the lift arrives.|Synchronising the cue avoids both delay and an early warning.
    infer|Why might a word-for-word explanation be less useful?|It takes attention from an important action.|It removes the difference between the two rings.|It makes the viewer discover the hidden key too early.|The reader has limited time to follow text and picture.
    check|Which question best tests the shorter cut?|After the bell, where did the child put the key?|Could you repeat the old caption word for word?|Did the shortened caption use fewer words?|It checks whether viewers can now follow the next visual clue.
    edit|Which edit keeps both urgency and reading time?|[Short whistle. Players freeze.]|[Someone somewhere is making a noise through a whistle.]|[The team has definitely lost.]|It preserves the signal and action with few words.|A whistle stops a game. A fumbled catch immediately follows, and viewers need time to see it.`);

  caseText('en-6-autumn-subtitles', 'The silent rehearsal',
    'An actor is smiling as a letter is opened. A floorboard creaks behind her; her smile stops. Editor A puts [Someone enters] before the letter opens. Editor B puts [Floorboard creaks] at the sound. Neither the actor nor the audience has yet seen anybody enter.', `
    listen|What were the actors doing when the old thunder caption appeared?|Laughing in the sunshine.|Running through heavy rain.|Closing a storm shelter.|Their visible mood and setting made the early caption especially misleading.
    infer|How does Editor A change the story?|The viewer starts expecting a visitor before the actor does.|The visitor’s identity stays hidden longer than it does for the actor.|The viewer hears the creak before knowing the letter is there.|The caption supplies an explanation earlier than the scene supplies a sound.
    judge|Why is Editor B’s version closer to the scene?|It matches both the timing and the available evidence.|It confirms someone has entered without saying who.|It makes the creak a warning before the letter is opened.|No one has yet seen a person behind the actor.
    phrase|Which distinction matters in this scene?|A creak can be heard; a person entering is an inference.|All floorboards creak only under visitors.|Since the creak comes from behind her, someone entering has been established as a fact.|The caption should preserve what the audience can still wonder about.
    check|Which test would reveal a timing problem?|Ask viewers what they expected just before the smile faded.|Ask whether the caption uses a familiar word.|Count how many different captions appear during the scene.|Their expectations show whether a caption gave the answer too soon.
    edit|Which caption should accompany the first distant noise?|[A low rumble in the distance.]|[The avalanche reaches the cabin.]|[The travellers escape unharmed.]|The sound supplies a clue before the later image reveals what happened.|An adventure film plays a rumble while two travellers keep talking. Only later does snow slide into view.`);

  caseText('en-6-rail-order', 'The delayed school messages',
    'The office sent “Use the north gate” at 08:05. A fallen branch blocked it at 08:12. A second message, “South gate today”, was sent at 08:16 and arrived at 08:17. The first message finally arrived at 08:22.', `
    listen|When did the aunt send the gate message?|At nine.|At half past nine.|At ten.|Nine is the sending time; ten is when the phone receives it.
    detail|When did the branch fall?|08:12.|08:05.|08:22.|The blockage is a physical event with its own time.
    order|Which message was written first?|The instruction to use the north gate.|The instruction to use the south gate.|Both were written at 08:17.|The first sending time is 08:05.
    infer|Why might the last notification be misleading?|It carries the older instruction.|It was sent by a different school.|It describes a gate that never existed.|Arrival order and event order differ.
    judge|At 08:23 which instruction has the latest known authority?|Use the south gate.|Use the north gate because its notice just appeared.|Use whichever gate is closer.|The south-gate direction was issued after the blockage.
    phrase|Which sentence separates sending from receipt?|Although sent first, the north-gate notice arrived last.|The notice was sent at the moment I read it.|Because the north notice arrived after the south one, the branch must already have been removed.|The contrast keeps the two clocks separate.
    check|Which record would show whether the north gate reopened later?|A later timed inspection by the caretaker.|A copy of the scheduled reopening time.|The original closure message with its sending time removed.|A later observation can update the physical status.
    order|Which actually happened first at the rehearsal?|The bell test.|The stage check.|The messages both arrived first.|The event times settle the order regardless of when texts appeared.|One text says the bell was tested at 14:05. Another says the stage was checked at 14:08. The stage text arrived first.`);

  caseText('en-6-rail-correction', 'The unmarked bus journey',
    'A poster advertises a bus at 11:15. A mechanic’s entry at 11:05 says Bus 4 would stay in the yard. A passenger photographs an unnumbered blue bus at the stop at 11:20. The reporter has written “Bus 4 ran five minutes late”.', `
    listen|What evidence overturned the report about an empty train?|A repair note saying the train was cancelled.|The printed departure time.|The number of seats on the timetable.|The repair record supplied what the timetable could not confirm.
    detail|Which record identifies Bus 4 specifically?|The mechanic’s entry.|The photograph.|The advert without a vehicle number.|Only the mechanic links a numbered vehicle to its location.
    limit|What can the photograph establish?|A blue bus was at the stop at 11:20.|Bus 4 carried every passenger.|The advertised route ran on time.|The vehicle number and route are not visible.
    edit|Which revision respects all three records?|A blue bus was seen; the link to the 11:15 service is unconfirmed.|No bus appeared at the stop.|The blue bus arrived at 11:20, so the advertised service certainly ran five minutes late.|It keeps the observation and removes an unsupported identity.
    check|What would best link the blue bus to the advertised run?|The driver’s dated route log.|A photograph of another blue bus with no route number.|A poster announcing the route’s usual colour.|A route log can connect vehicle, service and time.
    phrase|Which verb correctly reports the poster?|The bus was scheduled for 11:15.|The bus was observed departing at 11:15.|The bus was proved empty at 11:15.|A timetable describes a plan.
    judge|Which correction is justified for the rehearsal report?|The run was planned; whether it happened remains unknown.|The entire cast arrived late.|The scene definitely had no audience.|A plan and a missing record do not establish what took place.|A poster promises a rehearsal. No attendance sheet or account of the evening can be found.`);

  caseText('en-6-autumn-timetable', 'The missing station stamp',
    'The club ticket is stamped West Hall 09:40 and Lake End 10:25. A timetable lists a direct bus at 09:45. A journal says “We changed vehicles beside the mill”. Its writer forgot to date the page. A route map shows a second service stopping at the mill.', `
    listen|What were the pupils on the platform actually recording?|Departure times and directions.|The names of late passengers.|Prices at the ticket office.|Their notebooks explained why the pupils were watching trains.
    order|Which journey fact is supported by the dated stamps?|West Hall came before Lake End.|The direct bus left seven minutes late.|A change at the mill happened at ten.|Two dated observations establish the order of the endpoints.
    limit|What does the undated journal leave uncertain?|Whether that entry describes this trip.|Whether there is a place called the mill.|Whether any vehicles can be changed.|Without a date the account may refer to a different journey.
    infer|Why does the route map matter?|It makes a change at the mill possible without proving it.|It proves that every bus used the mill.|It makes an undated entry count as a dated observation.|A possible route is not a record of the pupils using it.
    check|Which find would most clearly settle the transfer?|A dated ticket from the mill service in the club envelope.|Another map showing the same possible transfer.|A sketch of the mill service with the date missing.|The ticket connects this particular journey to the second route.
    phrase|Which timeline entry marks a genuine gap?|Between the two stamps, the route is uncertain.|The trip between the stamps never happened.|The journal must describe an imaginary place.|A gap in records leaves a question open.|A scrapbook has a dated photograph at each end of a trip, but no dated account of the middle.`);

  caseText('en-6-voice-permission', 'A garden interview',
    'Mr Vale agrees to let the class hear his account of planting the pear tree. He has not agreed to an online exhibit. In the recording he mentions a neighbour’s nickname. He asks the teacher to leave that detail out, even when playing the story in class.', `
    listen|Why does the speaker want to leave out the shoe story?|The speaker promised to ask a sister first.|The costume took less than two weeks.|The class has already heard it twice.|The part about someone else needs a further conversation.
    detail|Which audience has received permission?|The class.|Anyone visiting the website.|Everyone at the town fair.|Mr Vale names the class and withholds agreement to an online exhibit.
    limit|What restriction applies even to that audience?|Omit the neighbour’s nickname.|Remove the part about the tree.|Keep the nickname but remove the speaker’s own name.|Permission to share the account includes a specific limit.
    judge|Which action fits the present agreement?|Prepare a classroom clip with the nickname removed.|Post the edited story online immediately.|Play the full recording because it is educational.|Both the audience and the content match his permission.
    voice|What should the editor ask before adding the story to a website?|May we post this edited version for people outside school?|Did your tree ever grow pears?|May we send the same classroom file to visitors if the neighbour’s nickname is removed?|A new audience needs its own clear request.
    phrase|What does “even when” show here?|The limit still applies in the allowed setting.|The limit ends once the class listens.|The neighbour will definitely hear the story.|The phrase prevents an exception being inferred.
    check|How can the class confirm the edit meets the request?|Let Mr Vale hear the proposed clip before sharing it.|Send a summary of the changes without playing the clip.|Play the original louder so the main voice is clearer.|He can hear whether the unwanted detail remains.
    judge|Which use fits the new agreement?|Print one copy in the corridor display.|Send the drawing to a public competition.|Add the drawing to a public video.|An agreement about one display does not cover a public submission.|A pupil permits a drawing on the school corridor wall. A visitor asks for it for a public competition.`);

  caseText('en-6-voice-context', 'A quotation on the wall',
    'Yara says, “I could not bear the kitchen before the fans were fitted. These days it is my favourite place to rehearse.” A wall label quotes only “I could not bear the kitchen”. The exhibit is about how spaces in a school changed.', `
    listen|What condition belonged with the speaker’s dislike of the hall?|It was empty at rehearsal.|All the chairs were full.|A friend arrived at the end.|The original remark was limited to the empty hall.
    infer|What impression does the short label give?|That Yara still dislikes the kitchen.|That Yara designed the new fans.|That rehearsals have stopped.|Removing the time contrast makes a past dislike seem permanent.
    detail|What marks the turning point in Yara’s account?|The installation of fans.|A move to a different school.|The wall label itself.|The fans divide the earlier experience from the current one.
    edit|Which paraphrase restores Yara’s meaning?|Yara once disliked the kitchen but now chooses it for rehearsal.|Yara disliked the kitchen after the fans were fitted and now prefers a different place.|Yara wishes the fans had never been fitted.|The paraphrase includes both periods and the change.
    phrase|Which phrase signals her present judgement?|These days.|Before the fans.|Could not bear.|“These days” shifts the reader to the present.
    voice|What could an editor ask Yara to approve?|Does this shorter line keep the difference between then and now?|May we use your first sentence to stand for your whole opinion?|Would changing the room’s name make the old quote accurate?|The question invites her to check the intended contrast.
    edit|Which short quotation fairly represents the new speaker?|“The first climb was frightening; by Friday I wanted another turn.”|“The climb was frightening” as a summary of the whole week.|“I wanted another turn” as the speaker’s first reaction.|The full contrast matters when the exhibit concerns change.|A climbing diary reads: “The first climb was frightening; by Friday I wanted another turn.” The display is about gaining confidence.`);

  caseText('en-6-autumn-interview', 'Editing the dance archive',
    'Ms Bell offers a recording of her first dance lesson. She is happy for pupils and their families to hear how she mixed up the steps. A classmate’s private news is audible behind the final sentence. Her last sentence thanks that classmate for offering help. She wants the thanks retained.', `
    listen|What alternative does the cook offer if the original clip cannot be cut?|Retell the bread story in person.|Publish the shy pupil’s full name.|Replace the whole interview with a recipe.|The cook wants to preserve the account while respecting the other person.
    detail|Which part of Ms Bell’s own mistake may be shared?|Her account of mixing up the steps.|The classmate’s private news.|Every conversation at the lesson.|She agrees to share her own recollection with a specified audience.
    judge|Which edit meets both of Ms Bell’s wishes?|Ask her to record the thanks again without the background conversation.|Stop the recording before the background news and leave the final thanks out of the exhibit.|Raise the background voices so everything is clear.|A clean new ending preserves the thanks and protects the other voice.
    limit|What still needs a separate conversation?|Using the clip in a public radio show.|Letting pupils hear the agreed section.|Letting families hear the agreed section.|The audience she named does not include public radio.
    voice|Which introduction fairly presents the edited clip?|Ms Bell recalls her first lesson and has recorded the last line again for us.|Hear exactly what everyone in the room said that day.|This untouched recording includes the classmate’s account.|The introduction identifies the storyteller and discloses the new ending.
    check|What should a club check before sharing this second interview?|Whether the guest is happy with the exact shortened version.|Whether the file has a dramatic title.|Whether the cut keeps the same number of seconds of speech.|A change that removes a qualification can alter a speaker’s position.|A pupil cuts the words “on that first day” from a guest’s criticism of rehearsal. The clip is ready to send out.`);

  caseText('en-6-reader-motif', 'The hook by the door',
    'On Monday, Elin hid the spare key under the blue bowl and went upstairs alone. On Friday, she put it on a hook at a child’s height. At dusk a short sleeve brushed the hook; upstairs, two readers argued cheerfully over the last page.', `
    listen|Which sound near the end makes the empty mug matter?|Two spoons stirring.|A door shutting twice.|One cup breaking.|The paired spoons echo the two mugs in the opening scene.
    detail|Where is the key at the beginning?|Under the blue bowl.|On the low hook.|Inside a book.|The narrator gives a hidden location on Monday.
    infer|What does the move to the low hook suggest?|Elin is making it easier for a small visitor to enter.|She expects the visitor to return the key to its old hiding place before going upstairs.|She has moved to another house.|The new position connects to a short sleeve and a second reader.
    limit|What is left unnamed?|The second reader’s exact identity.|The number of readers upstairs.|The key’s second location.|The writer suggests someone is present without identifying them.
    phrase|What does “cheerfully” add to the argument?|It sounds companionable rather than hostile.|It makes the last page unreadable.|It means the two readers agree.|Tone changes how we interpret the disagreement.
    edit|Which opening would weaken the later echo?|An opening that never mentions the key.|An opening showing the unused spare key.|An opening showing Elin alone.|The repeated object connects the scenes across the week.
    judge|Which title draws attention to the change without spoiling it?|A Different Place for the Key|Elin’s Visitor Gives Their Full Name|The Key That Was Thrown Away|It points to the motif without adding an unsupported ending.
    infer|What change is suggested by the chalk marks?|A solitary activity has become shared.|The chalk has run out.|The first player has abandoned the game.|Two sets of marks replace one.|At first a child keeps one hopscotch score in white chalk. At the end blue numbers run beside the white ones.`);

  caseText('en-6-reader-audience', 'Three notes about the same novel',
    'A city gardener finds a silver button at a locked greenhouse. A parrot keeps repeating the wrong bus stop. The final chapter explains the button. Robin wants a puzzle to solve; Mei wants to know whether this serious-looking book can be funny.', `
    listen|What made the aunt’s recommendation different from the brother’s?|She wanted to know whether the book would make her laugh.|She wanted the same clues as her brother but needed them in a different order.|She disliked all talking animals.|The two listeners asked about different pleasures.
    voice|Which line would draw Robin in without spoiling the solution?|A silver button waits outside a locked greenhouse.|The last chapter names the owner of the button.|The solution is printed on the final page; here it is.|An early clue invites the listener to investigate.
    detail|Which episode offers Mei evidence of humour?|The parrot repeating the wrong bus stop.|The gardener checking the button for a maker’s mark.|A diagram of the greenhouse lock.|The bird’s persistent wrong answer provides a comic example.
    limit|Which claim about the novel would be too broad?|Every chapter is a comedy.|There is a puzzle about a button.|A parrot makes a repeated mistake.|One comic detail cannot establish the tone of every chapter.
    phrase|Which phrase keeps a recommendation personal?|You might enjoy the way the parrot interrupts.|Everyone must find the parrot hilarious.|Only one person could enjoy the puzzle.|“Might” offers a reason without predicting another reader’s feelings.
    judge|What can stay consistent across both recommendations?|Facts about the novel.|The exact same chosen example.|The listener’s reason for reading.|A change of audience does not change what happens in the book.
    voice|Which line suits a reader looking for friendship?|Two rivals share their last sandwich on the climb.|You must memorise every mountain height.|A later chapter reveals the winner; here is the name.|The offered detail matches the reader’s interest without spoiling the finish.|A climbing story includes a race, a map and a shared meal. Your listener asks about the relationship between the rivals.`);

  caseText('en-6-spring-night-reader', 'The light in the bakery',
    'At the start of the story, a boy envies the baker’s warm window as he pushes his bicycle through the dark. Later the baker watches that bicycle light pass and knows the morning delivery is on time. In the last scene the window and the bicycle lamp go dark together as the sun rises.', `
    listen|What first made the reader expect a thief to appear?|Reading the clock times as a trail of clues.|A baker reporting stolen loaves.|The friend’s later question about the baker.|The reader’s way of interpreting the times created the expectation.
    infer|How does the bicycle light change in meaning?|Something small in the boy’s world becomes a signal for someone else.|A visible lamp becomes a stolen object.|The light stops having any connection with time.|The baker uses its passing to judge the delivery.
    detail|What joins the two lights at the end?|Daylight makes both unnecessary.|One person switches both off indoors.|The bicycle reaches the bakery counter.|Sunrise closes the separate night-time perspectives.
    limit|Which reading can coexist with the story being about deliveries?|It also shows people noticing each other’s work.|The delivery never takes place.|The boy owns the bakery.|The two viewpoints give social meaning to the same event.
    phrase|Which line distinguishes two points of view?|To the boy it promises warmth; to the baker his lamp marks time.|To the baker the window marks his delivery time; to the boy the passing lamp promises warmth.|The baker knows every thought the boy has.|The sentence assigns each observation to its observer.
    judge|Which detail would interest a reader tracing a repeated image?|The same knot appears on a packed bag and a welcome gift.|The last scene takes place in a different town.|A new character gives directions on the last page.|A repeated image invites comparison across scenes.|In a travel story, a red knot first fastens a leaving bag and later ties a returning friend’s gift. Your partner collects repeated images.`);

  caseText('en-6-lantern-variable', 'A badge seen from the back row',
    'Team Pine shows a square badge under a bright lamp at two metres. Team Ash shows a round badge under a dim lamp at six metres. Pine’s badge is read more often. The teams want to know whether shape makes a badge recognisable.', `
    listen|Which condition did the partners hold constant in their second trial?|The chair the reader used.|The colour of both cards.|The order in which they spoke.|They compared both cards from the same viewing position.
    detail|How many viewing conditions besides shape differ?|Two: lighting and distance.|One: the name on the badge.|None: only shape differs.|Both the lamp and the viewing distance change.
    limit|What claim is supported by the first trial?|The square badge was read more often under its test conditions.|Square is the easiest shape at every distance.|Dim lamps improve all reading.|The comparison does not yet isolate shape.
    check|Which repeat most directly tests shape?|Use both badges under the same lamp at the same distance.|Keep the first arrangements and switch team names.|Use new shapes and new lamps every time.|Matching conditions makes shape the feature being compared.
    infer|Why give several readers both badges?|One strong reader could otherwise favour a single badge.|It removes all differences between the shapes even before the test.|It makes lighting differences harmless even when the lamps vary.|Repeated comparisons reduce the effect of who happened to read which badge.
    phrase|Which word missing from the report keeps it honest?|“Under” in “Under these conditions, Pine scored higher.”|“Always” in “The square always wins, whatever distance the reader uses.”|“Certainly” before “perfect”.|It ties the finding to the actual trial.
    edit|Which record would improve the vague phrase “worked better”?|Eight of ten readers identified the square.|People seemed very impressed.|The square received a better review from the team that made it.|An observable measure makes the comparison clear.
    check|Which change would isolate print size?|Keep paper, ink and distance the same.|Switch to glossy paper only for the large print.|Move small print further away.|Changing only print size makes outcomes easier to interpret.|A club compares large and small lettering, but one sign uses glossy paper and the other uses rough card.`);

  caseText('en-6-lantern-procedure', 'Testing a signal card',
    'The first instruction says “Hold the dot up briefly. Walk back a bit. Guess the letter.” Readings vary. Lin marks a line four metres from the desk and writes “Show the dot for two seconds”. She wants another class to repeat the test without meeting her.', `
    listen|How far from the sign was the line in the recording?|Five metres.|Two steps.|The full width of every room.|The marked distance replaces different interpretations of “back a bit”.
    detail|Which timing is specified in Lin’s revision?|The dot stays visible for two seconds.|The reader walks for four seconds.|Each class has two minutes.|The new instruction defines “briefly”.
    edit|Which extra instruction removes another source of variation?|Use the same size of letter on each card.|Hold it up until it feels right.|Choose any distance you like.|Letter size may change how easy the signal is to read.
    judge|Which measurement would let classes compare results?|Correct letters out of the same number shown.|How cheerful the room felt.|The number of minutes each class spent colouring the signs.|A shared score makes the classes’ results comparable.
    phrase|Which sentence states a prediction rather than a result?|If the cards are clearer, more letters should be read correctly.|Yesterday the readers correctly identified seven of the clearer cards.|The line is four metres from the desk.|“If” and “should” express an expectation to test.
    check|What should Lin ask a new tester to do?|Follow the written directions while Lin watches silently.|Copy Lin’s movements exactly without reading.|Ask Lin to choose each answer.|An independent attempt reveals what the directions themselves explain.
    edit|Which replacement helps two groups repeat the sound test?|Count taps for exactly fifteen seconds.|Listen for a little while.|Listen until you have heard plenty.|A measured interval lets groups compare their counts.|A sound test currently tells pupils to count taps “for a while”. Two groups produce very different totals.`);

  caseText('en-6-spring-lantern', 'The message readers already knew',
    'Four pupils invent a flash code, practise a particular message, then read that same message perfectly in the first trial. Four visitors read an unfamiliar message in the same code but miss three signs. One visitor sits behind a pillar. The designer concludes that visitors cannot understand flash signals.', `
    listen|Which event briefly blocked the speaker’s view?|A pigeon flew past.|The last lamp went out.|A helper closed a curtain.|The bird’s wing hid the final part of the signal.
    limit|Why is the designer’s conclusion too wide?|Prior knowledge and an obstructed view both differ.|Every visitor read every sign correctly.|The code had no signs.|The comparison offers alternatives to a claim about all visitors.
    check|Which retest best separates memory from sight?|Keep each seat clear and compare each reader on a practised message and an unfamiliar one.|Put the practised message in the front row and the new one behind the pillar.|Let the inventors see their practised message twice, then compare their best score with a visitor’s first attempt.|Matching the view while varying familiarity tests what memory contributes.
    infer|Why record exactly which signs were missed?|Errors clustered at one sign could reveal a specific problem.|The pattern would show that visitors can never read that sign.|A perfect total would tell the designer which sign caused most hesitation.|A pattern can guide the next test more precisely than a total score.
    phrase|Which sentence best reports this new trial?|In these seats, the new pair read three signs correctly.|Visitors can never learn the code.|The designers have solved sight problems everywhere.|The report keeps the number and setting attached to the result.|A new pair of visitors sit in the front row and read three signs correctly. No other seats are tested that day.`);

  caseText('en-6-open-compare', 'A visitor chooses a workshop',
    'In the hall thirty visitors watch a large model bridge carry books. At a side table, pairs fit their own paper beams between two boxes. The hall has a high screen and one chance for questions at the end. At the table the leader kneels beside a pair whose first beam sags.', `
    listen|What did the visitor miss at the small table?|The big reaction seen by the whole class.|A chance to repeat the test.|All personal guidance.|The speaker weighs the missed shared moment against being able to repeat the test.
    detail|Which feature gives the hall audience a clear view?|A high screen.|One box per pair.|A leader beside every seat.|The screen helps the group follow the same demonstration.
    infer|What can the leader learn more easily at the side table?|Where a particular pair’s design goes wrong.|How the full audience reacted all at once.|Whether every hall seat is filled.|The leader can watch individual pairs build and revise.
    phrase|Which sentence compares the two activities directly?|The hall shows one large test, whereas the table offers repeated small tests.|The hall has a screen; after the audience has gathered, the presenter stacks books on the model.|The model tested in the hall is probably stronger than the paper models the pairs build.|“Whereas” puts the difference on the same measure: how the test is experienced.
    judge|Which activity fits a visitor who wants to improve a first attempt?|The table, because the pair can change a beam.|The hall, because the screen is high.|Either, because books are present in both.|Rebuilding matters more to this visitor than seeing the largest model.
    limit|What would go beyond the account?|Every learner at the table will understand bridges completely.|Pairs work with paper beams.|The hall takes questions at the end.|An opportunity to learn is no guarantee of complete understanding.
    voice|What question would help a guide choose between the two?|Would you rather watch a shared test or try your own first?|Which one is obviously better for everyone?|Can we skip both activities now?|The answer links the recommendation to the visitor’s priorities.
    judge|Which stop best fits Noor’s interest?|The mixing bench, where she can test two colours herself.|The mural talk, because the mural is larger.|Neither, because both use paint.|The bench directly answers Noor’s wish to experiment.|At an art festival a guide explains a mural while a second station lets visitors mix paint. Noor wants to find out what happens when she changes the mix.`);

  caseText('en-6-open-plan', 'One visit, two pieces',
    'A teacher wants a proposal about replacing the school tour with a welcome trail. A visitor magazine wants an invitation to try the trail. Both writers may use a trial result: seven families found the hall unaided, but four asked where to go next.', `
    listen|Who was the visitor-magazine plan written for?|A family visiting on Saturday.|A panel of judges scoring essays.|Only the guides who designed the route.|The speaker names a family arriving on Saturday and its practical needs.
    judge|Which opening suits the proposal?|The trial points to one strength and one gap in the trail.|Bring your family to discover the first clue!|I am delighted to sell seven maps.|A proposal weighs evidence for a decision.
    voice|Which opening welcomes magazine readers?|Start at the blue arch and pick up your first clue.|This committee must consider a revised budget.|Unaided navigation is a dependent variable.|Readers arriving for an activity need a clear and inviting first step.
    limit|What should the proposal avoid claiming?|Every family can find the whole trail without help.|Some families found the hall independently.|The next stop confused several families.|The four requests for help limit a broad claim.
    edit|Which change uses the trial to improve the trail?|Place a direction card outside the hall.|Remove the easily found hall from every map.|Delete the invitations for all visitors.|The change addresses the point where families asked for help.
    phrase|Which pair uses one fact for two purposes?|Proposal: mark the next stop. Invitation: look for the new arrow after the hall.|Proposal: leave the sign where it is. Invitation: seven families never needed directions to any stop.|Proposal: buy tickets. Invitation: compare trial costs.|Both sentences relate to the same route problem but serve different readers.
    voice|Which detail belongs first in the family notice?|Meet by the garden gate at ten and collect a basket.|A review of three competing budgets.|A calculation of the long-term cost per plant.|The notice should help families take part.|A committee report evaluates a school planting day. A family notice about the same event must tell visitors how to join.`);

  caseText('en-6-spring-open-day', 'The welcome team',
    'Sal wants pupil guides because visitors ask them about ordinary school days. Drew wants a map so that families can explore at their own pace. A trial visitor writes, “Our guide answered my lunch question, but I wanted ten minutes alone in the art room.” The team can afford one small map as well as its volunteer guides.', `
    listen|Why does the guide want to keep the telescope stop?|It gives strangers a shared focus before they start talking.|It answers every visitor’s lunch question.|It lets the guide choose every later stop.|The guide gives the telescope a social purpose and leaves later choices open.
    infer|Which two preferences appear together in the visitor’s note?|Access to an informed pupil and freedom to linger.|A longer lunch and a shorter art lesson.|A paid tour and a harder puzzle.|The visitor values the guide’s reply and wants independence later.
    judge|Which proposal responds to both speakers and the budget?|A short guided welcome followed by a mapped choice of stops.|Print a different large map for every family.|Guide everyone through identical stops all morning.|The combined route uses the available map and gives guides a clear role.
    voice|Which sentence belongs in a report for organisers?|The trial suggests a guided start could meet questions before families separate.|Step inside with a pupil guide, then wander over to the art room whenever something catches your eye.|Welcome to the brightest room in school!|The report links evidence to a proposal for decision-makers.
    voice|Which sentence would help a visitor make an immediate choice?|After the welcome, follow the blue line to art or ask your guide about lunch.|The committee evaluated three funding models.|The pilot had both advantages and limitations.|Concrete directions translate a two-part plan into a visitor’s next action.|A map desk opens beside the art room after a pupil welcome. Visitors need a sentence telling them what to do next.`);

  caseText('en-6-publish-feedback', 'A first reader tries the recipe',
    'The recipe says “Mix everything, shape the dough and bake”. Cal’s test reader adds the paper labels from the jars to the bowl. He also asks how big to make each roll. Cal has already drawn a beautiful picture of the finished bread.', `
    listen|Where exactly did the guide reader lose the route?|At the turn after the stairs.|At the entrance door.|At the end of the hall.|Asking the reader located a specific missing turn.
    detail|Which word allowed the mistake with the paper labels?|Everything.|Dough.|Bake.|It fails to distinguish edible ingredients from other things nearby.
    edit|Which instruction addresses the first problem directly?|Mix the flour, water and yeast in the bowl.|Mix everything more carefully.|Look at the attractive picture first.|Naming the ingredients defines what belongs in the bowl.
    check|What should Cal ask about the second difficulty?|Which size clue would help you shape the rolls?|Did the picture of the finished loaf make you want to try baking the rolls at home?|How many recipes do you own?|The reader needs a measure of size.
    judge|Which addition is most useful beside the shaping step?|Make each roll as wide as the marked circle.|Draw a larger picture of the baked loaf.|Tell readers that bread is delicious.|A visible measure at the point of use guides shaping.
    phrase|Which sentence turns a complaint into actionable feedback?|I knew what to mix once the three ingredients were named.|It all needs to be much better.|The cover would look better if it promised an easier recipe.|It identifies the wording that helped the reader.
    limit|What does one successful retest show?|That reader could follow the revised step.|All readers will always bake identical rolls.|The oven temperature no longer matters.|A single observed attempt supports a limited claim.
    edit|Which edit answers the new reader’s exact difficulty?|Label the second left turn after the fountain.|Add a picture of the final building.|Write “find the hall easily” on the cover.|The reader pinpoints a missing decision along the route.|A route tester says, “I saw the fountain, but two paths both turned left after it.”`);

  caseText('en-6-publish-retest', 'Trying out the new timetable',
    'The old poster says “After school on Thursdays”. Several visitors arrived during the school day. Jo revises it to “Thursday, 4:15 pm, after the last bell”. One pupil says the poster looks nicer. A second, who has never seen it, writes 4:15 on a blank calendar.', `
    listen|Who tried the rewritten club invitation?|The writer’s brother.|The club’s new teacher.|Three pupils with the same timetable.|The speaker describes a trial with a brother before changing the question.
    detail|Which response checks the intended information?|Writing the time on the calendar.|Saying the poster looks nicer.|Choosing a brighter background.|It shows whether the reader found and interpreted the time.
    infer|Why is a reader new to the poster useful?|They must get the answer from the current wording.|They cannot have a different timetable.|They will always read more slowly.|Prior knowledge of the time cannot account for their answer.
    limit|Which claim does this trial support?|One new reader identified the time correctly.|Nobody will arrive during school again.|Every feature of the design improved.|One appropriate answer tests one part of the notice.
    check|Which extra trial investigates the weekday as well?|Ask a fresh reader to mark both the day and time.|Ask the same reader whether the ink looks dry.|Count the letters in Thursday.|The task requires extracting both details.
    phrase|Which sentence separates evidence from judgement?|Jo liked the layout; the calendar entry showed the time was clear to one reader.|The poster looked clearer to the first reader, proving everyone would arrive at the right time.|The timetable looked correct because it was pretty.|Appearance and demonstrated comprehension are different observations.
    check|Which task tests the revised cupboard labels?|Ask a new helper to return three tools to the correct shelves.|Ask the writer to explain the labels before each tool is moved.|Count labelled shelves without watching anyone use them.|Successful sorting shows whether the labels guide action.|The art room has new shelf labels intended to stop tools being returned to the wrong cupboard.`);

  caseText('en-6-spring-publishing', 'The fold-out map',
    'A school magazine prints a route to three murals. Some readers tear out the page; one writes back to say the second turn is unclear. The editor wants one intact copy for the library and wants readers to use the route outdoors. The budget allows one extra black-and-white sheet per issue.', `
    listen|What unexpected reply came back to the magazine editor?|Three folded frogs and a question about the last fold.|A letter asking why the editor had kept an untouched issue on the shelf.|An unopened copy of the magazine.|The reader’s attempt showed that the page had been used.
    infer|What useful information comes from the torn-out map?|Someone actually tried the directions on the route.|Every reader reached the last mural.|The route is too long for any reader.|Use in the field exposed a specific unclear turn.
    judge|Which publication plan meets all three conditions?|Keep the library copy intact and offer a spare route sheet.|Print three colour booklets for every reader.|Remove the route from the magazine and the library.|A spare sheet fits the budget and supports field use.
    edit|Which revision should be prioritised on the spare map?|Clarify the turn before the second mural.|Change the title font only.|Replace the whole route with a praise quote.|The reader’s difficulty identifies the edit that affects navigation.
    check|Which trial would best test the revised sheet?|Watch a new reader follow the route without directions from the editor.|Ask the original artist if the murals are beautiful.|Count the number of pages in the library copy.|An independent attempt can show whether the unclear turn was fixed.
    voice|Which request invites actionable feedback on a new item?|Tell us the first fold where the drawings stop helping you.|Tell us whether this is the finest magazine ever.|Tell us how many pictures the instructions contain.|A precise observation can guide the next edit.|A magazine includes a fold-out paper theatre and wants feedback from families after they build it.`);

  caseText('primary-5-who-picks-the-books', 'Minutes from the reading club',
    'Lena proposes voting for covers. Ewan points out that a beautiful cover tells little about the language inside. He wants an adult to make the choice. A trial lets pupils read an anonymous first page before voting: five pupils change their vote, and two keep theirs for a new reason.', `
    listen|What attracted the pupils to the detective novel at first?|Its cover.|An easy final chapter.|The librarian’s read-aloud ending.|The speaker contrasts the attractive cover with difficulty after chapter one.
    detail|What did the anonymous page trial add?|First-hand experience of the language.|An adult’s final decision.|A picture of each author.|Pupils could judge the writing before voting.
    infer|Which part of Ewan’s position does the trial address?|His concern that appearance may hide reading difficulty.|His proposal that an adult, rather than any pupil, should cast the deciding vote.|His objection to reading in a group.|A sample gives access to the language the cover cannot show.
    limit|What do the two unchanged votes show?|A pupil’s reason can change even when the choice does not.|Reading the page made no difference to anyone.|Only five pupils read the sample.|The trial records a new reason for the same choice.
    phrase|Which sentence fairly represents both original views?|Lena values a pupil vote; Ewan wants a better guide to the text.|Lena dislikes books and Ewan dislikes pupils.|Both believe the cover measures reading difficulty.|It identifies the concerns underneath the different proposals.
    edit|Which evidence would strengthen a paragraph about informed votes?|One voter explains which opening sentence helped them choose.|A count of how many votes were cast, without the reasons.|The total number of books on display, without anyone’s reasons.|A voter’s reason connects sample reading to a better-informed judgement.
    judge|Which new plan preserves pupil choice and checks suitability?|Listen to a short sample of each play, discuss it, then vote.|Let the longest script win without reading it.|Vote from costume drawings alone.|The sample gives the vote evidence relevant to the performance.|A drama club is choosing scripts. Pupils want a say, and the teacher wants lines the new actors can manage.`);

  caseText('primary-5-b2-first', 'Two judges at the poster exhibition',
    'Before judging, Cora argued that the neatest lettering should win. The winning poster had uneven letters but showed two people reading one map from opposite sides. A visitor explained that the picture made him think of asking for help. Cora accepted the result but asked for a public note explaining the criteria.', `
    listen|What request does the photographer still make after accepting the result?|Explain the judging choices, especially to beginners.|Enter only perfectly sharp photographs.|Give first place to every runner.|Acceptance of the winning picture leaves a request about transparency.
    infer|Which detail broadens Cora’s idea of a successful poster?|A visitor connects its image with asking for help.|Uneven letters make the title harder to read.|The annual award attracts many posters.|The response shows the image communicating an idea beyond its finish.
    limit|Which statement goes too far about Cora’s final view?|Cora now thinks clear lettering never matters.|Cora can accept a less neat winner.|Cora wants the criteria explained.|A changed judgement about one poster does not abolish a criterion.
    phrase|Which sentence best preserves her reservation?|She accepts the outcome while asking how it was reached.|She rejects the result because no note was printed.|She only agrees on condition that nobody explains it.|Acceptance and the request for explanation are compatible.
    edit|Which paragraph plan develops an argument from the episode?|State a view about judging, give the visitor’s response, then consider clarity.|List all the colours, then name the winner again.|Describe the queue and finish without a view.|The plan gives a claim, relevant evidence and a counterconsideration.
    voice|Which response invites a reasoned discussion of a new award?|Which feature helped the audience understand the story, and how did you weigh it?|If the other contestant read more smoothly, shouldn’t fluency alone settle the result?|Should anyone who disagrees be excluded?|A useful question asks for evidence and the weight of different criteria.|At a storytelling festival, the most hesitant reader wins for an expressive performance. A beginner would like to understand the decision.`);

  // Each new item has its own source and a single answer grounded in that source.
  // Existing rounds can recover their exact earlier question, options and recording.
  function revise(id, rows) {
    for (const [slot, materialLabel, material, question, options, answer, feedback] of rows) {
      const previousStep = lessons[id][slot];
      lessons[id][slot] = {
        kind: material.includes('___') ? 'language' : 'reading',
        title: question, instruction: question, materialLabel, material,
        options, answer, feedback, previousStep
      };
    }
  }

  revise("en-5-bench-ask", [
    [2, "A note at the puzzle table", "Ada has been staring at her puzzle for a while. “Would you ___ a hand?” Jo asks, keeping her fingers off the pieces.", "Which verb makes Jo's offer sound natural?",
      ["owe","raise","like","hold"], 2, "Would you like a hand is an offer the other person can decline."],
    [5, "At the model bridge", "Would a spare pair of hands help with your bridge?\n\nOnly with the tape, please. I want to fit the arch myself.\n\nHere is the tape. I will leave the arch to you.", "What shows that the helper understood the builder's reply?",
      ["The builder hands over both jobs.","They decide to rebuild the arch together.","The helper suggests a stronger kind of tape.","The helper leaves the arch for the builder."], 3, "The final note offers the tape and leaves the chosen part of the work with its maker."]
  ]);

  revise("en-5-bench-reason", [
    [5, "An umbrella stand", "Nell saw a wet patch below the umbrella stand. A dripping umbrella might ___ for it, but the cleaner had also just washed the floor.", "What fits Nell's unfinished explanation?",
      ["account","allow","stand","look"], 0, "Account for means explain. The second sentence leaves another explanation possible."],
    [2, "Pages from the playground count", "I counted seven untied skipping ropes beside the box.\n\nThat number fell to two the day we added hooks.\n\nWe also finished early that day, so I cannot credit the hooks alone.", "Why does the writer mention finishing early?",
      ["It explains why the first count was impossible.","It shows the hooks took too long to fit.","It offers a second explanation for the lower count.","It records how long each rope was left outside."], 2, "Extra time to put things away could have affected the result."]
  ]);

  revise("en-5-autumn-bench", [
    [1, "Two short letters", "A pupil writes that the piano brings life to the hall. The librarian replies, “I enjoy hearing it too. My only ___ is that the music carries through the library wall during story time.”", "Which noun introduces the librarian's reservation?",
      ["intention","purpose","expectation","objection"], 3, "An objection is a reason for questioning a plan. The opening words show that the librarian still likes the piano."],
    [4, "Editor’s reply", "At lunch, music from the piano carries into the library.\n\nThat sound gives one pupil a reason to stay and another a reason to leave.\n\nA trial of quieter lunchtime playing would let both pupils test a compromise.", "Why does the editor start with a fact both pupils accept?",
      ["To establish that both pupils heard the piano from the library.","To show how the same sound can have opposite effects.","To decide which pupil has described the music most accurately.","To suggest that playing quietly has already solved the problem."], 1, "Both hear the music. Their disagreement is about what hearing it means for them."]
  ]);

  revise("en-5-soundwalk-listen", [
    [3, "A recording log", "A recording log says, “The steady buzz faded into silence. Moments later one sharp knock ___ the silence.”", "How does the log describe the knock?",
      ["broke","measured","covered","carried"], 0, "Broke the silence is the natural expression for a new sound after quiet."],
    [1, "The bridge recording", "00:00 — A low hum. 00:04 — A rattle covers it. 00:07 — The rattle fades and the hum becomes clear again. A listener writes, “Someone switched the machine back on at seven seconds.”", "What has the listener assumed about the hum?",
      ["That it was present at the start.","That it was quieter than the rattle.","That it was audible after seven seconds.","That it stopped while the rattle was louder."], 3, "The log says the rattle covered the hum. It does not say the source stopped."]
  ]);

  revise("en-5-soundwalk-pause", [
    [4, "An audio guide script", "A visitor followed the spoken trail until the voice said “turn left”. By then the arch was behind her. In the new version the direction comes ___ advance of the turn.", "What completes the change to the guide?",
      ["at","by","in","on"], 2, "In advance of means before the point where a listener needs to act."],
    [2, "Three clips for an audio trail", "Stop beside the third wooden post and face the water.\n\n[Six seconds of water against the bank.]\n\nWhen the quiet ends, turn towards the brick steps.", "What tells a walker when to leave the post?",
      ["Reaching the third post.","The end of the quiet interval.","The first sound of water.","Finding the brick steps."], 1, "The last line uses the end of the quiet as the signal to move on."]
  ]);

  revise("en-5-autumn-soundwalk", [
    [4, "The tunnel guide", "Amir can follow the trail with his eyes closed. His visiting cousin cannot. They agree to keep the quiet sections and add a clue button for people who might otherwise lose their ___.", "What might the clue button help a new visitor avoid?",
      ["pathway","direction","track","way"], 3, "Lose your way means become lost. The button supplies directions on demand."],
    [2, "Controller instructions", "At the stone arch, press Start to hear the river.\n\nWhile it plays, tap Clue if you want the landmark described.\n\nAfter the recording ends, take the path beside the rail.", "Who can complete this listening stop without hearing extra directions?",
      ["Only a walker who taps Clue before pressing Start.","A walker who waits at the brick steps for the recording to begin.","Only a visitor who has walked every earlier section.","A walker who recognises the landmark and leaves Clue untouched."], 3, "Start plays the trail. Clue adds information only if the visitor asks for it."]
  ]);

  revise("en-5-stage-view", [
    [3, "A school-paper correction", "Nico could see the curtain lift but not the person pulling it. “___ to the stage manager, the rope caught on a chair,” he wrote in the school paper.", "Which opening gives credit to Nico's source?",
      ["Owing","According","Due","Thanks"], 1, "According to introduces the source of the information."],
    [5, "A prop disappears", "From my seat I saw the silver crown slide out of sight.\n\nAt the interview the stagehand said he had caught it in a basket.\n\nI then added his account to my review and named him as the source.", "When can the reviewer first mention the basket as more than a guess?",
      ["As soon as the crown starts sliding.","After speaking to the stagehand.","When the crown disappears below the seat.","After seeing a photograph of the show."], 1, "The basket is supplied by the stagehand's account after the show."],
    [1, "A reviewer compares two drafts", "Draft one says “The dancer tore her cape as she crawled under the gate.” Draft two says “She crawled under the gate. When she stood up, I noticed a tear in her cape.” The reviewer sat far enough away to miss the moment of damage.", "What has the reviewer removed in the second draft?",
      ["The observation that the dancer crawled under the gate.","An unconfirmed explanation of how the tear happened.","The fact that there was a tear after she stood up.","A description of where the reviewer was sitting."], 1, "The second draft records two observations in sequence without claiming that one caused the other."]
  ]);

  revise("en-5-stage-thought", [
    [4, "A suspense scene", "Before the audition, May was twisting the number on her ticket. On seeing her name on the list, she let ___ of the ticket and laughed.", "Which word completes May's gesture?",
      ["free","off","alone","go"], 3, "Let go of describes the release that accompanies May's change of mood."],
    [2, "Frames for an audition scene", "Jo twists the paper number into a thin cord.\n\nThe manager points to Jo’s name on the afternoon list.\n\nJo smooths the paper flat across one knee.", "What work does the paper number do in this scene?",
      ["Its changing shape makes Jo's mood visible.","Its position reveals Jo's place in the audition queue.","It gives the manager a reason to move the audition.","It explains why Jo had read the wrong list."], 0, "The change from a twisted cord to a smooth sheet lets the viewer infer relief."]
  ]);

  revise("en-5-autumn-substitute", [
    [3, "The understudy’s notebook", "“The actor paused so long that I pushed a stool towards her. Only ___ did I learn that she had been waiting for the music to stop.”", "Which word separates what the stagehand knew at the time from what came later?",
      ["previously","meanwhile","afterwards","throughout"], 2, "Afterwards puts the explanation later than the stagehand's intervention."],
    [2, "A first-person account", "Behind the curtain I heard three taps, but could see no one.\n\nTaking them for my cue, I pushed the little boat onstage.\n\nAfter the bows, the drummer told me those taps had been an accident.", "What makes the stagehand's mistake convincing?",
      ["The drummer tells the stagehand what to do before the show.","The stagehand sees a drummer signal towards the boat.","A hidden sound could reasonably be mistaken for a cue.","The boat is already moving before the tapping starts."], 2, "The account restricts the reader to what the stagehand could hear behind the curtain."]
  ]);

  revise("en-5-seed-label", [
    [4, "Small-print instructions", "The packet recommends two seeds per pot. Asha has filled three small pots, so she sets ___ six seeds before she closes the packet.", "How does Asha express keeping the right number of seeds ready?",
      ["off","about","in","aside"], 3, "Set aside means reserve something for a particular use."],
    [2, "Three strips of instructions", "Push one seed into damp soil.\n\nPlace a clear cover over the newly sown pot.\n\nLift the cover when the first shoot appears.", "What should a grower inspect before removing the cover?",
      ["The packet for the harvest date.","The underside of the cover for a drop of water.","The soil surface for the first shoot.","The number of days for which the pot has been covered."], 2, "Appearance of a shoot, rather than a fixed waiting time, triggers removal."]
  ]);

  revise("en-5-seed-test", [
    [5, "Two pots, two windows", "The south-window shoot was taller. Dina wrote, “One pot is hardly enough to draw a firm ___ about every plant on the shelf.”", "Which word describes what Dina is unwilling to draw?",
      ["judgement","conclusion","decision","estimate"], 1, "Draw a conclusion is the collocation. Dina is limiting the claim because there was one pot."],
    [3, "A gardener’s second trial", "Choose two pots of the same size and fill them with equal amounts of soil.\n\nPlace one prepared pot in bright light and the other in shade.\n\nAfter a week, measure the shoots in both pots with the same ruler.", "Why does the plan insist on pots of the same size?",
      ["The shared ruler can only measure one type of pot.","It prevents the bright pot from receiving more sunlight.","The same-sized pots must produce shoots of equal height.","A size difference would make the effect of light harder to identify."], 3, "Holding pot size constant removes a competing explanation for a difference."]
  ]);

  revise("en-5-autumn-seed", [
    [2, "The balcony survey", "Thirty families took sunflower seeds. Nine sent pictures of flowers. “We heard from nine,” says the organiser. “The others might have grown flowers without sending a picture.”", "What figure can the organiser publish with confidence?",
      ["Nine is the minimum number of families known to have grown flowers.","Exactly nine of the thirty families grew flowers.","Twenty-one of the families grew seeds that failed to flower.","All thirty obtained the same result as the nine who reported back."], 0, "Pictures confirm nine successes. Silence supplies no outcome for the others."],
    [4, "A window-box clinic", "Your shelf is shallow, so check the root depth on both packets.\n\nOf those two, the dwarf pea needs less depth than the runner bean.\n\nTry the dwarf pea first and measure it against the window each week.", "Which part of the advice could change if the borrower had a deeper shelf?",
      ["The recommended variety.","The meaning of the packet labels.","The fact that one variety needs less depth.","The name of the borrower’s first plant."], 0, "The shallow shelf is the reason for trying the dwarf pea first."]
  ]);

  revise("en-5-comic-sequence", [
    [5, "The rooftop comic", "A reader complains, “I saw the kite leave the boy's hand and then saw it in the tree, but I missed the crash.” The artist replies, “So did I. I drew only what the boy saw.”", "What does the artist's reply reveal about the gap?",
      ["It hides the final position of the kite.","It suggests the crash was too difficult to draw.","It asks readers to overlook an error in the first frame.","It keeps the reader within the boy's experience."], 3, "The two frames show the boy's view on either side of an unseen event."],
    [4, "Three drawings without captions", "Milo pins an unbroken map to a board.\n\nA gust lifts the loose corner and the paper stretches.\n\nMilo fits the two torn edges back together.", "What new information does the final frame actually supply?",
      ["The map has torn into two pieces.","Milo deliberately pulled the map apart.","The board fell when the wind rose.","A second person tried to rescue the map."], 0, "Matching two torn edges establishes the damage, but nobody is drawn causing it."]
  ]);

  revise("en-5-comic-recipe", [
    [3, "A comic about a paper boat", "A reader presses the paper flat but cannot tell which corner to lift next. The illustrator adds a tiny arrow to draw ___ to the corner that disappears underneath the fold.", "What does the arrow draw to the hidden corner?",
      ["attention","intention","regard","interest"], 0, "Draw attention to means guide a reader's eye towards a particular detail."],
    [5, "A beginner’s paper fan", "Fold the near edge away from you to make one narrow strip.\n\nFlip the sheet so that the folded strip is underneath.\n\nFold the new near edge away from you to match the first strip.", "What is likely to go wrong if the middle picture is omitted?",
      ["The first strip may be wider than the whole fan.","The reader may unfold both edges completely.","The last strip may be matched to a missing centre dot.","The next fold may wind the paper into a roll."], 3, "The middle picture reverses the paper. Folding repeatedly on the same side makes a roll."]
  ]);

  revise("en-5-spring-panel", [
    [3, "The broken bicycle", "On one page a bicycle chain is lying on the ground, and on the next Eva rides away. “I want to know how she got the bike moving,” a reader says, “but I rather like wondering who left the flowers in its basket.”", "Which part of the reader's comment calls for a new panel?",
      ["The question of who chose the flowers.","The unexplained repair that makes the ride possible.","The colour the basket had before the ride.","The reason the reader likes mysteries."], 1, "The reader needs a missing practical link while enjoying a separate, deliberate mystery."],
    [2, "A three-panel strip", "An envelope slips through the letter slot.\n\nAda hears it land and lifts it from the mat.\n\nInside, a small drawing has been signed with a question mark.", "What remains open at the end of Ada's strip?",
      ["How the envelope entered the house.","Who sent the drawing.","Whether Ada heard it fall.","What sort of mark signed the drawing."], 1, "The question-mark signature leaves the sender unnamed. The other details appear on the page."]
  ]);

  revise("en-5-weather-where", [
    [5, "One pavement, one morning", "At noon the boards by the pool were wet. The visitor centre later told me that the paving by the changing room was dry. My own report covers the pool ___, the only area I inspected.", "Which word keeps the report inside the area checked?",
      ["merely","lonely","apart","alone"], 3, "Alone placed after the noun restricts the report to that area."],
    [3, "Morning on the school path", "Water spreads below the pipe.\n\nA warning stands in the water.\n\nA ring marks the edge of the earlier pool.", "What does the ring in the last caption help readers work out?",
      ["How long the cone had stood in the pool.","Whether the gutter was the source of the water.","How far the water had spread earlier.","Who moved the cone before the final photograph."], 2, "A remaining ring can mark an earlier edge. It supplies none of the missing timing or cause."]
  ]);

  revise("en-5-weather-headline", [
    [1, "The sports bulletin", "The board read “MATCH OFF”. At three o'clock both teams went out to finish it. In the correction the editor wrote, “Play was only ___ for eleven minutes.”", "Which verb distinguishes the short break from a cancellation?",
      ["abandoned","concluded","suspended","withdrawn"], 2, "Suspended can mean temporarily stopped, fitting a match that then continues."],
    [4, "The evening edition", "Our morning edition said that every pitch was closed.\n\nA later check showed that only the north pitch had flooded.\n\nWe have changed the headline to specify the north pitch.", "Why does the editor repeat the mistaken headline in a correction?",
      ["It records a second pitch that has since closed.","It proves that the first report came from an eyewitness.","Readers need to know which earlier claim is being changed.","Readers need to vote on their preferred headline."], 2, "The old wording identifies the assertion the new evidence narrows."]
  ]);

  revise("en-5-spring-weather", [
    [2, "A reporter’s notebook", "From behind the fence, the reporter could photograph the water but could not see its far edge. The fence ___ her view of the bank beyond.", "Which verb describes the fence's effect on her observation?",
      ["postponed","obstructed","resisted","withheld"], 1, "A physical barrier obstructs a view; this limits what the photograph can establish."],
    [4, "A notice for families", "At the entrance, our volunteer found the paving dry.\n\nFurther along that same path, a walker photographed water beside the stile.\n\nAnyone using the whole path should therefore check the stile before crossing.", "Why is a dry entrance insufficient reassurance for a family taking the whole walk?",
      ["A second report identifies a wet section further along.","The first volunteer inspected a different path.","The walker photographed the entrance on a different day.","The dry paving was covered by a stile."], 0, "The accounts concern different parts of the same route."]
  ]);

  revise("en-5-game-priorities", [
    [4, "Two trial scorecards", "Mira was first to finish every round. On her scorecard she still wrote “Rather dull”. The observer added, “Her partner kept pointing to the winning card before she could choose.”", "What does Mira's scorecard suggest about winning?",
      ["Speed mattered less to her than making a decision herself.","She wanted a harder set of cards only after losing.","The observer had recorded the wrong finishing order.","Her partner's suggestions made winning feel impossible."], 0, "She won quickly but missed the decision that would have made the game hers."],
    [2, "A card-game disagreement", "Ren: I love the clock, but I never get to choose a card.\n\nBea: Let’s keep the clock and swap the card chooser every round.\n\nRen: Deal. I will choose in round one and you can choose in round two.", "What does Bea give up in the compromise?",
      ["Choosing the card on every round.","Using the clock on alternate rounds.","Playing the opening round with Ren.","Deciding who will choose in round two."], 0, "The timer stays. Choice of card changes hands each round."]
  ]);

  revise("en-5-game-third-idea", [
    [4, "Notes for a game review", "Our first two review points were cost and speed. Large print brought a different issue into ___: two readers who had struggled with the cards could now take part.", "Which word introduces the issue of access?",
      ["sight","glance","focus","notice"], 2, "Bring into focus means make something clearer. The new point is access to play."],
    [2, "A review in three strips", "The symbols matter as much as the speed of play.\n\nIn our trial, two players confused cards of the same colour but read the star symbol correctly.\n\nPrinting a different shape on each team’s cards would build on that result.", "What gives the suggestion about team shapes weight?",
      ["The players had asked for a shorter time limit before the trial.","Two players had actually distinguished a printed symbol more easily than the colours.","The teams already used different shapes on every card.","The trial counted how many cards each player could hold."], 1, "The observed confusion and successful use of a star support the proposed change."]
  ]);

  revise("en-5-spring-games", [
    [4, "Notes from two rounds", "One team finished in four minutes because a single player chose every move. Three players shared the choices in a six-minute round. A reviewer wants the box to promise “a game everyone shapes”.", "Which result is directly relevant to that promise?",
      ["The faster of the two finishing times.","The total length of both rounds.","The number of moves taken by the fastest team.","How many players made decisions."], 3, "The promise is about participation. Finishing time measures something else."],
    [2, "A two-round playtest", "In round one, Jo chose every move. In round two, all three players chose one.\n\nThat difference shows that choices were shared more evenly in round two.\n\nI still need to ask each player, “Which round did you enjoy more, and why?”", "Why does the writer end with a question for each player?",
      ["The reporter has forgotten which player chose first.","The groups disagree about the number of rounds.","Individual players can reconstruct the official rules.","Enjoyment cannot be read off the decision count."], 3, "The record shows who participated, but feelings require another source."],
    [3, "The rules on a game card", "The first version gave every player a turn. One new player could not distinguish two tokens even when it was her turn. In the revised game each red token has raised dots and each green one has grooves.", "Which difficulty does the rule change address?",
      ["Waiting longer than other players between turns.","Remembering which player is due to start.","Choosing between more moves than the rules allow.","Telling the tokens apart by touch."], 3, "The new information is in the surface of each token. The order of play already gave everyone a turn."]
  ]);

  revise("en-5-fossil-possibility", [
    [3, "The museum card", "The guide wrote “The mark bears a close ___ to the rim of a shell”. Later she found a bottle top of the same size and left her first label in pencil.", "Which word describes the visual connection?",
      ["comparison","impression","resemblance","appearance"], 2, "Bear a resemblance to describes a likeness without deciding what made the mark."],
    [2, "The plaster tray", "I sketched four narrow grooves crossing the plaster.\n\nLater I found a toy rake with four teeth beside the tray.\n\nI pressed the rake into spare plaster to see whether the spacing matched my sketch.", "Why make a second impression in spare plaster?",
      ["It proves the rake was beside the tray before the plaster set.","It gives the investigator a pattern to compare with the original grooves.","It determines how old the first sketch is.","It removes the grooves that the toy might have left."], 1, "The test checks whether the rake can produce similar spacing; a match would not establish its history."]
  ]);

  revise("en-5-fossil-labels", [
    [4, "A second label", "“We can both see the curved line,” said Hal. “I call it a shell edge. You call it a tool mark.” The display writer placed their two readings side by ___ under a single photograph.", "Which word completes the display writer's description?",
      ["pair","edge","half","side"], 3, "Side by side presents the interpretations together without choosing one."],
    [2, "An oval mark in clay", "The oval could be a seed impression or the end of a small tool.\n\nEither could account for the outline visible from above.\n\nA side view might show whether the hollow tapers like a seed.", "Why might the side view be more useful than a second outline drawing?",
      ["It can show the name of the original maker.","It makes the seed and tool the same size.","It adds information about the depth and taper of the hollow.","It prevents visitors from proposing another explanation."], 2, "A second outline repeats the feature both ideas already explain. A side view adds a different feature."]
  ]);

  revise("en-5-spring-fossil", [
    [1, "A scratch under glass", "A curved mark vanished when the glass was tipped. A volunteer immediately called it a scratch on the tile. “Let's keep an open ___ until we take the glass off,” said the curator.", "Which word describes the curator's attitude?",
      ["view","thought","mind","idea"], 2, "Keep an open mind means postpone a judgement while there is still relevant evidence to gather."],
    [3, "Three entries in a curator’s log", "If the crescent is a shadow, it should move when the lamp moves.\n\nI slid the lamp left while keeping the tile fixed.\n\nThe crescent shifted left too, so a shadow is still a possible explanation.", "Which outcome would have challenged the curator's prediction?",
      ["The crescent moving as the lamp moved.","The tile staying fixed as planned.","Someone correctly predicting the direction of the lamp.","The crescent staying fixed when the lamp moved."], 3, "The prediction said the crescent should move with the light. A stationary crescent would count against it."]
  ]);

  revise("en-6-stage-sound", [
    [5, "A rehearsal diary", "“I put my coat on when I heard the rain,” says the narrator. “Then the stagehand tipped the bucket the other way and the downpour ran backwards.”", "Why is “ran backwards” the turning point?",
      ["It reveals that the narrator entered the stage from the wrong side.","It suggests the narrator was describing a recorded memory.","It shows that water began falling inside the hall.","It links the apparently natural sound to a deliberate movement."], 3, "The sound changing with the bucket gives the narrator a new explanation."],
    [2, "Footsteps in the loft", "A slow tread overhead made me think someone was pacing.\n\nThrough the hatch I saw a loose shutter hit the roof in time with each step.\n\nWhat sounded like someone walking could now be explained by something moving in the wind.", "What makes the shutter a stronger explanation than a guess?",
      ["The hatch is open when the narrator looks up.","Each sound coincides with a visible movement.","The narrator has heard people pacing before.","A shutter can be blown in more than one direction."], 1, "Matching the movements to the individual sounds supplies a specific connection."]
  ]);

  revise("en-6-stage-argument", [
    [3, "Two theatre reviews", "Dev thinks explaining the trick before the show spoils it. Yas admits this is a fair ___, but says a demonstration after the bows would satisfy curious visitors.", "Which noun acknowledges the strength of Dev's argument?",
      ["subject","theme","point","topic"], 2, "A fair point acknowledges that an argument has merit, rather than merely naming its subject."],
    [5, "A note to the director", "I understand why the trick interests visitors who make things themselves.\n\nFor those who enjoy guessing, however, an explanation at the entrance would remove the surprise.\n\nCould we put a demonstration by the exit and let visitors decide there?", "What is the effect of opening with the interests of visitors who make things?",
      ["It implies that only makers should be allowed near the exit display.","It asks the director to replace the show with a workshop.","It suggests the writer objects to how the trick was made.","It acknowledges the case for an explanation before suggesting a different time for it."], 3, "Recognising a benefit makes the timing proposal more responsive to the director's aim."]
  ]);

  revise("en-6-autumn-footsteps", [
    [3, "The rain-maker workshop", "When a child saw the peas inside the rain stick, Mira expected her to stop listening. Instead the child shut her eyes and tried to hear exactly when the tube was turned over.", "What surprises Mira about seeing the trick explained?",
      ["Knowing its source gives the child a different reason to listen closely.","The explanation makes the sound harder to recognise.","The child is more interested in counting the peas than hearing them.","The child can reproduce the sound without trying the tube."], 0, "The child listens for a specific action she could not have identified before."],
    [1, "A theatre memoir", "I was sure the applause on the recording had come from the crowd.\n\nThen I noticed a pause between the empty seats appearing and the clapping beginning.\n\nThat little delay sent me looking for a sound operator.", "What does “that little delay” refer to in the memoir?",
      ["The time taken to locate the sound operator backstage.","A pause before the first audience member found a seat.","The silence after the clapping on the recording ended.","The gap between the view of empty seats and the onset of applause."], 3, "The previous sentence identifies the two events that frame the delay."]
  ]);

  revise("en-6-caption-clue", [
    [5, "The skating scene", "As Mira skates towards the door, a subtitle lists the soft hiss of the blades, the squeak of a lace and the scrape of a loose button. “I was still reading when the crash made Mira jump,” says a viewer. The editor checks that every detail is true, then removes the list.", "Why delete an accurate description?",
      ["The description makes a silent scene appear noisy.","The list gives away the source of the crash before it is seen.","The viewer thought Mira had caused the crash herself.","The list distracts readers from the sound that explains Mira’s reaction."], 3, "Time spent reading minor sounds took attention away from an important event."],
    [3, "A caption editor’s timeline", "[Something rattles behind the curtain.]\n\n[Curtain rings slide along the rail.]\n\n[The loose latch on the open window rattles again.]", "At what point can the caption writer fairly name the latch?",
      ["As soon as the first rattle is heard.","While the curtain still hides everything.","When the curtain rings first touch the rail.","When the open window can be seen rattling."], 3, "Once the window and its loose latch are visible, the caption can identify the source on equal terms."]
  ]);

  revise("en-6-caption-time", [
    [2, "A three-second close-up", "“Please take care as one of the steps just in front of where you are standing is loose.” The actor speaks quickly. The subtitler keeps the warning but cuts it ___ to “Careful! Loose step ahead.”", "Which particle describes the shortening of the warning?",
      ["down","out","off","away"], 0, "Cut it down to introduces the shorter version. Cutting it out would remove the warning."],
    [5, "Cut list for a rescue scene", "[One bell rings.]\n\n[She spins towards the gate.]\n\n[A dog tugs at the bell rope.]", "What changes for the viewer if the dog is named in the first caption?",
      ["The sound of the bell becomes less urgent to the figure.","The viewer learns the dog's location too late.","The figure appears to have missed the sound entirely.","The reason for the figure's turn is explained before she discovers it."], 3, "Naming the dog first moves the explanation ahead of the character's discovery."],
    [1, "A short line spoken off camera", "Two children explore a dark cupboard. A third child, out of view, calls “Mind the jam!” One subtitle simply reads “Mind the jam!” Trial viewers thought the child reaching for the shelf had spoken.", "Which change would correct the viewers’ misunderstanding?",
      ["Keep the warning visible until the jar is opened.","Identify the off-screen speaker before the warning.","Replace the warning with a description of the shelf.","Show the cupboard door before either child speaks."], 1, "The wording was clear. The viewers attributed the line to the wrong person."]
  ]);

  revise("en-6-autumn-subtitles", [
    [3, "A line for the editor", "In Edit A, a caption saying “Leo whispers” appears while the camera still shows an empty doorway. In Edit B it says “[a whisper]”. Leo's face comes into view two seconds later.", "What does Edit B preserve during those two seconds?",
      ["The exact words spoken by Leo.","Uncertainty about the speaker's identity.","The direction from which the whisper came.","The reason Leo did not speak louder."], 1, "Both versions signal a sound. Only A identifies Leo before his face is visible."],
    [1, "A film shown without sound", "Mara: One, two—\n\n[A short bang from outside.]\n\nMara: Three. Is everybody still here?", "What do the broken count and the resumed count tell a caption reader?",
      ["The bang comes between two words of the same speech.","The bang stops Mara finishing her count.","A second person supplies the number three.","The bang is what Mara has been counting."], 0, "Mara says one and two, is interrupted, and then says three."]
  ]);

  revise("en-6-rail-order", [
    [3, "A passenger’s complaint", "I went to the desk to ask why the gate was shut. The clerk wrote that I had come “in response ___ the alert”. My phone showed that the alert arrived three minutes after our conversation.", "Which preposition completes the clerk's phrase?",
      ["for","at","to","with"], 2, "In response to names the event that prompts an action. Here the order of times challenges the clerk's account."],
    [2, "A ferry office and a phone", "The ferry office uses island time. Jo's phone uses mainland time, ten minutes behind. Jo photographed the gate open at 07:48 on her phone. The office logged the closure at 08:01 island time. Her phone displayed the closure alert at 07:56.", "For how long had the gate been closed when Jo's phone displayed the alert?",
      ["Three minutes.","Five minutes.","Eight minutes.","Fifteen minutes."], 1, "07:56 on the phone equals 08:06 island time, five minutes after 08:01."],
    [1, "A correction to the travel diary", "My original diary said that the empty waiting room proved the last train had gone. A passenger later showed me a second waiting room on the other platform. I have kept the original sentence but put it in quotation marks, followed by an explanation.", "Why keep the original sentence in this corrected account?",
      ["To suggest that both waiting rooms must have been empty.","To present a passenger’s remark in their exact words.","To establish that the last train was running late.","To show readers the assumption that needed correcting."], 3, "The quotation preserves the writer’s earlier reasoning so that the new explanation makes sense."]
  ]);

  revise("en-6-rail-correction", [
    [5, "An incomplete conductor’s log", "A ticket was issued at 09:12, but its train-number box is empty. The editor changes “She boarded Train 8” to “She bought a ticket”. A reporter protests that hundreds of people bought tickets that morning.", "How does the reporter's objection relate to the editor's change?",
      ["The total number of tickets does not establish which train hers was for.","A larger total makes the original train number more likely to be correct.","The total shows that the time printed on her ticket must be wrong.","The total confirms that she joined the largest queue at the station."], 0, "A count of other sales cannot supply the missing link between this ticket and Train 8."],
    [2, "Two buses, one photograph", "We originally identified the blue bus in the photo as Bus 6.\n\nThe route number is hidden by a reflection in the photo.\n\nWe can confirm a blue bus left, but its route is still unconfirmed.", "What would allow the editor to restore Bus 6 to the caption?",
      ["A timetable showing that Bus 6 is normally blue.","A second view linking the same departing bus to a readable route number.","A later photograph of a different blue bus on route 6.","A passenger confirming that a bus left when the photo was taken."], 1, "The missing evidence must connect that particular vehicle to that route."]
  ]);

  revise("en-6-autumn-timetable", [
    [2, "A gap in the station diary", "“The travellers could have changed at Alder,” writes a historian. A later editor removes “could have”. The only surviving source is a printed timetable listing a possible connection.", "Why does the shorter version overstate the case?",
      ["It turns an available route into a record of what the travellers did.","It places the connection later than the timetable does.","It mistakes the name of the station for the name of a traveller.","It suggests the printed timetable was produced after the journey."], 0, "A timetable can establish that a connection was offered, but cannot show that these people took it."],
    [4, "Three scraps from the station archive", "A photo marked 09:10 shows the travellers still at West Bank.\n\nNo dated note survives for the crossing from there to East Pier.\n\nAt 10:35 an East Pier clerk entered their group in his ledger.", "What can the two dated records establish together?",
      ["The group used the only available crossing between the sites.","The crossing took exactly eighty-five minutes.","The clerk accompanied the group on the crossing.","The travellers reached East Pier after they were photographed at West Bank."], 3, "The records order the two sightings. The interval includes any travel and waiting."]
  ]);

  revise("en-6-voice-permission", [
    [4, "An archive agreement", "A storyteller agrees to let a class play an interview on condition that her address is removed. A teacher edits out the address and adds the clip to a public exhibition. “The condition was met,” says the teacher.", "What has the teacher overlooked?",
      ["The address had to be replaced with a different address.","Public exhibitions may use recordings only without sound.","The speaker also limited who could hear the recording.","The storyteller had asked to cancel the class playback."], 2, "Removing the address satisfies one condition. It does not extend a class agreement to a public audience."],
    [3, "An interviewee’s reply", "Replace the name with a short pause in the working copy.\n\nPlay that edited copy privately to the interviewee for approval.\n\nOnce the edit is approved, play the agreed version to the class.", "Why would playing the unedited original to the speaker fail to complete the second step?",
      ["The speaker must approve whether the class may listen to any recording at all.","Removing the name will change the speaker's identity.","Approval concerns the version the class will actually hear.","The class must hear the edit before the speaker can judge it."], 2, "The agreement asks the speaker to check that the name has been removed in the working version."]
  ]);

  revise("en-6-voice-context", [
    [4, "A quotation on a trail sign", "“I never crossed the bridge alone, except on Sundays.” A trail sign quotes only the opening six words. The designer says, “I copied them exactly.”", "How can the sign still misrepresent the speaker?",
      ["It presents a general habit as an absolute rule.","It reverses which direction the speaker crossed.","It changes who walked across on Sundays.","It turns a childhood memory into a prediction."], 0, "Leaving out the Sunday exception changes the scope of the original statement."],
    [2, "A walker remembers the pier", "As a child I disliked the pier when the stalls were shut.\n\nYears later I started fishing there before the stalls opened.\n\nWhat felt empty then is exactly what I enjoy about it now.", "Why does the same empty pier acquire a different meaning?",
      ["The stalls begin opening early on fishing days.","The speaker returns to the pier with a childhood friend.","The fishing takes place only after the sellers arrive.","The speaker's reason for being there changes with time."], 3, "Empty stalls once meant disappointment. Early quiet later suits someone fishing."]
  ]);

  revise("en-6-autumn-interview", [
    [2, "An oral-history card", "A singer agrees to let a school use a chorus. “My grandson's name is in the story before the chorus,” she adds. “Take that story out entirely.” The editor hopes to shorten it just to the sentence without the name.", "Which detail settles whether that shorter cut is acceptable?",
      ["The chorus contains enough words to stand on its own.","The remaining sentence no longer identifies the grandson.","The singer specified the whole introductory story for removal.","The school has already received permission for the chorus."], 2, "Permission for the chorus does not cancel the explicit request to remove the entire preceding story."],
    [4, "A radio producer’s edit", "The guest called the old hall uncomfortable on the nights when the heating failed.\n\nWithout that qualification, the short clip sounds like a judgement on every visit.\n\nRestore the words about the heating before asking the guest to approve the new cut.", "What meaning could the shortened clip wrongly give to the word “uncomfortable”?",
      ["That the speaker chose to visit only in winter.","That the interviewer had visited the hall too.","That poor heating affected the recording equipment.","That it described every visit to the hall."], 3, "The omitted qualification limits the criticism to particular nights."]
  ]);

  revise("en-6-reader-motif", [
    [4, "Two scenes with a key", "At first Len kept the spare key in his own pocket. On the final page he has a key cut for the new neighbour, but says only, “It saves me answering the bell.”", "Why might a reader hear more in Len's explanation than he admits?",
      ["Len believes his neighbour will lose the key.","Len no longer wants to speak to any visitors.","The neighbour has asked him to repair the bell.","Giving another person a key is a sign of trust as well as convenience."], 3, "The contrast with the key in his own pocket makes a change in trust visible through action."],
    [2, "The red scarf", "Tess knots her only red scarf round her case before departure.\n\nAt the station she unties it and wraps it round her shivering cousin.\n\nIn the holiday photograph her cousin still wears it; Tess’s case has a bare handle.", "Why is the bare handle worth mentioning in the photograph?",
      ["It shows the family has brought the wrong case home.","It establishes what the cousin was wearing before the journey.","It suggests the scarf was taken without Tess noticing.","It lets the reader connect the cousin's scarf to Tess's earlier choice."], 3, "The bare handle recalls the scarf's original place. Its new owner records Tess's act of care."]
  ]);

  revise("en-6-reader-audience", [
    [4, "A spoiler-free book note", "Jo loves impossible puzzles; Miri likes comic conversations. A librarian describes the opening of one novel to both: the detective orders toast twice while staring at the clocks. To Jo she stresses that the clocks disagree. To Miri she quotes the waiter's reply.", "What stays constant in the two recommendations?",
      ["The reason the librarian expects each reader to enjoy it.","The moment in the novel used as evidence.","The importance the librarian gives the clocks.","The words the librarian chooses to quote."], 1, "Both readers hear about the breakfast scene. Different aspects of the same scene match their interests."],
    [2, "A note slipped inside a book", "If you like spotting small inconsistencies, try The Clock at Noon.\n\nIts first chapter describes a silent street twice, but a different window is lit each time.\n\nSee if you notice the change before the narrator does.", "What is the final invitation asking a prospective reader to do?",
      ["Work out the ending before beginning the book.","Reject the narrator as soon as a window is mentioned.","Make an observation without being told its significance.","Identify which clock strikes first in chapter one."], 2, "The note gives a clue to notice and leaves its interpretation for the reader."],
    [5, "A note to the school librarian", "“I usually avoid stories about competitions,” said Lara. “I worry that every chapter will just lead to another score.” The librarian recommends a rowing novel, reading her a scene in which the crew wait in silence for their missing teammate.", "Why choose this scene for Lara?",
      ["It proves the crew will win without their teammate.","It avoids telling Lara that the novel concerns a sport.","It shows that the author leaves all competitions out of the story.","It reveals a concern in the novel that goes beyond the result of a race."], 3, "The silent wait draws attention to the crew’s relationship, answering Lara’s worry about a sequence of scores."]
  ]);

  revise("en-6-spring-night-reader", [
    [4, "Margins of a night-shift novel", "Ari sees a shadow at the kitchen window and assumes it is a stranger. The reader has just seen his sister climb the stairs with a cup of tea. Nothing on the page explicitly says “Ari was wrong”.", "What creates a difference between Ari's position and the reader's?",
      ["Ari knows more about the stranger than the reader does.","The sister has explained the shadow directly to Ari.","The reader has access to a scene Ari did not witness.","The reader has already been told the shadow's identity as a fact."], 2, "The sister's earlier movement gives the reader a plausible interpretation unavailable to Ari."],
    [2, "Three scraps from a night-bus story", "Every night a yellow lamp glowed while Jo waited for her mother’s bus.\n\nThe first evening Jo worked late herself, the window was dark when she returned.\n\nOn the next shift she left the same lamp burning for the passenger coming home last.", "Why does the lamp appear for the third time?",
      ["It shows Jo choosing to offer what she once received.","It proves Jo and her mother take the same bus on every shift.","It explains why the electricity failed on a previous night.","It reveals who had been waiting behind the dark window."], 0, "Jo deliberately leaves a light for someone else. The repeated image has become her own gesture."]
  ]);

  revise("en-6-lantern-variable", [
    [5, "The badge trial", "Readers identified a large blue square faster than a small orange circle. The report put the difference ___ to shape. The club later realised that size and colour had changed too.", "Which word completes the report's original claim about the cause?",
      ["back","through","down","out"], 2, "Put a difference down to something means attribute it to that cause. The club has reason to question the attribution."],
    [3, "A tray of printed symbols", "Print a circle and a star at the same size, contrast and distance from the reader.\n\nShow both to each reader in alternating order and record each identification.\n\nCompare the accuracy for the two shapes on those records.", "What problem does alternating the order help to reduce?",
      ["One shape being printed at a greater viewing distance.","The star and circle having different outlines.","The second shape gaining an advantage from the reader's first try.","Two readers recording identical scores by chance."], 2, "Alternating prevents the same shape from always being viewed after the reader has practised."]
  ]);

  revise("en-6-lantern-procedure", [
    [1, "A lantern manual", "One class timed flashes from when the lamp came on. Another started timing as soon as the teacher raised a hand, moments earlier. Both wrote “three seconds” on their sheets.", "What information would make the two timings comparable?",
      ["The names of the teachers who held the lamps.","The date on which each group wrote the result up.","The event that starts and ends the measured interval.","The number of copies made of the instruction sheet."], 2, "Units match, but the start events differ. A common interval is needed for comparison."],
    [5, "An instruction card for two classes", "Write down the number of flashes you expect each observer to detect.\n\nRun the timed sequence and enter each observer’s actual count.\n\nCompare each count with the prediction you wrote before the sequence.", "Which entry would be invalid as a prediction?",
      ["A count written in advance that turned out to be wrong.","A count based on the observer's earlier practice.","A count shared by two observers before the test.","An expected count written after the observer's count had been revealed."], 3, "A prediction must precede access to the result, regardless of whether it proves correct."],
    [4, "A line from the revised manual", "“Unless someone records each signal separately, two short flashes can appear in the log as one long flash.” A helper replaces “unless” with “because”. The rest of the sentence is unchanged.", "How would the substitution alter the manual’s meaning?",
      ["It would ask for one record at the end of the trial.","It would make the difference between short flashes clearer.","It would present the safeguard as the cause of the error.","It would leave the condition for avoiding the error unchanged."], 2, "The original identifies what can go wrong without separate records. “Because” would blame separate records for the mistake."]
  ]);

  revise("en-6-spring-lantern", [
    [4, "The repeat trial", "The signals were perfectly visible in yesterday's trial. Today, before the first flash, the reader wrote the right answer at the top of the sheet. “Full marks again,” someone said.", "What does today's successful answer leave open?",
      ["Whether yesterday's trial included a signal at all.","Whether the reader remembered any part of the old answer.","Whether the reader could see today's signals well enough to decode them.","Whether the scoring sheet was printed yesterday."], 2, "The answer was available from memory before any observation of today's signals."],
    [2, "A signal team’s notebook", "Ask someone outside the trial to invent a different message and seal a copy.\n\nFlash the new message while the reader writes down what she sees.\n\nOpen the sealed copy and compare it with the reader’s notes.", "Why ask somebody outside the trial to prepare the message?",
      ["The reader needs to recognise the handwriting used to send the message.","A second writer will automatically make the flashes easier to see.","A reference answer must exist without the reader knowing it in advance.","The signal team needs permission to open its own notebook."], 2, "An unknown message and an independent reference make a meaningful accuracy check possible."]
  ]);

  revise("en-6-open-compare", [
    [3, "Two visits to the dye room", "At the big dye tank I saw the entire cloth change colour at once. At the tiny bench, I watched a drop creep along one thread. I had assumed the second demonstration would simply repeat the first on a smaller scale.", "What surprised the visitor about the second demonstration?",
      ["It revealed a process hidden by the view of the whole cloth.","It produced a deeper colour with exactly the same thread.","It allowed more people to see the complete cloth at once.","It showed that the result in the large tank was misleading."], 0, "The difference is what the visitor could observe at each scale."],
    [1, "From a visitor’s diary", "When I described the shadow show to Dad, I told him about the giant bird. When I described the lamp workshop, I found myself using different verbs: turn, slide, tilt. I still have no idea what the lamp looked like.", "What distinction is the writer making through the verbs?",
      ["Only the workshop provided enough detail for an accurate account.","The shadow show was harder to describe because it lacked movement.","One memory centres on an image and the other on actions.","The lamp's appearance mattered more to the writer than its effect."], 2, "The verbs recall what the visitor did. The giant bird is what the visitor saw."]
  ]);

  revise("en-6-open-plan", [
    [2, "Two openings for a museum feature", "Two writers describe a room full of unsorted fossils. One opens with “Visitors require further guidance.” The other opens with “Pick up the ridged pebble. Could it once have been a living shell?”", "How does the second opening draw its intended readers in?",
      ["It asks visitors to confirm that the room needs better instructions.","It gives visitors an action and a question they can try themselves.","It promises that every ridged pebble will contain a living creature.","It presents the decision that the museum staff must make."], 1, "Handling the pebble and wondering about it lets readers join the discovery."],
    [5, "An editor’s style sheet", "For the leaflet, address the visitor as “you”. For the planning note, use last year's queue figures to ___ the case for a second ticket desk.", "Which verb belongs in the editor's instruction?",
      ["tighten","enlarge","strengthen","fasten"], 2, "To strengthen the case for a change is to provide better reasons for making it."],
    [1, "One quotation in two articles", "“I could finally see my name in the grain of the wood,” a child told the carpenter. An invitation prints the quotation alone. A planning report adds that only four of the twenty visitors stayed long enough to finish a nameplate.", "Why is the extra figure especially relevant to the planning report?",
      ["It supplies the cost of making each wooden nameplate.","It proves that the other sixteen children disliked the workshop.","It allows staff to identify who gave the original quotation.","It helps staff judge how typical the quoted child’s experience was."], 3, "The quotation illustrates an experience. The count helps staff consider how many visitors had that opportunity."]
  ]);

  revise("en-6-spring-open-day", [
    [3, "The guide’s trial report", "Our volunteers recorded 38 visits to the roof garden. The roof door was next to the only staircase, and some visitors crossed the garden to get to the café. Next time we shall count visitors who stop at a bed.", "Why are the volunteers changing what they count?",
      ["The volunteers had already recorded which plants were most popular.","A count taken beside the café would include only school pupils.","Crossing the garden did not necessarily mean choosing to visit it.","People using the stairs were unable to see any of the garden."], 2, "The first count mixed people deliberately visiting with people passing through."],
    [1, "A message at the entrance", "I can stand for ten minutes, but stairs are difficult. Seeing how the puppets move matters more to me than hearing the introduction, so I'd happily arrive after the talk if somebody could show me the level route.", "Which arrangement best fits this visitor's priorities?",
      ["Reserve them a seat upstairs before the introduction begins.","Provide a transcript of the introduction at the end of the visit.","Give them extra time on the stairs before the talk begins.","Meet them at a step-free entrance in time for the demonstration."], 3, "The visitor values an accessible route to the demonstration and is willing to miss the talk."]
  ]);

  revise("en-6-publish-feedback", [
    [2, "Draft instructions for making a kite", "The draft says “Tie the tail to its lower end.” Kit tied the tail to the lower end of the string. The photograph shows that it belongs on the frame. The author proposes printing “lower” in bold.", "Why would the proposed edit leave Kit's problem unresolved?",
      ["It makes the frame in the photograph too hard to see.","It suggests that the upper end is just as suitable.","It asks the reader to tie the tail before finding the string.","It emphasises the position without naming the object."], 3, "Kit understood which end. The pronoun failed to tell Kit which object."],
    [5, "A comment from the school editor", "“Your first paragraph made me want to try the trick. I got as far as the two loops and put it down. I couldn't tell whether I was supposed to be holding both of them or only the one I'd just made.”", "Which revision most directly answers the editor's account?",
      ["Begin with a more exciting reason to try the trick.","Specify which loop to keep hold of at that point.","Explain why finished loops must be the same size.","Add a photograph of a hand holding the finished result."], 1, "The reader identifies the exact decision that interrupted the activity."]
  ]);

  revise("en-6-publish-retest", [
    [2, "Two attempts at finding the collection box", "On Monday Ali found the collection box only after the caretaker pointed it out. On Tuesday he followed a rewritten sign straight to it. Leila argues that Tuesday's trial tells us less than it seems.", "What makes Leila's doubt reasonable?",
      ["Ali could remember the location from the day before.","The caretaker had designed both versions of the sign.","Ali had never used either entrance before Tuesday.","The collection box must have moved between the trials."], 0, "The earlier visit gave Ali information that a first-time reader would lack."],
    [5, "From a test report", "We asked three new readers to mark the start time on the revised programme. All marked 9.40. The test therefore supports a conclusion about finding the time, but it sheds no ___ on whether the meeting point was clear.", "Which noun completes the final sentence?",
      ["glance","sight","view","light"], 3, "To shed light on a question is to help explain it. This test did not ask about the meeting point."],
    [4, "Reply from an accessibility tester", "The new map showed the hall with green stripes and the library with green dots. We posted a colour version to the website. At the desk, Tia tried the cheap black-and-white printout: “The dot pattern is still easy to spot.”", "Which feature helped the map survive the change of medium?",
      ["Its green ink remained visible on the printout.","Its labels named both rooms in alphabetical order.","Its online version was tested only after Tia tried the printout.","Its symbols differed in pattern as well as in where they appeared."], 3, "Stripes and dots can be distinguished even after the colour is lost."]
  ]);

  revise("en-6-spring-publishing", [
    [3, "A map caption before publication", "An old caption reads “Cross here for the play shed.” In the newsletter it sits beside a photograph, but families often tear out the map and leave the photograph behind. The editor has room for three more words.", "Which change would make the caption useful on its own?",
      ["Replace “here” with “at Oak Bridge”.","Replace “cross” with “walk over”.","Add “as shown above”.","Call the shed “the popular play shed”."], 0, "A named crossing can be found on the detached map. The original “here” depended on the photograph."],
    [4, "A note from the print room", "We can replace the loose sheet until noon. After that the machine folds all eight pages together. An arrow on page three points left although the text says right. A second reader also prefers a brighter green for the trees.", "Which decision does the note support before noon?",
      ["Choose the greener trees first because that change needs fewer words.","Fold the sheets first to see whether the direction still matters.","Follow the printed arrow simply because the illustration is already finished.","Resolve the conflicting directions while the sheet can still be replaced."], 3, "An unresolved direction can lead readers the wrong way and becomes harder to repair after folding."]
  ]);

  revise("primary-5-who-picks-the-books", [
    [2, "From the reading-group minutes", "Imani proposed the adventure with the famous cover. After two stories were read without titles, she still voted for it. “It was the same book,” she said, “but this time I could tell you where the tension begins.”", "What changed for Imani during the second vote?",
      ["Her reason for supporting the book became more specific.","She grew less certain about which book she had chosen.","She decided that covers have no place in a library.","She recognised the second story from a previous vote."], 0, "Her preference remained stable while her explanation gained evidence from the writing."],
    [4, "Two clues on the same page", "Ben stops at the first page: “I can't follow all these place names.” Ada replies, “I nearly stopped there too. But see the tiny compass after each name? It points to the map you can unfold at the back.”", "What does Ada's reply contribute to the discussion?",
      ["An argument that the place names ought to be removed.","A promise that the plot becomes easier after this page.","Evidence that Ben has misunderstood the compass directions.","A feature that may help readers overcome Ben's difficulty."], 3, "Ada identifies a navigational aid in the book while acknowledging the original difficulty."]
  ]);

  revise("primary-5-b2-first", [
    [2, "The photography judge’s reply", "Three photographs earned the same number of votes. The panel chose one with an accurate caption. “Had the caption been part of the vote,” the judge later wrote, “we might never have needed to make that choice ourselves.”", "What does the judge imply about the original vote?",
      ["Its result proved that pupils could not understand the captions.","It did not ask voters to consider everything the panel later used.","It gave every photograph an equally accurate caption.","It allowed the panel to vote a second time for the same picture."], 1, "The tie was broken using a feature that voters had not been asked to judge."],
    [3, "A letter to the art panel", "I accept the prize should go to the model chosen this year. What I cannot accept is hearing only afterwards what counted towards the prize. The panel should ___ its criteria clear before anyone starts work.", "Which verb completes the writer's request?",
      ["set","make","draw","put"], 1, "To make criteria clear is to explain them. The writer wants that explanation before the competition begins."]
  ]);

  return lessons;
});
