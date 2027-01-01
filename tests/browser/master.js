// The Master of All reward: how old and new saves are marked, and the Know-It-Owl
const {chromium}=require('playwright');
const ids=require('./ids.json');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms),t=f=>pg.evaluate(f);
await pg.goto('file://'+__dirname+'/index.html');await wait(700);
// ach is the saved achievement state; {gf:0} is a player already checked by this version, null a save from before it
const seed=async(missing,ach={gf:0,surv:50},extra={})=>{await pg.evaluate(([ids,missing,ach,extra])=>{localStorage.clear();if(ach)localStorage.setItem('ew_ach',JSON.stringify(ach));for(const k in extra)localStorage.setItem('ew_'+k,JSON.stringify(extra[k]));localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');const s={},z={};for(const id of ids)for(const k of[id,'h:'+id]){s[k]=3;z[k]=1}if(missing)delete z['h:'+ids[7]];localStorage.setItem('ew_stars',JSON.stringify(s));localStorage.setItem('ew_puzzles',JSON.stringify(z));localStorage.setItem('ew_beaten','1')},[ids,missing,ach,extra]);await pg.reload();await wait(800)};
const pick=async()=>{await t(()=>{__t.hero();__t.me.c=null;__t.heroStep('wave')});await wait(400)};
const open=async()=>{await pick();return await pg.locator('.card[data-k=showoff]').count()==1};
const how=async()=>{await pg.click('.card.secret',{force:true});await wait(200);return pg.textContent('.lockpop')};
const ach=()=>t(()=>JSON.parse(localStorage.getItem('ew_ach')));
// a fresh player is marked as checked on first load, so stars earned afterwards are not enough on their own
await t(()=>localStorage.clear());await pg.reload();await wait(800);
ok((await ach())?.gf===0,'fresh player: marked as checked');
const kept=await ach();await seed(false,kept);ok(!await open(),'all stars without wave 50: locked');
let text=await how();ok(text.includes('160 of 160')&&text.includes('best 0 of 50'),'lock shows both: '+text);
for(const[w,h]of[[568,320],[667,375]]){await pg.setViewportSize({width:w,height:h});await wait(300);await pg.click('.card.secret',{force:true});await wait(200);
  const r=await pg.evaluate(()=>{const e=document.querySelector('.lockpop');if(!e)return null;const b=e.getBoundingClientRect();return b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight});ok(r===true,'lock pop-up fits '+w+'x'+h+' '+r);await pg.screenshot({path:'mlock'+w+'.png'})}
await pg.setViewportSize({width:844,height:390});
await seed(false,{gf:0},{best:50,best_heroic:12});ok(!await open(),'old best of 50 (wave 50 only reached): locked');
text=await how();ok(text.includes('best 40 of 50'),'shows 40: '+text);
for(const k of['best','best_heroic','best_nightmare','daily']){await seed(false,{gf:0},{[k]:k=='daily'?{date:'2020-01-01',wave:51}:51});ok(await open(),'old '+k+' of 51 opens him')}
await seed(false,null);ok(await open()&&(await ach()).gf===1,'all stars before this version: kept');
await seed(true,null);ok(!await open()&&(await ach()).gf===0,'stars not complete before this version: checked, not kept');
const late=await ach();await seed(false,late);ok(!await open(),'stars earned after the marker do not grandfather');
// wave 50 is recorded while the run is still going
const run=async(wave,shop,daily)=>{await seed(false,{gf:0});await t(()=>{__t.me.c='knight';__t.start('wave',{me:__t.me})});await wait(900);
  await pg.evaluate(([wave,shop])=>{const g=__t.G;g.en.length=0;g.pend.length=0;g.wave=wave;g.timer=999;if(shop)g.shopT=45;else{g.en.length=0;g.pend.push(0,0,0);for(const p of Object.values(g.p))p.hp=p.mhp=1e9}},[wave,shop]);await wait(700);return(await ach()).surv};
ok(await run(50,false)==40,'wave 50 reached but not beaten: 40');
ok(await run(50,true)==50,'wave 50 beaten: recorded');
await pg.reload();await wait(800);ok(await open(),'left the run afterwards: he is open');
await seed(true,{gf:0,surv:50});ok(!await open(),'wave 50 but one puzzle short: locked');
await seed(true);await pick();
ok(await pg.locator('.card.secret').count()==1,'one puzzle short: Paragon still locked, Reaver open');
await pg.click('.card.secret',{force:true});await wait(200);const pop=await pg.textContent('.lockpop');ok(pop.includes('159 of 160')&&pop.includes('best 50 of 50'),'lock says how far: '+pop);
await seed(false);await pick();
ok(await pg.locator('.card[data-k=showoff]').count()==1&&await pg.locator('.card.secret').count()==0,'all 160 stars and wave 50: Paragon open');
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
ok((await pg.textContent('#me')).includes('Tess'),'hud fine');await pg.screenshot({path:'mhud.png'});
// story: the owl solves the puzzle as the hero walks up
await t(()=>__t.menu());await wait(400);
await pg.evaluate(()=>{localStorage.removeItem('ew_puzzles');localStorage.removeItem('ew_heroes');localStorage.setItem('ew_ach',JSON.stringify({got:{perfect:1},av:{asked:1},pet:5}))});await pg.reload();await wait(800);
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
