// The slide-in quest log
import {ST,RAR,reward,REWARD_TEXT} from './data.js';
import {CHAIN} from './campaign.js';
import {icon,WIC} from './icons.js';
export const QUEST_ITEM=[['w',1],['a',1],['t',2],['w',2],['a',3]];
export const questGold=i=>50*(i+1);
const hex=r=>'#'+RAR[r][1].toString(16).padStart(6,'0');
export function questHtml({stage,phase,step,have,cls,flags={},hard}){
  const s=ST[stage],[slot,r]=QUEST_ITEM[stage],done=phase=='boss'||phase=='done',chain=CHAIN[stage];
  const item=(ic,color,name,note,got)=>`<li style="--c:${color}">${icon(ic)}<div><b>${name}</b><small>${note}</small></div>${got?'<em>✓</em>':''}</li>`;
  const ability=(n,got)=>item('nova','#ffd21a',reward(cls,n),REWARD_TEXT[n-1],got);
  const li=(text,ok,now)=>`<li class="${ok?'ok':now?'now':''}">${text}</li>`;
  const kind={w:['Weapon',WIC[cls]],a:['Armour','shield'],t:['Charm','charm']}[slot];
  return `<header><div><small>Stage ${stage+1} of 5${hard?' · Heroic':''}</small><h2>${s.n}</h2></div><button id="qx" class="ib" aria-label="Close">${icon('close')}</button></header>
  <p><b>${s.g}:</b> ${s.hi.join(' ')}</p>
  <h3>Quest chain</h3><ul class="steps">${li('Speak to '+s.g,phase!='talk',phase=='talk')}${chain.map(([t,n,text],i)=>{const ok=done||i<step,now=phase=='quest'&&i==step;return li(text+(n>1?` <b>${ok?n:now?Math.min(have,n):0}/${n}${t=='defend'?'s':''}</b>`:''),ok,now)}).join('')}${li('Defeat '+s.boss,phase=='done',phase=='boss')}${li('Return to '+s.g,false,phase=='done')}</ul>
  <h3>Side trails</h3><ul class="steps">${li('Break open the hidden chest',flags.chest)}${li('Find the lost page',flags.lore)}</ul>
  <h3>Rewards</h3><ul class="loot">${ability(stage*2+1,done||step>0)}${item(kind[1],hex(r),`${RAR[r][0]} ${kind[0].toLowerCase()}`,'End of the quest chain',done)}${item('coin','#ffc83a',questGold(stage)+' gold','End of the quest chain',done)}${item('charm',hex(2),'Epic or <span style="color:'+hex(3)+'">Legendary</span> loot','Drops from '+s.boss,phase=='done')}${stage<4?ability(stage*2+2,phase=='done'):''}</ul>`;
}
