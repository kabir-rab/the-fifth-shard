// Story mode's hero slots: pick, play, restyle, set the default, or delete
import './heroes.css';
import {CL,esc} from '../game/data.js';
import {emblem,colour} from './emblem.js';

const svg=(d,cls='')=>`<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON={
  play:'M8 5l11 7-11 7z',
  edit:'M4 20l1-5L16 4l4 4L9 19zM13.5 6.500l4 4',
  star:'M12 3l2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z',
  remove:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  plus:'M12 5v14M5 12h14'};

let asking=null; // the hero about to be deleted and what has been typed so far: {id,typed}

const act=(what,label,cls='')=>`<button data-do="${what}" class="${cls}" aria-label="${label}" title="${label}">${svg(ICON[what])}</button>`;

const progress=h=>!h.level?'New':`Level ${h.level}${h.done?' · Story done':h.stage!=null?` · Stage ${h.stage+1}/${h.stages}`:''}`;

function card(h,sel,open){
  const name=esc(h.name),cls=CL[h.c]?.n||'';
  return `<article data-id="${esc(h.id)}" class="hcard${h.id==sel?' on':''}${h.isDefault?' main':''}" style="--c:${colour(h.c)}">
<button class="hsel" aria-label="${open=='edit'?'Edit':'Play'} ${name}">
<span class="hfig">${h.img?`<img src="${esc(h.img)}" alt="">`:emblem(h.c,'big')}${h.isDefault?'<em class="htag">Default</em>':''}${h.fixed?'<em class="hfix" title="This hero\'s look is fixed">Boss</em>':''}</span>
<b>${name}</b><small>${emblem(h.c)}${esc(cls)}</small><small class="hprog">${progress(h)}</small></button>
<div class="hacts">${act('edit',h.fixed?`Change cape, title, pose and backdrop of ${name}`:`Edit look of ${name}`)}${act('star',h.isDefault?`${name} is the default hero`:`Set ${name} as default`,h.isDefault?'star full':'star')}${act('remove',`Delete ${name}`,'bin')}</div></article>`;
}

const empty=n=>`<button data-slot="${n}" class="hnew" aria-label="Create hero">${svg(ICON.plus)}<b>Create hero</b><small>Empty slot</small></button>`;

const confirmBox=h=>`<div class="hask"><div class="hbox" role="dialog" aria-modal="true" aria-label="Delete hero">
<h3>Delete ${esc(h.name)}?</h3>
<p>Their level, gear and Endless run are lost for good. Your achievements stay.</p>
<label for="hname">Type <strong>${esc(h.name)}</strong> to confirm</label>
<input id="hname" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" value="${esc(asking.typed)}">
<div><button id="hkeep">Cancel</button><button id="hdel"${matches(h)?'':' disabled'}>Delete</button></div></div></div>`;

const fold=s=>String(s).trim().replace(/\s+/g,' ').toLocaleLowerCase();
const matches=h=>fold(asking.typed)==fold(h.name);

// open: what a tap on a card does, 'play' from Story or 'edit' from Your characters
export function heroesScreen(ui,{back,cards,max,sel,open='play',on}){
  if(!document.querySelector('.heroes'))asking=null; // left the screen while asking
  const draw=()=>{
    const doomed=asking&&cards.find(h=>h.id==asking.id);
    if(!doomed)asking=null;
    // from Story the screen says what to do; from Your characters it is just the list
    const full=cards.length>=max,title=open!='play'?'Heroes':cards.length?'Pick your hero':'Create your hero';
    const hint=open!='play'?'':!cards.length?'Tap an empty slot to begin · ':full?'Tap a hero to play, or delete one to make room · ':'Tap a hero to play, or create a new one · ';
    ui(`<div class="heroes">${back}<header><h2>${title}</h2><small>${hint}${cards.length} of ${max}</small></header>
<div class="hgrid">${cards.map(h=>card(h,sel,open)).join('')}${Array.from({length:Math.max(0,max-cards.length)},(_,i)=>empty(cards.length+i)).join('')}</div>
${doomed?confirmBox(doomed):''}</div>`);
    const root=document.querySelector('.heroes');
    cards.forEach((h,i)=>{
      const el=root.querySelectorAll('.hcard')[i],go=(what,fn)=>el.querySelector(`[data-do="${what}"]`).onclick=fn;
      el.querySelector('.hsel').onclick=()=>on[open](h.id);
      go('edit',()=>on.edit(h.id));
      go('star',()=>on.star(h.id));
      go('remove',()=>{asking={id:h.id,typed:''};draw();document.querySelector('#hname')?.focus()});
    });
    root.querySelectorAll('.hnew').forEach(b=>b.onclick=()=>on.create());
    if(!doomed)return;
    const input=root.querySelector('#hname'),del=root.querySelector('#hdel');
    const close=()=>{asking=null;draw()};
    const remove=()=>{if(!asking||!matches(doomed))return;close();on.remove(doomed.id)};
    input.oninput=()=>{asking.typed=input.value;del.disabled=!matches(doomed)};
    input.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')remove();else if(e.key=='Escape')close()};
    input.onkeyup=e=>e.stopPropagation();
    root.querySelector('#hkeep').onclick=close;
    del.onclick=remove;
  };
  draw();
}
