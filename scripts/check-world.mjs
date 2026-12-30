// Run before every build: every Endless World map must be walkable from the village to the boss.
import assert from 'node:assert/strict';
import * as W from '../src/game/world.js';
import * as Z from '../src/game/puzzles.js';

const STEP=1.5;
// every square of ground that can be reached from the start, with the gates open
function flood(M,open){
  const key=(i,j)=>i+','+j,seen=new Set([key(0,0)]),todo=[[0,0]];
  while(todo.length){const[i,j]=todo.pop();
    for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(!seen.has(key(a,b))&&W.nearest(M,a*STEP,b*STEP,open).ex<=0){seen.add(key(a,b));todo.push([a,b])}}
  return p=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(seen.has(key(Math.round(p.x/STEP)+a,Math.round(p.z/STEP)+b)))return true;return false};
}
let shops=0,noShop=0;const counts=new Set(),flavours=new Set(),rewards=new Set();
const SEEDS=250,bends=new Set(),lengths=new Set(),turns=new Set(),homes=new Set();
for(let seed=1;seed<=SEEDS;seed++){
  const M=W.generate(seed*2654435761>>>0,seed%5),at=`map ${seed}: `;
  assert.equal(new Set(M.terrains).size,3,at+'three different lands');
  const reach=flood(M,[]);
  assert.ok(reach(M.arena)&&reach(M.exit),at+'the start is connected to the boss');
  for(const g of M.gates)assert.ok(reach(g),at+'the gates stand on the road');
  assert.equal(M.gates.length,3,at+'two checkpoints and the boss gate');
  assert.ok(M.gates.every((g,i)=>!i||g.z<M.gates[i-1].z),at+'in order');
  // a gate is the only way on: nothing walkable crosses its line out of reach of the gate itself
  for(const g of M.gates)for(let x=M.bounds.x0;x<M.bounds.x1;x++)if(W.nearest(M,x,g.z,true).ex<=0)assert.ok(Math.abs(x-g.x)<7,at+'no way round a gate');
  assert.ok(M.puzzles.length>=2&&M.puzzles.length<=3,at+'2 or 3 puzzles');
  assert.equal(new Set(M.puzzles.map(p=>p.kind)).size,M.puzzles.length,at+'all different');
  for(const p of M.puzzles){
    assert.ok(Z.KINDS.includes(p.kind)&&reach(p),at+'puzzle reachable');rewards.add(p.reward);
    // every stone, crate and pad stands on walkable ground
    for(const[n,level]of[[p.kind=='weights'?5:4,4],[3,0]]){
      const s=(await import('../src/story/places.js')).puzzleSpots(p.kind,p,n);
      for(const q of[...s.stones,...s.pads,...s.homes,...(s.plate?[s.plate]:[])])assert.ok(W.nearest(M,q.x,q.z,[]).ex<0,at+p.kind+' pieces on the ground');
    }
    if(p.reward=='chest')assert.ok(M.chests[p.chest].puzzle===p.id&&reach(M.chests[p.chest]),at+'its chest');
    else{const open=flood(M,[p.id]);assert.ok(open(p.door),at+'the shortcut opens');assert.ok(!reach({x:p.x,z:p.z-25}),at+'and is shut before')}
  }
  for(const c of M.chests)assert.ok(reach(c),at+'chest reachable');
  let foes=0;
  for(const g of M.groups){
    foes+=g.foes.length;assert.ok(g.foes.length>=1&&g.foes.length<=12&&reach(g),at+'group on the road '+g.foes.length);
    assert.ok(g.foes.every(k=>W.TERRAINS[g.terrain].foes.includes(k)),at+'foes belong to their land');
    assert.ok(Math.hypot(g.x-M.start.x,g.z-M.start.z)>20,at+'the village is quiet');
    if(g.kind=='patrol')for(const q of[g.a,g.b])assert.ok(W.nearest(M,q.x,q.z,[]).ex<0,at+'patrols stay on the road');
  }
  assert.ok(foes>=W.FOES[0]&&foes<=W.FOES[1]&&foes==M.total,at+'foes '+foes);counts.add(foes);
  if(M.shop){shops++;assert.ok(W.nearest(M,M.shop.x,M.shop.z,[]).ex<0,at+'shop on walkable ground')}else noShop++;
  for(let s=0;s<3;s++){
    const b=M.branches.filter(q=>q.section==s);assert.ok(b.length>=2&&b.length<=3,at+'the road forks');
    assert.equal(new Set(b.map(q=>q.flavour)).size,b.length,at+'each path offers something different');
    b.forEach(q=>flavours.add(q.flavour));
    assert.ok(b.some(q=>q.flavour=='village'),at+'every land has a village');
    b.forEach(q=>bends.add(q.pts.length));
    for(const q of b)for(const p of q.pts)assert.ok(reach(p),at+'every path walkable');
  }
  for(const h of M.houses)assert.ok(W.nearest(M,h.x,h.z,true).ex>0,at+'houses stand beside the road');
  for(const b of M.branches.filter(q=>q.flavour=='village')){const mid=b.pts.slice(1,-1);assert.ok(mid.some(p=>M.houses.filter(h=>Math.hypot(h.x-p.x,h.z-p.z)<24).length>=3),at+'a village is more than a house or two')}
  lengths.add(Math.round(M.arena.z/10));turns.add(Math.round(M.arena.x/8));homes.add(M.houses.length);
  // the same seed gives the same map
  assert.deepEqual(W.generate(M.seed,M.n),M,at+'repeatable');
  for(let i=0;i<60;i++){
    const o={x:Math.sin(i*7.1+seed)*70,z:-Math.abs(Math.cos(i*3.3+seed))*520};W.block(M,o,[],M.gates[0].z-1);
    assert.ok(W.nearest(M,o.x,o.z,[]).ex<=.01||o.z==M.gates[0].z-1,at+'nobody is left off the road');assert.ok(o.z<=M.gates[0].z-1,at+'no going back');
  }
  assert.equal(W.terrainAt(M,0),M.terrains[0]);assert.equal(W.terrainAt(M,M.arena.z),M.terrains[2]);
}
assert.ok(bends.size>=3&&lengths.size>=8&&turns.size>=6&&homes.size>=8,'maps differ in bends, length, direction and villages');
assert.ok(shops>0&&noShop>0,'some maps have a shop, some none');assert.ok(counts.size>10&&flavours.size==3&&rewards.size==2);
for(const kind of['lights','colours'])for(let i=0;i<60;i++){
  const pz=Z.make(kind,i%5);const n=W.minMoves(pz);assert.ok(n>0&&n<20&&W.moveBudget(pz)==n+3,kind+' can be solved in the moves allowed');
}
assert.deepEqual(W.ambush(.1,.5),{elite:true,n:1});assert.deepEqual([W.ambush(.35,0).n,W.ambush(.9,.999).n],[4,6]);
assert.equal(W.levelFor(0,0,0),1);assert.equal(W.levelFor(2,1,140),10);
for(let n=1;n<300;n++){const a=W.foeScale(n),b=W.foeScale(n+1);assert.ok(b.hp>a.hp&&b.dmg>a.dmg&&b.bossHp>a.bossHp&&W.gearBonus(n+1)>W.gearBonus(n),'every level is harder and pays better')}
assert.deepEqual([W.gearRarity(0,1),W.gearRarity(.999,1),W.gearRarity(.1,1),W.gearRarity(.1,50)],[3,0,2,3]);
assert.equal(W.clock(125),'2:05');
// one map leads into the next: the road can be walked and the land changes gradually along it
for(let seed=1;seed<=100;seed++){
  let M=W.generate(seed,0);
  for(let n=1;n<=4;n++){
    const next=W.after(M),N=W.generate(next.seed,next.n,next.from);
    assert.deepEqual(W.generate(next.seed,next.n,next.from),N,'the same map every time');
    for(let z=N.from.z;z>=N.start.z;z-=1)assert(W.nearest(N,N.from.x,z).ex<=0,'the road on is unbroken');
    assert.equal(W.terrainAt(N,N.from.z),M.terrains[2],'it starts in the land just left');
    assert.equal(W.terrainAt(N,N.start.z),N.terrains[0],'and ends in the new one');
    assert(Math.abs(N.start.z-(M.arena.z-W.LINK))<1e-6&&N.gates.every(g=>g.z<N.start.z)&&N.groups.every(g=>g.z<N.start.z),'everything of it lies ahead');
    let t=0;for(let z=N.from.z;z>=N.start.z;z-=1){const m=W.mixAt(N,z),v=m.a<0&&m.b<0?0:m.a<0?m.t:1;assert(v>=t&&v-t<.1,'no sudden change');t=v}
    for(const h of N.houses)for(let z=N.from.z-18;z>=N.start.z;z--)assert(Math.hypot(h.x-N.from.x,h.z-z)>4,'no house on the road in');
    M=N;
  }
}
console.log('World OK');
