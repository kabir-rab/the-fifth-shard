// The tutorial page, the puzzle and dust lessons, the stalls and a story puzzle
// Tutorial page, the puzzle and dust lessons, stalls in one theme, a story puzzle
const fs=require('fs');const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:844,height:390}}),errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>m.type()=='error'&&errs.push(m.text()));
await pg.goto('file://'+__dirname+'/index.html');await pg.waitForTimeout(800);
const t=(f,a)=>pg.evaluate(f,a),ok=(c,m)=>{if(!c)console.log('FAIL',m)},wait=ms=>pg.waitForTimeout(ms);
// a tap puts the game full screen, and the window cannot be resized until it leaves
const size=async(width,height)=>{await t(()=>document.fullscreenElement&&document.exitFullscreen());await wait(200);await pg.setViewportSize({width,height});await wait(200)};
const clear=()=>t(()=>{localStorage.clear()});
await clear();
await t(()=>{__t.me.name='Tess';__t.me.c='knight';__t.heroStep('story')});await wait(200);
await pg.click('#next');await wait(400);
ok(await pg.$('.tpage'),'tutorial page');await pg.screenshot({path:'t1.png'});
ok(await t(()=>{const e=document.querySelector('#ui .tpage');return e.scrollHeight<=e.clientHeight+1}),'tutorial page fits');
await pg.click('#tgo');await wait(400);
ok(await t(()=>__t.G.tut===0),'tutorial running');
const step=()=>t(()=>__t.G.tut);
const jump=n=>t(async n=>{const{STEPS}=window.__steps||{};},n);
// jump to the puzzle lesson by finishing the earlier ones by hand
await t(()=>{__t.G.tut=8;const l=__t.G.things;l.push({id:999,type:'lore',x:__t.G.p.me.x,z:__t.G.p.me.z,t:0,on:true})});
await wait(500);ok(await step()==9,'puzzle lesson starts '+await step());
ok(await t(()=>__t.G.things.filter(o=>o.type=='stone').length==3),'three stones');
for(let guard=0;guard<30&&await step()==9;guard++){
  const i=await t(()=>{const z=__t.G.pz,n=z.v.length,f=(v,i)=>v.map((x,k)=>Math.abs(k-i)<2?x^1:x),q=[[z.v,[]]],seen=new Set();while(q.length){const[v,path]=q.shift();if(v.every(x=>x))return path[0];for(let i=0;i<n;i++){const w=f(v,i);if(!seen.has(w.join())){seen.add(w.join());q.push([w,[...path,i]])}}}});
  if(i==null)break;
  await t(i=>{const o=__t.G.things.find(o=>o.type=='stone'&&o.i==i),p=__t.G.p.me;p.x=o.x;p.z=o.z+.3;p.busy=0},i);await wait(150);
  await pg.click('#use').catch(()=>console.log('FAIL press'));await wait(400);
}
ok(await step()==10,'puzzle solved, crate lesson '+await step());
await t(()=>{const c=__t.G.things.find(o=>o.type=='crate'),p=__t.G.p.me;p.x=c.x;p.z=c.z+.4;p.busy=0});await wait(200);
await pg.click('#use').catch(()=>console.log('FAIL pick up'));await wait(400);
ok(await t(()=>__t.G.p.me.carry),'carrying');await pg.screenshot({path:'tcarry.png'});
await t(()=>{const q=__t.G.pzAt.plate,p=__t.G.p.me;p.x=q.x;p.z=q.z+1;p.r=Math.PI;p.busy=0});await wait(200);
await pg.click('#use').catch(()=>console.log('FAIL drop'));await wait(500);
ok(await step()==11,'dust lesson '+await step());
ok(await t(()=>__t.G.p.me.inv.items.some(i=>i.name.startsWith('Blunt'))),'spare sword');
await pg.click('#invB');await wait(400);await pg.screenshot({path:'t2.png'});
await pg.click('[data-tab=w]').catch(()=>{});await wait(200);
const names=await t(()=>[...document.querySelectorAll('#inv button')].map(b=>b.outerHTML.slice(0,90)));
fs.writeFileSync('invbtns.txt',names.join('\n'));
await pg.click('#inv [data-id^="w|0|0|knight|1"]');await wait(300);await pg.screenshot({path:'t3.png'});
await pg.click('#inv >> text=Destroy').catch(e=>console.log('FAIL destroy'));await wait(300);
await pg.click('#inv >> text=/Confirm|Yes|Destroy/').catch(()=>{});await wait(300);
await pg.click('#ix').catch(()=>{});await wait(400);
ok(await step()==12,'stall lesson '+await step());
await t(()=>{const p=__t.G.p.me;p.x=0;p.z=0});
const at=await t(()=>{const g=__t.G;return [g.L.pts[7].x,g.L.pts[7].z]});
await t(a=>{const p=__t.G.p.me;p.x=a[0]+3.5;p.z=a[1]},at);
// the Rune Forge stands at the third stall spot
await t(()=>{const p=__t.G.p.me,at=__t.G.L.shops[2];p.x=at.x;p.z=at.z+1.5});await wait(300);
await pg.click('#talk').catch(e=>console.log('FAIL talk'));await wait(300);await pg.screenshot({path:'s-rune.png'});
ok(await t(()=>__t.G.t.forge===true),'forge opened');
ok(await t(()=>document.querySelector('#shop').classList.contains('tipping')),'first visit explains');await pg.screenshot({path:'s-tip.png'});
await pg.click('#tipok');await wait(200);ok(await t(()=>__t.G.tut===12),'still the stall lesson');
await pg.click('[data-enhance=w]').catch(()=>console.log('FAIL enchant'));await wait(400);await pg.screenshot({path:'s-ench.png'});
ok(await t(()=>__t.G.p.me.eq.w.plus===1),'enchanted in the tutorial');
await pg.click('#shut');await wait(300);
ok(await step()==13,'danger lesson '+await step());
// the other two stalls
for(const[k,name]of[[0,'apo'],[1,'smith']]){
  await t(k=>{const p=__t.G.p.me,at=__t.G.L.shops[k];p.x=at.x;p.z=at.z+1.5},k);await wait(300);
  await pg.click('#talk').catch(e=>console.log('FAIL talk '+name));await wait(300);
  ok(await t(n=>document.querySelector('#shop').classList.contains(n),name),name+' window');
  ok(await t(()=>document.querySelector('#shop').classList.contains('tipping')),name+' explains first time');await pg.screenshot({path:'s-'+name+'-tip.png'});await pg.click('#tipok');await wait(150);
  ok(await t(()=>{const e=document.querySelector('#shop');return e.scrollHeight<=e.clientHeight+1}),name+' fits');
  await pg.screenshot({path:'s-'+name+'.png'});await pg.click('#shut');await wait(200);
}
// a story stage has its puzzle and its sign
await t(()=>__t.menu());await wait(300);
await clear();await t(()=>{localStorage.setItem('ew_face','[0,0,1,0,0,0]');__t.me.name='Tess';__t.me.c='knight';__t.heroStep('story')});await wait(200);
await pg.click('#next');await wait(300);await pg.click('#tskip');await wait(500);
ok(await t(()=>__t.G.tut==null&&__t.G.things.some(o=>o.type=='stone')&&__t.G.things.some(o=>o.type=='post')),'stage puzzle');
const paid=await t(async()=>{const g=__t.G,p=g.p.me,z=g.pz,n=z.v.length,sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const gold=p.gold;for(const q of g.en)q.hp=0;
  const q=[[z.v,[]]],seen=new Set();let path;while(q.length){const[v,pa]=q.shift();if(v.every(x=>x)){path=pa;break}for(let i=0;i<n;i++){const w=v.map((x,k)=>Math.abs(k-i)<2?x^1:x);if(!seen.has(w.join())){seen.add(w.join());q.push([w,[...pa,i]])}}}
  for(const i of path){const o=g.things.find(o=>o.type=='stone'&&o.i==i);p.x=o.x;p.z=o.z+.3;p.busy=0;await sleep(120);document.querySelector('#use').click();await sleep(120)}
  return{solved:z.solved,flag:g.flags.pz,gold:p.gold-gold,mats:p.inv.mats,saved:JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/story/.test(k)))||'null')?.flags.pz}});
