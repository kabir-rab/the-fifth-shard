// Survival records and the Get the app button
import {$,CL,MAPS,load,save,roleOf} from './data.js';
import {addRecord} from './roster.js';
let run=null,seen='';
export const stats=()=>load('stats',{runs:0,waves:0,kills:0,bosses:0,best:{}});
export function endRun(){run=null;seen=''}
export function track(V,id){
  if(!V||V.mode!='wave'||!V.wave)return;
  const key=V.wave+','+V.kills;if(key==seen)return;seen=key;
  const p=V.p.find(p=>p.id==id),s=stats();if(!p)return;
  let first=0;if(!run){run={w:0,k:0,b:0};s.runs++;first=1}
  const more={runs:first,waves:V.wave-run.w,foes:V.kills-run.k,bosses:V.bk-run.b};
  s.waves+=V.wave-run.w;s.kills+=V.kills-run.k;s.bosses+=V.bk-run.b;run={w:V.wave,k:V.kills,b:V.bk};
  const diff=V.diff||'normal',map=(V.map||'crypt')+(diff=='normal'?'':':'+diff);
  if(V.wave>=(s.best[map]?.wave||0))s.best[map]={wave:V.wave,kills:V.kills,hero:CL[roleOf(p)].n,level:p.lv,players:V.p.length};
  addRecord(more,V.wave,{map,entry:{wave:V.wave,kills:V.kills,hero:CL[roleOf(p)].n,level:p.lv,players:V.p.length}});
  save('stats',s);const key2=diff=='normal'?'best':'best_'+diff;save(key2,Math.max(load(key2,0),V.wave));
}
export const mapBest=(m,d)=>{const b=stats().best[m+(!d||d=='normal'?'':':'+d)];return b?`Best: wave ${b.wave}`:'No record yet'};
export function recordsHtml(){
  const s=stats();
  return `<div class="rec"><b>Survival records</b><br>${s.runs} runs · ${s.waves} waves · ${s.kills} kills · ${s.bosses} bosses`
    +Object.entries(s.best).map(([m,b])=>`<br>${MAPS[m.split(':')[0]]?.n}${m.includes(':')?' ('+m.split(':')[1]+')':''}: wave ${b.wave} (${b.hero} level ${b.level}, ${b.kills} kills, ${b.players}P)`).join('')+'</div>';
}
const ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1),
  macSafari=!ios&&/Macintosh/.test(ua)&&/Safari/.test(ua)&&!/Chrome|Chromium|Edg|Firefox/.test(ua),
  // a browser tab that has merely gone full screen is not the installed app
  installed=()=>navigator.standalone||globalThis.matchMedia?.('(display-mode: standalone)').matches||!globalThis.document?.fullscreenElement&&globalThis.matchMedia?.('(display-mode: fullscreen) and (not (hover: hover))').matches;
export const canInstall=()=>!installed()&&!!(globalThis.__install||ios||macSafari);
export async function install(dialog){
  const e=globalThis.__install;
  if(e){e.prompt();await e.userChoice;globalThis.__install=null;showGet();return}
  dialog('Get the app',ios?'1. Open this page in Safari.<br>2. Tap the Share button.<br>3. Choose <b>Add to Home Screen</b>, then <b>Add</b>.':'In Safari, open the <b>File</b> menu and choose <b>Add to Dock</b>.',[['Got it']]);
}
// the download button, and the arrow to it, come and go with whether installing is possible
function showGet(){const can=canInstall();$('#get')?.classList.toggle('hide',!can);$('#getTip')?.classList.toggle('hide',!can||!!load('getNo',0))}
globalThis.addEventListener?.('pwa-ready',showGet);
globalThis.addEventListener?.('appinstalled',()=>{globalThis.__install=null;showGet()});
