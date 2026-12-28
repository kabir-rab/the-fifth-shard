import {$,load,save} from './data.js';
import {cfg,applyGfx} from './render.js';
import {helpHtml} from './help.js';
const QUALITY={auto:'Auto',low:'Low',medium:'Medium',high:'High'};
export function closeSettings(){$('#set').classList.add('hide')}
export function openSettings(onClose,help){
  const e=$('#set'),box=$('#setbox'),done=()=>{closeSettings();onClose()};
  e.classList.remove('hide');
  box.innerHTML=help?`<div class="row"><button id="sb">Back</button></div><div class="help">${helpHtml()}</div>`
   :`<h2>Settings</h2><small>Graphics quality</small><div class="row">${Object.entries(QUALITY).map(([k,n])=>`<button data-q="${k}" class="${cfg.q==k?'primary':''}">${n}</button>`).join('')}</div>
   <button id="sn">Damage numbers: ${cfg.nums?'On':'Off'}</button><button id="sm">Music: ${cfg.music===false?'Off':'On'}</button><button id="sx">Sound effects: ${cfg.sfx===false?'Off':'On'}</button><button id="sf">${document.fullscreenElement?'Exit':'Enter'} full screen</button><button id="sh">Help</button><button id="sb">Close</button><small>v2.3.0</small>`;
  const again=h=>openSettings(onClose,h),set=(k,v)=>{cfg[k]=v;save('cfg',cfg);applyGfx();again()};
  box.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>set('q',b.dataset.q));
  if(help){$('#sb').onclick=()=>again(false);return}
  $('#sb').onclick=done;$('#sn').onclick=()=>set('nums',!cfg.nums);$('#sm').onclick=()=>set('music',cfg.music===false);$('#sx').onclick=()=>set('sfx',cfg.sfx===false);$('#sh').onclick=()=>again(true);
  $('#sf').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.then(()=>again()).catch(()=>{})};
}
