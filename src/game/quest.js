// The slide-in quest log
import {RAR,reward,REWARD_TEXT} from './data.js';
import {LEVELS,foe} from '../story/index.js';
import {icon,WIC} from './icons.js';
const hex=r=>'#'+RAR[r][1].toString(16).padStart(6,'0');
export function questHtml({stage,phase,step,have,cls,flags={},hard}){
  const s=LEVELS[stage],[slot,r]=s.reward.item,done=phase=='boss'||phase=='done',chain=s.goals,guide=s.guide.name,unlock=s.unlock||{};
  const item=(ic,color,name,note,got)=>`<li style="--c:${color}">${icon(ic)}<div><b>${name}</b><small>${note}</small></div>${got?'<em>✓</em>':''}</li>`;
  const ability=(n,got)=>item('nova','#ffd21a',reward(cls,n),REWARD_TEXT[n-1],got);
  const li=(text,ok,now)=>`<li class="${ok?'ok':now?'now':''}">${text}</li>`;
  const kind={w:['Weapon',WIC[cls]],a:['Armour','shield'],t:['Charm','charm'],h:['Helmet','hero']}[slot];
  return `<header><div><small>Stage ${stage+1} of ${LEVELS.length}${hard?' · Heroic':''}</small><h2>${s.name}</h2></div><button id="qx" class="ib" aria-label="Close">${icon('close')}</button></header>
  <p><b>${guide}:</b> ${s.hi.join(' ')}</p>
  <h3>Quest chain</h3><ul class="steps">${li('Speak to '+guide,phase!='talk',phase=='talk')}${chain.map(([t,n,text],i)=>{const ok=done||i<step,now=phase=='quest'&&i==step;return li(text+(n>1?` <b>${ok?n:now?Math.min(have,n):0}/${n}${t=='defend'?'s':''}</b>`:''),ok,now)}).join('')}${li('Defeat '+foe(s),phase=='done',phase=='boss')}${li('Return to '+guide,false,phase=='done')}</ul>
  <h3>Side trails</h3><ul class="steps">${li('Break open the hidden chest',flags.chest)}${li('Find the lost page',flags.lore)}</ul>
  <h3>Rewards</h3><ul class="loot">${unlock.goal?ability(unlock.goal,done||step>0):''}${item(kind[1],hex(r),`${RAR[r][0]} ${kind[0].toLowerCase()}`,'End of the quest chain',done)}${item('coin','#ffc83a',s.reward.gold+' gold','End of the quest chain',done)}${item('charm',hex(2),'Epic or <span style="color:'+hex(3)+'">Legendary</span> loot','Drops from '+foe(s),phase=='done')}${unlock.boss?ability(unlock.boss,phase=='done'):''}</ul>`;
}
