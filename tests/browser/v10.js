// Locked rewards in the class and pet pickers, and swiping the story chapters
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:720,height:340},hasTouch:true}),p=await ctx.newPage();globalThis.errs=[];const errs=globalThis.errs;p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
const wait=ms=>p.waitForTimeout(ms),shot=async n=>{await wait(500);await p.screenshot({path:n+'.png'})};
const cdp=await ctx.newCDPSession(p);
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ew_stalls','{"Rune Forge":1,"Apothecary":1,"Smithy":1}');__t.save('name','Kab')});await p.reload();await p.waitForSelector('#story');
// locked rewards
await p.evaluate(()=>__t.character());console.log('class pickers',await p.locator('.pheroes').count());await p.click('[data-tab=pet]');console.log('pet locked',await p.locator('.popt:disabled').count());await p.click('#back');await p.evaluate(()=>__t.menu());
// story with a saved game part way through: swipe the chapters
await p.evaluate(()=>{const st={};__t.save('story',{level:'ashfall',reach:0,phase:'talk',step:0,camp:-1,flags:{},deaths:0,p:{c:'knight',lv:3,xp:0,gold:900,pot:2,g:{w:0,a:0,t:0},gn:{},b:{},x:0,z:0,in:{}}})});
await p.click('#story');await p.click('.hcard.main .hsel');await p.waitForSelector('.cmap');await shot('x_map');
const left=()=>p.evaluate(()=>Math.round(document.querySelector('.chaps').scrollLeft));
const swipe=async(sel,dist)=>{const r=await p.locator(sel).first().boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dist*i/10,y}]});await wait(16)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(900)};
const a=await left();await swipe('.chap .node',-240);const c=await left();console.log('swipe from a stage button: scroll',a,'->',c,'dot',await p.evaluate(()=>[...document.querySelectorAll('.cdot')].findIndex(d=>d.classList.contains('on'))));
await swipe('.chaps',240);console.log('swipe back ->',await left());
await p.click('.cnav[data-step="1"]');await wait(700);console.log('arrow ->',await left());await p.click('.cdot[data-chap="4"]');await wait(900);console.log('dot 5 ->',await left());await shot('x_map5');
// forge in the story
await p.click('.cnav[data-step="-1"]');await wait(300);await p.click('#cont');await wait(900);
for(let i=0;i<3;i++){if(await p.$('.cine,#cine:not(.hide)'))await p.keyboard.press('Escape');await wait(200)}
const near=name=>p.evaluate(()=>{const G=__t.G,pl=G.p.me,L=G.L;const s=L.shops[2];pl.x=s.x;pl.z=s.z+1});
await near();await p.evaluate(()=>{const pl=__t.G.p.me;Object.assign(pl.inv.mats,{d0:12,d1:40,d2:40,d3:40,iron:60,bone:60,gem:20,core:10});pl.gold=5000;pl.ir++});
await wait(600);console.log('talk button',await p.textContent('#talk'));await p.click('#talk');await p.waitForSelector('#shop.rune');await shot('x_forge_e');
await p.click('[data-ftab=forge]');await p.click('[data-rar="2"]');await p.click('[data-design="1"]');await shot('x_forge_f');
const get=()=>p.evaluate(()=>{const q=__t.G.p.me;return JSON.stringify({w:q.eq.w&&q.eq.w.name,g:q.g.w,gold:q.gold,d2:q.inv.mats.d2})});
console.log('before',await get());await p.click('[data-forge]');await wait(500);console.log('forged',await get());
await p.click('[data-ftab=enhance]');await p.click('[data-enhance=w]');await wait(500);console.log('enhanced',await get());await shot('x_forge_e2');
await p.click('[data-ftab=refine]');await p.click('[data-refine="0"]');await wait(400);console.log('refined',await p.evaluate(()=>JSON.stringify(__t.G.p.me.inv.mats)));await p.click('#shut');
// bag shows materials
await p.keyboard.press('i');await wait(400);await p.click('#inv [data-tab=m]');await shot('x_bag');console.log('misc cells',await p.locator('#inv .cell:not(.none)').count());await p.click('#ix');
// other stalls keep their own look
for(const i of[0,1]){await p.evaluate(i=>{const G=__t.G,s=G.L.shops[i];G.p.me.x=s.x;G.p.me.z=s.z},i);await wait(500);await p.click('#talk');await shot('x_shop'+i);console.log('shop',await p.getAttribute('#shop','class'),await p.textContent('#shop h2'));await p.click('#shut')}
// every Heroic star
await p.evaluate(()=>__t.menu());await p.evaluate(()=>{const ids=['ashfall'];const s={};window.__ids=null});
await p.evaluate(ids=>{const s={};for(const id of ids){s[id]=3;s['h:'+id]=3}__t.save('stars',s)},require('./ids.json'));
await p.reload();await p.waitForSelector('#editMe');await p.evaluate(()=>__t.character());console.log('class picker on a hero profile',await p.locator('.pheroes').count());
await p.click('[data-tab=pet]');console.log('pet options open',await p.locator('.popt:not(:disabled)').count());await shot('x_prof');await p.click('#pdone');await p.click('#back');console.log('plate',await p.textContent('#plate'));
await p.evaluate(()=>{__t.me.c='';__t.me.name='Kab';__t.heroStep('story')});await wait(300);await shot('x_pick');console.log('pick cards',await p.locator('.faces .card').count());
// survival with the Reaver and the pet
await p.evaluate(()=>{__t.me.c='reaver';__t.start('wave',{me:__t.me})});await wait(900);
console.log('survival',await p.evaluate(()=>{const q=__t.G.p.me;return q.c+' pet='+q.pt+' hp='+q.mhp}));
await p.evaluate(()=>{const G=__t.G,q=G.p.me;q.x=0;q.z=0;G.drops.push({id:999,x:3.5,z:0,slot:'m',m:'iron',r:0,life:40,c:q.c,v:0})});await wait(500);
console.log('pet fetched',await p.evaluate(()=>!__t.G.drops.some(d=>d.id==999)&&__t.G.p.me.inv.mats.iron));
await p.keyboard.down('j');await wait(1500);await p.keyboard.up('j');for(const k of['1','2','3'])await p.keyboard.press(k);await wait(5000);
console.log('fight ok, wave',await p.evaluate(()=>__t.G.wave));
console.log('errors',errs.slice(0,6));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));console.log(errs.slice(0,6));process.exit(1)});
