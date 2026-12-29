// Choosing a survival run: a tab each for usual play and the daily challenge
import {MAPS} from '../game/data.js';
import {DIFF} from '../game/survival.js';
import {icon} from '../game/icons.js';
import {MAPART} from '../game/mapart.js';
import {mapBest} from '../game/records.js';

const SKULL='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C6.500 2 3 5.600 3 10.500c0 2.700 1.200 4.600 3 5.800V20a1 1 0 0 0 1 1h2v-3h2v3h2v-3h2v3h2a1 1 0 0 0 1-1v-3.700c1.800-1.200 3-3.100 3-5.800C21 5.600 17.500 2 12 2z"/><circle cx="8.500" cy="11" r="2.300" fill="#120d24"/><circle cx="15.500" cy="11" r="2.300" fill="#120d24"/></svg>';
const skulls=(diff)=>`<div class="skulls">${Object.entries(DIFF).map(([k,d],i)=>`<button data-diff="${k}" class="${k==diff?'on':''}" style="--c:${d.col}" aria-pressed="${k==diff}"><span>${SKULL.repeat(i+1)}</span>${d.n}</button>`).join('')}</div>`;

export const runSelectHtml=({back,tab,map,diff,diffText,daily,twist:[twistName,twistText],best,day})=>`<div class="runs">${back}
<header><div class="tabs"><button data-run="usual" class="${tab=='usual'?'on':''}">${icon('hero')}Usual play</button><button data-run="daily" class="daytab ${tab=='daily'?'on':''}">${icon('quest')}Daily challenge</button></div></header>
${tab=='usual'?`<div class="mrow" data-anim="usual">${Object.entries(MAPS).map(([k,m])=>`<button class="card map mcard ${k==map?'sel':''}" data-map="${k}">${MAPART[k]}<b>${m.n}</b><small>${mapBest(k,diff)}</small></button>`).join('')}</div>
<footer>${skulls(diff)}<small class="dt">${diffText}</small></footer><button class="primary go" id="next">Start run</button>`
:`<div class="dcard" data-anim="daily">${MAPART[daily.map]}<div><em>${day}</em><b>${MAPS[daily.map].n}</b><span class="tw">${twistName}</span><small>${twistText}. Normal difficulty, same waves for everyone.</small><small class="bt">${best?'Your best today: wave '+best:'Not played yet today'}</small></div></div>
<button class="primary go" id="daily">Play daily</button>`}</div>`;
