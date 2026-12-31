import {$,VER,save} from './data.js';
import {cfg,applyGfx} from './render.js';
import {applyVolume,sfx} from './audio.js';
import {icon} from './icons.js';
import {mountHelp,SAVING} from './help.js';
import {morph} from '../ui/morph.js';
import {exportSave,importSave} from '../ui/savefile.js';
export function closeSettings(){$('#set').classList.add('hide')}
// From the menu, Settings and How to play are separate. In game, help sits inside Settings.
export function openSettings(onClose,view={}){
  const{inGame,help,tutorial}=view;
  const e=$('#set'),box=$('#setbox'),done=()=>{closeSettings();onClose()},again=h=>openSettings(onClose,{inGame,help:h,tutorial}),
    set=(k,v)=>{cfg[k]=v;save('cfg',cfg);applyGfx();again(false)};
  const btn=(id,ic,label)=>`<button id="${id}" class="ib" aria-label="${label}">${icon(ic)}</button>`;
  const row=(ic,name,control)=>`<div class="opt">${icon(ic)}<span>${name}</span>${control}</div>`;
  const sw=(id,on,label)=>`<button id="${id}" class="sw ${on?'on':''}" aria-label="${label}" aria-pressed="${!!on}"><i></i></button>`;
  const sound=(id,ic,name,on,vol)=>row(ic,name,`<input type="range" min="0" max="100" value="${cfg[vol]??70}" data-vol="${vol}" aria-label="${name} volume">`+sw(id,cfg[on]!==false,name));
  e.classList.remove('hide');
  morph(box,`<header>${help&&inGame?btn('sbk','back','Back'):''}<h2>${help?'How to play':'Settings'}</h2>${help||!inGame?'':btn('sh','help','How to play')}${btn('sb','close','Close')}</header>`
   +(help?`<div class="help"></div>`
   :row('image','Graphics',`<div class="seg">${['auto','low','medium','high'].map(k=>`<button data-q="${k}" class="${cfg.q==k?'on':''}">${k=='medium'?'Med':k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>`)
   +row('hash','Damage numbers',sw('sn',cfg.nums,'Damage numbers'))
   +sound('sm','music','Music','music','mvol')+sound('sx','volume','Effects','sfx','svol')
   +row('nova','Vibration',sw('sv',cfg.buzz!==false,'Vibration'))
   +row('talk','Pet auto talk<small>Taps and skills still speak</small>',sw('spt',cfg.petTalk,'Pet auto talk'))+row('hash','Pet name label',sw('spn',cfg.petTag,'Pet name label'))
   +row('full','Full screen',sw('sf',document.fullscreenElement,'Full screen'))
   +(inGame?'':row('download','Save data<small id="snote">Everything in one file</small>','<div class="files"><button id="sexp">Export</button><button id="simp">Import</button></div>'))
   +`<details class="saving"><summary>Saving and updates</summary>${SAVING()}</details><small>${VER}</small>`));
  $('#sb').onclick=done;
  if(help){if(inGame)$('#sbk').onclick=()=>again(false);mountHelp(box.querySelector('.help'),tutorial);box.scrollTop=0;return}
  if(inGame)$('#sh').onclick=()=>again(true);
  else{$('#snote').textContent='Everything in one file';$('#sexp').onclick=async()=>{const note=await exportSave();if(note&&$('#snote'))$('#snote').textContent=note};$('#simp').onclick=importSave}
  box.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>set('q',b.dataset.q));
  box.querySelectorAll('[data-vol]').forEach(r=>{r.oninput=()=>{cfg[r.dataset.vol]=+r.value;save('cfg',cfg);applyVolume()};r.onchange=()=>sfx('coin')});
  $('#sn').onclick=()=>set('nums',!cfg.nums);$('#spt').onclick=()=>set('petTalk',!cfg.petTalk);$('#spn').onclick=()=>set('petTag',!cfg.petTag);$('#sv').onclick=()=>set('buzz',cfg.buzz===false);$('#sm').onclick=()=>set('music',cfg.music===false);$('#sx').onclick=()=>set('sfx',cfg.sfx===false);
  $('#sf').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.then(()=>again(false)).catch(()=>{})};
}
