// Hero slots: the old save becomes the first hero; four slots, each with its own story; icons; delete; looks
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(500);
// an old save: a mage part way through the story
await ev(()=>{__t.save('name','Kab');__t.save('getNo',1);__t.save('face',[1,1,1,0,0,0]);__t.me.name='Kab';__t.me.c='mage';__t.start('story',{me:__t.me})});await wait(900);
await ev(()=>{const s=__t.load('heroes');const st=__t.load('story_'+s.active);st.p.lv=9;localStorage.clear();__t.save('name','Kab');__t.save('getNo',1);__t.save('face',[1,1,1,0,0,0]);__t.save('story',st);__t.menu()});await wait(800);
ok((await pg.textContent('.tiles')).includes('Continue: stage 1'),w+': the Story card offers to continue');
await pg.click('#story');await wait(900);
ok(await pg.locator('.hcard').count()==1&&await pg.locator('.hnew').count()==3,w+': the old save is the first of four slots');
ok((await pg.textContent('.hcard')).includes('Level 9'),w+': with its level');
// a second mage, who starts fresh
await pg.locator('.hnew').first().click();await wait(600);
await pg.click('.hpick [data-k="mage"]');await pg.fill('#alias','Vex');await pg.click('#next');await wait(700);
ok(await pg.$('.creator'),w+': a new hero gets a face of their own');
await pg.click('#crandom');await pg.click('#csave');await wait(900);
let cards=await pg.locator('.hcard').allTextContents();
ok(cards.length==2&&cards[1].includes('Vex')&&cards[1].includes('New'),w+': two mages, the new one new');
// a boss hero is offered only once won, so the rest of the slots use open classes
for(const[k,n]of[['knight','Ann'],['rogue','Bo']]){await pg.locator('.hnew').first().click();await wait(400);await pg.click(`.hpick [data-k="${k}"]`);await pg.fill('#alias',n);await pg.click('#next');await wait(500);await pg.click('#csave');await wait(700)}
ok(await pg.locator('.hcard').count()==4&&await pg.locator('.hnew').count()==0,w+': four at most');
await pg.screenshot({path:'heroes'+w+'.png'});
const fit=await ev(()=>[...document.querySelectorAll('.hacts button,#back')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.width>=36}));
ok(fit,w+': every icon is on screen');
// default
await pg.locator('.hcard').nth(2).locator('[data-do="star"]').click();await wait(500);
await pg.click('#back');await wait(600);
ok((await pg.textContent('.plate')).includes('Ann'),w+': the default hero is on the menu');
// playing the new mage does not touch the first
await pg.click('#story');await wait(500);await pg.locator('.hcard').nth(1).locator(' .hsel').click();await wait(600);
await pg.click('#tskip');await wait(900);
let r=await ev(()=>{const s=__t.load('heroes'),p=Object.values(__t.G.p)[0];return{name:p.name,c:p.c,lv:p.lv,active:s.active}});
ok(r.name=='Vex'&&r.c=='mage'&&r.lv==1,w+': the new hero starts at level 1 under their own name');
await ev(()=>__t.menu());await wait(600);
ok(await ev(()=>__t.load('story_h1').p.lv)==9,w+': the first hero keeps their level');
// Endless only after that hero's own story
await pg.click('#story');await wait(500);await pg.locator('.hcard').nth(1).locator(' .hsel').click();await wait(600);
ok(await pg.$('#endB.locked'),w+': the Endless World is locked until this hero finishes');
await ev(()=>{const s=__t.load('heroes');s.list.find(h=>h.id==s.active).done=1;__t.save('heroes',s)});await pg.click('#back');await wait(300);await pg.locator('.hcard').nth(1).locator(' .hsel').click();await wait(600);
ok(await pg.$('#endB:not(.locked)'),w+': and open once they have');
await pg.click('#back');await wait(500);
// survival wears the look of the hero of that class
await pg.click('#back');await wait(500);await pg.click('#solo');await wait(500);await pg.locator('.pk .ph',{hasText:'Bo'}).click();await pg.click('.hpick [data-k="rogue"]');await pg.click('#next');await wait(500);
ok(await ev(()=>{const s=__t.load('heroes');return s.list.find(h=>h.id==s.active).name})=='Bo',w+': survival plays with the hero picked');
await ev(()=>__t.menu());await wait(500);
// editing
await pg.click('#editMe');await wait(500);await pg.locator('.hcard').nth(0).locator('[data-do="edit"]').click();await wait(700);
ok(await pg.$('.prof')&&!await pg.$('.pheroes')&&await pg.$('#hname'),w+': editing shows that hero, with no class picker');
await pg.screenshot({path:'heroedit'+w+'.png'});
await pg.click('#back');await wait(500);
// delete asks for the name
await pg.locator('.hcard').nth(1).locator('[data-do="remove"]').click();await wait(300);
ok(await pg.locator('#hdel').isDisabled(),w+': delete waits for the name');
await pg.screenshot({path:'herodel'+w+'.png'});
await pg.fill('#hname','vex');await pg.click('#hdel');await wait(600);
ok(await pg.locator('.hcard').count()==3&&await pg.locator('.hnew').count()==1&&await ev(()=>!__t.load('story_h2')),w+': the hero and their save are gone');
await cx.close()}
console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)});
