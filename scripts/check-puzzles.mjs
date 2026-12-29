// Run before every build: no stage may be given a puzzle without an answer.
import assert from 'node:assert/strict';
import * as Z from '../src/game/puzzles.js';

let seed=1;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
function presses(pz){
  const seen=new Set(),queue=[pz];
  while(queue.length){
    const at=queue.shift();
    for(let i=0;i<at.v.length;i++){
      const next={...at};
      if(Z.press(next,i)=='solved')return true;
      if(!seen.has(next.v.join())){seen.add(next.v.join());queue.push(next)}
    }
  }
  return false;
}
const orders=n=>n<2?[[0]]:orders(n-1).flatMap(o=>Array.from({length:n},(_,i)=>[...o.slice(0,i),n-1,...o.slice(i)]));
for(const kind of Z.KINDS)for(let level=0;level<5;level++)for(let i=0;i<300;i++){
  const pz=Z.make(kind,level,rand),where=kind+' at level '+level+': '+JSON.stringify(pz);
  assert.equal(pz.solved,false,where);
  if(kind=='lights'||kind=='colours')assert.ok(presses(pz),where);
  if(kind=='weights'){
    assert.ok(!pz.v.includes(pz.target),'one crate is never enough, '+where);
    assert.ok(Array.from({length:1<<pz.v.length},(_,m)=>pz.v.reduce((n,w,k)=>n+(m>>k&1?w:0),0)).includes(pz.target),where);
  }
  if(kind=='order'){
    const answers=orders(pz.n).filter(at=>pz.clues.every(c=>Z.holds(c,at)));
    assert.deepEqual(answers,[pz.sol],'exactly one answer, '+where);
    assert.ok(pz.clues.every(c=>Z.clueText(c).length<40));
    pz.sol.forEach((pad,c)=>Z.place(pz,c,pad));assert.equal(pz.solved,true,where);
  }
}
for(const kind of Z.KINDS)for(let level=0;level<5;level++)for(let i=0;i<100;i++){
  const pz=Z.answer(Z.make(kind,level,rand));assert.ok(pz.solved,kind);
  if(kind=='lights'||kind=='colours')assert.deepEqual(pz.v,pz.goal);
  if(kind=='weights')assert.equal(Z.total(pz),pz.target,'the owl weighs right');
  if(kind=='order')assert.ok(pz.clues.every(c=>Z.holds(c,pz.at)));
}
const w=Z.make('weights',0,rand);
assert.equal(Z.press(w,0),null,'crates cannot be pressed');
w.v=[2,3,4,6];w.target=7;w.on=[false,false,false,false];
assert.equal(Z.place(w,3,true),'turn');assert.equal(Z.place(w,0,true),'over');assert.equal(Z.place(w,3,false),'turn');assert.equal(Z.total(w),2);
assert.equal(Z.place(w,1,true),'turn');assert.equal(Z.place(w,2,true),'over');
const o=Z.make('order',0,rand);Z.place(o,0,1);assert.equal(Z.place(o,1,1),'taken');
assert.deepEqual([0,1,2,3,4].map(c=>Z.prize(c).dust),[1,1,2,2,3]);
assert.ok(Z.prize(0).gear==2&&Z.prize(4).gear==3&&!Z.prize(4,false).gear);
console.log('Puzzles OK');
