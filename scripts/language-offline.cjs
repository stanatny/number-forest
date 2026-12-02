/* Build each subject's offline recording and illustration inventory. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const media = 'assets/languages/';
const config = {
  chinese:{
    pictures:['oasis','shasha','momo','seed','pour','sprout','flower','word-rising','word-moon','word-mountain','word-river'],
    diagrams:['sun','moon','mountain','water','daybreak','nightfall','valley'],
    recordings:/^(?:ri|yue|shan|shui|shasha|momo|listen-char|hint-(?:cn|word|story)|(?:pick|meaning|word|say|guess|story)-.+)$/
  },
  english:{
    pictures:['bay','paopao','fanfan','apple','boat','cat','dog','harbor-sign','harbor-pair'],
    diagrams:[],
    recordings:/^(?:[abcd]|paopao|fanfan|twin|same-upper|hint-(?:en|cargo)|(?:listen|match)-(?:upper|lower)|(?:find|cargo)-.+)$/
  }
};
const clips=fs.readdirSync(path.join(root,media,'voice')).filter(f => f.endsWith('.mp3')).sort();
const manifest=Object.fromEntries(Object.entries(config).map(([subject,c]) => [subject,[
  ...c.pictures.map(p => media+p+'.webp'), ...c.diagrams.map(d => media+d+'.svg'),
  ...clips.filter(f => c.recordings.test(f.slice(0,-4))).map(f => media+'voice/'+f)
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
