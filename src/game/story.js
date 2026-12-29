import {decor,hasScenery} from './scenery.js';
// Story stages: winding roads, scenery that blocks the way, and quest markers
import * as THREE from 'three';
import {S,BOX,SPH,CYL,CONE,OCT,DISC,bake,tex,floor,crypt,setMap} from './render.js';
// The tutorial's own short road. Story roads come from the level data.
const TUTORIAL={id:'tutorial',road:[[0,4],[0,-7],[2,-16],[0,-25],[-4,-34],[-2,-43],[3,-52],[2,-61],[0,-71]],theme:'forest',seed:5};
export const tutorialLevel=TUTORIAL;
const W=5.5;
// How far a spot is from the road
function gap(pts,o){let d=1e9;for(let i=1;i<pts.length;i++){const a=pts[i-1],dx=pts[i].x-a.x,dz=pts[i].z-a.z,t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.z-a.z)*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(o.x-a.x-dx*t,o.z-a.z-dz*t))}return d}
export function layout(level){
  const pts=level.road.map(([x,z])=>({x,z})),end=pts[pts.length-1],at=(n,dx,dz=0)=>({x:pts[n].x+dx,z:pts[n].z+dz});
  const relics=[[at(1,8),at(2,-8),at(2,8)],[at(3,-8),at(4,8),at(4,-8,-4)],[at(5,8),at(6,-8),at(6,8,-3)]],pockets=[at(2,15,4),at(4,-15,3)],trail=[at(2,8,3),at(2,15,4),at(4,-8,2),at(4,-15,3)],
    side=gap(pts,at(6,14))>gap(pts,at(6,-14))?1:-1,puzzle={...at(6,side*14),side},
    circles=[{...puzzle,r:8},{...at(6,side*7),r:5},{...pts[0],r:8},{...end,r:13},...pts.slice(1,-1).map(p=>({...p,r:7})),...relics.flat().map(p=>({...p,r:5})),...trail.map(p=>({...p,r:5.5}))];
  return{puzzle,sign:at(6,side*4.5,3),pts,circles,relics,pockets,end,start:at(0,0),giver:at(0,-3.5,-3),camps:pts.slice(1,-1),
    entrance:at(pts.length-2,(end.x-pts[pts.length-2].x)*.3,(end.z-pts[pts.length-2].z)*.3),meet:{x:end.x-7,z:end.z+6},shops:[at(2,3.5),at(5,-3.5),at(4,3.5)]};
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
function terrain(level,L){
  const th=THEMES[level.theme],i=th.shape;
  let seed=(level.seed??hash(level.id))*97+13;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647,list=[];
  for(let k=1;k<L.pts.length;k++){const a=L.pts[k-1],b=L.pts[k],dx=b.x-a.x,dz=b.z-a.z;
    list.push([BOX,th.road,(a.x+b.x)/2,.01+k*.001,(a.z+b.z)/2,Math.hypot(dx,dz),.02,6,0,Math.atan2(-dz,dx),0])}
  for(const p of L.pts)list.push([DISC,th.road,p.x,.04,p.z,6,6,1,-Math.PI/2]);
  // a small village beside the start of every road
  const hd=hasScenery(),items=[],homes=[['building_home_A_blue',-13,3],['building_well_blue',11,6],['tent',12,-2],['building_home_B_blue',-12,11]].map(([n,x,z])=>({n,x:L.start.x+x,z:L.start.z+z}));
  if(hd)for(const q of homes){const{ex}=nearest(L,q);if(ex>1)items.push({...q,h:HEIGHT(q.n),r:Math.min(3,ex-.6),a:q.x<0?1.2:-1.2})}
  for(let x=-40;x<=40;x+=3.1)for(let z=18;z>=-152;z-=3.1){
    const p={x:x+rand()*2-1,z:z+rand()*2-1},{ex}=nearest(L,p);if(ex<1||ex>9)continue;
    if(hd){if(homes.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<4))continue;const set=ex>4&&rand()<.4?th.far:th.near,n=set[rand()*set.length|0];items.push({n,x:p.x,z:p.z,h:HEIGHT(n)*(.8+rand()*.45),r:ex-.6,a:rand()*6.28});continue}
    const h=1+rand()*1.2,r=rand();
    if(ex>4&&r<.22){list.push([SPH,[0x4a3f66,0x2f6b3a,0xe6eefa,0x2f5a66,0x2a1c20][i],p.x,0,p.z,5+h,h*2.6,5+h]);continue}
    if(i==0){if(r<.55)list.push([BOX,0x8d86a8,p.x,.6,p.z,.9,1.2,.3,0,r*3,0],[SPH,0x8d86a8,p.x,1.2,p.z,.9,.7,.3,0,r*3,0]);else list.push([CYL,0x5d5280,p.x,h*1.2,p.z,.9,h*2.4,.9],[CYL,0x8c7cb0,p.x,h*2.4,p.z,1.4,.3,1.4])}
    else if(i==1||i==2){const c=i==1?[0x1f6b3a,0x2f8a48]:[0x3f6a6a,0xf0f6ff];list.push([CYL,0x5a3a22,p.x,h*.7,p.z,.45,h*1.4,.45],[CONE,c[0],p.x,h*1.8,p.z,2.6,h*1.7,2.6],[CONE,c[1],p.x,h*2.5,p.z,1.8,h*1.4,1.8])}
    else if(i==3){if(r<.5)list.push([CYL,0x7aa6a8,p.x,h,p.z,.9,h*2,.9,rand()*.3-.15,0,rand()*.3-.15],[OCT,0x7aa6a8,p.x+1,.3,p.z,1,.7,1]);else list.push([DISC,0x1b7aa0,p.x,.06,p.z,3.4,3.4,1,-Math.PI/2],[CONE,0x3f8a5a,p.x,.8,p.z,.3,1.6,.3])}
    else list.push([CONE,r<.6?0x1c1416:0x4a2c24,p.x,h*1.2,p.z,1.8,h*2.8,1.8,0,r*6,r*.4-.2],[OCT,0xff6a1a,p.x+1.1,.15,p.z+.6,.5,.3,.5]);
  }
  const ground=bake('stage'+level.id+(hd?'hd':''),()=>list),g=new THREE.Group();g.add(ground);if(hd)g.add(decor(items));
  return g;
}
// Road colour, fallback shapes, ground and the scenery beside the road
export const THEMES={
  village:{shape:0,road:0x8a7458,ground:'forest',near:['crates_stacked','barrel_large','Tree_1_A_Color1','Bush_1_A_Color1','torch_lit','Rock_1_A_Color1'],far:['building_home_A_blue','building_home_B_blue','building_destroyed','tent','Tree_3_A_Color1']},
  crypt:{shape:0,road:0x8a7fa8,ground:'crypt',near:['pillar','pillar','barrel_large','crates_stacked','rubble_half','torch_lit'],far:['wall_broken','rubble_large','pillar_decorated']},
  forest:{shape:1,road:0x9a7a52,ground:'forest',near:['Tree_1_A_Color1','Tree_2_B_Color1','Tree_3_A_Color1','Tree_4_A_Color1','Bush_1_A_Color1','Rock_1_A_Color1'],far:['Tree_1_A_Color1','Tree_3_A_Color1','hill_single_A']},
  frost:{shape:2,road:0xc8d8ea,ground:'crypt',near:['Tree_Bare_1_A_Color1','Rock_3_A_Color1','rock_single_A','Tree_4_A_Color1'],far:['mountain_A','mountain_B','hill_single_B']},
  water:{shape:3,road:0x5f8f98,ground:'crypt',near:['pillar','shelves','table_long_broken','Rock_1_A_Color1','waterplant_A','waterlily_A'],far:['wall_broken','pillar_decorated']},
  ash:{shape:4,road:0x7a5a50,ground:'crypt',near:['Tree_Bare_1_A_Color1','Tree_Bare_2_A_Color1','Rock_3_A_Color1','banner_red','rubble_half'],far:['mountain_C','building_destroyed','wall_broken']}};
const hash=id=>[...id].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,7);
const HEIGHT=n=>/mountain/.test(n)?6:/Tree_Bare/.test(n)?3.6:/Tree/.test(n)?4:/building_well|tent/.test(n)?2.2:/building/.test(n)?3.8:/pillar|wall/.test(n)?3:/hill|banner|shelves/.test(n)?2.5:/lily/.test(n)?.25:/torch|crates|barrel/.test(n)?1.5:1.1;
const built={};
export function showStage(level){
  const L=layout(level),ground=THEMES[level.theme].ground,grassy=ground=='forest',key=level.id;setMap(ground,level.floor??0x2f4a38);crypt.visible=false;
  floor.scale.set(4,5,1);floor.position.z=-65;const n=grassy?8:6;floor.material.map.repeat.set(n*4,n*5);
  for(const k in built)built[k].visible=false;
  if(!built[key])S.add(built[key]=terrain(level,L));
  built[key].visible=true;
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
