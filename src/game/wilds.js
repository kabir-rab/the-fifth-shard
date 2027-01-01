// Draws an Endless World map: ground that changes from one land to the next, roads, and the scenery that bounds them.
// The map is built in strips as the hero comes near, and strips left behind are thrown away.
import * as THREE from 'three';
import {S,G3,PH,BOX,SPH,CYL,CONE,OCT,DISC,bake,cache,glow,floor,crypt,grass} from './render.js';
import {decor,hasScenery} from './scenery.js';
import {THEMES,HEIGHT} from './story.js';
import {TERRAINS,nearest,mixAt,terrainAt,landId,edge,seeded} from './world.js';

const STRIP=32,STEP=4,THEME={woods:'forest',ember:'ash',barrows:'crypt',frost:'frost'};
const strips=new Map(),QUAD=G3('Plane',1,1);
// Roads and verges are paint on the ground. Pieces stacked at almost the same height flicker on a phone, so paint
// takes no part in the depth test: it is drawn straight after the ground, in the order listed, and all else goes over it
let paint=null;
const colour=new THREE.Color(),other=new THREE.Color();
let map=null,ahead=null,earth=null,doors=[],made=0;
// this map and the one beyond it are drawn as one land
const owner=z=>ahead&&z<edge(ahead)?ahead:map,all=key=>[...map[key],...ahead?ahead[key]:[]];

