/* Export public authored instructions only; no runtime replies or account data. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const courses = require(path.join(root, 'src/ai-lessons.js')).list();
const retainedPath=path.join(root,'assets/ai/sources/retained-voice-plan.json');
const retained=new Map((fs.existsSync(retainedPath)?JSON.parse(fs.readFileSync(retainedPath,'utf8')):[]).map(row=>[row.key,row]));
const plan = [
  {key:'welcome', textByCharacter:{xiaobei:'你好，我是小北。我们一起先试一试，再找找证据。',xueya:'你好，我是雪芽。我们一起先试一试，再找找证据。'}},
  {key:'operate', text:'先看一看，再选图卡。想好了，就点确定。'},
  {key:'retry', text:'没关系。再找一条线索，试试别的办法。'},
  {key:'finish', text:'今天的探索完成了。说说你的发现吧。'}
];
for (const c of courses) plan.push({key:c.id,text:c.voiceIntro,sourceText:c.voiceIntro,kind:'course-intro'});
function instructionRow(key,text,kind,voiceKey){
  if(voiceKey && voiceKey!==key){
    const old=retained.get(key);
    if(!old)throw new Error('Preserve the historical voice source before adding a new cue for '+key);
    plan.push({...old});
    plan.push({key:voiceKey,text:text.replaceAll('AI','人工智能'),sourceText:text,kind});
  }else plan.push({key,text:text.replaceAll('AI','人工智能'),sourceText:text,kind});
}
for (const c of courses) c.teaching.forEach((t,i)=>instructionRow(`${c.id}:teach:${i}`,t.text,'teaching',t.voiceKey));
for (const c of courses) c.stages.forEach(s=>{
  instructionRow(`${c.id}:${s.id}`,s.evidence?.spokenInstruction || s.evidence?.instruction || s.spokenInstruction || s.instruction,'stage-instruction',s.evidence?.voiceKey || s.voiceKey);
  // A new brief cue has its own stable key. Historical stage snapshots keep
  // their original instruction recording rather than acquiring new wording.
  if(s.brief?.voiceKey && s.brief.instruction)plan.push({key:s.brief.voiceKey,text:s.brief.instruction.replaceAll('AI','人工智能'),sourceText:s.brief.instruction,kind:'brief-instruction'});
});
Object.assign(plan.find(row=>row.key==='ai-01:ai-01-stage-1'),{
  spokenByCharacter:{xiaobei:'请你用手指，点一下戴在手上的物品。'},
  spokenVariantReason:'Parent-agent authorised equivalent polite spoken instruction to disambiguate the initial word; on-screen instruction unchanged.'
});
Object.assign(plan.find(row=>row.key==='ai-01'),{
  spokenByCharacter:{xueya:'这一课，我们来认识人工智能小帮手。把看见的物品告诉工具，再一起核对。'},
  spokenVariantReason:'Parent-agent authorised natural whole-sentence introduction to disambiguate 小帮手; meaning unchanged, no split syllables or seed retries.'
});
const labels=new Set();
for(const c of courses) for(const s of c.stages) for(const field of ['items','choices','groups'])
  for(const value of s[field]||[]) if(typeof value.label==='string' && value.label) labels.add(value.label);
for(const label of [...labels].sort()) plan.push({key:'label:'+label,text:label,sourceText:label,kind:'material-label'});
const naturalLabelReadings={
  '伙伴甲':'这是伙伴甲。','伙伴乙':'这是伙伴乙。','伙伴丙':'这是伙伴丙。',
  '小鱼一':'第一条小鱼。','小鱼二':'第二条小鱼。','小鱼三':'第三条小鱼。',
  '杯子一':'第一只杯子。','杯子二':'第二只杯子。','杯子三':'第三只杯子。','杯子四':'第四只杯子。'
};
for(const row of plan) if(row.kind==='material-label' && naturalLabelReadings[row.text]) Object.assign(row,{
  spokenByCharacter:{xiaobei:naturalLabelReadings[row.text],xueya:naturalLabelReadings[row.text]},
  spokenVariantReason:'Authorised one-pass natural spoken reading for ambiguous short names/numbered cards. Original label/key preserved; fixed seed, no repeated score chasing.'
});
// Keep narration for original saved snapshots even if their choices are no
// longer present in a newly authored activity. The explicit source rows, rather
// than the new course text, define those historical keys.
const currentKeys=new Set(plan.map(row=>row.key));
for(const row of retained.values())if(!currentKeys.has(row.key)){plan.push({...row});currentKeys.add(row.key);}
// The short girl-voice fragment ended while the PCM was still at speech level.
// Keep its label and meaning, but use a complete spoken sentence with a natural
// ending rather than fading an already truncated final syllable.
Object.assign(plan.find(row=>row.key==='label:我自己的办法'),{
  spokenByCharacter:{xueya:'这是我自己的办法。'},
  spokenVariantReason:'2026-12-04 onset/ending audit: original VoiceDesign PCM ended at speech level. Re-record the whole sentence with a natural ending; source label and meaning preserved.'
});
if (!plan.every(row=>row.key&&(row.text||row.textByCharacter)) || new Set(plan.map(row=>row.key)).size!==plan.length) throw new Error('Invalid public narration plan');
const out=path.join(root,'.local/ai-assets/voice-course-plan.json');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,JSON.stringify(plan,null,2)+'\n');
console.log(JSON.stringify({courses:courses.length,keysPerCompanion:plan.length,output:'.local/ai-assets/voice-course-plan.json'}));
