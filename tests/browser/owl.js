// The Know-It-Owl has a body of its own, and is carried like the other pets
const {chromium}=require('playwright'),fs=require('fs');
const ok=(c,m)=>console.log(c?'ok':'FAIL',m);
// pet.js on its own, with shapes that remember where they were put (the stand-in engine cannot)
function petModule(){
  const v=()=>({x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z},setScalar(n){this.set(n,n,n)}});
  class Group{constructor(){this.children=[];this.userData={};this.position=v();this.rotation=v();this.scale=v()}add(o){this.children.push(o)}}
  const part=(p,g,c,x,y,z,sx,sy,sz)=>{const m=new Group();Object.assign(m,{shape:g,color:c});m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m};
  const src=fs.readFileSync(__dirname+'/game/pet.js','utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'');
  return new Function('THREE','BOX','SPH','CONE','part','glow','shadow',src+';return{makePet,movePet}')({Group},'BOX','SPH','CONE',part,()=>{},()=>{});
}
(async()=>{
const{makePet,movePet}=petModule(),parts=k=>makePet(k).userData.body.children;
const look=k=>JSON.stringify(parts(k).map(m=>[m.shape,m.color,m.position.x,m.position.y,m.position.z]));
ok([1,2,3,4].every(k=>look(5)!==look(k)),'the owl is not drawn as another pet');
const all=parts(5),of=c=>all.filter(m=>m.color===c);
ok(of(0xe8b45a).length>=2,'tawny body and head');
ok(of(0xfff0cf).filter(m=>m.position.y>.3&&m.position.x).length==2,'two facial discs');
ok(of(0x8a5a2c).filter(m=>m.shape=='CONE'&&m.position.y>.6).length==2,'two ear tufts');
const m=makePet(5),{tail,body}=m.userData;
ok(body.children.includes(tail),'its tail is one of its parts');
for(const[name,mood]of[['trots',{}],['flies',{fly:1}],['cheers',{cheer:1}]]){movePet(m,{x:3,z:3},.4,1,mood);ok(tail.rotation.z!==0&&Number.isFinite(body.position.y),'it '+name+' and wags')}
movePet(m,{x:0,z:0},.4,1,{asleep:1});ok(tail.rotation.z===0&&body.rotation.z===.55,'it sleeps');

const b=await chromium.launch(),errs=[];
const pg=await b.newPage({viewport:{width:844,height:390}});pg.on('pageerror',e=>errs.push(e.message));
const wait=ms=>pg.waitForTimeout(ms),t=f=>pg.evaluate(f);
await pg.goto('file://'+__dirname+'/index.html');await wait(700);
await t(()=>{localStorage.clear();localStorage.setItem('ew_name','"Kab"');localStorage.setItem('ew_face','[0,0,1,0,0,0]');localStorage.setItem('ew_ach',JSON.stringify({got:{perfect:1}}))});
await pg.reload();await wait(800);await pg.evaluate(()=>__t.character());await wait(400);await pg.click('[data-tab=pet]');await wait(200);
await pg.click('.popt[data-pet="5"]');await wait(300);ok((await pg.textContent('.popt.on b'))=='Know-It-Owl','the owl is chosen and previewed');
await t(()=>{__t.me.c='knight';__t.heroStep('story')});await wait(300);await pg.click('#next');await wait(300);await pg.click('#tskip');await wait(900);
ok(await t(()=>__t.G.p.me.pt===5),'the owl comes along');
await pg.keyboard.down('ArrowUp');await wait(800);await pg.keyboard.up('ArrowUp');await wait(400);
// the Endless World has puzzles too: walk up to each on the map and it solves them all
await t(()=>{__t.me.c='knight';__t.start('end',{me:__t.me})});await wait(1200);
const end=await t(async()=>{const G=__t.G,p=G.p.me,sl=ms=>new Promise(r=>setTimeout(r,ms)),out=[];G.cpn=9;p.pt=5;
  for(const q of G.w.puzzles){const gold=p.gold;
    for(let n=0;n<40&&!G.solved.includes(q.id);n++){p.x=q.x;p.z=q.z+5;p.hp=p.mhp=1e9;for(const e of G.en)e.hp=0;await sl(100)}
    out.push([q.kind,G.solved.includes(q.id),p.gold>gold])}
  return out});
ok(end.length>1&&end.every(r=>r[1]&&r[2]),'it solves every puzzle in the Endless World, and each pays '+JSON.stringify(end));
console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
