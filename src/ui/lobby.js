// Co-op lobby: four places for heroes, a join code that opens large, and an emote fan
import {CL,esc} from '../game/data.js';
import {icon} from '../game/icons.js';
import {EMOTES} from '../game/emotes.js';
import {titleHtml} from './achieve.js';
import {emblem,colour} from './emblem.js';

const svg=d=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const EMOTE_ICON={
  wave:svg('<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8c0 4-2.500 7-6.500 7S6 19 4 14.500c-.600-1.500 1.400-2.600 2.400-1z"/><path d="M19.500 3q2 1.500 2 4"/>'),
  hi:svg('<path d="M4 4h16v12H11l-5 4v-4H4z"/><path d="M9 8v4M9 10h3M12 8v4M15.500 10v2M15.500 8v.100"/>'),
  joke:svg('<circle cx="12" cy="12" r="9"/><path d="M7 13q5 9 10 0zM8 9l2-1M16 9l-2-1"/>'),
  fight:svg('<path d="M4 4l11 11M20 4L9 15M13 17l4-4M7 13l4 4M5 19l3-3M19 19l-3-3"/>')};
const QR_ICON=svg('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v.100M17 20h3v-3"/>');

// Where each of the four heroes stands in the 3D scene
export const slotX=(i,aspect=innerWidth/innerHeight)=>(i-1.5)*Math.min(3.4,aspect*1.65);
// Same view as the lobby camera: at (0,3.6,9.5), looking at (0,1.6,0), 48 degrees tall
export function toScreen(x,y,z=0){
  const n=Math.hypot(2,9.5),f=[-2/n,-9.5/n],u=[9.5/n,-2/n],dy=y-3.6,dz=z-9.5,depth=dy*f[0]+dz*f[1],t=Math.tan(24*Math.PI/180);
  return[innerWidth/2*(1+x/depth/(t*innerWidth/innerHeight)),innerHeight/2*(1-(dy*u[0]+dz*u[1])/depth/t)];
}
export function placeSlots(){
  document.querySelectorAll('[data-slot]').forEach(el=>{
    const[x,y]=toScreen(slotX(+el.dataset.slot),el.classList.contains('named')?-.15:1.1);
    el.style.left=x+'px';el.style.top=Math.min(y,innerHeight-108)+'px';
  });
}
addEventListener('resize',placeSlots);

export function lobbyHtml({back,code,canShare,isHost,myId,lobby,mapName,diffName,maps,diffs,sheet,fan}){
  const list=Object.entries(lobby),chosen=list.filter(x=>x[1].c),ready=chosen.filter(([id,p])=>id=='h'||p.ready).length;
  const slots=[0,1,2,3].map(i=>{
    const[id,p]=list[i]||[];
    if(!p)return `<button class="lslot empty" data-slot="${i}" ${isHost?'data-qr':'disabled'}>${QR_ICON}<span>Scan to join</span></button>`;
    if(!p.c)return `<div class="lslot empty" data-slot="${i}"><span>Choosing a hero…</span></div>`;
    const ok=id=='h'||p.ready;
    return `<div class="lslot named ${id==myId?'mine':''}" data-slot="${i}" style="--c:${colour(p.c)}"><b>${emblem(p.c)} ${titleHtml(p.tt,p.f)}${esc(p.name)}</b><small style="color:${colour(p.c)}">${CL[p.c].n}${id=='h'?' · Host':''}</small><em class="${ok?'ok':''}">${ok?'✓ Ready':'Not ready'}</em></div>`;
  }).join('');
  const action=isHost?`<button class="primary" id="go">Start<small>${ready<chosen.length?ready+' of '+chosen.length+' ready':'Everyone ready'}</small></button>`
    :`<button class="${lobby[myId]?.ready?'isready':'primary'}" id="ready">${lobby[myId]?.ready?'✓ Ready':'Ready up'}<small>${lobby[myId]?.ready?'Waiting for the host':'Tell the host'}</small></button>`;
  return `${back}<header class="lhead"><h2>Co-op lobby</h2><small>Code <b>${code}</b> · ${mapName} · ${diffName} · ${list.length} of 4</small></header>
${isHost?`<button class="qrthumb" data-qr aria-label="Show the join code">${QR_ICON}<span>Join code</span></button>`:''}
<div class="lslots">${slots}</div>
<div class="efan ${fan?'open':''}">${EMOTES.map(([key,,n],i)=>`<button data-emote="${i}" style="--i:${i}">${EMOTE_ICON[key]}<span>${n}</span></button>`).join('')}<button id="emoteBtn" aria-label="Emotes" aria-expanded="${!!fan}">${EMOTE_ICON.joke}<span>Emote</span></button></div>
${isHost?`<button id="setup">${icon('quest')}Change map and difficulty ›</button>`:''}${action}
${isHost?`<div class="sheet ${sheet=='map'?'':'hide'}" id="mapSheet"><div class="box"><button class="ib xclose" data-close aria-label="Close">${icon('close')}</button><h3>Map and difficulty</h3><div class="maps">${maps}</div>${diffs}</div></div>
<div class="sheet ${sheet=='qr'?'':'hide'}" id="qrSheet"><div class="box"><button class="ib xclose" data-close aria-label="Close">${icon('close')}</button><h3>Scan, or type the code</h3><div id="qr" data-keep></div><div class="bigcode">${code}</div><div class="row">${canShare?'<button id="share">Share</button>':''}<button id="copy">Copy link</button></div></div></div>`:''}`;
}
