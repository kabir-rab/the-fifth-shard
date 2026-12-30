// The things under Misc, and the same things lying on the ground: real KayKit models (CC0), some repainted.
// No pack has a gem or a boss core, so those two are built here in the same flat style.
import * as THREE from 'three';
import {hooks} from './render.js';

// which pixels of a pack's texture get repainted, by hue (degrees), saturation and brightness (0 to 1)
const glass=(h,s)=>h>130&&h<215&&s>.3; // a bottle's green glass, not its cork or label
const pot=(h,s,v)=>v>.1&&!(s>.55&&v>.55);
const any=(h,s,v)=>v>0;
const cover=(h,s)=>(h>300||h<15)&&s>.6;
// id: file, new colour, what to repaint, turn and tilt
export const MODELS={
  potion:['bottle_A_labeled_green',0xe8364f,glass],d0:['bottle_A_green',0xd5d9e4,glass],d1:['bottle_B_green',0x3f8cf0,glass],
  d2:['bottle_C_green',0x9b4ae0,glass],d3:['smokebomb',0xff8a2a,pot],iron:['resource_stone',0x8a95a8,any,.65,.38],
  page:['spellbook_open',0x3f7f96,cover,.3,.3]};
const got={};

// Give the picked pixels one colour, keeping each pixel's own shading
export function repaint(d,colour,pick){
  const picked=[],seen=new Array(256).fill(0),lum=i=>d[i]*.3+d[i+1]*.59+d[i+2]*.11;
  for(let i=0;i<d.length;i+=4){
    const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,v=Math.max(r,g,b),c=v-Math.min(r,g,b),
      h=!c?0:60*(v==r?((g-b)/c+6)%6:v==g?(b-r)/c+2:(r-g)/c+4);
    if(pick(h,v?c/v:0,v)){picked.push(i);seen[lum(i)|0]++}
  }
  let ref=0;for(let n=0;ref<255&&(n+=seen[ref])<picked.length/2;)ref++;
  const to=[colour>>16&255,colour>>8&255,colour&255];
  for(const i of picked){const k=lum(i)/(ref||1);d[i]=to[0]*k;d[i+1]=to[1]*k;d[i+2]=to[2]*k} // the array clamps to 0..255
  return d;
}
function skin(map,colour,pick){
  const size=Math.min(512,map.image.width),cv=document.createElement('canvas');cv.width=cv.height=size;
  const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(map.image,0,0,size,size);
  if(pick){const image=x.getImageData(0,0,size,size);repaint(image.data,colour,pick);x.putImageData(image,0,0)}
  const t=new THREE.CanvasTexture(cv);t.flipY=map.flipY;t.encoding=THREE.LinearEncoding;t.wrapS=map.wrapS;t.wrapT=map.wrapT;
  return new THREE.MeshLambertMaterial({map:t});
}
// Turned as it should be seen, centred, and one unit across
function settle(geo,yaw=.5,pitch=.18){
  geo.rotateY(yaw);geo.rotateX(pitch);geo.computeBoundingBox();
  const{min,max}=geo.boundingBox,k=1/Math.max(max.x-min.x,max.y-min.y);
  geo.translate(-(min.x+max.x)/2,-(min.y+max.y)/2,-(min.z+max.z)/2);geo.scale(k,k,k);
  return geo;
}
// All the wanted parts of a loaded file as one geometry and one texture
function gather(gltf,names){
  const pos=[],nor=[],uv=[];let map=null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o=>{
    if(!o.isMesh||names&&!names.test(o.name))return;
    const g=o.geometry.clone();if(!o.isSkinnedMesh)g.applyMatrix4(o.matrixWorld);
    const a=g.attributes,count=g.index?g.index.count:a.position.count;
    for(let i=0;i<count;i++){const j=g.index?g.index.getX(i):i;
      pos.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));nor.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));uv.push(a.uv.getX(j),a.uv.getY(j))}
    map=map||o.material.map;
  });
  if(!map)throw new Error('no parts found');
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  return{geo,map};
}
export function itemJobs(get){
  const from=(id,file,colour,pick,yaw,pitch,names)=>async()=>{const{geo,map}=gather(await get(file),names);got[id]={geo:settle(geo,yaw,pitch),mat:skin(map,colour,pick)}};
  return[...Object.entries(MODELS).map(([id,[file,colour,pick,yaw,pitch]])=>from(id,'items/'+file+'.gltf',colour,pick,yaw,pitch)),
    from('bone','Skeleton_Minion.glb',0,null,.35,.05,/_(Head|Jaw|Eyes)/)];
}

