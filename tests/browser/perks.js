// The ten seconds to pick a perk: the countdown, the marked card, the flash, and foes frozen
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(600);
const offer=t=>ev(t=>{const G=__t.G,p=G.p[Object.keys(G.p)[0]];p.pk={};p.offer=[0,1,2];p.offerT=t},t);
const world=()=>ev(()=>({foes:__t.G.en.map(e=>e.x.toFixed(3)+','+e.z.toFixed(3)).join(' '),n:__t.G.en.length,timer:__t.G.timer,t:Object.values(__t.G.p)[0].offerT,offer:!!Object.values(__t.G.p)[0].offer,taken:Object.keys(Object.values(__t.G.p)[0].pk||{}).length,hp:Object.values(__t.G.p)[0].hp}));
const begin=async()=>{await ev(()=>{__t.me.c='knight';__t.start('wave',{me:__t.me})});await wait(900);await ev(()=>{const G=__t.G;G.timer=50;const p=Object.values(G.p)[0];p.mhp=p.hp=1e6});await wait(5000)};
// solo
await begin();
await offer(10);await wait(500);let a=await world();await wait(1000);let c=await world();
ok(a.n>0&&a.foes==c.foes&&a.timer==c.timer,'solo: foes and the wave clock stand still ('+a.n+' foes)');
ok(c.t<a.t&&(await pg.textContent('#perks small')).includes('Picks itself in'),'solo: the countdown runs');
ok(await pg.locator('#perks button:first-child em').textContent()=='Auto pick','the card that will be taken is marked');
const fit=await ev(()=>[...document.querySelectorAll('#perks button,#perks button em')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}));ok(fit,'cards fit at '+w);
await offer(2.5);await wait(150);ok(await pg.locator('#perks.hurry').count()==1,'the marked card pulses near the end');
await offer(.05);await wait(350);await pg.screenshot({path:'perks'+w+'.png'});
ok(await pg.locator('#perks.taken').count()==1&&(await pg.textContent('#perks small')).includes('picked'),'it flashes and says what was picked');
await pg.locator('#perks button').nth(1).click({force:true}).catch(()=>{});ok((await world()).offer,'a late tap changes nothing');
await wait(1800);c=await world();ok(!c.offer&&c.taken==1&&!await pg.locator('#perks').isVisible(),'then it is taken and the cards go');
await wait(500);ok((await world()).foes!=c.foes,'foes move again');
await offer(8);await wait(200);await pg.locator('#perks button').nth(1).click();await wait(200);ok(!(await world()).offer,'picking early still works');
// a menu holds the clock
await offer(8);await wait(200);await pg.click('#setB');await wait(200);a=await world();await wait(700);ok((await world()).t==a.t,'the clock stops while a menu is open');
// hosting
await ev(()=>__t.menu());await wait(400);await ev(()=>__t.lobbyTest('host',1));await begin();
await ev(()=>{const G=__t.G,p=Object.values(G.p)[0];for(const e of G.en){e.x=p.x+1;e.z=p.z;e.cd=0}});
await offer(10);await wait(200);a=await world();await wait(1500);c=await world();
ok(a.foes==c.foes&&a.hp==c.hp&&a.timer==c.timer,'co-op: foes beside you neither move nor hit');
await offer(10);await wait(150);
const hp=()=>ev(()=>__t.G.en.reduce((n,e)=>n+e.hp,0));let before=await hp();
await ev(()=>{const G=__t.G,p=Object.values(G.p)[0];p.u=8;p.cd=[0,0,0,0];p.in.a=true;for(const e of G.en){e.x=p.x+1;e.z=p.z}p.in.q.push(1)});await wait(900);
ok(before>0&&await hp()==before,'co-op: foes cannot be hurt while a pick is open');
await ev(()=>{const G=__t.G,p=Object.values(G.p)[0];delete p.offer;for(const e of G.en){e.x=p.x+1;e.z=p.z;e.slow=4}});await wait(900);
ok(await hp()<before,'foes slowed by a skill can still be hurt');
await ev(()=>{Object.values(__t.G.p)[0].in.a=false;Object.values(__t.G.p)[0].pk={}});
await offer(.05);await wait(2000);c=await world();ok(!c.offer&&c.taken==1,'co-op: picks itself');
await wait(800);ok((await world()).hp<a.hp||(await world()).foes!=c.foes,'co-op: the fight goes on');
await cx.close()}
console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
