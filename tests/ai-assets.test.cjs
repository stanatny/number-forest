const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const lessons=require('../src/ai-lessons.js');
const root=path.resolve(__dirname,'..');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));

test('each companion has complete exact teaching, instruction and non-numbered material narration',()=>{
  const index=read('assets/ai/voice-index.json'),quality=read('assets/ai/voice-quality.json');
  const keys=new Set(['welcome','operate','retry','finish','sketch-help']);
  for(const course of typeof lessons.all==='function'?lessons.all():lessons.list()){
    keys.add(course.id);if(course.voiceIntroKey)keys.add(course.voiceIntroKey);
    course.teaching.forEach((t,i)=>{keys.add(course.id+':teach:'+i);if(t.voiceKey)keys.add(t.voiceKey);});
    for(const stage of course.stages){
      keys.add(course.id+':'+stage.id);
      if(stage.evidence?.voiceKey || stage.voiceKey)keys.add(stage.evidence?.voiceKey || stage.voiceKey);
      if(stage.brief?.voiceKey)keys.add(stage.brief.voiceKey);
      for(const item of [...stage.items||[],...stage.choices||[],...stage.groups||[],...stage.responseOptions||[],...stage.trial?.options||[]])keys.add('label:'+item.label);
    }
  }
  for(const row of read('assets/ai/sources/retained-voice-plan.json'))keys.add(row.key);
  const checked=new Set();
  for(const companion of lessons.companions){
    assert.deepEqual(Object.keys(index[companion.id]).sort(),[...keys].sort(),companion.id);
    for(const key of keys){
      const file=index[companion.id][key],report=quality.files[file];
      assert.ok(['voice','retakes','recordings'].some(bank=>file.startsWith('assets/ai/'+bank+'/'+companion.id+'-')),key+' cannot fall back to another child');
      assert.ok(report && report.characterId===companion.id && report.keys.includes(key),key);
      assert.ok(Number.isFinite(report.seconds) && report.seconds>0 && Number.isFinite(report.peak),file);
      if(!checked.has(file)){
        const bytes=fs.readFileSync(path.join(root,file));
        assert.equal(createHash('sha256').update(bytes).digest('hex'),report.sha256,file);
        checked.add(file);
      }
    }
    assert.ok(index[companion.id]['label:小鱼']);
    assert.ok(index[companion.id]['label:杯子']);
    assert.ok(!Object.hasOwn(index[companion.id],'label:小鱼三'));
  }
  assert.equal(quality.coverageComplete,true);
  assert.equal(quality.allAvailableFilesDecode,true);
  for(const field of ['missingKeys','mappingOrHashMismatches','invalidFiles','silenceFlags'])assert.deepEqual(quality[field],[]);
  assert.equal(quality.boundaryReview.passed,true,'do not release a known speech-level cutoff');
  assert.deepEqual(quality.boundaryReview.flags,[]);
});

test('new-curriculum spoken repairs remain bound to the visible authored source and selected character',()=>{
  const overrides=read('assets/ai/sources/curriculum-voice-overrides.json');
  const generation=read('assets/ai/voice-generation.json'),quality=read('assets/ai/voice-quality.json');
  const authored=new Map(read('assets/ai/sources/retained-voice-plan.json').map(row=>[row.key,row.sourceText||row.text]));
  for(const course of lessons.list()){
    authored.set(course.voiceIntroKey||course.id,course.voiceIntro);
    course.teaching.forEach((t,i)=>authored.set(t.voiceKey||course.id+':teach:'+i,t.text));
    for(const stage of course.stages){
      authored.set(stage.evidence?.voiceKey||stage.voiceKey||course.id+':'+stage.id,stage.evidence?.spokenInstruction||stage.evidence?.instruction||stage.voiceInstruction||stage.spokenInstruction||stage.instruction);
      for(const item of [...stage.items||[],...stage.choices||[],...stage.groups||[],...stage.responseOptions||[],...stage.trial?.options||[]])authored.set('label:'+item.label,item.label);
    }
  }
  assert.equal(overrides.schemaVersion,1);
  for(const row of overrides.overrides){
    assert.equal(authored.get(row.key),row.expectedSourceText,'stale equivalent spoken repair: '+row.key);
    assert.ok(row.reason && Object.keys(row.spokenByCharacter).length,'repair must document its evidence');
    for(const companion of lessons.companions){
      const entry=generation.clips[companion.id+'/'+row.key];
      const expected=row.spokenByCharacter[companion.id]||row.expectedSourceText.replaceAll('AI','人工智能');
      assert.equal(entry.sourceText,row.expectedSourceText,'visible wording is retained');
      assert.equal(entry.text,expected,'the actual clip follows the selected character variant');
      assert.equal(quality.files[entry.path].text,expected,'quality report covers these exact spoken words');
    }
  }
});

