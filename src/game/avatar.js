// The look a player chooses for themselves: hero, pose and backdrop, wearing their story hero's gear.
// Rules only, so they can be tested on their own. Title and cape are kept with the achievements.
import {gearTiers,gearOf,baseOf,BOSS_HEROES} from './data.js';

export const HEROES=['knight','ranger','mage','rogue','reaver','showoff',...BOSS_HEROES];
export const POSES=[['stand','Stand'],['wave','Wave'],['hi','Hi'],['joke','Joke'],['fight','Fight']];
// Companions. Each has one small skill of its own, none of which touches a fight.
// [number, name, achievement that wins it, colour, how to get it (a hint only for hidden ones), skill, trail colour]
export const PETS=[
  [1,'Ember Sprite','pet','#ff8a3d','Finish the story once, then beat its last stage on Heroic.','Fetches coins, potions and materials',0xff8a3d],
  [2,'Hoard Drake','hoard','#ffc83a','A hidden achievement. Hint: dragons like a rich owner.','Sniffs out hidden chests',0xffd451],
  [3,'Grumpy Crow','snap','#6a5cc0','A hidden achievement. Hint: some people only take so much pestering.','Finds lost pages, and complains',0x8a7ad8],
  [4,'Bear Cub','reaver','#a8673a','A hidden achievement. Hint: every Heroic star.','Stand still and it shows the way',0x9fd06a],
  [5,'Know-It-Owl','perfect','#e8b45a','Earn all four stars on every stage, in Normal and Heroic.','Solves puzzles as you walk up to them',0x8fd8ff],
  [6,'Grabby the Mimic','mimic','#b06a35','Clear 10 maps of the Endless World.','None at all. Complains about your loot',0xffc83a]];
export const petName=n=>String(n??'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,12);
// The one that walks with you: the player's choice, or else the first they have won. 0 is none
export function petFor(choice,isOpen){if(choice===0)return 0;return(PETS.find(p=>p[0]===choice&&isOpen(p[0]))||PETS.find(p=>isOpen(p[0])))?.[0]||0}
// [map, name, ★ needed, colour on the picture card]
export const BACKS=[['crypt','Sunken Crypt',0,'#46307e'],['forest','Whisperwood',0,'#1f5a45'],['ember','Ember Wastes',300,'#7a2f1c']];

// What a saved story hero wears: weapon design and the tier of each kind of gear
export function gearFrom(p){
  if(!p?.g)return{wv:0,w:0,a:0,t:0,h:0};
  return{wv:p.wv|0,...gearTiers(p),...(p.st?{st:p.st,sc:gearOf(p)}:{})};
}
// The same, shaped like a player, which is what the drawing code dresses a model from
// Set pieces only show on the class that owns them; a boss hero wears its base class's
export const asPlayer=l=>({lv:1,b:{},c:baseOf(l.c),sc:baseOf(l.c),st:l.st&&l.sc==baseOf(l.c)?l.st:'',g:{w:l.w?1:0,a:l.a?1:0,t:l.t?1:0,h:l.h?1:0},wr:l.w-1,ar:l.a-1,tr:l.t-1,hr:l.h-1});
