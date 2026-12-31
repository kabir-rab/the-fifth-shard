// A hero is needed for survival and co-op; hero and class are picked together; records stay with the hero
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));pg.setDefaultTimeout(8000);
await pg.goto('file://'+__dirname+'/index.html');await wait(500);
await ev(()=>{localStorage.clear();__t.save('name','Kab');__t.save('getNo',1);__t.save('face',[1,1,1,0,0,0])});await pg.reload();await wait(700);
for(const id of['#solo','#multi']){await ev(()=>__t.menu());await wait(300);await pg.click(id);await wait(300);if(id=='#multi'){await pg.click('#hostG');await wait(300)}
 ok(await pg.$('.need #mk'),w+': '+id+' asks for a hero first')}
await pg.click('#back');await wait(300);await pg.click('#solo');await wait(300);await pg.click('#mk');await wait(400);
await pg.click('.hpick [data-k="mage"]');await pg.fill('#alias','Vex');await pg.click('#next');await wait(600);await pg.click('#csave');await wait(700);
ok(await pg.$('.hpick.pk [data-hero]')&&!await pg.$('#look'),w+': then on to the pick screen, with no Edit look');
// a second hero, and any class for either
await ev(()=>{const s=__t.load('heroes');s.list.push({id:'h2',c:'knight',name:'Ann',face:null,cape:0,pose:'stand',bg:'',done:0});__t.save('heroes',s);__t.menu()});await wait(300);
await pg.click('#solo');await wait(400);await pg.locator('.pk [data-hero="h2"]').click();await wait(300);await pg.click('.pk .card[data-k="rogue"]');await wait(300);
await pg.screenshot({path:'jpick'+w+'.png'});
const fit=await ev(()=>[...document.querySelectorAll('.pk [data-hero],#next,#back')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}));ok(fit,w+': the pick screen fits');
await pg.click('#next');await wait(500);await pg.click('#next');await wait(1200);
let p=await ev(()=>{const p=Object.values(__t.G.p)[0];return[p.name,p.c]});ok(p[0]=='Ann'&&p[1]=='rogue',w+': Ann plays as a Rogue ('+p+')');
// a run counts for that hero only
await ev(()=>{const G=__t.G;G.wave=3;G.kills=25;G.timer=50;const q=Object.values(G.p)[0];q.mhp=q.hp=1e6});await wait(2000);
await ev(()=>__t.G.wave);
const rec=await ev(()=>__t.load('heroes').list.map(h=>h.rec||null));
ok(!rec[0]&&rec[1],w+': records go to the hero who played');
await ev(()=>__t.menu());await wait(300);await pg.click('#solo');await wait(400);
ok(await pg.getAttribute('.pk [data-hero="h2"]','aria-pressed')=='true'&&await pg.$('.pk .card.sel[data-k="rogue"]'),w+': it remembers the last pair');
// co-op shows the player's name
await ev(()=>__t.menu());await wait(300);await pg.click('#multi');await wait(300);await pg.click('#hostG');await wait(500);
ok((await pg.textContent('.hpick')).includes('Kab')&&await pg.$('#alias'),w+': co-op goes by your player name');
await pg.screenshot({path:'jcoop'+w+'.png'});
// Story: tap to play. Your characters: tap to open
await ev(()=>__t.menu());await wait(300);await pg.click('#editMe');await wait(400);await pg.locator('.hcard .hsel').nth(1).click();await wait(500);
ok(await pg.$('.prof #hname'),w+': from Your characters a tap opens the character');
await pg.click('[data-tab=stats]');await wait(200);ok((await pg.textContent('.pwear .plist')).includes('Best wave'),w+': with that hero’s records');
await pg.click('#back');await wait(300);ok(await pg.$('.hcard')&&!await pg.$('[data-do=play]'),w+': no play button');
ok(await ev(()=>[...document.querySelectorAll('.heroes .hnew>svg,.heroes .backb>svg')].every(e=>e.getBoundingClientRect().width<=36)),w+': plus and back icons are their normal size');
await pg.screenshot({path:'jheroes'+w+'.png'});
await ev(()=>__t.menu());await wait(300);await pg.click('#story');await wait(400);await pg.locator('.hcard .hsel').nth(0).click();await wait(600);
ok(await pg.$('.cmap')||await pg.$('.tpage'),w+': from Story a tap plays');
if(await pg.$('.tpage')){ok((await pg.textContent('.tpage')).includes('Your hero keeps'),w+': the tutorial page says what a hero is');await pg.screenshot({path:'jtut'+w+'.png'});await pg.click('#tskip');await wait(800);await ev(()=>__t.menu());await wait(400);await pg.click('#story');await wait(400);await pg.locator('.hcard .hsel').nth(0).click();await wait(700)}
if(await pg.$('.cmap')){const x=await ev(()=>[document.querySelector('.chap').getBoundingClientRect().left,document.querySelector('#back').getBoundingClientRect().left]);ok(Math.abs(x[0]-x[1])<4,w+': chapter 1 starts at the left ('+x.map(Math.round)+')');
 await pg.screenshot({path:'jmap'+w+'.png'});for(let i=0;i<8;i++){if(await pg.locator('[data-step="1"]').isDisabled())break;await pg.click('[data-step="1"]');await wait(500)}
 ok(await pg.locator('[data-step="1"]').isDisabled()&&await pg.locator('.cdot.on').count()>0,w+': the arrows reach the end')}
// Stats: everyone, then one hero
await ev(()=>__t.menu());await wait(300);await pg.click('#mStats');await wait(500);await pg.screenshot({path:'jstats'+w+'.png'});
ok((await pg.textContent('.screen.ach')).includes('All characters'),w+': stats list starts with All characters');
await pg.getByRole('button',{name:/Ann/}).click();await wait(400);await pg.screenshot({path:'jstath'+w+'.png'});
ok((await pg.textContent('.screen.ach')).includes('Endless World'),w+': and each hero');
// Share asks which, the screen itself as before
await pg.click('#sShare');await wait(600);if(await pg.$('#pskip')){await pg.click('#pskip');await wait(600)}
await pg.waitForFunction(()=>document.querySelector('#svImg')&&!document.querySelector('#svImg').disabled,null,{timeout:20000});
await pg.click('#svImg');await wait(400);await pg.screenshot({path:'jshare'+w+'.png'});ok(await pg.locator('.which [data-pick]').count()==3,w+': All characters or one of two');
await cx.close()}
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));console.log(errs.slice(0,5));process.exit(1)});
