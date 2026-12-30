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
console.log('errors',errs.slice(0,6));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));console.log(errs.slice(0,5));process.exit(1)});
