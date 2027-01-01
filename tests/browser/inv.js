// The bag in a story: pick up, auto equip, stack, and speak to a vendor
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:340}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
await p.evaluate(()=>{localStorage.clear();__t.me.name='Kab';__t.me.c='knight';__t.start('story',{me:__t.me});document.querySelector('#dlg').classList.add('hide')});
await p.waitForTimeout(500);
const drop=(slot,r,v=0)=>p.evaluate(([slot,r,v])=>{const me=__t.G.p.me;__t.G.drops.push({x:me.x,z:me.z,slot,r,v,id:Math.random()})},[slot,r,v]);
for(const d of [['w',2,1],['w',0],['w',0],['w',0],['a',1],['a',0],['t',3],['t',0],['t',0]]){await drop(...d);await p.waitForTimeout(200)}
const state=()=>p.evaluate(()=>{const m=__t.G.p.me;return{g:m.g,eq:Object.fromEntries(Object.entries(m.eq).map(([k,v])=>[k,v&&v.name+' '+v.val])),bag:m.inv.items.map(i=>i.name+' '+i.val+' x'+i.n),dust:m.inv.dust,gold:m.gold,opt:m.opt,cp:__t.load('story')?.p?.inv?.items.length}});
console.log(JSON.stringify(await state()));
const shot=async n=>{await p.waitForTimeout(500);await p.screenshot({path:n+'.png'})};
await p.click('#invB');await shot('inv_w');
await p.click('.grid .cell:nth-child(2)');await shot('inv_pick');
await p.click('[data-do=equip]');await p.waitForTimeout(200);console.log('equip',JSON.stringify(await state()));
await p.click('.grid .cell:nth-child(2)');await p.click('[data-do=one]');await p.waitForTimeout(200);
if(await p.$('.bag [data-do=one]')&&(await p.textContent('.bag [data-do=one]')).includes('again'))await p.click('[data-do=one]');
await p.click('[data-do=best]');await p.waitForTimeout(200);console.log('destroy+best',JSON.stringify(await state()));
await p.click('[data-opt="1"]');await p.click('[data-tab=m]');await shot('inv_m');
await p.click('#ix');await p.waitForTimeout(300);console.log('closed',JSON.stringify(await state()));
await p.click('#bagB');await shot('inv_char');await p.click('#sa');await shot('inv_a');await p.click('#ix');
await p.evaluate(()=>{const m=__t.G.p.me;m.x=999});
// stand by a vendor and speak to them
const sold=await p.evaluate(async()=>{const m=__t.G.p.me;return{lv:__t.G.lv.id}});
console.log(JSON.stringify(sold));
// reload from the save
await p.evaluate(()=>{const cp=__t.load('story');__t.menu();__t.start('story',{me:__t.me});__t.enterStage(cp);document.querySelector('#dlg').classList.add('hide')});await p.waitForTimeout(500);
console.log('loaded',JSON.stringify(await state()));
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)});
