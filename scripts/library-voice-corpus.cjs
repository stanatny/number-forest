// The same authored lines, role assignments and punctuation consumed by the reader.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function corpus(subject) {
  const titles = [];
  for (const file of ['english', 'poetry']) {
    if (subject && file !== subject) continue;
    const context = { ReadingLibraryTitles: titles };
    const filename = path.join(root, 'src', 'reading-library-' + file + '.js');
    require('node:vm').runInNewContext(fs.readFileSync(filename, 'utf8'), context, {filename});
  }
  const lines = [];
  for (const book of titles) {
    if (book.subject === 'english') {
      for (const page of book.pages) lines.push([page.speaker, page.text]);
    } else {
      lines.push(['teacher', book.title], ['teacher', book.dynasty + '，' + book.author + '。']);
      for (const line of book.lines) lines.push(['teacher', line]);
      lines.push([book.guide.speaker, book.guide.text], [book.guide.speaker, book.discovery]);
    }
  }
  return lines;
}
if (require.main === module) console.log(JSON.stringify(corpus(process.argv[2])));
module.exports = corpus;
