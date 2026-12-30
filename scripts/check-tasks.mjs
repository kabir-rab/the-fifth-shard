// Run before every build: the daily tasks, the run of 15 days and the heroes it wins behave as agreed.
import assert from 'node:assert/strict';
process.env.TZ='Europe/London'; // a zone with summer time
const store=new Map();
globalThis.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const T=await import('../src/game/tasks.js');
const{BOSS_HEROES}=await import('../src/game/data.js');

let endless=false;T.setup(()=>endless);
const wipe=()=>store.clear(),saved=()=>JSON.parse(store.get('ew_tasks'));
// n calendar days after 2026-03-20, so the runs below cross a month and the change to summer time
const at=(n,from=[2026,2,20])=>T.today(new Date(from[0],from[1],from[2]+n,0,30));
const MODE={story:'story',endless:'end',survival:'wave'};
const finish=(t,date)=>{const[,event]=t.id.split(':');return T.report(event,t.goal,{mode:MODE[t.group]},date)};
// does all five, and gives back what the last report said
const complete=date=>{let r;for(const t of T.daily(date).tasks)if(!t.done)r=finish(t,date);return r};

assert.equal(T.LADDER,BOSS_HEROES);assert.equal(T.DAYS,15);
assert.equal(T.today(new Date(2026,0,5,23,59)),'2026-01-05');

// five tasks, three and two then two and three, never two of a kind, the same for everyone
for(const open of[false,true]){endless=open;const seen=new Set();let before=0;
  for(let n=0;n<800;n++){
    const date=at(n),list=T.pickTasks(date,open),groups=list.map(id=>id.split(':')[0]);
    wipe();const d=T.daily(date);
    assert.deepEqual(d.tasks.map(t=>t.id),list,'the same date gives the same tasks');
    assert.equal(list.length,5);
    const solo=groups.filter(g=>g==(open?'endless':'story')).length,surv=groups.filter(g=>g=='survival').length;
    assert.equal(solo+surv,5);assert.ok(solo==2||solo==3);if(before)assert.equal(solo,5-before,'the split alternates');before=solo;
    assert.equal(new Set(list.map(id=>id.split(':').slice(0,2).join())).size,5,'no duplicates');
    assert.deepEqual(list.filter(id=>id.startsWith('survival')),T.pickTasks(date,!open).filter(id=>id.startsWith('survival')),'survival tasks do not depend on the Endless World');
    for(const t of d.tasks){assert.ok(t.text&&t.goal>0&&t.have===0&&!t.done);seen.add(t.group+':'+t.id.split(':')[1])}
  }
  for(const g of[open?'endless':'story','survival'])for(const e in T.POOL[g])assert.ok(seen.has(g+':'+e),g+' '+e+' turns up');
}

// whether the Endless World is open is fixed when the day is first made
wipe();endless=false;const first=T.daily(at(0)).tasks.map(t=>t.id);
endless=true;assert.deepEqual(T.daily(at(0)).tasks.map(t=>t.id),first);
assert.ok(T.daily(at(1)).tasks.some(t=>t.group=='endless'),'and looked at again the next day');

// only the matching mode counts; sums add up, waves keep the furthest
const dayWith=(id,open=false)=>{endless=open;for(let n=0;;n++){wipe();const d=T.daily(at(n));const t=d.tasks.find(t=>t.id.startsWith(id));if(t)return{date:at(n),t}}};
for(const[id,open]of[['story:kill',false],['endless:kill',true],['survival:kill',false]]){
  const{date,t}=dayWith(id,open),mode=MODE[t.group],have=()=>T.daily(date).tasks.find(q=>q.id==t.id).have;
  for(const other of['story','end','wave'])if(other!=mode)T.report('kill',5,{mode:other},date);
  T.report('kill',5,{},date);assert.equal(have(),0,'other modes do not count');
  T.report('kill',5,{mode},date);T.report('kill',7,{mode},date);assert.equal(have(),12);
  const r=T.report('kill',1000,{mode},date);assert.deepEqual(r.finished,[t.text]);assert.equal(have(),t.goal);
  assert.deepEqual(T.report('kill',1,{mode},date).finished,[],'announced once');
}
for(const id of['survival:wave','survival:twist']){
  const{date,t}=dayWith(id),event=id.split(':')[1],have=()=>T.daily(date).tasks.find(q=>q.id==t.id).have;
  for(const n of[3,3,5,4,1])T.report(event,n,{mode:'wave'},date);
  assert.equal(have(),5);assert.deepEqual(T.report(event,t.goal,{mode:'wave'},date).finished,[t.text]);
}

