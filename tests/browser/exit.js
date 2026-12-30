// Exit on the "Close The Fifth Shard?" prompt: stops, explains, and can be undone
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),pg=await b.newPage({viewport:{width:780,height:360},hasTouch:true,isMobile:true}),errs=[];
pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await pg.waitForTimeout(700);
const ok=(c,m)=>{if(!c)console.log('FAIL',m)},wait=ms=>pg.waitForTimeout(ms),asked=async()=>await pg.isVisible('#dlg')&&(await pg.textContent('#dlg')).includes('Close The Fifth Shard?');
await pg.evaluate(()=>__t.menu());await wait(300);
await pg.mouse.click(5,200);await wait(200);
await pg.goBack().catch(()=>{});await wait(400);ok(await asked(),'prompt');
// as when the game is the first page: only our own guard entry can be stepped off
await pg.evaluate(()=>{const back=history.back.bind(history);let n=0;history.back=()=>{if(!n++)back()}});
await pg.click('#dlg button:text-is("Exit")');await wait(900);
ok(await pg.$('#bye'),'goodbye screen');await pg.screenshot({path:'bye.png'});
await pg.mouse.click(40,40);await wait(200);ok(await pg.$('#bye'),'stays up');
await pg.click('#byeBack');await wait(400);ok(!await pg.$('#bye')&&await pg.$('#story'),'back to the menu');
await pg.goBack().catch(()=>{});await wait(400);ok(await asked(),'prompt works again');
console.log('errors',errs);await b.close()})();
