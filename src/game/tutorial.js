// The tutorial: one lesson at a time, each with its own goal
import {tutorialSpots} from '../story/places.js';
const spot=(a,name)=>tutorialSpots(a.G.L.pts)[name];
const beam=(a,at)=>a.thing('goal',at.x,at.z),near=(p,o,r)=>Math.hypot(p.x-o.x,p.z-o.z)<r;
const has=(a,type)=>a.G.things.find(o=>o.type==type);
export const STEPS=[
 {title:'Move',ic:'dash',text:'Drag on the left side of the screen (or use WASD) and walk to the green light.',
  enter:a=>beam(a,a.G.L.pts[1]),done:a=>near(a.p,a.G.L.pts[1],2.5)},
 {title:'Campfire',ic:'fury',text:'Walk up to the campfire. It heals you, and in the story it saves your progress. You restart there if you fall.',
  enter:a=>{const c=spot(a,'fire');a.p.hp=a.p.mhp*.6;a.thing('fire',c.x,c.z,{n:0})},done:a=>has(a,'fire').on},
 {title:'Attack',ic:'atk',teach:'#atk',text:'Hold the big Attack button (or J / Space) and defeat the ghouls ahead.',
  enter:a=>a.spawn(2,a.G.L.pts[3]),done:a=>!a.G.en.length},
 {title:'Abilities',ic:'nova',teach:'[data-s="0"]',text:'You earned an ability! Tap it (or press 1) near the ghouls. The number shows its cooldown. The story unlocks more.',
  enter:a=>{a.p.u=1;a.spawn(4,a.G.L.pts[3])},done:a=>{if(a.p.cd[0]>0)a.G.t.used=true;if(a.G.en.length)return false;if(a.G.t.used)return true;a.spawn(3,a.G.L.pts[3]);return false}},
 {title:'Potion',ic:'potion',teach:'#potB',text:'You are hurt. Tap Potion (or press Q) to restore half your health.',
  enter:a=>{a.p.hp=a.p.mhp*.4;a.p.pot=Math.max(1,a.p.pot);a.G.t.pot=a.p.pot},done:a=>a.p.pot<a.G.t.pot},
 {title:'Braziers and gates',ic:'bomb',text:'Stand beside the unlit brazier until it catches. Gates open when you finish an objective.',
  enter:a=>{const c=spot(a,'brazier');a.thing('beacon',c.x,c.z)},done:a=>{if(!has(a,'beacon').on)return false;a.open();return true}},
 {title:'Chests',ic:'bag',teach:'#atk',text:'The gate is open. Find the chest and attack it until it breaks.',
  enter:a=>{const c=spot(a,'chest');a.thing('chest',c.x,c.z)},done:a=>has(a,'chest').on},
 {title:'Your gear',ic:'hero',teach:'#bagB',text:'Better loot equips itself. Tap the hero button to see your gear and stats, then close it.',
  enter:()=>{},done:a=>a.G.t.char},
 {title:'Lost pages',ic:'quest',text:'Glowing pages hide in side clearings. Walk up to this one to read it.',
  enter:a=>{const c=spot(a,'lore');a.thing('lore',c.x,c.z)},done:a=>has(a,'lore').on},
 {title:'Stone puzzle',ic:'nova',teach:'#use',text:'Stand by a stone and tap Press (or E). It also flips the stones beside it. Light them all.',
  enter:a=>a.puzzle('lights',0,a.G.L.pts[5]),done:a=>a.G.pz.solved},
 {title:'Carry crates',ic:'bag',teach:'#use',text:'Tap Pick up, carry a crate to the gold plate and tap Drop. Your weapon is put away while you carry.',
  enter:a=>{a.puzzle('weights',0,a.G.L.pts[5]);a.G.t.n=0},done:a=>a.G.pz.on.some(Boolean)},
 {title:'Dust',ic:'bag',teach:'#invB',text:'A blunt sword is in your bag. Open the bag, tap it and choose Destroy. Gear gives dust of its rarity.',
  enter:a=>{a.spare(a.p);a.G.t.dust=a.dust()},done:a=>a.dust()>a.G.t.dust||!a.p.inv.items.length},
 {title:'Three stalls',ic:'coin',teach:'#talk',text:'Apothecary heals. Smithy upgrades. The Rune Forge spends your dust. At the Forge, tap Enchant on your weapon, then close it.',
  enter:a=>{a.p.gold+=40;a.supply(a.p)},done:(a,dt,open)=>{if(a.p.eq.w?.plus)return !open&&a.G.t.forge;a.supply(a.p);return false}},
 {title:'Danger circles',ic:'frost',text:'Traps and boss attacks show a red circle. Move out before it fills.',
  enter:a=>{a.G.t.n=0;a.G.t.wait=1.5},done:(a,dt)=>{if((a.G.t.wait-=dt)>0)return false;if(a.G.t.n>=3)return true;a.G.t.n++;a.G.t.wait=2.2;a.hazard(a.p.x,a.p.z,2.6,1.5,8);return false}},
 {title:'Quests',ic:'help',teach:'#talk',text:'Follow the road to Elder Mira, under the yellow !, and tap Talk.',
  enter:()=>{},done:()=>false}];
export function enterStep(a){STEPS[a.G.tut].enter(a)}
export const stepDone=(a,dt,shopOpen)=>STEPS[a.G.tut].done(a,dt,shopOpen);
