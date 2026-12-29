// Stone puzzles. Rules only, so every one can be checked to have an answer.
export const KINDS=['lights','colours','count'];
export const COLOURS=[0xff5a6a,0x4a9dff,0xffd21a],COLOUR_NAMES=['red','blue','gold'];
export const HOW={
  lights:'Light every stone. Stepping on one flips it and the stones beside it.',
  colours:'Make each crystal match its floor. Stepping on one changes it and the next one down.',
  count:'Step on stones to add their numbers. Make the total on the board exactly.'};

// One move on the stone values, without judging it
function turn(kind,v,i){
  const out=[...v],n=v.length;
  if(kind=='lights')for(const k of[i-1,i,i+1])if(k>=0&&k<n)out[k]^=1;
  if(kind=='colours')for(const k of[i,(i+1)%n])out[k]=(out[k]+1)%COLOURS.length;
  return out;
}
const same=(a,b)=>a.every((x,i)=>x==b[i]);
// level 0 to 4 sets the size. Puzzles start from an answer and are scrambled, so one always exists.
export function make(kind,level,rand=Math.random){
  const hard=Math.max(0,Math.min(4,level|0));
  if(kind=='count'){const v=hard<2?[1,2,3]:[1,3,4,5];return{kind,v,total:0,target:(hard<2?7:11)+hard+(rand()*3|0),solved:false}}
  const n=hard<2?3:4,goal=kind=='lights'?Array(n).fill(1):Array.from({length:n},()=>rand()*COLOURS.length|0);
  let v=goal;
  for(let tries=0;tries<40&&same(v,goal);tries++)for(let i=0;i<2+hard+(rand()*3|0);i++)v=turn(kind,v,rand()*n|0);
  if(same(v,goal))v=turn(kind,v,0);
  return{kind,v,goal,solved:false};
}
// Step on stone i. Returns 'solved', 'over' (the count started again), 'turn' or null
export function press(pz,i){
  if(pz.solved||!(i>=0&&i<pz.v.length))return null;
  if(pz.kind=='count'){
    pz.total+=pz.v[i];
    if(pz.total==pz.target){pz.solved=true;return'solved'}
    if(pz.total>pz.target){pz.total=0;return'over'}
    return'turn';
  }
  pz.v=turn(pz.kind,pz.v,i);
  return(pz.solved=same(pz.v,pz.goal))?'solved':'turn';
}
// What the board beside the stones says
export const boardText=pz=>pz.solved?'Solved':pz.kind=='count'?`Make ${pz.target} · now ${pz.total}`:pz.kind=='lights'?'Light them all':'Match each floor';
// Solving a stage's puzzle pays in dust of the chapter's rarity
export const prize=chapter=>({dust:Math.min(3,1+(chapter>>1)),amount:4,iron:2,gem:1,gold:40*(chapter+1)});
