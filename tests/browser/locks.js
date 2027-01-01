// Every locked choice shows a padlock, explains how to win it and changes nothing
const {chromium}=require('playwright');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
for(const[w,h,touch]of[[844,390,true],[667,375,true],[1280,720,false]]){
  const pg=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});pg.on('pageerror',e=>errs.push(e.message));
  const wait=ms=>pg.waitForTimeout(ms),t=f=>pg.evaluate(f),press=s=>touch?pg.tap(s,{force:true}):pg.click(s,{force:true});
  await pg.goto('file://'+__dirname+'/index.html');await wait(700);
  await t(()=>{localStorage.clear();localStorage.setItem('ew_face','[0,0,1,0,0,0]');__t.me.name='Kab';__t.menu()});await wait(400);
  const pop=()=>t(()=>{const p=document.querySelector('.lockpop');if(!p)return null;const r=p.getBoundingClientRect();return{text:p.textContent,on:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,n:document.querySelectorAll('.lockpop').length}});
  const check=async(sel,word,name)=>{await press(sel);await wait(200);const p=await pop();ok(p&&p.on&&p.n==1&&p.text.includes(word),w+' '+name+' '+JSON.stringify(p))};
  // class picker: the secret class and the fourth ability
  await t(()=>__t.heroStep('story'));await wait(500);
  const was=await t(()=>document.querySelector('.card.sel').dataset.k);
  ok(await t(()=>document.querySelectorAll('.hpick [data-lock] .lockb').length)==4,w+' picker shows four padlocks');
  await check('.card.secret','Heroic','secret class');ok(await t(()=>document.querySelector('.card.sel').dataset.k)==was,w+' a locked card is not picked');
  await pg.screenshot({path:'lk_pick'+w+'.png'});
  await check('#skills .later','wave 15','fourth ability');
  await press('.hpick header h2');await wait(150);ok(!await pop(),w+' tapping elsewhere closes it');
  // Player and Character screens: every locked choice explains itself and changes nothing
  await t(()=>__t.menu());await wait(400);await press('#plate');await wait(500);
  await check('.popt[data-title=champion]','50 survival bosses','title');
  await press('#back');await wait(400);await t(()=>__t.character());await wait(500);
  const before=await t(()=>localStorage.getItem('ew_ach'));
  await check('.popt[data-cape="1"]','100 ★','cape');
  await pg.screenshot({path:'lk_cape'+w+'.png'});
  await press('[data-tab=bg]');await wait(200);await check('.popt[data-bg=ember]','300 ★','backdrop');
  await press('[data-tab=pet]');await wait(200);await check('.popt[data-pet="1"]','Heroic','pet');
  ok(await t(()=>localStorage.getItem('ew_ach'))===before&&!await t(()=>document.querySelector('.popt[data-pet="1"].on')),w+' nothing was worn');
  if(!touch){await pg.mouse.move(2,2);await wait(150);ok(!await pop(),'leaving closes it');await pg.hover('.popt[data-pet="1"]',{force:true});await wait(200);ok(await pop(),'hover opens it')}
  await press('#back');await wait(400);ok(!await pop(),w+' gone with the screen');
  // story map
  await t(()=>__t.heroStep('story'));await wait(300);await pg.click('#next');await wait(300);await pg.click('#tskip');await wait(600);await t(()=>__t.menu());await wait(400);await press('#story');await wait(600);
  if(await pg.$('.cmap')){await check('.cmap .node[data-lock]','Finish stage','locked stage');await pg.screenshot({path:'lk_map'+w+'.png'});ok(await pg.$('.cmap'),w+' still on the map')}else console.log('note: no story map for a new player');
  await pg.evaluate(()=>{});
}
console.log('errors',JSON.stringify(errs));await b.close()})();
