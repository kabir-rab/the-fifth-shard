// Choosing a hero: stats on the left, abilities on the right, portraits along the bottom
import {CL,EXTRA} from '../game/data.js';
import {icon} from '../game/icons.js';
import {face} from './portrait.js';
const BADGE={knight:'shield',ranger:'bow',mage:'staff',rogue:'daggers'};
const STATS=[['Health',c=>c.hp],['Damage',c=>c.dmg/c.rate],['Range',c=>c.rng],['Speed',c=>c.sp]];
const max=f=>Math.max(...Object.values(CL).map(f));
export const heroStats=k=>`<b>${CL[k].n}</b><small>${CL[k].d}</small>${STATS.map(([n,f])=>`<label>${n}<i><s style="width:${Math.round(f(CL[k])/max(f)*100)}%"></s></i></label>`).join('')}`;
export const heroSkills=k=>`<h3>Abilities</h3>${CL[k].sk.map(s=>`<p>${icon(s[1])}<span>${s[0]}<small>every ${s[2]}s</small></span></p>`).join('')}<p class="later">${icon(EXTRA[k][1])}<span>${EXTRA[k][0]}<small>unlocked later</small></span></p>`;
export const heroPickHtml=({back,steps,err,sel,free,go})=>`<div class="hpick">${back}
<header><h2>Choose your hero</h2>${steps}${err?`<div class="err">${err}</div>`:''}</header>
<aside id="who"></aside><aside id="skills"></aside><div class="ring"></div>
<div class="faces">${Object.entries(CL).map(([k,c])=>`<button class="card ${sel==k?'sel':''}" data-k="${k}" ${free(k)?'':'disabled'}><span>${icon(BADGE[k])}${face(k)}</span><b>${free(k)?c.n:'Taken'}</b></button>`).join('')}</div>
<button class="primary" id="next">${go}</button></div>`;
