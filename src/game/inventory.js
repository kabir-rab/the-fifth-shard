// The bag: what a hero carries and wears. No drawing and no game state, so it can be tested on its own.
export const DUST=[1,3,8,20]; // from destroying an item, by rarity. Kept for enchanting later.
export const SELL=r=>5*(r+1);
export const SLOTS=40,STACK=99; // slots in each gear tab, and most of one item in a slot
export const UPGRADE={w:10,a:30,t:8}; // what each shop upgrade adds, on top of whatever is worn
export const START={w:'Starter weapon',a:'Plain clothes',t:'No charm'};
export const KINDS=['w','a','t'];
export const defaults=()=>({equip:true,sell:[true,false,false,false]});
export const key=it=>[it.k,it.r,it.v,it.c||'',it.val,it.name].join('|');
const same=(a,b)=>key(a)==key(b),one=it=>({...it,n:1});

// Give a hero a bag. A hero from an older save keeps wearing what they had.
export function adopt(p){
  if(!p.up)p.up={w:(p.b?.[1]|0)*UPGRADE.w,a:(p.b?.[2]|0)*UPGRADE.a,t:(p.b?.[3]|0)*UPGRADE.t};
  if(!p.eq){p.eq={w:null,a:null,t:null};
    for(const k of KINDS){const val=(p.g?.[k]||0)-p.up[k];if(val>0)p.eq[k]={k,r:p[k+'r']|0,v:k=='w'?p.wv|0:0,c:k=='w'?p.c:'',val,name:p.gn?.[k]||START[k],n:1}}}
  if(!p.inv)p.inv={items:[],dust:0,pages:[]};
  if(!p.opt)p.opt=defaults();
  p.ir=p.ir|0;
  return p;
}
// Work out the hero's bonuses and look from what is worn
export function apply(p){
  for(const k of KINDS){const it=p.eq[k];p.g[k]=(it?it.val:0)+p.up[k];p[k+'r']=it?it.r:0;p.gn[k]=it?it.name:START[k]}
  p.wv=p.eq.w?p.eq.w.v:0;p.ir++;
}
export const worn=(p,k)=>p.eq[k]?.val||0;
export const count=(p,k)=>p.inv.items.filter(it=>it.k==k).length;

// Put an item in the bag. Returns what had to be sold to make room, if anything.
function stow(p,item){
  const items=p.inv.items,have=items.find(it=>same(it,item)&&it.n<STACK);
  if(have){have.n+=item.n||1;p.ir++;return null}
  items.push({...item,n:item.n||1});p.ir++;
  if(count(p,item.k)<=SLOTS)return null;
  const low=items.filter(it=>it.k==item.k).reduce((a,b)=>b.r<a.r||b.r==a.r&&b.val<a.val?b:a);
  items.splice(items.indexOf(low),1);
  const gold=SELL(low.r)*low.n;p.gold+=gold;
  return{item:low,gold};
}
// Take one of a stack out of the bag
function lift(p,k){
  const i=p.inv.items.findIndex(it=>key(it)==k);if(i<0)return null;
  const it=p.inv.items[i];if(--it.n<=0)p.inv.items.splice(i,1);
  p.ir++;return one(it);
}
export function equip(p,k){
  const it=lift(p,k);if(!it)return false;
  const old=p.eq[it.k];p.eq[it.k]=it;if(old)stow(p,old);
  apply(p);return true;
}
// Something new: wear it if it is better and the hero wants that, otherwise bag it
export function gain(p,item){
  if(p.opt.equip&&item.val>worn(p,item.k)){const old=p.eq[item.k];p.eq[item.k]=one(item);const sold=old?stow(p,old):null;apply(p);return{equipped:true,sold}}
  return{equipped:false,sold:stow(p,one(item))};
}
// Wear the strongest of each kind. Returns true if anything changed.
export function equipBest(p){
  let changed=false;
  for(const k of KINDS){const best=p.inv.items.filter(it=>it.k==k).reduce((a,b)=>!a||b.val>a.val?b:a,null);if(best&&best.val>worn(p,k))changed=equip(p,key(best))||changed}
  return changed;
}
// Destroy one, or a whole stack, for dust
export function destroy(p,k,all){
  const i=p.inv.items.findIndex(it=>key(it)==k);if(i<0)return 0;
  const it=p.inv.items[i],n=all?it.n:1,dust=DUST[it.r]*n;
  if((it.n-=n)<=0)p.inv.items.splice(i,1);
  p.inv.dust+=dust;p.ir++;return dust;
}
// At a vendor: sell the chosen rarities, but never something stronger than what is worn
export function vendorSell(p){
  let n=0,gold=0;
  p.inv.items=p.inv.items.filter(it=>{if(!p.opt.sell[it.r]||it.val>worn(p,it.k))return true;n+=it.n;gold+=SELL(it.r)*it.n;return false});
  if(n){p.gold+=gold;p.ir++}
  return{n,gold};
}
export function setOptions(p,o){
  p.opt={equip:!!o?.equip,sell:[0,1,2,3].map(i=>!!o?.sell?.[i])};p.ir++;
}
// What a friend's phone may ask the host to do with their own bag
export function validAction(a){
  if(!Array.isArray(a)||a.length>3)return false;
  const[type,x,y]=a;
  if(type=='equip')return typeof x=='string'&&x.length<120;
  if(type=='destroy')return typeof x=='string'&&x.length<120&&typeof y=='boolean';
  if(type=='opt')return !!x&&typeof x=='object';
  return type=='best'||type=='vendor';
}
