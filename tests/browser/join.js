// Co-op with two pretend phones: a stand-in connection library relays messages between two pages
// two "phones": a pretend connection library relays messages between two pages
const{chromium}=require('playwright');
const FAKE=`(()=>{const peers={},on={};let n=0;
function emitter(o){const h={};o.on=(k,f)=>{(h[k]=h[k]||[]).push(f);return o};o.emit=(k,...a)=>(h[k]||[]).forEach(f=>f(...a));return o}
function Peer(id){const me=emitter(this);me.id=(typeof id=='string'&&id)||'c'+Math.random().toString(36).slice(2,7);me.destroy=()=>{};me.conns={};window.__peer=me;setTimeout(()=>me.emit('open',me.id),50);
 me.connect=to=>{const c=emitter({peer:to,open:false,send:d=>window.relay({to,from:me.id,k:'data',d})});me.conns[to]=c;window.relay({to,from:me.id,k:'connect'});return c}}
window.__in=m=>{const me=window.__peer;if(!me||me.id!==m.to)return;
 if(m.k=='connect'){const c=emitter({peer:m.from,open:false,send:d=>window.relay({to:m.from,from:me.id,k:'data',d})});me.conns[m.from]=c;me.emit('connection',c);setTimeout(()=>{c.open=true;c.emit('open');window.relay({to:m.from,from:me.id,k:'opened'})},50)}
 if(m.k=='opened'){const c=me.conns[m.from];c.open=true;c.emit('open')}
 if(m.k=='data')me.conns[m.from]?.emit('data',JSON.parse(JSON.stringify(m.d)))};
window.__Peer={default:Peer}})()`;
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:720,height:340}}),errs=[],pages=[];
await ctx.exposeBinding('relay',async(_,m)=>{for(const p of pages)await p.evaluate(m=>window.__in(m),m).catch(()=>{})});
await ctx.addInitScript(FAKE);
const open=async q=>{const p=await ctx.newPage();pages.push(p);p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/join.html'+q);return p};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),text=p=>p.evaluate(()=>document.querySelector('#ui').innerText.replace(/\s+/g,' ').slice(0,200));
const host=await open('');await host.waitForSelector('#story');await host.evaluate(()=>__t.hero());await host.click('#multi');await host.click('#hostG');await host.click('[data-k=knight]');await host.click('#next');await wait(700);
console.log('host:',await text(host));
const room=await host.evaluate(()=>window.__peer.id);
const two=await open('?join='+room);await wait(1200);console.log('joiner:',await text(two));
await two.fill('#alias','Sam');await two.click('[data-k=mage]');await two.click('#next');await wait(800);
console.log('joiner lobby:',await text(two));console.log('host lobby:',await text(host));
await two.click('#ready');await wait(600);console.log('after ready:',await text(host));
await host.click('#go');await wait(1500);console.log('joiner in game:',await two.evaluate(()=>!document.querySelector('#game').classList.contains('hide')),await two.evaluate(()=>document.querySelector('#obj').innerText.replace(/\s+/g,' ')));
console.log('errors',errs.slice(0,4));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
