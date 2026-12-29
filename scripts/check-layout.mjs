// Run before every build: nothing on a story road may stand on top of anything else.
import {LEVELS} from '../src/story/index.js';
import * as P from '../src/story/places.js';
import * as Z from '../src/game/puzzles.js';

// how much ground each thing covers
const SIZE={stall:P.STALL,fire:1.2,chest:1,lore:.8,sign:.8,guide:.8,brazier:.8,goal:.8,relic:.8,beacon:.8,order:.8,smash:1.2,waves:1.5,defend:1.5,flee:.8,escort:.7,stone:1.1,crate:.7,pad:1.2,plate:2.2,gate:.6};
const bad=[];
const clash=(where,a,b)=>{if(Math.hypot(a.x-b.x,a.z-b.z)<SIZE[a.type]+SIZE[b.type])bad.push(`${where}: ${a.type} on ${b.type}`)};
const thing=(type,o)=>({type,x:o.x,z:o.z});
// permanent things are checked against each other and against every group that can join them
function check(where,pts,permanent,groups){
  for(const set of[permanent,...groups])for(let i=0;i<set.length;i++){
    for(let j=i+1;j<set.length;j++)clash(where,set[i],set[j]);
    if(set!==permanent)for(const q of permanent)clash(where,set[i],q)}
  for(const s of permanent.filter(o=>o.type=='stall')){const d=P.gap(pts,s);if(d<6.2||d>9.5)bad.push(`${where}: a stall is not beside the road (${d.toFixed(1)} from the middle)`)}
}
const gates=(list)=>list.flatMap(g=>[-6,-3,0,3,6].map(dx=>({type:'gate',x:g.x+dx,z:g.z})));
const puzzle=(kind,at,n)=>{const q=P.puzzleSpots(kind,at,n);return[...q.stones.map(o=>thing('stone',o)),...q.homes.map(o=>thing('crate',o)),...q.pads.map(o=>thing('pad',o)),...q.plate?[thing('plate',q.plate)]:[]]};

LEVELS.forEach((l,n)=>{
  const where=`stage ${n+1} ${l.name}`,pts=l.road.map(([x,z])=>({x,z})),S=P.spots(pts),stalls=P.placeStalls(pts,P.keepClear(pts,S,l.goals),[1.6,5.4,3.6]);
  const kind=Z.KINDS[n%Z.KINDS.length],made=Z.make(kind,l.chapter),count=kind=='order'?made.n:made.v.length;
  const permanent=[...stalls.map(o=>thing('stall',o)),...S.fires.map(o=>thing('fire',o)),thing('chest',S.pockets[0]),thing('lore',S.pockets[1]),thing('sign',S.sign),thing('guide',S.giver)];
  const groups=l.goals.map(([type,m],step)=>P.objective({pts,relics:S.relics},type,m,step).map(o=>thing(type,o)));
  check(where,pts,permanent,[puzzle(kind,S.puzzle,count),...groups]);
  // gates stand across the road, so nothing permanent may sit in the line of one
  for(const s of stalls)for(const g of gates(S.gates))clash(where,thing('stall',s),g);
  check(where+' (finale)',pts,[...stalls.map(o=>thing('stall',o)),thing('guide',S.meet)],[[]]);
});
{ // the tutorial
  const pts=P.TUTORIAL_ROAD.map(([x,z])=>({x,z})),T=P.tutorialSpots(pts),stalls=P.placeStalls(pts,P.tutorialClear(pts),[6.4,7,5.8]);
  const all=[...stalls.map(o=>thing('stall',o)),...['goal','fire','brazier','chest','lore','guide'].map(k=>thing(k,T[k]))];
  check('tutorial',pts,all,[puzzle('lights',T.puzzle,3),puzzle('weights',T.puzzle,4)]);
}
if(bad.length){console.error([...new Set(bad)].join('\n'));process.exit(1)}
console.log(`Layout OK: nothing overlaps in ${LEVELS.length} stages and the tutorial`);
