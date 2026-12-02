/* Build each subject's offline recording and illustration inventory. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const media = 'assets/languages/';
const config = {
  chinese:{
    pictures:['oasis','oasis-scene','shasha','momo','seed','pour','sprout','flower','word-rising','word-moon','word-mountain','word-river','sun','moon','mountain','water','valley','badge-oasis'],
    covers:['hanzi-sun-moon','hanzi-living-words','hanzi-seed-story'],
    companions:['shasha','momo'],
    recordings:/^(?:ri|yue|shan|shui|listen-char|hint-(?:cn|word|story)|(?:pick|meaning|word|say|guess|story)-.+)$/
  },
  english:{
    pictures:['bay','bay-scene','paopao','fanfan','apple','boat','cat','dog','harbor-sign','harbor-pair','badge-bay'],
    covers:['alphabet-signs','alphabet-a-d','harbor-first-words'],
    companions:['fanfan','paopao']
  }
};
const clips=fs.readdirSync(path.join(root,media,'voice')).filter(f => f.endsWith('.mp3')).sort();
const manifest=Object.fromEntries(Object.entries(config).map(([subject,c]) => [subject,[
  ...c.pictures.map(p => media+p+'.webp'),
  ...c.covers.map(id => media+'covers/'+id+'.webp'),
  ...c.companions.map(id => 'assets/companions-gallery/'+id+'.webp'),
  ...c.companions.flatMap(id => ['wave','thinking','happy'].map(pose => media+'companions/'+id+'-'+pose+'.webp')),
  ...clips.filter(f => c.companions.some(id => f.startsWith(id+'-')) || c.recordings?.test(f.slice(0,-4))).map(f => media+'voice/'+f)
]]));
for (const clip of clips) {
  if (!Object.values(manifest).some(urls => urls.includes(media+'voice/'+clip))) throw Error('Unassigned recording: '+clip);
}
for (const urls of Object.values(manifest)) for (const url of urls) {
  if (!fs.existsSync(path.join(root,url))) throw Error('Missing offline resource: '+url);
}
const output=JSON.stringify(manifest,null,2)+'\n';
const file=path.join(root,media,'offline.json');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(file,'utf8') !== output) throw Error('Regenerate assets/languages/offline.json');
} else fs.writeFileSync(file,output);
