// The bag screen: tabs, a grid of slots and what you can do with the chosen thing
import {RAR,esc} from '../game/data.js';
import {icon,WIC} from '../game/icons.js';
import {key,worn,count,dustFrom,dustTotal,mat,MATS,SELL,SLOTS} from '../game/inventory.js';
const MATIC={iron:'shield',bone:'atk',gem:'charm',core:'fury'};
export const TABS=[['w','Weapons'],['a','Armour'],['t','Charms'],['m','Misc']];
const hex=r=>'#'+RAR[r|0][1].toString(16).padStart(6,'0');
const stat=(k,v)=>k=='w'?`+${v}% damage`:k=='a'?`+${v} health`:`+${v/2}% crit`;
const cell=(id,sel,color,inner,badge)=>`<button class="cell${sel?' sel':''}" data-id="${esc(id)}" style="--c:${color}">${inner}${badge?`<em>${badge}</em>`:''}</button>`;
const empty=n=>'<i class="cell none"></i>'.repeat(Math.max(0,n));
// p is the hero with their bag; thumb draws an item; sel is the chosen cell; sure means destroy was tapped once
export function invHtml({p,tab,sel,sure,thumb}){
  const img=it=>`<img src="${thumb({slot:it.k,c:it.c||p.c,v:it.v,r:it.r})}" alt="${esc(it.name)}">`;
  let grid='',detail='';
  if(tab=='m'){
    const things=[{id:'potion',ic:'potion',c:'#3ee6c4',name:'Potion',n:p.pot,text:'Restores half your health.',act:p.pot&&p.hp<p.mhp?'<button data-do="potion" class="primary">Use</button>':''},
      ...Object.entries(MATS).filter(([id])=>mat(p,id)).map(([id,[name,c,from]])=>({id,ic:MATIC[id]||'nova',c,name,n:mat(p,id),text:from+'. Used at the Rune Forge to forge and enhance.'})),
      ...p.inv.pages.map(q=>({id:'page:'+q.id,ic:'quest',c:'#8fe9ff',name:'Lost page',n:1,title:q.title,text:q.text}))];
    const chosen=things.find(t=>t.id==sel)||things[0];
    grid=things.map(t=>cell(t.id,t==chosen,t.c,icon(t.ic),t.id.startsWith('page')?'':t.n)).join('')+empty(24-things.length);
    detail=`<b style="color:${chosen.c}">${chosen.name}</b>${chosen.title?`<small>${esc(chosen.title)}</small>`:''}<p>${chosen.text}</p><div class="do">${chosen.act||''}</div>`;
  }else{
    const eq=p.eq[tab],items=p.inv.items.filter(it=>it.k==tab).sort((a,b)=>b.val-a.val||b.r-a.r);
    const it=sel=='worn'?eq:items.find(q=>key(q)==sel)||null,isWorn=sel=='worn'||!it,show=it||eq;
    grid=(eq?cell('worn',isWorn,hex(eq.r),img(eq),'E'):cell('worn',isWorn,'#6a55b0',icon(tab=='w'?WIC[p.c]:tab=='a'?'shield':'charm'),'E'))
      +items.map(q=>cell(key(q),!isWorn&&key(q)==sel,hex(q.r),img(q)+(q.val>worn(p,tab)?'<u>▲</u>':''),q.n>1?'×'+q.n:'')).join('')+empty(SLOTS-items.length);
    if(show){
      const diff=show.val-worn(p,tab),change=(diff>0?'▲ ':'▼ ')+stat(tab,Math.abs(diff)).replace('+','')+' than worn';
      detail=`<b style="color:${hex(show.r)}">${esc(show.name)}</b><small>${RAR[show.r][0]}${isWorn?' · wearing':''}</small><p class="stat">${stat(tab,show.val)}</p>${isWorn?'<p>Pick something in your bag to compare.</p>':`<p class="${diff>0?'up':diff<0?'down':''}">${diff?change:'The same as worn'}</p>`}
      <div class="do">${isWorn?'':`<button data-do="equip" class="primary">Equip</button><button data-do="one" class="danger">${sure?'Tap again':'Destroy'}<small>+${dustFrom(show)} ${MATS['d'+show.r][0]}</small></button>${show.n>1?`<button data-do="all" class="danger">All ${show.n}<small>+${dustFrom(show)*show.n} dust</small></button>`:''}`}</div>`;
    }else detail=`<b>Nothing worn yet</b><p>Loot you find lands here.</p>`;
  }
  return `<div class="bag">
  <header><nav>${TABS.map(([k,n])=>`<button data-tab="${k}" class="${k==tab?'on':''}">${n}${k=='m'?'':`<small>${count(p,k)}/${SLOTS}</small>`}</button>`).join('')}</nav><span class="dust" title="Dust">${icon('nova')}${dustTotal(p)}</span><button id="ix" class="ib" aria-label="Close">${icon('close')}</button></header>
  <div class="mid"><div class="grid" data-anim="${tab}">${grid}</div><aside>${detail}</aside></div>
  <footer><button data-opt="equip" class="${p.opt.equip?'on':''}">Auto-equip best: ${p.opt.equip?'on':'off'}</button><button data-do="best">Equip best now</button>
  <span>Auto-sell at vendors:</span>${RAR.map(([n],r)=>`<button data-opt="${r}" class="chip${p.opt.sell[r]?' on':''}" style="--c:${hex(r)}" aria-pressed="${!!p.opt.sell[r]}" title="Sells for ${SELL(r)} gold each">${n}</button>`).join('')}</footer></div>`;
}
