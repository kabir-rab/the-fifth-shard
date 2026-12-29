// The card that explains the puzzle beside you, and the banner for solving one
import {icon} from '../game/icons.js';
import * as Z from '../game/puzzles.js';
export const puzzleHtml=pz=>`<header><i>${icon('nova')}</i><b>${Z.TITLES[pz.kind]}</b><button id="pzReset">Reset</button></header>
<p>${Z.HOW[pz.kind]}</p>${pz.kind=='order'?`<ul>${pz.clues.map(c=>`<li class="${pz.at.every(q=>q>=0)&&!Z.holds(c,pz.at)?'bad':''}">${Z.clueText(c)}</li>`).join('')}</ul>`:''}<strong>${Z.status(pz)}</strong>`;
export const solvedHtml=(stage,chips)=>`<small>Stage ${stage}</small><h1>PUZZLE SOLVED!</h1>
<div class="prizes">${chips.map(([text,colour],i)=>`<span style="--c:${colour};animation-delay:${.5+i*.18}s">${text}</span>`).join('')}</div>
<div class="confetti">${Array.from({length:36},(_,i)=>`<i style="left:${(i*137)%100}%;--c:${['#ffd21a','#3ee6c4','#ff5a6a','#b45cff','#4a9dff'][i%5]};animation-delay:${(i%12)*.11}s"></i>`).join('')}</div>`;
