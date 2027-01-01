// Achievements, titles and capes, starting as a player from an older version
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:340},acceptDownloads:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));
const wait=ms=>p.waitForTimeout(ms),shot=async n=>{await wait(500);await p.screenshot({path:n+'.png'})};
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
// a player from before this update
await p.evaluate(()=>{localStorage.clear();__t.save('name','Drakwar');__t.me.name='Drakwar';__t.save('stats',{runs:57,waves:212,kills:12480,bosses:21,best:{crypt:{wave:34,kills:400,hero:'Knight',level:9,players:1}}});__t.save('stars',{ashfall:3,graveyard:2,ossuary:3,crypt:3,whisper:1})});
await p.reload();await p.waitForSelector('#mAch');await shot('a_menu');
console.log('menu',await p.textContent('.mbtns'),'|',await p.textContent('.plate'));
await p.click('#mAch');await shot('a_list');console.log(await p.textContent('.ahead'),'| cards',await p.locator('.acard').count(),'earned',await p.locator('.acard.done').count());
await p.click('#aTitles');await shot('a_titles');await p.click('[data-title=slayer]');await p.click('[data-cape="1"]').catch(e=>console.log('cape locked'));await shot('a_titles2');
await p.click('#back');await p.click('#back');await p.click('#mStats');await shot('a_stats');
await p.click('#sShare');await p.waitForSelector('#pic img',{timeout:15000});await shot('a_share');
const data=await p.getAttribute('#pic img','src');require('fs').writeFileSync(__dirname+'/a_card.png',Buffer.from(data.split(',')[1],'base64'));
const dl=p.waitForEvent('download',{timeout:5000}).then(d=>d.suggestedFilename()).catch(()=>'none');await p.click('#svImg');console.log('saved as',await dl);
await p.click('#back');await p.click('#sScan');await wait(1500);await shot('a_scan');console.log('scan',await p.textContent('#scanNote'));
await p.click('#back');await p.click('#back');console.log('back at menu',!!await p.$('#mStats'),await p.textContent('.plate'));
// another player's link
const code=Buffer.from(JSON.stringify([1,'Priya','ranger','lord',1,3,[9,1210,41,230,9940,26,18,33,21],[['waves',9],['bosses',5],['medic',5]]])).toString('base64url');
await p.goto('file://'+__dirname+'/index.html?card='+code);await p.waitForSelector('.versus');await shot('a_player');console.log('card',(await p.textContent('.who')).slice(0,60));
await p.click('#back');
// play: banner, survival counting, end summary
await p.evaluate(()=>{__t.me.name='Drakwar';__t.me.c='knight';__t.start('wave',{me:__t.me})});await wait(600);
await p.evaluate(()=>{__t.G.chk=5;__t.G.elk=10});await wait(900);
console.log('banner',await p.textContent('#earned'),await p.getAttribute('#earned','class'));await shot('a_banner');
console.log('counts',await p.evaluate(()=>{const a=__t.load('ach');return JSON.stringify({c:a.c,title:a.title,got:a.got})}));
await p.evaluate(()=>{const m=Object.values(__t.G.p)[0];m.hp=0;m.down=true});await p.waitForSelector('#dlg:not(.hide) .result',{timeout:8000}).catch(()=>console.log('no summary'));await shot('a_over');
// new achievements: counts per tab, NEW marks, viewed only once scrolled into view
await p.evaluate(()=>{localStorage.clear();__t.save('name','Drakwar');__t.save('stats',{runs:57,waves:212,kills:12480,bosses:21,best:{}});__t.save('stars',{ashfall:3,graveyard:2,ossuary:3,crypt:3,whisper:1})});
const check=(name,ok)=>{console.log((ok?'ok ':'FAIL ')+name);if(!ok)process.exitCode=1};
const state=()=>p.evaluate(()=>{const g=document.querySelector('.agrid'),r=g.getBoundingClientRect(),cards=[...g.querySelectorAll('.acard')];
  const shown=e=>{const q=e.getBoundingClientRect();return (Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top))/q.height>=.6};
  return{unseen:__t.load('ach').unseen,order:cards.map(e=>e.dataset.id),marked:cards.filter(e=>e.matches('.new')).map(e=>e.dataset.id),marks:g.querySelectorAll('.newm').length,
    hiddenNew:cards.filter(e=>e.matches('.new')&&!shown(e)).map(e=>e.dataset.id),tabs:Object.fromEntries([...document.querySelectorAll('.atabs button')].map(b=>[b.dataset.cat,b.querySelector('em')?.textContent||'']))}});
