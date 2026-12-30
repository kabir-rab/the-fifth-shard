const {chromium}=require('playwright');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms),t=f=>pg.evaluate(f);
await pg.goto('file://'+__dirname+'/index.html');await wait(700);
await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');localStorage.setItem('ew_ach',JSON.stringify({got:{snap:1},av:{asked:1},pet:3,petNames:{3:'Moaner'}}))});await pg.reload();await wait(800);
await t(()=>{__t.me.c='knight';__t.start('wave',{me:__t.me})});await wait(900);
// auto talk off to start: the crow keeps quiet on a long walk
const walk=async ms=>{const seen=new Set(),go=Date.now();let i=0,moved=0,last=null;
  while(Date.now()-go<ms){const k=['w','d','s','a'][(i++/8|0)%4];await pg.keyboard.down(k);await wait(150);await pg.keyboard.up(k);
    const r=await t(()=>{for(const e of __t.G.en)e.hp=0;const p=__t.G.p.me;return{x:p.x,z:p.z,say:[...document.querySelectorAll('.bubble')].filter(e=>e.style.display!='none').map(e=>e.textContent)}});
    if(last)moved+=Math.hypot(r.x-last.x,r.z-last.z);last=r;r.say.forEach(x=>seen.add(x))}
  console.log('   moved',moved.toFixed(0));return[...seen]};
const quiet=await walk(12000);ok(!quiet.some(s=>/walk|boots|scenic|Riveting|wobble|stroll|Left, right/i.test(s)),'quiet by default '+JSON.stringify(quiet));
await pg.click('#bagB');await wait(400);await pg.click('[data-ct=pet]');await wait(300);
const txt=await pg.textContent('#cpet');ok(txt.includes('Moaner')&&txt.includes('Grumpy Crow')&&txt.includes('lost pages'),'pet tab shows the pet: '+txt.slice(0,90));
ok(await pg.locator('#cpet [data-cfg=petTalk].on').count()==0&&await pg.locator('#cpet [data-cfg=petTag].on').count()==1,'talk off, label on to start');
await pg.screenshot({path:'pettab844.png'});await pg.setViewportSize({width:667,height:375});await wait(300);await pg.screenshot({path:'pettab667.png'});await pg.setViewportSize({width:844,height:390});
await pg.click('#cpet [data-cfg=petTalk]');await pg.click('#cpet [data-cfg=petTag]');await wait(300);
ok(await t(()=>{const c=JSON.parse(localStorage.getItem('ew_cfg'));return c.petTalk===true&&c.petTag===false}),'both switches are saved');
await pg.click('[data-ct=hero]');await wait(200);ok(await pg.locator('#stats:visible').count()==1&&await pg.locator('#cpet:visible').count()==0,'hero tab is back');
await pg.click('#cx');await wait(200);
await pg.click('#setB');await wait(400);ok(await pg.locator('#spt.on').count()==1&&await pg.locator('#spn.on').count()==0,'settings agree');
await pg.click('#spt');await wait(200);await pg.click('#spn');await wait(200);await pg.screenshot({path:'petset.png'});
ok(await t(()=>{const c=JSON.parse(localStorage.getItem('ew_cfg'));return c.petTalk===false&&c.petTag===true}),'settings switch them back');
await pg.click('#spt');await wait(200);await pg.click('#sb');await wait(300);const loud=await walk(14000);ok(loud.length>0,'with auto talk on it chats: '+JSON.stringify(loud));console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
