// The player's own look: a 3D preview in the middle, who you are on the left, what you wear on the right
import {$,CL,esc} from '../game/data.js';
import * as A from '../game/achievements.js';
import * as P from '../game/progress.js';
import {POSES,BACKS} from '../game/avatar.js';
import {face} from './portrait.js';
import {emblem} from './emblem.js';
import {titleHtml} from './achieve.js';
import {lockAttrs,LOCK} from './lock.js';

const TABS=[['cape','Cape'],['title','Title'],['pose','Pose'],['bg','Backdrop'],['pet','Pet']];
const hex=c=>'#'+c.toString(16).padStart(6,'0');
let tab='cape';

// opts: tab to open, back (the arrow), and next for when this is shown on the way somewhere else
export function profileScreen(ui,back,go,opts={}){
  P.check();
  P.setAvatar({asked:1}); // the first share only offers this screen to someone who has never seen it
  if(opts.tab){tab=opts.tab;delete opts.tab}
  const look=P.avatar(go.hero(),go.story()),w=P.worn(),pts=P.points(),have=P.titles();
  const opt=(attr,value,on,open,label,note,extra='',how=note)=>`<button class="popt${on?' on':''}" data-${attr}="${value}" ${open?'':lockAttrs(label.replace(/<[^>]*>/g,''),how)}>${extra}<b>${label}</b><small>${note}</small>${open?'':LOCK}</button>`;
  const stars=n=>`Earn ${n.toLocaleString('en-GB')} ★ from achievements. You have ${pts.toLocaleString('en-GB')}.`;
  const lists={
    cape:()=>A.CAPES.map(([n,c,cost],i)=>opt('cape',i,w.cp==i,pts>=cost,n,pts>=cost?(w.cp==i?'On':'Wear'):cost+' ★',`<i style="background:${c==null?'#6a55b0':hex(c)}"></i>`,stars(cost))).join(''),
    title:()=>[['',['No title'],'#fff','Just your name'],...Object.entries(A.TITLES).map(([k,t])=>[k,t.names,t.color,t.how])]
      .map(([k,n,c,how])=>{const open=!k||have.includes(k);return opt('title',k,w.tt==k,open,`<span style="color:${open?c:'#8d84bd'}">${n.join(' / ')}</span>`,how)}).join('')
      +(A.TITLES[w.tt]?.names[1]?`<div class="seg">${A.TITLES[w.tt].names.map((n,i)=>`<button data-form="${i}" class="${w.f==i?'on':''}">${n}</button>`).join('')}</div>`:''),
    pet:()=>[[0,'No pet','Walk alone',true],[1,'Ember Sprite',P.petOpen()?'Fetches coins, potions and materials':'Finish Heroic mode',P.petOpen(),'Finish the story once, then beat its last stage on Heroic.']]
      .map(([k,n,note,open,how])=>opt('pet',k,w.pt==k,open,n,note,'<i style="background:'+(k?'#ff8a3d':'#3b2a70')+'"></i>',how)).join(''),
    pose:()=>POSES.map(([k,n])=>opt('pose',k,look.pose==k,true,n,look.pose==k?'On':'Try')).join(''),
    bg:()=>BACKS.map(([k,n,cost,c])=>opt('bg',k,look.bg==k,pts>=cost,n,pts>=cost?(look.bg==k?'On':'Use'):cost+' ★',`<i style="background:${c}"></i>`,stars(cost))).join('')};
  ui(`<div class="prof">${back}
<header><h2>Your profile</h2><span class="pts">★ ${pts.toLocaleString('en-GB')}</span></header>
<aside class="pme"><input id="pname" maxlength="12" value="${esc(go.name())}" aria-label="Your name">
<div class="pheroes">${Object.entries(CL).map(([k,c])=>P.heroOpen(k)?`<button data-h="${k}" class="${look.c==k?'on':''}" aria-pressed="${look.c==k}">${face(k,'',w.fc)}<small>${emblem(k)} ${c.n}</small></button>`:`<button class="secret" ${lockAttrs('Secret class',P.secretHow())}><b class="face">?</b><small>???</small>${LOCK}</button>`).join('')}</div>
<button id="pface">Edit look</button><small class="pnote">Wears your story hero's gear.</small></aside>
<div class="pstage" data-stage><p>${titleHtml(w.tt,w.f)}${esc(go.name())}</p></div>
<aside class="pwear"><nav>${TABS.map(([k,n])=>`<button data-tab="${k}" class="${k==tab?'on':''}">${n}</button>`).join('')}</nav><div class="plist" data-anim="${tab}">${lists[tab]()}</div></aside>
<footer>${opts.next?`<button id="pskip">Skip</button><button id="pdone" class="primary">Save and share</button>`:`<button id="pdone" class="primary">Done</button>`}</footer></div>`);
  go.show(P.avatar(go.hero(),go.story()));
  const again=()=>profileScreen(ui,back,go,opts),pick=(attr,fn)=>document.querySelectorAll(`.prof [data-${attr}]`).forEach(b=>b.onclick=()=>{fn(b.dataset[attr]);again()});
  pick('tab',v=>tab=v);
  pick('h',v=>P.setAvatar({c:v}));
  pick('cape',v=>P.wear({cape:+v}));
  pick('title',v=>P.wear({title:v}));
  pick('form',v=>P.wear({form:+v}));
  pick('pet',v=>P.wear({pet:+v}));
  pick('bg',v=>P.setAvatar({bg:v}));
  pick('pose',v=>{P.setAvatar({pose:v});go.play(v)});
  go.turnable($('.pstage'),()=>go.play(look.pose=='stand'?'wave':look.pose));
  $('#pname').onchange=e=>{go.setName(e.target.value);again()};
  $('#pname').onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')e.target.blur()};
  const leave=()=>(opts.next||back)();
  $('#pface').onclick=()=>go.editLook(again);
  $('#back').onclick=back.to;$('#pdone').onclick=leave;
  if(opts.next)$('#pskip').onclick=leave;
}
