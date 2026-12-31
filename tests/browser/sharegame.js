// The share button on the main menu: its link follows the page's address, with QR, share sheet, copy and Back
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));pg.setDefaultTimeout(8000);
await pg.addInitScript(()=>{window.sent=[];navigator.share=d=>(window.sent.push(d.url),Promise.resolve());Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>(window.copied=t,Promise.resolve())}})});
await pg.goto('file://'+__dirname+'/index.html?join=ABCD#x');await wait(500);
await ev(()=>{localStorage.clear();__t.save('name','Kab');__t.save('getNo',1);__t.save('face',[1,1,1,0,0,0]);__t.hero();__t.menu()});await wait(500);
const want='file://'+__dirname+'/';
ok(await ev(()=>{const r=[...document.querySelectorAll('#corner button:not(.hide)')].map(e=>e.getBoundingClientRect()),s=document.querySelector('.say').getBoundingClientRect();return r.every(x=>x.right<=innerWidth&&x.left>=s.right-1)}),w+': the top buttons fit beside the tagline');
await pg.click('#shareGame');await wait(600);
ok(await pg.inputValue('#dlg .surl')==want,w+': the link is the page address without index.html, ?join or #: '+await pg.inputValue('#dlg .surl'));
ok(await ev(()=>{const i=document.querySelector('.sqr img');return i&&i.complete&&i.naturalWidth>0}),w+': a QR code');
ok(await ev(()=>{const r=document.querySelector('#dlg .box').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}),w+': the panel fits');
await pg.screenshot({path:'share'+w+'.png'});
await pg.click('.ssend');await pg.click('.scopy');await wait(100);
ok((await ev(()=>window.sent[0]))==want&&(await ev(()=>window.copied))==want&&(await pg.textContent('.scopy'))=='Copied',w+': share sheet and copy get the same link');
await pg.goBack();await wait(300);ok(await ev(()=>document.querySelector('#dlg').classList.contains('hide'))&&await pg.$('#shareGame'),w+': Back closes it');
await pg.click('#shareGame');await wait(200);await pg.click('#dlg .backb');ok(await ev(()=>document.querySelector('#dlg').classList.contains('hide')),w+': the arrow closes it');
await cx.close()}
console.log('errors',errs);await b.close()})();
