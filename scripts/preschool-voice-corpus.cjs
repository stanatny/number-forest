// Load exactly the production data used by the self-contained browser lessons.
for (const subject of ['chinese', 'english', 'math']) {
  require('../src/preschool-' + subject + '.js');
}
process.stdout.write(JSON.stringify(globalThis.PreschoolCourses));
