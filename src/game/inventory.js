// The bag: what a hero carries and wears. No drawing and no game state, so it can be tested on its own.
import {wearer} from './sets.js';
// Destroying gear gives dust of its rarity: more from a weapon than from armour or a charm
export const dustFrom=it=>it.k=='w'?3:2;
// Everything used at the forge. [name, colour, where it comes from]
export const MATS={
  d0:['Pale dust','#c9ced9','Destroy Common gear'],d1:['Azure dust','#4a9dff','Destroy Rare gear'],
  d2:['Violet dust','#b45cff','Destroy Epic gear'],d3:['Ember dust','#ff9a2e','Destroy Legendary gear'],
  iron:['Iron scrap','#9fb0c4','Dropped by foes. Big ones carry more'],bone:['Bone shard','#e8dfc4','Dropped by foes'],
  gem:['Soul gem','#3ee6c4','Elites, champions, chests and bosses'],core:['Boss core','#ff5a6a','Only bosses carry one']};
export const mat=(p,id)=>p.inv.mats[id]|0;
export const addMat=(p,id,n=1)=>{if(!MATS[id])return;p.inv.mats[id]=mat(p,id)+n;p.ir++};
export const dustTotal=p=>[0,1,2,3].reduce((n,r)=>n+(p?.inv?.mats?.['d'+r]|0),0);
export const SELL=r=>5*(r+1);
export const SLOTS=40,STACK=99; // slots in each gear tab, and most of one item in a slot
export const UPGRADE={w:10,a:30,t:8,h:0}; // what each shop upgrade adds, on top of whatever is worn
export const START={w:'Starter weapon',a:'Plain clothes',t:'No charm',h:'Bare head'};
export const KINDS=['w','a','t','h'];
// A helmet gives health, and a little crit with it
export const headCrit=v=>+(v/20).toFixed(1);
export const defaults=()=>({equip:true,sell:[true,false,false,false],dust:[false,false,false,false]});
export const key=it=>[it.k,it.r,it.v,it.c||'',it.val,it.name,it.plus|0,it.set||''].join('|');
const same=(a,b)=>key(a)==key(b),one=it=>({...it,n:1});

// Give a hero a bag. A hero from an older save keeps wearing what they had.
export function adopt(p){
  const old=p.g&&p.g.h===undefined; // saved before there were helmets: it gets a plain cap
  if(p.g&&old)p.g.h=0;
  if(p.up&&p.up.h===undefined)p.up.h=0;
  if(!p.up)p.up={w:(p.b?.[1]|0)*UPGRADE.w,a:(p.b?.[2]|0)*UPGRADE.a,t:(p.b?.[3]|0)*UPGRADE.t,h:0};
  if(!p.eq){p.eq={w:null,a:null,t:null,h:null};
    for(const k of KINDS){const val=(p.g?.[k]||0)-p.up[k];if(val>0)p.eq[k]={k,r:p[k+'r']|0,v:k=='w'?p.wv|0:0,c:k=='w'?p.c:'',val,name:p.gn?.[k]||START[k],n:1}}}
  if(old&&!p.eq.h){p.eq.h={k:'h',r:0,v:0,c:'',val:5,name:'Plain cap',n:1};p.g.h=5;p.hr=0;if(p.gn)p.gn.h='Plain cap'}
  if(!p.inv)p.inv={items:[],mats:{},pages:[]};
  if(!p.inv.mats)p.inv.mats={};
  if(p.inv.dust){p.inv.mats.d0=(p.inv.mats.d0|0)+(p.inv.dust|0)} // dust from before there were kinds
  delete p.inv.dust;
  if(!p.opt)p.opt=defaults();
  p.ir=p.ir|0;
  return p;
}
// Work out the hero's bonuses and look from what is worn
export function apply(p){
  for(const k of KINDS){const it=p.eq[k];p.g[k]=(it?it.val:0)+p.up[k];p[k+'r']=it?it.r:0;p.gn[k]=it?it.name:START[k]}
  p.wv=p.eq.w?p.eq.w.v:0;
  p.st=KINDS.filter(k=>p.eq[k]?.set&&p.eq[k].set==wearer(p)).join(''); // worn set slots, which friends' phones draw
  p.ir++;
}
export const wearable=(p,it)=>!it.set||it.set==wearer(p);
// Should this be put on without being asked? A worn set piece is never taken off for an ordinary item.
// A set piece goes on unless it is much weaker than what is there, and never over a stronger enchanted item
export function better(p,it){
  const cur=p.eq[it.k];
  if(!wearable(p,it))return false;
  if(!cur)return it.val>0;
  if(!!cur.set==!!it.set)return it.val>cur.val;
  return !!it.set&&it.val>=cur.val*.8&&(!cur.plus||it.val>cur.val);
}
export const worn=(p,k)=>p.eq[k]?.val||0;
export const count=(p,k)=>p.inv.items.filter(it=>it.k==k).length;

