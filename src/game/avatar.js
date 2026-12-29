// The look a player chooses for themselves: hero, pose and backdrop, wearing their story hero's gear.
// Rules only, so they can be tested on their own. Title and cape are kept with the achievements.
import {gearTiers} from './data.js';

export const HEROES=['knight','ranger','mage','rogue','reaver'];
export const POSES=[['stand','Stand'],['wave','Wave'],['hi','Hi'],['joke','Joke'],['fight','Fight']];
// [map, name, ★ needed, colour on the picture card]
export const BACKS=[['crypt','Sunken Crypt',0,'#46307e'],['forest','Whisperwood',0,'#1f5a45'],['ember','Ember Wastes',300,'#7a2f1c']];

// What a saved story hero wears: weapon design and the tier of each kind of gear
export function gearFrom(p){
  if(!p?.g)return{wv:0,w:0,a:0,t:0};
  return{wv:p.wv|0,...gearTiers(p)};
}
// The same, shaped like a player, which is what the drawing code dresses a model from
export const asPlayer=l=>({lv:1,b:{},g:{w:l.w?1:0,a:l.a?1:0,t:l.t?1:0},wr:l.w-1,ar:l.a-1,tr:l.t-1});
