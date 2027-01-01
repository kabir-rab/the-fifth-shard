// The Endless World: map after map with patrols, puzzles, checkpoints that shut, a boss gate, falling and coming back
const{chromium}=require('playwright');
const errs=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'ok ':'FAIL ')+m);
for(const[w,h]of[[844,390],[667,340]]){
const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await cx.newPage(),wait=ms=>pg.waitForTimeout(ms),ev=(f,a)=>pg.evaluate(f,a);pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+__dirname+'/index.html');await wait(600);
await ev(()=>{localStorage.removeItem('ew_beaten');__t.me.c='knight';__t.start('story',{me:__t.me})});await wait(900);
await ev(()=>{const p=__t.G.p.me;p.lv=12;p.gold=500;p.u=9;__t.G.stage=19;__t.G.camp=-1;__t.enterStage()});await wait(500);
await ev(()=>__t.menu());await wait(500);ok((await pg.textContent('.modetag'))=='Normal','a stage says it is Normal');
ok((await pg.textContent('#toast')).includes('Stage 20 · Normal mode'),'and says so as it loads');
await ev(()=>__t.menu());await wait(300);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(600);
ok(await pg.locator('.endchap #endB[aria-disabled]').count()==1,'locked card until the story is finished');
ok((await pg.textContent('.cmap h2')).includes('Normal mode'),'the map says Normal mode');
await ev(()=>{__t.save('beaten',1);__t.menu()});await wait(500);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(600);
const foot=await ev(()=>[...document.querySelectorAll('.cmap footer button')].map(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}));ok(foot.length==3&&foot.every(Boolean),'three buttons fit on the story map '+foot);
ok((await pg.textContent('#cont'))=='Continue: stage 20','stage 20 not yet cleared, so Continue stays on it');
await ev(()=>{const s=__t.load('story');s.phase='done';s.hard=true;__t.save('story',s);__t.menu()});await wait(400);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(900);
ok((await pg.textContent('#cont'))=='Continue: Endless World','all stages done: Continue goes to the Endless World');
ok((await pg.textContent('.cmap h2')).includes('Heroic mode'),'the map says Heroic mode');
const card=await ev(()=>{const r=document.querySelector('#endB').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height>100});ok(card,'the map opens on the Endless card');
await pg.screenshot({path:'world-card'+w+'.png'});
await pg.click('#cont');await wait(900);ok(await ev(()=>__t.G.mode=='end'),'Continue enters it');ok(await pg.locator('.modetag').count()==0,'no stage mode tag there');
await ev(()=>__t.menu());await wait(300);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(600);
await pg.click('[data-level="0"]');await wait(300);await pg.click('#dlg button:has-text("Play")');await wait(900);ok((await pg.textContent('.modetag'))=='Heroic','a heroic stage says Heroic');
await ev(()=>{const s=__t.load('story');s.hard=false;__t.save('story',s);__t.menu()});await wait(400);await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(600);
await pg.screenshot({path:'world-map'+w+'.png'});
await pg.click('#endB');await wait(2000);
let s=await ev(()=>{const G=__t.G,p=G.p.me;return{mode:G.mode,lv:p.lv,gold:p.gold,at:Math.hypot(p.x,p.z),foes:G.en.length,hp:p.hp,map:G.w.n,groups:G.w.groups.length,total:G.w.total,gates:G.w.gates.length,pz:G.w.puzzles.length}});
ok(s.mode=='end'&&s.lv>=12&&s.gold>=500,'the story hero walks in '+JSON.stringify(s));ok(s.hp>0&&s.at<1&&s.gates==3&&s.pz>=2&&s.total>=150&&s.total<=180,'a new map, from the village');
ok(!await pg.locator('#obj').isVisible(),'no panel at the top');
ok(await pg.locator('#mini:visible').count()==1,'corner map');
ok(await ev(()=>{const c=document.querySelector('#mini'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let gold=0;for(let i=0;i<d.length;i+=4)if(d[i]>240&&d[i+1]>160&&d[i+1]<190&&d[i+2]<50)gold++;return c.width==192&&gold>0}),'the corner map shows chests');
await ev(()=>{const G=__t.G;window.__calm=setInterval(()=>{if(G.p.me&&!window.__frail)G.p.me.sh=99},100)});
await pg.screenshot({path:'world-start'+w+'.png'});
// a patrol walks its stretch, gives chase, gives up, and once beaten stays beaten
const pat=await ev(async()=>{const G=__t.G,p=G.p.me,sl=ms=>new Promise(r=>setTimeout(r,ms));
  const g=G.w.groups.find(g=>g.kind=='patrol');p.x=g.x;p.z=g.z+30;await sl(700);
  const mine=()=>G.en.filter(e=>e.g===g.id),n=mine().length,was=mine().map(e=>[e.x,e.z]);await sl(900);
  const walked=mine().some((e,i)=>Math.hypot(e.x-was[i][0],e.z-was[i][1])>.2),calm=mine().every(e=>e.idle);
  p.x=g.x;p.z=g.z+5;await sl(600);const chase=mine().some(e=>!e.idle);
  p.x=G.w.start.x;p.z=G.w.start.z;await sl(1200);const gone=mine().every(e=>e.idle);
  p.x=g.x;p.z=g.z+9;await sl(600);const id=g.id;for(const e of mine()){e.x=p.x;e.z=p.z-1;e.hp=1}
  for(let i=0;i<60&&mine().length;i++){for(const e of mine()){e.hp=1;e.x=p.x;e.z=p.z-1.2}p.r=Math.PI;p.in.a=1;dispatchEvent(new KeyboardEvent('keydown',{key:'j'}));await sl(120)}
  dispatchEvent(new KeyboardEvent('keyup',{key:'j'}));
  const dead=G.dead[id];p.x=G.w.start.x;p.z=0;await sl(600);p.x=g.x;p.z=g.z+12;await sl(700);
  return{n,walked,calm,chase,gone,dead,full:(1<<g.foes.length)-1,back:mine().length,land:G.lands.length}});
ok(pat.n>0&&pat.walked&&pat.calm,'patrol walks '+JSON.stringify(pat));ok(pat.chase&&pat.gone,'chases, then goes home');ok(pat.dead==pat.full&&pat.back==0&&pat.land==1,'and stays cleared');
ok(await ev(()=>__t.G.en.length<=40),'only those nearby are alive');
// the shop, when this map has one
const shop=await ev(()=>{const G=__t.G;if(!G.w.shop){const s=__t.G;return null}return{x:G.w.shop.x,z:G.w.shop.z}});
if(shop){await ev(s=>{const p=__t.G.p.me;p.x=s.x;p.z=s.z+2},shop);await wait(900);
  ok(await pg.locator('#talk:visible').count()==1,'Shop button beside it');await pg.click('#talk');await wait(600);ok(await pg.locator('#shop:visible').count()==1,'the stall opens');
  await ev(()=>{const t=document.querySelector('#tipok');if(t&&t.offsetParent)t.click();document.querySelector('#shut')?.click()});await wait(200)}
// every puzzle: walk up, make a mistake, then solve it with the buttons. The gates are left out of this
await ev(()=>{__t.G.cpn=9});
const pz=await ev(async()=>{const G=__t.G,p=G.p.me,sl=ms=>new Promise(r=>setTimeout(r,ms)),out=[];
  const go=async(x,z)=>{p.x=x;p.z=z;p.busy=0;for(const e of G.en)e.hp=0;await sl(150)},tap=async()=>{p.busy=0;document.querySelector('#use').click();await sl(150)};
  for(const q of G.w.puzzles){
    await go(q.x,q.z+5);await sl(300);const z=G.pz,at=G.pzAt,r={kind:z.kind,set:G.pzc.id==q.id,card:!document.querySelector('#pz').classList.contains('hide'),text:document.querySelector('#pz').textContent};
    const things=t=>G.things.filter(o=>o.type==t),press=async i=>{const o=things('stone').find(o=>o.i==i);await go(o.x,o.z+.3);await tap()};
    const carry=async(i,to)=>{const o=things('crate').find(o=>o.i==i);await go(o.x,o.z+.4);await tap();p.r=Math.PI;await go(to.x,to.z+1.2);await tap()};
    const count=()=>G.amb[q.id]|0,fresh=()=>{G.en=G.en.filter(e=>e.hp>0)};
    if(z.kind=='lights'||z.kind=='colours'){
      const n=z.v.length,step=(v,i)=>z.kind=='lights'?v.map((x,k)=>Math.abs(k-i)<2?x^1:x):v.map((x,k)=>k==i||k==(i+1)%n?(x+1)%3:x),goal=z.kind=='lights'?z.v.map(()=>1):z.goal;
      const idle=async()=>{const i=[...Array(n).keys()].find(i=>step(z.v,i).join()!=goal.join()),o=things('stone').find(o=>o.i==i);p.x=o.x;p.z=o.z+.3;p.busy=0;await sl(60);p.busy=0;document.querySelector('#use').click();await sl(30)};
      for(let k=0;k<30&&count()<1;k++)await idle();
      r.foes=G.en.filter(e=>e.g===undefined&&!e.boss).length;
      for(let k=0;k<60&&count()<3;k++)await idle();
      for(let k=0;k<12;k++)await idle(); // and no fourth ambush
      r.most=count();
      if(!z.solved){
        const todo=[[z.v,[]]],seen=new Set();let path;while(todo.length){const[v,h]=todo.shift();if(v.join()==goal.join()){path=h;break}for(let k=0;k<n;k++){const w=step(v,k);if(!seen.has(w.join())){seen.add(w.join());todo.push([w,[...h,k]])}}}
        for(const k of path)await press(k)}
    }else{
      let right,wrong;
      if(z.kind=='weights'){const all=z.v.map((_,k)=>k);for(let m=1;m<1<<z.v.length;m++)if(all.reduce((t,k)=>t+(m>>k&1?z.v[k]:0),0)==z.target){right=all.filter(k=>m>>k&1).map(k=>[k,at.plate]);break}
        // an order of loading that goes over the target without ever landing on it
        const over=(sum,used)=>{for(const k of all){if(used.includes(k)||sum+z.v[k]==z.target)continue;if(sum+z.v[k]>z.target)return[...used,k];const r=over(sum+z.v[k],[...used,k]);if(r)return r}};
        for(const k of over(0,[]))await carry(k,at.plate);
        r.most=count();r.foes=G.en.length;for(const k of all)if(z.on[k]){const o=things('crate').find(o=>o.i==k);await go(o.x,o.z+.4);await tap();await go(at.homes[k].x,at.homes[k].z-1.2);p.r=0;await tap()}}
      else{right=z.sol.map((pad,c)=>[c,at.pads[pad]]);const bad=[...z.sol];[bad[0],bad[1]]=[bad[1],bad[0]];
        for(let c=0;c<z.n;c++)await carry(c,at.pads[bad[c]]);r.most=count();r.foes=G.en.length;
        for(let c=0;c<z.n;c++){const o=things('crate').find(o=>o.i==c);await go(o.x,o.z+.4);await tap();await go(at.homes[c].x,at.homes[c].z-1.2);p.r=0;await tap()}}
      for(const[k,to]of right)if(!z.solved)await carry(k,to);
    }
    await sl(300);r.solved=z.solved&&G.solved.includes(q.id);r.reward=q.reward;
    r.gift=q.reward=='shortcut'?G.open.includes(q.id):G.things.some(o=>o.type=='chest'&&!o.on&&o.cid==q.chest);
    out.push(r)}
  return out});
ok(pz.every(r=>r.set&&r.card&&r.solved&&r.gift),'puzzles solved and paid '+JSON.stringify(pz));
ok(pz.every(r=>r.most>=1&&r.most<=3),'mistakes draw foes, three times at most '+JSON.stringify(pz.map(r=>[r.most,r.foes])));
ok(pz.every(r=>/foes/.test(r.text)),'the card warns of it');
// a chest opens with a blow
const chest=await ev(async()=>{const G=__t.G,p=G.p.me,sl=ms=>new Promise(r=>setTimeout(r,ms)),c=G.w.chests.find(c=>c.puzzle===undefined),gold=p.gold;
  p.x=c.x;p.z=c.z+1.5;p.r=Math.PI;await sl(300);for(let i=0;i<12&&!G.opened.includes(c.id);i++){for(const e of G.en)e.hp=0;p.r=Math.PI;dispatchEvent(new KeyboardEvent('keydown',{key:'j'}));await sl(250)}
  dispatchEvent(new KeyboardEvent('keyup',{key:'j'}));return{open:G.opened.includes(c.id),gold:p.gold-gold}});
ok(chest.open&&chest.gold>0,'chest '+JSON.stringify(chest));
// the first checkpoint shuts behind
await ev(()=>{const G=__t.G;G.cpn=0;G.limit=Infinity});
const cp=await ev(async()=>{const G=__t.G,p=G.p.me,sl=ms=>new Promise(r=>setTimeout(r,ms)),g=G.w.gates[0];
  p.x=g.x;p.z=g.z+3;await sl(500);p.z=g.z-5;await sl(600);const cpn=G.cpn;p.z=g.z+40;__t.G.p.me.in.q.length=0;
  dispatchEvent(new KeyboardEvent('keydown',{key:'s'}));await sl(900);dispatchEvent(new KeyboardEvent('keyup',{key:'s'}));
  return{cpn,z:p.z,g:g.z,shut:G.things.some(o=>o.type=='gate'&&o.z==g.z),saved:__t.load('endless').run.cp}});
ok(cp.cpn==1&&cp.shut&&cp.saved==1&&cp.z<cp.g,'checkpoint shuts behind '+JSON.stringify(cp));
await pg.screenshot({path:'world-checkpoint'+w+'.png'});
// falling goes back there, keeping the loot
await ev(()=>{window.__frail=1;const G=__t.G,p=G.p.me;p.gold=4321;p.u=0;p.z-=50;p.x=G.w.branches.find(b=>b.section==1).pts[1].x;p.z=G.w.branches.find(b=>b.section==1).pts[1].z});await wait(500);
await ev(()=>{const G=__t.G,p=G.p.me;p.sh=0;p.hp=.1;G.haz.push({x:p.x,z:p.z,r:3,t:0,dmg:1e9})});await wait(900);
ok((await pg.textContent('#dlg')).includes('You have fallen'),'falling');await pg.screenshot({path:'world-over'+w+'.png'});
await pg.click('#dlg button:has-text("Back to the checkpoint")');await wait(700);
s=await ev(()=>{const G=__t.G,p=G.p.me,g=G.w.gates[0];window.__frail=0;return{down:p.down,hp:p.hp>0,gold:p.gold,d:Math.hypot(p.x-g.x,p.z-g.z),dead:Object.keys(G.dead).length,fell:G.fell,solved:G.solved.length}});
ok(!s.down&&s.hp&&s.gold==4321&&s.d<8&&s.dead>0&&s.fell==1&&s.solved>=2,'back at the checkpoint with everything '+JSON.stringify(s));
// leaving and coming back: same map, same checkpoint, the fallen stay fallen
const before=await ev(()=>({seed:__t.G.w.seed,dead:JSON.stringify(__t.G.dead),opened:__t.G.opened.length}));
await ev(()=>__t.menu());await wait(600);
ok(await ev(()=>__t.load('story').p.gold==4321&&__t.load('endless').lv>=2),'leaving keeps what was gained');
await pg.click('#story');await pg.click('.hcard.main .hsel');await wait(500);await pg.click('#endB');await wait(1200);
s=await ev(()=>{const G=__t.G;return{seed:G.w.seed,dead:JSON.stringify(G.dead),opened:G.opened.length,cpn:G.cpn,gold:G.p.me.gold,solved:G.solved.length}});
ok(s.seed==before.seed&&s.dead==before.dead&&s.opened==before.opened&&s.cpn==1&&s.gold==4321&&s.solved>=2,'carries on where it was '+JSON.stringify(s));
// second checkpoint, the boss gate, the boss, and on to the next map
const boss=await ev(async()=>{const G=__t.G,p=G.p.me,sl=ms=>new Promise(r=>setTimeout(r,ms));
  for(const i of[1,2]){const g=G.w.gates[i];p.x=g.x;p.z=g.z-5;await sl(600)}
  const e=G.en.find(e=>e.boss);return{cpn:G.cpn,n:e&&e.name,hp:e&&e.mhp}});
ok(boss.cpn==3&&boss.n&&boss.hp>5000,'the boss gate and its boss '+JSON.stringify(boss));
await pg.screenshot({path:'world-boss'+w+'.png'});
await ev(()=>{window.__frail=1;const G=__t.G,p=G.p.me;p.sh=0;p.u=0;p.hp=.1;G.haz.push({x:p.x,z:p.z,r:3,t:0,dmg:1e9})});await wait(900);
await pg.click('#dlg button:has-text("Back to the checkpoint")');await wait(700);
ok(await ev(()=>{window.__frail=0;const G=__t.G;return G.cpn==2&&G.boss==0&&!G.en.some(e=>e.boss)&&G.p.me.z>G.w.gates[2].z&&!G.things.some(o=>o.type=='gate'&&o.z==G.w.gates[2].z)}),'falling to the boss opens its gate again');
await ev(async()=>{const G=__t.G,p=G.p.me,g=G.w.gates[2];p.x=g.x;p.z=g.z-5});await wait(700);
await ev(async()=>{const G=__t.G,p=G.p.me,sl=ms=>new Promise(r=>setTimeout(r,ms));
  for(let i=0;i<60&&G.boss==1;i++){const e=G.en.find(e=>e.boss);if(e){e.boss='The Ashen King'; // always the King here: his death must not stop the map moving on
      e.hp=1;e.shield=0;p.x=e.x;p.z=e.z+2;p.r=Math.PI;dispatchEvent(new KeyboardEvent('keydown',{key:'j'}))}await sl(150)}
  dispatchEvent(new KeyboardEvent('keyup',{key:'j'}))});await wait(600);
// no portal and no loading: the hero stays where the boss fell, and the next map is already the one underfoot
s=await ev(s=>{const G=__t.G,p=G.p.me,M=G.w;return{n:M.n,seed:M.seed!=s,cpn:G.cpn,dead:Object.keys(G.dead).length,lv:G.tier,run:__t.load('endless').run.n,inArena:Math.hypot(p.x-M.from.x,p.z-M.from.z)<20,next:G.nx.n,entering:G.entering}},before.seed);
ok(s.n==1&&s.seed&&s.cpn==0&&s.dead==0&&s.run==1&&s.lv>=4&&s.inArena&&s.next==2&&s.entering,'the boss falls and the road on opens, harder '+JSON.stringify(s));
// walk north along the road, a little at a time
const walk=await ev(async()=>{const G=__t.G,p=G.p.me,sl=ms=>new Promise(r=>setTimeout(r,ms)),M=G.w;let most=0,same=true;
  const x0=p.x,z0=p.z;for(let i=1;i<=30;i++){const t=i/30,x=x0+(M.start.x-x0)*t,z=z0+(M.start.z-z0)*t;p.x=x;p.z=z;await sl(70);most=Math.max(most,Math.hypot(p.x-x,p.z-z));same=same&&G.w===M}
  return{most,same,entering:G.entering,limit:G.limit-M.start.z}});
ok(walk.most<1.5&&walk.same&&!walk.entering&&walk.limit==11,'the road leads straight into the next village, then closes behind '+JSON.stringify(walk));
ok(await ev(()=>__t.G.w.n==1),'the run is on map 2');
await pg.screenshot({path:'world-map2'+w+'.png'});
await ev(()=>clearInterval(window.__calm));
await ev(()=>__t.menu());await wait(400);
await ev(()=>{__t.me.c='mage';__t.start('wave',{me:__t.me})});await wait(900);
ok(await ev(()=>__t.G.mode=='wave'&&__t.G.p.me.lv==1),'survival still starts fresh');ok(await pg.locator('#mini:visible').count()==0,'and has no corner map');
await cx.close()}
console.log('errors',JSON.stringify(errs.slice(0,5)));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));console.log(errs.slice(0,5));process.exit(1)});
