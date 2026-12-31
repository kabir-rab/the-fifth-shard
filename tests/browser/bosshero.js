// The eight bosses as heroes: locked and won in the picker and profile, playable in story and survival,
// abilities, save and continue, and nothing counted as one of the classes they borrow from
const{chromium}=require('playwright'),fs=require('fs');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
const BOSSES=['gravemaw','cinder','ironhide','sable','drowned','nyx','vexra','ashen'],BASE={gravemaw:'knight',cinder:'mage',ironhide:'knight',sable:'ranger',drowned:'knight',nyx:'rogue',vexra:'mage',ashen:'knight'};
// Which heroes are won is for tasks.js to say. Here a copy of the built game asks this test instead
const src=fs.readFileSync(__dirname+'/run.js','utf8'),stub='var heroWon=k=>JSON.parse(localStorage.getItem("bh_won")||"[]").includes(k);';
const found=/(var heroWon = |function heroWon\()/.test(src);
fs.writeFileSync(__dirname+'/runbh.js',src.replace(/var heroWon = /,stub+'var heroWonReal = ').replace(/function heroWon\(/,stub+'function heroWonReal('));
fs.writeFileSync(__dirname+'/bh.html',fs.readFileSync(__dirname+'/index.html','utf8').replace('src="run.js"','src="runbh.js"'));
(async()=>{const b=await chromium.launch(),errs=[];
ok(found,'the game asks heroWon');
const pg=await b.newPage({viewport:{width:667,height:375}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms),t=(f,a)=>pg.evaluate(f,a);
await pg.goto('file://'+__dirname+'/bh.html');await wait(700);
const seed=async(won,extra={})=>{await t(([won,extra])=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');localStorage.setItem('ew_ach',JSON.stringify({gf:0,av:{asked:1}}));localStorage.setItem('bh_won',JSON.stringify(won));for(const k in extra)localStorage.setItem('ew_'+k,JSON.stringify(extra[k]))},[won,extra]);await pg.reload();await wait(800)};
const pick=async(mode='wave')=>{await t(m=>{__t.me.c=null;__t.heroStep(m)},mode);await wait(400)};
const cards=()=>t(()=>[...document.querySelectorAll('.hpick .faces .card')].map(e=>e.dataset.k||(e.classList.contains('bosslock')?'next':'secret')));
const layout=()=>t(()=>{const r=e=>e.getBoundingClientRect(),f=r(document.querySelector('.hpick .faces')),n=r(document.querySelector('#next'));
  const c=[...document.querySelectorAll('.hpick .card')];c.at(-1).scrollIntoView({inline:'nearest',block:'nearest'});const l=r(c.at(-1));c[0].scrollIntoView({inline:'nearest',block:'nearest'});const a=r(c[0]);
  return{last:l.right<=n.left+1&&l.left>=0&&l.bottom<=innerHeight,first:a.left>=0&&a.right<=innerWidth,f:[f.left,f.right,n.left]}});

// locked: one card, for the next boss only
await seed([]);await pick();
let list=await cards();ok(list.filter(k=>k=='next').length==1&&!list.some(k=>BOSSES.includes(k)),'nothing won: one locked boss card '+list);
await pg.click('.card.bosslock',{force:true});await wait(200);
let text=await pg.textContent('.lockpop');ok(text.includes('15 days in a row')&&text.includes('ladder order'),'lock says how: '+text);
await seed(['gravemaw','cinder']);await pick();
list=await cards();ok(list.includes('gravemaw')&&list.includes('cinder')&&list.filter(k=>k=='next').length==1&&list.filter(k=>BOSSES.includes(k)).length==2,'two won: two cards and the next '+list);
let L=await layout();ok(L.last&&L.first,'two won fits 667x375 '+JSON.stringify(L));
await pg.click('.card[data-k=gravemaw]');await wait(300);
text=await pg.textContent('#who')+await pg.textContent('#skills');ok(/Gravemaw/.test(text)&&/Cleave/.test(text)&&/Quake/.test(text)&&/Judgement/.test(text),'its stats and abilities: '+text);
await pg.screenshot({path:'bhpick.png'});

// all won
await seed(BOSSES);await pick();
list=await cards();ok(BOSSES.every(k=>list.includes(k))&&!list.includes('next'),'all won: eight cards '+list);
L=await layout();ok(L.last&&L.first,'all won fits 667x375 '+JSON.stringify(L));
for(const k of BOSSES){await pg.click(`.card[data-k=${k}]`);await wait(60);ok((await pg.textContent('#skills')).includes('unlocked later'),k+' can be shown')}
await pg.screenshot({path:'bhpickall.png'});

// each of them in survival: its own three abilities and its class's fourth
for(const k of BOSSES){
  const p=await t(async k=>{__t.me.c=k;__t.start('wave',{me:__t.me});await new Promise(r=>setTimeout(r,400));const p=__t.G.p.me;return{c:p.c,bh:p.bh,mhp:p.mhp}},k);
  ok(p.c==BASE[k]&&p.bh==k,k+' starts as a '+p.c);
  await t(()=>{const p=__t.G.p.me;p.x4=true;p.hp=p.mhp=1e9});await wait(300);
  const names=await t(()=>[...document.querySelectorAll('#pad [data-s] small')].map(e=>e.textContent));
  for(const key of['1','2','3','4']){await pg.keyboard.press(key);await wait(220)}
  const cd=await t(()=>__t.G.p.me.cd);ok(cd.every(c=>c>0),k+' abilities fire '+names+' '+cd.map(c=>c.toFixed(1)));
  // set pieces and a helmet of the base class go on without trouble
  await t(()=>{const p=__t.G.p.me;p.st='waht';p.g={w:9,a:9,t:9,h:9};p.wr=p.ar=p.tr=p.hr=3});await wait(400);
  await pg.click('#bagB');await wait(400);ok((await pg.textContent('#cname')).includes('Level'),k+' character screen');await pg.click('#cx');await wait(100);
  await pg.click('#invB');await wait(300);await pg.keyboard.press('Escape');await wait(100);
  if(k=='vexra')await pg.screenshot({path:'bhgame.png'});
}
// reaching wave 10 as a boss does not count towards Master of Arms
await t(()=>{const g=__t.G;g.en.length=0;g.wave=10;g.timer=999;g.shopT=45});await wait(800);
ok(!(await t(()=>JSON.parse(localStorage.getItem('ew_ach')).heroes||[])).length,'not counted as a class');

// story: start, save, leave and carry on
await seed(BOSSES);await pick('story');await pg.click('.card[data-k=nyx]');await pg.click('#next');await wait(400);if(await pg.locator('#tskip').count())await pg.click('#tskip');await wait(900);
let p=await t(()=>{const p=__t.G?.p.me;return p&&{c:p.c,bh:p.bh}});ok(p&&p.bh=='nyx'&&p.c=='rogue','story starts as Nyx '+JSON.stringify(p));
await t(()=>{__t.G.cine=null});await pg.keyboard.press('1');await wait(300);
await pg.reload();await wait(900);
ok((await pg.textContent('#plate')).includes('Nyx'),'menu names the boss');
await pg.screenshot({path:'bhmenu.png'});
await pg.click('#story');await pg.click('.hcard.main [data-do="play"]');await wait(500);await pg.click('#cont');await wait(1200);
p=await t(()=>{const p=__t.G?.p.me;return p&&{c:p.c,bh:p.bh}});ok(p&&p.bh=='nyx'&&p.c=='rogue','continue keeps Nyx '+JSON.stringify(p));
ok((await pg.textContent('[data-s="0"] small')).includes('Shadow step'),'its abilities are back');

// profile: won heroes and the next one, and it can be worn
await seed(['gravemaw']);await pg.click('#plate');await wait(500);
ok(await pg.locator('.pheroes button[data-h=gravemaw]').count()==1&&await pg.locator('.pheroes .bosslock').count()==1&&await pg.locator('.pheroes button[data-h=cinder]').count()==0,'profile: won and next only');
await pg.click('.pheroes [data-h=gravemaw]');await wait(400);await pg.screenshot({path:'bhprofile.png'});
ok(await pg.locator('.pheroes [data-h=gravemaw].on').count()==1,'profile wears the boss');
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
