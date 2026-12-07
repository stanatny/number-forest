/* Primary classroom rounds. Keep first submissions separate from later corrections. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./lesson-stars.js'));
  else root.EnglishLessonScore = factory(root.LessonStars);
})(globalThis, function (rating) {
  'use strict';

  const roundNumber = record => record?.roundNumber || 1;
  function latest(record) {
    const round = record?.rounds?.at(-1);
    return round?.number === roundNumber(record) ? round : null;
  }

  function submitChoice(step, work) {
    if (work.done || !Number.isInteger(work.choice) || work.choice < 0 || work.choice >= step.options.length) return;
    work.choiceAttempts ||= Number.isInteger(work.firstChoice) ? [work.firstChoice] : [];
    work.choiceAttempts.push(work.choice);
    if (!Number.isInteger(work.firstChoice)) {
      work.firstChoice = work.choice;
      work.firstCorrect = work.choice === step.answer;
    }
    work.done = work.choice === step.answer;
  }

  function classroomEdition(record) {
    if (record?.classroomEdition) return record.classroomEdition;
    // Existing children finish the same questions and hear the same recordings they started.
    return record?.completed || record?.rounds?.length || record?.steps?.some(Boolean) ? 1 : 2;
  }
  function assessWriting(work, correct, source) {
    if (work.firstVerdict) return;
    const medium = work.familyReview?.medium || 'text';
    work.firstVerdict = {correct, source, medium, draft:medium==='text' ? work.draft : ''};
    work.firstCorrect = correct;
  }

  function summary(lesson, record) {
    const answers = [];
    for (const index of lesson.classOrder) {
      const step = lesson.steps[index], work = record.steps[index] || {};
      const observation = lesson.familyChecks && index > 0;
      if (!step.options && !step.response && !observation) continue;
      const chosen = Number.isInteger(work.firstChoice) && step.options?.[work.firstChoice] !== undefined;
      const firstCorrect = step.options
        ? chosen ? work.firstChoice === step.answer : null
        : observation ? work.observedFirst ?? null : work.firstVerdict?.correct ?? null;
      const corrected = firstCorrect === false && work.done === true && !observation;
      const title = record.classroomEdition === 2 && step.options ? step.readQuestion || step.instruction : step.title;
      const answer = {index, number:answers.length+1, title, firstCorrect, corrected};
      if (observation && typeof firstCorrect === 'boolean') {
        answer.firstAnswer = firstCorrect ? 'Independently' : 'With help or still practising';
        answer.source = 'family';
      } else if (chosen) {
        answer.firstAnswer = step.options[work.firstChoice];
        answer.correctAnswer = step.options[step.answer];
        answer.choices = (work.choiceAttempts || [work.firstChoice]).slice();
      } else if (work.firstVerdict) {
        answer.firstAnswer = work.firstVerdict.draft || 'Work shown to a parent';
        answer.source = work.firstVerdict.source;
      }
      answers.push(answer);
    }
    const known = answers.filter(answer => typeof answer.firstCorrect === 'boolean').length;
    const correct = answers.filter(answer => answer.firstCorrect).length;
    const stars = known === answers.length && known > 0 ? rating.evaluate(correct, known) : null;
    return {number:roundNumber(record), total:answers.length, known, correct, stars, passed:stars > 0,
      answers, missed:answers.filter(answer => answer.firstCorrect === false)};
  }

  function updateAnsweredItem(result, index, work) {
    if (!result || !work) return;
    const match = result.answers.find(answer=>answer.index===index);
    if (!match) return;
    if (Array.isArray(work.choiceAttempts)) match.choices = work.choiceAttempts.slice();
    if (match.firstCorrect === false && work.done && !Object.hasOwn(work,'observedFirst')) match.corrected = true;
    // JSON storage gives the missed item its own object after reload.
    const at = result.missed.findIndex(answer=>answer.index===index);
    if (at >= 0) result.missed[at] = match;
  }

  function finish(lesson, record) {
    const existing = latest(record);
    if (existing) return existing;
    const result = summary(lesson, record);
    result.finishedAt = Date.now();
    const oldAward = record.completed || record.previouslyCompleted || record.completionCount > 0;
    if (oldAward) record.previouslyCompleted = true;
    if (result.passed) record.completionCount = (record.completionCount || (oldAward ? 1 : 0)) + 1;
    record.completed = result.passed;
    (record.rounds ||= []).push(result);
    return result;
  }

  function nextRound(lesson, record) {
    if (!latest(record)) {
      if (!record.completed) return null;
      const old = {...summary(lesson,record), legacy:true, finishedAt:record.updatedAt || null};
      (record.rounds ||= []).push(old);
    }
    const steps = record.steps.slice();
    for (const i of lesson.classOrder) {
      const old = steps[i];
      if (!old) continue;
      if (lesson.steps[i].response) {
        const {previousAttempts = [], ...attempt} = old;
        steps[i] = {revision:lesson.steps[i].revision || 1, previousAttempts:[...previousAttempts,attempt]};
      } else steps[i] = null;
    }
    return {...record, classroomEdition:2, steps, last:lesson.classOrder[0], roundNumber:roundNumber(record)+1, completed:false,
      previouslyCompleted:Boolean(record.completed || record.previouslyCompleted || record.completionCount)};
  }

  return {classroomEdition, roundNumber, latest, submitChoice, assessWriting, summary, updateAnsweredItem, finish, nextRound};
});