// ---------- the gem and the core: a few flat faces each, as lists of [colour, triangles] ----------
const spindle=(n,r,top,bot,c1,c2,[x,y,z]=[0,0,0],turn=0)=>{
  const ring=[...Array(n)].map((_,i)=>[r*Math.cos(i*2*Math.PI/n+turn)+x,y,r*Math.sin(i*2*Math.PI/n+turn)+z]);
  return ring.flatMap((a,i)=>{const b=ring[(i+1)%n];return[[c1,[a,[x,y+top,z],b]],[c2,[b,[x,y-bot,z],a]]]});
};
// a square-edged hoop facing front (0), side (1) or lying flat (2)
const hoop=(r,w,c,axis,n=10)=>[...Array(n)].flatMap((_,i)=>{
  const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,q=[[r+w,-w],[r+w,w],[r-w,w],[r-w,-w]];
  const p=(t,rr,h)=>{const u=rr*Math.cos(t),v=rr*Math.sin(t);return axis==0?[u,v,h]:axis==1?[h,v,u]:[u,h,v]};
  return q.flatMap(([r1,h1],k)=>{const[r2,h2]=q[(k+1)%4];return[[c,[p(a,r1,h1),p(b,r1,h1),p(b,r2,h2)]],[c,[p(a,r1,h1),p(b,r2,h2),p(a,r2,h2)]]]});
});
const gem=()=>[...spindle(6,.36,.72,.34,0x52d6bd,0x2a8f86),...spindle(5,.15,.34,.1,0x6fe4cc,0x2a8f86,[-.4,-.24,.14]),
  ...spindle(5,.12,.26,.08,0x6fe4cc,0x2a8f86,[.38,-.28,.2],.6),...spindle(7,.62,.1,.16,0x8a8f9e,0x555a6a,[0,-.4,0])];
const core=()=>[...spindle(7,.46,.46,.46,0xd8434f,0x8c2436),...hoop(.55,.055,0x565063,0),...hoop(.55,.055,0x565063,1),...hoop(.57,.06,0xc59a45,2),
  ...[[0,1],[0,-1],[1,0],[-1,0]].flatMap(([x,y])=>{
    const base=[...[-.08,.08].map(z=>[x*.56+y*.1,y*.56+x*.1,z]),...[.08,-.08].map(z=>[x*.56-y*.1,y*.56-x*.1,z])],tip=[x*.84,y*.84,0];
    return base.map((a,i)=>[0x8b8598,[a,base[(i+1)%4],tip]]);
  })];
const BUILT={gem:[gem,.5,.18],core:[core,.4,.18]};
let flat=null;
function build(id){
  const[faces,yaw,pitch]=BUILT[id],pos=[],col=[],c=new THREE.Color();
  for(const[colour,points]of faces()){c.set(colour);for(const p of points){pos.push(...p);col.push(c.r,c.g,c.b)}}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  geo.computeVertexNormals(); // nothing is shared between faces, so they stay crisp
  flat=flat||new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  return got[id]={geo:settle(geo,yaw,pitch),mat:flat};
}
// One unit across. Null until its file has loaded, so the caller can fall back
export function itemModel(id){
  const m=got[id]||(BUILT[id]?build(id):null);
  return m?new THREE.Mesh(m.geo,m.mat):null;
}
hooks.item=itemModel;
