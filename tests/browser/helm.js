// The fourth gear slot: a helmet on the character screen, in the bag and at the forge
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(600);
await pg.evaluate(()=>{__t.me.c='knight';__t.start('wave',{me:__t.me})});await wait(900);
const hp=await pg.evaluate(()=>{const p=__t.G.p.me;return[p.mhp,p.eq.h]});ok(hp[1]===null,'a new hero starts bare-headed');
await pg.evaluate(()=>{const p=__t.G.p.me;p.eq.h={k:'h',r:2,v:0,c:'',val:40,name:'Epic Helm',n:1};p.g.h=40;p.hr=2;p.gn.h='Epic Helm';p.inv.items.push({k:'h',r:0,v:0,c:'',val:10,name:'Common Helm',n:2});p.ir++});await wait(300);
await pg.click('#bagB');await wait(500);
const t=await pg.textContent('#shm');ok(t.includes('Epic Helm')&&t.includes('+40 health, +2% crit'),'helmet slot: '+t);
const fit=await pg.evaluate(()=>{const r=document.querySelector('#char .box');return[r.scrollHeight-r.clientHeight,r.scrollWidth-r.clientWidth]});ok(fit[1]<=1,'character screen is not wider than the screen '+fit);
await pg.screenshot({path:'helm-char'+w+'.png'});
await pg.click('#shm');await wait(500);
ok(await pg.locator('[data-tab=h].on').count()==1,'opens the Helmets tab');
const tabs=await pg.evaluate(()=>{const n=document.querySelector('#inv header nav'),x=document.querySelector('#ix').getBoundingClientRect();return[n.scrollWidth-n.clientWidth,x.right<=innerWidth]});ok(tabs[0]<=1&&tabs[1],'five tabs and the close button fit '+tabs);
await pg.screenshot({path:'helm-bag'+w+'.png'});
await pg.click('.cell:not(.none) >> nth=1');await wait(200);await pg.click('[data-do=equip]');await wait(400);
ok(await pg.evaluate(()=>__t.G.p.me.g.h==10&&__t.G.p.me.eq.h.name=='Common Helm'),'the chosen helmet is worn');
await cx.close()}
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
