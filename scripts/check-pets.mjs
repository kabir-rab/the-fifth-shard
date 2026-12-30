// Run before every build: pets notice the right things, and never say too much.
import assert from 'node:assert/strict';
import {LINES,NAP,newMind,think,bagCount,newFind} from '../src/game/petmind.js';
import {PETS,petName} from '../src/game/avatar.js';

const base={x:0,z:0,hp:1,down:false,pot:2,lv:1,gold:0,kills:0,boss:false,danger:false,shop:false,chests:0,wins:0,earned:0,pets:0,chest:null,page:null,next:null};
const walk=(m,seconds,path,extra={},from=0)=>{const said=[];let last;for(let i=1;i<=seconds*10;i++){const t=from+i/10;last=think(m,{...base,...path(i/10),...extra},t,.1);if(last.line)said.push([t,last.line])}return{said,last}};
const forward=t=>({z:-t*4}),still=()=>({});

for(const[id]of PETS){
  assert.ok(LINES[id],'every pet has things to say');
  for(const e of['hello','walk','wander','nap','wake','pet','hurt','down','boss'])assert.ok(LINES[id][e]?.length,`pet ${id} can say "${e}"`);
}
// the crow moans about walking, soon and often, but never chatters non-stop
const crow=walk(newMind(3),60,forward).said,walks=crow.filter(([,l])=>LINES[3].walk.includes(l));
assert.ok(walks.length>=3&&walks[0][0]<12,'the crow complains about walking');
for(let i=1;i<crow.length;i++)assert.ok(crow[i][0]-crow[i-1][0]>=8.9,'no more than one remark every nine seconds');
assert.equal(new Set(walks.slice(0,3).map(w=>w[1])).size,3,'it does not repeat itself straight away');
const pacing=walk(newMind(3),40,t=>({z:(t%4<2?t%4:4-t%4)*4})).said;
assert.ok(pacing.some(([,l])=>LINES[3].wander.includes(l)),'walking back and forth is noticed');
// naps when nothing happens, wakes when you move, and never naps beside a foe
for(const[id]of PETS){
  const m=newMind(id);assert.ok(walk(m,NAP[id]+2,still).last.asleep,'pet '+id+' naps');
  assert.ok(!walk(m,1,forward,{},40).last.asleep,'and wakes');
  assert.ok(!walk(newMind(id),30,still,{danger:true}).last.asleep,'not while foes are near');
}
// each skill belongs to one pet only
const near={chest:{x:10,z:0},page:{x:0,z:10},next:{x:20,z:0},puzzle:{x:0,z:-9}};
assert.deepEqual([1,2,3,4,5,6].map(id=>walk(newMind(id),4,still,near).last.guide),[null,near.chest,near.page,near.next,near.puzzle,null]);
assert.equal(walk(newMind(2),2,still,{chest:{x:40,z:0}}).last.guide,null,'a far chest is not sniffed out');
assert.equal(walk(newMind(3),2,still,near).last.fly,true,'the crow flies to the page');
assert.equal(walk(newMind(4),4,forward,near).last.guide,null,'the cub only shows the way once you stop');
// a fuss is answered at once; winning starts a dance
const m=newMind(3);walk(m,2,still);assert.ok(LINES[3].pet.includes(think(m,{...base,pets:1},2.1,.1).line));
assert.ok(think(m,{...base,pets:1,wins:1},2.2,.1).cheer);
assert.deepEqual([petName('  Sir Pecks-a-lot the Third '),petName(null),petName('a\u0007b')],['Sir Pecks-a-','','ab']);
// auto talk off: walking, naps and wins are silent, a tap and each skill still speak
for(const[id]of PETS){
  const q=newMind(id);assert.equal(walk(q,40,forward,{chatty:false}).said.length,0,'quiet on the road');
  assert.equal(walk(q,NAP[id]+2,still,{chatty:false},40).said.length,0,'quiet asleep');
  assert.ok(LINES[id].pet.includes(think(q,{...base,z:q.last.z,pets:1,chatty:false},90,.1).line),'a tap is answered');
}
for(const[id,event,n]of[[2,'sniff',{chest:{x:10,z:0}}],[3,'caw',{page:{x:0,z:5}}],[4,'point',{next:{x:20,z:0}}],[5,'solve',{puzzle:{x:0,z:-9}}]]){
  const said=walk(newMind(id),8,still,{...n,chatty:false}).said;
  assert.ok(said.length&&said.every(([,l])=>LINES[id][event].includes(l)),'pet '+id+' still speaks for its skill');
}
// the mimic is vanity: no skill, but it moans about the loot, by name
const bag=(items,eq={})=>({eq,inv:{items}}),cap={name:'Common Cap',r:0,n:1},bow={name:'Epic Recurve bow',r:2,n:1},knives={name:'Common Daggers',r:0,n:1};
const had=bagCount(bag([cap]));
assert.equal(newFind(undefined,had),null,'the first look is not a find');
assert.equal(newFind(had,bagCount(bag([],{h:cap}))),null,'putting something on is not a find');
assert.equal(newFind(had,bagCount(bag([]))),null,'nor is losing something');
assert.deepEqual(newFind(had,bagCount(bag([{...cap,n:2}]))),{r:0,x:'cap'});
assert.deepEqual(newFind(had,bagCount(bag([cap,bow]))),{r:2,x:'bow'});
assert.deepEqual(newFind(had,bagCount(bag([cap,knives]))),{r:0,x:'pair of daggers'});
const chest=newMind(6);walk(chest,2,still);
assert.equal(think(chest,{...base,loot:{n:1,r:0,x:'cap'}},20,.1).line,'Another cap? Riveting.');
assert.match(think(chest,{...base,loot:{n:2,r:3,x:'bow'}},40,.1).line,/bow worth keeping/);
assert.equal(think(chest,{...base,loot:{n:3,r:0,x:'cap'},chatty:false},60,.1).line,null,'quiet with auto talk off');
assert.equal(think(chest,{...base,pets:1,chatty:false},61,.1).line,'I\'d drop it for you, but I\'m not that kind of chest.');
assert.ok(walk(newMind(6),30,forward).said.some(([t,l])=>t<12&&LINES[6].walk.includes(l)),'it moans about walking as soon as the crow does');
assert.ok(Object.values(LINES[6]).flat().length>=40,'a good set of lines');
console.log('Pets OK');
