// Keeps this phone's counts, hands out achievements and remembers what is worn.
import {load,save,CL} from './data.js';
import {heroWon,daily,DAYS} from './tasks.js';
import {stats} from './records.js';
import {heroes,activeHero,defaultHero,updateHero,loadStory,addRecord} from './roster.js';
import * as A from './achievements.js';
import {HEROES,POSES,BACKS,PETS,petFor,petName,gearFrom} from './avatar.js';
import {clean,DEFAULT} from './looks.js';
import {dustTotal} from './inventory.js';
import {CHAPTERS,LEVELS,migrate,migrateStars,withPuzzleStars,MAX_STARS} from '../story/index.js';
export const list=A.catalogue(CHAPTERS.map(c=>c.name));
const chapterIds=CHAPTERS.map((c,i)=>LEVELS.filter(l=>l.chapter==i).map(l=>l.id));

let state=null,queue=[],earnedNow=[],run=null;
function get(){
  if(state)return state;
  const old=load('ach',null);
  state={c:{},pages:[],safe:[],heroes:[],flags:{},got:{},titles:[],unseen:[],title:'',form:0,cape:0,av:{},...old};
  // titles were briefly kept per hero (v4.40): the default hero's one becomes the player's
  if(!state.titleShared){const h=heroes().length&&defaultHero();if(h?.title){state.title=h.title;state.form=h.form}state.titleShared=1}
  // Someone who played before this update is credited with what their saves already show
  if(!old){
    // every hero's story counts; with no heroes, whatever the single old save holds
    const saves=heroes().map(h=>loadStory(h.id));
    if(!saves.length)saves.push(load('story'));
    state.pages=[...new Set(saves.flatMap(s=>(migrate(s)?.p?.inv?.pages||[]).map(q=>q.id)))];
    check(true);
  }
  // Paragon needs the stars and wave 50. A finished run from before counts by its saved best.
  state.surv=Math.max(state.surv|0,...['best','best_heroic','best_nightmare'].map(k=>clearedBy(load(k,0))),clearedBy(load('daily',null)?.wave));
  // Once per save (so an imported older one is looked at again): whoever had him for the stars alone keeps him
  if(state.gf===undefined)state.gf=A.storyValues(chapterIds,stageStars(),state.safe).perfect;
  keep();
  return state;
}
const keep=()=>save('ach',state);
// Only every tenth wave has to be beaten to go on, so reaching a wave proves the last tenth before it was cleared
const clearedBy=wave=>Math.max(0,Math.floor(((wave|0)-1)/10)*10);
// Every stage's stars, puzzle star included
export const stageStars=()=>withPuzzleStars(migrateStars(load('stars',{})),load('puzzles',{}));
export function values(){
  const s=get(),t=stats();
  return{...A.storyValues(chapterIds,stageStars(),s.safe),foes:t.kills|0,waves:t.waves|0,bosses:t.bosses|0,
    elites:s.c.elites|0,chests:s.c.chests|0,revives:s.c.revives|0,people:s.c.people|0,untouched:s.c.untouched|0,dust:s.c.dust|0,gold:s.c.gold|0,
    maps:s.c.maps|0,gates:s.c.gates|0,patrols:s.c.patrols|0,solved:s.c.solved|0,ambushes:s.c.ambushes|0,worn:s.c.worn|0,
    lands:s.lands?.length|0,unscathed:s.flags.unscathed|0,glow:s.flags.glow|0,odds:s.flags.odds|0,
    pages:s.pages.length,heroes:s.heroes.length,tut:s.flags.tut|0,legend:s.flags.legend|0,nopot:s.flags.nopot|0,full:s.flags.full|0,snap:s.flags.snap|0};
}
export const points=()=>A.total(list,get().got);
export const got=()=>get().got;
export const earnedCount=()=>Object.keys(get().got).length;
// Hand out anything newly reached. Quietly is for progress made before achievements existed.
export function check(quiet){
  get();
  const v=values(),fresh=A.award(list,v,state.got),titles=A.titles(v,A.total(list,state.got),state.got).filter(k=>!state.titles.includes(k));
  if(!fresh.length&&!titles.length)return;
  state.titles.push(...titles);
  for(const f of fresh)if(!state.unseen.includes(f.a.id))state.unseen.push(f.a.id);
  if(!quiet){
    for(const f of fresh){queue.push(f);earnedNow.push(f)}
    for(const k of titles)queue.push({title:k});
  }
  keep();
}
export function add(key,n=1){const s=get();s.c[key]=(s.c[key]|0)+n;keep();check()}
export function flag(name){const s=get();if(!s.flags[name]){s.flags[name]=1;keep();check()}}
export function safeStage(id){const s=get();if(!s.safe.includes(id))s.safe.push(id);keep();check()}
export function newRun(){run=null;earnedNow=[];seen=''}
// Look at the game as it stands. me is this player, with their bag when it is known.
let seen='';
export function observe(V,me){
  if(!V||!me)return;
  const items=[...Object.values(me.eq||{}),...(me.inv?.items||[])].filter(Boolean),pages=me.inv?.pages||[];
  const at=[V.mode,V.wave,V.kills,V.elk,V.chk,V.bk,me.sr,me.down,me.gold,dustTotal(me),items.length,pages.length,me.ir,V.shop>0].join();
  if(at==seen)return;seen=at;
  const s=get();
  run=run||{elk:0,chk:0,sr:0,fell:false};
  const chests=Math.max(0,(V.chk|0)-run.chk);s.c.chests=(s.c.chests|0)+chests;run.chk=V.chk|0;
  s.c.gold=Math.max(s.c.gold|0,me.gold|0);s.c.dust=Math.max(s.c.dust|0,dustTotal(me));
  if(items.some(it=>it.r==3))s.flags.legend=1;
  for(const q of pages)if(!s.pages.includes(q.id))s.pages.push(q.id);
  if(V.mode=='wave'){
    // the vendors only come once a tenth wave is beaten; kept at once, so leaving the run afterwards still counts
    s.surv=Math.max(s.surv|0,V.shop>0&&V.wave%10==0?V.wave|0:clearedBy(V.wave));
    const elites=Math.max(0,(V.elk|0)-run.elk),revives=Math.max(0,(me.sr|0)-run.sr);
    s.c.elites=(s.c.elites|0)+elites;run.elk=V.elk|0;
    s.c.revives=(s.c.revives|0)+revives;run.sr=me.sr|0;
    if(chests||elites||revives)addRecord({chests,elites,revives});
    run.fell=run.fell||!!me.down;
    if(!run.fell)s.c.untouched=Math.max(s.c.untouched|0,V.wave|0);
    if(V.wave>=10){if(!me.ms&&!me.bh&&!CL[me.c]?.secret&&!s.heroes.includes(me.c))s.heroes.push(me.c);if(V.p.length>=4)s.flags.full=1}
  }
  keep();check();
}
export const nextBanner=()=>queue.shift();
export const waiting=()=>queue.length;
export const thisRun=()=>earnedNow;
export const near=()=>A.nearest(list,values(),get().got);
// Earned achievements the player has not yet had on screen
export const unseenIds=()=>get().unseen.filter(id=>get().got[id]&&list.some(a=>a.id==id));
export const unseen=()=>unseenIds().length;
export function view(id){const s=get(),i=s.unseen.indexOf(id);if(i>=0){s.unseen.splice(i,1);keep()}}
export const titles=()=>{get();return state.titles};
// Each story hero has a look of their own. With no heroes yet, the player's one look is used
const ownFace=()=>clean(load('face',null));
// the face of the hero in play, or else the one the player created (null until they have)
export const face=()=>clean(activeHero()?.face)||ownFace();
export const setFace=f=>{const v=clean(f);if(!v)return v;const h=activeHero();if(h)updateHero(h.id,{face:v});if(!h||!ownFace())save('face',v);return v};
export const worn=(h=activeHero())=>{const s=get(),o=h||s,pt=petFor(o.pet,petOpen); /* the title is the player's, on every hero */return{fc:clean(h?.face)||ownFace()||[...DEFAULT],tt:s.titles.includes(s.title)?s.title:'',f:s.form?1:0,cp:A.CAPES[o.cape]&&points()>=A.CAPES[o.cape][2]?o.cape:0,pt,pn:petName(s.petNames?.[pt])}};
export function namePet(kind,name){const s=get();s.petNames={...s.petNames,[kind]:petName(name)};keep()}
// Splits a change into the part a hero keeps (the named fields) and the rest
const toHero=(change,fields)=>{const h=activeHero();if(!h)return change;const own={},rest={};for(const k in change)(fields.includes(k)?own:rest)[k]=change[k];if(Object.keys(own).length)updateHero(h.id,own);return rest};
export function wear(change){const rest=toHero(change,['cape','pet']);Object.assign(get(),rest);keep()}

