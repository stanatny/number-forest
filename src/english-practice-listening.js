/* Two independent questions about the same original recording in each practice paper. */
(function (root, build) {
  const papers = build();
  if (typeof module === 'object' && module.exports) module.exports = papers;
  else root.EnglishPracticeListening = papers;
})(globalThis, function () {
  'use strict';

  function recording(level, paper, part, items) {
    return items.map((item, index) => ({
      id: 'practice-' + level + '-' + paper + '-listening-' + (index + 1),
      skill: 'Listening',
      part: 'Listening · Part ' + part,
      audio: 'assets/english-roadmap/mock-listening/' + level + '-' + paper + '.mp3',
      ...item
    }));
  }

  return {
    a2: [
      recording('a2', 1, 2, [
        {
          prompt: 'Listen to the school message. Complete the note. Office closing time today: ___ p.m.',
          answers: ['4', 'four', '4.00', '4:00', '4 00', "four o’clock", "4 o’clock", '4 pm', '4pm', '4 p.m.', '4:00 pm', '4.00 pm', '4:00 p.m.', '4.00 p.m.', '16:00', '16.00', '1600'],
          explanation: 'The office closes at four today. The note already says p.m., so just “4” fits.'
        },
        {
          prompt: 'Listen to the message again. Complete the note with one word. Picture on the lost bag: a ___.',
          answers: ['rabbit'],
          explanation: 'The picture on the bag is a rabbit. Green is the colour of the bag.'
        }
      ]),
      recording('a2', 2, 2, [
        {
          prompt: 'Listen to the garden club message. Write one word. Vegetables to pick today: ___.',
          answers: ['beans'],
          explanation: 'The tomatoes are still growing. Today the group will pick beans.'
        },
        {
          prompt: 'Listen again. Write one word. Bring a ___ to carry the vegetables.',
          answers: ['box'],
          explanation: 'The club gives everyone gloves. The speaker asks each person to bring a box for the vegetables.'
        }
      ]),
      recording('a2', 3, 3, [
        {
          prompt: 'Listen to Emma talking about sports day. What is her job this year?',
          choices: ['Giving drinks to runners', 'Taking photographs', 'Handing out race numbers'], answer: 1,
          explanation: 'Emma gave drinks to the runners last year. This time she will take photos for the school website.'
        },
        {
          prompt: 'Where will Emma meet the team?',
          choices: ['At the main gate', 'On the sports field', 'By the tennis courts'], answer: 2,
          explanation: 'Buses need the main gate. Everyone meets by the tennis courts before walking to the field.'
        }
      ])
    ],
    b1: [
      recording('b1', 1, 3, [
        {
          prompt: 'Listen to a pupil describing a magazine project. Complete the note. To find out about the kitchen before school, the pupils interviewed the ___.',
          answers: ['cook', 'school cook'],
          explanation: 'The pupils wanted to find out what happens in the kitchen before school, so they interviewed the cook.'
        },
        {
          prompt: 'Complete the note. To let readers try making the cake, the magazine included a ___ instead of a photograph.',
          answers: ['recipe', 'cake recipe'],
          explanation: 'They first thought about a cake photo, then chose the recipe so readers could make the cake themselves.'
        }
      ]),
      recording('b1', 2, 4, [
        {
          prompt: 'Listen to an interview about a school nature trail. Why was the first route changed?',
          choices: ['Reading a sign might cause visitors to damage some flowers.', 'Another route took much less time to walk.', 'The signs could not be seen from the original path.'], answer: 0,
          explanation: 'A pupil pointed out that people stopping to read the sign might step on the flowers. The new route takes about the same time.'
        },
        {
          prompt: 'What did the designer find surprising when the class tried the trail?',
          choices: ['The pupils tried to finish the route as quickly as possible.', 'The pupils kept returning to study the animal tracks.', 'The pupils already knew which animal had made each track.'], answer: 1,
          explanation: 'The designer expected the pupils to hurry to the finish. They went back several times to compare the tracks.'
        }
      ]),
      recording('b1', 3, 3, [
        {
          prompt: 'Listen to the book exchange announcement. Complete the note. This term, each owner should write their name on a ___ kept inside the book.',
          answers: ['bookmark'],
          explanation: 'Some owners disliked names written in their books. This term each name goes on a bookmark inside the book.'
        },
        {
          prompt: 'Complete the note. Travel books of every reading level will be on the table next to the ___.',
          answers: ['window'],
          explanation: 'Most books are grouped by age, but all the travel books go on the table by the window.'
        }
      ])
    ],
    b2: [
      recording('b2', 1, 2, [
        {
          prompt: 'Listen to a talk about collecting memories. Complete the sentence. The team now uses a ___ in place of a picture to get each interview started.',
          answers: ['sound'],
          explanation: 'A bell reminded a visitor of the market closing. After that, the group used a sound to open each interview.'
        },
        {
          prompt: 'Complete the sentence. Against the website designer’s advice, the team left some of the speakers’ ___ in the recordings.',
          answers: ['pauses'],
          explanation: 'The designer wanted all pauses cut. The group kept some so listeners could hear people choosing their words.'
        }
      ]),
      recording('b2', 2, 4, [
        {
          prompt: 'Listen to an interview about cycling near a station. Why did the council respond to the group’s film?',
          choices: ['It gave the council more reliable accident figures.', 'It showed how the street looked to a young cyclist.', 'It proved that drivers had been ignoring the crossing.'], answer: 1,
          explanation: 'The council already had better accident figures. Filming from a young rider’s height showed problems an adult could easily miss.'
        },
        {
          prompt: 'What reservation does the speaker have about the first survey of the crossing?',
          choices: ['It was carried out before the crossing opened.', 'It concentrated on how many accidents had happened.', 'It left out people whom the change might encourage to start cycling.'], answer: 2,
          explanation: 'The first survey reached existing cyclists. People who had left their bikes at home could tell the team whether the changes would encourage them to ride.'
        }
      ]),
      recording('b2', 3, 4, [
        {
          prompt: 'Listen to an interview with a museum curator. What was the main purpose of showing the shopping list?',
          choices: ['To bring more visitors to a display that few people noticed.', 'To explain how expensive the gold bowl had once been.', 'To connect a valuable object with the work of someone visitors might overlook.'], answer: 2,
          explanation: 'The bowl already attracted visitors. The shopping list drew attention to the person who polished it every day.',
        },
        {
          prompt: 'What would the curator do differently when preparing the labels?',
          choices: ['Choose their position with visitors’ movements in mind.', 'Shorten the texts so that reading them would take less time.', 'Use simpler words to explain the objects being shown.'], answer: 0,
          explanation: 'Visitors bending down to read a label blocked the display. Moving the label would solve that problem.'
        }
      ])
    ]
  };
});
