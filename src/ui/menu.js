// Main menu: the last hero played beside three large mode tiles
import {icon} from '../game/icons.js';
const ART={
  story:'<path d="M0 100L40 30l28 36 34-52 42 62 36-26v50z" fill="#3b2a70"/><path d="M70 100q10-24 42-30t12-34" stroke="#ffd36a" stroke-width="6" fill="none" stroke-dasharray="10 7"/><path d="M124 6l10 17-10 17-10-17z" fill="#ff9a3a"/>',
  solo:'<path d="M0 100V58l30-18 30 22 40-32 40 28 40-18v60z" fill="#4a1d28"/><g fill="#d8d0bc"><circle cx="48" cy="66" r="12"/><circle cx="96" cy="54" r="16"/><circle cx="142" cy="72" r="10"/></g><g fill="#1a0d14"><circle cx="43" cy="65" r="3"/><circle cx="53" cy="65" r="3"/><circle cx="90" cy="52" r="4"/><circle cx="102" cy="52" r="4"/><circle cx="138" cy="71" r="2.500"/><circle cx="146" cy="71" r="2.500"/></g>',
  multi:'<path d="M0 100V68q90-28 180 0v32z" fill="#174239"/>'+[[40,52,'#4aa3ff'],[74,40,'#b06cff'],[110,42,'#55d66b'],[144,54,'#ff5d8f']].map(([x,y,c])=>`<g transform="translate(${x},${y})" fill="${c}"><circle r="11"/><path d="M-16 40q0-28 16-28t16 28z"/></g>`).join('')};
const tile=(id,art,title,sub,extra,main)=>`<button id="${id}" class="tile ${main?'lead':''}"><svg viewBox="22 0 140 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ART[art]}</svg><b>${title}</b><small>${sub}</small><em>${extra}</em></button>`;
export const menuHtml=({msg,save,stages,name,heroName,best,kills,version,offline,install})=>`<div class="home">
<header><img class="brand" src="./logo.svg" alt="The Fifth Shard"><div class="say ${msg?'alert':''}">${msg||'Reclaim the five shards, or outlast the waves.'}</div></header>
<div id="corner"><button id="how" aria-label="How to play" title="How to play">${icon('help')}</button><button id="get" class="${install?'':'hide'}" aria-label="Download the app" title="Download the app">${icon('download')}</button><button id="menuSet" aria-label="Settings" title="Settings">${icon('gear')}</button></div>
<nav class="tiles">${tile('story','story','Story',stages+' stages, one shard at a time',save?'▶ Continue: stage '+(save.stage+1):'Begin your journey',true)}${tile('solo','solo','Survival','Solo waves and the daily',best?'Best: wave '+best:'Set your first record')}${tile('multi','multi','Co-op','Up to four friends','Scan to join')}</nav>
<div class="plate"><b>${name}</b><small>${heroName}${save?' · Level '+save.p.lv:''}</small></div>
<footer><small id="off">${offline}</small><small>${version} · ${kills} survival kills</small></footer></div>`;
