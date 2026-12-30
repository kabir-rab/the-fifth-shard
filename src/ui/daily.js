// v4.35.0 block C. The daily screen: today's five tasks, the shard path to the next boss hero, and the eight of them.
// Only draws; the counting lives in game/tasks.js. d is what daily() there returns.
// Buttons: #back (given by the game), #twist plays today's twist run
import {CL,esc} from '../game/data.js';
import {LADDER,DAYS} from '../game/tasks.js';
import {face} from './portrait.js';

const GROUPS=[['Endless World and Story',['endless','story']],['Survival',['survival']]];
const fmt=n=>(n|0).toLocaleString('en-GB'),heroName=k=>CL[k]?.n||k,hex=k=>'#'+(CL[k]?.col??0x8a78c8).toString(16).padStart(6,'0');
const tick='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg>';
// the picture sits over a plain hooded figure, which shows if there is no picture to be had
const bust=k=>`<span class="dy-bust">${face(k)}<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5c-9 0-14 7-13 16 .3 3 1.500 6 3.500 8C8 32 4 38 3 48h42c-1-10-5-16-11.500-19 2-2 3.200-5 3.500-8 1-9-4-16-13-16z"/></svg></span>`;

function task(t){
  const goal=Math.max(1,t.goal|0),have=Math.min(goal,Math.max(0,t.have|0)),done=t.done||have>=goal;
  // a task about reaching a wave counts the best wave so far, not a tally
  const wave=/^(wave|twist)$/.test(t.id)||/\bwave\s*\d/i.test(t.text);
  const count=wave?`wave ${fmt(done?goal:have)} / ${fmt(goal)}`:`${fmt(done?goal:have)} / ${fmt(goal)}`;
  return `<li class="dy-task${done?' done':''}"><i class="dy-mark">${done?tick:''}</i><div><p><span>${esc(t.text)}</span><b>${count}</b></p><span class="bar" role="progressbar" aria-label="${esc(t.text)}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${done?goal:have}"><i style="width:${done?100:Math.round(have/goal*100)}%"></i></span></div>${done?'<em class="dy-sr">Done</em>':''}</li>`;
}

function tracker(d){
  const day=Math.min(DAYS,Math.max(0,d.day|0)),next=d.next;
  // fourteen shards, then the hero as the fifteenth
  const shards=Array.from({length:DAYS-1},(_,i)=>`<i class="dy-shard${i<day?' lit':i==day&&!d.allDone?' today':''}"></i>`).join('');
  const prize=next?`<div class="dy-prize${day>=DAYS?' lit':day==DAYS-1&&!d.allDone?' today':''}" style="--c:${hex(next)}">${bust(next)}</div>`
    :`<i class="dy-shard last${day>=DAYS?' lit':''}"></i>`;
  const head=next?`Day ${day} of ${DAYS} · <span>${esc(heroName(next))}</span>`:'All eight heroes won';
  const rule=next?`Finish all five tasks ${DAYS} days in a row to win ${esc(heroName(next))}. Miss a day and the current ${DAYS} starts again.`
    :`Every boss hero is yours to play. The daily tasks carry on: miss a day and the current ${DAYS} starts again.`;
  return `<section class="dy-box dy-track"><h3>${head}</h3><div class="dy-path" role="img" aria-label="${day} of ${DAYS} days done in a row">${shards}${prize}</div><p>${rule}</p></section>`;
}

function ladder(d){
  const won=d.won||[];
  return `<ul class="dy-heroes" aria-label="Boss heroes">${LADDER.map(k=>{
    const state=won.includes(k)?'won':k==d.next?'next':'locked';
    return `<li class="${state}" data-hero="${k}" style="--c:${hex(k)}">${bust(k)}<div><b>${esc(heroName(k))}</b><small>${{won:'Won',next:'Next',locked:'Locked'}[state]}</small></div></li>`;
  }).join('')}</ul>`;
}

export const dailyHtml=({back,d})=>{
  const tasks=d.tasks||[];
  const groups=GROUPS.map(([title,in_])=>{
    const list=tasks.filter(t=>in_.includes(t.group));
    return list.length?`<h3>${title}</h3><ul>${list.map(task).join('')}</ul>`:'';
  }).join('');
  const count=tasks.length?d.allDone?'All done: today’s shard is lit':`${d.done|0} of ${tasks.length} done today`:'';
  return `<div class="screen daily">${back}<header><h2>Daily tasks</h2><span class="dy-count${d.allDone?' all':''}">${count}</span></header>
<div class="dy-cols"><div class="dy-tasks">${groups||'<p class="dy-none">No tasks to show today.</p>'}</div>
<div class="dy-side">${tracker(d)}${ladder(d)}<button id="twist" class="primary">Play today's twist run</button></div></div></div>`;
};
