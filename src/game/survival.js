// Survival extras: perks, map mobs, special waves and the daily challenge
import {load,save,MAPS} from './data.js';
export const PERKS=[
  {id:'chain',n:'Chain lightning',d:'20% chance for hits to arc to 2 foes',ic:'nova'},
  {id:'reach',n:'Wide swing',r:'Piercing shots',d:'25% longer melee reach',rd:'Shots pass through one more foe',ic:'atk'},
  {id:'potion',n:'Quick potions',d:'+2 potions, and potions heal more',ic:'potion'},
  {id:'vamp',n:'Vampire',d:'Heal 3% of damage dealt',ic:'heal'},
  {id:'speed',n:'Swift boots',d:'Move 12% faster',ic:'dash'},
  {id:'dmg',n:'Sharpened',d:'15% more damage',ic:'fury'},
  {id:'hp',n:'Tough hide',d:'20% more health',ic:'shield'},
  {id:'cd',n:'Focus',d:'Abilities recharge 15% faster',ic:'bomb'},
  {id:'frost',n:'Frost touch',d:'15% chance to slow foes',ic:'frost'},
  {id:'crit',n:'Keen eye',d:'+8% critical chance',ic:'charm'}];
export const MAX_STACK=3;
export const MAPMOB={crypt:4,forest:5,ember:8}; // bone archer, thorn creature, cinder imp
export const SPECIAL={3:'elite',6:'shrine',8:'rush'}; // by the last digit of the wave
export const SPECIAL_NAME={elite:'Elite pack',shrine:'Hold the shrine',rush:'Treasure rush'};
export const TWISTS={
  nopotion:['No potions','Potions are disabled'],
  swarm:['Swarm','Half as many foes again, each a little weaker'],
  glass:['Glass cannon','You deal and take 40% more damage'],
  fast:['Stampede','Foes move 30% faster'],
  boss:['Big game','A boss every 5 waves']};
// The same numbers for everyone who uses the same seed
export function seeded(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);
  return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296}}
export const today=()=>new Date().toISOString().slice(0,10); // UTC, so it changes at the same moment everywhere
export function dailyFor(date=today()){const r=seeded('daily'+date),maps=Object.keys(MAPS),tw=Object.keys(TWISTS);
  return{date,map:maps[r()*maps.length|0],twist:tw[r()*tw.length|0]}}
export const dailyBest=()=>{const d=load('daily',null);return d&&d.date==today()?d.wave:0};
export const saveDaily=wave=>save('daily',{date:today(),wave:Math.max(wave,dailyBest())});
// Three different perks the player can still take
export function offerFor(p,rand){const left=PERKS.map((_,i)=>i).filter(i=>((p.pk||{})[PERKS[i].id]|0)<MAX_STACK),out=[];
  while(out.length<3&&left.length)out.push(left.splice(rand()*left.length|0,1)[0]);return out}
// Difficulty levels, elite traits and each map's twist
export const DIFF={normal:{n:'Normal',hp:1,dmg:1,cd:1,elite:.08,col:'#3ee6c4'},heroic:{n:'Heroic',hp:1.2,dmg:1.15,cd:.9,elite:.14,col:'#ff9a2e'},nightmare:{n:'Nightmare',hp:1.4,dmg:1.3,cd:.8,elite:.22,col:'#ff4d5e'}};
export const bestKey=d=>!d||d=='normal'?'best':'best_'+d;
export const TRAITS=[null,{n:'Shielded',col:0x4a9dff},{n:'Swift',col:0xffd21a},{n:'Volatile',col:0xff5a2e},{n:'Draining',col:0xb45cff}];
export const MAPTWIST={crypt:['graves','Open graves: break them!'],forest:['vines','Vines and fog'],ember:['lava','Lava is spreading']};
