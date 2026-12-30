// Draws the Endless World: ground that follows the hero and changes colour, and squares of scenery around them.
// Each kind of square is built once and then copied, so walking never stops to build.
import * as THREE from 'three';
import {S,BOX,SPH,CYL,CONE,OCT,bake,part,glow,floor,crypt,stone,grass} from './render.js';
import {decor} from './scenery.js';
import {CHUNK,SPOTS,chunkOf,variantAt,chunkBiome,biomeAt} from './world.js';

const SIZE=96,protos={},live=new Map();
let ground=null,maps=null,shown=false;
const colour=new THREE.Color();
const PROPS={
  forest:['Tree_1_A_Color1','Tree_2_B_Color1','Tree_3_A_Color1','Rock_1_A_Color1','Bush_1_A_Color1','Grass_1_A_Color1'],
  ember:['Rock_3_A_Color1','Tree_Bare_1_A_Color1','rubble_large','Rock_3_A_Color1','rock_single_A','rock_single_A'],
  grave:['pillar_decorated','pillar','Tree_Bare_2_A_Color1','rubble_half','rubble_half','barrel_large'],
  frost:['rock_single_A','Rock_3_A_Color1','Tree_Bare_2_A_Color1','Rock_1_A_Color1','Rock_1_A_Color1','rock_single_A']};
const rand=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
function square(biome,variant){
  const r=rand(17+variant*101+biome.id.length*7+biome.id.charCodeAt(0)),g=new THREE.Group(),names=PROPS[biome.id],items=[],spots=SPOTS[variant];
  spots.forEach(([x,z,rad],i)=>{
    items.push({n:names[(i+variant)%3],x,z,h:biome.id=='forest'?3.8:2.8,r:rad*.8,a:i*2});
    for(let k=0;k<2;k++){const t=i*2+k*3.1;items.push({n:names[3+(i+k)%2],x:x+Math.cos(t)*rad*.6,z:z+Math.sin(t)*rad*.6,h:1+k*.3,r:rad*.45,a:t})}
  });
  // small things underfoot, which can be walked through
  const bits=[];
  for(let i=0;i<22;i++){const x=(r()-.5)*(CHUNK-2),z=(r()-.5)*(CHUNK-2),a=r()*6.28;
    if(biome.id=='forest'){items.push({n:names[5],x,z,h:.45,r:.5,a});if(i%3==0)bits.push([CYL,0xeadfc8,x,.15,z,.12,.3,.12],[SPH,0xff5a6a,x,.32,z,.4,.2,.4])}
    else if(biome.id=='ember')bits.push([OCT,0x2a1c20,x,.1,z,.7,.35,.5,0,a,0]);
    else if(biome.id=='grave'){if(i%3==0)bits.push([BOX,0x8d86a8,x,.45,z,.6,.9,.18,0,a*.2,.08],[CYL,0x8d86a8,x,.9,z,.6,.18,.6,1.57,0,0]);else bits.push([OCT,0xd8d0bc,x,.08,z,.35,.16,.2,0,a,0])}
    else bits.push([SPH,0xf2f7ff,x,.02,z,1.1+r(),.35,.9+r(),0,a,0])}
  const models=decor(items);
  if(models)g.add(models);
  else g.add(bake('wild'+biome.id+variant,()=>spots.flatMap(([x,z,rad])=>
    biome.id=='forest'?[[CYL,0x5a3a22,x,.8,z,.5,1.6,.5],[CONE,0x1f6b3a,x,2,z,rad*1.6,2.2,rad*1.6],[CONE,0x2f8a48,x,3,z,rad*1.1,1.6,rad*1.1]]
    :biome.id=='grave'?[[CYL,0x5d5280,x,1.3,z,rad*.8,2.6,rad*.8],[CYL,0x8c7cb0,x,2.7,z,rad*1.1,.3,rad*1.1]]
    :[[CONE,biome.id=='ember'?0x2c1c20:0xc8d8ea,x,1,z,rad*1.8,2.2,rad*1.8],[OCT,biome.id=='ember'?0xff6a1a:0xffffff,x+rad*.7,.3,z,.6,.6,.6]])));
  if(bits.length)g.add(bake('bits'+biome.id+variant,()=>bits));
  if(biome.id=='ember')for(let i=0;i<3;i++){const x=(r()-.5)*16,z=(r()-.5)*16,d=part(g,CYL,0xff6a1a,x,.02,z,2.2+r(),.03,1.8+r(),1);d.rotation.y=r()*3;glow(g,0xff5a10,x,.4,z,3)}
  if(biome.id=='forest')for(let i=0;i<3;i++)glow(g,0x9dff7a,(r()-.5)*18,1+r(),(r()-.5)*18,.6);
  return g;
}
function begin(){
  if(!ground){
    maps=[grass.clone(),stone.clone()];for(const m of maps){m.wrapS=m.wrapT=THREE.RepeatWrapping;m.repeat.set(16,16);m.needsUpdate=true}
    ground=new THREE.Mesh(new THREE.PlaneGeometry(SIZE,SIZE),new THREE.MeshPhongMaterial({color:0x4f8a46,shininess:8,map:maps[0]}));ground.rotation.x=-Math.PI/2;S.add(ground);
  }
  ground.visible=true;shown=true;
}
export function hideWilds(){
  if(!shown)return;shown=false;ground.visible=false;floor.visible=true;
  for(const m of live.values())S.remove(m);live.clear();
}
export function showWilds(at){
  if(!at)return hideWilds();
  const fresh=!shown;if(fresh)begin();
  floor.visible=crypt.visible=false;for(const c of S.children)if(c.userData.mapScenery)c.visible=false;
  const here=biomeAt(at.x,at.z),m=ground.material,map=maps[here.grass?0:1];
  if(m.map!==map)m.map=map;
  ground.position.set(at.x,0,at.z);map.offset.set(at.x*16/SIZE,-at.z*16/SIZE);
  if(fresh){m.color.set(here.ground);S.fog.color.set(here.sky)}
  else{m.color.lerp(colour.set(here.ground),.04);S.fog.color.lerp(colour.set(here.sky),.04)}
  S.background.copy(S.fog.color);
  const cx=chunkOf(at.x),cz=chunkOf(at.z),want=new Set();
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
    const x=cx+dx,z=cz+dz,id=x+','+z;want.add(id);if(live.has(id))continue;
    const biome=chunkBiome(x,z),v=variantAt(x,z),kind=biome.id+v,proto=protos[kind]||(protos[kind]=square(biome,v)),copy=proto.clone();
    copy.position.set(x*CHUNK,0,z*CHUNK);S.add(copy);live.set(id,copy);
  }
  for(const[id,c]of live)if(!want.has(id)){S.remove(c);live.delete(id)}
}