const blend=(M,z,key,into=colour)=>{const m=mixAt(M,z);into.set(TERRAINS[landId(M,m.a)][key]);if(m.t)into.lerp(other.set(TERRAINS[landId(M,m.b)][key]),m.t);return into};
function ground(z0){
  const P=[],N=[],C=[],U=[],x0=Math.floor((Math.min(map.bounds.x0,ahead.bounds.x0)-24)/STEP)*STEP,x1=Math.max(map.bounds.x1,ahead.bounds.x1)+24;
  const put=(x,z)=>{const wave=Math.sin(x*.21+z*.07)*4+Math.sin(x*.047-z*.13)*3;blend(owner(z),z+wave,'ground');const k=1.12+Math.sin(x*.9)*Math.sin(z*.7)*.05;
    P.push(x,0,z);N.push(0,1,0);C.push(colour.r*k,colour.g*k,colour.b*k);U.push(x/6,z/6)};
  for(let x=x0;x<x1;x+=STEP)for(let z=z0;z<z0+STRIP;z+=STEP){put(x,z);put(x,z+STEP);put(x+STEP,z);put(x+STEP,z);put(x,z+STEP);put(x+STEP,z+STEP)}
  const g=new THREE.BufferGeometry();
  for(const[n,v,size]of[['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(n,new THREE.Float32BufferAttribute(v,size));
  g.computeBoundingSphere();
  return g;
}
const hex=(z,key,k=1)=>blend(owner(z),z,key).multiplyScalar(k).getHex();
// halfway between road and field, so one fades into the other
const verge=(z,k)=>{const M=owner(z);return blend(M,z,'ground',new THREE.Color()).multiplyScalar(1.12).lerp(blend(M,z,'road'),k).getHex()};
// everything flat or built by hand in this strip: roads, water, bridges, gateways and cave mouths
function built(z0){
  const list=[],verges=[],shut=[],plazas=[],roads=[],joints=[],pools=[],lava=[],here=z=>z>=z0&&z<z0+STRIP;
  all('segs').forEach((s,i)=>{const dx=s.bx-s.ax,dz=s.bz-s.az,len=Math.hypot(dx,dz),n=Math.ceil(len/2.5),turn=Math.atan2(-dz,dx),wide=s.r*1.45;
    for(let k=0;k<n;k++){const t=(k+.5)/n,z=s.az+dz*t;if(!here(z))continue;const x=s.ax+dx*t;
      verges.push([QUAD,verge(z,.5),x,.01,z,len/n+.6,wide+2.2,1,-Math.PI/2,0,turn]);
      (s.lock===undefined?roads:shut).push([QUAD,hex(z,'road',s.lock===undefined?1:.72),x,.01,z,len/n+.3,wide,1,-Math.PI/2,0,turn])}
    if(here(s.bz))(s.lock===undefined?joints:shut).push([DISC,hex(s.bz,'road',s.lock===undefined?1:.72),s.bx,.01,s.bz,wide,wide,1,-Math.PI/2])});
  for(const c of all('circles'))if(!c.ghost&&here(c.z)){verges.push([DISC,verge(c.z,.45),c.x,.01,c.z,c.r*1.95,c.r*1.95,1,-Math.PI/2]);plazas.push([DISC,hex(c.z,'road',.86),c.x,.01,c.z,c.r*1.7,c.r*1.7,1,-Math.PI/2])}
  all('ribbons').forEach((f,i)=>{for(let z=f.z0;z>f.z1;z-=3){if(!here(z))continue;const x=f.x+Math.sin(z*.17+i)*2.2;if(nearest(owner(z),x,z,true).ex<2.6)continue;
    if(f.terrain=='barrows')list.push([OCT,0x5d5280,x,1,z,3.4,3.6+Math.sin(z),3.6,0,z,0],[OCT,0x8c7cb0,x+1,.4,z+1.4,1.6,1.4,1.6,0,z*2,0]);
    else{pools.push([DISC,TERRAINS[f.terrain].edge,x,.01,z,4.6,4.6,1,-Math.PI/2]);
      if(f.terrain=='ember'){list.push([OCT,0x2a1c20,x+2.3,.2,z,1,.7,1.2,0,z,0]);lava.push([DISC,0xffc23a,x,.01,z+1,1.6,1.6,1,-Math.PI/2])}
      else list.push([OCT,f.terrain=='frost'?0xf2f7ff:0x7a8a78,x-2.4,.2,z,1,.6,1,0,z,0])}}});
  for(const M2 of[map,ahead])M2?.gates.forEach((g,i)=>{if(!here(g.z))return;const boss=i==2,h=boss?5.2:3.8;
    for(const d of[-7,7])list.push([BOX,0x8d86a8,g.x+d,h/2,g.z,1.3,h,1.3],[CONE,boss?0xb3262e:0xc9a14a,g.x+d,h+.6,g.z,1.6,1.2,1.6]);
    list.push([BOX,0x5a3820,g.x,h-.3,g.z,13,.4,.5]);
    if(boss){for(const d of[-3,0,3])list.push([BOX,0xb3262e,g.x+d,h-1.1,g.z,1.1,1.3,.1],[SPH,0xe8e0cc,g.x+d,h+.2,g.z,.8,.8,.8])}
    else list.push([BOX,0x3ee6c4,g.x,h-.9,g.z,1,.9,.12])});
  for(const c of all('caves'))if(here(c.z)){const t=TERRAINS[terrainAt(owner(c.z),c.z)].road,d=c.side;
    list.push([OCT,0x54485c,c.x+d*1.4,1.2,c.z,5,5,8,0,0,0],[OCT,0x655a70,c.x,.9,c.z-3,3,4,3,0,.6,0],[OCT,0x655a70,c.x,.9,c.z+3,3,4,3,0,1.1,0],[BOX,0x07040c,c.x-d*.4,1.2,c.z,.8,2.6,2.8],[BOX,t,c.x-d*.2,2.8,c.z,1.4,.6,4])}
  if(!hasScenery())for(const h of all('houses'))if(here(h.z))list.push([BOX,0xb89a78,h.x,1.2,h.z,3.4,2.4,3,0,h.a,0],[CONE,0x8a3a30,h.x,3.2,h.z,5,1.8,4.6,0,h.a,0],[BOX,0x4a2c18,h.x+Math.sin(h.a)*1.52,.8,h.z+Math.cos(h.a)*1.52,.9,1.6,.1,0,h.a,0]);
  return{solid:list,verges,road:[...shut,...plazas,...roads,...joints,...pools,...lava]};
}
// what grows and lies beside the road. The same strip always comes out the same
function scatter(z0){
  const r=seeded(owner(z0).seed*31+Math.round(z0)),items=[],list=[],spill=[],hd=hasScenery(),houses=all('houses'),caves=all('caves'),ribbons=all('ribbons'),gates=all('gates');
  if(hd)for(const h of houses)if(h.z>=z0&&h.z<z0+STRIP)items.push({n:h.n,x:h.x,z:h.z,h:HEIGHT(h.n),r:2.8,a:h.a});
  const taken=p=>houses.some(h=>Math.hypot(h.x-p.x,h.z-p.z)<4.2)||caves.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<5.5)||
    ribbons.some(f=>p.z<=f.z0+2&&p.z>=f.z1-2&&Math.abs(p.x-f.x)<5)||gates.some(g=>Math.abs(g.z-p.z)<2.5&&Math.abs(g.x-p.x)<9);
  // patches of the road spill out into the field, thinning as they go
  for(const s of all('segs')){const dx=s.bx-s.ax,dz=s.bz-s.az,len=Math.hypot(dx,dz)||1,w=s.r*.72;
    for(let d=1;d<len;d+=2.6){const t=d/len,z=s.az+dz*t;if(z<z0||z>=z0+STRIP)continue;
      for(const side of[-1,1]){const out=w+.5+r()*r()*2.6,size=2.1-(out-w)*.5,x=s.ax+dx*t-dz/len*side*out,pz=z+dx/len*side*out;
        if(nearest(owner(pz),x,pz,true).ex>-1.2)spill.push([DISC,verge(pz,.35+r()*.4),x,.01,pz,size,size,1,-Math.PI/2])}}}
  const west=Math.min(map.bounds.x0,ahead.bounds.x0),east=Math.max(map.bounds.x1,ahead.bounds.x1);
  for(let x=west;x<=east;x+=3.7)for(let z=z0;z<z0+STRIP;z+=3.7){
    const p={x:x+r()*2.4-1.2,z:z+r()*2.4-1.2},pick=r(),size=r(),turn=r(),M=owner(p.z),ex=nearest(M,p.x,p.z,true).ex;
    if(ex<1||ex>14||ex>7&&turn<.5||taken(p))continue;
    // near a change of land, some of each grow side by side
    const m=mixAt(M,p.z),t=landId(M,turn<m.t?m.b:m.a);
    if(hd){const th=THEMES[THEME[t]],set=ex>5&&pick<.45?th.far:th.near,n=set[size*set.length|0];items.push({n,x:p.x,z:p.z,h:HEIGHT(n)*(.8+pick*.45),r:ex-.6,a:turn*6.28});continue}
    const h=1+size*1.2;
    if(t=='woods')list.push([CYL,0x5a3a22,p.x,h*.7,p.z,.45,h*1.4,.45],[CONE,0x1f6b3a,p.x,h*1.8,p.z,2.6,h*1.7,2.6],[CONE,0x2f8a48,p.x,h*2.5,p.z,1.8,h*1.4,1.8]);
    else if(t=='frost')list.push([CYL,0x5a3a22,p.x,h*.7,p.z,.45,h*1.4,.45],[CONE,0x3f6a6a,p.x,h*1.8,p.z,2.6,h*1.7,2.6],[CONE,0xf0f6ff,p.x,h*2.5,p.z,1.8,h*1.4,1.8]);
    else if(t=='ember')list.push([CONE,pick<.6?0x1c1416:0x4a2c24,p.x,h*1.2,p.z,1.8,h*2.8,1.8,0,turn*6,pick*.4-.2],[OCT,0xff6a1a,p.x+1.1,.15,p.z+.6,.5,.3,.5]);
    else if(pick<.55)list.push([BOX,0x8d86a8,p.x,.6,p.z,.9,1.2,.3,0,turn*3,0],[SPH,0x8d86a8,p.x,1.2,p.z,.9,.7,.3,0,turn*3,0]);
    else list.push([CYL,0x5d5280,p.x,h*1.2,p.z,.9,h*2.4,.9],[CYL,0x8c7cb0,p.x,h*2.4,p.z,1.4,.3,1.4]);
  }
  return{items,list,spill};
}
function strip(k){
  const z0=k*STRIP,g=new THREE.Group(),free=[];
  const floorGeo=ground(z0);const floorMesh=new THREE.Mesh(floorGeo,earth);floorMesh.renderOrder=-3;g.add(floorMesh);free.push(()=>floorGeo.dispose());
  const own=(tag,list,order=0,mat)=>{if(!list.length)return;const key='wild'+made+++tag,mesh=bake(key,()=>list,mat);mesh.renderOrder=order;g.add(mesh);free.push(()=>{mesh.geometry.dispose();delete cache[key]})};
  const{solid,verges,road}=built(z0),{items,list,spill}=scatter(z0);
  if(!paint){paint=PH.clone();paint.depthTest=paint.depthWrite=false}
  own('verge',[...verges,...spill],-2,paint);own('road',road,-1,paint);
  own('flat',solid);own('props',list);
  const models=decor(items);if(models){g.add(models);free.push(()=>models.children.forEach(m=>m.geometry.dispose()))}
  for(const f of all('ribbons'))if(f.terrain=='ember')for(let z=f.z0;z>f.z1;z-=12)if(z>=z0&&z<z0+STRIP)glow(g,0xff5a10,f.x,.6,z,5);
  for(const b of all('gates'))if(b.z>=z0&&b.z<z0+STRIP)for(const d of[-7,7])glow(g,0xffa040,b.x+d,3,b.z+1,2.5);
  S.add(g);strips.set(k,{g,free});
}
function drop(k){const s=strips.get(k);S.remove(s.g);for(const f of s.free)f();strips.delete(k)}
// rocks and logs across a shortcut until its puzzle is solved
function barrier(p){
  const g=new THREE.Group();g.add(bake('wildbar',()=>[[OCT,0x6b6288,-2.6,.9,0,2.4,2.4,2],[OCT,0x8d86a8,2.4,.8,.2,2.2,2,2],[CYL,0x5a3820,0,.9,0,.6,7,.6,0,0,1.5],[CYL,0x7a4a26,.2,1.6,.3,.5,6.4,.5,0,0,1.65],[OCT,0x8d86a8,0,.5,.8,1.6,1.4,1.4]]));
  g.position.set(p.door.x,0,p.door.z);S.add(g);return{id:p.id,g};
}
function clear(){
  for(const k of[...strips.keys()])drop(k);
  for(const d of doors)S.remove(d.g);doors=[];map=ahead=null;
}
export function hideWilds(){
  if(!map)return;clear();floor.visible=true;
}
export function showWilds(at,M,open,next){
  if(!at||!M)return hideWilds();
  if(!earth){const t=grass.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.needsUpdate=true;earth=new THREE.MeshLambertMaterial({vertexColors:true,map:t})}
  const fresh=M!==map;
  // walking on into the map already in view keeps the land that is drawn; anything else starts again
  if(fresh){const onward=map&&M===ahead;if(!onward)clear();for(const d of doors)S.remove(d.g);map=M;ahead=next;doors=M.puzzles.filter(p=>p.door).map(barrier)}
  floor.visible=crypt.visible=false;for(const c of S.children)if(c.userData.mapScenery)c.visible=false;
  const sky=TERRAINS[terrainAt(M,at.z)].sky;
  if(fresh&&!strips.size)S.fog.color.set(sky);else S.fog.color.lerp(colour.set(sky),.03);
  S.background.copy(S.fog.color);
  for(const d of doors)d.g.visible=!open?.includes(d.id);
  // ahead is north, towards smaller z. One strip a frame, so walking never stops to build
  const kz=Math.floor(at.z/STRIP);
  for(const k of[...strips.keys()])if(k<kz-3||k>kz+2)drop(k);
  const first=!strips.size;
  for(const k of[kz,kz-1,kz+1,kz-2])if(!strips.has(k)&&k>=Math.floor((ahead||M).bounds.z0/STRIP)-1&&k<=Math.floor(M.bounds.z1/STRIP)){strip(k);if(!first)break}
}
// The corner map: the paths around the hero, the foes, and whatever is still left to do
export function drawMini(cv,M,s){
  const x=cv.getContext('2d'),w=cv.width/2,h=cv.height/2,k=w/(M.bounds.x1-M.bounds.x0),top=s.z-h*.68/k;
  const X=v=>(v-M.bounds.x0)*k,Y=v=>(v-top)*k,dot=(p,c,r)=>{x.fillStyle=c;x.beginPath();x.arc(X(p.x),Y(p.z),r,0,6.29);x.fill()};
  // a sign: a coloured badge with a mark on it
  const sign=(p,c,mark)=>{dot(p,'#120d24',5.5);dot(p,c,4.5);x.fillStyle='#fff';x.font='bold 7.5px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(mark,X(p.x),Y(p.z)+.5)};
  const chest=p=>{const cx=X(p.x),cy=Y(p.z);x.fillStyle='#120d24';x.fillRect(cx-5,cy-4.5,10,9);x.fillStyle='#ffb020';x.fillRect(cx-4,cy-3.5,8,7);x.fillStyle='#5a3000';x.fillRect(cx-4,cy-1,8,1);x.fillRect(cx-1,cy-1.5,2,3)};
  x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,w,h);x.lineCap='round';
  for(const g of M.segs){if(g.lock!==undefined&&!s.open.includes(g.lock))continue;x.strokeStyle='#d8ccff';x.lineWidth=Math.max(2,g.r*k*1.1);x.beginPath();x.moveTo(X(g.ax),Y(g.az));x.lineTo(X(g.bx),Y(g.bz));x.stroke()}
  for(const c of M.circles)if(!c.ghost)dot(c,'#d8ccff',c.r*k*.8);
  M.gates.forEach((g,i)=>{x.fillStyle=i<s.cpn?'#3dbb6a':'#ffd21a';x.fillRect(X(g.x)-7,Y(g.z)-1.5,14,3)});
  // groups not met yet, as long as one of them is still standing
  M.groups.forEach(g=>{if(!s.live[g.id]&&(s.dead[g.id]|0)!=(1<<g.foes.length)-1)dot(g,'#b3262ecc',2)});
  if(M.shop)sign(M.shop,'#3a7de0','$');
  for(const c of M.chests)if(!s.opened.includes(c.id)&&(c.puzzle===undefined||s.solved.includes(c.puzzle)))chest(c);
  for(const p of M.puzzles)if(!s.solved.includes(p.id))sign(p,'#159a85','?');
  sign(M.arena,'#b3262e','!');
  for(const d of s.sets)sign(d,'#b040d0','\u2605');
  for(const e of s.foes){dot(e,'#120d24',e.boss?5:e.elite?3.6:2.6);dot(e,e.boss?'#ff2a2a':e.elite?'#ff9020':'#ff4a4a',e.boss?4:e.elite?2.8:1.9)}
  dot({x:s.x,z:s.z},'#120d24',4.5);dot({x:s.x,z:s.z},'#3dff7a',3);
}
