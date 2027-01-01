// The boss cutscene at the end of each chapter plays through
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:340}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
await p.evaluate(()=>{__t.me.name='Kab';__t.me.c='knight';__t.start('story',{me:__t.me})});
for(const [id,i] of [['crypt',3],['moss',7],['frost',11],['archive',15],['throne',19]]){
  await p.evaluate(([id,i])=>{document.querySelector('#dlg').classList.add('hide');__t.G.stage=i;__t.enterStage({level:id,reach:i,phase:'boss',step:3,camp:2,flags:{},deaths:0,hard:false,p:__t.G.p.me});
    const g=__t.G,boss=g.en.find(e=>e.boss);g.p.me.x=boss.x;g.p.me.z=boss.z+12;g.was=[g.p.me.x,g.p.me.z]},[id,i]);
  await p.waitForTimeout(900);
  const seen=[];let n=0;
  while(await p.$('#cine')){
    const s=await p.evaluate(()=>[__t.G.cine.shot,document.querySelector('#cine').dataset.who,document.querySelector('#cine .ctitle h2').textContent]);seen.push(s[0]);
    if(id=='crypt'&&(n==1||n==2)){await p.waitForTimeout(700);await p.screenshot({path:'film'+n+'.png'})}
    n++;await p.click('#cine',{position:{x:300,y:150}});if(await p.$('#cine')&&s[1]!='title')await p.click('#cine',{position:{x:300,y:150}});await p.waitForTimeout(80);
    if(n>30)break;
  }
  const after=await p.evaluate(()=>({cine:!!__t.G.cine,spoke:__t.G.flags.spoke,back:Math.hypot(__t.G.p.me.x-__t.G.was[0],__t.G.p.me.z-__t.G.was[1])<6,hidden:document.querySelector('#game').classList.contains('cine')}));
  console.log(id,seen.length,[...new Set(seen)].join(','),JSON.stringify(after));
}
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
