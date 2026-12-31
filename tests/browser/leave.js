// A new player is asked for a name once. Co-op has an optional alias, nowhere else asks.
const{chromium}=require('playwright');
const fs=require('fs'),FAKE=fs.readFileSync(__dirname+'/join.js','utf8').match(/const FAKE=`([\s\S]*?)`;/)[1];
(async()=>{const b=await chromium.launch(),errs=[],pages=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>{if(!c)console.log('FAIL',m)};
const phone=async()=>{const ctx=await b.newContext({viewport:{width:780,height:360}});
  await ctx.exposeBinding('relay',async(_,m)=>{for(const p of pages)await p.evaluate(m=>window.__in(m),m).catch(()=>{})});await ctx.addInitScript(FAKE);
  const p=await ctx.newPage();pages.push(p);p.on('pageerror',e=>errs.push(e.message));return p};
const open=async(p,q)=>{await p.goto('file://'+__dirname+'/join.html'+q);await wait(700);await p.evaluate(()=>__t.hero())};
const host=await phone();await open(host,'?t');
await host.evaluate(()=>__t.hero());await host.click('#multi');await wait(300);await host.screenshot({path:'coop.png'});
await host.click('#hostG');await wait(300);await host.click('#back');await wait(300);ok(await host.$('#hostG'),'back from heroes returns to host/join');
await host.click('#hostG');await host.click('[data-k=knight]');await host.click('#next');await wait(700);
const room=await host.evaluate(()=>window.__peer.id);ok(/^ew\d{6}$/.test(room),'six digit room '+room);
const code=room.slice(2,5)+' '+room.slice(5);
ok((await host.textContent('.lhead')).includes(code),'code in lobby header');
await host.click('.qrthumb');await wait(400);ok((await host.textContent('#qrSheet .bigcode'))==code,'code beside the QR');await host.screenshot({path:'qrsheet.png'});await host.click('#qrSheet [data-close]');
const has=async n=>(await host.textContent('.lslots')).includes(n);
// join by typing the number
const typed=async(name,hero)=>{const p=await phone();await open(p,'?t');await p.evaluate(n=>localStorage.setItem('ew_alias',JSON.stringify(n)),name);
  await p.click('#multi');await wait(300);await p.fill('#code','12');await p.click('#joinG');ok((await p.textContent('#codeErr')).includes('six'),'short code refused');
  await p.fill('#code',code);await p.press('#code','Enter');await wait(1200);await p.click('[data-k='+hero+']');await p.click('#next');await wait(900);return p};
let two=await typed('Sam','mage');ok(await has('Sam'),'joined by typing');
ok((await two.textContent('.lhead')).includes(code),'guest sees the code too');
// Leave with the back arrow, and with the phone's Back button
await two.click('#back');await wait(900);ok(!await has('Sam'),'back arrow removes from lobby');ok(await two.$('#story'),'guest at menu');
two=await typed('Ana','mage');await two.goBack();await wait(400);ok((await two.textContent('#dlg')).includes('Leave the lobby'),'Back asks first');
await two.click('#dlg button:has-text("Leave")');await wait(900);ok(!await has('Ana'),'phone Back removes');
// closing the page
two=await typed('Bo','mage');await two.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));await wait(700);ok(!await has('Bo'),'closing removes at once');
// vanishing without a word: stop the guest hearing or saying anything
two=await typed('Cy','mage');await wait(4500);await two.evaluate(()=>{window.relay=async()=>{}});await wait(19000);ok(!await has('Cy'),'silent phone removed');
// a quiet but living guest stays
two=await typed('Di','mage');await wait(20000);ok(await has('Di'),'idle guest stays');
// host leaving sends guests home
const three=await typed('Ed','ranger');await host.click('#go');await wait(1500);
ok(await three.evaluate(()=>!document.querySelector('#game').classList.contains('hide')),'game started');
await three.evaluate(()=>document.querySelector('#leave').click());await wait(300);await three.click('#dlg button:has-text("Leave")');await wait(900);
ok(await host.evaluate(()=>Object.keys(__t.G.p).length)==2,'leaving in game removes the hero');
await host.evaluate(()=>document.querySelector('#leave').click());await wait(300);await host.click('#dlg button:has-text("Leave")');await wait(1200);
ok((await two.textContent('#ui')).includes('The host ended the game'),'guest told the host left');
// scanning: no scanner in this browser says so; with one, it joins the room in the code
const s=await phone();await open(s,'?t');await s.click('#multi');await s.click('#scanG');await wait(700);ok((await s.textContent('#scanNote')).includes('Camera app'),'no scanner explained');await s.screenshot({path:'noscan.png'});
// a phone that can scan goes straight to the hero step of that lobby
const h2=await phone();await open(h2,'?t');await h2.click('#multi');await h2.click('#hostG');await h2.click('[data-k=knight]');await h2.click('#next');await wait(700);
const r2=await h2.evaluate(()=>window.__peer.id);
await s.click('#back');await wait(300);
await s.evaluate(r=>{window.BarcodeDetector=class{static async getSupportedFormats(){return['qr_code']}async detect(){return[{rawValue:'https://example.test/g/?join='+r}]}};
  const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').fillRect(0,0,9,9);navigator.mediaDevices.getUserMedia=async()=>{const st=c.captureStream(10);window.__st=st;setTimeout(()=>c.getContext('2d').fillRect(1,1,9,9),100);return st}},r2);
await s.click('#scanG');await wait(2500);ok(await s.$('.hpick'),'scan joins the lobby');ok(await s.evaluate(()=>window.__st?.getTracks().every(t=>t.readyState=='ended')),'camera released');
console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
