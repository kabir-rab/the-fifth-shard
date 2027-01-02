// The story book: one button on the story map, written about the hero, pages opening as stages are cleared
const{chromium}=require('playwright');
const say=(ok,what)=>console.log(ok?'ok  ':'FAIL',what);
(async()=>{const b=await chromium.launch(),errs=[];
for(const[w,h]of[[568,320],[844,390]]){const size=' ('+w+'x'+h+')';
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const wait=ms=>p.waitForTimeout(ms),spread=()=>p.evaluate(()=>+document.querySelector('#book').dataset.spread),text=()=>p.evaluate(()=>document.querySelector('#book').innerText);
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
// a hero part way through: stage 9 is next, so eight are cleared
await p.evaluate(()=>{localStorage.clear();__t.hero();__t.me.name='Tess';__t.me.c='mage';__t.start('story',{me:__t.me})});await wait(900);
await p.evaluate(()=>{const s=__t.load('story');s.reach=8;s.level='ford';s.phase='talk';__t.save('story',s)});
await p.reload();await p.waitForSelector('#story');await p.click('#story');await p.click('.hcard .hsel');await p.waitForSelector('#bookB');
say(await p.evaluate(()=>{const r=document.querySelector('#bookB').getBoundingClientRect();return r.right<=innerWidth&&r.top>=0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#bookB')!=null&&[...document.querySelectorAll('.cmap header > *')].every(e=>{const q=e.getBoundingClientRect(),t=document.createRange();t.selectNodeContents(e);return t.getBoundingClientRect().right<r.left||t.getBoundingClientRect().top>r.bottom})}),'one book button, clear of the title'+size);
say(await p.evaluate(()=>document.querySelector('#bookB').classList.contains('new')),'it wears a dot while pages are unread'+size);
await p.click('#bookB');await wait(500);
say(await spread()==0&&/Tess/.test(await text()),'it opens on a cover with the hero\'s name'+size);
await p.screenshot({path:'book-cover'+w+'.png'});
await p.click('#book .bk-cover');await wait(700);
say(await spread()==1&&await p.locator('#book [data-go]:visible').count()>=10,'then the contents'+size);
await p.screenshot({path:'book-toc'+w+'.png'});
const rows=await p.locator('#book [data-go]:visible').allInnerTexts();
say(rows.filter(t=>/Clear stage/i.test(t)).length==4,'four pages still locked after eight stages'+size);
await p.keyboard.press('ArrowRight');await wait(700);say(await spread()==2,'arrow keys turn the page'+size);
// the page-turning buttons: beside the book, and the next one only while there is something left to read
const clear=()=>p.evaluate(()=>{const b=document.querySelector('#book .bk-book').getBoundingClientRect();return['.bk-rew','.bk-fwd'].every(s=>{const e=document.querySelector('#book '+s),r=e.getBoundingClientRect();return!e.hidden&&r.width>=36&&r.left>=0&&r.right<=innerWidth&&(r.right<=b.left||r.left>=b.right)&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest(s)!=null})});
say(await clear(),'back and next buttons show, clear of the pages'+size);await p.screenshot({path:'book-arrows'+w+'.png'});
await p.click('#book .bk-fwd');await wait(700);const on=await spread();await p.click('#book .bk-rew');await wait(700);
say(on==3&&await spread()==2,'the buttons turn the page both ways'+size);
for(let i=0;i<5;i++){await p.click('#book .bk-fwd');await wait(100)}await wait(600);
say(await spread()==7&&!await p.isVisible('#book .bk-fwd')&&await p.isVisible('#book .bk-rew'),'no next button on the last open page'+size);
await p.keyboard.press('ArrowRight');await wait(700);say(await spread()==8,'swiping or keys still reach the locked pages'+size);
for(let i=0;i<6;i++)await p.keyboard.press('ArrowLeft');await wait(700);
const box=await p.evaluate(()=>{const r=document.querySelector('#book').getBoundingClientRect();return[r.width,r.height]});
// every page: the words fit, and a locked one gives nothing away
let fits=true,named=false,locked=0;
for(let i=2;i<12;i++){
  await wait(650);
  const r=await p.evaluate(()=>{const e=document.querySelector('#book');const over=[...e.querySelectorAll('*')].filter(n=>n.offsetParent&&/auto|scroll/.test(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight+1).length;return{over,t:e.innerText}});
  if(r.over)fits=false;if(/Tess/.test(r.t))named=true;if(/not yet written/i.test(r.t))locked++;
  if(i==5)await p.screenshot({path:'book-page'+w+'.png'});
  await p.keyboard.press('ArrowRight');
}
say(fits,'every page fits without scrolling'+size);say(named,'the hero is in the story by name'+size);say(locked==4,'locked pages say so ('+locked+')'+size);
for(let i=0;i<5;i++)await p.keyboard.press('ArrowLeft');await wait(900);const at=await spread();
await p.click('#book .bk-close');await wait(300);
say(!await p.$('#book')&&!await p.evaluate(()=>document.querySelector('#bookB').classList.contains('new')),'close shuts it and the dot is gone'+size);
await p.click('#bookB');await wait(500);say(await spread()==at,'it opens where it was left ('+at+')'+size);
await p.goBack().catch(()=>{});await wait(500);say(!await p.$('#book')&&!!await p.$('#bookB'),'the phone\'s Back button closes only the book'+size);
await p.click('#bookB');await wait(500);await p.keyboard.press('Escape');await wait(300);say(!await p.$('#book'),'so does Escape'+size);
await ctx.close()}
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
