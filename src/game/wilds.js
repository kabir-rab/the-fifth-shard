// Draws an Endless World map: ground that changes from one land to the next, roads, and the scenery that bounds them.
// The map is built in strips as the hero comes near, and strips left behind are thrown away.
import * as THREE from 'three';
import {S,BOX,SPH,CYL,CONE,OCT,DISC,bake,cache,glow,floor,crypt,grass} from './render.js';
import {decor,hasScenery} from './scenery.js';
import {THEMES,HEIGHT} from './story.js';
import {TERRAINS,nearest,mixAt,terrainAt,seeded} from './world.js';

const STRIP=32,STEP=4,THEME={woods:'forest',ember:'ash',barrows:'crypt',frost:'frost'};
const strips=new Map(),colour=new THREE.Color(),other=new THREE.Color();
let map=null,earth=null,doors=[],made=0;

const blend=(M,z,key,into=colour)=>{const m=mixAt(M,z);into.set(TERRAINS[M.terrains[m.a]][key]);if(m.t)into.lerp(other.set(TERRAINS[M.terrains[m.b]][key]),m.t);return into};
function ground(M,z0){
  const P=[],N=[],C=[],U=[],x0=Math.floor((M.bounds.x0-24)/STEP)*STEP,x1=M.bounds.x1+24;
  const put=(x,z)=>{const wave=Math.sin(x*.21+z*.07)*4+Math.sin(x*.047-z*.13)*3;blend(M,z+wave,'ground');const k=1.12+Math.sin(x*.9)*Math.sin(z*.7)*.05;
    P.push(x,0,z);N.push(0,1,0);C.push(colour.r*k,colour.g*k,colour.b*k);U.push(x/6,z/6)};
  for(let x=x0;x<x1;x+=STEP)for(let z=z0;z<z0+STRIP;z+=STEP){put(x,z);put(x,z+STEP);put(x+STEP,z);put(x+STEP,z);put(x,z+STEP);put(x+STEP,z+STEP)}
  const g=new THREE.BufferGeometry();
  for(const[n,v,size]of[['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(n,new THREE.Float32BufferAttribute(v,size));
  g.computeBoundingSphere();
  return g;
}
const hex=(M,z,key,k=1)=>blend(M,z,key).multiplyScalar(k).getHex();
// everything flat or built by hand in this strip: roads, water, bridges, gateways and cave mouths
function built(M,z0){
  const list=[],here=z=>z>=z0&&z<z0+STRIP;
  M.segs.forEach((s,i)=>{const dx=s.bx-s.ax,dz=s.bz-s.az,len=Math.hypot(dx,dz),n=Math.ceil(len/6),turn=Math.atan2(-dz,dx),wide=s.r*1.45;
    for(let k=0;k<n;k++){const t=(k+.5)/n,z=s.az+dz*t;if(here(z))list.push([BOX,hex(M,z,'road',s.lock===undefined?1:.72),s.ax+dx*t,.008+(i%7)*.001,z,len/n+.3,.02,wide,0,turn,0])}
    if(here(s.bz))list.push([DISC,hex(M,s.bz,'road',s.lock===undefined?1:.72),s.bx,.027+(i%5)*.0004,s.bz,wide,wide,1,-Math.PI/2])});
  for(const c of M.circles)if(here(c.z))list.push([DISC,hex(M,c.z,'road',.86),c.x,.016,c.z,c.r*1.7,c.r*1.7,1,-Math.PI/2]);
  for(const r of M.rivers)if(here(r.z)){const x0=M.bounds.x0-20,x1=M.bounds.x1+20;
    list.push([BOX,TERRAINS[r.terrain].edge,(x0+x1)/2,.003,r.z,x1-x0,.02,6]);
    list.push([BOX,0x8a5a30,r.x,.09,r.z,9,.08,7.6]);
    for(let k=-3;k<=3;k++)list.push([BOX,0x6a4020,r.x,.14,r.z+k,9,.04,.12]);
    for(const d of[-4.8,4.8]){list.push([BOX,0x5a3820,r.x+d,1,r.z,.22,.18,7.8]);for(let k=-1;k<=1;k++)list.push([CYL,0x5a3820,r.x+d,.55,r.z+k*3.6,.3,1.1,.3])}}
  M.ribbons.forEach((f,i)=>{for(let z=f.z0;z>f.z1;z-=3){if(!here(z))continue;const x=f.x+Math.sin(z*.17+i)*2.2;if(nearest(M,x,z,true).ex<2.6)continue;
    if(f.terrain=='barrows')list.push([OCT,0x5d5280,x,1,z,3.4,3.6+Math.sin(z),3.6,0,z,0],[OCT,0x8c7cb0,x+1,.4,z+1.4,1.6,1.4,1.6,0,z*2,0]);
    else{list.push([DISC,TERRAINS[f.terrain].edge,x,.018+(z%2)*.001,z,4.6,4.6,1,-Math.PI/2]);
      if(f.terrain=='ember')list.push([OCT,0x2a1c20,x+2.3,.2,z,1,.7,1.2,0,z,0],[DISC,0xffc23a,x,.03,z+1,1.6,1.6,1,-Math.PI/2]);
      else list.push([OCT,f.terrain=='frost'?0xf2f7ff:0x7a8a78,x-2.4,.2,z,1,.6,1,0,z,0])}}});
  M.gates.forEach((g,i)=>{if(!here(g.z))return;const boss=i==2,h=boss?5.2:3.8;
    for(const d of[-7,7])list.push([BOX,0x8d86a8,g.x+d,h/2,g.z,1.3,h,1.3],[CONE,boss?0xb3262e:0xc9a14a,g.x+d,h+.6,g.z,1.6,1.2,1.6]);
    list.push([BOX,0x5a3820,g.x,h-.3,g.z,13,.4,.5]);
    if(boss){for(const d of[-3,0,3])list.push([BOX,0xb3262e,g.x+d,h-1.1,g.z,1.1,1.3,.1],[SPH,0xe8e0cc,g.x+d,h+.2,g.z,.8,.8,.8])}
    else list.push([BOX,0x3ee6c4,g.x,h-.9,g.z,1,.9,.12])});
  for(const c of M.caves)if(here(c.z)){const t=TERRAINS[terrainAt(M,c.z)].road,d=c.side;
    list.push([OCT,0x54485c,c.x+d*1.4,1.2,c.z,5,5,8,0,0,0],[OCT,0x655a70,c.x,.9,c.z-3,3,4,3,0,.6,0],[OCT,0x655a70,c.x,.9,c.z+3,3,4,3,0,1.1,0],[BOX,0x07040c,c.x-d*.4,1.2,c.z,.8,2.6,2.8],[BOX,t,c.x-d*.2,2.8,c.z,1.4,.6,4])}
  if(!hasScenery())for(const h of M.houses)if(here(h.z))list.push([BOX,0xb89a78,h.x,1.2,h.z,3.4,2.4,3,0,h.a,0],[CONE,0x8a3a30,h.x,3.2,h.z,5,1.8,4.6,0,h.a,0],[BOX,0x4a2c18,h.x+Math.sin(h.a)*1.52,.8,h.z+Math.cos(h.a)*1.52,.9,1.6,.1,0,h.a,0]);
  return list;
}
// what grows and lies beside the road. The same strip always comes out the same
function scatter(M,z0){
  const r=seeded(M.seed*31+Math.round(z0)),items=[],list=[],hd=hasScenery();
  if(hd)for(const h of M.houses)if(h.z>=z0&&h.z<z0+STRIP)items.push({n:h.n,x:h.x,z:h.z,h:HEIGHT(h.n),r:2.8,a:h.a});
  const taken=p=>M.houses.some(h=>Math.hypot(h.x-p.x,h.z-p.z)<4.2)||M.caves.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<5.5)||M.rivers.some(q=>Math.abs(q.z-p.z)<4.5)||
    M.ribbons.some(f=>p.z<=f.z0+2&&p.z>=f.z1-2&&Math.abs(p.x-f.x)<5)||M.gates.some(g=>Math.abs(g.z-p.z)<2.5&&Math.abs(g.x-p.x)<9);
  for(let x=M.bounds.x0;x<=M.bounds.x1;x+=3.7)for(let z=z0;z<z0+STRIP;z+=3.7){
    const p={x:x+r()*2.4-1.2,z:z+r()*2.4-1.2},pick=r(),size=r(),turn=r(),ex=nearest(M,p.x,p.z,true).ex;
    if(ex<1||ex>14||ex>7&&turn<.5||taken(p))continue;
    // near a change of land, some of each grow side by side
    const m=mixAt(M,p.z),t=M.terrains[turn<m.t?m.b:m.a];
    if(hd){const th=THEMES[THEME[t]],set=ex>5&&pick<.45?th.far:th.near,n=set[size*set.length|0];items.push({n,x:p.x,z:p.z,h:HEIGHT(n)*(.8+pick*.45),r:ex-.6,a:turn*6.28});continue}
    const h=1+size*1.2;
    if(t=='woods')list.push([CYL,0x5a3a22,p.x,h*.7,p.z,.45,h*1.4,.45],[CONE,0x1f6b3a,p.x,h*1.8,p.z,2.6,h*1.7,2.6],[CONE,0x2f8a48,p.x,h*2.5,p.z,1.8,h*1.4,1.8]);
    else if(t=='frost')list.push([CYL,0x5a3a22,p.x,h*.7,p.z,.45,h*1.4,.45],[CONE,0x3f6a6a,p.x,h*1.8,p.z,2.6,h*1.7,2.6],[CONE,0xf0f6ff,p.x,h*2.5,p.z,1.8,h*1.4,1.8]);
    else if(t=='ember')list.push([CONE,pick<.6?0x1c1416:0x4a2c24,p.x,h*1.2,p.z,1.8,h*2.8,1.8,0,turn*6,pick*.4-.2],[OCT,0xff6a1a,p.x+1.1,.15,p.z+.6,.5,.3,.5]);
    else if(pick<.55)list.push([BOX,0x8d86a8,p.x,.6,p.z,.9,1.2,.3,0,turn*3,0],[SPH,0x8d86a8,p.x,1.2,p.z,.9,.7,.3,0,turn*3,0]);
    else list.push([CYL,0x5d5280,p.x,h*1.2,p.z,.9,h*2.4,.9],[CYL,0x8c7cb0,p.x,h*2.4,p.z,1.4,.3,1.4]);
  }
  return{items,list};
}
function strip(k){
  const M=map,z0=k*STRIP,g=new THREE.Group(),free=[];
  const floorGeo=ground(M,z0);g.add(new THREE.Mesh(floorGeo,earth));free.push(()=>floorGeo.dispose());
  const own=(tag,list)=>{if(!list.length)return;const key='wild'+made+++tag,mesh=bake(key,()=>list);g.add(mesh);free.push(()=>{mesh.geometry.dispose();delete cache[key]})};
  own('flat',built(M,z0));
  const{items,list}=scatter(M,z0);own('props',list);
  const models=decor(items);if(models){g.add(models);free.push(()=>models.children.forEach(m=>m.geometry.dispose()))}
  for(const f of M.ribbons)if(f.terrain=='ember')for(let z=f.z0;z>f.z1;z-=12)if(z>=z0&&z<z0+STRIP)glow(g,0xff5a10,f.x,.6,z,5);
  for(const b of M.gates)if(b.z>=z0&&b.z<z0+STRIP)for(const d of[-7,7])glow(g,0xffa040,b.x+d,3,b.z+1,2.5);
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
  for(const d of doors)S.remove(d.g);doors=[];map=null;
}
export function hideWilds(){
  if(!map)return;clear();floor.visible=true;
}
export function showWilds(at,M,open){
  if(!at||!M)return hideWilds();
  if(!earth){const t=grass.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.needsUpdate=true;earth=new THREE.MeshLambertMaterial({vertexColors:true,map:t})}
  const fresh=M!==map;
  if(fresh){clear();map=M;doors=M.puzzles.filter(p=>p.door).map(barrier)}
  floor.visible=crypt.visible=false;for(const c of S.children)if(c.userData.mapScenery)c.visible=false;
  const sky=TERRAINS[terrainAt(M,at.z)].sky;
  if(fresh)S.fog.color.set(sky);else S.fog.color.lerp(colour.set(sky),.03);
  S.background.copy(S.fog.color);
  for(const d of doors)d.g.visible=!open?.includes(d.id);
  // ahead is north, towards smaller z. One strip a frame, so walking never stops to build
  const kz=Math.floor(at.z/STRIP);
  for(const k of[...strips.keys()])if(k<kz-3||k>kz+2)drop(k);
  for(const k of[kz,kz-1,kz+1,kz-2])if(!strips.has(k)&&k>=Math.floor(M.bounds.z0/STRIP)-1&&k<=Math.floor(M.bounds.z1/STRIP)){strip(k);if(!fresh)break}
}
// The corner map: the paths around the hero and what lies on them
export function drawMini(cv,M,s){
  const x=cv.getContext('2d'),w=cv.width,h=cv.height,k=w/(M.bounds.x1-M.bounds.x0),top=s.z-h*.68/k;
  const X=v=>(v-M.bounds.x0)*k,Y=v=>(v-top)*k,dot=(p,c,r)=>{x.fillStyle=c;x.beginPath();x.arc(X(p.x),Y(p.z),r,0,6.29);x.fill()};
  x.clearRect(0,0,w,h);x.lineCap='round';
  for(const g of M.segs){if(g.lock!==undefined&&!s.open.includes(g.lock))continue;x.strokeStyle='#d8ccff';x.lineWidth=Math.max(2,g.r*k*1.1);x.beginPath();x.moveTo(X(g.ax),Y(g.az));x.lineTo(X(g.bx),Y(g.bz));x.stroke()}
  for(const c of M.circles)dot(c,'#d8ccff',c.r*k*.8);
  M.gates.forEach((g,i)=>{x.fillStyle=i<s.cpn?'#ff5a6a':'#ffd21a';x.fillRect(X(g.x)-7,Y(g.z)-1.5,14,3)});
  if(M.shop)dot(M.shop,'#4a9dff',3);
  for(const c of M.chests)if(!s.opened.includes(c.id)&&c.puzzle===undefined||s.solved.includes(c.puzzle)&&!s.opened.includes(c.id))dot(c,'#ff9a2e',2.5);
  for(const p of M.puzzles)if(!s.solved.includes(p.id)){dot(p,'#1fb59a',4);x.fillStyle='#fff';x.font='bold 7px sans-serif';x.textAlign='center';x.fillText('?',X(p.x),Y(p.z)+2.5)}
  dot(M.arena,'#b3262e',4);
  dot({x:s.x,z:s.z},'#120d24',4.5);dot({x:s.x,z:s.z},'#3dff7a',3);
}
