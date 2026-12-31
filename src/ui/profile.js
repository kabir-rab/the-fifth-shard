// The character screen: the story hero in play. A 3D preview in the middle, who they are on the left, what they wear and carry on the right
import {$,CL,esc} from '../game/data.js';
import {icon} from '../game/icons.js';
import * as A from '../game/achievements.js';
import * as P from '../game/progress.js';
import {activeHero,updateHero,fixedLook} from '../game/roster.js';
import {POSES,BACKS,PETS} from '../game/avatar.js';
import {emblem} from './emblem.js';
import {lockAttrs,LOCK} from './lock.js';
import {crestFor,crestSvg,CRESTS} from '../game/crests.js';

const TABS=[['cape','Cape'],['pose','Pose'],['bg','Backdrop'],['pet','Pet'],['stats','Stats'],['gear','Gear']];
const hex=c=>'#'+c.toString(16).padStart(6,'0');
let tab='cape';

// opts: tab to open, back (the arrow), and next for when this is shown on the way somewhere else.
// go.sheet(hero) gives the Stats and Gear tabs: {stats:[[label,value]], gear:[{type,name,bonus,colour,img}]}
export function profileScreen(ui,back,go,opts={}){
  const h=activeHero();if(!h)return back.to();
  P.check();
  P.setAvatar({asked:1}); // the first share only offers this screen to someone who has never seen it
  if(opts.tab){tab=opts.tab;delete opts.tab}
  if(!TABS.some(t=>t[0]==tab))tab='cape';
  const look=P.avatar(go.hero(),go.story()),w=P.worn(),pts=P.points();
  const sheet=()=>go.sheet?.(h)||{};
  const opt=(attr,value,on,open,label,note,extra='',how=note)=>`<button class="popt${on?' on':''}" data-${attr}="${value}" ${open?'':lockAttrs(label.replace(/<[^>]*>/g,''),how)}>${extra}<b>${label}</b><small>${note}</small>${open?'':LOCK}</button>`;
  const stars=n=>`Earn ${n.toLocaleString('en-GB')} ★ from achievements. You have ${pts.toLocaleString('en-GB')}.`;
  const lists={
    cape:()=>A.CAPES.map(([n,c,cost],i)=>opt('cape',i,w.cp==i,pts>=cost,n,pts>=cost?(w.cp==i?'On':'Wear'):cost+' ★',`<i style="background:${c==null?'#6a55b0':hex(c)}">${crestSvg(crestFor(look.c,i))}</i>`,stars(cost))).join('')
      +`<small class="pnote">${look.c=='reaver'?'The Reaver wears no cape.':CL[look.c].bossHero?'A boss hero keeps its own look. A cape colour shows only if it has a cape.':'Crest: '+(CRESTS[crestFor(look.c,w.cp)]?.name||'')+'. Drag the hero to turn them.'}</small>`,
    pet:()=>[[0,'No pet','','#3b2a70',''],...PETS].map(([k,n,,c,how,skill])=>{const open=!k||P.petOpen(k);
      return opt('pet',k,w.pt==k,open,n,!k?'Walk alone':open?skill:k==1?'Finish Heroic mode':k==5?'Every star, both modes':k==6?'Clear 10 Endless maps':'Hidden achievement','<i style="background:'+c+'"></i>',how)}).join('')
      +(w.pt?`<label class="petname">Name your pet<input id="petn" maxlength="12" value="${esc(w.pn)}" placeholder="${PETS.find(p=>p[0]==w.pt)[1]}" autocomplete="off"></label><small class="pnote petname">Tap your pet in a game for a fuss.</small>`:''),
    pose:()=>POSES.map(([k,n])=>opt('pose',k,look.pose==k,true,n,look.pose==k?'On':'Try')).join(''),
    bg:()=>BACKS.map(([k,n,cost,c])=>opt('bg',k,look.bg==k,pts>=cost,n,pts>=cost?(look.bg==k?'On':'Use'):cost+' ★',`<i style="background:${c}"></i>`,stars(cost))).join(''),
    stats:()=>(sheet().stats||[]).map(([label,value])=>`<div class="pstat"><small>${esc(String(label))}</small><b>${esc(String(value))}</b></div>`).join('')
      ||'<small class="pnote">No stats to show yet.</small>',
    gear:()=>{const items=sheet().gear||[];
      return (items.map(g=>{const c=esc(String(typeof g.colour=='number'?hex(g.colour):g.colour||'#fff'));
        return `<div class="pgear">${g.img?`<img src="${esc(g.img)}" alt="">`:`<i style="border-color:${c}"></i>`}<div><small>${esc(String(g.type||''))}</small><b style="color:${c}">${esc(String(g.name||''))}</b>${g.bonus?`<span>${g.bonus}</span>`:''}</div></div>`}).join('')
        ||'<small class="pnote">No gear worn yet.</small>')+'<small class="pnote">Change gear from the bag during play.</small>'}};
  const mine=`<label>Character name<input id="hname" maxlength="12" value="${esc(h.name)}" autocomplete="off"></label><small class="pnote">Shown in story and solo play.</small>
<p class="pclass">${emblem(h.c)} ${CL[h.c].n}</p>
${fixedLook(h.c)?'<small class="pnote">Boss heroes keep their own face and colours. Cape, pose and backdrop can still change.</small>':`<button id="pface">${icon('hero')}<span>Edit look</span></button>`}`;
  ui(`<div class="prof pchar">${back}
<header><h2>Character</h2><span class="pts">★ ${pts.toLocaleString('en-GB')}</span></header>
<aside class="pme">${mine}</aside>
<div class="pstage" data-stage><p>${esc(h.name)}</p></div>
<aside class="pwear"><nav>${TABS.map(([k,n])=>`<button data-tab="${k}" class="${k==tab?'on':''}">${n}</button>`).join('')}</nav><div class="plist" data-anim="${tab}">${lists[tab]()}</div></aside>
<footer>${opts.next?`<button id="pskip">Skip</button><button id="pdone" class="primary">Save and share</button>`:`<button id="pdone" class="primary">Done</button>`}</footer></div>`);
  go.show(P.avatar(go.hero(),go.story()));
  go.back(tab=='cape'); // capes are seen from behind
  const again=()=>profileScreen(ui,back,go,opts),pick=(attr,fn)=>document.querySelectorAll(`.prof [data-${attr}]`).forEach(b=>b.onclick=()=>{fn(b.dataset[attr]);again()});
  pick('tab',v=>tab=v);
  pick('cape',v=>P.wear({cape:+v}));
  pick('pet',v=>P.wear({pet:+v}));
  pick('bg',v=>P.setAvatar({bg:v}));
  pick('pose',v=>{P.setAvatar({pose:v});go.play(v)});
  go.turnable($('.pstage'),()=>go.play(look.pose=='stand'?'wave':look.pose));
  const pn=$('#petn');if(pn){pn.onchange=()=>{P.namePet(w.pt,pn.value);again()};pn.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')pn.blur()}}
  const leave=()=>(opts.next||back)();
  const hn=$('#hname');hn.onchange=()=>{const n=hn.value.trim().slice(0,12);if(n)updateHero(h.id,{name:n});again()};hn.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')hn.blur()};
  const pf=$('#pface');if(pf)pf.onclick=()=>go.editLook(again);
  $('#back').onclick=back.to;$('#pdone').onclick=leave;
  if(opts.next)$('#pskip').onclick=leave;
}
