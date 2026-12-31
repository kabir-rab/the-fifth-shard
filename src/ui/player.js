// The player, not one character: who stands for you, your name, and the title worn by all your characters
import {$,CL,esc} from '../game/data.js';
import * as A from '../game/achievements.js';
import * as P from '../game/progress.js';
import {heroes,defaultHero,setDefault,setActive} from '../game/roster.js';
import {face} from './portrait.js';
import {emblem} from './emblem.js';
import {titleHtml} from './achieve.js';
import {lockAttrs,LOCK} from './lock.js';
import './profile.css';
import './player.css';

// opts: next for when this is shown on the way somewhere else
export function playerScreen(ui,back,go,opts={}){
  P.check();
  P.setAvatar({asked:1});
  const all=heroes(),me=defaultHero(),w=P.worn(),pts=P.points(),have=P.titles(),look=()=>P.avatar(go.hero(),go.story(),me);
  const cards=all.length?`<small class="phead">Your character</small><div class="pchars">${all.map(h=>`<button data-hero="${h.id}" class="${h.id==me.id?'on':''}" aria-pressed="${h.id==me.id}">${face(h.c,'',P.worn(h).fc)}<b>${esc(h.name)}</b><small>${emblem(h.c)} ${CL[h.c].n}</small></button>`).join('')}</div>`
    :'<small class="pnote">No characters yet. Create one in Story and you can pick who stands for you here.</small>';
  const titles=[['',['No title'],'#fff','Just your name'],...Object.entries(A.TITLES).map(([k,t])=>[k,t.names,t.color,t.how])]
    .map(([k,n,c,how])=>{const open=!k||have.includes(k),name=n.join(' / ');return`<button class="popt${w.tt==k?' on':''}" data-title="${k}" aria-pressed="${w.tt==k}" ${open?'':lockAttrs(name,how)}><b><span style="color:${open?c:'#8d84bd'}">${name}</span></b><small>${how}</small>${open?'':LOCK}</button>`}).join('')
    +(A.TITLES[w.tt]?.names[1]?`<div class="seg">${A.TITLES[w.tt].names.map((n,i)=>`<button data-form="${i}" class="${w.f==i?'on':''}">${n}</button>`).join('')}</div>`:'');
  ui(`<div class="prof player">${back}
<header><h2>Player</h2><span class="pts">★ ${pts.toLocaleString('en-GB')}</span></header>
<aside class="pme"><label>Player name<input id="pname" maxlength="12" value="${esc(go.name())}" autocomplete="off"></label><small class="pnote">Friends see this name in co-op.</small>${cards}</aside>
<div class="pstage" data-stage><p>${titleHtml(w.tt,w.f)}${esc(go.name())}</p></div>
<aside class="pwear"><small class="phead">Title, for all your characters</small><div class="plist" data-anim="title">${titles}</div></aside>
<footer>${opts.next?`<button id="pskip">Skip</button><button id="pdone" class="primary">Save and share</button>`:`<button id="pdone" class="primary">Done</button>`}</footer></div>`);
  go.show(look());
  go.back(false);
  const again=()=>playerScreen(ui,back,go,opts),pick=(attr,fn)=>document.querySelectorAll(`.player [data-${attr}]`).forEach(b=>b.onclick=()=>{fn(b.dataset[attr]);again()});
  pick('hero',id=>{setDefault(id);setActive(id)});
  pick('title',v=>P.wear({title:v}));
  pick('form',v=>P.wear({form:+v}));
  go.turnable($('.pstage'),()=>{const p=look().pose;go.play(p=='stand'?'wave':p)});
  const pn=$('#pname');
  pn.onchange=()=>{go.setName(pn.value);again()};
  pn.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')pn.blur()};
  const leave=()=>(opts.next||back)();
  $('#back').onclick=back.to;$('#pdone').onclick=leave;
  if(opts.next)$('#pskip').onclick=leave;
}
