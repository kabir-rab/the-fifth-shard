// Survival records and the Get the app button
import {$,CL,MAPS,load,save} from './data.js';
let run=null,seen='';
export const stats=()=>load('stats',{runs:0,waves:0,kills:0,bosses:0,best:{}});
export function endRun(){run=null;seen=''}
export function track(V,id){
  if(!V||V.mode!='wave'||!V.wave)return;
  const key=V.wave+','+V.kills;if(key==seen)return;seen=key;
  const p=V.p.find(p=>p.id==id),s=stats();if(!p)return;
  if(!run){run={w:0,k:0,b:0};s.runs++}
  s.waves+=V.wave-run.w;s.kills+=V.kills-run.k;s.bosses+=V.bk-run.b;run={w:V.wave,k:V.kills,b:V.bk};
  const map=V.map||'crypt';
  if(V.wave>=(s.best[map]?.wave||0))s.best[map]={wave:V.wave,kills:V.kills,hero:CL[p.c].n,level:p.lv,players:V.p.length};
  save('stats',s);save('best',Math.max(load('best',0),V.wave));
}
export const mapBest=m=>{const b=stats().best[m];return b?`Best: wave ${b.wave}`:'No record yet'};
export function recordsHtml(){
  const s=stats();
  return `<div class="rec"><b>Survival records</b><br>${s.runs} runs · ${s.waves} waves · ${s.kills} kills · ${s.bosses} bosses`
    +Object.entries(s.best).map(([m,b])=>`<br>${MAPS[m]?.n}: wave ${b.wave} (${b.hero} level ${b.level}, ${b.kills} kills, ${b.players}P)`).join('')+'</div>';
}
