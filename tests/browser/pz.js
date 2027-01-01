// Every stage's puzzle, played only through the buttons; walking over things changes nothing
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),pg=await b.newPage({viewport:{width:844,height:390}}),errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.text().startsWith('FAIL'))console.log(m.text())});
await pg.goto('file://'+__dirname+'/index.html');await pg.waitForTimeout(700);
const t=(f,a)=>pg.evaluate(f,a),ok=(c,m)=>{if(!c)console.log('FAIL',m)};
await t(()=>{localStorage.clear();__t.me.name='Tess';__t.me.c='knight';__t.heroStep('story')});await pg.waitForTimeout(200);
await pg.click('#next');await pg.waitForTimeout(300);await pg.click('#tskip');await pg.waitForTimeout(600);
await t(()=>{
  window.sleep=ms=>new Promise(r=>setTimeout(r,ms));
  // clearing stage 20 on the way ends the story: skip the film, wait for the last message and keep exploring
  window.past=async()=>{const q=s=>document.querySelector(s),skip=q('#cine .skip');if(!skip)return;skip.click();
    for(let n=0;n<150;n++){const b=[...document.querySelectorAll('#dlg:not(.hide) button')].find(b=>b.textContent=='Keep exploring');if(b){b.click();return}await sleep(100)}
    console.error('FAIL no Keep exploring after the film')};
  // a reward won a stage earlier pops up once its banner has gone: close it, as a player would
  window.reward=()=>{const d=document.querySelector('#dlg:not(.hide)');if(d&&/Unlocked/.test(d.textContent))d.querySelector('button').click()};
  window.go=async(x,z)=>{await past();reward();const p=__t.G.p.me;p.x=x;p.z=z;p.hp=p.mhp;p.busy=0;for(const e of __t.G.en)e.hp=0;await sleep(90);await past();reward()};
  window.tap=async()=>{reward();const p=__t.G.p.me;p.busy=0;document.querySelector('#use').click();await sleep(90)};
  window.label=()=>{const b=document.querySelector('#use');return b.classList.contains('hide')?'':b.textContent};
});
const seen={};
for(let i=0;i<20;i++){
  const r=await t(async i=>{const g=__t.G;g.stage=i;g.reach=i;__t.enterStage();
    const z=g.pz,at=g.pzAt,p=g.p.me,out={kind:z.kind};
    for(const step of[0,1,2]){g.phase='quest';__t.enterStage({level:g.lv.id,reach:i,phase:'quest',step,camp:-1,flags:{},deaths:0,hard:false,p})}
    const pz=g.pz,pa=g.pzAt,me=g.p.me,things=type=>g.things.filter(o=>o.type==type);
    const before=JSON.stringify(pz);
    // walk all over it: nothing may change
    for(const o of[...things('stone'),...things('crate'),...things('pad'),...things('plate')]){await go(o.x,o.z);await go(pa.x+9,pa.z)}
    out.untouched=JSON.stringify(pz)==before;
    const gold=me.gold,first=!__t.load('puzzles',{})[g.lv.id];
    if(pz.kind=='lights'||pz.kind=='colours'){
      const n=pz.v.length,step=(v,i)=>pz.kind=='lights'?v.map((x,k)=>Math.abs(k-i)<2?x^1:x):v.map((x,k)=>k==i||k==(i+1)%n?(x+1)%3:x),goal=pz.kind=='lights'?pz.v.map(()=>1):pz.goal;
      const q=[[pz.v,[]]],s=new Set();let path;while(q.length){const[v,h]=q.shift();if(v.join()==goal.join()){path=h;break}for(let k=0;k<n;k++){const w=step(v,k);if(!s.has(w.join())){s.add(w.join());q.push([w,[...h,k]])}}}
      for(const k of path){const o=things('stone').find(o=>o.i==k);await go(o.x,o.z+.3);out.label=label();await tap()}
    }else{
      let moves;
      if(pz.kind=='weights'){for(let m=1;m<1<<pz.v.length;m++)if(pz.v.reduce((n,w,k)=>n+(m>>k&1?w:0),0)==pz.target){moves=pz.v.map((_,k)=>k).filter(k=>m>>k&1).map(k=>[k,pa.plate]);break}}
      else moves=pz.sol.map((pad,c)=>[c,pa.pads[pad]]);
      for(const[k,to]of moves){const o=things('crate').find(o=>o.i==k);await go(o.x,o.z+.4);out.label=label();await tap();
        out.carried=me.carry===true&&label()=='Drop'&&document.querySelector('#game').classList.contains('carrying');
        me.r=Math.PI;await go(to.x,to.z+1.2);await tap();if(me.carry){out.stuck=true}}
    }
    await sleep(150);
    out.solved=g.pz.solved;out.flag=g.flags.pz;out.gold=me.gold-gold;out.first=first;
    out.banner=/PUZZLE SOLVED/.test(document.querySelector('#clear').textContent)&&!document.querySelector('#clear').classList.contains('hide');
    out.saved=__t.load('story').flags.pz;out.carryAfter=!!me.carry||!!__t.load('story').p.carry;
    return out},i);
  seen[r.kind]=(seen[r.kind]||0)+1;
  const boxy=r.kind=='weights'||r.kind=='order';
  ok(r.untouched&&r.solved&&r.flag==1&&r.gold>=150&&r.banner&&r.saved==1&&!r.carryAfter&&!r.stuck&&r.label==(boxy?'Pick up':'Press')&&(!boxy||r.carried),'stage '+(i+1)+' '+JSON.stringify(r));
  if(i==2||i==3){await pg.screenshot({path:'pz'+i+'.png'})}
}
// playing a stage again pays only a little
const again=await t(async()=>{const g=__t.G;g.stage=0;__t.enterStage();const pz=g.pz,me=g.p.me,gold=me.gold,n=pz.v.length;
  const step=(v,i)=>v.map((x,k)=>Math.abs(k-i)<2?x^1:x),q=[[pz.v,[]]],s=new Set();let path;while(q.length){const[v,h]=q.shift();if(v.every(x=>x)){path=h;break}for(let k=0;k<n;k++){const w=step(v,k);if(!s.has(w.join())){s.add(w.join());q.push([w,[...h,k]])}}}
  for(const k of path){const o=g.things.find(o=>o.type=='stone'&&o.i==k);await go(o.x,o.z+.3);await tap()}return me.gold-gold});
ok(again==40,'repeat pays '+again);
// the card, the reset button and a dropped crate going home
const card=await t(async()=>{const g=__t.G;document.querySelector('#clear').classList.add('hide');g.stage=3;__t.enterStage();const pa=g.pzAt,me=g.p.me;await go(pa.x+9,pa.z);await sleep(5200);
  const c=g.things.find(o=>o.type=='crate');await go(c.x,c.z+.4);await tap();await go(c.x+30,c.z);const far=me.carry;await tap();await sleep(100);
  const home=g.pzAt.homes[c.i],back=Math.hypot(c.x-home.x,c.z-home.z)<.1;await go(pa.x+8,pa.z);
  return{kind:g.pz.kind,shown:!document.querySelector('#pz').classList.contains('hide'),text:document.querySelector('#pz').textContent,back,far}});
ok(card.shown&&card.back,'card '+JSON.stringify(card));await pg.screenshot({path:'pzcard.png'});
await pg.click('#pzReset').catch(()=>console.log('FAIL reset button'));
console.log(JSON.stringify(seen),'errors',errs);await b.close()})();
