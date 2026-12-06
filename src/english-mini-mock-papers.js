/* Original short papers. Part labels refer to the Cambridge for Schools task format. */
(function (root, build) {
  const papers = build();
  if (typeof module === 'object' && module.exports) module.exports = papers;
  else root.EnglishMiniMockPapers = papers;
})(globalThis, function () {
  'use strict';
  return {
    '2-1': {
      title: 'A2 Key · The puppet show', minutes: 8,
      items: [
        {
          id: 'a2-gate', skill: 'Reading', part: 'Reading and Writing · Part 1',
          passage: 'PUPPET SHOW TODAY\nThe front door is closed. Please bring your ticket to the side gate. You can buy a ticket at the side gate too.',
          prompt: 'What does this notice tell visitors?',
          choices: ['Buy a ticket before coming to the show.', 'Use the same gate to buy or show a ticket.', 'Wait at the front door if you already have a ticket.'], answer: 1,
          explanation: 'Both groups use the side gate today. The main gate is closed.'
        },
        {
          id: 'a2-makers', skill: 'Reading', part: 'Reading and Writing · Part 2',
          passage: 'Mina: My grandad showed me how to make my first puppet. We finished it yesterday.\n\nOli: I have made lots of puppets. This time I am showing my little sister how to make one.\n\nPat: I bought a puppet for my cousin. I would like to make one next year.',
          prompt: 'Who has just finished making a puppet for the first time?',
          choices: ['Pat', 'Oli', 'Mina'], answer: 2,
          explanation: 'Mina finished her first puppet yesterday. Oli has made many puppets and Pat bought one.'
        },
        {
          id: 'a2-return', skill: 'Reading', part: 'Reading and Writing · Part 4',
          passage: 'I wanted a small hat for my puppet. My brother had just the right one. He said I could ___ it for the show, but I must give it back on Saturday.',
          prompt: 'Choose the word that fits the gap.', choices: ['borrow', 'sell', 'lend'], answer: 0,
          explanation: 'You borrow a hat when someone gives it to you to use and you give it back. The person helping you lends it.'
        },
        {
          id: 'a2-thanks', skill: 'Reading', part: 'Reading and Writing · Part 5',
          passage: 'Dear Kim,\nThank you ___ helping me paint the little stage. It looks lovely now!\nSee you on Friday,\nNoah',
          prompt: 'Write one word in the gap.', answers: ['for'],
          explanation: 'Use “thank you for” followed by an -ing word to thank someone for doing something.'
        },
        {
          id: 'a2-arrival', skill: 'Listening', part: 'Listening · Part 2',
          prompt: 'Listen to the message. What time should the helpers arrive? Write the time in numbers.',
          audio: 'assets/english-roadmap/mock-listening/2-1.mp3', answers: ['2:30', '2.30', '2 30', '2:30 pm', '2.30 pm', '2:30 p.m.', '2.30 p.m.', '2:30pm', '2.30pm', '14:30', '14.30', '1430', '230', 'half past two', 'two thirty'],
          explanation: 'The show starts at three, but the helpers come earlier. “Half past two” is 2:30.'
        }
      ]
    },
    '3-2': {
      title: 'B1 Preliminary · Voices on air', minutes: 11,
      items: [
        {
          id: 'b1-request', skill: 'Reading', part: 'Reading · Part 1',
          passage: 'Hi Luca,\nYour interview is already on our website. Could you send the club a photograph to put beside it? The one you gave me is too dark to use.\nNell',
          prompt: 'What does Nell want Luca to do?',
          choices: ['Put the interview online himself.', 'Send a different picture for the website.', 'Choose the best part of his interview.'], answer: 1,
          explanation: 'The interview is already online. Nell says the old photo is dark and asks Luca to send another.'
        },
        {
          id: 'b1-surprise', skill: 'Reading', part: 'Reading · Part 3',
          passage: 'For our class programme I interviewed my neighbour about the little cinema she once ran. I had written ten questions and put them in order. During the interview she picked up a red bicycle bell from her shelf. Without thinking, I asked about it. She rang it every evening, she told me, so that people waiting outside knew they could come in. When we played the recording in school, even the children who usually chatted through our programme wanted to hear the bell again. I still take a list to interviews, but these days I leave a few lines empty.',
          prompt: 'Why does the writer now leave space on the list?',
          choices: ['The audience wants interviews with fewer questions.', 'Reading a complete list makes the speaker nervous.', 'An unexpected detail can lead to an interesting question.', 'Neighbours prefer to choose all the questions themselves.'], answer: 2,
          explanation: 'The bicycle bell led to a story outside the prepared list. Leaving room for another question helped the interviewer follow that clue.'
        },
        {
          id: 'b1-connection', skill: 'Reading', part: 'Reading · Part 4',
          passage: 'The club had enough batteries for a short outdoor recording. Unfortunately, a strong wind covered our voices on the first try. ___ Behind it, our words were suddenly easy to hear. We kept the second recording.',
          prompt: 'Which sentence belongs in the gap?',
          choices: ['We decided to stand on the windiest corner.', 'Our teacher wanted to listen to both recordings.', 'None of us knew where to get new batteries.', 'Then Ben pointed to the high wall beside the playground.'], answer: 3,
          explanation: 'The wall gives “it” something to refer to. It also shelters the playground from the wind, which explains the clearer recording.'
        },
        {
          id: 'b1-decision', skill: 'Reading', part: 'Reading · Part 6',
          passage: 'We could not decide ___ to start our programme with a song or leave the song until the end. In the end, we asked our listeners to vote.',
          prompt: 'Write one word in the gap.', answers: ['whether'],
          explanation: 'Use “whether to” when deciding between two possible actions.'
        },
        {
          id: 'b1-studio', skill: 'Listening', part: 'Listening · Part 3',
          prompt: 'Listen to a pupil talking about the school radio programme. Complete the note with one word.\nThe team now records in a ___.',
          audio: 'assets/english-roadmap/mock-listening/3-2.mp3', answers: ['cupboard'],
          explanation: 'The music room was the original location and the headteacher’s office was only suggested. The caretaker cleared a cupboard for the actual recording.'
        }
      ]
    },
    '5-2': {
      title: 'B2 skills check · Behind the curtain', minutes: 12,
      items: [
        {
          id: 'b2-theatre-review', skill: 'Reading', part: 'Reading and Use of English · Part 5',
          passage: 'Before the school play we handed audience members a card asking them to name their favourite costume. By the interval the cards were full of descriptions of the dragon. Our first thought was that its designer had won easily. Then the teacher pointed out that we had written “For example: the dragon” under the question. Would people have picked it quite so often on their own? For the second performance we removed the example. This time a surprising number of people mentioned the quiet girl in the silver coat. Both results are in our display, along with the two versions of the card.',
          prompt: 'Why does the class display both versions of the card?',
          choices: ['To explain why the silver coat cost more to make.', 'To prove that the first audience paid less attention.', 'To help visitors see how the wording may have influenced the votes.', 'To persuade the designer of the dragon to accept second place.'], answer: 2,
          explanation: 'Fewer pupils suggested other costumes when the question named a dragon. Displaying both versions lets readers consider how that example shaped their votes.'
        },
        {
          id: 'b2-theatre-collocation', skill: 'Use of English', part: 'Reading and Use of English · Part 1',
          passage: 'Most visitors hurried past the old clock in the theatre entrance. At the start of the tour the guide deliberately ___ our attention to its tiny painted hands, which moved backwards.',
          prompt: 'Choose the word that fits the gap.', choices: ['paid', 'drew', 'spent', 'kept'], answer: 1,
          explanation: 'To “draw someone’s attention to” something is to make them notice it. The past form is “drew”.'
        },
        {
          id: 'b2-theatre-word', skill: 'Use of English', part: 'Reading and Use of English · Part 3',
          passage: 'Our new camera switched itself off three times without warning. It was much too ___ to use during a live performance.',
          prompt: 'Use the word RELY to form the missing word.', answers: ['unreliable'],
          explanation: 'The camera kept switching itself off, so it was unreliable. Use the adjective after “too”.'
        },
        {
          id: 'b2-theatre-cloze', skill: 'Use of English', part: 'Reading and Use of English · Part 2',
          passage: 'We took it ___ granted that the stage lights would be ready when we arrived. In fact, the technician was still waiting for a part.',
          prompt: 'Write one word in the gap.', answers: ['for'],
          explanation: 'To “take it for granted that” something will happen means to assume it will. The next sentence shows the expectation was wrong.'
        },
        {
          id: 'b2-theatre-costume', skill: 'Listening', part: 'Listening · Part 2',
          prompt: 'Listen to a costume maker. Complete the sentence with the word you hear.\nThe maker spent the most time working on the ___.',
          audio: 'assets/english-roadmap/mock-listening/5-2.mp3', answers: ['pockets'],
          explanation: 'The buttons came off and the shoes were painted in one evening. Things kept falling out while the actor danced, so the makers tried the pockets three times.'
        }
      ]
    },
    '6-2': {
      title: 'B2 First · The editing room', minutes: 14,
      items: [
        {
          id: 'b2-film-perspective', skill: 'Reading', part: 'Reading and Use of English · Part 5',
          passage: 'Our short film followed a bicycle courier through the city. At the first screening my uncle complained that the final delivery happened far too quickly. I was ready to add another minute to that scene. Our editor suggested a stranger experiment: cut twelve seconds from the opening instead. I could not see how taking time from one end could give any to the other. But on watching the shorter version, I found myself noticing the courier’s brief hesitation at the last door. Earlier, I had been so busy admiring the long opening shot that every later scene felt like a race to get back to it. We kept the shorter version. When my uncle next saw it, he thanked us for giving the ending more room.',
          prompt: 'What does the writer come to understand about the final scene?',
          choices: ['Its effect depended partly on how the audience watched the opening.', 'The courier needed clearer directions about acting at the last door.', 'The editor had secretly filmed a second version of the final delivery.', 'The uncle had misunderstood how long a delivery normally takes.'], answer: 0,
          explanation: 'The ending stayed the same length. Cutting the opening made viewers notice the cyclist’s hesitation at the door, which changed how the ending felt.'
        },
        {
          id: 'b2-film-cut', skill: 'Reading', part: 'Reading and Use of English · Part 6',
          passage: 'The two maps in our film looked almost identical. In the wide shot, a red line appeared on one of them. ___ Only then could our test audience follow the actor’s finger as she traced the hidden route. We kept that new shot, even though it meant dropping a joke we all liked.',
          prompt: 'Choose the sentence that fits the gap and explains the change to the film.',
          choices: ['The joke, we felt, was the only moment that needed no explanation.', 'A few viewers had drawn their own maps on the way home.', 'That line showed up well on paper and was just as clear on screen.', 'On a small screen it was barely visible, so we added a close-up.'], answer: 3,
          explanation: 'The red line was hard to see. Adding a close-up explains both the change of shot and the words “only then”.'
        },
        {
          id: 'b2-film-word', skill: 'Use of English', part: 'Reading and Use of English · Part 3',
          passage: 'The producer was willing to pay for one more day of filming, provided we gave her a convincing ___ for the extra expense. We had to explain exactly what the audience would gain.',
          prompt: 'Use the word JUSTIFY to form the missing word.', answers: ['justification'],
          explanation: '“A convincing” needs a singular noun. A justification gives a reason for the extra cost.'
        },
        {
          id: 'b2-film-transform', skill: 'Use of English', part: 'Reading and Use of English · Part 4',
          passage: 'We only discovered the mistake when Jo reread the list.\n\nIt ___ the list that we discovered the mistake.',
          prompt: 'Complete the second sentence using two to five words, including UNTIL unchanged. Enter only the missing words.',
          answers: ['was not until Jo reread', "wasn't until Jo reread", 'was not until Jo re-read', "wasn't until Jo re-read"],
          explanation: '“It was not until Jo reread … that …” emphasises when Jo discovered the mistake. “Wasn’t” works too.'
        },
        {
          id: 'b2-film-sound', skill: 'Listening', part: 'Listening · Part 1',
          prompt: 'Listen to a pupil talking about two recordings. Why did the group choose the second one?',
          audio: 'assets/english-roadmap/mock-listening/6-2.mp3',
          choices: ['They felt that a technically perfect recording would distract viewers from the ending.', 'A sound they had considered removing made sense alongside the action on screen.', 'Keeping the recorded performance unchanged had been their aim from the start.'], answer: 1,
          explanation: 'They had planned to cut the breath. With the picture, it sounded as though it came from the runner who missed the bus.'
        }
      ]
    }
  };
});
