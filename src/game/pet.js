// Companions trot behind their hero and fetch small finds.
import * as THREE from 'three';
import {BOX,SPH,CONE,part,glow,shadow} from './render.js';

export const FETCH=4.5,REACH=1.3; // how far it fetches coins, potions and materials, against a hero's own reach

// One small body per companion, built from the same few shapes. 1 Sprite, 2 Drake, 3 Crow, 4 Bear Cub, 5 Owl, 6 Mimic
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
    eyes(b,.45,.43,.11);return part(b,SPH,0x6a3e22,0,.06,-.34,.18,.18,.16)},
  5:b=>{const tawny=0xe8b45a,brown=0x8a5a2c,cream=0xfff0cf,orange=0xff8416;
    part(b,SPH,tawny,0,-.02,-.02,.54,.62,.5);part(b,SPH,cream,0,-.07,.11,.38,.44,.3);part(b,SPH,tawny,0,.37,.04,.62,.46,.5);
    for(const s of[-1,1]){ // the face: two big rimmed discs tipped up to the camera, and eyes to fill them
      const up=(c,x,y,z,sx,sy,sz)=>{part(b,SPH,c,x*s,y,z,sx,sy,sz).rotation.x=-.4};
      up(brown,.145,.42,.235,.33,.35,.14);up(cream,.14,.42,.27,.27,.29,.13);
      up(0xffc21a,.13,.438,.322,.18,.19,.07);up(0x1a0f10,.125,.443,.352,.11,.12,.05);up(0xffffff,.105,.482,.368,.04,.04,.02);
      const tuft=part(b,CONE,brown,.23*s,.66,.04,.15,.3,.12);tuft.rotation.z=-.55*s;
      const wing=part(b,SPH,brown,.265*s,-.02,-.07,.19,.5,.42);wing.rotation.set(.35,0,.12*s);
      const tip=part(b,CONE,brown,.2*s,-.2,-.24,.1,.28,.08);tip.rotation.set(-2.45,0,.2*s);
      part(b,SPH,orange,.12*s,-.33,.1,.15,.1,.22)}
    const beak=part(b,CONE,orange,0,.33,.37,.1,.17,.09);beak.rotation.x=2.6;
    for(const[x,y,z]of[[0,.13,-.24],[-.1,.02,-.26],[.1,.02,-.26]])part(b,SPH,brown,x,y,z,.08,.1,.05); // speckled back
    const t=part(b,CONE,brown,0,-.18,-.31,.34,.3,.11);t.rotation.x=1.15;return t}};
// Grabby the Mimic: a little walking chest. Its lid hangs from a hinge at the back, so it can chomp
const WOOD=0x8a4f2a,MAW=0x2a120c,BRASS=0xffc83a,TOOTH=0xfff6e0,PINK=0xff4f7a,TIP=.38,HINGE=[0,.05,-.42];
function mimic(body,g){
  const b=new THREE.Group(),lid=new THREE.Group();b.scale.setScalar(.6);body.add(b);lid.position.set(...HINGE);b.add(lid);
  const tilt=(m,rx,rz=0)=>{m.rotation.set(rx,0,rz);return m},up=(shape,c,x,y,z,sx,sy,sz,rx=0,rz=0)=>tilt(part(lid,shape,c,x,y-HINGE[1],z-HINGE[2],sx,sy,sz),rx,rz);
  part(b,BOX,WOOD,0,-.28,0,1.15,.55,.8);part(b,BOX,MAW,0,0,.02,1.05,.08,.72);
  up(BOX,WOOD,0,.42,-.1,1.15,.34,.8,-TIP);up(BOX,MAW,0,.24,-.04,1.02,.06,.68,-TIP);
  for(const x of[-.4,.4]){part(b,BOX,BRASS,x,-.28,.01,.12,.58,.84);up(BOX,BRASS,x,.43,-.1,.12,.37,.84,-TIP)}
  for(let i=0;i<6;i++){const x=-.4+i*.16;part(b,CONE,TOOTH,x,.1,.37,.11,.17,.08);up(CONE,TOOTH,x,.2,.3,.11,.16,.08,Math.PI-TIP)}
  const tongue=new THREE.Group();b.add(tongue);part(tongue,SPH,PINK,.12,.02,.4,.34,.09,.42);part(tongue,SPH,PINK,.16,-.08,.58,.22,.24,.1);
  part(b,SPH,BRASS,0,-.2,.43,.2,.24,.08);part(b,BOX,MAW,0,-.22,.48,.05,.1,.02);
  const feet=[];
  for(const s of[-1,1]){up(SPH,TOOTH,.24*s,.68,.14,.3,.3,.26);up(SPH,MAW,.23*s,.66,.27,.13,.15,.08);up(CONE,MAW,.25*s,.86,.2,.07,.3,.07,0,1.25*s);
    feet.push(part(b,SPH,MAW,.36*s,-.62,.14,.26,.2,.36))}
  Object.assign(g.userData,{lid,feet});return tongue}
BUILD[6]=mimic;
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
  const{lid,feet}=m.userData;
  b.position.y=asleep?(lid?.28:.24)+Math.sin(t*1.6)*.02:mood.fly?1.7+Math.sin(t*5+id)*.2:mood.cheer?.45+Math.abs(Math.sin(t*9))*.8:.45+hop;
  b.rotation.z=asleep&&!lid?.55:0;b.rotation.y=mood.cheer?t*11:0;
  m.userData.tail.rotation.z=asleep?0:Math.sin(t*(mood.cheer?18:7)+id)*.5;
  if(lid){ // shut tight to sleep, chomping as it trots, a small mutter otherwise
    lid.rotation.x=asleep?.36:Math.max(0,Math.sin(t*(mood.cheer?16:far>.3?11:3)+id))*(far>.3||mood.cheer?.3:.1);
    feet.forEach((f,i)=>f.position.z=.14+(far>.3?Math.sin(t*11+id+i*Math.PI)*.16:0));
  }
  return far;
}
// a few steps from its hero towards whatever it has found
export const lead=(p,to)=>{const dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz)||1,k=Math.min(d,3.8)/d;return{x:p.x+dx*k,z:p.z+dz*k}};
