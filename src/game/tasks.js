// Daily tasks, the run of days, and the ladder of bosses that can be won as heroes.
// Rules only: no drawing and no game state. OUTLINE, to be written (block B). The exports below are agreed.
import {BOSS_HEROES,load,save} from './data.js';

export const LADDER=BOSS_HEROES; // hero keys, in the order they are won
export const DAYS=15;
let endlessOpen=()=>false;
// the game says how to tell whether the Endless World is open
export const setup=fn=>{endlessOpen=fn};
// the player's own calendar day, 'YYYY-MM-DD'
export const today=(now=new Date())=>[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
// -> {date, tasks:[{id,group:'endless'|'story'|'survival',text,goal,have,done}], done:number, allDone, day:days completed in this block of 15, next:hero key|null, won:[hero keys]}
export function daily(date=today()){return{date,tasks:[],done:0,allDone:false,day:0,next:LADDER[0],won:[]}}
// event: 'kill'|'elite'|'boss'|'chest'|'puzzle'|'checkpoint'|'map'|'stage'|'wave'|'twist', data.mode: 'story'|'end'|'wave'
// n is how many, except 'wave' and 'twist' where it is the wave reached
// -> {finished:[task texts], dayDone:boolean, won:hero key|null}
export function report(event,n=1,data={},date=today()){return{finished:[],dayDone:false,won:null}}
export const heroWon=k=>false;
