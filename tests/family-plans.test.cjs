const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const {subjectFrom,termPlan,noteKeys}=require('../src/family-plans.js');
const primary=require('../src/primary-foundations.js');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('src/family-plans.html');

test('family routes retain the English notebook and expose two new subject links',()=>{
  const hrefs=[...html.matchAll(/href="(src\/family-plans\.html#[^"]+)"[^>]+aria-controls="plan-(\w+)"/g)];
  assert.deepEqual(hrefs.map(row=>row[2]),['english','math','chinese']);
  for(const [,href,key]of hrefs){
    assert.equal(subjectFrom(new URL(href,'https://example.org/number-forest/').hash),key);
    assert.ok(html.includes('id="plan-'+key+'"'));
  }
  for(const hash of ['','#english','#stages','#observations','#exams','#home-practice','#constructor'])assert.equal(subjectFrom(hash),'english');
  assert.ok(html.includes('href="src/english.html#transfer/1/1"'));
  assert.ok(html.includes('href="src/open.html?check=english#parent"'));
  const scripts=Array.from(html.matchAll(/script defer src="([^?"]+)/g),m=>m[1]);
  assert.ok(scripts.indexOf('src/primary-foundations.js')>=0 && scripts.indexOf('src/primary-foundations.js')<scripts.indexOf('src/family-plans.js'));
});

test('both family plans follow the classroom order and distinguish the five later grades',()=>{
  for(const subject of ['math','chinese']){
    const plan=termPlan(primary,subject);
    assert.equal(plan.name,primary.worlds[subject].name);
    assert.equal(plan.href,'src/open.html#grade1-'+subject);
    assert.equal(plan.check,'src/open.html?check='+subject+'#parent');
    assert.deepEqual(plan.courses,primary.list(subject));
    assert.equal(plan.terms.length,2);
    for(const [idx,t] of plan.terms.entries()){
      const season=idx===0?'autumn':'spring';
      assert.equal(t.href,'src/open.html#'+season+'-'+subject);
      assert.deepEqual(t.units.map(u=>u.title),primary.units(subject,idx+1));
      assert.deepEqual(t.units.map(u=>u.courses.length),[3,3,3,3]);
      assert.ok(t.units.every(u=>u.check.length>12));
      const lessons=t.units.flatMap(u=>u.courses);
      assert.deepEqual(lessons,primary.list(subject,idx+1));
      for(const [i,course] of lessons.entries()){
        assert.equal(course.id,season+'-'+subject+'-'+String(i+1).padStart(2,'0'));
        assert.ok(course.goal && course.title && course.transfer);
      }
    }
    assert.equal(new Set(plan.terms.flatMap(t=>t.units.map(u=>u.check))).size,8);
    assert.deepEqual(plan.later.map(([grade])=>grade),['二年级','三年级','四年级','五年级','六年级']);
    assert.ok(plan.later.every(([,text])=>!/(autumn|spring)-/.test(text) && text.length>15));
  }
});

test('family notes retain both legacy English keys and separate guest and learner data for each subject',()=>{
  assert.deepEqual(noteKeys('english'),{guest:'number-forest-primary-english-pilot-v1',learner:'course.english-roadmap.observations'});
  const keys=['english','math','chinese'].map(noteKeys);
  assert.equal(new Set(keys.flatMap(k=>[k.guest,k.learner])).size,6);
  for(const k of keys)assert.match(k.learner,/^course\..+\.observations$/);
});
