// Draws class set pieces on a hero and in the bag. Each bone gets at most two meshes (lit metal and
// glowing), coloured by vertex, so a full set stays cheap on an old phone. The data is in sets.js.
import * as THREE from 'three';
import {SETS,boneFor} from './sets.js';
import {glow,hooks} from './render.js';

const SHAPE={ball:()=>new THREE.SphereGeometry(.5,12,9),cone:()=>new THREE.ConeGeometry(.5,1,7),box:()=>new THREE.BoxGeometry(1,1,1),
  gem:()=>new THREE.OctahedronGeometry(.5),band:()=>new THREE.CylinderGeometry(.5,.5,1,18,1,true)};
const shapes={},geos={};
let lit=null,shining=null;
const materials=()=>{lit=lit||new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x141008,side:THREE.DoubleSide});shining=shining||new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})};

// Many pieces as one geometry. Glowing ones keep their full colour, shaded a little so their shape still reads
function merge(list){
  const pos=[],nor=[],col=[],c=new THREE.Color();
  for(const[,kind,colour,at,size,turn,shines]of list){
    let base=shapes[kind];if(!base){base=SHAPE[kind]();shapes[kind]=base=base.index?base.toNonIndexed():base}
    const g=new THREE.BufferGeometry();for(const a of['position','normal'])g.setAttribute(a,base.attributes[a].clone());
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),new THREE.Vector3(...size)));
    const p=g.attributes.position,n=g.attributes.normal;c.set(colour);
    for(let i=0;i<p.count;i++){const k=shines?.86+.14*(n.getY(i)*.7+n.getZ(i)*.3):1;
      pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(c.r*k,c.g*k,c.b*k)}
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  return geo;
}
// [bone, mesh] for one slot of a set
function meshes(cls,slot){
  materials();
  const groups={};
  for(const q of SETS[cls].look)if(q[0]==slot){const k=boneFor(q)+','+(q[6]?1:0);(groups[k]||(groups[k]=[])).push(q)}
  return Object.entries(groups).map(([k,list])=>{const[bone,shines]=k.split(','),key=cls+slot+k;
    return[bone,new THREE.Mesh(geos[key]||(geos[key]=merge(list)),+shines?shining:lit)]});
}
// Where a slot's soft light sits (in model units) and how wide it is
const AURA={h:[0,2.35,0,1.3],a:[0,1.2,-.2,1.7],t:[0,.5,.2,1]};
// Puts the worn pieces on a hero. st is the letters of the worn slots; glows are added to d
function wear(m,cls,st,d){
  const u=m.userData,set=SETS[cls],scale=u.unit||.75;
  for(const o of u.setParts||[])o.parent?.remove(o);
  u.setParts=[];
  u.setHat?.(set&&st.includes('h')?set.dark:null);
  if(!set)return;
  for(const slot of st){
    if(slot=='w')continue; // the weapon itself glows
    for(const[bone,mesh]of meshes(cls,slot)){
      if(u.attach)u.attach(bone,mesh);else{mesh.scale.setScalar(scale);m.add(mesh)} // a code-built stand-in has no bones
      u.setParts.push(mesh);
    }
    const[x,y,z,s]=AURA[slot];glow(d,set.col,x*scale,y*scale,z*scale,s);
  }
}
// One piece on its own, about one unit across: lying on the ground, or pictured in the bag
function item(cls,slot){
  const list=SETS[cls].look.filter(q=>q[0]==slot),g=new THREE.Group(),all=new THREE.Group();
  const span=i=>{const lo=Math.min(...list.map(q=>q[3][i]-q[4][i]/2)),hi=Math.max(...list.map(q=>q[3][i]+q[4][i]/2));return[(lo+hi)/2,hi-lo]};
  const[x,w]=span(0),[y,h]=span(1),[z]=span(2),k=1.25/Math.max(w,h);
  for(const[,mesh]of meshes(cls,slot))all.add(mesh);
  all.scale.setScalar(k);all.position.set(-x*k,-y*k,-z*k);g.add(all);g.rotation.set(.12,.4,0);return g;
}
hooks.setwear=wear;
hooks.setItem=item;
