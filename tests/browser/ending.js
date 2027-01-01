// The end of the story: the film when the Ashen King falls, then the message that suits how the run was won
const{chromium}=require('playwright'),fs=require('fs');
const say=(ok,what)=>console.log(ok?'ok  ':'FAIL',what);
const OPEN=/Heroic mode is now open/i,AGAIN=/again.{0,40}Heroic/i,MERCY=/spare|mercy/i,ARMS=/armoury|took what you needed/i;

// the words on their own
function wording(){
  const{endingScript,endingMessage}=new Function(fs.readFileSync(__dirname+'/story/ending.js','utf8').replace(/^export /gm,'')+';return{endingScript,endingMessage}')();
  const base={name:'Kab',level:16,mercy:true,hard:false,firstOpen:true,heroicStars:0,max:80},msg=o=>{const m=endingMessage({...base,...o});return m.title+' '+m.body};
  say(OPEN.test(msg()),'Normal, first clear: Heroic is now open');
  const again=msg({firstOpen:false});say(AGAIN.test(again)&&!OPEN.test(again),'Normal with Heroic already open: try it again on Heroic');
  for(const heroicStars of[12,80])say(!OPEN.test(msg({hard:true,firstOpen:false,heroicStars})),'Heroic never says now open ('+heroicStars+' stars)');
  say([msg(),msg({firstOpen:false}),msg({hard:true,firstOpen:false})].every(t=>/Endless World/i.test(t)),'every version mentions Endless World');
  say(msg()!=msg({mercy:false}),'the message follows the last choice');
  const script=o=>endingScript({hero:'Kab',mercy:true,hard:false,...o}),text=o=>script(o).map(x=>x.text||x.title).join(' ');
  say(['title','king','npc','hero'].every(w=>script().some(x=>x.who==w)),'the film has title cards, the King, Mira and the hero');
  say(MERCY.test(text())&&!ARMS.test(text())&&ARMS.test(text({mercy:false})),'Mira speaks to the last choice');
  say(script({hard:true}).length>script().length,'Heroic adds a line');
}

(async()=>{wording();
const b=await chromium.launch(),errs=[];
// one fresh save per case: clear the last stage and hand back the open page
async function finish({hard=false,mercy=true,open=false}){
  const ctx=await b.newContext({viewport:{width:720,height:340}}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#story');
  await p.evaluate(open=>{localStorage.clear();if(open)__t.save('beaten',1);__t.hero();__t.me.name='Kab';__t.me.c='knight';__t.start('story',{me:__t.me})},open);
  await p.evaluate(([hard,mercy])=>{document.querySelector('#dlg').classList.add('hide');__t.G.stage=19;
    __t.enterStage({level:'throne',reach:19,phase:'boss',step:3,camp:2,flags:{mercy:mercy?1:0,spoke:1},deaths:0,hard,p:__t.G.p.me})},[hard,mercy]);
  await p.waitForTimeout(700);
  await p.evaluate(()=>{__t.G.en=[];__t.G.pend=[];__t.G.things=__t.G.things.filter(o=>!o.fin)});
  await p.waitForSelector('#cine',{timeout:8000});
  return{p,ctx};
}
// tap to the end, noting who spoke
async function watch(p){
  const who=new Set(),lines=[];
  for(let n=0;n<90&&await p.$('#cine');n++){
    const[w,t]=await p.evaluate(()=>{const c=document.querySelector('#cine');return c?[c.dataset.who,c.querySelector('.talk p').textContent]:['','']});
    if(w)who.add(w);if(t)lines.push(t);
    if(await p.$('#cine'))await p.click('#cine',{position:{x:300,y:150}});await p.waitForTimeout(70);
  }
  return{who,text:lines.join(' ')};
}
const dlg=async p=>{await p.waitForSelector('#dlg:not(.hide)',{timeout:12000});return p.textContent('#dlg')};

for(const[name,how,check] of[
  ['Normal, first clear',{},t=>OPEN.test(t)],
  ['Normal, Heroic already open',{open:true,mercy:false},t=>AGAIN.test(t)&&!OPEN.test(t)],
  ['Heroic',{hard:true,open:true},t=>!OPEN.test(t)]]){
  const{p,ctx}=await finish(how);
  say(await p.evaluate(()=>!!__t.G.cine?.end&&__t.load('beaten',0)==1),name+': the film plays and the story is already marked finished');
  const seen=await watch(p);
  say(['king','npc','hero'].every(w=>seen.who.has(w)),name+': King, Mira and hero speak ('+[...seen.who].join(',')+')');
  say(how.mercy===false?ARMS.test(seen.text):MERCY.test(seen.text),name+': Mira speaks to the last choice');
  say(await p.waitForSelector('#clear:not(.hide)',{timeout:4000}).then(()=>true,()=>false),name+': then the stage clear');
  const msg=await dlg(p).catch(()=>'');say(!!msg&&check(msg),name+': then the right message, by itself: '+msg.slice(0,60));
  await p.click('#dlg button:has-text("Keep exploring")').catch(()=>{});await p.waitForTimeout(300);
  say(await p.evaluate(()=>{const g=__t.G;return document.querySelector('#dlg').classList.contains('hide')&&!document.querySelector('#game').classList.contains('hide')&&g.stage==19&&g.phase=='done'&&!g.cine}),name+': Keep exploring closes the message and stays on stage 20');
  const moved=await p.evaluate(async()=>{const me=__t.G.p.me;for(const key of'adws'){const x=me.x,z=me.z;dispatchEvent(new KeyboardEvent('keydown',{key}));await new Promise(r=>setTimeout(r,300));dispatchEvent(new KeyboardEvent('keyup',{key}));if(Math.hypot(me.x-x,me.z-z)>.2)return true}return false});
  say(moved,name+': and the game is not paused');
  await p.evaluate(()=>document.querySelector('#talk').click());
  const twice=await dlg(p).catch(()=>'');say(!await p.$('#cine')&&!!twice&&check(twice),name+': Mira repeats it without the film');
  await ctx.close();
}
const{p,ctx}=await finish({});
await p.click('#cine .skip');
say(!await p.$('#cine')&&await p.evaluate(()=>!__t.G.cine&&!document.querySelector('#game').classList.contains('cine')),'Skip ends the film');
say(OPEN.test(await dlg(p).catch(()=>'')),'and the message still comes');
await ctx.close();
console.log('errors',errs.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
