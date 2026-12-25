const test=require('node:test');
const assert=require('node:assert/strict');
const {courses}=require('../src/primary-foundations.js');
const {render}=require('../src/primary-illustrations.js');

test('all visual cards in the primary lessons are inline, responsive and self-contained',()=>{
  assert.equal(globalThis.PrimaryIllustrations.render,render);
  const cards=courses.flatMap(c=>c.questions.map(q=>q.card)).filter(c=>c&&typeof c==='object');
  assert.deepEqual(new Set(cards.map(card=>card.type)),new Set(['clock','solid','dots','scene','tens','shapes','coins','chart']));
  for(const card of cards){
    const art=render(card);
    assert.match(art,/^<svg [^>]*role="img"[^>]*width="100%"[^>]*viewBox="0 0 [1-9]\d* [1-9]\d*"/);
    assert.match(art,/max-width:\d+px;max-height:\d+px/);
    assert.match(art,/<\/svg>$/);
    assert.doesNotMatch(art,/NaN|undefined|Infinity|<script|<image|href=|<foreignObject|onload=/i);
    assert.doesNotMatch(art,/<title|<desc/);
    if(!['clock','coins','chart'].includes(card.type))assert.doesNotMatch(art,/<text/);
  }
});

test('number rows show exactly the requested counters without printing totals',()=>{
  for(let a=1;a<=10;a++)for(let b=0;b<=10;b++){
    const art=render({type:'dots',a,b});
    assert.equal((art.match(/fill="#41a578"/g)||[]).length,a);
    assert.equal((art.match(/fill="#ffd34c"/g)||[]).length,b);
    assert.equal((art.match(/translate\(\d+ 26\)/g)||[]).length,a);
    assert.equal((art.match(/translate\(\d+ 77\)/g)||[]).length,b);
    assert.match(art,/aria-label="圆片图"/);
  }
});

test('hour hand moves halfway between hours at half past; blank clock has no hands',()=>{
  const draw=(h,m)=>render({type:'clock',h,m});
  function angles(svg) {
    return [...svg.matchAll(/rotate\(([\d.]+)\)"><path [^>]*fill="(?:#243e5b|#c75037)"/g)].map(match=>Number(match[1]));
  }
  assert.deepEqual(angles(draw(0,0)),[]);
  assert.deepEqual(angles(draw(7,0)),[210,0]);
  assert.deepEqual(angles(draw(8,30)),[255,180]);
  assert.deepEqual(angles(draw(12,30)),[15,180]);
  assert.deepEqual([...draw(0,0).matchAll(/>(\d+)<\/text>/g)].map(match=>Number(match[1])),[12,1,2,3,4,5,6,7,8,9,10,11]);
});

test('solid sequences preserve distinct shapes, order and multiplicity',()=>{
  const models=[0,1,2,3].map(kind=>render({type:'solid',items:[kind]}).match(/<g transform="translate\(48 39\) scale\(1 1\)">(.*)<\/g>/)[1]);
  assert.equal(new Set(models).size,4);
  const items=[3,0,3,2,1,0];
  const batch=render({type:'solid',items});
  const shapes=[...batch.matchAll(/<g transform="translate\((\d+) 39\) scale\(1 1\)">(.*?)<\/g>/g)];
  assert.deepEqual(shapes.map(match=>models.indexOf(match[2])),items);
  assert.equal(new Set(shapes.map(match=>match[1])).size,items.length);
});

test('seven wordless scenes contain different artwork and locally scoped gradients',()=>{
  const snapshots=[1,2,3,4,5,6,7,7].map(n=>render({type:'scene',n}));
  const ids=snapshots.map(svg=>svg.match(/id="([^"]+)"/)[1]);
  assert.equal(new Set(ids).size,8);
  snapshots.forEach((svg,i)=>{
    assert.ok(svg.includes('url(#'+ids[i]+')'));
    assert.match(svg,/aria-label="看图说话"/);
    assert.doesNotMatch(svg,/红围巾|浇水|雨伞|垃圾|风筝|书架|青蛙|<text/);
  });
  assert.equal(new Set(snapshots.map(svg=>svg.slice(svg.indexOf('<path')))).size,7);
});

test('invalid card data cannot add markup or cause runaway drawing',()=>{
  for(const card of [null,'text',{}, {type:'dots',a:11}, {type:'dots',a:1,b:-1},
    {type:'solid',items:[0,7]}, {type:'scene',n:8}, {type:'scene',n:'1'},
    {type:'tens',t:1,u:10},{type:'tens',t:1.5,u:3},{type:'tens',t:10,u:1},{type:'tens',t:-1,u:1},
    {type:'shapes',items:['constructor']},{type:'shapes',items:['<script>']},{type:'shapes',items:Array(9).fill('圆')},
    {type:'coins',items:['20角']},{type:'coins',items:['1元</text>']},{type:'coins',items:[]},
    {type:'chart',rows:[['<script>',2]]},{type:'chart',rows:[['三',200000]]},{type:'chart',rows:['红队']},
    {type:'clock',h:12,m:'0"><script>'}]){
    assert.equal(render(card),'');
  }
});

test('each tied group holds ten rods and the loose rods stay untied',()=>{
  for(let n=1;n<=100;n++){
    const t=Math.floor(n/10),u=n%10;
    const art=render({type:'tens',t,u});
    assert.match(art,/aria-label="小棒图"/);
    assert.equal((art.match(/fill="#f5ae47"/g)||[]).length,n);
    assert.equal((art.match(/fill="#4aa695"/g)||[]).length,t);
    const loose=art.split('fill="#fff6d9"')[1]||'';
    assert.equal((loose.match(/fill="#f5ae47"/g)||[]).length,u);
    assert.doesNotMatch(art,/<text/);
  }
});

test('shape rows preserve order and leave the missing spot unanswered',()=>{
  function pieces(items){
    const art=render({type:'shapes',items});
    return [...art.matchAll(/<g transform="translate\(\d+ 40\) scale\(1 1\)">(.*?)<\/g>/g)].map(m=>m[1]);
  }
  const names=['圆','正方形','三角形','长方形','平行四边形','？'];
  const models=new Map(names.map(n=>[n,pieces([n])[0]]));
  assert.equal(new Set(models.values()).size,names.length);
  for(const c of courses){
    for(const {card} of c.questions.filter(q=>q.card?.type==='shapes')){
      assert.deepEqual(pieces(card.items),card.items.map(k=>models.get(k)));
    }
  }
});

test('tokens show only denominations and dot charts show exactly the votes beside each label',()=>{
  const labels=art=>[...art.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map(m=>m[1]);
  for(const {card} of courses.flatMap(c=>c.questions)){
    if(card?.type==='coins')assert.deepEqual(labels(render(card)),card.items);
    if(card?.type==='chart'){
      const art=render(card);
      assert.deepEqual(labels(art),card.rows.map(([key])=>key));
      const parts=art.split('</text>').slice(1);
      for(let i=0;i<parts.length;i++)assert.equal((parts[i].match(/<ellipse /g)||[]).length,card.rows[i][1]);
    }
  }
});
