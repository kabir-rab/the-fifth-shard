// Choosing a hero: stats on the left, abilities on the right, portraits along the bottom
import {CL,EXTRA} from '../game/data.js';
import {icon} from '../game/icons.js';
import {face} from './portrait.js';
const BADGE={reaver:'fury',knight:'shield',ranger:'bow',mage:'staff',rogue:'daggers'};
const STATS=[['Health',c=>c.hp],['Damage',c=>c.dmg/c.rate],['Range',c=>c.rng],['Speed',c=>c.sp]];
const max=f=>Math.max(...Object.values(CL).map(f));
// The secret hero stays a shadow until it is earned
export const SECRET='<b>???</b><small>A secret hero. Earn every Heroic star to learn more.</small>';
export const heroStats=k=>`<b>${CL[k].n}</b><small>${CL[k].d}</small>${STATS.map(([n,f])=>`<label>${n}<i><s style="width:${Math.round(f(CL[k])/max(f)*100)}%"></s></i></label>`).join('')}`;
export const heroSkills=k=>`<h3>Abilities</h3>${CL[k].sk.map(s=>`<p>${icon(s[1])}<span>${s[0]}<small>every ${s[2]}s</small></span></p>`).join('')}<p class="later">${icon(EXTRA[k][1])}<span>${EXTRA[k][0]}<small>unlocked later</small></span></p>`;
export const heroPickHtml=({back,steps,err,sel,free,open,go,alias})=>`<div class="hpick">${back}
<header><h2>Choose your hero</h2>${steps}${alias?`<label class="alias">Alias <input id="alias" maxlength="12" value="${alias.value}" placeholder="${alias.name}" autocomplete="off"></label>`:''}${err?`<div class="err">${err}</div>`:''}</header>
<aside id="who"></aside><aside id="skills"></aside><div class="ring"></div>
<div class="faces">${Object.entries(CL).map(([k,c])=>open(k)?`<button class="card ${sel==k?'sel':''}" data-k="${k}" ${free(k)?'':'disabled'}><span>${icon(BADGE[k])}${face(k)}</span><b>${free(k)?c.n:'Taken'}</b></button>`:`<button class="card secret" disabled title="Earn every Heroic star"><span><i>?</i></span><b>???</b></button>`).join('')}</div>
<button class="primary" id="next">${go}</button></div>`;