// a day counts when all five are done
endless=false;wipe();
let d=T.daily(at(0));
for(const t of d.tasks.slice(0,4))assert.equal(finish(t,at(0)).dayDone,false);
assert.equal(T.daily(at(0)).day,0);assert.equal(T.daily(at(0)).done,4);
assert.deepEqual(finish(d.tasks[4],at(0)),{finished:[d.tasks[4].text],dayDone:true,won:null});
d=T.daily(at(0));assert.ok(d.allDone&&d.done==5&&d.day==1&&d.next==T.LADDER[0]);

// fifteen in a row win the next hero; the count then starts again
wipe();
for(let n=0;n<15;n++){
  assert.equal(T.daily(at(n)).day,n);
  const r=complete(at(n));assert.equal(r.won,n==14?T.LADDER[0]:null);assert.equal(T.daily(at(n)).day,n+1);
}
d=T.daily(at(14));assert.ok(d.day==15&&d.award==T.LADDER[0]&&d.next==T.LADDER[1]);assert.deepEqual(d.won,[T.LADDER[0]]);
assert.ok(T.heroWon(T.LADDER[0])&&!T.heroWon(T.LADDER[1]));
d=T.daily(at(15));assert.ok(d.day==0&&d.award===null&&d.next==T.LADDER[1]);
complete(at(15));assert.equal(T.daily(at(15)).day,1);

// a missed day restarts the fifteen, and heroes stay won
assert.equal(T.daily(at(16)).day,1,'today is still to play');
assert.equal(T.daily(at(17)).day,0,'broken');assert.ok(T.heroWon(T.LADDER[0]));
complete(at(17));assert.equal(T.daily(at(17)).day,1);
wipe();for(let n=0;n<14;n++)complete(at(n));
assert.equal(complete(at(15)).won,null);assert.equal(T.daily(at(15)).day,1);assert.equal(T.daily(at(15)).won.length,0);
// a day half done is a day missed
wipe();complete(at(0));finish(T.daily(at(1)).tasks[0],at(1));assert.equal(T.daily(at(2)).day,0);

// month ends, year ends, leap days and both changes of the clocks
for(const from of[[2026,0,28],[2026,11,28],[2028,1,26],[2026,2,27],[2026,9,23]]){
  wipe();for(let n=0;n<7;n++){complete(at(n,from));assert.equal(T.daily(at(n,from)).day,n+1,at(n,from))}
}

// a clock set back adds nothing
for(const back of[1,2]){
  wipe();complete(at(4));complete(at(5));
  d=T.daily(at(5-back));assert.ok(d.date==at(5)&&d.allDone&&d.day==2,'the day in play stays');
  for(const event of['kill','chest','stage','puzzle'])assert.equal(T.report(event,500,{mode:'story'},at(5-back)).dayDone,false);
  assert.equal(T.daily(at(5)).day,2);complete(at(6));assert.equal(T.daily(at(6)).day,3);
}
// a clock that had been far ahead does not lock the tasks for good, and earns nothing by going back
wipe();complete(at(0));complete(at(400));
d=T.daily(at(1));assert.ok(d.date==at(1)&&!d.allDone&&d.day==0);
assert.equal(saved().last,at(400),'looking changes nothing');
complete(at(1));assert.equal(T.daily(at(1)).day,1);complete(at(2));assert.equal(T.daily(at(2)).day,2);

// after the last hero the tasks go on and nothing more is won
wipe();const got=[];
for(let n=0;n<15*(T.LADDER.length+1);n++){const r=complete(at(n));assert.ok(r.dayDone);if(r.won)got.push(r.won)}
assert.deepEqual(got,T.LADDER);
d=T.daily(at(15*(T.LADDER.length+1)-1));assert.ok(d.next===null&&d.award===null&&d.day==15&&d.won.length==T.LADDER.length);

// a damaged save is no reason to fail
store.set('ew_tasks','{"date":"2026-03-20","list":[{"id":"old:thing:1"}],"won":["'+T.LADDER[0]+'"]}');
assert.equal(T.daily(at(0)).tasks.length,5);assert.ok(T.heroWon(T.LADDER[0]));
store.set('ew_tasks','nonsense');assert.equal(T.daily(at(0)).tasks.length,5);

console.log('Daily tasks: ok');
