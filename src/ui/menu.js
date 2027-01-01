// Main menu: the last hero played beside three large mode tiles
import {icon} from '../game/icons.js';
import {emblem} from './emblem.js';
const line=(d,c)=>`<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
// the same cut crystal as the fifteen on the daily screen, lit
const SHARD='<svg viewBox="0 0 20 28" stroke="#261004" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path fill="#fff1bd" d="M10 1l9 7.500L14.500 27h-9L1 8.500z"/><path fill="#ff7a1a" stroke="none" d="M15 6l3 3-4.300 16.800H7.500z"/></svg>';
const medal=line('M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8','#ffd257'),bars=line('M4 20h16M6 20v-7M12 20V5M18 20v-10','#3ee6c4');
const PENCIL=line('M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4','#3ee6c4'),PEOPLE=line('M5.500 8a3.500 3.500 0 107 0a3.500 3.500 0 10-7 0M2.500 20c0-4 2.800-6 6.500-6s6.500 2 6.500 6M15.500 4.800a3.300 3.300 0 010 6.400M17.500 14.500c2.500.7 4 2.600 4 5.500','#3ee6c4');
const SHARE=line('M15 5a3 3 0 106 0a3 3 0 10-6 0M3 12a3 3 0 106 0a3 3 0 10-6 0M15 19a3 3 0 106 0a3 3 0 10-6 0M8.600 10.600l6.800-4M8.600 13.400l6.800 4','currentColor');
const tile=(id,art,title,sub,extra,main)=>`<button id="${id}" class="tile ${main?'lead':''}"><img src="./cards/${art}.jpg" alt="" draggable="false"><b>${title}</b><small>${sub}</small><em>${extra}</em></button>`;
export const menuHtml=({msg,save,stages,name,title='',news=0,kind,heroName,level,best,version,offline,install,tip,left=0,who})=>{
// each name shows once: a character called the same as the player is not named again
const same=who&&who.trim().toLowerCase()==name.trim().toLowerCase(),line2=same&&heroName.startsWith(who+' · ')?heroName.slice(who.length+3):heroName;
return `<div class="home">
<header><img class="brand" src="./logo.svg" alt="The Fifth Shard"><div class="say ${msg?'alert':''}">${msg||'Reclaim the five shards, or outlast the waves.'}</div></header>
<div id="corner"><button id="mDaily" class="${left?'due':''}" aria-label="Daily tasks, ${left?left+' left today':'all done today'}" title="Daily tasks">${SHARD}<b>Daily</b>${left?`<em>${left}</em>`:''}</button><button id="shareGame" aria-label="Share the game" title="Share the game">${SHARE}</button><button id="how" aria-label="How to play" title="How to play">${icon('help')}</button><button id="get" class="${install?'':'hide'}" aria-label="Download the app" title="Download the app">${icon('download')}</button><button id="menuSet" aria-label="Settings" title="Settings">${icon('gear')}</button></div>
<div id="getTip" class="${install&&tip?'':'hide'}" role="note"><i aria-hidden="true">${line('M12 21V4M5 11l7-7 7 7','#ffd36a')}</i><div><span><b>Get the app</b>Full screen, and plays offline</span><button id="getNo">Skip</button></div></div>
<div class="hstage" data-stage><button id="editMe" aria-label="Your characters" title="Your characters">${PEOPLE}</button></div>
<nav class="tiles">${tile('story','story','Story',stages+' stages, one shard at a time',save?'▶ '+(who&&!same?who:'Continue')+': stage '+(save.stage+1):'Begin your journey',true)}${tile('solo','solo','Survival','Solo waves and the daily',best?'Best: wave '+best:'Set your first record')}${tile('multi','multi','Co-op','Up to four friends','Scan to join')}</nav>
<button class="plate" id="plate" aria-label="Your player screen" title="Your player screen"><i>${PENCIL}</i><b>${title}${name}</b><small>${emblem(kind)} ${line2}${level?' · Level '+level:''}</small></button>
<nav class="mbtns"><button id="mAch" aria-label="Achievements">${medal}<span>Achievements</span>${news?`<em>${news>9?'9+':news}</em>`:''}</button><button id="mStats" aria-label="Stats">${bars}<span>Stats</span></button></nav>
<footer><small id="off">${offline}</small><small>${version}</small></footer></div>`};
