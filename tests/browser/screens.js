// The Player screen (you) and the Character screen (one hero) are separate, and the names go where they should
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(500);
await ev(()=>{__t.save('name','Kab');__t.save('getNo',1);__t.save('face',[1,1,1,0,0,0]);__t.me.name='Kab';__t.me.c='mage';__t.start('story',{me:__t.me})});await wait(900);
await ev(()=>{const s=__t.load('heroes');s.list[0].name='Vex';s.list.push({id:'h2',c:'knight',name:'Ann',face:null,cape:0,pose:'stand',bg:'',done:0});__t.save('heroes',s);
 const a=__t.load('ach')||{};a.titles=['slayer'];a.got=a.got||{};__t.save('ach',a)});
await pg.reload();await wait(700);await ev(()=>{__t.me.name='Kab';__t.menu()});await wait(700);
const small=()=>pg.textContent('.plate small');
ok((await small()).includes('Vex'),w+': the plate shows the character under your name');
const fit=await ev(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),p=r('.plate'),n=r('.mbtns');return Math.abs(p.left-n.left)<1&&Math.abs(p.width-n.width)<1&&p.bottom<=n.top+1});
ok(fit&&await pg.$('.plate svg'),w+': the plate lines up with the buttons and has a pencil');
await pg.screenshot({path:'scmenu'+w+'.png'});
// Player screen
await pg.click('#plate');await wait(500);
ok(await pg.$('.prof.player')&&await pg.$('#pname')&&await pg.$('[data-title]')&&!await pg.$('[data-cape]')&&!await pg.$('#hname'),w+': the Player screen has your name and titles, no capes');
await pg.screenshot({path:'scplayer'+w+'.png'});
await pg.click('[data-title="slayer"]');await wait(300);
await pg.locator('.prof.player aside').first().getByText('Ann').click();await wait(400);
await pg.click('#pdone');await wait(600);
ok((await small()).includes('Ann'),w+': the chosen character is on the menu');
ok(await ev(()=>__t.load('ach').title)=='slayer',w+': the title is yours');
// Character screen
await pg.click('#editMe');await wait(500);await pg.locator('.hcard').nth(0).locator('[data-do="edit"]').click();await wait(600);
ok(await pg.$('#hname')&&!await pg.$('#pname')&&!await pg.$('[data-tab="title"]')&&!await pg.$('.pheroes'),w+': the Character screen has no player name, title or class choice');
for(const t of['cape','stats','gear']){await pg.click(`[data-tab="${t}"]`);await wait(300);await pg.screenshot({path:'sc'+t+w+'.png'})}
const gear=await pg.textContent('.pwear .plist');ok(/Weapon/.test(gear)&&/Charm/.test(gear),w+': gear tab lists what is worn');
await pg.click('[data-tab="stats"]');await wait(300);ok(/Level/.test(await pg.textContent('.pwear .plist'))&&/Health/.test(await pg.textContent('.pwear .plist')),w+': stats tab shows the figures');
const tabs=await ev(()=>[...document.querySelectorAll('.pwear nav button')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth&&r.height>10}));ok(tabs,w+': six tabs fit');
await pg.click('#back');await wait(500);
ok(await pg.$('.hcard'),w+': back returns to the characters');
await pg.screenshot({path:'scheroes'+w+'.png'});
// names: story and solo survival use the character's, co-op keeps yours
await pg.click('#back');await wait(400);await pg.click('#story');await wait(500);await pg.locator('.hcard').nth(0).locator(' .hsel').click();await wait(600);
if(await pg.$('.cmap'))ok((await pg.textContent('.cmap header')).includes('Vex')&&(await pg.textContent('#newS'))=='Start again',w+': the story screen names the character');
else{await pg.click('#tskip');await wait(800);ok(await ev(()=>Object.values(__t.G.p)[0].name)=='Vex',w+': the story uses the character name')}
await ev(()=>__t.menu());await wait(500);await pg.click('#solo');await wait(500);await pg.locator('.pk .ph',{hasText:'Vex'}).click();await pg.click('.hpick [data-k="mage"]');await pg.click('#next');await wait(500);
await pg.click('#next');await wait(1500);
const nm=await ev(()=>__t.G&&Object.values(__t.G.p)[0].name);ok(nm=='Vex',w+': solo survival uses the picked hero’s name ('+nm+')');
await cx.close()}
console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)});
