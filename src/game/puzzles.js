// Puzzles. Rules only, so every one can be checked to have an answer.
// Nothing moves until the player presses a button: walking past a puzzle never changes it.
export const KINDS=['lights','weights','colours','order'];
export const COLOURS=[0xff5a6a,0x4a9dff,0xffd21a,0x4ade6a],COLOUR_NAMES=['Red','Blue','Gold','Green'];
export const TITLES={lights:'Light the stones',colours:'Match the floor',weights:'Weigh the crates',order:'Sort the crates'};
export const HOW={
  lights:'Press a stone to flip it and the stones beside it. Light them all.',
  colours:'Press a stone to change it and the one to its right (the last changes the first). Match each floor.',
  weights:'Carry crates onto the plate. Their numbers must add up to the target exactly.',
  order:'Carry each crate onto a numbered pad so that every clue is true.'};
export const boxes=kind=>kind=='weights'||kind=='order';

const same=(a,b)=>a.length==b.length&&a.every((x,i)=>x==b[i]);
function turn(kind,v,i){
  const out=[...v],n=v.length;
  if(kind=='lights')for(const k of[i-1,i,i+1])if(k>=0&&k<n)out[k]^=1;
  if(kind=='colours')for(const k of[i,(i+1)%n])out[k]=(out[k]+1)%3;
  return out;
}
const shuffle=(list,rand)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=rand()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const orders=n=>n<2?[[0]]:orders(n-1).flatMap(o=>Array.from({length:n},(_,i)=>[...o.slice(0,i),n-1,...o.slice(i)]));

// A clue about which pad each crate is on. at[c] is the pad of colour c, counted from 0
export function holds(c,at){
  const a=at[c.a],b=at[c.b];
  return c.t=='is'?a==c.k:c.t=='not'?a!=c.k:c.t=='end'?a==0||a==at.length-1:c.t=='lt'?a<b:c.t=='by'?Math.abs(a-b)==1:Math.abs(a-b)>1;
}
export function clueText(c){
  const a=COLOUR_NAMES[c.a],b=COLOUR_NAMES[c.b];
  return c.t=='is'?`${a} is on pad ${c.k+1}`:c.t=='not'?`${a} is not on pad ${c.k+1}`:c.t=='end'?`${a} is on an end pad`
    :c.t=='lt'?`${a} is left of ${b}`:c.t=='by'?`${a} is next to ${b}`:`${a} is not next to ${b}`;
}
// Clues that leave exactly one answer, with none to spare. Easy ones may name a pad outright
function clues(sol,easy,rand){
  const n=sol.length,all=[],every=orders(n);
  for(let a=0;a<n;a++){
    all.push({t:'end',a});
    for(let k=0;k<n;k++){all.push({t:'not',a,k});if(easy)all.push({t:'is',a,k})}
    for(let b=0;b<n;b++)if(a!=b)all.push({t:'lt',a,b},{t:'by',a,b},{t:'far',a,b});
  }
  const fits=list=>every.filter(at=>list.every(c=>holds(c,at))).length;
  let picked=[];
  for(const c of shuffle(all.filter(c=>holds(c,sol)),rand)){
    if(fits([...picked,c])<fits(picked))picked.push(c);
    if(fits(picked)==1)break;
  }
  for(const c of[...picked]){const rest=picked.filter(q=>q!=c);if(fits(rest)==1)picked=rest}
  return picked;
}

// level 0 to 4 sets the size. Every puzzle starts from an answer, so one always exists.
export function make(kind,level,rand=Math.random){
  const hard=Math.max(0,Math.min(4,level|0));
  if(kind=='weights'){
    const v=hard<2?[2,3,4,6]:[2,3,5,7,8],take=hard<2?2:3;
    for(;;){const target=shuffle(v,rand).slice(0,take).reduce((a,b)=>a+b);
      if(!v.includes(target))return{kind,v:shuffle(v,rand),target,on:v.map(()=>false),solved:false}}
  }
  if(kind=='order'){
    const n=hard<2?3:4,sol=shuffle([...Array(n).keys()],rand);
    return{kind,n,sol,clues:clues(sol,hard<2,rand),at:Array(n).fill(-1),solved:false};
  }
  const n=hard<2?3:4,goal=kind=='lights'?Array(n).fill(1):Array.from({length:n},()=>rand()*3|0);
  let v=goal;
  for(let tries=0;tries<40&&same(v,goal);tries++)for(let i=0;i<2+hard+(rand()*3|0);i++)v=turn(kind,v,rand()*n|0);
  if(same(v,goal))v=turn(kind,v,0);
  return{kind,v,goal,solved:false};
}
// Press stone i. Returns 'solved', 'turn' or null
export function press(pz,i){
  if(pz.solved||boxes(pz.kind)||!(i>=0&&i<pz.v.length))return null;
  pz.v=turn(pz.kind,pz.v,i);
  return(pz.solved=same(pz.v,pz.goal))?'solved':'turn';
}
export const total=pz=>pz.v.reduce((n,w,i)=>n+(pz.on[i]?w:0),0);
// Put crate i down. spot: true or false for the plate, or a pad number (-1 for the ground)
export function place(pz,i,spot){
  if(pz.solved)return null;
  if(pz.kind=='weights'){pz.on[i]=!!spot;const sum=total(pz);return(pz.solved=sum==pz.target)?'solved':sum>pz.target?'over':'turn'}
  if(pz.kind=='order'){
    if(spot>=0&&pz.at.some((q,c)=>c!=i&&q==spot))return'taken';
    pz.at[i]=spot;
    if(pz.at.some(q=>q<0))return'turn';
    return(pz.solved=pz.clues.every(c=>holds(c,pz.at)))?'solved':'wrong';
  }
  return null;
}
// Fill in the answer (what the owl does). Every puzzle was made from one, so there always is one
export function answer(pz){
  if(pz.kind=='lights'||pz.kind=='colours')pz.v=[...pz.goal];
  if(pz.kind=='weights'){const n=pz.v.length;
    for(let m=1;m<1<<n;m++)if(pz.v.reduce((t,w,i)=>t+(m>>i&1?w:0),0)==pz.target){pz.on=pz.v.map((w,i)=>!!(m>>i&1));break}}
  if(pz.kind=='order')pz.at=[...pz.sol];
  pz.solved=true;return pz;
}
// What the card at the top of the screen says about progress
export function status(pz){
  if(pz.solved)return'Solved';
  if(pz.kind=='lights')return`${pz.v.filter(x=>x).length} of ${pz.v.length} lit`;
  if(pz.kind=='colours')return`${pz.v.filter((x,i)=>x==pz.goal[i]).length} of ${pz.v.length} match`;
  if(pz.kind=='weights')return`Plate: ${total(pz)} · Target: ${pz.target}${total(pz)>pz.target?' · too heavy':''}`;
  const placed=pz.at.filter(q=>q>=0).length;
  return placed==pz.n?'Every crate is down, but a clue is broken':`${placed} of ${pz.n} on pads`;
}
// The first solve of a stage's puzzle pays grandly. Playing the stage again pays a little.
export function prize(chapter,first=true){
  const dust=Math.min(3,1+(chapter>>1));
  return first?{dust,amount:12,iron:6,gem:3,core:1,gold:150*(chapter+1),potions:3,gear:chapter<2?2:3,xp:true}
    :{dust,amount:3,iron:2,gem:0,core:0,gold:40*(chapter+1),potions:0,gear:0,xp:false};
}
