const {chromium}=require('playwright');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms),t=f=>pg.evaluate(f);
await pg.goto('file://'+__dirname+'/index.html');await wait(700);
await t(()=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');localStorage.setItem('ew_ach',JSON.stringify({got:{hoard:1,snap:1,reaver:1},pet:3}))});
await pg.reload();await wait(800);await pg.evaluate(()=>__t.character());await wait(400);await pg.click('[data-tab=pet]');await wait(300);
ok((await pg.textContent('.popt.on small')).includes('lost pages'),'crow says what it does');
await pg.fill('#petn','<b>Pecky</b> the great');await pg.press('#petn','Enter');await wait(300);
ok(await pg.inputValue('#petn')==='<b>Pecky</b>','name kept, cut to 12, shown as text');
await pg.fill('#petn','Pecky');await pg.press('#petn','Enter');await wait(300);await pg.screenshot({path:'petn.png'});
await t(()=>{__t.me.c='knight';__t.heroStep('story')});await wait(300);await pg.click('#next');await wait(300);await pg.click('#tskip');await wait(1200);
ok(await t(()=>__t.G.p.me.pt===3&&__t.G.p.me.pn==='Pecky'),'the named crow comes along');
const bubbles=()=>t(()=>[...document.querySelectorAll('.bubble')].filter(e=>e.style.display!='none').map(e=>e.textContent));
ok(!(await bubbles()).includes('undefined'),'no empty bubbles '+JSON.stringify(await bubbles()));
// walk about: it moans
const seen=new Set();
for(const[key,ms]of[['ArrowUp',4000],['ArrowDown',2500],['ArrowUp',2500],['ArrowDown',2500],['ArrowUp',2500],['ArrowDown',2500]]){
  await t(()=>{for(const e of __t.G.en)e.hp=0});await pg.keyboard.down(key);await wait(ms);await pg.keyboard.up(key);(await bubbles()).forEach(x=>seen.add(x))}
console.log('heard',JSON.stringify([...seen]));ok(seen.size>0,'it talks while you walk');
ok(!(await bubbles()).includes('undefined'),'still no empty bubbles');
await pg.screenshot({path:'petlive.png'});
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
