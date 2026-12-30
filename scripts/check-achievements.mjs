import {withPuzzleStars} from '../src/story/index.js';
// Run before every build: goals must come in order and titles must be reachable.
import assert from 'node:assert/strict';
import * as A from '../src/game/achievements.js';

const list=A.catalogue(['One','Two','Three','Four','Five']),by=id=>list.find(a=>a.id==id);
assert.equal(new Set(list.map(a=>a.id)).size,list.length,'ids are unique');
for(const a of list){
  assert.ok(A.ICONS[a.icon],'icon '+a.icon);assert.ok(A.CATS[a.cat],'category '+a.cat);
  if(a.list)for(let l=2;l<=Math.min(30,A.maxLevel(a));l++)assert.ok(A.goal(a,l)>A.goal(a,l-1),a.id+' goals grow');
  if(a.list)for(const l of[1,a.list.length,Math.min(9,A.maxLevel(a))]){assert.equal(A.levelFor(a,A.goal(a,l)),l);assert.equal(A.levelFor(a,A.goal(a,l)-1),l-1)}
}
assert.deepEqual([1,2,3,4,5].map(l=>A.goal(by('waves'),l)),[25,50,75,100,125],'Tide Turner is every 25');
assert.deepEqual([1,2,6,7,8].map(l=>A.goal(by('foes'),l)),[100,200,5000,10000,15000]);
assert.equal(A.levelFor(by('stars'),999),8,'capped goals stop');

// The Endless World's own goals
const world=list.filter(a=>a.cat=='world');
assert.deepEqual(world.map(a=>a.name),['Wayfarer','It Followed Me Home','Gatekeeper','Road Warden','Riddle Breaker','Four Lands','Unscathed','First Glow','Full Radiance','Against All Odds','Wrong Answer']);
assert.deepEqual(['wayfarer','gatekeeper','warden','riddles'].map(id=>by(id).list),[[1,5,10,25,50],[5,25,100],[25,100,500],[5,25,50]]);
assert.deepEqual(world.filter(a=>a.hidden).map(a=>a.id),['odds','wrong']);
assert.deepEqual([by('mimic').need,by('lands').need,by('radiance').need,by('wrong').need],[10,4,4,5]);
assert.equal(A.award(list,{maps:9},{}).some(f=>f.a.id=='mimic'),false);
assert.equal(A.award(list,{maps:10},{}).some(f=>f.a.id=='mimic'),true,'ten maps win the Mimic');

const got={};
assert.equal(A.award(list,{foes:250},got).length,1);
assert.equal(A.award(list,{foes:250},got).length,0,'awarded once');
assert.equal(A.total(list,got),20);

const chapters=[...Array(5)].map((_,c)=>[0,1,2,3].map(i=>'s'+c+i)),stars={};
chapters.flat().forEach(id=>stars[id]=3);
const v=A.storyValues(chapters,stars,chapters[0]);
assert.deepEqual([v.stars,v.ch4,v.king,v.neverfell,v.heroic,v.kingh],[60,4,20,1,0,0]);
// Overachiever: all four stars, every stage, both modes. A solved puzzle only counts on a cleared stage
const all=chapters.flat(),base={},solved={};for(const id of all)for(const k of[id,'h:'+id]){base[k]=3;solved[k]=1}
assert.equal(A.storyValues(chapters,withPuzzleStars(base,solved),[]).perfect,1);
assert.equal(A.storyValues(chapters,withPuzzleStars(base,{...solved,'h:s00':0}),[]).perfect,0,'one puzzle short');
assert.equal(A.storyValues(chapters,withPuzzleStars({...base,s43:2},solved),[]).perfect,0,'one star short');
assert.deepEqual(withPuzzleStars({a:2,b:0},{a:1,b:1,c:1}),{a:3},'no puzzle star before the stage is cleared');
assert.equal(A.storyValues(chapters,withPuzzleStars(base,{}),[]).secret,1,'the Reaver still needs three');
delete stars.s43;assert.ok(A.storyValues(chapters,stars,[]).king<20,'the King must fall');
assert.ok(A.titles({elites:400,bosses:50,stars:80,waves:300,foes:10000},3000,{king:1,kingh:1}).length==Object.keys(A.TITLES).length);
assert.equal(A.titleName('lord',1),'Lady');assert.equal(A.titleName('nothing',0),'');
console.log('Achievements OK: '+list.length);

const C=await import('../src/game/card.js');
const me={name:'Drakwar ⚔',hero:'knight',title:'slayer',form:0,cape:2,level:9,points:1040,best:34,waves:212,foes:12480,bosses:21,stars:22,revives:14,earned:18,badges:[['foes',7],['ch0',1]]};
me.look={c:'knight',cp:2,pose:'fight',bg:'forest',wv:2,w:4,a:3,t:1,h:2,fc:[3,6,2,2,1,1]};
assert.deepEqual(C.decode(C.encode(me)),me,'a card survives the trip');
assert.equal(C.fromScan('https://example.com/g/?card='+C.encode(me)).name,me.name);
assert.ok(C.encode(me).length<400,'small enough for an easy code');
for(const bad of['','nonsense','W10','x'.repeat(5000)])assert.equal(C.decode(bad),null);
const hostile=C.decode(Buffer.from(JSON.stringify([1,'<img onerror=x>','mage','nope',5,99,['a',-4],[['zzz',1],['ch0',50]]])).toString('base64url'));
assert.deepEqual([hostile.name.length<=12,hostile.title,hostile.cape,hostile.level,hostile.badges],[true,'',0,0,[['ch0',1]]]);
const bare=C.decode(Buffer.from(JSON.stringify([1,'Old','rogue','',0,0,[],[]])).toString('base64url'));
assert.deepEqual(bare.look,{c:'rogue',cp:0,pose:'stand',bg:'crypt',wv:0,w:0,a:0,t:0,h:0,fc:[0,0,1,0,0,0]},'an older card still has a look, with the plain face');
const L=await import('../src/game/looks.js');
assert.deepEqual(L.clean(L.DEFAULT),L.DEFAULT);
for(const bad of[null,'',[1,2,3],[0,0,0,0,0,9],[0,0,0,0,0,-1],[0.5,0,0,0,0,0],['0',0,0,0,0,0]])assert.equal(L.clean(bad),null,'a face that is not one is refused: '+JSON.stringify(bad));
for(let i=0;i<200;i++)assert.ok(L.clean(L.random()),'a random face is always valid');
console.log('Stats card OK');

const {gearFrom,asPlayer}=await import('../src/game/avatar.js'),{gearTiers}=await import('../src/game/data.js');
for(let n=0;n<=4;n++)assert.deepEqual(gearTiers(asPlayer({w:n,a:n,t:n,h:n})),{w:n,a:n,t:n,h:n},'a saved look dresses the same');
assert.deepEqual(gearFrom(null),{wv:0,w:0,a:0,t:0,h:0});
const {PETS,petFor}=await import('../src/game/avatar.js');
const only=(...k)=>n=>k.includes(n);
assert.deepEqual([petFor(undefined,only()),petFor(undefined,only(3)),petFor(2,only(1,2)),petFor(4,only(1)),petFor(0,only(1,2,3,4))],[0,3,2,1,0],'the pet that walks with you');
for(const[,name,id]of PETS)assert.ok(by(id),name+' is won by a real achievement');
console.log('Avatar OK');
