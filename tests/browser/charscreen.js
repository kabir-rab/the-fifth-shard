// The character screen: one window for Hero and Pet, a header that stays, and changing pet
const{chromium}=require('playwright');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
(async()=>{const b=await chromium.launch(),errs=[];
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),t=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(600);
await t(()=>{localStorage.clear();localStorage.setItem('ew_name','"Wwwwwwwwwwww"');localStorage.setItem('ew_face','[0,0,1,0,0,0]')});await pg.reload();await wait(800);
await t(()=>{__t.me.c='knight';__t.start('wave',{me:__t.me})});await wait(900);
await pg.click('#bagB');await wait(500);
const box=()=>t(()=>{const r=document.querySelector('#char .box').getBoundingClientRect();return[r.x,r.y,r.width,r.height].map(Math.round).join()});
const hero=await box();
const m=await t(()=>{const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect(),bx=q('#char .box'),mid=r=>r.left+r.width/2;
  return{over:bx.scrollHeight-bx.clientHeight,stats:r('#stats').bottom-r('#char .box').bottom,off:Math.abs(mid(r('#ctabs'))-mid(r('#char .box'))),sub:q('#cname small').textContent,cut:q('#cname small').scrollWidth-q('#cname small').clientWidth,
    tap:Math.min(...[...document.querySelectorAll('#ctabs button,#cx')].map(e=>e.getBoundingClientRect().height))}});
ok(m.off<=1&&m.tap>=44,w+' switch centred, header buttons tappable '+JSON.stringify(m));
ok(/^Level 1 Knight( · \d of 9 story rewards)?$/.test(m.sub),w+' line under the name: '+m.sub);
if(h==390)ok(m.stats<=0,'slots, buttons and stats fit without scrolling '+m.stats);
await pg.screenshot({path:'cs-hero'+w+'.png'});
const long=await t(()=>{drawHead({name:'Wwwwwwwwwwww',lv:12,c:'knight',u:0});const e=document.querySelector('#cname small');return[e.textContent,e.scrollWidth-e.clientWidth]});
ok(long[0]==='Level 12 Knight · 0 of 9 story rewards'&&long[1]<=0,w+' the longest line fits '+JSON.stringify(long));
const head=await t(()=>{const q=s=>Math.round(document.querySelector(s).getBoundingClientRect().top);const a=[q('#cx'),q('#ctabs')];document.querySelector('#char .box').scrollTop=999;return[a,[q('#cx'),q('#ctabs')],document.querySelector('#char .box').scrollTop]});
ok(String(head[0])==String(head[1]),w+' header stays while the rest scrolls '+JSON.stringify(head));
await pg.click('[data-ct=pet]');await wait(300);
ok(await box()===hero,w+' same window on both tabs '+hero+' / '+await box());
ok((await pg.textContent('#cpet')).includes('No pet'),w+' a message with no pet');
await pg.screenshot({path:'cs-nopet'+w+'.png'});
// the pet page drawn with made-up data, as game.js will give it
const draw=(why,left,on=3,petNo=3)=>t(a=>{const[why,left,on,petNo]=a;window.__picked=[];
  const names=['Ember Sprite','Hoard Drake','Grumpy Crow','Bear Cub','Know-It-Owl','Grabby the Mimic'],col=['#ff8a3d','#ffc83a','#6a5cc0','#a8673a','#e8b45a','#b06a35'];
  const pet=petNo?[3,'Grumpy Crow','snap','#6a5cc0','hint','Finds lost pages, and complains']:0;
  window.__real({p:{pn:'Moaner'},pet,tab:'pet',cfg:{petTalk:false,petTag:true},swap:{left,why,pets:names.map((name,i)=>({id:i+1,name,color:col[i],open:i<3,on:i+1==on}))},onTab:()=>{},onCfg:()=>{},onPick:id=>window.__picked.push(id)})},[why,left,on,petNo]);
const note=()=>pg.textContent('.swapnote'),picked=()=>t(()=>window.__picked.join());
// the game redraws with its own empty list, so hold that back before drawing ours
await t(()=>{window.__real=drawPet;window.drawPet=()=>{}});
await draw('',2);await wait(200);
ok(await note()==='2 changes left on this map',w+' two changes left');
const s=await t(()=>{const a=[...document.querySelectorAll('.pets button')].map(e=>e.getBoundingClientRect()),bx=document.querySelector('#char .box');return{n:a.length,w:Math.round(Math.min(...a.map(r=>r.width))),h:Math.round(Math.min(...a.map(r=>r.height))),over:bx.scrollHeight-bx.clientHeight,lock:document.querySelectorAll('.pets [data-lock] .lockb svg').length}});
ok(s.n==6&&s.w>=44&&s.h>=44&&s.lock==3,w+' six pets, comfortably sized, three padlocked '+JSON.stringify(s));
if(h==390)ok(s.over<=0,'pet page fits without scrolling');
ok(await box()===hero,w+' window unchanged with the pet row '+await box());
await pg.screenshot({path:'cs-pet'+w+'.png'});
await pg.click('.pets [data-p="1"]');await pg.click('.pets [data-p="3"]');ok(await picked()==='1',w+' only another won pet can be picked: '+await picked());
await pg.click('.pets [data-p="5"]',{force:true});await wait(150);ok((await pg.textContent('.lockpop')).includes('four stars'),w+' a padlock says how to win it');
ok(await picked()==='1',w+' a locked pet is not picked');
await draw('',1);ok(await note()==='1 change left on this map',w+' one change left');
for(const[why,text]of[['combat','Not during combat'],['spent','No changes left on this map']]){await draw(why,0);await pg.click('.pets [data-p="1"]',{force:true});
  ok(await note()===text&&await picked()===''&&await pg.locator('.pets.off').count()==1,w+' blocked: '+text);await pg.screenshot({path:'cs-'+why+w+'.png'})}
await draw('',2,0,0);ok((await pg.textContent('#cpet')).includes('Pick one below'),w+' no pet walking, but pets won');
await cx.close()}
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
