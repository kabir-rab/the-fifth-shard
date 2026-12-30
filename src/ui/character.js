// The character screen's words and buttons: the header, the Hero and Pet tabs and the pet page.
// The 3D figure and the gear slots stay in game/game.js, which calls these with what to show.
import {$,CL,esc,roleOf} from '../game/data.js';
import {morph} from './morph.js';
import * as P from '../game/progress.js';

export function drawHead(p){
  morph($('#cname'),esc(`${p.name}, level ${p.lv} ${CL[roleOf(p)].n}`+(p.ms?`, as ${CL[p.c].n}`:p.bh?'':p.u==null?'':`, ${p.u}/9 unlocks`)));
}
// pet is its row in PETS, or nothing; swap is described where game.js makes it
export function drawPet({p,pet,tab,cfg,swap,onTab,onCfg,onPick}){
  $('#char').classList.toggle('pet',tab=='pet');
  morph($('#ctabs'),[['hero','Hero'],['pet','Pet']].map(([k,n])=>`<button data-ct="${k}" class="${k==tab?'on':''}">${n}</button>`).join(''));
  $('#ctabs').querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>onTab(b.dataset.ct));
  const sw=(k,name,note)=>`<div class="opt"><span>${name}<small>${note}</small></span><button data-cfg="${k}" class="sw ${cfg[k]?'on':''}" aria-label="${name}" aria-pressed="${!!cfg[k]}"><i></i></button></div>`;
  const won=pet&&(P.list.find(a=>a.id==pet[2])?.name);
  morph($('#cpet'),(pet?`<h3 style="--c:${pet[3]}">${esc(p.pn||pet[1])}${p.pn?`<small>${pet[1]}</small>`:''}</h3><p><b>Skill</b> ${pet[5]}</p><p><b>Won with</b> ${won||pet[4]}</p>`
    :`<h3>No pet</h3><p>Win one, then pick it in your profile under Pet.</p>`)
    +sw('petTalk','Pet auto talk',cfg.petTalk?'Chats as you play':'Speaks only when tapped or using its skill')+sw('petTag','Pet name label',cfg.petTag?'Shown over named pets':'Hidden'));
  $('#cpet').querySelectorAll('[data-cfg]').forEach(b=>b.onclick=()=>onCfg(b.dataset.cfg));
}
