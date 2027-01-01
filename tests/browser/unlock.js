// Beating a stage's boss unlocks something new. The pop-up saying so must come once the stage-clear banner has gone
const{chromium}=require('playwright');
const say=(ok,what)=>console.log(ok?'ok  ':'FAIL',what);
(async()=>{const b=await chromium.launch(),errs=[];
const p=await(await b.newContext({viewport:{width:720,height:340}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
await p.evaluate(()=>{localStorage.clear();__t.hero();__t.me.c='knight';__t.start('story',{me:__t.me})});
await p.evaluate(()=>{document.querySelector('#dlg').classList.add('hide');__t.G.stage=0;
  __t.enterStage({level:'village',reach:0,phase:'boss',step:3,camp:2,flags:{},deaths:0,hard:false,p:__t.G.p.me})});
await p.waitForTimeout(700);
await p.evaluate(()=>{__t.G.en=[];__t.G.pend=[];__t.G.things=__t.G.things.filter(o=>!o.fin)});
say(await p.waitForSelector('#clear:not(.hide)',{timeout:8000}).then(()=>true,()=>false),'the stage is cleared');
say(await p.evaluate(()=>__t.G.p.me.u==1&&document.querySelector('#dlg').classList.contains('hide')),'the first reward is granted, and nothing covers the banner');
const pop=await p.waitForSelector('#dlg:not(.hide)',{timeout:10000}).then(()=>p.textContent('#dlg'),()=>'');
say(/Unlocked/.test(pop)&&await p.evaluate(()=>document.querySelector('#clear').classList.contains('hide')),'then the pop-up names it: '+pop.slice(0,60));
await p.click('#dlg button:has-text("Continue")',{timeout:2000}).catch(()=>{});await p.waitForTimeout(700);
say(await p.evaluate(()=>document.querySelector('#dlg').classList.contains('hide')),'Continue closes it, and it comes only once');
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
