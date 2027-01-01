// The hero creator: every choice fits and can be tapped, and nothing is saved before Save
const {chromium}=require('playwright');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
for(const[w,h]of[[844,390],[667,375]]){
  const pg=await b.newPage({viewport:{width:w,height:h}});pg.on('pageerror',e=>errs.push(e.message));
  const wait=ms=>pg.waitForTimeout(ms),t=f=>pg.evaluate(f);
  await pg.goto('file://'+__dirname+'/index.html?fresh');await wait(700);
  await t(()=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');__t.me.name='Kab';__t.menu()});await wait(500);
  ok(await pg.$('.creator')&&!await pg.$('.creator #back'),w+' a player with a name but no hero is asked once');
  // every tab fits and its choices can be tapped
  for(let n=0;n<6;n++){await pg.click(`.creator [data-t="${n}"]`);await wait(60);await pg.click('.creator [data-v="1"]');await wait(60);ok(await pg.$('.creator [data-v="1"].on'),'tab '+n+' picks')}
  ok(await t(()=>localStorage.getItem('ew_face'))===null,'nothing saved before Save');
  await pg.click('.creator [data-t="0"]');await pg.screenshot({path:'cr'+w+'.png'});
  const fit=await t(()=>[...document.querySelectorAll('.creator nav button,.creator footer button')].every(e=>{const r=e.getBoundingClientRect();return r.bottom<=innerHeight&&r.right<=innerWidth&&r.height>=28}));ok(fit,w+' buttons fit');
  await pg.click('#csave');await wait(400);
  ok(await t(()=>localStorage.getItem('ew_face'))==='[1,1,1,1,1,1]','saved');ok(await pg.isVisible('#story'),'back at the menu');
  await t(()=>__t.heroStep('story'));await wait(500);await pg.screenshot({path:'cl'+w+'.png'});
  const info=await t(()=>({who:!!document.querySelector('#who').textContent,skills:document.querySelector('#skills').textContent.length>40,emb:document.querySelectorAll('.faces .card .emblem').length,look:!!document.querySelector('#look'),
    start:(()=>{const s=document.querySelector('#next').getBoundingClientRect();return[...document.querySelectorAll('.faces .card')].every(c=>c.getBoundingClientRect().right<=s.left)})(),
    clash:(()=>{const a=document.querySelector('#look').getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(document.querySelector('.hpick header h2'));const r=rg.getBoundingClientRect();return a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom})()}));
  ok(info.who&&info.skills&&info.emb>=4&&info.look&&!info.clash&&info.start,w+' class picker '+JSON.stringify(info));
  await pg.click('#look');await wait(400);ok(await pg.$('.creator #back'),'Edit look can be left');
  await pg.click('.creator [data-t="2"]');await pg.click('.creator [data-v="4"]');await pg.click('.creator #back');await wait(400);
  ok(await t(()=>localStorage.getItem('ew_face'))==='[1,1,1,1,1,1]'&&await pg.$('.hpick'),'back throws the change away');
}
console.log('errors',JSON.stringify(errs));await b.close()})();
