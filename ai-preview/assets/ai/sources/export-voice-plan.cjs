/* Export public authored instructions only; no runtime replies or account data. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const lessons = require(path.join(root, 'src/ai-lessons.js'));
const courses = typeof lessons.all==='function' ? lessons.all() : lessons.list();
const retainedPath=path.join(root,'assets/ai/sources/retained-voice-plan.json');
const retained=new Map((fs.existsSync(retainedPath)?JSON.parse(fs.readFileSync(retainedPath,'utf8')):[]).map(row=>[row.key,row]));
const plan = [
  {key:'welcome', textByCharacter:{xiaobei:'你好，我是小北。我们一起先试一试，再找找证据。',xueya:'你好，我是雪芽。我们一起先试一试，再找找证据。'}},
  {key:'operate', text:'先看一看，再选图卡。想好了，就点确定。'},
  {key:'retry', text:'没关系。再找一条线索，试试别的办法。'},
  {key:'finish', text:'今天的探索完成了。说说你的发现吧。'},
  {key:'sketch-help',text:'可以用手指或鼠标画简单的线条。画完后说说这是什么，再请工具看一看。工具看不清时，可以再补一句。',sourceText:'可以用手指或鼠标画简单的线条。画完后说说这是什么，再请工具看一看。工具看不清时，可以再补一句。',kind:'sketch-help'}
];
for (const c of courses) {
  if(c.voiceIntroKey)instructionRow(c.id,c.voiceIntro,'course-intro',c.voiceIntroKey);
  else plan.push({key:c.id,text:c.voiceIntro,sourceText:c.voiceIntro,kind:'course-intro'});
}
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
  instructionRow(`${c.id}:${s.id}`,s.evidence?.spokenInstruction || s.evidence?.instruction || s.voiceInstruction || s.spokenInstruction || s.instruction,'stage-instruction',s.evidence?.voiceKey || s.voiceKey);
  // A new brief cue has its own stable key. Historical stage snapshots keep
  // their original instruction recording rather than acquiring new wording.
  if(s.brief?.voiceKey && s.brief.instruction)plan.push({key:s.brief.voiceKey,text:s.brief.instruction.replaceAll('AI','人工智能'),sourceText:s.brief.instruction,kind:'brief-instruction'});
});
const originalPointCue=plan.find(row=>row.key==='ai-01:ai-01-stage-1');
if(originalPointCue)Object.assign(originalPointCue,{
  spokenByCharacter:{xiaobei:'请你用手指，点一下戴在手上的物品。'},
  spokenVariantReason:'Parent-agent authorised equivalent polite spoken instruction to disambiguate the initial word; on-screen instruction unchanged.'
});
const originalIntroCue=plan.find(row=>row.key==='ai-01');
if(originalIntroCue)Object.assign(originalIntroCue,{
  spokenByCharacter:{xueya:'这一课，我们来认识人工智能小帮手。把看见的物品告诉工具，再一起核对。'},
  spokenVariantReason:'Parent-agent authorised natural whole-sentence introduction to disambiguate 小帮手; meaning unchanged, no split syllables or seed retries.'
});
const labels=new Set();
for(const c of courses) for(const s of c.stages) for(const field of ['items','choices','groups','responseOptions'])
  for(const value of s[field]||[]) if(typeof value.label==='string' && value.label) labels.add(value.label);
for(const c of courses)for(const stage of c.stages)for(const choice of stage.trial?.options||[])labels.add(choice.label);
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
const originalMethodLabel=plan.find(row=>row.key==='label:我自己的办法');
if(originalMethodLabel)Object.assign(originalMethodLabel,{
  spokenByCharacter:{xueya:'这是我自己的办法。'},
  spokenVariantReason:'2026-12-04 onset/ending audit: original VoiceDesign PCM ended at speech level. Re-record the whole sentence with a natural ending; source label and meaning preserved.'
});
// Only new-curriculum cues may receive a documented, source-bound equivalent
// spoken variant. Existing lesson snapshots keep their accepted recordings.
for(const overrideName of ['curriculum-voice-overrides.json','expression-voice-overrides.json']){
const overrideFile=path.join(root,'assets/ai/sources',overrideName);
if(fs.existsSync(overrideFile)){
  const document=JSON.parse(fs.readFileSync(overrideFile,'utf8'));
  if(document.schemaVersion!==1 || !Array.isArray(document.overrides))throw new Error('Invalid curriculum voice overrides');
  const historicalKeys=new Set(['welcome','operate','retry','finish',...retained.keys()]);
  for(const c of typeof lessons.legacy==='function'?lessons.legacy():courses.filter(c=>/^ai-0[1-9]$|^ai-1[0-2]$/.test(c.id))){
    historicalKeys.add(c.id);
    c.teaching.forEach((t,i)=>{historicalKeys.add(`${c.id}:teach:${i}`);if(t.voiceKey)historicalKeys.add(t.voiceKey);});
    for(const s of c.stages){
      historicalKeys.add(`${c.id}:${s.id}`);
      if(s.evidence?.voiceKey || s.voiceKey)historicalKeys.add(s.evidence?.voiceKey || s.voiceKey);
      if(s.brief?.voiceKey)historicalKeys.add(s.brief.voiceKey);
      for(const field of ['items','choices','groups','responseOptions'])for(const item of s[field]||[])historicalKeys.add('label:'+item.label);
    }
  }
  const seen=new Set();
  for(const override of document.overrides){
    const row=plan.find(row=>row.key===override.key);
    if(retained.has(override.key)&&row?.sourceText===override.expectedSourceText&&row.spokenVariantReason===override.reason&&
        Object.entries(override.spokenByCharacter).every(([cid,words])=>row.spokenByCharacter?.[cid]===words))continue;
    if(!row || historicalKeys.has(override.key) || seen.has(override.key) || row.sourceText!==override.expectedSourceText || !override.reason)throw new Error('Unsafe or stale curriculum voice override: '+override.key);
    if(!override.spokenByCharacter || Object.entries(override.spokenByCharacter).some(([cid,text])=>!['xiaobei','xueya'].includes(cid) || typeof text!=='string' || !text.trim()))throw new Error('Invalid curriculum voice cast/text override: '+override.key);
    seen.add(override.key);
    row.spokenByCharacter={...row.spokenByCharacter,...override.spokenByCharacter};
    row.spokenVariantReason=override.reason;
  }
}
}
if (!plan.every(row=>row.key&&(row.text||row.textByCharacter)) || new Set(plan.map(row=>row.key)).size!==plan.length) throw new Error('Invalid public narration plan');
const out=path.join(root,'.local/ai-assets/voice-course-plan.json');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,JSON.stringify(plan,null,2)+'\n');
console.log(JSON.stringify({courses:courses.length,keysPerCompanion:plan.length,output:'.local/ai-assets/voice-course-plan.json'}));
