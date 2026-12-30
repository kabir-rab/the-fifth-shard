// The rules for changing pet in the middle of a run. No drawing and no game state, so it can be tested on its own.
// A player's count is p.psw = {k: the stage it belongs to, n: changes used there}

export function swapLimit(){return 2}
// What the count belongs to: a story stage, an Endless World map, or ten waves of Survival
export function swapKey({mode,tut,level,hard,seed,map,wave}){
  if(mode=='story')return tut!=null?'tut':'s:'+(hard?'h:':'')+level;
  if(mode=='end')return'e:'+map+':'+seed;
  return'w:'+Math.floor(Math.max(0,(wave|0)-1)/10); // waves 1 to 10, 11 to 20 and so on
}
// Fighting: hurt in the last 5 seconds (p.hurtT counts down in game time), or a living foe close by.
// A boss that has woken counts from across its arena, as it is coming for you
export function inFight(p,foes){
  return p.hurtT>0||foes.some(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<(e.boss&&!e.idle?24:10));
}
export const swapsUsed=(p,key)=>p.psw?.k===key?p.psw.n|0:0;
// {left, why}: why is '' when a change is allowed, 'spent' with none left, 'combat' while fighting or down
export function swapStatus(p,key,foes,over){
  const left=Math.max(0,swapLimit()-swapsUsed(p,key));
  return{left,why:!left?'spent':over||p.down||inFight(p,foes)?'combat':''};
}
// Changes the pet if the rules allow. Picking the one already walking with you costs nothing
export function trySwap(p,id,name,key,foes,over){
  if(p.pt===id||swapStatus(p,key,foes,over).why)return false;
  p.psw={k:key,n:swapsUsed(p,key)+1};p.pt=id;p.pn=name;
  return true;
}