// Heroic rewards, read from the saved stars: the companion, and the secret hero
// the Sprite opens with Heroic mode itself, the others with their hidden achievement
export const petOpen=k=>k==1?!!values().kingh:!!get().got[PETS.find(p=>p[0]==k)?.[2]];
export const tutorialDone=()=>!!values().tut; // the First Steps achievement
export const secretOpen=()=>!!values().secret;
export const MASTER_WAVE=50;
export const masterOpen=()=>!!get().gf||!!values().perfect&&get().surv>=MASTER_WAVE;
export function secretHow(k){
  if(CL[k]?.bossHero){const d=daily();return `Keep up all daily tasks ${DAYS} days in a row. The bosses are won as heroes one at a time, in ladder order.`+(d.next==k?` Day ${d.day} of ${DAYS}.`:` ${CL[k].n} is not next yet.`)}
  const all=stageStars();
  if(CL[k]?.master){const got=LEVELS.reduce((n,l)=>n+(all[l.id]|0)+(all['h:'+l.id]|0),0);return `All four stars on every stage, Normal and Heroic: ${got} of ${LEVELS.length*MAX_STARS*2}. Clear wave ${MASTER_WAVE} in one Survival run: best ${Math.min(MASTER_WAVE,get().surv)} of ${MASTER_WAVE}.`}
  const done=LEVELS.filter(l=>(all['h:'+l.id]|0)>=3).length;return `Earn three stars on every stage in Heroic mode. ${done} of ${LEVELS.length} stages have them.`}
