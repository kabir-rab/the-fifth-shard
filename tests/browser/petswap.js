// Changing pet in a run: out of a fight only, twice a stage, saved with the run, and decided by the host in co-op
const{chromium}=require('playwright');
const fs=require('fs'),FAKE=fs.readFileSync(__dirname+'/join.js','utf8').match(/const FAKE=`([\s\S]*?)`;/)[1];
// the built game, with the pet calls let out so that they can be driven without the screen's buttons
for(const[from,to,page,out]of[['run.js','petswaprun.js','index.html','petswap.html'],['runj.js','petswaprunj.js','join.html','petswapj.html']]){
  fs.writeFileSync(__dirname+'/'+to,fs.readFileSync(__dirname+'/'+from,'utf8')+'\n;window.__pets={pick:pickPet,swap:petSwap,damage,bossDown,views,input};');
  fs.writeFileSync(__dirname+'/'+out,fs.readFileSync(__dirname+'/'+page,'utf8').replace('src="'+from+'"','src="'+to+'"'))}
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
const ACH={got:{hoard:1,snap:1,reaver:1},pet:2,petNames:{3:'Pecky',4:'Bruno'}};
const seed=a=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');localStorage.setItem('ew_ach',JSON.stringify(a))};
(async()=>{const b=await chromium.launch(),errs=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
{ // ---- solo ----
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const t=(f,a)=>pg.evaluate(f,a);
await pg.goto('file://'+__dirname+'/petswap.html');await wait(700);await t(seed,ACH);await pg.reload();await wait(800);
const me=()=>t(()=>{const p=__t.V.p.find(p=>p.id=='me'),s=__pets.swap(p);return{pt:p.pt,pn:p.pn,left:s.left,why:s.why,pets:s.pets,saved:(h=>h?h.list.find(x=>x.id==h.active).pet:JSON.parse(localStorage.getItem('ew_ach')).pet)(JSON.parse(localStorage.getItem('ew_heroes')))}});
const pick=async id=>{await t(i=>__pets.pick(i),id);return me()};
const calm=()=>t(()=>{const G=__t.G;G.en=[];G.pend=[];G.haz=[];G.p.me.hurtT=0});
await t(()=>{__t.me.c='knight';__t.heroStep('story')});await wait(300);await pg.click('#next');await wait(300);await pg.click('#tskip');await wait(900);
await calm();await pg.click('#bagB');await wait(400);
let s=await me();
ok(s.pt==2&&s.left==2&&s.why=='','two changes to start '+[s.pt,s.left,s.why]);
ok(s.pets.map(q=>q.id).join()=='1,2,3,4,5,6'&&s.pets.filter(q=>q.open).map(q=>q.id).join()=='2,3,4'&&s.pets.filter(q=>q.on).map(q=>q.id).join()=='2'&&s.pets[1].name=='Hoard Drake'&&s.pets[1].color[0]=='#','every pet listed, with which are won and on '+JSON.stringify(s.pets[1]));
s=await pick(2);ok(s.left==2,'the pet already there costs nothing');
s=await pick(1);ok(s.pt==2&&s.left==2,'a locked pet cannot be chosen');
s=await pick(3);ok(s.pt==3&&s.pn=='Pecky'&&s.left==1&&s.saved==3,'changed while paused, name follows, choice saved '+[s.pt,s.pn,s.left,s.saved]);
await wait(300);
let v=await t(()=>[...__pets.views.keys()].filter(k=>k.startsWith('pet')));
ok(v.join()=='petme-3Pecky','the pet on the road is the new one '+v);
ok((await pg.textContent('#cpet')).includes('Pecky'),'the screen redraws');
ok(await t(()=>{const q=__t.load('story').p;return q.psw.n==1&&q.pt==3}),'the change is in the save at once');
await t(()=>{const G=__t.G,p=G.p.me;G.en.push({id:999,k:0,x:p.x+8,z:p.z,hp:10,mhp:10,idle:true,cd:9,slow:0,sp:0,dmg:0,n:0})});await wait(200);
s=await me();ok(s.why=='combat'&&s.left==1,'a foe close by stops it');s=await pick(4);ok(s.pt==3,'and nothing changes');
await calm();await t(()=>__pets.damage(__t.G.p.me,1));await wait(600);
ok((await me()).why=='combat'&&await t(()=>__t.G.p.me.hurtT==5),'a hit stops it, and the wait does not run while paused');
await pg.click('#cx');await wait(700);ok(await t(()=>__t.G.p.me.hurtT<5),'the wait runs in play');
await t(()=>{__t.G.p.me.hurtT=.2});await wait(900);ok((await me()).why=='','calm again after 5 seconds');
await pg.click('#bagB');await wait(300); // paused, so that going down does not end the story
await t(()=>{__t.G.p.me.down=true});await wait(200);ok((await me()).why=='combat','a downed hero cannot');await t(()=>{__t.G.p.me.down=false});await wait(200);
await calm();await wait(200);s=await pick(4);ok(s.pt==4&&s.pn=='Bruno'&&s.left==0&&s.why=='spent','second change, then none left '+[s.pt,s.pn,s.left,s.why,JSON.stringify(s.pets.filter(q=>q.open).map(q=>q.id))]);
s=await pick(2);ok(s.pt==4,'a third is refused');
await t(()=>{__t.menu()});await wait(500);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(400);await pg.click('#cont');await wait(900);
s=await me();ok(s.pt==4&&s.left==0,'leaving and carrying on does not give them back '+[s.pt,s.left]);
await t(()=>{__t.G.stage=0;__t.enterStage(__t.load('story'))});await wait(400);ok((await me()).left==0,'nor does trying the stage again');
await t(()=>{__t.G.stage++;__t.G.camp=-1;__t.enterStage()});await wait(400);ok((await me()).left==2,'the next stage starts afresh');
await calm();await pick(3);ok((await me()).left==1,'one used on stage 2');
// the Endless World keeps its own count, with the run
await t(()=>{__t.save('beaten',1);__t.menu()});await wait(500);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(400);await pg.click('#endB');await wait(900);
await calm();await wait(200);ok((await me()).left==2,'a new map has two');await pick(2);await calm();s=await pick(4);ok(s.left==0,'both used in the Endless World');
ok(await t(()=>__t.load('endless').run.psw.n==2&&__t.load('story').p.psw.n==1),'saved with the run, and the story count is left alone');
await t(()=>{__t.menu()});await wait(500);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(400);await pg.click('#endB');await wait(900);
ok((await me()).left==0,'leaving the run does not give them back');
await calm();await t(()=>__pets.bossDown());await wait(400);ok((await me()).left==2,'the next map starts afresh');
await t(()=>{__t.menu()});await wait(500);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(400);await pg.click('#cont');await wait(900);
ok((await me()).left==1,'back in the story, its count is as it was');
// Survival: ten waves at a time
await t(()=>{__t.menu();__t.me.c='knight';__t.start('wave',{me:__t.me});window.__calm=setInterval(()=>{const G=__t.G;if(G){G.en=[];G.pend=[];G.timer=3}},30)});await wait(600);
await t(()=>{__t.G.wave=1});await wait(200);await pick(2);await wait(100);await pick(3);
await t(()=>{__t.G.wave=10});await wait(200);ok((await me()).left==0,'still the same ten waves at wave 10');
await t(()=>{__t.G.wave=11});await wait(200);ok((await me()).left==2,'wave 11 starts afresh');
await t(()=>{clearInterval(window.__calm);__t.menu()});await pg.close()}
{ // ---- co-op ----
const ctx=await b.newContext({viewport:{width:780,height:360}}),pages=[];
await ctx.exposeBinding('relay',async(_,m)=>{for(const p of pages)await p.evaluate(m=>window.__in(m),m).catch(()=>{})});await ctx.addInitScript(FAKE);
const open=async(q,a)=>{const p=await ctx.newPage();pages.push(p);p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/petswapj.html'+q);await wait(400);return p};
const host=await open('?t');await host.evaluate(seed,ACH);await host.reload();await host.waitForSelector('#story');
await host.evaluate(()=>__t.hero());await host.click('#multi');await host.click('#hostG');await host.click('[data-k=knight]');await host.click('#next');await wait(700);
const room=await host.evaluate(()=>window.__peer.id);
// the two tabs share storage, so the friend's own choices are put there as they join
const hs=await host.evaluate(()=>localStorage.getItem('ew_heroes'));await host.evaluate(seed,{got:{snap:1,reaver:1},pet:3,petNames:{3:'Caw',4:'Teddy'}});
await host.evaluate(v=>{const h=JSON.parse(v);h.list.forEach(x=>x.pet=3);localStorage.setItem('ew_heroes',JSON.stringify(h))},hs);
const two=await open('?join='+room);await wait(1200);await two.fill('#alias','Sam');await two.click('[data-k=mage]');await two.click('#next');await wait(800);
await two.click('#ready');await wait(600);await host.click('#go');await wait(900);
await host.evaluate(()=>{setInterval(()=>{const G=__t.G;if(G&&!window.__fight){G.en=[];G.pend=[];G.haz=[];G.timer=3}},30)});await wait(900);
const theirs=()=>two.evaluate(()=>{const p=__t.V.p.find(p=>p.id!='h'),s=__pets.swap(p);return{pt:p.pt,pn:p.pn,left:s.left,why:s.why,open:s.pets.filter(q=>q.open).map(q=>q.id).join(),saved:(h=>h?h.list.find(x=>x.id==h.active).pet:JSON.parse(localStorage.getItem('ew_ach')).pet)(JSON.parse(localStorage.getItem('ew_heroes')))}});
const hosted=()=>host.evaluate(()=>{const p=Object.values(__t.G.p).find(p=>p.id!='h');return{pt:p.pt,pn:p.pn,n:p.psw?.n|0}});
let s=await theirs();ok(s.pt==3&&s.left==2&&s.why==''&&s.open=='3,4','the friend sees their own two changes '+JSON.stringify(s));
await two.evaluate(()=>__pets.pick(4));await wait(900);s=await theirs();let h=await hosted();
ok(h.pt==4&&h.pn=='Teddy'&&h.n==1,'the host makes the change '+JSON.stringify(h));
ok(s.pt==4&&s.pn=='Teddy'&&s.left==1&&s.saved==4,'and the friend sees it and keeps the choice '+JSON.stringify(s));
ok(await two.evaluate(()=>[...__pets.views.keys()].some(k=>k.endsWith('-4Teddy'))),'with the new pet drawn on their phone');
ok(await host.evaluate(()=>!__t.G.p.h.psw),'the host\'s own count is untouched');
await host.evaluate(()=>{window.__fight=1;const G=__t.G,p=Object.values(G.p).find(p=>p.id!='h');G.timer=999;G.en=[{id:999,k:0,x:p.x+5,z:p.z,hp:1e6,mhp:1e6,idle:true,cd:999,slow:0,sp:0,dmg:0,n:0}];G.pend=[]});await wait(600);
ok((await theirs()).why=='combat','the friend is told they are fighting');
await two.evaluate(()=>__pets.pick(3));await wait(500);ok((await hosted()).pt==4&&(await theirs()).saved==4,'their phone does not ask while fighting');
await two.evaluate(()=>__pets.input.q.push(['pet',3,'Caw']));await wait(600);ok((await hosted()).pt==4,'and the host refuses a request that arrives anyway');
await host.evaluate(()=>{window.__fight=0});await wait(600);
await two.evaluate(()=>__pets.pick(3));await wait(900);s=await theirs();ok(s.pt==3&&s.left==0&&s.why=='spent'&&s.saved==3,'second change, then spent '+JSON.stringify(s));
await two.evaluate(()=>__pets.pick(4));await wait(500);ok((await hosted()).pt==3,'no third');
await ctx.close()}
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
