// Run before every build: no stage may be given a puzzle without an answer.
import assert from 'node:assert/strict';
import * as Z from '../src/game/puzzles.js';

let seed=1;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
function moves(pz){
  const seen=new Set(),queue=[[pz,0]];
  while(queue.length){
    const[at,n]=queue.shift();
    for(let i=0;i<at.v.length;i++){
      const next={...at},r=Z.press(next,i);
      if(r=='solved')return n+1;
      const k=next.kind=='count'?next.total:next.v.join();
      if(!seen.has(k)){seen.add(k);queue.push([next,n+1])}
    }
  }
  return 0;
}
for(const kind of Z.KINDS)for(let level=0;level<5;level++)for(let i=0;i<300;i++){
  const pz=Z.make(kind,level,rand);
  assert.equal(pz.solved,false,kind+' starts unsolved');
  assert.ok(moves(pz)>0,kind+' at level '+level+' has an answer: '+JSON.stringify(pz));
}
const pz=Z.make('count',0,rand);assert.equal(Z.press(pz,9),null);
pz.total=pz.target-1;assert.equal(Z.press(pz,2),'over');assert.equal(pz.total,0);
assert.deepEqual([0,1,2,3,4].map(c=>Z.prize(c).dust),[1,1,2,2,3]);
console.log('Puzzles OK');
