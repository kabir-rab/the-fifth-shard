// The maps, the class sets and the achievements working together
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch(),pg=await(await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true})).newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);
const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(600);
await ev(()=>{__t.me.c='knight';__t.start('story',{me:__t.me})});await wait(900);
await ev(()=>{const p=__t.G.p.me;p.lv=15;__t.G.stage=19;__t.G.camp=-1;__t.enterStage();__t.save('beaten',1)});await wait(500);
await ev(()=>__t.menu());await wait(300);await pg.click('#story');await pg.click('.hcard.main [data-do="play"]');await wait(600);await pg.click('#endB');await wait(2000);
await ev(()=>{window.__calm=setInterval(()=>{const p=__t.G?.p.me;if(p)p.sh=99},100);window.__r=Math.random});
const sets=()=>ev(()=>{const p=__t.G.p.me;return{bag:(p.bag||[]).filter(i=>i.set).length,worn:Object.values(p.eq||{}).filter(i=>i&&i.set).length,ground:__t.G.drops.filter(d=>d.set).length}});
// walk among foes with luck forced, then attack until one falls
const fight=async()=>{await ev(()=>{Math.random=()=>0.0001});for(let i=0;i<60;i++){await ev(()=>{const G=__t.G,p=G.p.me,e=G.en[0];if(e){p.x=e.x;p.z=e.z+1;e.hp=0.01}else{const g=G.w.groups.find((g,i)=>!G.dead[i]);p.x=g.x??g.a.x;p.z=(g.z??g.a.z)+4}});await pg.keyboard.down('Space');await wait(120);await pg.keyboard.up('Space');const s=await sets();if(s.bag+s.worn+s.ground)break}await ev(()=>{Math.random=window.__r})};
await fight();let s=await sets();ok(s.bag+s.worn+s.ground>0,'a foe drops a set piece '+JSON.stringify(s));
await ev(()=>{const G=__t.G,p=G.p.me;for(const d of G.drops)if(d.set){d.x=p.x+30;d.z=p.z}});
await ev(()=>__t.menu());await wait(500);
const kept=await ev(()=>{const p=__t.load('story').p;return[...(p.bag||[]),...Object.values(p.eq||{})].filter(i=>i&&i.set).map(i=>i.set)});
ok(kept.length>0&&kept.every(x=>x=='knight'),'leaving keeps the set piece, even one left on the ground '+kept);
const ach=await ev(()=>__t.load('ach',{}));ok(ach.flags?.glow,'the First Glow achievement counts it');ok((ach.lands||[]).length>0,'and the land counts too');
ok((await ev(()=>window.VER||document.body.textContent)).includes('4.40.0'),'version shows');
console.log('errors',JSON.stringify(errs.slice(0,5)));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));console.log(errs.slice(0,5));process.exit(1)});