// Put an item in the bag. Returns what had to be sold to make room, if anything.
function stow(p,item){
  const items=p.inv.items,have=items.find(it=>same(it,item)&&it.n<STACK);
  if(have){have.n+=item.n||1;p.ir++;return null}
  items.push({...item,n:item.n||1});p.ir++;
  if(count(p,item.k)<=SLOTS)return null;
  // a set piece is never sold to make room (the bag runs over instead), and an enchanted item is the last to go
  const all=items.filter(it=>it.k==item.k&&!it.set),plain=all.filter(it=>!it.plus);
  if(!all.length)return null;
  const low=(plain.length?plain:all).reduce((a,b)=>b.r<a.r||b.r==a.r&&b.val<a.val?b:a);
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
  const held=p.inv.items.find(it=>key(it)==k);if(!held||!wearable(p,held))return false;
  const it=lift(p,k);
  const old=p.eq[it.k];p.eq[it.k]=it;if(old)stow(p,old);
  apply(p);return true;
}
// Something new: wear it if it is better and the hero wants that, otherwise bag it
export function gain(p,item){
  if(p.opt.equip&&better(p,item)){const old=p.eq[item.k];p.eq[item.k]=one(item);const sold=old?stow(p,old):null;apply(p);return{equipped:true,sold}}
  return{equipped:false,sold:stow(p,one(item))};
}
// Wear the strongest of each kind. Returns true if anything changed.
export function equipBest(p){
  let changed=false;
  for(const k of KINDS){const best=p.inv.items.filter(it=>it.k==k&&better(p,it)).reduce((a,b)=>!a||!!b.set>!!a.set||!!b.set==!!a.set&&b.val>a.val?b:a,null);if(best)changed=equip(p,key(best))||changed}
  return changed;
}
// Destroy one, or a whole stack, for dust
export function destroy(p,k,all){
  const i=p.inv.items.findIndex(it=>key(it)==k);if(i<0)return 0;
  const it=p.inv.items[i],n=all?it.n:1,dust=dustFrom(it)*n;
  if((it.n-=n)<=0)p.inv.items.splice(i,1);
  addMat(p,'d'+it.r,dust);return dust;
}
// Destroy every ticked stack. Only the bag is looked at, so nothing worn can ever be lost this way.
export function destroyMany(p,keys){
  let n=0,dust=0;
  for(const k of new Set(keys)){const it=p.inv.items.find(q=>key(q)==k);if(!it)continue;n+=it.n;dust+=destroy(p,k,true)}
  return{n,dust};
}
// Automatic selling and dusting never touch a set piece, an enchanted item, or one stronger than what is worn
const spared=(p,it)=>!!it.set||!!it.plus||it.val>worn(p,it.k);
export function vendorDust(p){
  const mine=p.inv.items.filter(it=>p.opt.dust?.[it.r]&&!spared(p,it));
  return destroyMany(p,mine.map(key));
}
// At a vendor: sell the chosen rarities, but never something stronger than what is worn
export function vendorSell(p){
  let n=0,gold=0;
  p.inv.items=p.inv.items.filter(it=>{if(!p.opt.sell[it.r]||spared(p,it))return true;n+=it.n;gold+=SELL(it.r)*it.n;return false});
  if(n){p.gold+=gold;p.ir++}
  return{n,gold};
}
export function setOptions(p,o){
  const dust=[0,1,2,3].map(i=>!!o?.dust?.[i]);
  // a rarity is kept, sold or dusted, never two of these
  p.opt={equip:!!o?.equip,sell:[0,1,2,3].map(i=>!dust[i]&&!!o?.sell?.[i]),dust};p.ir++;
}
// What a friend's phone may ask the host to do with their own bag
export function validAction(a){
  if(!Array.isArray(a)||a.length>3)return false;
  const[type,x,y]=a;
  if(type=='equip')return typeof x=='string'&&x.length<120;
  if(type=='destroy')return typeof x=='string'&&x.length<120&&typeof y=='boolean';
  if(type=='opt')return !!x&&typeof x=='object';
  if(type=='destroymany')return Array.isArray(x)&&x.length<=SLOTS&&x.every(k=>typeof k=='string'&&k.length<120);
  if(type=='forge')return [1,2,3].includes(x)&&[0,1,2].includes(y);
  if(type=='enhance')return KINDS.includes(x);
  if(type=='pet')return Number.isInteger(x)&&x>=1&&x<=6&&(y===undefined||typeof y=='string'&&y.length<=24); // y: what they call it
  if(type=='refine')return [0,1,2].includes(x)&&(y===undefined||typeof y=='boolean'); // y: all of it
  return type=='best'||type=='vendor';
}
