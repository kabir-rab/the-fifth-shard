// Choosing a hero: stats on the left, abilities on the right, portraits along the bottom
import {CL,EXTRA} from '../game/data.js';
import {icon} from '../game/icons.js';
import {face} from './portrait.js';
import {emblem,colour} from './emblem.js';
import {lockAttrs,LOCK} from './lock.js';
const STATS=[['Health',c=>c.hp],['Damage',c=>c.dmg/c.rate],['Range',c=>c.rng],['Speed',c=>c.sp]];
const max=f=>Math.max(...Object.values(CL).map(f));
// The secret hero stays a shadow until it is earned
export const SECRET='<b>???</b><small>A secret hero, still to be earned.</small>';
export const heroStats=k=>`<b>${emblem(k,'big')}${CL[k].n}</b><small>${CL[k].d}</small>${STATS.map(([n,f])=>`<label>${n}<i><s style="width:${Math.round(f(CL[k])/max(f)*100)}%"></s></i></label>`).join('')}`;
export const heroSkills=(k,how)=>CL[k].master?`<h3>Abilities</h3><p>${icon('nova')}<span>${CL[k].sk[0][0]}<small>become any class, any time</small></span></p><p>${icon('hero')}<span>Five kits<small>every ability of the form you wear</small></span></p><p>${icon('shield')}<span>God tier<small>a quarter more health and damage</small></span></p>`:`<h3>Abilities</h3>${CL[k].sk.map(s=>`<p>${icon(s[1])}<span>${s[0]}<small>every ${s[2]}s</small></span></p>`).join('')}<p class="later" tabindex="0" ${lockAttrs(EXTRA[k][0],how)}>${icon(EXTRA[k][1])}<span>${EXTRA[k][0]}<small>unlocked later</small></span>${LOCK}</p>`;
export const heroPickHtml=({back,steps,err,sel,free,open,go,alias,fc,secretHow})=>`<div class="hpick">${back}
<button id="look">${icon('hero')}<span>Edit look</span></button><header><h2>Choose your class</h2>${steps}${alias?`<label class="alias">Alias <input id="alias" maxlength="12" value="${alias.value}" placeholder="${alias.name}" autocomplete="off"></label>`:''}${err?`<div class="err">${err}</div>`:''}</header>
<aside id="who"></aside><aside id="skills"></aside><div class="ring"></div>
<div class="faces">${Object.entries(CL).map(([k,c])=>open(k)?`<button class="card ${sel==k?'sel':''}" data-k="${k}" style="--c:${colour(k)}" ${free(k)?'':'disabled'}><span>${face(k,'',fc)}${emblem(k)}</span><b>${free(k)?c.n:'Taken'}</b></button>`:`<button class="card secret" ${lockAttrs('Secret class',secretHow(k))}><span><i>?</i></span><b>???</b>${LOCK}</button>`).join('')}</div>
<button class="primary" id="next">${go}</button></div>`;
