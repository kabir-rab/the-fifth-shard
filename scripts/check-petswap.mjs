// Run before every build: a pet can only be changed out of a fight, and only twice a stage.
import assert from 'node:assert/strict';
import {swapLimit,swapKey,inFight,swapStatus,trySwap} from '../src/game/petswap.js';
import {validAction} from '../src/game/inventory.js';
import {PETS} from '../src/game/avatar.js';

const hero=()=>({x:0,z:0,pt:1,pn:'',down:false}),foe=(x,extra={})=>({x,z:0,hp:10,...extra});

// what counts as one stage
const wave=w=>swapKey({mode:'wave',wave:w});
assert.equal(wave(0),wave(10));assert.notEqual(wave(10),wave(11));assert.equal(wave(11),wave(20));assert.notEqual(wave(20),wave(21));
assert.notEqual(swapKey({mode:'story',level:'a'}),swapKey({mode:'story',level:'b'}));
assert.notEqual(swapKey({mode:'story',level:'a'}),swapKey({mode:'story',level:'a',hard:true}));
assert.notEqual(swapKey({mode:'end',map:0,seed:5}),swapKey({mode:'end',map:1,seed:5}));
assert.notEqual(swapKey({mode:'end',map:0,seed:5}),swapKey({mode:'end',map:0,seed:6}));

// fighting
assert.ok(!inFight(hero(),[]));
assert.ok(inFight(hero(),[foe(9)]));assert.ok(!inFight(hero(),[foe(11)]));
assert.ok(!inFight(hero(),[foe(2,{hp:0})]),'a dead foe is no danger');
assert.ok(inFight(hero(),[foe(20,{boss:'B'})]),'a woken boss counts across its arena');
assert.ok(!inFight(hero(),[foe(20,{boss:'B',idle:true})]),'a sleeping one does not');
assert.ok(inFight({...hero(),hurtT:.1},[]));assert.ok(!inFight({...hero(),hurtT:-.01},[]));

// two changes, and none for the pet already there
const p=hero(),k=wave(1);
assert.equal(swapLimit(),2);
assert.deepEqual(swapStatus(p,k,[]),{left:2,why:''});
assert.ok(!trySwap(p,1,'',k,[]));assert.equal(swapStatus(p,k,[]).left,2);
assert.ok(!trySwap(p,2,'',k,[foe(3)]),'not in a fight');
assert.ok(!trySwap(Object.assign(hero(),{down:true}),2,'',k,[]),'not while down');
assert.ok(!trySwap(hero(),2,'',k,[],true),'not once the run is over');
assert.ok(trySwap(p,2,'Goldie',k,[]));assert.equal(p.pt,2);assert.equal(p.pn,'Goldie');
assert.ok(trySwap(p,3,'',k,[]));assert.equal(p.pn,'','the old name does not stay');
assert.deepEqual(swapStatus(p,k,[foe(3)]),{left:0,why:'spent'});
assert.ok(!trySwap(p,4,'',k,[]));assert.equal(p.pt,3);
assert.deepEqual(swapStatus(p,wave(11),[]),{left:2,why:''},'a new stage starts afresh');

// what a friend's phone may send
for(const[id]of PETS)assert.ok(validAction(['pet',id,'Name'])&&validAction(['pet',id]));
for(const bad of[['pet'],['pet',0],['pet',PETS.length+1],['pet','2'],['pet',2,5],['pet',2,'x'.repeat(25)]])assert.ok(!validAction(bad),JSON.stringify(bad));
console.log('pet changes ok');
