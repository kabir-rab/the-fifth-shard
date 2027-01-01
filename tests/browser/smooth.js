// Redraws keep the screen in place instead of flashing or replaying animations
const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:340}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
const wait=ms=>p.waitForTimeout(ms),mark=s=>p.evaluate(s=>document.querySelectorAll(s).forEach(e=>e._same=1),s),kept=s=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e._same).length+'/'+document.querySelectorAll(s).length,s);
const anims=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.animationName&&a.playState=='running'&&a.effect.getTiming().iterations==1).map(a=>a.animationName+':'+(a.effect.target.className?.baseVal??a.effect.target.className)));
await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
await p.evaluate(()=>{localStorage.clear();__t.save('name','Drakwar');__t.me.name='Drakwar';__t.save('stats',{runs:57,waves:212,kills:12480,bosses:21,best:{}})});
await p.reload();await p.waitForSelector('#mAch');
await p.click('#mAch');await wait(20);console.log('open achievements, animating',(await anims()).join(' '));await wait(400);
await mark('.screen.ach,.ahead,.atabs button,.acard');await p.evaluate(()=>document.querySelector('.agrid').scrollTop=200);
await p.click('[data-cat=survival]');await wait(20);console.log('tab: screen kept',await kept('.screen.ach'),'tabs',await kept('.atabs button'),'cards',await kept('.acard'),'top',await p.evaluate(()=>document.querySelector('.agrid').scrollTop),'anim',(await anims()).join(' '));
await p.click('[data-cat=all]');await wait(300);await p.click('[data-cat=all]');await wait(20);console.log('redraw same tab, anim',(await anims()).join(' ')||'none');await p.click('[data-cat=story]');await wait(20);console.log('next tab anim',(await anims()).join(' '));await p.click('[data-cat=all]');await wait(300);console.log('back to all, cards',await p.locator('.acard').count(),'gradients',await p.locator('#medalDefs linearGradient').count(),'per-badge defs',await p.locator('.medal defs').count());
await p.click('#aTitles');await wait(400);await p.evaluate(()=>document.querySelector('.plist').scrollTop=90);await mark('.prof,.popt');const at=await p.evaluate(()=>document.querySelector('.plist').scrollTop);
await p.click('.prof [data-title=slayer]');await wait(20);console.log('title pick: kept',await kept('.popt'),'scroll',at,'->',await p.evaluate(()=>document.querySelector('.plist').scrollTop),'anim',(await anims()).length,'wearing',await p.textContent('.popt.on b'));
await p.click('.prof [data-title=""]');await wait(50);console.log('second pick works',await p.textContent('.popt.on b'));
await p.click('#back');await p.evaluate(()=>__t.character());await wait(400);await mark('.prof');await p.click('.prof [data-tab=pose]');await wait(20);console.log('character tab: screen kept',await kept('.prof'),'anim',(await anims()).join(' '));
await p.evaluate(()=>__t.menu());await wait(300);await p.click('#mStats');await wait(400);await p.screenshot({path:'s_stats.png'});await p.click('#back');
// survival run choice
await p.click('#solo');await p.click('[data-k=mage]');await p.click('#next');await p.waitForSelector('.runs');await wait(600);
await mark('.runs,.tabs button,.mcard,.skulls button,#next');await p.click('[data-map=forest]');await wait(20);console.log('map pick: cards',await kept('.mcard'),'anim',(await anims()).join(' '),'sel',await p.textContent('.mcard.sel b'));
await p.click('[data-diff=heroic]');await wait(20);console.log('difficulty: cards',await kept('.mcard'),await p.textContent('.skulls .on'));
await p.click('[data-run=daily]');await wait(30);console.log('daily tab anim',(await anims()).join(' '),'card',await p.locator('.dcard').count(),'button',await p.textContent('.go'));await p.click('[data-run=usual]');await p.click('#next');await wait(800);console.log('run started',await p.evaluate(()=>__t.G?.mode+' '+__t.G?.map+' '+__t.G?.diff));
// character and bag redraws
await p.click('#bagB');await wait(500);await p.evaluate(()=>{window.__n=0;new MutationObserver(l=>window.__n+=l.length).observe(document.querySelector('#char'),{subtree:true,childList:true,attributes:true})});await mark('#sw img,#stats div');await wait(700);
console.log('character screen changes in 0.7s',await p.evaluate(()=>window.__n),'slot img kept',await kept('#sw img'),'stats kept',await kept('#stats div'));
await p.click('#sw');await wait(500);await mark('#inv .bag,#inv nav button,#inv .cell');await p.click('#inv [data-tab=a]');await wait(20);console.log('bag tab: kept nav',await kept('#inv nav button'),'anim',(await anims()).join(' '));
await p.click('#inv [data-tab=m]');await p.click('#inv [data-id=potion]');console.log('bag detail',(await p.textContent('#inv aside b')));await p.screenshot({path:'s_bag.png'});await p.click('#ix');
// settings and help
await p.click('#setB');await wait(400);await mark('#setbox .opt');await p.click('#sn');await wait(20);console.log('toggle: rows kept',await kept('#setbox .opt'));await p.click('#sn');
await p.click('#sh');await wait(300);await mark('.help nav button,#htut');await p.click('.help [data-go="1"]');await wait(20);console.log('help next: kept',await kept('.help nav button'),'anim',(await anims()).join(' '),await p.textContent('.help h3'));
await p.click('.help [data-more]');await p.click('.help [data-h=mage]');console.log('help hero',(await p.textContent('.help .more')).slice(0,40));await p.click('#sbk');console.log('back to settings',await p.textContent('#setbox h2'));await p.click('#sb');
// lobby
await p.evaluate(()=>__t.lobbyTest('host',2));await wait(900);await mark('.lslot.named,#go,#qr');await p.evaluate(()=>__t.lobbyTest('host',3));await wait(50);
console.log('lobby join: kept',await kept('.lslot.named'),'go',await kept('#go'),'qr img',await p.locator('#qr img').count());
console.log('errors',errs.slice(0,6));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));console.log(errs.slice(0,5));process.exit(1)});
