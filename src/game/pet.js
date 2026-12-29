// The Ember Sprite: a companion for finishing Heroic mode. It trots behind its hero and fetches small finds.
import * as THREE from 'three';
import {SPH,CONE,part,glow,shadow} from './render.js';

export const FETCH=4.5,REACH=1.3; // how far it fetches coins, potions and materials, against a hero's own reach

export function makePet(){
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);g.userData.body=b;shadow(g,.6);
  part(b,SPH,0xff8a3d,0,0,0,.5,.44,.62);part(b,SPH,0xffb05a,0,.24,.26,.4,.38,.4);
  for(const s of[-1,1]){part(b,CONE,0xff6a1a,.13*s,.52,.22,.14,.26,.14);part(b,SPH,0x1a0f10,.1*s,.28,.44,.07,.09,.07)}
  const tail=part(b,CONE,0xffd451,0,.14,-.42,.2,.56,.2);tail.rotation.x=-2.1;g.userData.tail=tail;
  glow(b,0xff8a3d,0,.1,0,1.5);
  return g;
}
// Where it wants to be: just behind and beside its hero
export const heel=p=>({x:p.x-Math.sin(p.r||0)*1.3+Math.cos(p.r||0)*.8,z:p.z-Math.cos(p.r||0)*1.3-Math.sin(p.r||0)*.8});
export function movePet(m,at,t,id){
  const dx=at.x-m.position.x,dz=at.z-m.position.z,far=Math.hypot(dx,dz);
  if(far>.15)m.rotation.y=Math.atan2(dx,dz);
  m.userData.body.position.y=.45+Math.abs(Math.sin(t*(far>.3?11:2.5)+id))*(far>.3?.28:.08);
  m.userData.tail.rotation.z=Math.sin(t*7+id)*.5;
}
