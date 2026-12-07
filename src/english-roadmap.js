/* Keep activity indices stable for saved answers, writing reviews and audio files. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./primary-english-lessons.js'), require('./english-roadmap-junior.js'),
      require('./english-roadmap-middle.js'), require('./english-roadmap-senior.js'),
      require('./english-exercises-junior.js'), require('./english-exercises-middle.js'), require('./english-exercises-senior.js'));
  } else {
    root.LESSONS = factory(root.LESSONS, root.EnglishRoadmapJunior, root.EnglishRoadmapMiddle, root.EnglishRoadmapSenior,
      root.EnglishExercisesJunior, root.EnglishExercisesMiddle, root.EnglishExercisesSenior);
  }
})(globalThis, function (practice, junior, middle, senior, juniorExercises, middleExercises, seniorExercises) {
  'use strict';
  const extra = practice.map(lesson => ({...lesson, extra: true,
    title:lesson.grade ? lesson.title : lesson.title+' · With a Partner', stage: lesson.grade ? undefined : '大班',
    term: lesson.id === 'primary-2-a2-key' ? 1 : 2}));
  const lessons = [...junior, ...middle, ...senior, ...extra];
  const exercises = {...juniorExercises, ...middleExercises, ...seniorExercises};
  const recordings = new Map();
  for (const lesson of lessons) {
    lesson.steps.forEach((step,i) => {
      if (!recordings.has(step.instruction)) recordings.set(step.instruction, lesson.id+'-'+i);
    });
  }

  // Keep the first edition's spoken prompts at their original URLs for saved rounds.
  const spokenText = step => step.readQuestion || step.instruction;
  for (const lesson of lessons.filter(lesson => lesson.grade)) {
    exercises[lesson.id].forEach((step, i) => {
      const text = spokenText(step.previousStep || step);
      if (!recordings.has(text)) recordings.set(text, lesson.id+'-'+(lesson.steps.length+i));
    });
  }
  function withVoice(step, newStem) {
    const text = spokenText(step);
    if (!recordings.has(text)) recordings.set(text, newStem);
    return {...step, questionStem:recordings.get(text)};
  }

  return lessons.map(lesson => {
    if (!lesson.grade) return {...lesson, familyChecks:true, classOrder:lesson.steps.map((_,i)=>i)};
    const start = lesson.steps.length, bank = exercises[lesson.id];
    const added = bank.map(({previousStep, ...step},i) => withVoice(step, lesson.id+'-'+(start+i)+'-v2'));
    const steps = [...lesson.steps, ...added];
    const original = lesson.steps.flatMap((step,i) => step.writingPractice ? [] : [i]);
    const firstProduction = original.findIndex(i => steps[i].response || ['speaking', 'reflection'].includes(steps[i].kind));
    const split = firstProduction < 0 ? original.length : firstProduction;
    const classOrder = [...original.slice(0,split), ...added.map((_,i)=>start+i), ...original.slice(split)];
    const current = {...lesson, steps, classOrder, exerciseStart:start};
    if (bank.some(step => step.previousStep)) {
      const previous = bank.map((step,i) => step.previousStep ? withVoice(step.previousStep) : added[i]);
      Object.defineProperty(current,'previousEdition',{value:{...current, steps:[...lesson.steps,...previous]}});
    }
    return current;
  });
});
