// The slide-in quest log
import {ST,RAR,reward,REWARD_TEXT} from './data.js';
import {icon,WIC} from './icons.js';
export const QUEST_ITEM=[['w',1],['a',1],['t',2],['w',2],['a',3]];
export const questGold=i=>50*(i+1);
const hex=r=>'#'+RAR[r][1].toString(16).padStart(6,'0');
export function questHtml(stage,phase,have,cls){
  const s=ST[stage],[slot,r]=QUEST_ITEM[stage],done=phase=='boss'||phase=='done',need=s.q[1];
  const item=(ic,color,name,note,got)=>`<li style="--c:${color}">${icon(ic)}<div><b>${name}</b><small>${note}</small></div>${got?'<em>✓</em>':''}</li>`;
  const ability=(n,got)=>item('nova','#ffd21a',reward(cls,n),REWARD_TEXT[n-1],got);
  const step=(text,ok,now)=>`<li class="${ok?'ok':now?'now':''}">${text}</li>`;
  const kind={w:['Weapon',WIC[cls]],a:['Armour','shield'],t:['Charm','charm']}[slot];
  return `<header><div><small>Stage ${stage+1} of 5</small><h2>${s.n}</h2></div><button id="qx" class="ib" aria-label="Close">${icon('close')}</button></header>
  <p><b>${s.g}:</b> ${s.hi.join(' ')}</p>
  <h3>Objectives</h3><ul class="steps">${step('Speak to '+s.g,phase!='talk',phase=='talk')}${step(`${s.q[2]} <b>${done?need:Math.min(have,need)}/${need}</b>`,done,phase=='quest')}${step('Defeat '+s.boss,phase=='done',phase=='boss')}${step('Return to '+s.g,false,phase=='done')}</ul>
  ${done?'':`<div class="bar"><i style="width:${Math.min(1,have/need)*100}%;background:#3ee6c4"></i></div>`}
  <h3>Quest rewards</h3><ul class="loot">${item(kind[1],hex(r),`${RAR[r][0]} ${kind[0].toLowerCase()}`,'Equips if better, otherwise sells',done)}${item('coin','#ffc83a',questGold(stage)+' gold','Spend at the stalls',done)}${ability(stage*2+1,done)}</ul>
  <h3>Boss rewards</h3><ul class="loot">${item('charm',hex(2),'Epic or <span style="color:'+hex(3)+'">Legendary</span> loot','Several drops from '+s.boss,phase=='done')}${stage<4?ability(stage*2+2,phase=='done'):''}</ul>`;
}
