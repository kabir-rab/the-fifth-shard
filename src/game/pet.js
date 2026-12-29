// Companions trot behind their hero and fetch small finds.
import * as THREE from 'three';
import {SPH,CONE,part,glow,shadow} from './render.js';

export const FETCH=4.5,REACH=1.3; // how far it fetches coins, potions and materials, against a hero's own reach

// One small body per companion, built from the same few shapes. 1 Sprite, 2 Drake, 3 Crow, 4 Bear Cub
const eyes=(b,y,z,gap=.1)=>{for(const s of[-1,1])part(b,SPH,0x1a0f10,gap*s,y,z,.07,.09,.07)};
const BUILD={
  1:(b,g)=>{part(b,SPH,0xff8a3d,0,0,0,.5,.44,.62);part(b,SPH,0xffb05a,0,.24,.26,.4,.38,.4);
    for(const s of[-1,1])part(b,CONE,0xff6a1a,.13*s,.52,.22,.14,.26,.14);eyes(b,.28,.44);
    const t=part(b,CONE,0xffd451,0,.14,-.42,.2,.56,.2);t.rotation.x=-2.1;glow(b,0xff8a3d,0,.1,0,1.5);return t},
  2:b=>{part(b,SPH,0xf2b51d,0,0,0,.46,.4,.68);part(b,SPH,0xffc83a,0,.3,.34,.34,.32,.38);part(b,SPH,0xffdb70,0,.24,.54,.2,.16,.22);
    for(const s of[-1,1]){part(b,CONE,0xfff0b0,.1*s,.54,.24,.09,.24,.09);const w=part(b,CONE,0xd9700e,.38*s,.2,-.06,.12,.6,.42);w.rotation.z=-1.15*s}
    eyes(b,.36,.5);const t=part(b,CONE,0xf2b51d,0,.02,-.52,.18,.64,.18);t.rotation.x=-1.8;glow(b,0xffc83a,0,.1,0,1.2);return t},
  3:b=>{part(b,SPH,0x2a2348,0,0,0,.44,.46,.56);part(b,SPH,0x352d5c,0,.32,.2,.34,.34,.34);
    const beak=part(b,CONE,0xffa01a,0,.28,.46,.14,.26,.14);beak.rotation.x=1.57;
    for(const s of[-1,1]){part(b,SPH,0x1d1836,.25*s,.02,-.06,.14,.3,.48);part(b,SPH,0xf3eeff,.09*s,.38,.34,.1,.1,.08);part(b,SPH,0x1a0f10,.09*s,.37,.38,.05,.05,.04);
      const brow=part(b,CONE,0x1d1836,.1*s,.48,.33,.06,.18,.06);brow.rotation.z=1.2*s} // a permanent scowl
    const t=part(b,CONE,0x1d1836,0,.04,-.42,.24,.46,.1);t.rotation.x=-1.9;return t},
  4:b=>{part(b,SPH,0x8a5330,0,0,0,.56,.5,.64);part(b,SPH,0x9a6038,0,.36,.24,.46,.42,.42);part(b,SPH,0xe0b888,0,.29,.44,.22,.18,.16);part(b,SPH,0x1a0f10,0,.33,.52,.08,.07,.06);
    for(const s of[-1,1]){part(b,SPH,0x8a5330,.18*s,.6,.2,.16,.16,.1);part(b,SPH,0x6a3e22,.18*s,-.24,.16,.18,.2,.22)}
    eyes(b,.45,.43,.11);return part(b,SPH,0x6a3e22,0,.06,-.34,.18,.18,.16)}};
export function makePet(kind=1){
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);g.userData.body=b;shadow(g,.6);
  g.userData.tail=(BUILD[kind]||BUILD[1])(b,g);
  return g;
}
// Where it wants to be: just behind and beside its hero
export const heel=p=>({x:p.x-Math.sin(p.r||0)*1.3+Math.cos(p.r||0)*.8,z:p.z-Math.cos(p.r||0)*1.3-Math.sin(p.r||0)*.8});
// how a pet carries itself: trotting, flying up to lead the way, curled up asleep, or dancing
export function movePet(m,at,t,id,mood={}){
  const dx=at.x-m.position.x,dz=at.z-m.position.z,far=Math.hypot(dx,dz),b=m.userData.body;
  if(far>.15)m.rotation.y=Math.atan2(dx,dz);
  const asleep=mood.asleep&&far<.5,hop=Math.abs(Math.sin(t*(far>.3?11:2.5)+id))*(far>.3?.28:.08);
  b.position.y=asleep?.24+Math.sin(t*1.6)*.02:mood.fly?1.7+Math.sin(t*5+id)*.2:mood.cheer?.45+Math.abs(Math.sin(t*9))*.8:.45+hop;
  b.rotation.z=asleep?.55:0;b.rotation.y=mood.cheer?t*11:0;
  m.userData.tail.rotation.z=asleep?0:Math.sin(t*(mood.cheer?18:7)+id)*.5;
  return far;
}
// a few steps from its hero towards whatever it has found
export const lead=(p,to)=>{const dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz)||1,k=Math.min(d,3.8)/d;return{x:p.x+dx*k,z:p.z+dz*k}};
