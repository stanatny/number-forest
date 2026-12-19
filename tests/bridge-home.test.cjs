'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {createHash}=require('node:crypto');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
for(const subject of ['math','chinese','english'])require('../src/bridge-'+subject+'.js');
require('../src/bridge-math-board.js');
require('../src/preschool.js');
require('../src/bridge-observation.js');
const {BridgeObservation:obs,Preschool,BridgeMathBoard}=globalThis;

test('home notes keep untaught, unobserved and supported attempts separate from star results',()=>{
  const now=new Date(2026,11,19,19).getTime();
  const draft={level:'0',aid:'1',skill:'read',days:'14',note:'   <hello>  '};
  const item=obs.entry(draft,now);
  assert.equal(item.due,new Date(2027,0,2,19).getTime());
  assert.equal(item.note,'<hello>');
  assert.equal(item.aid,1);
  for(const level of [0,1,2,3,4])assert.equal(obs.entry({...draft,level}).level,level);
  for(const changes of [{level:''},{level:null},{aid:''},{aid:6},{skill:'toString'},{days:15}]){
    assert.throws(()=>obs.entry({...draft,...changes}));
  }
  const c=Preschool.get('bridge-en-12');
  const records={observations:[item,obs.entry({...draft,skill:'talk',days:'21'},now),obs.entry({...draft,level:'1',days:'28'},now)],history:[]};
  const form=obs.form(c,records,true);
  assert.doesNotMatch(form,/[\u4e00-\u9fff]|<hello>/);
  assert.match(form,/&lt;hello&gt;/);
  assert.match(form,/Reading new text/);
  assert.match(form,/Speaking on my own/);
  assert.equal((form.match(/Revisit by/g)||[]).length,2);
  assert.doesNotMatch(form,/2027-01-02/);
  assert.equal(Preschool.scoreSummary(c,records).bestStars,null);
});

test('family plan lists every main lesson and the math board can preload all visible counters',()=>{
  const guide=read('docs/BRIDGE_CURRICULUM.md');
  for(const c of Preschool.list()){
    assert.ok(guide.includes(c.title),c.title);
    for(const task of [...c.questions,...c.pages]){
      if(!task.board) continue;
      const images=[...BridgeMathBoard.render(task).matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]);
      assert.deepEqual(new Set(BridgeMathBoard.assets(task.board)),new Set(images),task.title||task.prompt);
      for(const file of new Set(images))assert.ok(fs.existsSync(path.join(root,file)),file);
    }
  }
});

test('new voice packs work in isolation for both companions and keep silent reading out of narration',()=>{
  const index={atob};
  vm.runInNewContext(read('assets/preschool/voice-index.js'),index);
  const sha=data=>createHash('sha256').update(data).digest('hex').slice(0,20);
  const inventory=new Set(JSON.parse(read('assets/preschool/audio-inventory.json')));
  for (const c of Preschool.list()) {
    const id=index.PreschoolVoicePacks[c.id];
    const file='assets/preschool/voice-packs/'+id+'.js';
    assert.ok(inventory.has(file),file);
    const src=read(file);
    assert.equal(id,c.id+'-'+sha(src));
    const ctx={};
    vm.runInNewContext(src,ctx);
    const speakers=c.subject==='english'?['paopao','fanfan']:['teacher'];
    assert.deepEqual(Object.keys(ctx.PreschoolAudio).sort(),speakers.sort());
    for(const speaker of speakers){
      const lines=ctx.PreschoolAudio[speaker];
      assert.deepEqual(new Set(Object.keys(lines)),Preschool.voiceLines(c));
      for(const [line,urls] of Object.entries(lines)){
        assert.ok(urls.length>0,line);
        for(const url of [].concat(urls)){
          assert.ok(inventory.has(url),url);
          const bytes=fs.readFileSync(path.join(root,url));
          assert.equal(url,'assets/preschool/'+speaker+'/'+sha(bytes)+'.mp3');
        }
      }
      if(c.independentBook)for(const page of c.reading)assert.equal(lines[page.text],undefined);
    }
  }
});

test('arithmetic review points to the specific missed skill, with first attempts kept separate',()=>{
  const course=Preschool.get('bridge-ma-17');
  const evidence=course.questions.map(q=>({skill:q.skill,first:true,corrected:false,hinted:false}));
  assert.equal(obs.checkpointReport(course,{evidence:evidence.slice(1)}),'');
  assert.equal(obs.checkpointReport(Preschool.get('bridge-ma-14'),{evidence}),'');
  const all=obs.checkpointReport(course,{evidence});
  assert.equal((all.match(/首答 2 \/ 2/g)||[]).length,5);
  assert.match(all,/data-course="bridge-ma-18"/);
  assert.doesNotMatch(all,/data-course="bridge-ma-13"/);
  evidence[0].first=false;
  evidence[0].corrected=true;
  evidence[1].hinted=true;
  const report=obs.checkpointReport(course,{evidence});
  assert.match(report,/合并与增加<b>首答 1 \/ 2<\/b><small>已订正 1 题/);
  assert.match(report,/拿走与剩下<b>首答 2 \/ 2<\/b><small>回看教学 1 题/);
  assert.match(report,/data-course="bridge-ma-13">第 5 课/);
  assert.match(report,/data-course="bridge-ma-14">第 6 课/);
  assert.doesNotMatch(report,/data-course="bridge-ma-15"/);
  assert.equal((report.match(/<li>/g)||[]).length,5);
});
