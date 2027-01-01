// Story: every stage at every quest step, checking each one loads and draws without errors
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:340}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
await p.evaluate(()=>{__t.me.name='Kab';__t.me.c='knight';__t.start('story',{me:__t.me})});
const ids=['ashfall','graveyard','ossuary','crypt','whisper','hollow','burning','moss','ford','forge','avalanche','frost','market','causeway','bells','archive','cinder','keep','gate','throne'];
const bad=[];
for(let i=0;i<ids.length;i++)for(const [phase,step] of [['talk',0],['quest',0],['quest',1],['quest',2],['boss',3]]){
  await p.evaluate(([id,i,phase,step])=>{document.querySelector('#dlg').classList.add('hide');__t.G.stage=i;__t.enterStage({level:id,reach:i,phase,step,camp:step-1,flags:{},deaths:0,hard:false,p:__t.G.p.me})},[ids[i],i,phase,step]);
  await p.waitForTimeout(150);
  const at=await p.evaluate(()=>[__t.G.lv.id,__t.G.phase,__t.G.step]);
  if(at[0]!=ids[i])bad.push(at);
}
await p.evaluate(()=>{__t.G.stage=14;__t.enterStage({level:'bells',reach:14,phase:'quest',step:1,camp:0,flags:{},deaths:0,hard:false,p:__t.G.p.me});document.querySelector('#dlg').classList.add('hide')});
await p.waitForTimeout(600);await p.click('#qbtn');await p.waitForTimeout(700);await p.screenshot({path:'quest.png'});
await p.evaluate(()=>{__t.save('story',{level:'gate',reach:18,phase:'talk',step:0,camp:-1,flags:{},deaths:0,hard:false,p:__t.G.p.me});__t.menu()});
await p.click('#story');await p.click('.hcard.main .hsel');await p.waitForTimeout(800);await p.screenshot({path:'map20.png'});
console.log('bad',JSON.stringify(bad),'errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
