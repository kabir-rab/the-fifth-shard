// Main menu: card pictures, the Daily button and its count of tasks left
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340],[932,430],[1280,720]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(500);
await pg.evaluate(()=>{__t.save('name','Kab');__t.save('getNo',1);__t.me.name='Kab';__t.menu()});await wait(900);
ok(await pg.evaluate(()=>[...document.querySelectorAll('.tile img')].filter(i=>i.complete&&i.naturalWidth>0).length)==3,w+': three card pictures load');
const n=await pg.textContent('#mDaily em');ok(n=='5',w+': the button counts 5 tasks left ('+n+')');
const fit=await pg.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),d=r('#mDaily'),say=r('.home .say'),brand=r('.home .brand'),how=r('#how');return d.right<=how.left&&say.right<=d.left&&d.top>=0&&r('#mDaily em').top>=0&&r('#menuSet').right<=innerWidth});
ok(fit,w+': the top bar fits without overlaps');
await pg.screenshot({path:'menu'+w+'.png'});
await pg.evaluate(()=>{const s=__t.load('tasks');s.list.forEach(t=>t.have=1e9);__t.save('tasks',s);__t.menu()});await wait(400);
ok(!await pg.$('#mDaily em')&&!await pg.$('#mDaily.due'),w+': no count or glow once all are done');
await pg.click('#mDaily');await wait(400);ok(await pg.$('.daily'),w+': it opens the daily tasks');
await cx.close()}
console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
