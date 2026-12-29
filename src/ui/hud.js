// In-game display: hero portrait beside health and XP, and a sweeping ring on cooling skills
import {face} from './portrait.js';
import {esc,roleOf} from '../game/data.js';
import {emblem,colour} from './emblem.js';
const bar=(v,c,cls='')=>`<div class="bar ${cls}"><i style="width:${Math.min(1,Math.max(0,v))*100}%;background:${c}"></i></div>`;
export function meHtml(me,others,hard){
  const state=p=>p.down?(p.rv>0?'reviving '+Math.round(p.rv/3*100)+'%':'down: stand beside them'):'';
  return `<div class="who ${me.hp/me.mhp<.3&&!me.down?'low':''}"><span class="pic" style="border-color:${colour(roleOf(me))}">${face(roleOf(me),'',me.fc)}${emblem(roleOf(me))}<u>${me.lv}</u></span><div><b>${esc(me.name)}</b>${hard?' <span class="hb">HEROIC</span>':''}${me.down?` <small>(${me.rv>0?state(me):'down'})</small>`:''}
${bar(me.hp/me.mhp,'linear-gradient(90deg,#ff2f5a,#ff7a86)','hp')}${bar(me.xp/(me.lv*60),'#3ee6c4','xp')}<small><b class="pw">Power ${me.pw}</b> · ${me.gold} gold · XP ${me.xp}/${me.lv*60}</small></div></div>`
    +others.map(q=>`<div class="mate"><span class="pic" style="border-color:${colour(roleOf(q))}">${face(roleOf(q),'',q.fc)}${emblem(roleOf(q))}</span><div><small>${esc(q.name)} ${state(q)}</small>${bar(q.hp/q.mhp,'#ff9a2e')}</div></div>`).join('');
}
// left: seconds remaining. The longest value seen since it was last ready is the full ring.
export function cooldown(button,left){
  const full=left>0?Math.max(left,+button.dataset.full||0):0;
  button.dataset.full=full;
  button.classList.toggle('cooling',left>0);
  button.style.setProperty('--cd',full?(left/full*360).toFixed(0)+'deg':'0deg');
  if(left<=0&&button.dataset.was=='1'){button.classList.remove('ready');void button.offsetWidth;button.classList.add('ready')}
  button.dataset.was=left>0?'1':'';
}
