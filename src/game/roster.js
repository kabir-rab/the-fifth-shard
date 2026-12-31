// Story mode heroes: up to four, each with its own look, story save and Endless World run.
// Unlocks (capes, titles, pets, heroes, Heroic mode), stars and daily tasks belong to the player and are shared.
// Keys: ew_heroes {list,active,def}, ew_story_<id>, ew_endless_<id>. Export and import carry them with everything else.
import {load,save,CL,roleOf} from './data.js';
export const MAX_HEROES=4;
const drop=k=>{try{localStorage.removeItem('ew_'+k)}catch(e){}};
let cache=null,seen=null; // the list, and the text it was read from, so an imported save is picked up
const raw=()=>{try{return localStorage.getItem('ew_heroes')}catch(e){return null}};
const keep=()=>{save('heroes',cache);seen=raw()};
const newId=list=>{let n=1;while(list.some(h=>h.id=='h'+n))n++;return'h'+n};
const blank=(id,c,name)=>({id,c,name,face:null,title:'',form:0,cape:0,pet:undefined,pose:'stand',bg:'',done:0});
// The one story save from before hero slots becomes the first hero, with the look the player had
function migrated(){
  const data={list:[],active:'',def:''},story=load('story',null);
  if(!story?.p)return data;
  const k=roleOf(story.p),ach=load('ach',{}),h=blank('h1',CL[k]?k:'knight',load('name','')||'Hero');
  Object.assign(h,{face:load('face',null),title:ach.title||'',form:ach.form|0,cape:ach.cape|0,pet:ach.pet,pose:ach.av?.pose||'stand',bg:ach.av?.bg||'',done:load('beaten')?1:0});
  data.list.push(h);data.active=data.def=h.id;
  save('story_h1',story);
  const end=load('endless',null);if(end)save('endless_h1',end);
  return data;
}
function all(){
  const text=raw();
  if(cache&&text===seen&&(text!==null||cache.list.length||!load('story',null)))return cache;
  const stored=load('heroes',null);
  if(stored?.list){cache=stored;seen=text}
  // with nothing to move yet, nothing is written, so a save made later by an older copy still counts
  else{cache=migrated();seen=text;if(cache.list.length)keep()}
  return cache;
}
export const heroes=()=>all().list;
export const hero=id=>heroes().find(h=>h.id==id)||null;
export const activeHero=()=>hero(all().active)||defaultHero();
export const defaultHero=()=>hero(all().def)||heroes()[0]||null;
export const setActive=id=>{if(hero(id)&&cache.active!=id){cache.active=id;keep()}};
export const setDefault=id=>{if(hero(id)){cache.def=id;keep()}};
export const full=()=>heroes().length>=MAX_HEROES;
// A new hero takes a free slot and becomes the one in play. The first is also the default
export function addHero({c,name,face=null}){
  if(full()||!CL[c])return null;
  const h=blank(newId(cache.list),c,name||'Hero');h.face=face;
  if(!cache.list.length){const a=load('ach',{});Object.assign(h,{title:a.title||'',form:a.form|0,cape:a.cape|0,pet:a.pet,pose:a.av?.pose||'stand',bg:a.av?.bg||''})}
  drop('story_'+h.id);drop('endless_'+h.id);
  cache.list.push(h);cache.active=h.id;if(!hero(cache.def))cache.def=h.id;keep();return h;
}
export function updateHero(id,change){const h=hero(id);if(h){Object.assign(h,change,{id:h.id,c:h.c});keep()}return h}
export function removeHero(id){
  if(!hero(id))return;
  cache.list=cache.list.filter(h=>h.id!=id);drop('story_'+id);drop('endless_'+id);
  if(cache.def==id)cache.def=cache.list[0]?.id||'';
  if(cache.active==id)cache.active=cache.def;
  keep();
}
// Survival and co-op records of one hero. Counted from v4.42.0; the player's totals are kept separately
export const record=h=>({runs:0,waves:0,foes:0,bosses:0,elites:0,chests:0,revives:0,best:0,maps:{},...h?.rec});
// add: counts to add. run: {map,entry} for the best run on an arena, kept when it goes further than the last
export function addRecord(add,best=0,run=null,id=activeHero()?.id){
  const h=hero(id);if(!h)return;
  const r=record(h);
  for(const k in add)r[k]=(r[k]|0)+Math.max(0,add[k]|0);
  r.best=Math.max(r.best|0,best|0);
  if(run&&run.entry.wave>=(r.maps[run.map]?.wave||0))r.maps={...r.maps,[run.map]:run.entry};
  updateHero(id,{rec:r});
}
export const loadStory=(id=activeHero()?.id)=>id?load('story_'+id,null):null;
export const saveStory=(data,id=activeHero()?.id)=>{if(id&&hero(id))save('story_'+id,data)};
export const loadEndless=(id=activeHero()?.id)=>id?load('endless_'+id,{}):{};
export const saveEndless=(data,id=activeHero()?.id)=>{if(id&&hero(id))save('endless_'+id,data)};
// Restarting a hero's story: level, gear and Endless run go, the hero and their look stay
export function restartHero(id){if(!hero(id))return;drop('story_'+id);drop('endless_'+id);updateHero(id,{done:0})}
export const markDone=(id=activeHero()?.id)=>id&&updateHero(id,{done:1});
export const anyDone=()=>heroes().some(h=>h.done);
// A boss won as a hero keeps its own face and colours. Cape, title, pose and backdrop can still change
export const fixedLook=c=>!!CL[c]?.bossHero;
// Survival and co-op: the look of your hero of that class (the default one first), otherwise the default hero's
export const lookFor=c=>{const d=defaultHero();return d?.c==c?d:heroes().find(h=>h.c==c)||d};
