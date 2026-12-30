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

assert.equal(I.destroy(p,I.key(p.inv.items[0]),true),6,'two common weapons give six dust');
assert.equal(p.inv.items.length,0);assert.equal(I.mat(p,'d0'),6);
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
assert.equal(I.validAction(['forge',2,1]),true);assert.equal(I.validAction(['forge',9,0]),false);
assert.equal(I.validAction(['enhance','w']),true);assert.equal(I.validAction(['enhance','z']),false);
// the helmet slot, and saves from before it
p=I.adopt({c:'knight',gold:0,g:{w:0,a:0,t:0},gn:{},b:{}});I.apply(p);
assert.deepEqual([p.eq.h.name,p.g.h,p.gn.h,p.up.h],['Plain cap',5,'Plain cap',0],'an older save gets a plain cap');
I.gain(p,item('h',30,1));assert.equal(p.g.h,30);assert.equal(p.hr,1);assert.equal(I.count(p,'h'),1,'the plain cap goes to the bag');
p=I.adopt({c:'knight',gold:0,g:{w:0,a:0,t:0,h:0},gn:{},b:{}});assert.equal(p.eq.h,null,'a new hero starts bare-headed');
assert.equal(I.validAction(['enhance','h']),true);assert.equal(I.headCrit(40),2);
console.log('Inventory OK');

const F=await import('../src/game/craft.js');
p=I.adopt({c:'knight',lv:5,gold:0,g:{w:0,a:0,t:0},gn:{},b:{},inv:{items:[],dust:7,pages:[]}});
assert.equal(I.mat(p,'d0'),7,'older dust is kept as pale dust');assert.equal(p.inv.dust,undefined);
assert.equal(F.forge(p,2,0,'Forged Longsword'),null,'nothing is made without the cost');
for(const[id,n]of Object.entries(F.forgeCost(2)))id=='gold'?p.gold=n:I.addMat(p,id,n);
const made=F.forge(p,2,0,'Forged Longsword');
assert.ok(made.equipped&&p.g.w==F.forgeValue(p,2),'a better forged weapon is worn');
assert.deepEqual([p.gold,I.mat(p,'d2'),I.mat(p,'iron'),I.mat(p,'gem')],[0,0,0,0],'the cost is taken exactly');
assert.equal(F.enhance(p,'w'),null);
p.gold=9999;for(const id in I.MATS)I.addMat(p,id,500);
const base=p.g.w;for(let n=1;n<=F.PLUS_MAX;n++){assert.equal(F.enhance(p,'w').plus,n);assert.equal(p.g.w,base+n*F.PLUS_STEP.w)}
assert.equal(F.enhance(p,'w'),null,'enhancing stops at the top');assert.equal(p.eq.w.name,'Forged Longsword +5');
assert.equal(F.enhance(p,'a'),null,'starter clothes cannot be enhanced');
const d0=I.mat(p,'d0'),d1=I.mat(p,'d1');assert.ok(F.refine(p,0));assert.deepEqual([I.mat(p,'d0'),I.mat(p,'d1')],[d0-5,d1+1]);
p.opt.equip=false;p.opt.sell=[true,true,true,true];I.gain(p,{k:'w',r:0,v:0,c:'knight',val:5,name:'x',plus:1});
assert.equal(I.vendorSell(p).n,0,'enhanced gear is never auto-sold');
// ticking, auto dust, and what is protected
p=I.adopt({c:'knight',gold:0,g:{w:0,a:0,t:0},gn:{},b:{}});p.opt.equip=false;
p.eq.w={k:'w',r:0,v:0,c:'knight',val:20,name:'worn',n:1};
for(const[val,name,plus]of[[5,'a'],[5,'a'],[10,'b'],[8,'magic',1],[30,'strong']])I.gain(p,{k:'w',r:0,v:0,c:'knight',val,name,...(plus?{plus}:{})});
I.setOptions(p,{equip:false,sell:[true,false,false,false],dust:[true,false,false,false]});
assert.deepEqual([p.opt.sell[0],p.opt.dust[0]],[false,true],'a rarity is never both sold and dusted');
assert.deepEqual(I.vendorDust(p),{n:3,dust:9},'auto dust takes only plain, weaker gear');
assert.deepEqual(p.inv.items.map(q=>q.name).sort(),['magic','strong']);assert.equal(p.eq.w.name,'worn');
assert.equal(I.destroy(p,I.key(p.eq.w),true),0,'worn gear cannot be destroyed');
assert.deepEqual(I.destroyMany(p,[I.key(p.eq.w),...p.inv.items.map(I.key)]),{n:2,dust:6},'ticked gear is dusted, worn gear is not');
assert.equal(p.eq.w.name,'worn');
assert.equal(I.validAction(['destroymany',['a','b']]),true);assert.equal(I.validAction(['destroymany','a']),false);
p.opt.sell=[false,false,false,false];I.gain(p,{k:'t',r:0,v:0,c:'',val:1,name:'keepme',plus:1});
for(let i=0;i<I.SLOTS;i++)I.gain(p,{k:'t',r:1,v:0,c:'',val:100+i,name:'t'+i});
assert.ok(p.inv.items.some(q=>q.name=='keepme'),'a full tab sells plain gear before enchanted');
console.log('Forge OK');
