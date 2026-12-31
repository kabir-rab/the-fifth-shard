// One shape for menus: every visible button, field and card has slanted corners; a short list stays round or square
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
const cx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));pg.setDefaultTimeout(8000);
await pg.goto('file://'+__dirname+'/index.html');await wait(600);
const seen=new Set();
// fight controls, switches, page dots and the drag areas inside cards are the agreed exceptions
const look=async n=>{await wait(500);const r=await ev(()=>{const out=[],sel='button,input:not([type=range]):not([type=checkbox]),select,.box,.plate,.hcard,.pstat,.pgear,.loot li,.slot,#stats div,#up,#tut,.bag .cell';
 const skip='#pad button,#pad *,.sw,[role=switch],.cdot,.dots button,.tickbox,.hsel,.efan button,[type=file],#joy';let n=0;
 for(const e of document.querySelectorAll(sel)){if(!e.offsetWidth||e.matches(skip)||getComputedStyle(e).visibility=='hidden')continue;n++;
  const s=getComputedStyle(e),c=[s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomRightRadius,s.borderBottomLeftRadius].map(parseFloat);
  if(!(c[0]>0&&c[0]<c[1]&&c[0]==c[2]&&c[1]==c[3]))out.push((e.id?'#'+e.id:e.tagName+'.'+e.className)+' '+c.join(','))}return{n,out:[...new Set(out)]}});
 ok(r.n>0&&!r.out.length,n+': '+r.n+' checked'+(r.out.length?', not slanted: '+r.out.slice(0,8).join(' | '):''));await pg.screenshot({path:'shape_'+n+'.png'})};
const step=async(n,f)=>{try{await f()}catch(e){ok(false,n+' '+e.message.split('\n')[0])}};
const fresh=async()=>{await pg.reload();await wait(700)},menu=async()=>{await ev(()=>__t.menu());await wait(400)};
await ev(()=>{__t.save('name','Kab');__t.save('getNo',1);__t.save('face',[1,1,1,0,0,0]);__t.me.name='Kab';__t.me.c='mage';__t.start('story',{me:__t.me})});await wait(1200);
await step('quest',async()=>{await pg.click('#qbtn');await look('quest')});
await fresh();
for(const[n,go]of[['menu',async()=>{}],['player',()=>pg.click('#plate')],['heroes',()=>pg.click('#editMe')],['delete',async()=>{await pg.click('#editMe');await pg.click('.hcard [data-do=remove]')}],
 ['character',async()=>ev(()=>__t.character())],['charstats',async()=>{await ev(()=>__t.character());await pg.click('[data-tab=stats]')}],['chargear',async()=>{await ev(()=>__t.character());await pg.click('[data-tab=gear]')}],
 ['story',async()=>{await pg.click('#story');await wait(300);await pg.click('.hcard [data-do=play]')}],['ach',()=>pg.click('#mAch')],['stats',()=>pg.click('#mStats')],['class',()=>pg.click('#solo')],
 ['maps',async()=>{await pg.click('#solo');await pg.click('#next')}],['coop',()=>pg.click('#multi')],['settings',()=>pg.click('#menuSet')],['help',()=>pg.click('#how')],['daily',()=>pg.click('#mDaily')]])
 await step(n,async()=>{await menu();await go();await look(n)});
const run=async()=>{await fresh();await ev(()=>{__t.me.c='knight';__t.start('wave',{me:__t.me})});await wait(1500)};
await step('game',async()=>{await run();await look('game')});
await step('leave',async()=>{await pg.click('#leave');await look('leave')});
await step('bag',async()=>{await run();await pg.click('#invB');await look('bag')});
await step('sheet',async()=>{await run();await pg.click('#bagB');await look('sheet')});
await step('perks',async()=>{await run();await ev(()=>{const G=__t.G,q=G.p.me;G.timer=50;q.pk={};q.offer=[0,1,2];q.offerT=10});await look('perks')});
await step('reward',async()=>{await ev(()=>{const q=__t.G.p.me;delete q.offer;q.rw=[2,false];q.rwT=10});await look('reward')});
await step('tutorial',async()=>{await fresh();await ev(()=>{__t.me.c='knight';__t.heroStep('story')});await pg.click('#next');await wait(400);await look('tutpage');await pg.click('#tgo');await wait(1500);await look('tutorial')});
await step('lobby',async()=>{await fresh();await ev(()=>__t.lobbyTest('host',2));await wait(600);await look('lobby')});
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)});
