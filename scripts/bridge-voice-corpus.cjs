// Resolve only lines actually spoken by the player. Never include silent reading material.
require('../assets/preschool/voice-map.js');
for(const lang of ['english','chinese','math']) require('../src/bridge-'+lang+'.js');
require('../src/bridge-math-challenge.js');
require('../src/bridge-words.js');
require('../src/bridge-calculation.js');
require('../src/bridge-hanzi.js');
require('../src/bridge-bay-bank.js');
require('../src/bridge-literacy.js');
require('../src/preschool.js');
const store={};
for(const c of Preschool.list()){
  for(const speaker of c.subject==='english'?['paopao','fanfan']:['teacher']){
    const table=store[speaker]||={};
    for(const line of Preschool.voiceLines(c))table[line]=PreschoolAudio[speaker][line] || null;
  }
}
process.stdout.write(JSON.stringify(store));
