// Story stages: winding roads, scenery that blocks the way, and quest markers
import * as THREE from 'three';
import {S,BOX,SPH,CYL,CONE,OCT,DISC,bake,tex,floor,crypt,setMap} from './render.js';
const R={ // waypoints from the start to the boss, always heading forward
  paths:[
    [[0,4],[0,-16],[15,-28],[16,-46],[-2,-56],[-17,-68],[-12,-88],[4,-98],[2,-124]],
    [[0,4],[-14,-12],[-18,-32],[-2,-42],[16,-50],[20,-72],[2,-82],[-14,-96],[-6,-124]],
    [[0,4],[12,-10],[-10,-28],[-14,-48],[10,-58],[14,-78],[-8,-88],[-10,-108],[8,-128]],
    [[0,4],[-4,-20],[-24,-28],[-24,-52],[0,-56],[22,-64],[20,-90],[-2,-96],[0,-128]],
    [[0,4],[18,-8],[18,-32],[-4,-36],[-20,-52],[-4,-70],[20,-78],[10,-102],[0,-132]]]};
export const HINT=['Dead things wait in the clearings along the road. Walk up to draw them out, and use abilities on groups.',
  'Each lantern sits in a small clearing just off the road. Look for the white beams.',
  'Raiders camp all along the pass. Fight one camp at a time so you are not surrounded.',
  'The pages lie in side clearings beside the road. Follow the white beams of light.',
  'The royal guard holds every bend. Drink a potion early and visit the Smithy.'];