export const heroOpen=k=>!!CL[k]&&(CL[k].bossHero?heroWon(k):CL[k].master?masterOpen():!CL[k].secret||secretOpen());

// The player's chosen look. A story hero has a class, pose and backdrop of their own and wears the gear of
// their own story. With no heroes, the class is the one picked here, or else follows whichever was last played.
export const setAvatar=change=>{const{c,...rest}=change,s=get();s.av={...s.av,...toHero(activeHero()?rest:change,['pose','bg'])};keep()};
export const avatarAsked=()=>!!get().av?.asked;
export function avatar(lastHero,story,h=activeHero()){
  const a=h||get().av||{},back=BACKS.find(b=>b[0]==a.bg),w=worn(h);
  return{pt:w.pt,c:h?h.c:HEROES.includes(a.c)&&heroOpen(a.c)?a.c:heroOpen(lastHero)?lastHero:'knight',pose:POSES.some(p=>p[0]==a.pose)?a.pose:'stand',bg:back&&points()>=back[2]?back[0]:BACKS[0][0],cp:w.cp,fc:w.fc,...gearFrom(h?loadStory(h.id)?.p:story)};
}
export const avatarHero=(h=activeHero())=>h?h.c:HEROES.includes(get().av?.c)&&heroOpen(get().av.c)?get().av.c:'';
// Things that happen in the Endless World and with class sets, for achievements. Events:
// 'map' {fell:boolean}  a map cleared; 'gate' a gate boss beaten; 'patrol' a patrol beaten; 'puzzle' a map puzzle solved;
// 'ambush' an elite ambush set off; 'terrain' id  first foe beaten on a terrain ('woods'|'ember'|'barrows'|'frost');
// 'setfound' {boss:boolean}  a set piece dropped; 'setworn' n  pieces now worn, 0 to 4
const LANDS=['woods','ember','barrows','frost'],TALLY={gate:'gates',patrol:'patrols',puzzle:'solved',ambush:'ambushes'};
export function endless(name,arg){
  if(Object.hasOwn(TALLY,name))return add(TALLY[name]);
  if(name=='map'){if(arg&&!arg.fell)flag('unscathed');return add('maps')}
  if(name=='setfound'){flag('glow');if(arg&&!arg.boss)flag('odds');return}
  const s=get();
  // these two may be reported over and over, so only something new is saved
  if(name=='terrain'){if(!LANDS.includes(arg)||s.lands?.includes(arg))return;s.lands=[...s.lands||[],arg]}
  else if(name=='setworn'){const n=Math.min(4,arg|0);if(n<=(s.c.worn|0))return;s.c.worn=n}
  else return;
  keep();check();
}
