// How to play: seven topics down the side with pictures, and the tutorial button always there
const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:667,height:375},hasTouch:true,isMobile:true}),errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>m.type()=='error'&&errs.push(m.text()));
await pg.goto('file://'+__dirname+'/index.html');await pg.waitForTimeout(800);
const t=(f,a)=>pg.evaluate(f,a),ok=(c,m)=>{if(!c)console.log('FAIL',m)},wait=ms=>pg.waitForTimeout(ms);
// on screen and not covered by anything, without scrolling
const reachable=sel=>t(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&(hit===e||e.contains(hit))},sel);
const asked=async()=>await pg.isVisible('#dlg')&&(await pg.textContent('#dlg')).includes('leaves your current run');
await t(()=>{localStorage.clear();localStorage.setItem('ew_face','[0,0,1,0,0,0]');__t.me.name='Tess';__t.me.c='knight';__t.menu()});await wait(300);

// from the menu
await pg.click('#how');await wait(300);
const topics=await t(()=>document.querySelectorAll('#set [data-p]').length);ok(topics==7,'seven topics '+topics);
for(let i=0;i<topics;i++){await pg.click(`#set [data-p="${i}"]`);await wait(150);
  ok(await reachable('#htut'),'tutorial button on topic '+i);ok(await reachable(`#set [data-p="${i}"]`),'side menu fits, topic '+i);
  ok(await t(()=>[...document.querySelectorAll('#set .help img')].length>6&&[...document.querySelectorAll('#set .help img')].every(e=>e.complete&&e.naturalWidth>0)),'pictures load on topic '+i);
  ok(await t(()=>{const p=document.querySelector('#set .page');return p.scrollWidth<=p.clientWidth+1}),'nothing spills sideways on topic '+i);
  await pg.screenshot({path:'help'+i+'.png'});
  await pg.click('#set [data-more]');await wait(150);ok(await t(()=>document.querySelector('#set .more').textContent.length>80),'more detail on topic '+i);
  await pg.click('#set [data-more]');await wait(100);ok(!await pg.$('#set .more'),'less hides it')}
await pg.click('#set [data-p="0"]');await wait(200);await pg.click('#set [data-go]');await wait(200);
ok((await pg.textContent('#set .page h3')).includes('Heroes'),'Next walks on');
await pg.click('#set [data-more]');await pg.click('#set [data-h="mage"]');await wait(150);ok((await pg.textContent('#set .more')).includes('Meteor'),'class abilities under Heroes');
await pg.click('#htut');await wait(400);
ok(!await pg.isVisible('#set'),'settings closed');ok(!await pg.isVisible('#dlg'),'nothing to confirm on the menu');
ok(await pg.$('.hpick'),'with no hero yet, one is made first');await pg.click('.hpick [data-k="knight"]');await pg.click('#next');await wait(500);await pg.click('#csave');await wait(600);
ok(await pg.$('.tpage'),'tutorial page from the menu');await pg.screenshot({path:'helptut2.png'});
await pg.click('#tgo');await wait(400);ok(await t(()=>__t.G.tut===0),'tutorial starts from the menu');

// from inside a story run
await t(()=>__t.menu());await wait(300);
await t(()=>__t.heroStep('story'));await wait(200);await pg.click('#next');await wait(300);await pg.click('#tskip');await wait(500);
ok(await t(()=>__t.G&&__t.G.tut==null),'story running');
await t(()=>{window.__run=__t.G});
const open=async()=>{await pg.click('#setB');await wait(200);await pg.click('#sh');await wait(300)};
await open();ok(await reachable('#htut'),'button reachable in game');await pg.screenshot({path:'helptut3.png'});
await pg.click('#sbk');await wait(200);await pg.click('#sh');await wait(300);ok(await pg.$('#htut'),'button still there after Back');
await pg.click('#htut');await wait(300);
ok(!await pg.isVisible('#set'),'settings closed in game');ok(await asked(),'asks before leaving');await pg.screenshot({path:'helptut4.png'});
await pg.click('#dlg button:text-is("Stay")');await wait(300);
ok(!await pg.isVisible('#dlg')&&await t(()=>__t.G===window.__run),'Stay keeps the run');
await open();await pg.click('#htut');await wait(300);ok(await asked(),'asks again');
await pg.click('#dlg button:text-is("Play tutorial")');await wait(500);
ok(await pg.$('.tpage')&&await t(()=>__t.G==null),'tutorial page from a run');
await pg.click('#tgo');await wait(400);ok(await t(()=>__t.G.tut===0),'tutorial starts from a run');
console.log('errors',errs.filter(e=>!/audio|ERR_FILE/.test(e)));await b.close();
})();
