// The three stalls and the people who run them. Each is built to be told apart from across the arena.
import * as THREE from 'three';
import {BOX,SPH,CYL,CONE,OCT,TOR,bake,hero,label,glow,part} from './render.js';

const BUILD={
  // green: a striped awning, shelves of bottles and a cauldron
  Apothecary:()=>{const l=[[BOX,0x5a3f2a,0,.5,.8,2.6,1,.6],[BOX,0xcfe8d8,0,1.04,.8,2.8,.1,.75],[CYL,0x262030,1.75,.45,.5,.8,.7,.8],[SPH,0x6dff9a,1.75,.82,.5,.7,.18,.7]];
    for(const x of[-1.3,1.3])l.push([CYL,0x3f5a40,x,1.4,-.4,.14,2.8,.14]);
    for(let i=0;i<7;i++)l.push([BOX,i%2?0xf3eeff:0x3ee6c4,-1.2+i*.4,2.8,0,.4,.14,1.6,.25]);
    for(let i=0;i<5;i++){const x=-1.05+i*.5,c=[0xff3b6b,0x3ee6c4,0xb06cff,0xffd451,0x6dff9a][i];l.push([SPH,c,x,1.27,.8,.28,.32,.28],[CYL,0x9a6a3a,x,1.5,.8,.09,.16,.09])}
    for(let i=0;i<6;i++)l.push([CONE,0x2f8a48,-1.6+(i%3)*.16,.3+(i>2?.3:0),1.1,.24,.5,.24]);return l},
  // orange: a stone furnace and chimney, an anvil and a rack of blades under a dark roof
  Smithy:()=>{const l=[[BOX,0x6a6470,-1.15,.75,-.45,1.2,1.5,.9],[BOX,0x4a444f,-1.15,2.2,-.55,.55,1.5,.55],[BOX,0xff6a1a,-1.15,.6,.03,.7,.5,.08],[BOX,0xffc04a,-1.15,.48,.06,.45,.22,.08],
      [CYL,0x5a3820,.9,.3,.9,.6,.6,.6],[BOX,0x3a3f4a,.9,.75,.9,.95,.26,.42],[CONE,0x3a3f4a,1.55,.75,.9,.26,.45,.26,0,0,-1.57],[BOX,0x5a3820,1.5,1.3,-.5,1,.12,.2]];
    for(let i=0;i<3;i++)l.push([BOX,0xdfe6f5,1.15+i*.35,1.75,-.5,.1,.9,.06],[BOX,0xc9a14a,1.15+i*.35,1.28,-.5,.28,.1,.12]);
    for(const x of[-1.8,1.95])l.push([CYL,0x3a2a1c,x,1.45,-.5,.18,2.9,.18]);
    l.push([BOX,0x33231a,0,3,-.2,4.1,.2,1.5,.3],[BOX,0x8a5a30,0,2.82,.52,4.1,.12,.14]);return l},
  // violet: a round dais, two pillars and an altar ringed with runes
  'Rune Forge':()=>{const l=[[CYL,0x3a2a5c,0,.12,.3,3.4,.24,3.4],[CYL,0x5d4690,0,.3,.3,2.6,.14,2.6],[BOX,0x4a3a70,0,.75,.8,1.3,.8,.7],[BOX,0xb9a8ff,0,1.2,.8,1.6,.12,.9],[TOR,0xb06cff,0,.42,.3,2.3,2.3,.5,1.57]];
    for(const x of[-1.55,1.55])l.push([CYL,0x5d4690,x,1.35,-.35,.36,2.7,.36],[CYL,0xb9a8ff,x,2.75,-.35,.55,.16,.55],[OCT,0xd9b8ff,x,3.2,-.35,.36,.56,.36]);
    for(let i=0;i<6;i++){const a=i*1.047;l.push([BOX,0x8fe9ff,Math.cos(a)*1.45,.4,.3+Math.sin(a)*1.45,.14,.06,.14,0,a])}return l}};

const WHO={Apothecary:['hooded',0x9fe8c0],Smithy:['barbarian',0xd8a078],'Rune Forge':['mage',0x9c88ff]};
export function stall(s){
  const g=new THREE.Group();g.add(bake('stall'+s.n,BUILD[s.n]));
  const[model,tint]=WHO[s.n],v=hero(model);v.position.z=-.1;v.userData.tint?.(tint);g.add(v);
  if(s.n=='Smithy'){part(g,CYL,0x6a4426,.55,.95,.15,.1,.7,.1);part(g,BOX,0x8d93a0,.55,1.35,.15,.42,.24,.26)}
  if(s.n=='Apothecary'){glow(g,0x6dff9a,1.75,1,.5,1.1)}
  if(s.n=='Rune Forge'){part(g,OCT,0xd9b8ff,0,1.75,.8,.34,.5,.34,1);glow(g,0xb06cff,0,1.75,.8,1.7)}
  label(g,s.n,3.7);glow(g,s.c,1.3,2.2,.6,1.4);
  return g;
}
