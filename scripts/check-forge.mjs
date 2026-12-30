// Refining dust at the Rune Forge, one set at a time or all of one kind at once.
import assert from 'node:assert/strict';
import * as I from '../src/game/inventory.js';
import * as F from '../src/game/craft.js';

const hero=mats=>{const p=I.adopt({c:'knight',gold:0,g:{w:0,a:0,t:0},gn:{},b:{}});Object.assign(p.inv.mats,mats);return p};
const dust=p=>[0,1,2,3].map(i=>I.mat(p,'d'+i));

let p=hero({d0:23});
assert.equal(F.refinable(p,0),4);
assert.equal(F.refine(p,0),1,'one set at a time');assert.deepEqual(dust(p),[18,1,0,0]);
p=hero({d0:23});assert.equal(F.refine(p,0,true),4);assert.deepEqual(dust(p),[3,4,0,0],'the remainder is kept');
p=hero({d0:125,d1:3});assert.equal(F.refine(p,0,true),25);assert.deepEqual(dust(p),[0,28,0,0],'only that row: nothing goes on up the chain');
p=hero({d2:10,d3:1});assert.equal(F.refine(p,2,true),2);assert.deepEqual(dust(p),[0,0,0,3]);
p=hero({d0:4});const ir=p.ir;
for(const all of[false,true])assert.equal(F.refine(p,0,all),0,'fewer than five makes nothing');
for(const t of[3,-1,'0'])assert.equal(F.refine(p,t,true),0,'there is nothing above Ember');
assert.deepEqual(dust(p),[4,0,0,0]);assert.equal(p.ir,ir);

for(const a of[['refine',0],['refine',2,true],['refine',1,false]])assert.equal(I.validAction(a),true);
for(const a of[['refine',3],['refine',3,true],['refine',0,5],['refine',0,'all'],['refine',0,true,1]])assert.equal(I.validAction(a),false);
console.log('Refine OK');
