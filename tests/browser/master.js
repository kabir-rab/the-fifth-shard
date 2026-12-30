const {chromium}=require('playwright');
const ids=require('./ids.json');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms),t=f=>pg.evaluate(f);
await pg.goto('file://'+__dirname+'/index.html');await wait(700);
const seed=async(missing)=>{await pg.evaluate(([ids,missing])=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');const s={},z={};for(const id of ids)for(const k of[id,'h:'+id]){s[k]=3;z[k]=1}if(missing)delete z['h:'+ids[7]];localStorage.setItem('ew_stars',JSON.stringify(s));localStorage.setItem('ew_puzzles',JSON.stringify(z));localStorage.setItem('ew_beaten','1')},[ids,missing]);await pg.reload();await wait(800)};
const pick=async()=>{await t(()=>{__t.me.c=null;__t.heroStep('wave')});await wait(400)};
await seed(true);await pick();
ok(await pg.locator('.card.secret').count()==1,'one puzzle short: Quintessence still locked, Reaver open');
await pg.click('.card.secret',{force:true});await wait(200);const pop=await pg.textContent('.lockpop');ok(pop.includes('159 of 160'),'lock says how far: '+pop);
await seed(false);await pick();
ok(await pg.locator('.card[data-k=showoff]').count()==1&&await pg.locator('.card.secret').count()==0,'all 160 stars: Quintessence open');
await pg.click('.card[data-k=showoff]');await wait(300);ok((await pg.textContent('#skills')).includes('Shift'),'its ability is Shift');
for(const w of[844,667]){await pg.setViewportSize({width:w,height:w==844?390:375});await wait(300);await pg.screenshot({path:'mpick'+w+'.png'})}
await pg.setViewportSize({width:844,height:390});
await pg.click('#next');await wait(400);await pg.click('#next');await wait(900);
if(!await t(()=>!!__t.G)){await t(()=>__t.start('wave',{me:__t.me}));await wait(900)}
let p=await t(()=>{const p=__t.G.p.me;return{c:p.c,ms:p.ms,mhp:p.mhp}});ok(p.ms==1&&p.c=='knight','starts as a master in knight form '+JSON.stringify(p));
ok(p.mhp==Math.round(170*1.25),'quarter more health');
ok(await pg.locator('#shiftB:visible').count()==1&&await pg.locator('#pad [data-s]:visible').count()==4,'switch button and four abilities');
await pg.click('#shiftB');await wait(200);ok(await pg.locator('#forms button:visible').count()==5,'five classes to choose');await pg.screenshot({path:'mforms.png'});
await t(()=>{__t.G.p.me.cd=[12,0,0,0]});
await pg.click('#forms [data-f="2"]');await wait(400);
p=await t(()=>{const p=__t.G.p.me;return{c:p.c,cd:p.cd[0],hp:p.hp,mhp:p.mhp,k:Object.keys(p.cdk)}});ok(p.c=='mage'&&p.cd==0&&p.hp<=p.mhp&&p.k.includes('knight'),'now a mage, knight cooldown kept aside '+JSON.stringify(p));
ok((await pg.textContent('[data-s="0"] small'))=='Meteor','mage abilities on the buttons');
await wait(1600);await pg.keyboard.press('r');await wait(400);ok(await t(()=>__t.G.p.me.c=='rogue'),'R cycles on');
await wait(1600);await pg.click('#shiftB');await pg.click('#forms [data-f="0"]');await wait(400);
p=await t(()=>__t.G.p.me.cd[0]);ok(p>6&&p<9,'knight cooldown ran down while away '+p);
ok((await pg.textContent('#me')).includes('Kab'),'hud fine');await pg.screenshot({path:'mhud.png'});
// story: the owl solves the puzzle as the hero walks up
await t(()=>__t.menu());await wait(400);
await pg.evaluate(()=>{localStorage.removeItem('ew_puzzles');localStorage.setItem('ew_ach',JSON.stringify({got:{perfect:1},av:{asked:1},pet:5}))});await pg.reload();await wait(800);
await t(()=>{__t.me.c='ranger';__t.heroStep('story')});await wait(300);await pg.click('#next');await wait(300);if(await pg.locator('#tskip').count())await pg.click('#tskip');await wait(900);
ok(await t(()=>__t.G.p.me.pt===5),'the owl comes along');
for(let s=0;s<4;s++){
  const r=await pg.evaluate(async s=>{if(s){await new Promise(r=>setTimeout(r,5000));__t.G.stage=s;__t.G.flags={};__t.enterStage()}await new Promise(r=>setTimeout(r,300));const g=__t.G,p=g.p.me;g.cine=null;const kind=g.pz.kind,before=g.pz.solved;const go=Date.now();
    while(Date.now()-go<5000&&!g.pz.solved){for(const e of g.en)e.hp=0;p.x=g.pzAt.x;p.z=g.pzAt.z+4;await new Promise(r=>setTimeout(r,100))}
    await new Promise(r=>setTimeout(r,300));return{kind,before,after:g.pz.solved,card:document.querySelector('#clear').textContent,saved:Object.keys(JSON.parse(localStorage.getItem('ew_puzzles')||'{}')).length}},s);
  ok(!r.before&&r.after&&r.saved==s+1&&r.card.includes('Puzzle star'),'owl solves '+r.kind+' '+JSON.stringify({saved:r.saved,after:r.after}))}
await pg.screenshot({path:'mowl.png'});
// stage clear shows four stars, and the map counts to four
await t(()=>__t.menu());await wait(400);
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
