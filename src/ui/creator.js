// Create your hero: the face that every class wears. Options on the left, the person in the middle, choices on the right.
import {PARTS,STYLES,HAIR,SKIN,BEARDS,EYES,RINGS,DEFAULT,random} from '../game/looks.js';
import * as P from '../game/progress.js';
import {face} from './portrait.js';
import {icon} from '../game/icons.js';

// [tab, which number of the look it changes, its choices, shown as pictures or colour dots]
const TABS=[['Hair',0,STYLES.map(s=>s[0]),'pic'],['Hair colour',1,HAIR,'dot'],['Skin',2,SKIN,'dot'],['Face',3,BEARDS.map(b=>b[0]),'pic'],['Eyes',4,EYES,'dot'],['Earring',5,RINGS,'pic']];
let tab=0,draft=null;

// opts: done() after saving, back() to leave without saving (absent the first time)
export function creatorScreen(ui,go,opts){
  draft=draft||P.face()||[...DEFAULT];
  const[title,at,choices,kind]=TABS[tab];
  const options=choices.map((c,i)=>{const on=draft[at]==i?' on':'';
    if(kind=='dot')return `<button class="cdot${on}" data-v="${i}" style="--c:${c}" aria-label="${title} ${i+1}" aria-pressed="${!!on}"></button>`;
    const look=[...draft];look[at]=i;
    return `<button class="cpic${on}" data-v="${i}" aria-pressed="${!!on}"><span>${face('ranger','',look,true)}</span><b>${c}</b></button>`}).join('');
  ui(`<div class="creator">${opts.back?`<button id="back" class="backb" aria-label="Back" title="Back">${icon('back')}</button>`:''}
<header><h2>Create your hero</h2></header>
<nav>${TABS.map(([n],i)=>`<button data-t="${i}" class="${i==tab?'on':''}">${n}</button>`).join('')}</nav>
<div class="cstage" data-stage></div>
<aside><h3>${title}</h3><div class="copts">${options}</div></aside>
<footer><button id="crandom">Surprise me</button><button id="csave" class="primary">Save hero</button></footer></div>`);
  go.show({c:'ranger',fc:[...draft],plain:true,pose:'stand',bg:P.avatar(go.hero(),go.story()).bg});
  const again=()=>creatorScreen(ui,go,opts),all=(sel,fn)=>document.querySelectorAll('.creator '+sel).forEach(b=>b.onclick=()=>fn(b));
  all('[data-t]',b=>{tab=+b.dataset.t;again()});
  all('[data-v]',b=>{draft[at]=+b.dataset.v;again()});
  all('#crandom',()=>{draft=random();again()});
  const leave=next=>{draft=null;tab=0;next()};
  all('#csave',()=>{P.setFace(draft);leave(opts.done)});
  all('#back',()=>leave(opts.back));
  go.turnable(document.querySelector('.creator .cstage'),()=>go.play('wave'));
}
export const forgetDraft=()=>{draft=null;tab=0};
