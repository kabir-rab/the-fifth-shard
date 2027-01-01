// Six capes, each with its own crest
const {chromium}=require('playwright');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms);
await pg.goto('file://'+__dirname+'/index.html');await wait(700);
await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');localStorage.setItem('ew_ach',JSON.stringify({got:{foes:40,waves:40,bosses:40},cape:1,av:{asked:1}}))});await pg.reload();await wait(800);
await pg.evaluate(()=>__t.character());await wait(400);await pg.click('[data-tab=cape]');await wait(300);
ok(await pg.locator('.popt[data-cape] .crest').count()==6,'six capes, each with its crest');
const note=await pg.textContent('.plist .pnote');ok(/Crest: /.test(note),note);
for(const w of[[844,390],[667,375]]){await pg.setViewportSize({width:w[0],height:w[1]});await wait(300);await pg.screenshot({path:'capes'+w[0]+'.png'})}
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
