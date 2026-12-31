// Grabby the Mimic and the Endless World achievements
const {chromium}=require('playwright');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms),t=(f,a)=>pg.evaluate(f,a);
await pg.goto('file://'+__dirname+'/index.html');await wait(700);
await t(()=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');localStorage.setItem('ew_ach',JSON.stringify({got:{},av:{asked:1}}))});await pg.reload();await wait(800);
const ach=()=>t(()=>JSON.parse(localStorage.getItem('ew_ach')));
const tell=(name,arg,n=1)=>t(([name,arg,n])=>{for(let i=0;i<n;i++)__t.endless(name,arg)},[name,arg,n]);
// counting
await tell('map',{fell:true},9);let a=await ach();
ok(a.got.wayfarer==2&&!a.got.mimic&&!a.got.unscathed,'nine maps, fallen in each: '+JSON.stringify(a.got));
await tell('map',{fell:false});a=await ach();ok(a.got.wayfarer==3&&a.got.mimic==1&&a.got.unscathed==1,'the tenth wins the Mimic');
await tell('gate',0,5);await tell('patrol',0,25);await tell('puzzle',0,5);await tell('ambush',0,4);a=await ach();
ok(a.got.gatekeeper==1&&a.got.warden==1&&a.got.riddles==1&&!a.got.wrong,'gates, patrols and puzzles');
await tell('ambush');ok((await ach()).got.wrong==1,'the fifth ambush');
for(const id of['woods','woods','ember','nowhere','barrows'])await tell('terrain',id);
ok(!(await ach()).got.lands,'three lands are not four');await tell('terrain','frost');ok((await ach()).got.lands==1,'four lands');
await tell('setfound',{boss:true});a=await ach();ok(a.got.glow==1&&!a.got.odds,'a boss gave the first piece');
await tell('setfound',{boss:false});ok((await ach()).got.odds==1,'a normal foe against all odds');
await tell('setworn',3);await tell('setworn',0);ok(!(await ach()).got.radiance,'three pieces');await tell('setworn',4);ok((await ach()).got.radiance==1,'four pieces');
await tell('nonsense');await tell('toString');
// the achievements screen has its own tab
await t(()=>__t.menu());await wait(300);await pg.click('#mAch');await wait(400);await pg.click('[data-cat=world]');await wait(300);
ok(await pg.locator('.acard').count()==11&&(await pg.textContent('.atabs .on'))=='Endless World','eleven Endless World cards');
await pg.screenshot({path:'mimic_ach.png'});
// profile: locked, then chosen and named
await pg.click('#back');await wait(400);await pg.evaluate(()=>__t.character());await wait(400);await pg.click('[data-tab=pet]');await wait(200);
ok(await pg.locator('.popt[data-pet="6"][data-lock]').count()==0,'the Mimic is open');
await pg.click('.popt[data-pet="6"]');await wait(200);ok((await pg.textContent('.popt.on b'))=='Grabby the Mimic','chosen');
await pg.fill('#petn','Lootless');await pg.press('#petn','Enter');await wait(300);
a=await ach();ok((await t(()=>__t.load('heroes').list.some(h=>h.pet===6)))&&a.petNames[6]=='Lootless','named');await pg.screenshot({path:'mimic_profile.png'});
// in a game: it comes along, stays quiet by default, answers a tap and fetches nothing
await t(()=>{__t.me.c='rogue';__t.start('wave',{me:__t.me})});await wait(900);
ok(await t(()=>__t.G.p.me.pt===6&&__t.G.p.me.pn=='Lootless'),'the Mimic comes along');
const said=()=>t(()=>{for(const e of __t.G.en)e.hp=0;return[...document.querySelectorAll('.bubble')].filter(e=>e.style.display!='none').map(e=>e.textContent)});
const listen=async ms=>{const seen=new Set();for(let i=0;i<ms/200;i++){await wait(200);(await said()).forEach(x=>seen.add(x))}return[...seen]};
const find=()=>t(()=>{const p=__t.G.p.me;p.inv.items.push({k:'h',r:0,v:0,c:'',val:5,n:1,name:'Common Cap'});p.ir=(p.ir|0)+1});
await listen(1500);await find();let lines=await listen(1500);ok(!lines.some(s=>/cap/i.test(s)),'auto talk off: a find passes without remark '+JSON.stringify(lines));
await pg.click('#bagB');await wait(400);await pg.click('[data-ct=pet]');await wait(300);
const txt=await pg.textContent('#cpet');ok(txt.includes('Lootless')&&txt.includes('Grabby the Mimic')&&txt.includes('It Followed Me Home'),'pet tab: '+txt.slice(0,110));
await pg.screenshot({path:'mimic_tab.png'});
await pg.click('#cpet [data-cfg=petTalk]');await wait(200);await pg.click('[data-ct=hero]');await pg.click('#cx');
// it keeps to one remark every nine seconds, so more than one find may be needed
lines=[];for(let i=0;i<10&&!lines.some(s=>/\bcap\b/.test(s));i++){await find();lines.push(...await listen(2500))}ok(lines.some(s=>/\bcap\b/.test(s)),'auto talk on: it moans about the cap '+JSON.stringify(lines));
// the lobby and another phone's choice
ok(await t(()=>{__t.lobbyTest('host');return true}),'lobby opens');await wait(500);
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
