// The bag screen: tabs, a grid of slots and what you can do with the chosen thing
import {RAR,esc,gearOf,baseOf} from '../game/data.js';
import {icon,WIC} from '../game/icons.js';
import {SETS,setCount} from '../game/sets.js';
import {headCrit,key,worn,count,dustFrom,dustTotal,mat,MATS,SELL,SLOTS} from '../game/inventory.js';
const MATIC={iron:'shield',bone:'atk',gem:'charm',core:'fury'};
export const TABS=[['w','Weapons'],['h','Helmets'],['a','Armour'],['t','Charms'],['m','Misc']];
export const hex=n=>'#'+n.toString(16).padStart(6,'0');
// a set piece wears its set's colour instead of its rarity's
const tint=it=>hex(it.set?SETS[it.set].col:RAR[it.r|0][1]);
// The set and its two bonuses, lit once enough pieces are worn
export const setHtml=(cls,worn)=>{const s=SETS[baseOf(cls)];return `<div class="setinfo" style="--c:${hex(s.col)}"><b>${s.n} set · ${worn}/4 worn</b>${s.bonus.map((t,i)=>{const need=i*2+2;return `<p class="${worn>=need?'on':''}"><em>${need}</em> ${t}</p>`}).join('')}</div>`};
export const stat=(k,v)=>k=='w'?`+${v}% damage`:k=='a'?`+${v} health`:k=='h'?`+${v} health, +${headCrit(v)}% crit`:`+${v/2}% crit`;
const cell=(id,sel,color,inner,badge,plus,tick,set)=>`<button class="cell${set?' setp':''}${sel?' sel':''}${plus?' ench':''}${tick?' tick':''}" data-id="${esc(id)}" style="--c:${color}">${inner}${badge?`<em>${badge}</em>`:''}${plus?`<s>+${plus}</s>`:''}</button>`;
export const enchanted=it=>it?.plus?`<span class="enchtag">${icon('nova')}Enchanted +${it.plus}</span>`:'';
// what each rarity does when a stall is visited
export const fate=(o,r)=>o.dust?.[r]?'dust':o.sell[r]?'sell':'keep';
export const nextFate=(o,r)=>{const sell=[...o.sell],dust=[0,1,2,3].map(i=>!!o.dust?.[i]),was=fate(o,r);sell[r]=was=='keep';dust[r]=was=='sell';return{...o,sell,dust}};
const empty=n=>'<i class="cell none"></i>'.repeat(Math.max(0,n));
// p is the hero with their bag; thumb draws an item; sel is the chosen cell; sure means destroy was tapped once;
// picks is the set of ticked items while selecting, or null
export function invHtml({p,tab,sel,sure,thumb,picks}){
  const img=it=>`<img src="${thumb({slot:it.k,c:it.c||(it.k=='h'?gearOf(p):p.c),v:it.v,r:it.r,set:it.set})}" alt="${esc(it.name)}">`;
  let grid='',detail='';
  if(tab=='m'){
    const things=[{id:'potion',ic:'potion',c:'#3ee6c4',name:'Potion',n:p.pot,text:'Restores half your health.',act:p.pot&&p.hp<p.mhp?'<button data-do="potion" class="primary">Use</button>':''},
      ...Object.entries(MATS).filter(([id])=>mat(p,id)).map(([id,[name,c,from]])=>({id,ic:MATIC[id]||'nova',c,name,n:mat(p,id),text:from+'. Used at the Rune Forge to forge and enchant.'})),
      ...p.inv.pages.map(q=>({id:'page:'+q.id,ic:'quest',c:'#8fe9ff',name:'Lost page',n:1,title:q.title,text:q.text}))];
    const chosen=things.find(t=>t.id==sel)||things[0];
    const picture=t=>{const src=thumb({slot:'i',id:t.id.startsWith('page:')?'page':t.id});return src?`<img src="${src}" alt="${esc(t.name)}">`:icon(t.ic)};
    grid=things.map(t=>cell(t.id,t==chosen,t.c,picture(t),t.id.startsWith('page')?'':t.n)).join('')+empty(24-things.length);
    detail=`<b style="color:${chosen.c}">${chosen.name}</b>${chosen.title?`<small>${esc(chosen.title)}</small>`:''}<p>${chosen.text}</p><div class="do">${chosen.act||''}</div>`;
  }else{
    const eq=p.eq[tab],items=p.inv.items.filter(it=>it.k==tab).sort((a,b)=>b.val-a.val||b.r-a.r);
    const it=sel=='worn'?eq:items.find(q=>key(q)==sel)||null,isWorn=sel=='worn'||!it,show=it||eq,ticked=picks?items.filter(q=>picks.has(key(q))):[];
    grid=(eq?cell('worn',!picks&&isWorn,tint(eq),img(eq),'E',eq.plus,false,eq.set):cell('worn',!picks&&isWorn,'#6a55b0',icon(tab=='w'?WIC[p.c]:tab=='a'?'shield':tab=='h'?'hero':'charm'),'E'))
      +items.map(q=>cell(key(q),!picks&&!isWorn&&key(q)==sel,tint(q),img(q)+(q.val>worn(p,tab)?'<u>▲</u>':''),q.n>1?'×'+q.n:'',q.plus,picks?.has(key(q)),q.set)).join('')+empty(SLOTS-items.length);
    if(picks){
      const n=ticked.reduce((t,q)=>t+q.n,0),dust=ticked.reduce((t,q)=>t+dustFrom(q)*q.n,0),magic=ticked.filter(q=>q.plus).reduce((t,q)=>t+q.n,0),better=ticked.some(q=>q.val>worn(p,tab));
      detail=`<b>${n?n+' item'+(n>1?'s':'')+' ticked':'Tick items to dust'}</b><p class="stat">+${dust} dust</p><p>Tap items to tick them. What you are wearing can't be ticked.</p>${magic?`<p class="down">Includes ${magic} enchanted item${magic>1?'s':''}. What you spent enchanting is not refunded.</p>`:''}${better?'<p class="down">Includes gear stronger than what you wear.</p>':''}
      ${ticked.some(q=>q.set)?'<p class="down">Includes set pieces.</p>':''}
      <div class="do"><button data-do="dustpicks" class="danger primary" ${n?'':'disabled'}>${sure?'Tap again to dust':'Dust selected'}</button><button data-do="select">Cancel</button></div>`;
    }else if(show){
      const diff=show.val-worn(p,tab),change=(diff>0?'▲ ':'▼ ')+stat(tab,Math.abs(diff)).replace('+','')+' than worn';
      detail=`<b style="color:${tint(show)}">${esc(show.name)}</b><small>${RAR[show.r][0]}${show.set?' set piece':''}${isWorn?' · wearing':''}</small>${enchanted(show)}<p class="stat">${stat(tab,show.val)}</p>${show.set?setHtml(show.set,setCount(p)):''}${isWorn?'<p>Pick something in your bag to compare.</p>':`<p class="${diff>0?'up':diff<0?'down':''}">${diff?change:'The same as worn'}</p>`}
      ${sure&&!isWorn&&show.plus?'<p class="down">This item is enchanted. What you spent is not refunded.</p>':''}<div class="do">${isWorn?'':`<button data-do="equip" class="primary">Equip</button><button data-do="one" class="danger">${sure?'Tap again':'Destroy'}<small>+${dustFrom(show)} ${MATS['d'+show.r][0]}</small></button>${show.n>1?`<button data-do="all" class="danger">All ${show.n}<small>+${dustFrom(show)*show.n} dust</small></button>`:''}`}</div>`;
    }else detail=`<b>Nothing worn yet</b><p>Loot you find lands here.</p>`;
  }
  return `<div class="bag">
  <header><nav>${TABS.map(([k,n])=>`<button data-tab="${k}" class="${k==tab?'on':''}">${n}${k=='m'?'':`<small>${count(p,k)}/${SLOTS}</small>`}</button>`).join('')}</nav><span class="dust" title="Dust">${icon('nova')}${dustTotal(p)}</span><button id="ix" class="ib" aria-label="Close">${icon('close')}</button></header>
  <div class="mid"><div class="grid" data-anim="${tab}">${grid}</div><aside>${detail}</aside></div>
  <footer><div class="frow1"><span>Equipment:</span><button data-opt="equip" class="${p.opt.equip?'on':''}">Auto-equip best: ${p.opt.equip?'on':'off'}</button><button data-do="best">Equip best now</button>${tab=='m'?'':`<button data-do="select" class="tickbox" role="checkbox" aria-checked="${!!picks}"><i></i>Multi-select</button>`}</div>
  <div class="fates"><span>At stalls:</span>${RAR.map(([n],r)=>{const f=fate(p.opt,r);return `<button data-opt="${r}" class="chip ${f}" style="--c:${hex(RAR[r][1])}" title="Tap to change: keep, sell (${SELL(r)} gold each) or turn to dust">${n}: ${f[0].toUpperCase()+f.slice(1)}</button>`}).join('')}</div></footer></div>`;
}
