const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await pg.waitForSelector('#story');
await pg.evaluate(()=>{localStorage.clear();__t.save('name','Kab');__t.save('face',[0,0,1,0,0,0]);localStorage.setItem('ew_face','[0,0,1,0,0,0]')});await pg.reload();await pg.waitForSelector('#story');await wait(300);
ok(!await pg.locator('#getTip').isVisible(),'no arrow when installing is not possible');
// the browser offers the install after the menu is already up
await pg.evaluate(()=>{window.__install={prompt(){},userChoice:Promise.resolve({})};dispatchEvent(new Event('pwa-ready'))});await wait(400);
ok(await pg.locator('#getTip').isVisible(),'arrow appears');
const gap=await pg.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),a=r('#getTip>i'),g=r('#get'),c=r('#getTip>div');return[Math.abs((a.left+a.right)/2-(g.left+g.right)/2),a.top-g.bottom,c.right<=innerWidth,c.left>=0]});
ok(gap[0]<3&&gap[1]>-9&&gap[1]<14&&gap[2]&&gap[3],'points at the download button '+gap.join());
await pg.screenshot({path:'get'+w+'.png'});
await pg.tap('#getNo');await wait(200);ok(!await pg.locator('#getTip').isVisible()&&await pg.locator('#get').isVisible(),'skip hides the arrow, keeps the button');
await pg.evaluate(()=>__t.menu());await wait(300);ok(!await pg.locator('#getTip').isVisible(),'stays skipped');
await pg.reload();await pg.waitForSelector('#story');await pg.evaluate(()=>{window.__install={prompt(){},userChoice:Promise.resolve({})};dispatchEvent(new Event('pwa-ready'))});await wait(300);ok(!await pg.locator('#getTip').isVisible(),'still skipped after reload');
await pg.evaluate(()=>{localStorage.removeItem('ew_getNo');__t.menu()});await wait(300);ok(await pg.locator('#getTip').isVisible(),'shown from the start when already offered');
await pg.tap('#get');await wait(300);ok(!await pg.locator('#getTip').isVisible(),'goes once the install is offered');
await cx.close()}
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
