// Scenery from the KayKit Forest, Dungeon and Medieval packs, merged so maps stay fast
import * as THREE from 'three';
import PACKS from './props.json';
import {cfg,hooks} from './render.js';

const props={},materials={};
export function sceneryJobs(get){
  const jobs=[];
  for(const [pack,names] of Object.entries(PACKS))for(const name of names)
    jobs.push(async()=>addProp(pack,name,(await get(`scenery/${pack}/${name}.gltf`)).scene));
  return jobs;
}
function addProp(pack,name,scene){
  const pos=[],nor=[],uv=[];
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);
    const a=g.attributes,count=g.index?g.index.count:a.position.count;
    for(let i=0;i<count;i++){
      const j=g.index?g.index.getX(i):i;
      pos.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));
      nor.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));
      uv.push(a.uv.getX(j),a.uv.getY(j));
    }
    if(!materials[pack]&&o.material.map){
      o.material.map.encoding=THREE.LinearEncoding;
      materials[pack]=new THREE.MeshLambertMaterial({map:o.material.map});
    }
  });
  let minY=1e9,maxY=-1e9,width=0;
  for(let i=0;i<pos.length;i+=3){minY=Math.min(minY,pos[i+1]);maxY=Math.max(maxY,pos[i+1]);width=Math.max(width,Math.abs(pos[i])*2,Math.abs(pos[i+2])*2)}
  if(pos.length)props[name]={pack,pos,nor,uv,minY,height:maxY-minY||1,width:width||1};
}
export const hasScenery=()=>cfg.q!='low'&&Object.keys(props).length>10&&Object.keys(materials).length==3;
hooks.scenery=hasScenery;
// items: {n:name, x, z, h:height, r:largest radius allowed, a:turn}
export function decor(items){
  if(!hasScenery())return null;
  const chunks={};
  for(const item of items){
    const p=props[item.n];
    if(!p)continue;
    let s=item.h/p.height;
    if(item.r&&p.width/2*s>item.r)s=item.r*2/p.width;
    const key=p.pack+'|'+Math.floor(item.z/32),c=chunks[key]||(chunks[key]={pack:p.pack,pos:[],nor:[],uv:[]});
    const cos=Math.cos(item.a||0),sin=Math.sin(item.a||0);
    for(let i=0;i<p.pos.length;i+=3){
      const x=p.pos[i]*s,z=p.pos[i+2]*s,nx=p.nor[i],nz=p.nor[i+2];
      c.pos.push(x*cos+z*sin+item.x,(p.pos[i+1]-p.minY)*s,z*cos-x*sin+item.z);
      c.nor.push(nx*cos+nz*sin,p.nor[i+1],nz*cos-nx*sin);
    }
    for(let i=0;i<p.uv.length;i++)c.uv.push(p.uv[i]);
  }
  const group=new THREE.Group();
  for(const c of Object.values(chunks)){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(c.pos,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(c.nor,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(c.uv,2));
    g.computeBoundingSphere();
    group.add(new THREE.Mesh(g,materials[c.pack]));
  }
  return group;
}
