// The forge: making a new weapon, strengthening worn gear and refining dust. Rules only.
import {KINDS,MATS,mat,gain,apply,dustTotal} from './inventory.js';

export const PLUS_MAX=5,REFINE=5; // most an item can be enhanced, and dust needed for one of the next kind
export const PLUS_STEP={w:6,a:14,t:4,h:8}; // what one level of enhancing adds
export const FORGE_RARITY=[1,2,3];
const FORGE=[null,{dust:6,iron:3,gold:80},{dust:8,iron:5,gem:1,gold:180},{dust:10,iron:8,gem:2,core:1,gold:400}];

export const forgeCost=r=>{const{dust,gold,...rest}=FORGE[r];return{['d'+r]:dust,...rest,gold}};
// A forged weapon grows with the hero who makes it
export const forgeValue=(p,r)=>Math.round(((r+1)*14+Math.min(40,(p.lv|0)*4))/5)*5;
export function enhanceCost(p,k){
  const it=p.eq[k],n=it?.plus|0;if(!it||n>=PLUS_MAX)return null;
  const extra=k=='w'?{iron:n+1}:k=='a'?{bone:n+2}:k=='h'?{bone:n+1}:{gem:Math.ceil((n+1)/2)};
  return{['d'+it.r]:2+n*2,...extra,...(n>=3?{core:1}:{}),gold:30*(n+1)};
}
export const can=(p,cost)=>!!cost&&Object.entries(cost).every(([id,n])=>(id=='gold'?p.gold:mat(p,id))>=n);
function pay(p,cost){for(const[id,n]of Object.entries(cost)){if(id=='gold')p.gold-=n;else p.inv.mats[id]=mat(p,id)-n}p.ir++}

// Returns the new item and whether it was put straight on, or null if it cannot be paid for
export function forge(p,r,v,name){
  if(!FORGE[r]||!can(p,forgeCost(r)))return null;
  const item={k:'w',r,v,c:p.c,val:forgeValue(p,r),name};
  pay(p,forgeCost(r));
  return{item,...gain(p,item)};
}
export function enhance(p,k){
  const cost=KINDS.includes(k)&&enhanceCost(p,k);if(!can(p,cost))return null;
  const it=p.eq[k];pay(p,cost);
  it.plus=(it.plus|0)+1;it.val+=PLUS_STEP[k];it.name=it.name.replace(/ \+\d+$/,'')+' +'+it.plus;
  apply(p);return it;
}
// Five of one dust make one of the next. How many of the next kind that dust can make as it stands
export const refinable=(p,t)=>Math.floor(mat(p,'d'+t)/REFINE);
// Makes one, or with all as many as that one kind of dust allows (never on up the chain). Returns how many were made
export function refine(p,t,all){
  const n=[0,1,2].includes(t)?Math.min(refinable(p,t),all?Infinity:1):0;
  if(!n)return 0;
  p.inv.mats['d'+t]-=n*REFINE;p.inv.mats['d'+(t+1)]=mat(p,'d'+(t+1))+n;p.ir++;return n;
}
export {MATS,dustTotal};
