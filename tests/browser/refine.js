// The Refine dust tab: Refine all on each row, on landscape phones and for a friend in co-op
const{chromium}=require('playwright'),fs=require('fs');
const FAKE=fs.readFileSync(__dirname+'/join.js','utf8').match(/const FAKE=`([\s\S]*?)`;/)[1];
const SEEN='{"Rune Forge":1,"Apothecary":1,"Smithy":1}';
(async()=>{const b=await chromium.launch(),errs=[];const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const mats=p=>p.evaluate(()=>[0,1,2,3].map(i=>__t.G.p.me.inv.mats['d'+i]|0).join());
const all=t=>`[data-refineall="${t}"]`;
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage();pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(600);
await pg.evaluate(s=>{localStorage.setItem('ew_stalls',s);__t.me.name='Kab';__t.me.c='knight';__t.start('story',{me:__t.me});document.querySelector('#dlg').classList.add('hide')},SEEN);await wait(600);
await pg.evaluate(()=>{const G=__t.G,p=G.p.me,at=G.L.shops[2];for(const q of G.en)q.hp=0;p.x=at.x;p.z=at.z+1.5;Object.assign(p.inv.mats,{d0:23,d1:4,d2:0,d3:0});p.ir++});await wait(500);
await pg.click('#talk');await wait(300);await pg.click('[data-ftab=refine]');await wait(500);
const label=t=>pg.textContent(all(t)),row=t=>pg.textContent(`.frow[data-id=r${t}] .costs`);
ok(await label(0)=='Refine all (+4)','the button says what it makes: '+await label(0));
ok(await label(1)=='Refine all'&&await pg.isDisabled(all(1))&&await pg.isDisabled(all(2)),'off below five');
ok(await row(0)=='Pale dust 23/5Azure dust 4','the dust made shows only what is held: '+await row(0));
const fit=()=>pg.evaluate(()=>{const s=document.querySelector('#shop'),r=s.getBoundingClientRect();
  return r.top>=0&&r.bottom<=innerHeight&&s.scrollHeight<=s.clientHeight+1&&s.scrollWidth<=s.clientWidth+1&&[...s.querySelectorAll('.frow')].every(f=>{const o=f.getBoundingClientRect(),[a,c]=[...f.querySelectorAll('button')].map(x=>x.getBoundingClientRect());return a.right<=c.left&&c.right<=o.right&&a.height>=30&&c.height>=30&&[...f.querySelectorAll('.mchip,b')].every(e=>e.getBoundingClientRect().right<=a.left)})});
ok(await fit(),'fits '+w+'x'+h);await pg.screenshot({path:'refine'+w+'.png'});
const before=await pg.locator(all(0)).boundingBox();
await pg.tap(all(0));await wait(400);
ok(await mats(pg)=='3,8,0,0','one tap refines all of that row and no further: '+await mats(pg));
ok(await label(0)=='Refine all'&&await pg.isDisabled(all(0))&&await label(1)=='Refine all (+1)','buttons follow the dust');
const after=await pg.locator(all(0)).boundingBox();ok(before.x==after.x&&before.width==after.width,'the button stays put');
await pg.tap('[data-refine="1"]');await wait(400);ok(await mats(pg)=='3,3,1,0','Refine still makes one: '+await mats(pg));
await pg.evaluate(()=>{const p=__t.G.p.me;Object.assign(p.inv.mats,{d0:9999,d1:9999,d2:9999,d3:9999});p.ir++});await wait(400);
ok(await fit(),'large amounts fit '+w+'x'+h);await pg.screenshot({path:'refine-big'+w+'.png'});
await pg.evaluate(()=>{const p=__t.G.p.me;p.x+=40;document.querySelector('[data-refineall="0"]').click()});await wait(200);
ok(await mats(pg)=='9999,9999,9999,9999','nothing is refined away from the forge');
await cx.close()}
// co-op: the friend's tap is carried out by the host
const ctx=await b.newContext({viewport:{width:667,height:340}}),pages=[];
await ctx.exposeBinding('relay',async(_,m)=>{for(const p of pages)await p.evaluate(m=>window.__in(m),m).catch(()=>{})});
await ctx.addInitScript(FAKE);
const open=async q=>{const p=await ctx.newPage();pages.push(p);p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/join.html'+q);return p};
const host=await open('');await host.waitForSelector('#story');await host.evaluate(s=>localStorage.setItem('ew_stalls',s),SEEN);
await host.evaluate(()=>__t.hero());await host.click('#multi');await host.click('#hostG');await host.click('[data-k=knight]');await host.click('#next');await wait(700);
const two=await open('?join='+await host.evaluate(()=>window.__peer.id));await wait(1200);
await two.fill('#alias','Sam');await two.click('[data-k=mage]');await two.click('#next');await wait(800);
await two.click('#ready');await wait(600);await host.click('#go');await wait(1500);
const friend=()=>host.evaluate(()=>{const q=Object.values(__t.G.p).find(q=>q.id!='h');return[0,1,2,3].map(i=>q.inv.mats['d'+i]|0).join()});
await host.evaluate(()=>{const G=__t.G,q=Object.values(G.p).find(q=>q.id!='h'),at=G.L?.shops?.[2]||{x:0,z:9};G.shopT=60;G.en=[];G.pend=[];q.x=at.x;q.z=at.z-1;Object.assign(q.inv.mats,{d0:23,d1:2});q.ir++});await wait(1500);
await two.click('#talk');await two.click('[data-ftab=refine]');await wait(400);
ok(await two.textContent(all(0))=='Refine all (+4)','the friend sees what they would get');
await two.click(all(0));await wait(1500);
ok(await friend()=='3,6,0,0','the host refines all for the friend: '+await friend());
ok(await two.isDisabled(all(0))&&await two.textContent(all(1))=='Refine all (+1)','the friend\'s buttons follow');
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
