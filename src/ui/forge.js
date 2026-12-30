// The Rune Forge: strengthen what is worn, make a new weapon, or refine dust
import {RAR,esc} from '../game/data.js';
import {icon} from '../game/icons.js';
import {MATS,mat,worn} from '../game/inventory.js';
import {enchanted,stat} from './inventory.js';
import {PLUS_MAX,PLUS_STEP,REFINE,FORGE_RARITY,refinable,forgeCost,forgeValue,enhanceCost,can} from '../game/craft.js';

const hex=r=>'#'+RAR[r|0][1].toString(16).padStart(6,'0');
const SLOT={w:'Weapon',h:'Helmet',a:'Armour',t:'Charm'};
const have=(p,id)=>id=='gold'?p.gold:mat(p,id);
// What is held, against what is needed. With no need it is only the amount held
const chip=(p,id,n)=>`<span class="mchip${have(p,id)<n?' short':''}" style="--c:${id=='gold'?'#ffd040':MATS[id][1]}" title="${id=='gold'?'Gold':MATS[id][0]}"><i></i>${id=='gold'?'Gold':MATS[id][0]} <b>${have(p,id)}${n?'/'+n:''}</b></span>`;
const costs=(p,c)=>Object.entries(c).map(([id,n])=>chip(p,id,n)).join('');
const HINT={enhance:'Destroy gear in your bag for dust of its rarity: weapons give 3, others 2.',
  forge:'Each rarity needs its own dust. Iron drops from foes, soul gems from elites, cores from bosses.',
  refine:'Five of one dust make one of the next: Pale → Azure → Violet → Ember.'};
export const shopHead=(ic,name,about,gold)=>`<header class="shead"><i>${icon(ic)}</i><div><h2>${name}</h2><small>${about}</small></div><span id="gold">${gold}</span><button id="shelp" class="ib" aria-label="How this stall works" title="How this stall works">${icon('help')}</button><button id="shut" class="ib" aria-label="Close">${icon('close')}</button></header>`;
// What each stall says on a first visit, and again from its ? button
const TIPS={
  'Rune Forge':['<b>Enchant</b> makes what you are wearing stronger, up to +5.','<b>Need dust?</b> Destroy spare gear in your bag. Match the colour to your item.','<b>Heads up:</b> the enchantment stays on that item, even if you swap to another.','<b>Save time:</b> in your bag, set a rarity to Dust and it turns to dust when you visit a stall.'],
  Apothecary:['<b>Potions and healing.</b> Drink a potion with the potion button or Q.'],
  Smithy:['<b>Upgrades that stay with you</b>, whatever you wear.']};
export const stallTip=name=>`<div class="stip">${TIPS[name].map(t=>`<p>${t}</p>`).join('')}<button id="tipok" class="primary">Got it</button></div>`;
export const FORGE_TABS=[['enhance','Enchant'],['forge','Forge weapon'],['refine','Refine dust']];

export function forgeHtml({p,tab,r,v,names,thumb}){
  let body='';
  if(tab=='enhance')body=Object.entries(SLOT).map(([k,n])=>{
    const it=p.eq[k],c=enhanceCost(p,k),level=it?.plus|0;
    return `<div class="frow" data-id="e${k}"><div><b${it?` style="color:${hex(it.r)}"`:''}>${it?esc(it.name):n+': nothing to enchant'}</b>${enchanted(it)}
      <small>${!it?'Wear a found or forged item first.':level>=PLUS_MAX?`${stat(k,it.val)} · fully enchanted`:`${stat(k,it.val)} → ${stat(k,it.val+PLUS_STEP[k])} · +${level} of +${PLUS_MAX}`}</small>
      <div class="costs">${c?costs(p,c):''}</div></div>${c?`<button data-enhance="${k}" class="primary" ${can(p,c)?'':'disabled'}>Enchant</button>`:''}</div>`}).join('');
  if(tab=='forge'){
    const c=forgeCost(r),val=forgeValue(p,r),diff=val-worn(p,'w');
    body=`<div class="seg">${FORGE_RARITY.map(q=>`<button data-rar="${q}" class="${q==r?'on':''}" style="color:${hex(q)}">${RAR[q][0]}</button>`).join('')}</div>
    <div class="designs">${names.map((n,i)=>`<button data-design="${i}" class="${i==v?'on':''}" style="--c:${hex(r)}"><img src="${thumb({slot:'w',c:p.c,v:i,r})}" alt=""><small>${n}</small></button>`).join('')}</div>
    <div class="frow"><div><b style="color:${hex(r)}">Forged ${names[v]}</b><small>${stat('w',val)} · <em class="${diff>0?'up':'down'}">${diff>0?'▲ better than':diff<0?'▼ weaker than':'the same as'} worn</em></small><div class="costs">${costs(p,c)}</div></div><button data-forge class="primary" ${can(p,c)?'':'disabled'}>Forge</button></div>`;
  }
  if(tab=='refine')body=[0,1,2].map(t=>{const n=refinable(p,t),off=n?'':'disabled';
    return `<div class="frow" data-id="r${t}"><div><b>${REFINE} ${MATS['d'+t][0]} → 1 ${MATS['d'+(t+1)][0]}</b><div class="costs">${chip(p,'d'+t,REFINE)}${chip(p,'d'+(t+1))}</div></div><button data-refine="${t}" class="primary" ${off}>Refine</button><button data-refineall="${t}" class="primary" ${off}>Refine all${n?` (+${n})`:''}</button></div>`}).join('');
  return `${shopHead('nova','Rune Forge','Spend dust and materials to enchant or forge gear',p.gold+' gold')}
  <div class="mats">${Object.entries(MATS).map(([id,[n,c]])=>`<span class="mchip" style="--c:${c}" title="${n}"><i></i><b>${mat(p,id)}</b></span>`).join('')}</div>
  <nav>${FORGE_TABS.map(([k,n])=>`<button data-ftab="${k}" class="${k==tab?'on':''}">${n}</button>`).join('')}</nav>
  <p class="hint">${HINT[tab]}</p><div class="fbody" data-anim="${tab}">${body}</div>${stallTip('Rune Forge')}`;
}
