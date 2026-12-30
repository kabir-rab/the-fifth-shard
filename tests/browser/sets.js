// Class sets: drops picked up, what each bonus does in a fight, and what the bag and character screen say
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
const cx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(600);
// a hero of a class in a quiet arena, with one foe far away so no new wave comes
const start=async c=>{await ev(c=>{__t.menu();__t.me.c=c;__t.start('wave',{me:__t.me});
  window.foe=(x,z,hp=1e5,more)=>{const p=__t.G.p.me,e={id:++window.n,k:0,x:p.x+x,z:p.z+z,r:0,hp,mhp:hp,cd:1e9,slow:0,burn:0,tele:0,n:0,atk:0,dmg:10,sp:0,name:'',idle:false,...more};__t.G.en.push(e);return e};window.n=9000},c);
  await wait(500);await ev(()=>{const G=__t.G;G.pend=[];G.en=[];G.timer=1e9;G.wave=1;window.foe(15,15)})};
const wear=async(n,cls)=>{for(const k of ['w','a','t','h'].slice(0,n)){await ev(([k,cls])=>{const G=__t.G,p=G.p.me;G.drops.push({x:p.x,z:p.z,slot:k,r:3,v:0,set:cls,id:++window.n,life:40})},[k,cls]);await wait(150)}};
const skill=async i=>{await ev(i=>{const p=__t.G.p.me;p.cd=[0,0,0,0];p.in.q.push(i)},i);await wait(120)};

await start('knight');
await skill(1);let sh=await ev(()=>__t.G.p.me.sh);ok(sh>3&&sh<=4,'Bulwark without the set '+sh);
await wear(2,'knight');
ok(await ev(()=>{const p=__t.G.p.me;return p.st=='wa'&&p.eq.w.name=='Dawnwarden Blade'&&p.eq.w.r==3&&p.eq.a.name=='Dawnwarden Plate'}),'two pieces picked up and worn');
await skill(1);sh=await ev(()=>__t.G.p.me.sh);ok(sh>5,'Bulwark lasts half as long again '+sh);
await wear(4,'knight');await ev(()=>{__t.G.p.me.sh=60;__t.G.en.push();window.hit=window.foe(1,0,1e5,{cd:0})});await wait(500);
ok(await ev(()=>window.hit.hp<window.hit.mhp),'the shield throws a hit back');

await start('ranger');await wear(2,'ranger');await ev(()=>{__t.G.shots=[];const p=__t.G.p.me;p.cd=[0,0,0,0];p.in.q.push(0)});await wait(100);
let n=await ev(()=>__t.G.shots.length);ok(n==10,'Volley fires ten arrows '+n);
await wear(4,'ranger');await skill(1);ok(await ev(()=>__t.G.zones.some(f=>f.trap)),'Roll leaves a trap');
await ev(()=>{const f=__t.G.zones.find(f=>f.trap);window.hit=window.foe(0,0);window.hit.x=f.x;window.hit.z=f.z});await wait(500);
ok(await ev(()=>window.hit.slow>0&&window.hit.hp<window.hit.mhp&&!__t.G.zones.some(f=>f.trap)),'the trap freezes and is spent');

await start('mage');await wear(4,'mage');await ev(()=>{__t.G.p.me.mc=0;window.counts=[]});
for(let i=0;i<3;i++){await ev(()=>{__t.G.zones=[]});await skill(0);await ev(()=>window.counts.push([__t.G.zones.length,+(__t.G.zones[0]?.wide||0).toFixed(2)]))}
const m=await ev(()=>JSON.stringify(window.counts));ok(m=='[[1,1.14],[1,1.14],[3,1.14]]','Meteor is wider, and every third falls three times '+m);

await start('rogue');const before=await ev(()=>__t.G.p.me.mhp);await wear(4,'rogue');
await ev(()=>{const r=Math.random;Math.random=()=>0;window.undo=()=>Math.random=r;const p=__t.G.p.me;window.foe(Math.sin(p.r)*6,Math.cos(p.r)*6,1);p.cd=[0,0,0,0];p.in.q.push(0)});await wait(150);
let cd=await ev(()=>{window.undo();return __t.G.p.me.cd[0]});ok(cd==0,'a critical kill resets Shadow step '+cd);
ok((await ev(()=>__t.G.p.me.st))=='wath','all four worn');

await start('reaver');await wear(2,'reaver');await ev(()=>{const p=__t.G.p.me;p.hp=20;window.foe(2,0);window.foe(-2,0)});await skill(0);
let hp=await ev(()=>{const p=__t.G.p.me;return(p.hp-20)/p.mhp});ok(Math.abs(hp-.08)<.001,'Whirlwind heals for two foes '+hp);
await wear(4,'reaver');await ev(()=>{const p=__t.G.p.me;p.fr=.5;window.foe(1,0,1);p.cd=[0,0,0,0];p.in.q.push(0)});await wait(120);
let fr=await ev(()=>__t.G.p.me.fr);ok(fr>3,'a kill keeps Blood rage going '+fr);

await start('showoff');await wear(4,'showoff');await ev(()=>{const p=__t.G.p.me;p.sw=0;window.hit=window.foe(2,0);p.in.q.push(42)});await wait(200);
ok(await ev(()=>__t.G.p.me.c=='mage'&&window.hit.hp<window.hit.mhp&&__t.G.p.me.st=='wath'),'changing form bursts, and the set stays on');

// another class's piece walked over in a solo game becomes your own
await start('knight');await wear(1,'mage');ok(await ev(()=>__t.G.p.me.eq.w.set=='knight'),'a stray piece takes the finder\'s class');
await wear(3,'knight');await ev(()=>{const p=__t.G.p.me;p.inv.items.push({k:'w',r:3,v:0,c:'knight',val:5,name:'Dawnwarden Blade',set:'knight',n:2});p.ir++});
await pg.click('#bagB');await wait(500);
let t=await pg.textContent('#rec');ok(t.includes('Dawnwarden set · 3/4 worn')&&t.includes('Bulwark lasts 50% longer'),'character screen: '+t.slice(0,60));
ok((await pg.textContent('#sw')).includes('Dawnwarden weapon'),'the slot names the set');
await pg.screenshot({path:'sets-char.png'});
await pg.click('#sw');await wait(500);ok(await pg.locator('.cell.setp').count()>=2,'set pieces glow in the bag');
t=await pg.textContent('.bag aside');ok(t.includes('set piece · wearing')&&t.includes('3/4 worn')&&t.includes('thrown back'),'bag: '+t.slice(0,80));
await pg.screenshot({path:'sets-bag.png'});
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
