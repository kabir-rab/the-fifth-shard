// The bag for a friend in co-op (builds on join.js)
const fs=require('fs');let src=fs.readFileSync(__dirname+'/join.js','utf8');
src=src.slice(0,src.indexOf("console.log('errors'"));
src+=`
await wait(500);
const view=()=>two.evaluate(()=>({txt:document.querySelector('#inv').innerText.replace(/\\s+/g,' ').slice(0,160),slots:[...document.querySelectorAll('.grid .cell img')].map(i=>i.alt)}));
const mine=()=>host.evaluate(()=>{const q=Object.values(__t.G.p).find(q=>q.id!='h');return{g:q.g,bag:q.inv.items.map(i=>i.name+' x'+i.n),mats:q.inv.mats,opt:q.opt,gold:q.gold}});
for(const [slot,r] of [['w',2],['w',0],['w',0],['w',1]]){await host.evaluate(([slot,r])=>{const q=Object.values(__t.G.p).find(q=>q.id!='h');__t.G.drops.push({x:q.x,z:q.z,slot,r,v:0,id:Math.random()})},[slot,r]);await wait(300)}
console.log('host has',JSON.stringify(await mine()));
await two.click('#invB');await wait(500);console.log('joiner sees',JSON.stringify(await view()));
await two.click('.grid .cell:nth-child(2)');await two.click('[data-do=equip]');await wait(600);console.log('after equip',JSON.stringify(await mine()));
await two.click('.grid .cell:nth-child(2)');await two.click('[data-do=one]');await wait(200);if((await two.textContent('[data-do=one]').catch(()=>'')).includes('again'))await two.click('[data-do=one]');await wait(600);console.log('after destroy',JSON.stringify(await mine()));
await two.click('[data-opt="1"]');await wait(600);console.log('after option',JSON.stringify((await mine()).opt),JSON.stringify(await view()));
await two.screenshot({path:'inv_join.png'});await two.click('#ix');
await host.evaluate(()=>{const q=Object.values(__t.G.p).find(q=>q.id!='h');__t.G.shopT=30;q.x=0;q.z=0});
console.log('shop',await two.evaluate(()=>!!__t.V.shop));
console.log('errors',errs.slice(0,4));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});`;
fs.writeFileSync(__dirname+'/inv2run.js',src);require('./inv2run.js');
