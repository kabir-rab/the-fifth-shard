// The character screen's words and buttons: the header, the Hero and Pet tabs and the pet page.
// The 3D figure and the gear slots stay in game/game.js, which calls these with what to show.
import {$,CL,esc,roleOf} from '../game/data.js';
import {morph} from './morph.js';
import {lockAttrs,LOCK} from './lock.js';
import {PETS} from '../game/avatar.js';
import * as P from '../game/progress.js';

export function drawHead(p){
  const sub=`Level ${p.lv} ${CL[roleOf(p)].n}`+(p.ms?` · as ${CL[p.c].n}`:p.bh||p.u==null?'':` · ${p.u} of 9 story rewards`);
  morph($('#cname'),`<span>${esc(p.name)}</span><small>${esc(sub)}</small>`);
}
// The row under the pet's details: every pet, the walking one marked, ones not won padlocked
function petRow(swap){
  if(!swap?.pets?.length)return'';
  const{why,left}=swap,note=why=='combat'?'Not during combat':why?'No changes left on this map':`${left} change${left==1?'':'s'} left on this map`;
  return `<div class="swaphead"><b>Change pet</b><span class="swapnote">${note}</span></div><div class="pets${why?' off':''}">`+swap.pets.map(q=>{
    const how=PETS.find(a=>a[0]==q.id)?.[4]||'';
    return `<button data-p="${q.id}" class="${q.on?'on':''}" style="--c:${q.color}" ${q.open?`aria-label="${esc(q.name)}" aria-pressed="${!!q.on}"${why&&!q.on?' aria-disabled="true"':''}`:lockAttrs(q.name,how)}><i class="dot">${q.open?'':LOCK}</i><span>${esc(q.name.split(/[ -]/).pop())}</span></button>`;
  }).join('')+'</div>';
}
// pet is its row in PETS, or nothing; swap is described where game.js makes it
export function drawPet({p,pet,tab,cfg,swap,onTab,onCfg,onPick}){
  $('#char').classList.toggle('pet',tab=='pet');
  morph($('#ctabs'),[['hero','Hero'],['pet','Pet']].map(([k,n])=>`<button data-ct="${k}" class="${k==tab?'on':''}" aria-pressed="${k==tab}">${n}</button>`).join(''));
  $('#ctabs').querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>onTab(b.dataset.ct));
  const sw=(k,name,note)=>`<div class="opt"><span>${name}<small>${note}</small></span><button data-cfg="${k}" class="sw ${cfg[k]?'on':''}" aria-label="${name}" aria-pressed="${!!cfg[k]}"><i></i></button></div>`;
  const won=pet&&(P.list.find(a=>a.id==pet[2])?.name);
  const none=swap?.pets?.some(q=>q.open)?'No pet walks with you. Pick one below.':swap?.pets?.length?'Win one and it can walk with you. Tap a padlock to see how.':'Win one, then pick it in your profile under Pet.';
  morph($('#cpet'),(pet?`<h3 style="--c:${pet[3]}">${esc(p.pn||pet[1])}${p.pn?`<small>${pet[1]}</small>`:''}</h3><p><b>Skill</b> ${pet[5]}</p><p><b>Won with</b> ${won||pet[4]}</p>`
    :`<h3>No pet</h3><p>${none}</p>`)
    +sw('petTalk','Pet auto talk',cfg.petTalk?'Chats as you play':'Speaks only when tapped or using its skill')+sw('petTag','Pet name label',cfg.petTag?'Shown over named pets':'Hidden')+petRow(swap));
  $('#cpet').querySelectorAll('[data-cfg]').forEach(b=>b.onclick=()=>onCfg(b.dataset.cfg));
  $('#cpet').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const q=swap.pets.find(q=>q.id==b.dataset.p);if(q?.open&&!q.on&&!swap.why)onPick(q.id)});
}
