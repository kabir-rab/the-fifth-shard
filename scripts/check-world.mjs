// Run before every build: the Endless World must stay walkable and keep getting harder.
import assert from 'node:assert/strict';
import * as W from '../src/game/world.js';

assert.equal(W.biomeAt(0,0).id,'forest');assert.equal(W.biomeAt(W.ZONE+1,0).id,'ember','the land changes as you go');
assert.equal(W.biomeAt(0,-W.ZONE*W.BIOMES.length-1).id,'forest','and comes round again');
for(let v=0;v<W.VARIANTS;v++)for(const[x,z,r]of W.SPOTS[v]){
  assert.ok(Math.hypot(x,z)-r>5,'the middle of a square is clear');
  assert.ok(Math.abs(x)+r<W.CHUNK/2&&Math.abs(z)+r<W.CHUNK/2,'nothing crosses into the next square');
}
const seen=new Set();for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++)seen.add(W.variantAt(x,z));
assert.equal(seen.size,W.VARIANTS);
for(let i=0;i<4000;i++){
  const o={x:Math.sin(i*7.1)*200,z:Math.cos(i*3.3)*200};W.blockWorld(o);
  const cx=W.chunkOf(o.x),cz=W.chunkOf(o.z);
  for(const[x,z,r]of W.SPOTS[W.variantAt(cx,cz)])assert.ok(Math.hypot(o.x-cx*W.CHUNK-x,o.z-cz*W.CHUNK-z)>r,'nobody is left inside an obstacle');
}
assert.equal(W.levelFor(0,0,0),1);assert.equal(W.levelFor(90,120,0),5);
for(let n=1;n<300;n++){const a=W.foeScale(n),b=W.foeScale(n+1);assert.ok(b.hp>a.hp&&b.dmg>a.dmg&&b.bossHp>a.bossHp&&W.gearBonus(n+1)>W.gearBonus(n),'every level is harder and pays better')}
assert.equal(W.bossDue(0,0),false);assert.equal(W.bossDue(W.BOSS_EVERY,0),true);assert.equal(W.bossDue(1,W.BOSS_KILLS),true);
assert.deepEqual([W.gearRarity(0,1),W.gearRarity(.999,1),W.gearRarity(.1,1),W.gearRarity(.1,50)],[3,0,2,3]);
assert.deepEqual([W.heading({x:0,z:0},{x:0,z:-9}),W.heading({x:0,z:0},{x:9,z:0}),W.heading({x:0,z:0},{x:0,z:9})],['north','east','south']);
assert.equal(W.clock(125),'2:05');
console.log('World OK');