ok(paid.solved&&paid.flag==1&&paid.gold>=150&&paid.mats.d1>=12&&paid.saved==1,'puzzle pays '+JSON.stringify(paid));
// practice from the story map leaves the save alone
const before=await t(()=>localStorage.getItem(Object.keys(localStorage).find(k=>/story/.test(k))));
await t(()=>__t.menu());await wait(300);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(300);
// until the tutorial is done its button sits in the bottom left corner, clear of everything else
const corner=()=>t(()=>{const box=s=>document.querySelector(s)?.getBoundingClientRect(),a=box('#tutB'),n=box('#newS'),c=box('#cont'),d=box('.cmap .cpages'),r=x=>x&&[x.left,x.top,x.right,x.bottom].map(Math.round);
  return{ok:!!a&&a.left<=24&&innerHeight-a.bottom<=24&&a.right<n.left&&a.top>=d.bottom&&n.right<c.left&&innerWidth-c.right<=24&&c.bottom<=innerHeight,tut:r(a),newS:r(n),cont:r(c),dots:r(d)}});
for(const[width,height]of[[667,375],[844,390]]){await size(width,height);
  const at=await corner();ok(at.ok,'tutorial button bottom left at '+width+' '+JSON.stringify(at));await pg.screenshot({path:'map-'+width+'.png'})}
await pg.click('#tutB');await wait(300);await pg.screenshot({path:'t4.png'});await pg.click('#tgo');await wait(400);
ok(await t(()=>__t.G.tut===0),'practice running');await pg.click('#skip');await wait(400);
ok(await t(()=>!!document.querySelector('#story')),'back at the menu');
ok(before===await t(()=>localStorage.getItem(Object.keys(localStorage).find(k=>/story/.test(k)))),'save untouched');
// with the First Steps achievement the button is gone, and the other two stay on the right
await t(()=>{const a=JSON.parse(localStorage.getItem('ew_ach'))||{};a.flags={...a.flags,tut:1};localStorage.setItem('ew_ach',JSON.stringify(a));localStorage.setItem('ew_name','"Tess"')});
await pg.reload();await wait(800);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(300);
ok(await t(()=>!!document.querySelector('#cont')&&!document.querySelector('#tutB')),'no tutorial button once done');
await size(667,375);
ok(await t(()=>{const n=document.querySelector('#newS').getBoundingClientRect(),c=document.querySelector('#cont').getBoundingClientRect();return n.left>innerWidth/3&&innerWidth-c.right<=24}),'the others stay bottom right');
await pg.screenshot({path:'map-done.png'});
console.log('errors',errs.filter(e=>!/audio|ERR_FILE/.test(e)));await b.close();
})();
