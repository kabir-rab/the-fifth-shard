// A boss core in co-op: every player takes one, nobody takes two, and it waits until all have theirs
const fs=require('fs');let src=fs.readFileSync(__dirname+'/join.js','utf8');
src=src.slice(0,src.indexOf("console.log('errors'"));
src+=`
await wait(2500);
const core=()=>host.evaluate(()=>{const G=__t.G,d=G.drops.find(d=>d.m=='core');return{there:!!d,had:d?.had.length,cores:Object.values(G.p).map(q=>q.inv.mats.core||0)}});
const put=(who,x,z)=>host.evaluate(([who,x,z])=>{const q=Object.values(__t.G.p).find(q=>(q.id=='h')==(who=='h'));q.x=x;q.z=z;q.hp=q.mhp;q.down=false},[who,x,z]);
const say=(ok,what)=>console.log(ok?'ok  ':'FAIL',what);
await host.evaluate(()=>{const G=__t.G;G.en=[];G.pend=[];G.timer=999;G.drops=[{id:9001,x:0,z:0,slot:'m',m:'core',r:0,v:0,life:1e9,had:[]}]});
await put('j',8,8);await put('h',0,0);await wait(900);let r=await core();
say(r.there&&r.had==1&&r.cores.join()=='1,0','the host takes one and it stays for the other: '+JSON.stringify(r));
await wait(900);r=await core();say(r.cores.join()=='1,0','standing on it does not give a second: '+JSON.stringify(r));
await put('h',-8,-8);await put('j',0,0);await wait(900);r=await core();
say(!r.there&&r.cores.join()=='1,1','the other takes theirs and it goes: '+JSON.stringify(r));
console.log('errors',errs.slice(0,4));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});`;
fs.writeFileSync(__dirname+'/bosscorerun.js',src);require('./bosscorerun.js');
