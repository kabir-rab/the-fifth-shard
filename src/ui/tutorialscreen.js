// The page before the tutorial: what it will teach, in four short cards
import {icon} from '../game/icons.js';
const CARDS=[
  ['atk','Fight','Move on the left, attack and use abilities on the right. Step out of red circles.'],
  ['bag','Loot and dust','Better gear equips itself. Destroy spare gear in your bag to get dust of its rarity.'],
  ['coin','Three stalls','<b>Apothecary</b> heals. <b>Smithy</b> upgrades. <b>Rune Forge</b> spends dust to enchant or forge gear.'],
  ['nova','Puzzles','Every stage hides stone puzzles off the road. Solving one pays dust, materials and gold.']];
export const tutorialHtml=({back,skip})=>`<div class="screen tpage">${back}<h2>Tutorial</h2><small>Four things, about two minutes<br>Your hero keeps their own story, gear and records. Survival and co-op use their look, and you pick the class.</small>
<div class="tcards">${CARDS.map(([ic,t,text],i)=>`<section style="animation-delay:${i*.07}s"><i>${icon(ic)}</i><b>${t}</b><p>${text}</p></section>`).join('')}</div>
<footer>${skip?`<button id="tskip">${skip}</button>`:''}<button id="tgo" class="primary">Start tutorial</button></footer></div>`;
