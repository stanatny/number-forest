// Load exactly the production data used by the self-contained browser lessons.
for (const subject of ['chinese', 'english', 'math']) {
  require('../src/preschool-' + subject + '.js');
}
require('../src/preschool-forest-chart.js');
require('../src/preschool-forest-activities.js');
require('../src/preschool.js');
for (const course of globalThis.PreschoolCourses) {
  for (const q of [...course.questions, ...Object.values(course.workshopQuestions || {})]) q.operationCues = globalThis.Preschool.operationCues(q);
}
process.stdout.write(JSON.stringify(globalThis.PreschoolCourses));
