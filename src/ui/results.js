// Run results: big wave number and totals that count up
import {CL,esc} from '../game/data.js';
import {titleHtml} from './achieve.js';
const num=(n,cls='')=>`<span class="${cls}" data-n="${n|0}">${n|0}</span>`;
export const resultsHtml=({wave,record,before,daily,dailyName,diffName,diffCol,players})=>`<div class="result">
<div class="score"><small>Waves reached</small>${num(wave,'big')}${record?`<div class="badge">★ New record${daily?' for today':''}</div>`:`<small>Your best${daily?' today':''} is wave ${before}</small>`}
${daily?`<small>Daily challenge: ${dailyName}</small>`:''}${diffName?`<small style="color:${diffCol}">${diffName} difficulty</small>`:''}</div>
<table class="sum"><tr><th>Hero</th><th>Damage</th><th>Kills</th><th>Revives</th></tr>${players.map(p=>`<tr><td>${titleHtml(p.tt,p.f)}${esc(p.name)} <small>${CL[p.c].n}</small></td><td>${num(p.dmg)}</td><td>${num(p.kills)}</td><td>${num(p.rev)}</td></tr>`).join('')}</table></div>`;
export function countUp(root,ms=1100){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const all=[...root.querySelectorAll('[data-n]')];if(!all.length)return;
  all.forEach(e=>e.textContent=0);
  let start=null;
  const step=now=>{start??=now;const q=Math.min(1,(now-start)/ms),k=1-(1-q)**3;all.forEach(e=>e.textContent=Math.round(e.dataset.n*k));if(q<1&&all[0].isConnected)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
