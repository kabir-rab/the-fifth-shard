// Where things stand on a story road. Kept free of 3D code so every stage can be checked for overlaps.
export const W=5.5; // how far from the middle of the road a hero can walk
export function gap(pts,o){let d=1e9;for(let i=1;i<pts.length;i++){const a=pts[i-1],dx=pts[i].x-a.x,dz=pts[i].z-a.z,t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.z-a.z)*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(o.x-a.x-dx*t,o.z-a.z-dz*t))}return d}

// What one objective puts down
const around=(at,n,from)=>Array.from({length:n},(_,i)=>({x:at.x+Math.cos(i*6.28/n+from)*4.5,z:at.z+Math.sin(i*6.28/n+from)*4.5}));
export function objective(L,type,n,step){
  const at=L.pts[[2,4,6][step]],p=(i,dx=0,dz=0)=>({x:L.pts[i].x+dx,z:L.pts[i].z+dz});
  if(type=='relic')return L.relics[step].slice(0,n);
  if(type=='beacon')return around(at,n,.5);
  if(type=='order')return around(at,n,.8);
  if(type=='smash')return around(at,n,.9);
  if(type=='waves'||type=='defend')return[{x:at.x,z:at.z}];
  if(type=='flee')return[p([3,5,7][step],0,3)];
  if(type=='escort')return[p([1,3,5][step],2),p([3,4,6][step],-2,step==0?4:-3)];
  return[];
}

// Everything that stands still, worked out from the nine road points
export function spots(pts){
  const end=pts[pts.length-1],at=(n,dx,dz=0)=>({x:pts[n].x+dx,z:pts[n].z+dz}),
    relics=[[at(1,8),at(2,-8),at(2,8)],[at(3,-8),at(4,8),at(4,-8,-4)],[at(5,8),at(6,-8),at(6,8,-3)]],
    side=gap(pts,at(6,14))>gap(pts,at(6,-14))?1:-1;
  return{end,relics,side,pockets:[at(2,15,4),at(4,-15,3)],trail:[at(2,8,3),at(2,15,4),at(4,-8,2),at(4,-15,3)],
    puzzle:{...at(6,side*14),side},sign:at(6,side*7,3.5),giver:at(0,-3.5,-3),meet:{x:end.x-7,z:end.z+6},
    fires:[3,5,7].map(k=>at(k,2.5,3)),gates:[3,5,7].map(k=>at(k,0)),traps:[1,5].map(k=>({x:(pts[k].x+pts[k+1].x)/2,z:(pts[k].z+pts[k+1].z)/2})),
    homes:[['building_home_A_blue',-13,3],['building_well_blue',11,6],['tent',12,-2],['building_home_B_blue',-12,11]].map(([n,x,z])=>({n,x:pts[0].x+x,z:pts[0].z+z}))};
}
// Where the pieces of a puzzle stand. count: how many stones or crates, and pads for sorting
export function puzzleSpots(kind,at,count){
  const row=(i,gapX,dz)=>({x:at.x+(i-(count-1)/2)*gapX,z:at.z+dz}),all=Array.from({length:count},(_,i)=>i);
  if(kind=='weights')return{plate:{x:at.x,z:at.z-2.5},pads:[],homes:all.map(i=>row(i,2.4,3)),stones:[]};
  if(kind=='order')return{plate:null,pads:all.map(i=>row(i,3.2,-2)),homes:all.map(i=>row(i,2.8,3)),stones:[]};
  return{plate:null,pads:[],homes:[],stones:all.map(i=>row(i,3.1,0))};
}

// ---------- Stalls ----------
export const STALL=2.4,STALL_ROOM=4.2; // how much ground a stall covers, and the walkable ground around it
// Room wanted between a stall's middle and each thing that stands on the road
export function keepClear(pts,S,goals){
  const list=[],add=(o,r)=>list.push({x:o.x,z:o.z,r});
  goals.forEach(([type,n],step)=>{for(const o of objective({pts,relics:S.relics},type,n,step))add(o,type=='defend'||type=='waves'?9.5:type=='smash'?5:4.5)}); // shrines have a wide ring to stand in
  S.fires.forEach(o=>add(o,5));S.pockets.forEach(o=>add(o,5));S.traps.forEach(o=>add(o,6.5));S.homes.forEach(o=>add(o,5.5));
  add(S.sign,4);add(S.puzzle,9);add(S.giver,8);add(S.meet,8);add(S.end,15);
  for(const g of S.gates)for(const dx of[-6,-3,0,3,6])add({x:g.x+dx,z:g.z},3.6);
  return list;
}
// Beside the road, near the wanted stretch of it, and clear of everything. s counts along the road points
export function placeStalls(pts,clear,wanted){
  const placed=[];
  for(const want of wanted){let best=null;
    for(let s=.6;s<=pts.length-1.4;s+=.1){const i=Math.floor(s),f=s-i,a=pts[i],b=pts[i+1],len=Math.hypot(b.x-a.x,b.z-a.z)||1;
      for(const side of[-1,1])for(let d=6.5;d<=9;d+=.5){
        const o={x:a.x+(b.x-a.x)*f-(b.z-a.z)/len*side*d,z:a.z+(b.z-a.z)*f+(b.x-a.x)/len*side*d};
        if(gap(pts,o)<6.3)continue; // never on another bend of the road
        const room=Math.min(...clear.map(c=>Math.hypot(o.x-c.x,o.z-c.z)-c.r),...placed.map(c=>Math.hypot(o.x-c.x,o.z-c.z)-10));
        const cost=(room<0?1000-room*100:0)+Math.abs(s-want)*6+d;
        if(!best||cost<best.cost)best={x:+o.x.toFixed(2),z:+o.z.toFixed(2),cost,room}}}
    placed.push(best)}
  return placed;
}

export const TUTORIAL_ROAD=[[0,4],[0,-7],[2,-16],[0,-25],[-4,-34],[-2,-43],[3,-52],[2,-61],[0,-71]];
// The tutorial's own things, in the order its lessons use them
export function tutorialSpots(pts){
  const at=(n,dx,dz=0)=>({x:pts[n].x+dx,z:pts[n].z+dz});
  return{goal:at(1,0),fire:at(2,2.5),brazier:at(3,-2,-3),gate:at(4,0),chest:at(4,4.5,-3.5),puzzle:at(5,0),lore:at(6,-3.5),guide:at(pts.length-1,0)};
}
export function tutorialClear(pts){
  const T=tutorialSpots(pts),list=[[T.goal,5],[T.fire,5],[T.brazier,5],[T.chest,5],[T.puzzle,9],[T.lore,5],[T.guide,8]].map(([o,r])=>({x:o.x,z:o.z,r}));
  for(const dx of[-6,-3,0,3,6])list.push({x:T.gate.x+dx,z:T.gate.z,r:3.6});
  return list;
}
