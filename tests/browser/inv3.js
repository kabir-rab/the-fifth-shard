// Vendors: buy an upgrade, open by key and close with Escape
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:340}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ew_stalls','{"Rune Forge":1,"Apothecary":1,"Smithy":1}');__t.me.name='Kab';__t.me.c='knight';__t.start('story',{me:__t.me});document.querySelector('#dlg').classList.add('hide')});
await p.waitForTimeout(500);
for(const d of [['w',2],['w',0],['w',0],['a',1],['a',0]]){await p.evaluate(([slot,r])=>{const m=__t.G.p.me;__t.G.drops.push({x:m.x,z:m.z,slot,r,v:0,id:Math.random()})},d);await p.waitForTimeout(200)}
const s=()=>p.evaluate(()=>{const m=__t.G.p.me;return{gold:m.gold,w:m.g.w,bag:m.inv.items.map(i=>i.name+' x'+i.n)}});
console.log('before',JSON.stringify(await s()));
await p.evaluate(()=>{const m=__t.G.p.me;const q=__t.G.L.shops[0];m.x=q.x;m.z=q.z});await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#talk').click());await p.waitForTimeout(400);
console.log('after vendor',JSON.stringify(await s()),await p.evaluate(()=>!document.querySelector('#shop').classList.contains('hide')));
await p.click('#shut');await p.evaluate(()=>{const m=__t.G.p.me,q=__t.G.L.shops[1];m.gold=500;m.x=q.x;m.z=q.z});await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#talk').click());await p.waitForTimeout(300);await p.click('[data-buy="1"]');await p.waitForTimeout(300);console.log('bought weapon upgrade',JSON.stringify(await s()));
await p.keyboard.press('i');await p.waitForTimeout(400);await p.screenshot({path:'inv_solo.png'});console.log('open by key',await p.evaluate(()=>!document.querySelector('#inv').classList.contains('hide')));
await p.keyboard.press('Escape');await p.waitForTimeout(300);console.log('closed by Escape',await p.evaluate(()=>document.querySelector('#inv').classList.contains('hide')));
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)});
