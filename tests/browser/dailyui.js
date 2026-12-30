// v4.35.0 block C: the daily tasks screen, from the menu and drawn from hand-made data at small landscape sizes
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs');
(async()=>{
// the screen on its own, so it can be given any data: same stand-in 3D engine as the game
const esbuild=process.env.ESBUILD||__dirname+'/../../node_modules/.bin/esbuild';
const lib=execFileSync(fs.existsSync(esbuild)?esbuild:'esbuild',[__dirname+'/ui/daily.js','--bundle','--platform=neutral','--format=iife','--global-name=__daily','--external:three','--external:three/*','--log-level=warning'],{maxBuffer:1<<26}).toString()
  .replace(/__toESM\((__require\("three[^"]*"\))(, 1)?\)/g,'$1');
const b=await chromium.launch(),errs=[];
const pics='k=>\'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="24" r="14" fill="%23e8b890"/><path d="M8 64c2-22 14-26 24-26s22 4 24 26z" fill="%236f8f5a"/></svg>\'';
for(const[w,h]of[[667,375],[844,390]]){
  const pg=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true});
  pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>m.type()=='error'&&errs.push(m.text()));
  await pg.goto('file://'+__dirname+'/index.html');await pg.waitForTimeout(800);
  const t=(f,a)=>pg.evaluate(f,a),ok=(c,m)=>{if(!c)console.log('FAIL',w,m)},wait=ms=>pg.waitForTimeout(ms);
  await t(()=>{localStorage.clear();localStorage.setItem('ew_face','[0,0,1,0,0,0]');__t.me.name='Tess';__t.me.c='knight';__t.menu()});await wait(300);
  await pg.click('#mDaily');await wait(400);
  ok(await pg.$('.daily #twist')&&await pg.$('.daily #back'),'screen opens from the menu');
  ok((await t(()=>document.querySelectorAll('.dy-heroes li').length))==8,'eight heroes');
  await pg.screenshot({path:`dailyui${w}-live.png`});
  await pg.addScriptTag({content:lib});
  const keys=await t(()=>[...document.querySelectorAll('.dy-heroes li')].map(l=>l.dataset.hero));
  const task=(id,group,text,have,goal)=>({id,group,text,have,goal,done:have>=goal});
  const tasks=[task('kill','endless','Defeat 60 foes in the Endless World',23,60),task('chest','endless','Open 3 chests in the Endless World',3,3),task('stage','story','Clear a story stage',0,1),
    task('wave','survival','Reach wave 12 in Survival',7,12),task('twist','survival','Reach wave 8 in today’s twist run',0,8)];
  const data=o=>({date:'2026-12-30',tasks,done:1,allDone:false,day:6,next:keys[2],won:keys.slice(0,2),...o});
  // the menu's own back and twist handlers stay, as the two buttons are moved across
  // pictures go in after the stand-in engine has finished its own, which would otherwise replace them
  const draw=async(d,art)=>{await t(d=>{const old=document.querySelector('.daily'),box=document.createElement('div');box.innerHTML=__daily.dailyHtml({back:'<i></i>',d});const el=box.firstChild;
    el.firstChild.replaceWith(old.querySelector('#back'));el.querySelector('#twist').replaceWith(old.querySelector('#twist'));old.replaceWith(el)},d);
    await wait(500);if(art)await t(pics=>document.querySelectorAll('.daily img.face').forEach(i=>i.src=eval(pics)()),pics)};
  const fits=()=>t(()=>{const s=document.querySelector('.daily');return{tall:s.scrollHeight-s.clientHeight,wide:s.scrollWidth-s.clientWidth}});
  const check=async(label)=>{const f=await fits();ok(f.tall<=0&&f.wide<=0,label+' needs scrolling '+JSON.stringify(f));
    ok(await t(()=>{const e=document.querySelector('#twist'),r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.bottom<=innerHeight&&hit===e}),label+' twist button reachable')};

  await draw(data(),true);await wait(300);await check('part way');await pg.screenshot({path:`dailyui${w}.png`});
  ok((await t(()=>document.querySelectorAll('.dy-task').length))==5,'five tasks');
  ok((await t(()=>document.querySelectorAll('.dy-task.done').length))==1,'one done');
  ok((await t(()=>document.querySelectorAll('.dy-shard.lit').length))==6&&(await t(()=>document.querySelectorAll('.dy-shard').length))==14,'6 of 14 shards lit');
  ok((await t(()=>document.querySelectorAll('.dy-heroes .won').length))==2&&(await t(()=>document.querySelectorAll('.dy-heroes .next').length))==1,'two won, one next');
  const text=await pg.textContent('.daily');
  ok(text.includes('wave 7 / 12')&&text.includes('23 / 60'),'counts read');
  ok(text.includes('15 days in a row')&&text.includes('current 15 starts again'),'the rule is stated');

  await draw(data(),false);await wait(200);await check('no pictures');await pg.screenshot({path:`dailyui${w}-nopics.png`});
  // long names, all done, last day
  await draw(data({tasks:tasks.map(x=>({...x,have:x.goal,done:true})),done:5,allDone:true,day:14,next:keys[4],won:keys.slice(0,4)}),true);await wait(200);await check('all done');await pg.screenshot({path:`dailyui${w}-done.png`});
  ok(!await pg.$('.dy-shard.today')&&!await pg.$('.dy-prize.today'),'nothing waiting when today is done');
  await draw(data({day:14}),true);ok(await pg.$('.dy-prize.today'),'the hero is the fifteenth day');
  await draw(data({day:0,next:null,won:keys}),true);await wait(200);await check('all won');await pg.screenshot({path:`dailyui${w}-allwon.png`});
  ok((await t(()=>document.querySelectorAll('.dy-shard').length))==15&&(await t(()=>document.querySelectorAll('.dy-heroes .won').length))==8,'all won');
  await draw({date:'2026-12-30',tasks:[],done:0,allDone:false,day:0,next:keys[0],won:[]},false);await check('empty');

  await pg.click('#back');await wait(300);ok(await pg.$('#mDaily'),'back to the menu');
  await pg.click('#mDaily');await wait(200);await pg.click('#twist');await wait(400);ok(!await pg.$('.daily'),'twist leaves for the run');
  await pg.close();
}
console.log('errors',errs.filter(e=>!/audio|ERR_FILE|ERR_INVALID_URL/.test(e)));await b.close();
})();
