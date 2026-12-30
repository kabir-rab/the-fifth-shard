// Main menu: the last hero played beside three large mode tiles
import {icon} from '../game/icons.js';
import {emblem} from './emblem.js';
const ART={
  story:'<path d="M0 100L40 30l28 36 34-52 42 62 36-26v50z" fill="#3b2a70"/><path d="M70 100q10-24 42-30t12-34" stroke="#ffd36a" stroke-width="6" fill="none" stroke-dasharray="10 7"/><path d="M124 6l10 17-10 17-10-17z" fill="#ff9a3a"/>',
  solo:'<path d="M0 100V58l30-18 30 22 40-32 40 28 40-18v60z" fill="#4a1d28"/><g fill="#d8d0bc"><circle cx="48" cy="66" r="12"/><circle cx="96" cy="54" r="16"/><circle cx="142" cy="72" r="10"/></g><g fill="#1a0d14"><circle cx="43" cy="65" r="3"/><circle cx="53" cy="65" r="3"/><circle cx="90" cy="52" r="4"/><circle cx="102" cy="52" r="4"/><circle cx="138" cy="71" r="2.500"/><circle cx="146" cy="71" r="2.500"/></g>',
  multi:'<path d="M0 100V68q90-28 180 0v32z" fill="#174239"/>'+[[40,52,'#4aa3ff'],[74,40,'#b06cff'],[110,42,'#55d66b'],[144,54,'#ff5d8f']].map(([x,y,c])=>`<g transform="translate(${x},${y})" fill="${c}"><circle r="11"/><path d="M-16 40q0-28 16-28t16 28z"/></g>`).join('')};
const line=(d,c)=>`<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const medal=line('M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8','#ffd257'),bars=line('M4 20h16M6 20v-7M12 20V5M18 20v-10','#3ee6c4');
const PENCIL=line('M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4','#3ee6c4');
const tile=(id,art,title,sub,extra,main)=>`<button id="${id}" class="tile ${main?'lead':''}"><svg viewBox="22 0 140 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ART[art]}</svg><b>${title}</b><small>${sub}</small><em>${extra}</em></button>`;
export const menuHtml=({msg,save,stages,name,title='',news=0,kind,heroName,level,best,kills,version,offline,install,tip})=>`<div class="home">
<header><img class="brand" src="./logo.svg" alt="The Fifth Shard"><div class="say ${msg?'alert':''}">${msg||'Reclaim the five shards, or outlast the waves.'}</div></header>
<div id="corner"><button id="how" aria-label="How to play" title="How to play">${icon('help')}</button><button id="get" class="${install?'':'hide'}" aria-label="Download the app" title="Download the app">${icon('download')}</button><button id="menuSet" aria-label="Settings" title="Settings">${icon('gear')}</button></div>
<div id="getTip" class="${install&&tip?'':'hide'}" role="note"><i aria-hidden="true">${line('M12 21V4M5 11l7-7 7 7','#ffd36a')}</i><div><span><b>Get the app</b>Full screen, and plays offline</span><button id="getNo">Skip</button></div></div>
<div class="hstage" data-stage><button id="editMe" aria-label="Edit your profile" title="Edit your profile">${PENCIL}</button></div>
<nav class="tiles">${tile('story','story','Story',stages+' stages, one shard at a time',save?'▶ Continue: stage '+(save.stage+1):'Begin your journey',true)}${tile('solo','solo','Survival','Solo waves and the daily',best?'Best: wave '+best:'Set your first record')}${tile('multi','multi','Co-op','Up to four friends','Scan to join')}</nav>
<button class="plate" id="plate"><b>${title}${name}</b><small>${emblem(kind)} ${heroName}${level?' · Level '+level:''}</small></button>
<nav class="mbtns"><button id="mAch" aria-label="Achievements">${medal}<span>Achievements</span>${news?`<em>${news>9?'9+':news}</em>`:''}</button><button id="mDaily" aria-label="Daily tasks">${line('M12 3l6 9-6 9-6-9z','#ff9a3a')}<span>Daily</span></button><button id="mStats" aria-label="Stats">${bars}<span>Stats</span></button></nav>
<footer><small id="off">${offline}</small><small>${version} · ${kills} survival kills</small></footer></div>`;
