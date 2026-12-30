const fs=require('fs');let src=fs.readFileSync(__dirname+'/join.js','utf8');
src=src.slice(0,src.indexOf("console.log('errors'"));
src=src.replace("const host=await open('');","const host=await open('');await host.evaluate(()=>{localStorage.clear();localStorage.setItem('ew_stats',JSON.stringify({runs:1,waves:5,kills:11000,bosses:0,best:{}}))});await host.reload();");
src+=`
await wait(2500);
console.log('host players',JSON.stringify(await host.evaluate(()=>Object.values(__t.G.p).map(p=>[p.name,p.tt,p.cp]))));
await host.evaluate(()=>{__t.G.elk=10;const q=Object.values(__t.G.p).find(q=>q.id!='h');q.sr=5});await wait(1200);
console.log('joiner banner',await two.textContent('#earned'),JSON.stringify(await two.evaluate(()=>JSON.parse(localStorage.getItem('ew_ach')).c)));
// the joiner forges at the stall during a vendor round
await host.evaluate(()=>{const G=__t.G,q=Object.values(G.p).find(q=>q.id!='h');G.shopT=40;G.en=[];G.pend=[];q.x=0;q.z=8;Object.assign(q.inv.mats,{d1:20,iron:20});q.gold=900;q.inv.ir;q.ir++});await wait(1500);
await two.evaluate(()=>localStorage.setItem('ew_stalls','{"Rune Forge":1,"Apothecary":1,"Smithy":1}'));await two.click('#talk');await two.click('[data-ftab=forge]');await two.click('[data-forge]');await wait(1500);
console.log('joiner forged',JSON.stringify(await host.evaluate(()=>{const q=Object.values(__t.G.p).find(q=>q.id!='h');return[q.eq.w&&q.eq.w.name,q.gold,q.inv.mats.d1]})),await two.textContent('#shop'));
console.log('errors',errs.slice(0,4));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});`;
src=src.replace("await host.click('#multi');","await host.evaluate(()=>localStorage.setItem('ew_ach',JSON.stringify({c:{},pages:[],safe:[],heroes:[],flags:{},got:{},titles:['slayer'],unseen:[],title:'slayer',form:0,cape:0})));await host.reload();await host.waitForSelector('#story');await host.click('#multi');");
fs.writeFileSync(__dirname+'/cooprun.js',src);require('./cooprun.js');
