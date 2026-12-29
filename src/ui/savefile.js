// The Export and Import buttons: in Settings, and Import on the welcome screen
import {pack,unpack,restore} from '../game/backup.js';
import {VER,esc} from '../game/data.js';

const ios=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
export async function exportSave(){
  const file=new File([pack(VER)],`fifth-shard-save-${new Date().toISOString().slice(0,10)}.json`,{type:'application/json'});
  // iPhone and iPad have no dependable downloads in an installed app, so offer the share sheet ("Save to Files")
  if(ios()&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return 'Save file shared.'}catch(e){if(e.name=='AbortError')return ''}}
  const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
  return 'Saved to your downloads: '+file.name;
}

function box(html){
  document.querySelector('#imp')?.remove();
  const d=document.createElement('div');d.id='imp';d.className='screen';d.innerHTML=`<div class="box">${html}</div>`;document.body.append(d);return d;
}
const read=(d,k)=>{try{return JSON.parse(d[k])}catch(e){return null}};
function confirmLoad(f){
  const name=read(f.data,'name'),when=new Date(f.saved),date=isNaN(when)?'':when.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
  const d=box(`<h2>Replace this device's save?</h2>
    <p><b>${esc(name||'Unnamed player')}</b><br>${[date&&'Saved '+date,esc(f.version||'')].filter(Boolean).join(' · ')}</p>
    <p>Your progress, gear, achievements, profile and settings here will be overwritten. This cannot be undone.</p>
    <div class="row"><button id="impNo">Cancel</button><button id="impYes" class="primary">Replace</button></div>`);
  d.querySelector('#impNo').onclick=()=>d.remove();
  d.querySelector('#impYes').onclick=()=>{try{restore(f)}catch(e){return failed(e.message)}location.reload()}; // reload so nothing old stays in memory
}
function failed(text){
  const d=box(`<h2>Could not import</h2><p>${esc(text)}</p><div class="row"><button id="impNo">OK</button></div>`);
  d.querySelector('#impNo').onclick=()=>d.remove();
}
export function importSave(){
  const input=document.createElement('input');input.type='file';input.id='impFile';input.hidden=true; // no accept filter: some phones grey out .json
  document.querySelector('#impFile')?.remove();document.body.append(input);
  input.onchange=async()=>{
    const file=input.files[0];input.remove();if(!file)return;
    try{if(file.size>2e6)throw new Error('That file is too large to be a save file.');confirmLoad(unpack(await file.text()))}catch(e){failed(e.message)}
  };
  input.click();
}
