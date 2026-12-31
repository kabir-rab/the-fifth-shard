// The player's own look: a 3D preview in the middle, who you are on the left, what you wear on the right
import {$,CL,esc} from '../game/data.js';
import * as A from '../game/achievements.js';
import * as P from '../game/progress.js';
import {activeHero,updateHero,fixedLook} from '../game/roster.js';
import {POSES,BACKS,PETS} from '../game/avatar.js';
import {face} from './portrait.js';
import {emblem} from './emblem.js';
import {shownHeroes} from './heropick.js';
import {titleHtml} from './achieve.js';
import {lockAttrs,LOCK} from './lock.js';
import {crestFor,crestSvg,CRESTS} from '../game/crests.js';

const TABS=[['cape','Cape'],['title','Title'],['pose','Pose'],['bg','Backdrop'],['pet','Pet']];
const hex=c=>'#'+c.toString(16).padStart(6,'0');
let tab='cape';

// opts: tab to open, back (the arrow), and next for when this is shown on the way somewhere else
export function profileScreen(ui,back,go,opts={}){
  P.check();
  P.setAvatar({asked:1}); // the first share only offers this screen to someone who has never seen it
  if(opts.tab){tab=opts.tab;delete opts.tab}
  const h=activeHero(),look=P.avatar(go.hero(),go.story()),w=P.worn(),pts=P.points(),have=P.titles();
  const opt=(attr,value,on,open,label,note,extra='',how=note)=>`<button class="popt${on?' on':''}" data-${attr}="${value}" ${open?'':lockAttrs(label.replace(/<[^>]*>/g,''),how)}>${extra}<b>${label}</b><small>${note}</small>${open?'':LOCK}</button>`;
  const stars=n=>`Earn ${n.toLocaleString('en-GB')} ★ from achievements. You have ${pts.toLocaleString('en-GB')}.`;
  const lists={
    cape:()=>A.CAPES.map(([n,c,cost],i)=>opt('cape',i,w.cp==i,pts>=cost,n,pts>=cost?(w.cp==i?'On':'Wear'):cost+' ★',`<i style="background:${c==null?'#6a55b0':hex(c)}">${crestSvg(crestFor(look.c,i))}</i>`,stars(cost))).join('')
      +`<small class="pnote">${look.c=='reaver'?'The Reaver wears no cape.':CL[look.c].bossHero?'A boss hero keeps its own look. A cape colour shows only if it has a cape.':'Crest: '+(CRESTS[crestFor(look.c,w.cp)]?.name||'')+'. Drag the hero to turn them.'}</small>`,
    title:()=>[['',['No title'],'#fff','Just your name'],...Object.entries(A.TITLES).map(([k,t])=>[k,t.names,t.color,t.how])]
      .map(([k,n,c,how])=>{const open=!k||have.includes(k);return opt('title',k,w.tt==k,open,`<span style="color:${open?c:'#8d84bd'}">${n.join(' / ')}</span>`,how)}).join('')
      +(A.TITLES[w.tt]?.names[1]?`<div class="seg">${A.TITLES[w.tt].names.map((n,i)=>`<button data-form="${i}" class="${w.f==i?'on':''}">${n}</button>`).join('')}</div>`:''),
    pet:()=>[[0,'No pet','','#3b2a70',''],...PETS].map(([k,n,,c,how,skill])=>{const open=!k||P.petOpen(k);
      return opt('pet',k,w.pt==k,open,n,!k?'Walk alone':open?skill:k==1?'Finish Heroic mode':k==5?'Every star, both modes':k==6?'Clear 10 Endless maps':'Hidden achievement','<i style="background:'+c+'"></i>',how)}).join('')
      +(w.pt?`<label class="petname">Name your pet<input id="petn" maxlength="12" value="${esc(w.pn)}" placeholder="${PETS.find(p=>p[0]==w.pt)[1]}" autocomplete="off"></label><small class="pnote petname">Tap your pet in a game for a fuss.</small>`:''),
    pose:()=>POSES.map(([k,n])=>opt('pose',k,look.pose==k,true,n,look.pose==k?'On':'Try')).join(''),
    bg:()=>BACKS.map(([k,n,cost,c])=>opt('bg',k,look.bg==k,pts>=cost,n,pts>=cost?(look.bg==k?'On':'Use'):cost+' ★',`<i style="background:${c}"></i>`,stars(cost))).join('')};
  // With story heroes this edits the one in play, whose class is fixed. Without any, the class is picked here
  const nameBox=`<input id="pname" maxlength="12" value="${esc(go.name())}" aria-label="Your name">`;
  const mine=h?`<label>Player name${nameBox}</label><label>Hero name<input id="hname" maxlength="12" value="${esc(h.name)}" autocomplete="off"></label>
<p class="pclass">${emblem(h.c)} ${CL[h.c].n}</p>
${fixedLook(h.c)?'<small class="pnote">This hero keeps their own face and colours. Cape, title, pose and backdrop can still change.</small>':'<button id="pface">Edit look</button>'}<small class="pnote">Wears this hero's gear.</small>`
  :`${nameBox}
<div class="pheroes">${shownHeroes(P.heroOpen).map(([k,c])=>P.heroOpen(k)?`<button data-h="${k}" class="${look.c==k?'on':''}" aria-pressed="${look.c==k}">${face(k,'',w.fc)}<small>${emblem(k)} ${c.n}</small></button>`:`<button class="${c.bossHero?'bosslock':'secret'}" ${lockAttrs(c.bossHero?'Boss hero':'Secret class',P.secretHow(k))}><b class="face">?</b><small>???</small>${LOCK}</button>`).join('')}</div>
<button id="pface">Edit look</button><small class="pnote">Wears your story hero's gear.</small>`;
  ui(`<div class="prof">${back}
<header><h2>Your profile</h2><span class="pts">★ ${pts.toLocaleString('en-GB')}</span></header>
<aside class="pme">${mine}</aside>
<div class="pstage" data-stage><p>${titleHtml(w.tt,w.f)}${esc(go.name())}</p></div>
<aside class="pwear"><nav>${TABS.map(([k,n])=>`<button data-tab="${k}" class="${k==tab?'on':''}">${n}</button>`).join('')}</nav><div class="plist" data-anim="${tab}">${lists[tab]()}</div></aside>
<footer>${opts.next?`<button id="pskip">Skip</button><button id="pdone" class="primary">Save and share</button>`:`<button id="pdone" class="primary">Done</button>`}</footer></div>`);
  go.show(P.avatar(go.hero(),go.story()));
  go.back(tab=='cape'); // capes are seen from behind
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
  const pn=$('#petn');if(pn){pn.onchange=()=>{P.namePet(w.pt,pn.value);again()};pn.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')pn.blur()}}
  $('#pname').onchange=e=>{go.setName(e.target.value);again()};
  $('#pname').onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')e.target.blur()};
  const leave=()=>(opts.next||back)();
  const hn=$('#hname');if(hn){hn.onchange=()=>{const n=hn.value.trim().slice(0,12);if(n)updateHero(h.id,{name:n});again()};hn.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')hn.blur()}}
  const pf=$('#pface');if(pf)pf.onclick=()=>go.editLook(again);
  $('#back').onclick=back.to;$('#pdone').onclick=leave;
  if(opts.next)$('#pskip').onclick=leave;
}
