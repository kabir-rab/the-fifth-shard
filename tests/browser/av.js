// Main menu and Player screen: the first share offers the profile once, and the layout
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:340},acceptDownloads:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
const wait=ms=>p.waitForTimeout(ms),shot=async n=>{await wait(450);await p.screenshot({path:n+'.png'})};
const box=s=>p.locator(s).first().boundingBox();
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
await p.evaluate(()=>{localStorage.clear();__t.save('name','Drakwar')});await p.reload();await p.waitForSelector('#editMe');await shot('v_menu');
console.log('stage',JSON.stringify(await box('.hstage')),'plate',JSON.stringify(await box('#plate')),'mbtns',JSON.stringify(await box('.mbtns')),'edit',JSON.stringify(await box('#editMe')));
const s=await box('.hstage');await p.mouse.click(s.x+s.width/2,s.y+s.height/2);await p.mouse.move(s.x+40,s.y+80);await p.mouse.down();await p.mouse.move(s.x+140,s.y+80);await p.mouse.up();console.log('still menu',!!await p.$('.home'));
await p.evaluate(()=>__t.character());await p.waitForSelector('.prof');await shot('v_prof');
await p.evaluate(()=>window.__p=document.querySelector('.prof'));
await p.click('.prof [data-cape="0"]');
for(const t of ['pose','bg','pet','stats','gear','cape']){await p.click(`.prof [data-tab=${t}]`);await shot('v_tab_'+t);console.log(t,await p.locator('.popt').count(),'locked',await p.locator('.popt:disabled').count())}
await p.click('.prof [data-tab=pose]');await p.click('[data-pose=wave]');await p.click('.prof [data-tab=bg]');await p.click('[data-bg=forest]');
console.log('same screen kept',await p.evaluate(()=>window.__p===document.querySelector('.prof')));
await p.click('#back');await p.click('#back');await p.waitForSelector('.home');await p.click('#plate');await p.waitForSelector('.prof.player');
await p.fill('#pname','Kab');await p.press('#pname','Enter');await wait(200);
console.log('saved',await p.evaluate(()=>JSON.stringify([__t.load('ach').av,__t.load('name')])));
await p.click('#pdone');await p.waitForSelector('.home');console.log('plate',await p.textContent('#plate'));
await p.reload();await p.waitForSelector('#plate');console.log('after reload',await p.textContent('#plate'));
await p.click('#plate');await p.waitForSelector('.prof');await p.click('#back');console.log('back to menu',!!await p.$('.home'));
// first share offers the profile once
await p.evaluate(()=>{const a=__t.load('ach');delete a.av.asked;__t.save('ach',a)});await p.reload();await p.waitForSelector('#mStats');
await p.click('#mStats');await shot('v_stats');await p.click('#sShare');await p.waitForSelector('.prof #pskip');await shot('v_first');
await p.click('#pskip');await p.waitForSelector('#pic img',{timeout:20000});await shot('v_share');
require('fs').writeFileSync(__dirname+'/v_card.png',Buffer.from((await p.getAttribute('#pic img','src')).split(',')[1],'base64'));
await p.click('#back');await p.click('#sShare');await p.waitForSelector('#pic img',{timeout:20000});console.log('not asked twice',!await p.$('.prof'));
await p.click('#back');console.log('back to stats',!!await p.$('#sShare'));await p.click('#sEdit');await p.click('#back');console.log('profile from stats returns',!!await p.$('#sShare'));
await p.click('#back');await p.click('#mAch');await p.click('#aTitles');await p.waitForSelector('.prof');console.log('titles open',!!await p.$('[data-title]'));await p.click('#pdone');console.log('returns to achievements',!!await p.$('#aShare'));
// co-op preselects the chosen hero
await p.click('#back');await p.evaluate(()=>{__t.me.c='';__t.me.name='Kab';__t.heroStep('host')});await wait(300);console.log('co-op pick',await p.getAttribute('.card.sel','data-k'));
console.log('errors',errs.slice(0,6));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));console.log(errs.slice(0,5));process.exit(1)});