const W=5.5;
export function layout(i){
  const pts=R.paths[i].map(([x,z])=>({x,z})),end=pts[pts.length-1],at=(n,dx,dz=0)=>({x:pts[n].x+dx,z:pts[n].z+dz});
  const relics=[1,3,4,6,7].map((n,k)=>at(n,k%2?-8:8)),
    circles=[{...pts[0],r:8},{...end,r:13},...pts.slice(1,-1).map(p=>({...p,r:7})),...relics.map(p=>({...p,r:5}))];
  return{pts,circles,relics,end,start:at(0,0),giver:at(0,-3.5,-3),camps:pts.slice(1,-1),
    entrance:at(pts.length-2,(end.x-pts[pts.length-2].x)*.3,(end.z-pts[pts.length-2].z)*.3),meet:{x:end.x-7,z:end.z+6},shops:[at(2,3.5),at(5,-3.5)]};
}
// How far outside the walkable area a point is, and the nearest safe spot
function nearest(L,o){
  let best=null,ex=1e9;
  const test=(cx,cz,r)=>{const d=Math.hypot(o.x-cx,o.z-cz),e=d-r;if(e<ex){ex=e;best={x:cx+(o.x-cx)/(d||1)*(r-.05),z:cz+(o.z-cz)/(d||1)*(r-.05)}}};
  for(let i=1;i<L.pts.length;i++){const a=L.pts[i-1],b=L.pts[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.z-a.z)*dz)/(dx*dx+dz*dz)));test(a.x+dx*t,a.z+dz*t,W)}
  for(const c of L.circles)test(c.x,c.z,c.r);
  return{ex,best};
}
export function keepOnRoad(L,o){const n=nearest(L,o);if(n.ex>0){o.x=n.best.x;o.z=n.best.z}}
const ROAD=[0x8a7fa8,0x9a7a52,0xc8d8ea,0x5f8f98,0x7a5a50];
function terrain(i,L){
  let seed=i*97+13;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647,list=[];
  for(let k=1;k<L.pts.length;k++){const a=L.pts[k-1],b=L.pts[k],dx=b.x-a.x,dz=b.z-a.z;
    list.push([BOX,ROAD[i],(a.x+b.x)/2,.01+k*.001,(a.z+b.z)/2,Math.hypot(dx,dz),.02,6,0,Math.atan2(-dz,dx),0])}
  for(const p of L.pts)list.push([DISC,ROAD[i],p.x,.04,p.z,6,6,1,-Math.PI/2]);
  for(let x=-40;x<=40;x+=3.1)for(let z=18;z>=-152;z-=3.1){
    const p={x:x+rand()*2-1,z:z+rand()*2-1},{ex}=nearest(L,p);if(ex<1||ex>9)continue;
    const h=1+rand()*1.2,r=rand();
    if(ex>4&&r<.22){list.push([SPH,[0x4a3f66,0x2f6b3a,0xe6eefa,0x2f5a66,0x2a1c20][i],p.x,0,p.z,5+h,h*2.6,5+h]);continue}
    if(i==0){if(r<.55)list.push([BOX,0x8d86a8,p.x,.6,p.z,.9,1.2,.3,0,r*3,0],[SPH,0x8d86a8,p.x,1.2,p.z,.9,.7,.3,0,r*3,0]);else list.push([CYL,0x5d5280,p.x,h*1.2,p.z,.9,h*2.4,.9],[CYL,0x8c7cb0,p.x,h*2.4,p.z,1.4,.3,1.4])}
    else if(i==1||i==2){const c=i==1?[0x1f6b3a,0x2f8a48]:[0x3f6a6a,0xf0f6ff];list.push([CYL,0x5a3a22,p.x,h*.7,p.z,.45,h*1.4,.45],[CONE,c[0],p.x,h*1.8,p.z,2.6,h*1.7,2.6],[CONE,c[1],p.x,h*2.5,p.z,1.8,h*1.4,1.8])}
    else if(i==3){if(r<.5)list.push([CYL,0x7aa6a8,p.x,h,p.z,.9,h*2,.9,rand()*.3-.15,0,rand()*.3-.15],[OCT,0x7aa6a8,p.x+1,.3,p.z,1,.7,1]);else list.push([DISC,0x1b7aa0,p.x,.06,p.z,3.4,3.4,1,-Math.PI/2],[CONE,0x3f8a5a,p.x,.8,p.z,.3,1.6,.3])}
    else list.push([CONE,r<.6?0x1c1416:0x4a2c24,p.x,h*1.2,p.z,1.8,h*2.8,1.8,0,r*6,r*.4-.2],[OCT,0xff6a1a,p.x+1.1,.15,p.z+.6,.5,.3,.5]);
  }
  return bake('stage'+i,()=>list);
}
const built={};let grassy=false;
export function showStage(i,tint){
  const L=layout(i);grassy=i==1;setMap(grassy?'forest':'crypt',tint);crypt.visible=false;
  floor.scale.set(4,5,1);floor.position.z=-65;const n=grassy?8:6;floor.material.map.repeat.set(n*4,n*5);
  for(const k in built)built[k].visible=false;
  if(!built[i])S.add(built[i]=terrain(i,L));
  built[i].visible=true;
  for(const c of S.children)if(c.userData.mapScenery)c.visible=false;
  return L;
}
export function hideStage(){
  for(const k in built)built[k].visible=false;
  floor.scale.set(1,1,1);floor.position.z=0;const m=floor.material.map;m.repeat.set(m.image.width==128?8:6,m.image.width==128?8:6);
}
// Yellow ! = quest waiting, silver ? = in progress, green tick = complete
const LOOK={talk:['!','#ffd21a'],quest:['?','#d5dbe6'],boss:['✓','#3dff7a'],done:['✓','#3dff7a']},marks={};
export function marker(npc,phase){
  let s=npc.userData.mark;
  if(!s){s=npc.userData.mark=new THREE.Sprite();s.scale.set(1.4,1.4,1);npc.add(s)}
  if(!marks[phase]){const[ch,c]=LOOK[phase];marks[phase]=new THREE.SpriteMaterial({depthTest:false,map:tex(128,128,x=>{x.font='900 110px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#120d24';x.strokeText(ch,64,68);x.fillStyle=c;x.fillText(ch,64,68)},true)})}
  s.material=marks[phase];s.position.y=3.5+Math.sin(performance.now()/250)*.2;
}
