// Pets: locked and won states, then a story with a pet where each stall can be opened
const {chromium}=require('playwright');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms),t=f=>pg.evaluate(f);
await pg.goto('file://'+__dirname+'/index.html');await wait(700);
const open=async got=>{await pg.evaluate(g=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');localStorage.setItem('ew_ach',JSON.stringify({got:g}))},got);await pg.reload();await wait(800);await pg.evaluate(()=>__t.character());await wait(400);await pg.click('[data-tab=pet]');await wait(200)};
await open({});ok(await pg.locator('.popt[data-pet][data-lock]').count()==6,'all six locked at first');
await pg.click('.popt[data-pet="3"]',{force:true});await wait(200);ok((await pg.textContent('.lockpop')).includes('Hint'),'hidden pet gives only a hint');
await open({hoard:1,snap:1,reaver:1});ok(await pg.locator('.popt[data-pet][data-lock]').count()==3,'three won, sprite, owl and mimic still locked');
ok((await pg.textContent('.popt.on b'))=='Hoard Drake','first won pet walks by itself');
for(const[n,name]of[[3,'Grumpy Crow'],[4,'Bear Cub'],[0,'No pet']]){await pg.click(`.popt[data-pet="${n}"]`);await wait(150);ok((await pg.textContent('.popt.on b'))==name,'chose '+name)}
await pg.screenshot({path:'pets.png'});
// a story with a pet, then each stall can be reached and opened
await pg.click('.popt[data-pet="4"]');await t(()=>{__t.me.c='knight';__t.heroStep('story')});await wait(300);await pg.click('#next');await wait(300);await pg.click('#tskip');await wait(900);
ok(await t(()=>__t.G.p.me.pt===4),'the cub comes along');
for(let i=0;i<3;i++){const got=await pg.evaluate(async i=>{const g=__t.G,p=g.p.me,s=g.L.shops[i];for(const e of g.en)e.hp=0;p.x=s.x;p.z=s.z+1.5;await new Promise(r=>setTimeout(r,500));const moved=Math.hypot(p.x-s.x,p.z-(s.z+1.5));return{moved:+moved.toFixed(2),talk:!document.querySelector('#talk').classList.contains('hide')}},i);
  ok(got.moved<.05&&got.talk,'stall '+i+' can be walked to and offers Shop '+JSON.stringify(got))}
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
