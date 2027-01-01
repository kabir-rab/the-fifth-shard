// What a guest in co-op relies on, over a slow line: switching roles as the Paragon, reward cards that go away
// when tapped and stay away, and the Paragon's Second Wind
const fs=require('fs');let src=fs.readFileSync(__dirname+'/join.js','utf8');
src=src.slice(0,src.indexOf("console.log('errors'"));
// what the guest sends can be held up, or lost
const relay="for(const p of pages)await p.evaluate(m=>window.__in(m),m).catch(()=>{})";
if(!src.includes(relay))throw Error('join.js relay changed');
src=src.replace(relay,"if(m.k=='data'&&m.d?.t=='in'){if(global.lose&&m.d.q?.length)return;await new Promise(r=>setTimeout(r,global.lag||0))}"+relay);
src+=`
const say=(ok,what)=>console.log(ok?'ok  ':'FAIL',what);
const guest=f=>host.evaluate(f);
await guest(()=>{const G=__t.G;G.timer=999;G.en=[];G.pend=[];const q=Object.values(G.p).find(q=>q.id!='h');Object.assign(q,{ms:1,sw:0,cdk:{}})});await wait(800);
global.lag=500;
await two.dispatchEvent('#shiftB','pointerdown');await two.dispatchEvent('#forms [data-f="1"]','pointerdown');await wait(1500);
say(await guest(()=>Object.values(__t.G.p).find(q=>q.id!='h').c)=='ranger','a guest Paragon switches role');
// the cards: watch them for a while after the tap
const offer=()=>guest(()=>{const G=__t.G;G.timer=999;G.en=[];G.pend=[];const q=Object.values(G.p).find(q=>q.id!='h');q.pk={};q.offer=[0,1,2];q.offerT=10});
const shown=()=>two.evaluate(()=>!document.querySelector('#perks').classList.contains('hide'));
const picks=()=>guest(()=>Object.values(Object.values(__t.G.p).find(q=>q.id!='h').pk||{}).reduce((a,b)=>a+b,0));
await offer();await two.waitForSelector('#perks [data-perk="1"]',{state:'visible',timeout:5000});
await two.click('#perks [data-perk="1"]');
let back=0;for(let n=0;n<50;n++){await wait(30);if(await shown())back++}
say(back==0,'picked cards stay away while the host hears of it ('+back+' sightings)');
say(await picks()==1,'and the host takes the pick, once');
// a tap that never arrives: the cards must come back
global.lag=0;await offer();await two.waitForSelector('#perks [data-perk="1"]',{state:'visible',timeout:5000});
global.lose=true;await two.click('#perks [data-perk="1"]');await wait(300);const gone=!await shown();await wait(3600);
say(gone&&await shown(),'a lost tap brings the cards back');global.lose=false;
await two.click('#perks [data-perk="1"]');await wait(900);say(await picks()==1&&!await shown(),'and they can be picked again');
// Second Wind, after the cooldown has been running
const hit=()=>guest(()=>{const G=__t.G,q=Object.values(G.p).find(q=>q.id!='h');G.haz.push({x:q.x,z:q.z,r:1,t:0,dmg:1e9})});
await guest(()=>{const G=__t.G,q=Object.values(G.p).find(q=>q.id!='h'),h=G.p.h;h.x=q.x+12;q.u=8;q.sh=0});await wait(300);
await hit();await wait(500);
say(await guest(()=>{const q=Object.values(__t.G.p).find(q=>q.id!='h');return!q.down&&q.hp>0}),'Second Wind saves a Paragon');
await guest(()=>{Object.values(__t.G.p).find(q=>q.id!='h').sh=0});await hit();await wait(500);
say(await guest(()=>Object.values(__t.G.p).find(q=>q.id!='h').down),'but only once');
console.log('errors',errs.slice(0,4));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});`;
fs.writeFileSync(__dirname+'/guestrun.js',src);require('./guestrun.js');