await p.reload();await p.waitForSelector('#mAch');await p.click('#mAch');
const ids=await p.locator('.acard').evaluateAll(es=>es.map(e=>e.dataset.id));await p.click('#back');
await p.evaluate(ids=>{const a=__t.load('ach');ids.filter((_,i)=>i%2==0).forEach(id=>a.got[id]=a.got[id]||1);__t.save('ach',a)},ids);
const label=n=>n?n>9?'9+':String(n):'';
const menuBadge=()=>p.evaluate(()=>document.querySelector('#mAch em')?.textContent||'');
for(const[w,h]of[[844,390],[667,340]]){
  await p.setViewportSize({width:w,height:h});const at=w+'x'+h+' ';
  await p.evaluate(()=>{const a=__t.load('ach');if(a){a.unseen=Object.keys(a.got);__t.save('ach',a)}});
  await p.reload();await p.waitForSelector('#mAch');
  const total=await p.evaluate(()=>__t.load('ach').unseen.length);
  check(at+'menu badge '+total,await menuBadge()==label(total));
  // a narrow, short window leaves some of the new ones below the fold
  await p.setViewportSize({width:w,height:200});
  await p.click('#mAch');await wait(600);let s=await state();
  check(at+'every new tile marked',s.marked.length==total&&s.marks==total);
  check(at+'new ones first',s.order.slice(0,total).every(id=>s.marked.includes(id)));
  check(at+'only those off screen stay unseen '+s.unseen.length+' of '+total,s.unseen.length>0&&s.unseen.length<total&&s.unseen.every(id=>s.hiddenNew.includes(id))&&s.hiddenNew.every(id=>s.unseen.includes(id)));
  check(at+'All count is live',s.tabs.all==label(s.unseen.length));
  await p.setViewportSize({width:w,height:h});await wait(500);await shot('a_new_'+w);s=await state();
  const before=s.order.join(),left=s.unseen.length;
  await p.click('[data-cat=all]');await wait(300);s=await state();
  check(at+'redraw of the same tab keeps marks and order',s.marks==total&&s.order.join()==before);
  await p.evaluate(()=>document.querySelector('.agrid').scrollBy(0,120));await wait(400);s=await state();
  check(at+'scrolling views more',s.unseen.length<left||left==0);
  check(at+'All count after scroll',s.tabs.all==label(s.unseen.length));
  check(at+'order unchanged while viewing',s.order.join()==before);
  const clip=await p.evaluate(()=>[...document.querySelectorAll('.atabs em')].every(e=>{const q=e.getBoundingClientRect();return q.left>=0&&q.top>=0&&q.right<=innerWidth})&&document.querySelector('.atabs').scrollWidth<=document.querySelector('.atabs').clientWidth+4&&[...document.querySelectorAll('.atabs button')].every(b=>b.getBoundingClientRect().right<=innerWidth));
  check(at+'tab badges inside the screen',clip);
  // a category tab: its count is what is left of its own, and marks are only for those
  const cats=await p.evaluate(()=>{const ids=__t.load('ach').unseen;return[...document.querySelectorAll('.atabs [data-cat]')].slice(1).map(b=>b.dataset.cat)});
  const had=s.unseen,cat=cats.find(k=>s.tabs[k]);
  if(cat){const n=s.tabs[cat];await p.click(`[data-cat=${cat}]`);await wait(500);s=await state();
    check(at+'tab '+cat+' marks just its unviewed ones ('+n+')',label(s.marked.length)==n&&s.marked.every(id=>had.includes(id)));
    check(at+'its count and All drop',s.tabs[cat]==label(s.marked.filter(id=>s.unseen.includes(id)).length)&&s.tabs.all==label(s.unseen.length));
    await p.click('[data-cat=all]');await wait(400);s=await state();
    check(at+'marks of viewed ones gone after switching tabs',s.marked.every(id=>had.includes(id))&&s.marked.length<total)}
  // every tab, scrolled to the end, leaves nothing
  for(const k of['all',...cats]){await p.click(`[data-cat=${k}]`);await wait(350);
    for(let i=0;i<60;i++){const more=await p.evaluate(()=>{const g=document.querySelector('.agrid'),y=g.scrollTop;g.scrollBy(0,g.clientHeight/2);return g.scrollTop>y});await wait(60);if(!more)break}}
  s=await state();check(at+'all viewed, no badges',!s.unseen.length&&Object.values(s.tabs).every(v=>!v));
  await p.click('#back');await p.waitForSelector('#mAch');check(at+'menu badge gone',await menuBadge()=='');
  await p.click('#mAch');await wait(300);s=await state();check(at+'no marks after leaving',!s.marks);await p.click('#back');
}
// leaving through Titles drops the marks too
await p.evaluate(()=>{const a=__t.load('ach');a.unseen=Object.keys(a.got).slice(0,1);__t.save('ach',a)});await p.reload();await p.waitForSelector('#mAch');
await p.click('#mAch');await wait(500);check('one marked',(await state()).marks==1);
await p.click('#aTitles');await p.click('#back');await p.waitForSelector('.agrid');check('gone after Titles',!(await state()).marks);await p.click('#back');
// without IntersectionObserver
await p.evaluate(()=>{const a=__t.load('ach');a.unseen=Object.keys(a.got);__t.save('ach',a)});await p.reload();await p.waitForSelector('#mAch');await p.evaluate(()=>window.IntersectionObserver=undefined);await p.setViewportSize({width:667,height:200});
await p.click('#mAch');await wait(500);{const s=await state();check('fallback views what shows',s.unseen.length>0&&s.unseen.length<s.marks&&s.unseen.every(id=>s.hiddenNew.includes(id)));
  await p.evaluate(()=>document.querySelector('.agrid').scrollBy(0,150));await wait(300);check('fallback on scroll',(await state()).unseen.length<s.unseen.length)}
await p.setViewportSize({width:720,height:340});
console.log('errors',errs.slice(0,6));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));console.log(errs.slice(0,5));process.exit(1)});
