// Run before every build: the bag must never lose or copy an item by mistake.
import assert from 'node:assert/strict';
import * as I from '../src/game/inventory.js';

const hero=()=>I.adopt({c:'knight',gold:0,g:{w:0,a:0,t:0},gn:{},b:{}});
const item=(k,val,r=0)=>({k,r,v:0,c:k=='w'?'knight':'',val,name:k+r});

let p=hero();
assert.equal(I.gain(p,item('w',10)).equipped,true,'a better item is worn');
assert.equal(p.g.w,10);
assert.equal(I.gain(p,item('w',5)).equipped,false,'a weaker one is bagged');
I.gain(p,item('w',5));
assert.deepEqual([p.inv.items.length,p.inv.items[0].n],[1,2],'identical items stack');
assert.equal(I.equip(p,I.key(p.inv.items[0])),true);
assert.equal(p.g.w,5,'the player may choose a weaker item');
assert.equal(p.inv.items.reduce((n,it)=>n+it.n,0),2,'swapping keeps every item');
assert.equal(I.equipBest(p),true);assert.equal(p.g.w,10);

assert.equal(I.destroy(p,I.key(p.inv.items[0]),true),2,'two common items give two dust');
assert.equal(p.inv.items.length,0);assert.equal(p.inv.dust,2);
assert.equal(I.destroy(p,'nothing',false),0);

p=hero();p.opt.equip=false;
assert.equal(I.gain(p,item('a',20)).equipped,false,'auto-equip can be turned off');
assert.equal(I.vendorSell(p).n,0,'an upgrade is never sold');
I.equipBest(p);I.gain(p,item('a',10));I.gain(p,item('a',15,1));
assert.deepEqual(I.vendorSell(p),{n:1,gold:5},'only the chosen rarity is sold');
assert.equal(p.inv.items.length,1);

p=hero();p.opt.equip=false;
for(let i=0;i<I.SLOTS;i++)I.gain(p,item('t',100+i,1));
const full=I.gain(p,item('t',1,0));
assert.equal(I.count(p,'t'),I.SLOTS,'a full tab stays at its limit');
assert.equal(full.sold.item.val,1,'the weakest item makes room');

// an older save: keeps its gear and shop upgrades
p=I.adopt({c:'mage',gold:0,g:{w:50,a:0,t:0},wr:2,wv:1,gn:{w:'Epic Wand'},b:{1:2}});
assert.equal(p.eq.w.val,30);I.apply(p);assert.equal(p.g.w,50);assert.equal(p.wr,2);
assert.equal(I.validAction(['destroy','x',true]),true);
assert.equal(I.validAction(['gold',999]),false);
console.log('Inventory OK');
