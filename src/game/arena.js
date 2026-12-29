import {decor} from './scenery.js';
// Obstacles inside the survival arenas. Each entry is [x, z, radius]
import {S,BOX,SPH,CYL,CONE,OCT,bake} from './render.js';
export const OBSTACLES={
  crypt:[[-10,-8,1.6],[10,-9,1.6],[-12,10,1.6],[11,10,1.6],[0,-14,2.2],[0,15,2],[-16,-1,1.8],[16,-1,1.8]],
  forest:[[-13,-12,2.4],[-4,-10,1.5],[12,-13,2.2],[15,4,2],[6,12,1.6],[-9,13,2.4],[-15,-2,1.6],[9,-4,1.3]],
  ember:[[-11,-11,2.6],[11,-11,2.6],[-11,12,2.6],[11,12,2.6],[0,-10,1.4],[-15,1,1.6],[15,1,1.6]]};
export function blockArena(map,o,slide){
  for(const[x,z,r]of OBSTACLES[map]||OBSTACLES.crypt){
    const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz),min=r+.5;
    if(d>=min)continue;
    const nx=d?dx/d:1,nz=d?dz/d:0;
    // foes also drift sideways, so they walk around instead of sticking
    o.x=x+nx*min-nz*slide;o.z=z+nz*min+nx*slide;
  }
}
function parts(map){
  const list=[];
  OBSTACLES[map].forEach(([x,z,r],i)=>{
    for(let k=0;k<4;k++){
      const a=i+k*1.57,px=x+Math.cos(a)*r*.5,pz=z+Math.sin(a)*r*.5,h=1+((i+k)%3)*.4;
      if(map=='forest')list.push([CYL,0x5a3a22,px,h*.6,pz,.4,h*1.2,.4],[CONE,0x1f6b3a,px,h*1.5,pz,r*.95,h*1.4,r*.95],[CONE,0x2f8a48,px,h*2.1,pz,r*.65,h*1.1,r*.65]);
      else if(map=='ember')list.push([CONE,k%2?0x1c1416:0x4a2c24,px,h*.8,pz,r*.85,h*1.9,r*.85,0,a,(k-1.5)*.08],[OCT,0xff6a1a,px,.15,pz,.5,.3,.5]);
      else list.push([BOX,0x8d86a8,px,.6,pz,.8,1.2,.35,0,a,0],[SPH,0x8d86a8,px,1.2,pz,.8,.65,.35,0,a,0]);
    }
    if(map=='crypt')list.push([CYL,0x5d5280,x,1.3,z,r*.6,2.6,r*.6],[CYL,0x8c7cb0,x,2.7,z,r*.85,.3,r*.85]);
    else list.push([SPH,map=='forest'?0x276e3c:0x2a1c20,x,0,z,r*1.9,1,r*1.9]);
  });
  return list;
}
// Model scenery: obstacle clusters stay inside their circles, decoration stays outside the arena
function layoutProps(map){
  const out=[],add=(n,x,z,h,r,a=0)=>out.push({n,x,z,h,r,a});
  const PICK={crypt:['pillar_decorated','barrel_large','crates_stacked','rubble_half'],forest:['Tree_1_A_Color1','Tree_2_B_Color1','Tree_3_A_Color1','Rock_1_A_Color1'],ember:['Rock_3_A_Color1','Tree_Bare_1_A_Color1','rubble_large','Rock_3_A_Color1']}[map];
  OBSTACLES[map].forEach(([x,z,r],i)=>{
    add(PICK[map=='crypt'?0:i%3],x,z,map=='crypt'?3:map=='forest'?3.6:2.4,r*(map=='crypt'?.6:.75),i);
    for(let k=0;k<3;k++){const t=i+k*2.1;add(PICK[1+(i+k)%3],x+Math.cos(t)*r*.6,z+Math.sin(t)*r*.6,1.2+k*.25,r*.4,t)}
  });
  for(let t=-22,i=0;t<=22;t+=4,i++){
    const edge=[[t,-24,0],[t,24,0],[-24,t,1.57],[24,t,1.57]];
    edge.forEach(([x,z,a],side)=>{
      const south=side==1;
      if(map=='crypt'){add(south?'barrier_half':i%3?'wall':'wall_broken',x,z,south?1:3,2.1,a);if(!south&&i%4==1)add('banner_red',x*.96,z*.96,2.4,1,a)}
      else if(map=='forest'){add(PICK[(i+side)%3],x,z,south?2.2:4.5,2,i);add('Bush_1_A_Color1',x*.95,z*.95,.9,1,i)}
      else add((i+side)%3?'Rock_3_A_Color1':'Tree_Bare_2_A_Color1',x,z,south?1.4:3.6,2,i);
    });
  }
  if(map=='forest'){for(let i=0;i<60;i++){const t=i*2.4,d=6+(i*11%15);add('Grass_1_A_Color1',Math.cos(t)*d,Math.sin(t)*d,.45,.5,t)}add('tent',-9,-28,3,2.5);add('building_well_blue',9,-28,3,2)}
  if(map=='ember'){for(const[x,n]of[[-18,'mountain_C'],[0,'mountain_A'],[18,'mountain_C']])add(n,x,-33,9,8,x);add('building_destroyed',-29,-8,4,3.5,1.2)}
  return out;
}
const built={};
export function showArena(map){
  for(const k in built)built[k].visible=k==map;
  if(map&&OBSTACLES[map]&&!built[map])S.add(built[map]=decor(layoutProps(map))||bake('arena'+map,()=>parts(map)));
}