test('expression instructions and shared drawing guidance use fresh role-owned cues while preserving old narration',()=>{
  const generation=read('assets/ai/voice-generation.json'),index=read('assets/ai/voice-index.json');
  const retained=new Map(read('assets/ai/sources/retained-voice-plan.json').map(row=>[row.key,row]));
  const overrides=new Map(read('assets/ai/sources/expression-voice-overrides.json').overrides.map(row=>[row.key,row]));
  const changed=lessons.list().flatMap(course=>course.stages.filter(stage=>/:(expression-v2|choose-or-say)$/.test(stage.voiceKey||'')).map(stage=>({course,stage})));
  assert.equal(changed.length,15);
  for(const {course,stage} of changed){
    const oldKey=course.id+':'+stage.id,old=retained.get(oldKey);
    assert.ok(old,'saved rounds retain the original source: '+oldKey);
    assert.notEqual(stage.voiceKey,oldKey);
    assert.equal(stage.voiceInstruction,stage.instruction);
    for(const companion of lessons.companions){
      const clip=generation.clips[companion.id+'/'+stage.voiceKey];
      assert.equal(clip.sourceText,stage.voiceInstruction);
      const override=overrides.get(stage.voiceKey);
      if(override)assert.equal(override.expectedSourceText,stage.voiceInstruction);
      assert.equal(clip.text,override?.spokenByCharacter[companion.id]||stage.voiceInstruction.replaceAll('AI','人工智能'));
      assert.equal(index[companion.id][stage.voiceKey],clip.path);
      const oldText=old.spokenByCharacter?.[companion.id]||old.textByCharacter?.[companion.id]||old.text;
      assert.equal(generation.clips[companion.id+'/'+oldKey].text,oldText);
    }
  }
  for(const companion of lessons.companions){
    const clip=generation.clips[companion.id+'/sketch-help'];
    assert.equal(clip.text,'可以用手指或鼠标画简单的线条。画完后说说这是什么，再请工具看一看。工具看不清时，可以再补一句。');
    assert.equal(index[companion.id]['sketch-help'],clip.path);
  }
});

test('new AI retakes use immutable audio paths and remain in the AI audio inventory',()=>{
  const index=read('assets/ai/voice-index.json'),cache=read('assets/ai/audio-cache.json');
  const files=new Set(Object.values(index).flatMap(map=>Object.values(map)).filter(file=>/^assets\/ai\/(?:retakes|recordings)\//.test(file)));
  assert.ok(files.size>0,'the directed retake is served outside the previous worker voice namespace');
  for(const file of files){
    const hash=createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
    assert.match(file,/\/(?:retakes|recordings)\/(?:xiaobei|xueya)-(?:label|[a-z0-9-]+)-[a-f0-9]{20}\.mp3$/);
    assert.ok(file.endsWith('-'+hash.slice(0,20)+'.mp3'),'retake path contains its actual content hash');
    assert.equal(cache[file],hash,'new workers can validate and cache the same audio bytes');
  }
});

test('published glacier illustrations match their inspected manifest bytes',()=>{
  const manifest=read('assets/ai/manifest.json');
  for(const item of Object.values(manifest.images)){
    assert.ok(item.path.startsWith('assets/ai/') && item.path.endsWith('.webp'));
    const bytes=fs.readFileSync(path.join(root,item.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256,item.path);
    assert.equal(bytes.length,item.bytes,item.path);
    assert.ok(item.width>=252 && item.height>=252,item.path);
    assert.equal(item.visualReview.productionWebPInspected,true,item.path);
  }
});

test('the offline worker never intercepts or caches AI status, configuration or model requests',()=>{
  const listeners=new Map();
  const self={registration:{scope:'https://example.test/games/'},NUMBER_FOREST_IMAGES:{},NUMBER_FOREST_AUDIO:{},
    addEventListener:(name,fn)=>listeners.set(name,fn)};
  const vm=require('node:vm');
  vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),{self,URL,Map,Set,Response,importScripts(){}});
  for(const method of ['GET','POST','DELETE'])for(const resource of ['status','models?draftId=fixture','connect','apply','config','chat','transcribe']){
    let intercepted=false;
    listeners.get('fetch')({request:{method,url:'https://example.test/games/api/ai/'+resource},respondWith(){intercepted=true;}});
    assert.equal(intercepted,false,method+' '+resource);
  }
});
