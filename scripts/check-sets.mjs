// Run before every build: class sets drop, wear and survive the bag's automatic tidying as they should.
import assert from 'node:assert/strict';
import * as S from '../src/game/sets.js';
import * as I from '../src/game/inventory.js';
import {encode,decode} from '../src/game/card.js';
import {asPlayer,gearFrom} from '../src/game/avatar.js';

const CLASSES=['knight','ranger','mage','rogue','reaver','showoff'],BONES=['head','chest','hips','upperarml','upperarmr','lowerarml','lowerarmr'];
for(const c of CLASSES){const set=S.SETS[c];
  assert.equal(set.bonus.length,2,c+' has two bonuses');assert.ok(set.n&&set.col>0);assert.ok(set.dark||c=='showoff');
  for(const slot of I.KINDS){assert.ok(set.pieces[slot],c+' names its '+slot);assert.equal(S.setPiece(c,slot).set,c)}
  for(const q of set.look){const[slot,shape,col,at,size,turn,glow]=q;
    assert.ok(['h','a','t'].includes(slot));assert.ok(['ball','cone','box','gem','band'].includes(shape));assert.ok(col>=0&&col<=0xffffff);
    assert.ok([at,size,turn].every(v=>v.length==3&&v.every(Number.isFinite))&&[0,1].includes(glow),c+' piece data');assert.ok(BONES.includes(S.boneFor(q)))}
  for(const slot of ['h','a','t'])assert.ok(set.look.some(q=>q[0]==slot),c+' shows its '+slot);
}
assert.equal(S.rollSet(true,.0249),true);assert.equal(S.rollSet(true,.025),false);
assert.equal(S.rollSet(false,()=>.0009),true);assert.equal(S.rollSet(false,.001),false);
const any=S.setPiece('mage');assert.ok(I.KINDS.includes(any.slot)&&any.r==3&&any.v===0);
for(const k of I.KINDS)for(const bonus of [0,20,80])assert.ok(S.setValue(k,bonus)>=4*(k=='a'?20:9)+7+bonus,'a set piece is no weaker than a Legendary');

const hero=(c='knight',ms)=>I.adopt({c,ms,gold:0,g:{w:0,a:0,t:0,h:0},gn:{},b:{}});
const item=(k,val,set,r=set?3:0)=>({k,r,v:0,c:'',val,name:(set||'plain')+k+val,...(set?{set}:{})});
let p=hero();
assert.equal(I.gain(p,item('a',100,'knight')).equipped,true);assert.equal(p.st,'a');assert.equal(S.setCount(p),1);
assert.equal(S.setCount({c:'knight',st:p.st}),1,'a friend\'s phone counts from st');
assert.equal(I.gain(p,item('a',200)).equipped,false,'an ordinary item never takes a set piece off');
I.equipBest(p);assert.equal(p.eq.a.set,'knight','nor does Equip best');
assert.equal(I.equip(p,I.key(p.inv.items[0])),true,'the player may');assert.equal(S.setCount(p),0);
I.equipBest(p);assert.equal(p.eq.a.val,200,'a much weaker set piece is not forced back on');
assert.equal(I.gain(p,item('a',180,'knight')).equipped,true,'a set piece goes on unless much weaker');
assert.equal(I.gain(p,item('h',50,'mage')).equipped,false,'another class never wears it');
assert.equal(I.equip(p,I.key(p.inv.items.find(q=>q.set=='mage'))),false);assert.equal(p.eq.h,null);
assert.equal(S.setCount(hero('knight',1)),0);
const m=hero('knight',1);I.gain(m,item('t',50,'showoff'));assert.equal(S.setCount(m),1,'the master wears Fifth Light in any form');assert.ok(S.hasSet({...m,c:'mage',st:'wa'},'showoff',2));

// automatic selling and dusting, and a full bag, never destroy a set piece
p=hero();p.opt.equip=false;p.opt.sell=[true,true,true,true];
I.gain(p,item('w',5,'knight'));assert.equal(I.vendorSell(p).n,0,'never sold');
p.eq.w=item('w',999);p.opt.dust=[true,true,true,true];assert.equal(I.vendorDust(p).n,0,'never dusted');
let sold=null;for(let i=0;i<I.SLOTS+5;i++)sold=I.gain(p,item('w',500+i)).sold||sold;
assert.ok(sold&&!sold.item.set&&p.inv.items.some(q=>q.set),'overflow sells something else');
p=hero();p.opt.equip=false;for(let i=0;i<I.SLOTS+3;i++)assert.equal(I.gain(p,item('w',i,'knight')).sold,null);
assert.equal(p.inv.items.length,I.SLOTS+3,'a bag of set pieces runs over rather than lose one');
assert.notEqual(I.key(item('w',5,'knight')),I.key({...item('w',5,'knight'),set:undefined}),'set and plain never stack');
assert.ok(I.destroy(p,I.key(p.inv.items[0]),false)>0,'but the player may still dust one');

// the look travels with the story hero and the share card, and only on the class that owns it
p=hero('rogue');for(const k of ['w','h'])I.gain(p,item(k,50,'rogue'));
const look={...gearFrom(p),c:'rogue',pose:'stand',bg:'crypt',fc:[0,0,0,0,0,0]};
assert.equal(asPlayer(look).st,'wh');assert.equal(asPlayer({...look,c:'mage'}).st,'');
const card=decode(encode({name:'K',hero:'rogue',look}));assert.equal(card.look.st,'wh');assert.equal(card.look.sc,'rogue');
assert.equal(decode(encode({name:'K',hero:'mage',look:{...look,c:'mage'}})).look.st,undefined);
console.log('Sets OK');
