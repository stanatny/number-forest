/* Original short practice sets modelled on the Cambridge English for Schools formats. */
(function (root, factory) {
  const questions = factory();
  if (typeof module === 'object' && module.exports) module.exports = questions;
  else root.EnglishExamQuestions = questions;
})(globalThis, function () {
  'use strict';

  const sets = {
    a2: [
      {
        id: 'notices', part: 'Reading and Writing · Part 1', title: 'Around the swimming pool',
        directions: 'Read each message. Choose what it means.',
        items: [
          { prompt: 'POOL CAFÉ · Hot food finishes at two. Cold sandwiches are on sale until we close at four.',
            choices: ['Buy a hot meal before two.', 'The café closes at two.', 'All food is cheaper after two.'],
            key: 0, reason: 'The café stays open until four, but only cold food is available after two.' },
          { prompt: 'Jo, I have your towel. I’ll wait by the pool entrance after your lesson. Ben',
            choices: ['Ben wants to borrow Jo’s towel.', 'Jo should meet Ben after swimming.', 'Ben will bring the towel into the lesson.'],
            key: 1, reason: 'Ben has the towel and tells Jo where he will wait afterwards.' },
          { prompt: 'SWIM CLUB · Bring your usual bag on Friday, but meet at the bus stop this week. We are visiting another pool.',
            choices: ['The club has changed its meeting place for one trip.', 'There are no swimming lessons on Friday.', 'You need a different bag for the trip.'],
            key: 0, reason: 'The bag stays the same. The words “this week” tell you the new place is temporary.' }
        ]
      },
      {
        id: 'email', part: 'Reading and Writing · Part 5', title: 'A message to my cousin',
        directions: 'Read the whole email. Write one word in each gap.',
        passage: 'Hi Sam,\nWould you like (1) ___ come to the kite show with me? It starts (2) ___ ten o’clock. I can bring two kites because my uncle gave me a new one. Which (3) ___ the two colours would you like, red or green?\nAlex',
        items: [
          { prompt: 'Gap 1', answers: ['to'], reason: 'The pattern is “would you like to come”.' },
          { prompt: 'Gap 2', answers: ['at'], reason: 'Use “at” before a clock time.' },
          { prompt: 'Gap 3', answers: ['of'], reason: 'Use “which of the two colours” when choosing from a pair.' }
        ]
      }
    ],
    b1: [
      {
        id: 'missing-sentences', part: 'Reading · Part 4', title: 'The missing sound',
        directions: 'Three sentences have been removed. Choose one sentence for each gap. Two sentences are extra.',
        passage: 'For our audio guide, I recorded everything I heard on the way to school. Back in class, I played my recording to Leo. He suddenly asked why we could hear a bell so clearly. (1) ___ We decided to find out together on the way home.\n\nAt the crossing we stood still until it rang again. This time we followed the sound into a small yard. (2) ___ Whenever he finished a repair, he pushed a bicycle outside and tested its bell.\n\nLeo asked if we could put the sound on our guide. The owner agreed, but asked us to record from inside his shop. (3) ___ In the new recording even the quietest bell was easy to hear.',
        choices: ['A man was fixing bikes there, next to an open door.', 'The traffic outside would be too loud, he explained.', 'I realised I had never noticed it on my walk.', 'In the end I chose to walk to school on my own.', 'We decided a map of the classroom would work better.'],
        items: [
          { prompt: 'Gap 1', key: 2, reason: '“It” refers to the bell Leo has just noticed. Their next step is to find its source.' },
          { prompt: 'Gap 2', key: 0, reason: 'The man fixing bikes introduces the “he” who tests the bells in the next sentence.' },
          { prompt: 'Gap 3', key: 1, reason: 'The noisy traffic explains why the owner asks them to record inside.' }
        ]
      },
      {
        id: 'open-cloze', part: 'Reading · Part 6', title: 'The cupboard library',
        directions: 'Read the whole text. Write one word in each gap.',
        passage: 'Our school library began with an empty cupboard. We wanted to turn it (1) ___ a place to exchange books. At first, nobody was sure how many pupils would take part. By the end of the first month, (2) ___ were thirty names on our list. My favourite moment came when a visitor told us she had never seen a smaller library (3) ___ ours.',
        items: [
          { prompt: 'Gap 1', answers: ['into'], reason: 'We “turn something into” something different.' },
          { prompt: 'Gap 2', answers: ['there'], reason: '“There were” introduces the number of names on the list.' },
          { prompt: 'Gap 3', answers: ['than'], reason: '“Smaller than ours” compares the two libraries.' }
        ]
      }
    ],
    b2: [
      {
        id: 'word-formation', part: 'Reading and Use of English · Part 3', title: 'What makes a fair test?',
        directions: 'Use the word in capitals to form one word that fits the numbered gap.',
        passage: 'Our science club tested a new method for counting birds. To our (1) ___, the first two counts were identical, even though they were made by different teams. Was this result a sign of the method’s (2) ___, or just luck? We soon found that one unclear instruction made it (3) ___ to compare counts on windy days: nobody could agree whether to include birds flying overhead. We therefore wrote a more (4) ___ description of the area each team should observe.',
        items: [
          { prompt: 'Gap 1 · AMAZE', answers: ['amazement'], reason: 'After “to our”, we need the noun for our reaction, “amazement”.' },
          { prompt: 'Gap 2 · RELY', answers: ['reliability'], reason: 'After “the method’s”, the noun “reliability” means how consistently it works.' },
          { prompt: 'Gap 3 · POSSIBLE', answers: ['impossible'], reason: 'Disagreement prevented comparison, so the sentence needs the negative adjective.' },
          { prompt: 'Gap 4 · DETAIL', answers: ['detailed'], reason: '“Detailed” is the adjective describing the new instructions.' }
        ]
      },
      {
        id: 'key-word', part: 'Reading and Use of English · Part 4', title: 'Keep the meaning',
        directions: 'Complete the second sentence with two to five words. Include the key word unchanged. Only enter the missing words.',
        items: [
          { prompt: 'The last time Maya visited the old theatre was four years ago.\nNOT\nMaya ___ the old theatre for four years.',
            answers: ['has not visited', 'has not been to'], reason: 'The present perfect with “for four years” describes the time since her last visit.' },
          { prompt: 'I regret leaving the programme on the bus.\nWISH\nI ___ the programme on the bus.',
            answers: ['wish I had not left', 'wish I had never left'], reason: 'Use “wish” with a past perfect form for regret about a past event.' },
          { prompt: 'Our whole group crossed the bridge, although it was very narrow.\nSPITE\nOur whole group crossed the bridge in ___ very narrow.',
            answers: ['spite of it being', 'spite of its being', 'spite of the bridge being'], reason: '“In spite of” introduces the difficulty. The bridge was narrow, and the group crossed it.' }
        ]
      }
    ]
  };

  function normalise(answer) {
    return String(answer ?? '').trim().toLowerCase().replace(/[’‘]/g, "'")
      .replace(/\bhasn't\b/g, 'has not')
      .replace(/\bhadn't\b/g, 'had not').replace(/\bi'd\b/g, 'i had')
      .replace(/\s+/g, ' ');
  }

  function accepted(item, answer) {
    if (item.answers) return item.answers.some(candidate => normalise(candidate) === normalise(answer));
    return Number.isInteger(answer) && answer === item.key;
  }

  function node(doc, tag, className, content) {
    const element = doc.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function mount(host, level, options = {}) {
    const parts = sets[level];
    if (!host || !parts) return;
    const doc = host.ownerDocument;
    host.replaceChildren();
    host.classList.add('exam-questions');
    const region = node(doc, 'div', 'exam-parts');
    host.append(region);
    for (const part of parts) {
      const details = node(doc, 'details', 'exam-part');
      const summary = node(doc, 'summary');
      summary.append(node(doc, 'span', 'exam-part-label', part.part), node(doc, 'strong', '', part.title));
      details.append(summary, node(doc, 'p', 'exam-part-directions', part.directions));
      if (options.readPrompt) {
        const read = node(doc, 'button', 'exam-read-directions', '▶ Read instructions');
        read.type = 'button';
        read.dataset.examRead = part.id;
        read.setAttribute('aria-pressed', 'false');
        read.addEventListener('click', () => options.readPrompt(part.id, read));
        details.append(read);
      }
      if (part.passage) details.append(node(doc, 'p', 'exam-passage', part.passage));
      if (part.choices) {
        const bank = node(doc, 'ol', 'exam-sentence-bank');
        bank.type = 'A';
        for (const option of part.choices) bank.append(node(doc, 'li', '', option));
        details.append(bank);
      }
      const result = node(doc, 'p', 'exam-set-result');
      result.setAttribute('role', 'status');
      const first = new Map();
      const owner = doc.defaultView.ForestLearners;
      let learnerId;
      try { learnerId = owner?.current()?.id || ''; } catch { learnerId = ''; }
      const keyFor = n => 'course.english-exam-parts.v1.' + level + '.' + part.id + '.' + n;
      function load(n) {
        try {
          return learnerId ? owner.get(keyFor(n)) : JSON.parse(doc.defaultView.localStorage.getItem(keyFor(n)) || 'null');
        } catch { return null; }
      }
      function persist(n, value) {
        try {
          if (learnerId && owner.current()?.id === learnerId) owner.set(keyFor(n), value);
          else if (!learnerId) doc.defaultView.localStorage.setItem(keyFor(n), JSON.stringify(value));
          else throw new Error('learner changed');
          return true;
        } catch { return false; }
      }
      function showScore() {
        if (!first.size) return;
        const matches = Array.from(first.values()).filter(Boolean).length;
        result.textContent = 'Correct on the first try: ' + matches + '. Checked ' + first.size + ' of ' + part.items.length + '.';
      }
      for (const [n, item] of part.items.entries()) {
        const group = node(doc, 'fieldset', 'exam-item');
        const question = node(doc, 'legend', '', item.prompt);
        group.append(question);
        const options = item.choices || part.choices;
        if (item.choices) {
          const bank = node(doc, 'ol', 'exam-item-options');
          bank.type = 'A';
          for (const option of item.choices) bank.append(node(doc, 'li', '', option));
          group.append(bank);
        }
        const controls = node(doc, 'div', 'exam-entry');
        const input = node(doc, options ? 'select' : 'input');
        if (options) {
          const placeholder = node(doc, 'option', '', 'Choose an answer');
          placeholder.value = '';
          input.append(placeholder);
          options.forEach((_option, index) => {
            const text = String.fromCharCode(65 + index);
            const choice = node(doc, 'option', '', text);
            choice.value = String(index);
            input.append(choice);
          });
        } else {
          input.type = 'text';
          input.maxLength = 120;
          input.autocomplete = 'off';
          input.spellcheck = false;
          input.autocapitalize = 'none';
        }
        input.setAttribute('aria-label', item.prompt);
        const check = node(doc, 'button', 'exam-check', 'Check answer');
        check.type = 'button';
        const feedback = node(doc, 'p', 'exam-item-feedback');
        feedback.setAttribute('role', 'status');
        const saved = load(n);
        if (typeof saved?.first === 'boolean') {
          first.set(n, saved.first);
          input.value = String(saved.answer ?? '');
          showFeedback(options ? Number(input.value) : input.value);
        }
        function showFeedback(value) {
          const right = accepted(item, value);
          feedback.dataset.result = right ? 'right' : 'review';
          const reference = item.answers ? item.answers[0] : options[item.key];
          feedback.textContent = (right ? 'Correct.' : 'Try again. A correct answer is ' + reference + '.') + ' ' + item.reason;
          feedback.lang = 'en';
        }
        function submit() {
          if (!input.value.trim()) { feedback.textContent = 'Enter your answer first.'; input.focus(); return; }
          const value = options ? Number(input.value) : input.value;
          const earlier = load(n);
          if (!first.has(n)) first.set(n, typeof earlier?.first === 'boolean' ? earlier.first : accepted(item, value));
          const saved = persist(n, { first: first.get(n), answer: value });
          showFeedback(value);
          showScore();
          if (!saved) result.textContent += ' This answer could not be saved.';
        }
        check.addEventListener('click', submit);
        input.addEventListener('input', () => { feedback.textContent = ''; });
        input.addEventListener('keydown', event => {
          if (!options && event.key === 'Enter' && !event.isComposing) { event.preventDefault(); submit(); }
        });
        controls.append(input, check);
        group.append(controls, feedback);
        details.append(group);
      }
      showScore();
      details.append(result);
      region.append(details);
    }
  }

  return Object.freeze({ sets, accepted, mount });
});
