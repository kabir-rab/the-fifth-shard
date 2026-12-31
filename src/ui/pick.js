// Survival and co-op: your own hero on the left, then the class to play along the bottom
import './pick.css';
import {CL,esc} from '../game/data.js';
import {face} from './portrait.js';
import {emblem,colour} from './emblem.js';
import {lockAttrs,LOCK} from './lock.js';
import {heroSkills,shownHeroes} from './heropick.js';
// the name under a card, where a boss's full one would not fit
const SHORT={cinder:'Cinder',sable:'Sable',drowned:'Drowned',nyx:'Nyx',vexra:'Vexra',ashen:'Ashen King'};

export const pickHtml=({back,mode,steps,err,heroes,sel,cls,open,secretHow,takenBy,fixed,how,title,name,alias,go})=>{
  const fc=heroes.find(h=>h.id==sel)?.fc;
  const hero=h=>`<button class="ph${h.id==sel?' on':''}" data-hero="${esc(h.id)}" aria-pressed="${h.id==sel}" style="--c:${colour(h.c)}">${face(h.c,'',h.fc)}<b>${esc(h.name)}</b><small>${emblem(h.c)}<span>${CL[h.c]?.n||''}</span></small></button>`;
  const card=([k,c])=>{
    if(!open(k))return `<button class="card ${c.bossHero?'bosslock':'secret'}" ${lockAttrs(c.bossHero?'Boss hero':'Secret class',secretHow(k))}><span><i>?</i></span><b>???</b>${LOCK}</button>`;
    const friend=takenBy(k),off=friend||fixed&&k!=cls;
    return `<button class="card${cls==k&&!friend?' sel':''}${friend?' taken':''}" data-k="${k}" style="--c:${colour(k)}" aria-label="${c.n}${friend?', taken by '+esc(friend):''}"${off?' disabled':''}><span>${face(k,'',fc)}${emblem(k)}${friend?`<em>${esc(friend)}</em>`:''}</span><b>${SHORT[k]||c.n}</b></button>`;
  };
  // the rows scroll when they are full: bring the chosen hero and class into sight
  globalThis.requestAnimationFrame?.(()=>document.querySelectorAll('.pk .card.sel,.pk .ph.on').forEach(e=>e.scrollIntoView?.({inline:'nearest',block:'nearest'})));
  return `<div class="hpick pk">${back}
<header><h2>${mode=='coop'?'Co-op':'Survival'}</h2><div class="pk-sub"><small>${mode=='coop'?'Friends see your player name':'Choose your hero, then a class'}</small>${steps||''}</div>${alias?`<label class="alias">Alias <input id="alias" maxlength="12" value="${alias.value}" placeholder="${alias.name}" autocomplete="off"></label>`:''}${err?`<div class="err">${err}</div>`:''}<div class="pk-name">${title||''}<b>${esc(name)}</b></div></header>
<div class="pk-left"><div class="pk-heroes">${heroes.slice(0,4).map(hero).join('')}</div><p class="pk-note">Look, cape and pet come from your hero. You start at level 1.</p></div>
<aside id="skills">${CL[cls]?heroSkills(cls,how):''}${fixed?'<p class="pk-fixed">Boss heroes keep their own class</p>':''}</aside><div class="ring"></div>
<div class="faces">${shownHeroes(open).map(card).join('')}</div>
<button class="primary" id="next">${go}</button></div>`};
