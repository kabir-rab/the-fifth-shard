// Daily tasks, the run of days, and the ladder of bosses that can be won as heroes.
// Rules only: no drawing and no game state.
import {BOSS_HEROES,load,save} from './data.js';
import {seeded} from './survival.js';

export const LADDER=BOSS_HEROES; // hero keys, in the order they are won
export const DAYS=15;
let endlessOpen=()=>false;
// the game says how to tell whether the Endless World is open
export const setup=fn=>{endlessOpen=fn};
// the player's own calendar day, 'YYYY-MM-DD'
export const today=(now=new Date())=>[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
// calendar days as plain numbers, so that clock changes cannot stretch or shrink one
const dayNo=date=>{const[y,m,d]=date.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5};
// a clock this many days behind is a journey or a small correction; further back, it had been wrong
const SLACK=2;

// ---------- The tasks ----------
// group -> event -> [the goals it may ask for, its wording]. Each is a sitting of about 5 to 20 minutes
export const POOL={
  story:{
    stage:[[1,2],n=>n>1?`Clear ${n} story stages`:'Clear a story stage'],
    kill:[[30,60],n=>`Defeat ${n} foes in the story`],
    chest:[[1,2],n=>n>1?`Open ${n} chests in the story`:'Open a chest in the story'],
    puzzle:[[1],()=>'Solve a puzzle in the story']},
  endless:{
    kill:[[60,100],n=>`Defeat ${n} foes in the Endless World`],
    chest:[[2],n=>`Open ${n} chests in the Endless World`],
    puzzle:[[1],()=>'Solve a puzzle in the Endless World'],
    checkpoint:[[2],n=>`Pass ${n} checkpoints in the Endless World`],
    map:[[1],()=>'Beat a map boss in the Endless World'],
    elite:[[2],n=>`Beat ${n} elites in the Endless World`]},
  survival:{
    wave:[[12,15],n=>`Reach wave ${n} in survival`],
    elite:[[1,2],n=>n>1?`Beat ${n} elites in survival`:'Beat an elite in survival'],
    boss:[[1],()=>'Beat a boss in survival'],
    chest:[[2,3],n=>`Open ${n} chests in survival`],
    kill:[[150,200],n=>`Defeat ${n} foes in survival`],
    twist:[[8,10],n=>`Reach wave ${n} in today's twist run`]}};
const MODE={story:'story',endless:'end',survival:'wave'};
const REACHED=['wave','twist']; // progress is the furthest, not a sum
const parse=id=>{const[group,event,goal]=String(id).split(':');return{group,event,goal:+goal}};
const known=id=>{const{group,event,goal}=parse(id);return!!POOL[group]?.[event]?.[0].includes(goal)};

// Different events each time, from dice that depend on the date and the group only
function draw(date,group,count){
  const r=seeded('tasks:'+date+':'+group),left=Object.keys(POOL[group]);
  return Array.from({length:count},()=>{const event=left.splice(r()*left.length|0,1)[0],goals=POOL[group][event][0];
    return group+':'+event+':'+goals[r()*goals.length|0]});
}
// Five a day: three solo adventure and two survival one day, two and three the next
export function pickTasks(date,endless){
  const solo=dayNo(date)%2?2:3;
  return[...draw(date,endless?'endless':'story',solo),...draw(date,'survival',5-solo)];
}

// ---------- What is remembered ----------
// {date, list:[{id,have}]: the tasks in play; run: days in this block of 15; last: the last day counted;
//  won:[hero keys]; award: the hero won on `last`, if any}
function read(date){
  const s=load('tasks',null)||{};
  s.run=s.run|0;s.won=Array.isArray(s.won)?s.won:[];s.last=s.last||'';
  // the day in play does not go back, so a clock set back cannot bring an earlier day round again
  const behind=s.date?dayNo(s.date)-dayNo(date):-1;
  const fresh=!Array.isArray(s.list)||!s.list.every(t=>known(t.id));
  if(fresh||behind<0||behind>SLACK){
    // tasks that can no longer be read are drawn again for the same day
    if(behind<0||behind>SLACK)s.date=date;
    s.list=pickTasks(s.date,!!endlessOpen()).map(id=>({id,have:0}));
    save('tasks',s);
  }
  return s;
}
const view=t=>{const{group,event,goal}=parse(t.id),have=Math.min(goal,t.have|0);return{id:t.id,group,text:POOL[group][event][1](goal),goal,have,done:have>=goal}};
const nextHero=won=>LADDER.find(k=>!won.includes(k))||null;

// -> {date, tasks:[{id,group:'endless'|'story'|'survival',text,goal,have,done}], done:number, allDone,
//     day, next:hero key|null, won:[hero keys], award:hero key|null}
// day: days counted in this block of 15, 0 once a day has been missed. It reads 15 for the rest of the day
// that fills the block, with award naming the hero just won and next the one after; the day after, it reads 0.
export function daily(date=today()){
  const s=read(date),tasks=s.list.map(view),done=tasks.filter(t=>t.done).length;
  const gap=s.last?dayNo(s.date)-dayNo(s.last):NaN;
  const day=gap===0||gap===1&&s.run<DAYS?s.run:0;
  return{date:s.date,tasks,done,allDone:done==tasks.length,day,next:nextHero(s.won),won:[...s.won],award:gap===0&&s.award||null};
}
// A day with all five done. -> the hero it wins, if any
function count(s){
  const gap=s.last?dayNo(s.date)-dayNo(s.last):NaN;
  if(gap<=0&&gap>=-SLACK)return null; // counted already
  s.run=gap===1&&s.run<DAYS?s.run+1:1;s.last=s.date;
  const hero=s.run==DAYS?nextHero(s.won):null;
  if(hero)s.won.push(hero);
  s.award=hero;
  return hero;
}
// event: 'kill'|'elite'|'boss'|'chest'|'puzzle'|'checkpoint'|'map'|'stage'|'wave'|'twist', data.mode: 'story'|'end'|'wave'
// n is how many, except 'wave' and 'twist' where it is the wave reached
// -> {finished:[task texts], dayDone:boolean, won:hero key|null}
export function report(event,n=1,data={},date=today()){
  const s=read(date),finished=[];let changed=false;
  for(const t of s.list){
    const q=parse(t.id),before=view(t);
    if(q.event!=event||MODE[q.group]!=data?.mode||before.done||!(n>0))continue;
    const have=Math.min(q.goal,REACHED.includes(event)?Math.max(before.have,n):before.have+n);
    if(have==before.have)continue;
    t.have=have;changed=true;
    if(have>=q.goal)finished.push(before.text);
  }
  const dayDone=finished.length>0&&s.list.every(t=>view(t).done),won=dayDone?count(s):null;
  if(changed)save('tasks',s);
  return{finished,dayDone,won};
}
export const heroWon=k=>!!load('tasks',null)?.won?.includes?.(k);
