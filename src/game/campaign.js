import {decor,hasScenery} from './scenery.js';
// Story campaign data and the props used by its quests
import * as THREE from 'three';
import {BOX,SPH,CYL,CONE,OCT,bake,glow,part,label,hero,LIT} from './render.js';
import {COLOURS} from './puzzles.js';
export const TIP={kill:'Clear the camp beyond the last gate you passed.',relic:'Follow the white beams to the side clearings.',beacon:'Stand beside each brazier until it catches.',smash:'Attack each one until it breaks. Look around the clearing.',flee:'Do not stop. Run for the green light and only fight what blocks you.',order:'Watch the blue flashes, then stand beside the braziers in the same order.',waves:'Stay near the bell and beat each wave. The next toll will not wait for ever.',hunt:'The elite hits hard. Keep moving and use your potion.',defend:'Stay inside the glowing ring. The timer stops if you leave.',escort:'Stay close and they will follow you to the green light.'};
export function thingMesh(o){
  const g=new THREE.Group(),m=(key,list)=>g.add(bake(key,()=>list));
  if(o.type=='gate'){const l=[[BOX,0x5a3820,0,2.3,0,15,.35,.4],[BOX,0x5a3820,0,.8,0,15,.3,.4]];for(let x=-7;x<=7;x+=1)l.push([CYL,0x8d86a8,x,1.4,0,.3,2.8,.3],[CONE,0xc9a14a,x,3,0,.4,.5,.4]);m('gate',l)}
  if(o.type=='stone'){m('stone',[[CYL,0x4a3f66,0,.1,0,2.2,.2,2.2],[CYL,0x8c7cb0,0,.24,0,1.7,.1,1.7],[CYL,0x625580,0,.6,0,.7,.7,.7]]);
    {const c=o.kind=='colours'?COLOURS[o.v]:o.v?0x3ee6c4:0x2a2440;part(g,OCT,c,0,1.4,0,.7,.9,.7,1);if(o.kind=='colours'||o.v)glow(g,c,0,1.4,0,1.8)}
    if(o.kind=='colours')part(g,CYL,COLOURS[o.aim],0,.32,0,1.6,.08,1.6,1)} // the floor shows the colour wanted
  if(o.type=='crate'){m('crate',[[BOX,0x9a6a38,0,.55,0,1.05,1.05,1.05],[BOX,0x5a3820,0,.08,0,1.15,.16,1.15],[BOX,0x5a3820,0,1.04,0,1.15,.16,1.15],[BOX,0x5a3820,-.53,.55,.53,.14,1.1,.14],[BOX,0x5a3820,.53,.55,.53,.14,1.1,.14]]);
    if(o.c!=null){part(g,BOX,COLOURS[o.c],0,.55,0,1.1,.36,1.1,1);part(g,OCT,COLOURS[o.c],0,1.3,0,.4,.45,.4,1)}label(g,o.txt,2);if(o.c==null)g.children.at(-1).scale.multiplyScalar(1.7)} // a weight: big enough to add up at a glance
  if(o.type=='pad'){m('pad',[[CYL,0x4a3f66,0,.05,0,2.3,.1,2.3],[CYL,0x8c7cb0,0,.12,0,1.8,.06,1.8]]);label(g,'Pad '+(o.n+1),.7)}
  if(o.type=='plate'){m('plate',[[CYL,0x3a3150,0,.04,0,5,.08,5],[CYL,0xc9a14a,0,.09,0,4.4,.05,4.4],[CYL,0x625580,0,.13,0,3.9,.05,3.9]]);label(g,'Scales',.8)}
  if(o.type=='stone'||o.type=='crate'){const ring=part(g,new THREE.RingGeometry(.9,1.15,24),0x3ee6c4,0,.4,0,1,1,1,1);ring.rotation.x=-Math.PI/2;ring.visible=false;g.userData.sel=ring}
  if(o.type=='post'){m('post',[[CYL,0x5a3820,0,.8,0,.18,1.6,.18],[BOX,0x7a4a26,0,1.55,0,1.3,.5,.14]]);label(g,'Puzzle nearby',2.4)}
  if(o.type=='fire'){m('fire',[[CYL,0x5a3820,0,.2,0,.25,1.6,.25,0,0,1.57],[CYL,0x5a3820,0,.2,0,.25,1.6,.25,1.57,0,0]]);if(o.on){part(g,CONE,0xffb03a,0,.9,0,.8,1.3,.8,1);glow(g,0xff7a20,0,1,0,3.5)}}
  if(o.type=='beacon'){m('brazier',[[CYL,0x625580,0,.7,0,.35,1.4,.35],[CYL,0xc9a14a,0,1.5,0,1.1,.3,1.1]]);if(o.on){part(g,CONE,0xffb03a,0,2.2,0,.8,1.2,.8,1);glow(g,0xff7a20,0,2.2,0,3)}else if(o.fl){part(g,CONE,0x6fd8ff,0,2.3,0,.9,1.5,.9,1);glow(g,0x6fd8ff,0,2.4,0,4.5)}else glow(g,0xffd21a,0,3,0,.9)}
  if(o.type=='chest'&&!o.on){
    if(hasScenery())g.add(decor([{n:'chest_gold',x:0,z:0,h:1.3,r:1.1}]));
    else m('chest',[[BOX,0x7a4a26,0,.45,0,1.4,.8,.9],[BOX,0xffc83a,0,.9,0,1.5,.2,1],[BOX,0xffc83a,0,.55,.47,.25,.3,.08]]);
    glow(g,0xffc83a,0,1.4,0,2.4);label(g,'Attack to break',2.3);g.userData.hint=g.children[g.children.length-1];g.userData.hint.visible=false}
  if(o.type=='chest'&&o.on)m('wreck',[[BOX,0x5a3820,0,.12,0,1.4,.2,.9],[BOX,0x7a4a26,-.75,.35,0,.15,.6,.8,0,0,.5],[BOX,0x7a4a26,.6,.2,.45,.9,.14,.3,.2,.7,.2],[BOX,0x7a4a26,.3,.3,-.5,1,.5,.14,-.6],[BOX,0xc9a14a,.9,.08,-.2,.12,.1,.8,0,.4,0],[CYL,0xffc83a,-.2,.27,.1,.3,.07,.3],[CYL,0xffc83a,.2,.27,-.15,.3,.07,.3],[CYL,0xffc83a,.95,.06,.55,.3,.07,.3]]);
  if(o.type=='lore'){m('lore',[[CYL,0x625580,0,.5,0,.7,1,.7],[BOX,0xeadfc8,0,1.15,0,.7,.1,.5,.4]]);if(!o.on)glow(g,0x8fe9ff,0,1.6,0,1.6)}
  if(o.type=='shrine'&&o.skin=='bell'){m('bell',[[CYL,0x5a3820,-1.6,2,0,.35,4,.35],[CYL,0x5a3820,1.6,2,0,.35,4,.35],[BOX,0x5a3820,0,4,0,3.8,.35,.4],[CONE,0xc9a14a,0,2.9,0,2,2,2],[SPH,0xc9a14a,0,3.7,0,.8,.8,.8],[SPH,0x6a5020,0,1.8,0,.45,.45,.45]]);glow(g,0xffd040,0,3,0,3)}
  else if(o.type=='shrine'&&o.skin=='well'&&hasScenery()){g.add(decor([{n:'building_well_blue',x:0,z:0,h:2.4,r:1.6}]));glow(g,0x3ee6c4,0,1.8,0,3);const r=part(g,new THREE.RingGeometry(6.6,7,40),0x3ee6c4,0,.1,0,1,1,1,1);r.rotation.x=-Math.PI/2}
  else if(o.type=='shrine'){m('shrine',[[CYL,0x8c7cb0,0,.2,0,2.4,.4,2.4],[OCT,0x3ee6c4,0,1.8,0,1,2,1]]);glow(g,0x3ee6c4,0,1.8,0,4);const r=part(g,new THREE.RingGeometry(6.6,7,40),0x3ee6c4,0,.1,0,1,1,1,1);r.rotation.x=-Math.PI/2}
  if(o.type=='escort'){const v=hero('hooded');v.userData.stroll=true;g.add(v);label(g,o.name||'Follow me',2.6)}
  if(o.type=='villager'){g.add(hero(o.skin));label(g,o.name,2.6)}
  if(o.type=='grave'){m('grave',[[BOX,0x8d86a8,0,.9,-.3,1.1,1.8,.35],[CYL,0x8d86a8,0,1.8,-.3,1.1,.35,1.1,1.57],[BOX,0x2a2036,0,.1,.5,1.3,.2,1.4],[BOX,0x5a3a6a,0,1.2,-.1,.15,.8,.08],[BOX,0x5a3a6a,0,1.35,-.1,.55,.15,.08]]);glow(g,0x7dff9a,0,.6,.5,2.6);label(g,o.fin?o.name:'Break it',2.5)}
  if(o.type=='wall'){const snow=o.skin=='snow',l=[];for(let x=-36;x<=36;x+=2.4){const h=1.6+((x*7.3)%3+3)%3*.5,z=((x*3.1)%2)*.6;
    if(snow)l.push([SPH,0xf0f6ff,x,.6,z,3.4,h*1.4,2.6],[OCT,0xc8d8ea,x+1,h*.8,z+.5,1,1.3,1]);else l.push([CONE,0xff6a1a,x,h*.7,z,2.2,h*1.6,1.6],[CONE,0xffc23a,x+.9,h*.5,z+.5,1.2,h,1])}
    g.add(bake('wall'+o.skin,()=>l,snow?undefined:LIT));for(let x=-30;x<=30;x+=10)glow(g,snow?0xbfe4ff:0xff5a14,x,1.5,.8,snow?4:6)}
  if(o.type=='cage'){const l=[[BOX,0x5a3820,0,.1,0,1.8,.2,1.8],[BOX,0x5a3820,0,2.3,0,1.8,.2,1.8]];for(let i=-2;i<=2;i++)for(const s of[-.85,.85])l.push([CYL,0x8a8f9a,i*.42,1.2,s,.12,2.2,.12],[CYL,0x8a8f9a,s,1.2,i*.42,.12,2.2,.12]);m('cage',l);g.add(hero('hooded'));label(g,'Break the cage',3)}
  if(o.type=='nest'){const l=[[SPH,0x3a2a30,0,.3,0,3.2,1,3.2]];for(let i=0;i<9;i++){const a=i*2.4,d=i<5?.9:.35;l.push([SPH,0xd9c6a0,Math.cos(a)*d,.8+(i<5?0:.5),Math.sin(a)*d,.6,.85,.6])}m('nest',l);glow(g,0xb6ff4a,0,1.3,0,3);label(g,o.name||'Break it',3)}
  if(o.type=='banner'){m('banner',[[CYL,0x5a3820,0,1.7,0,.18,3.4,.18],[BOX,0xb3262e,.6,2.7,0,1.1,1.3,.08],[BOX,0xffc83a,.6,2.7,.06,.35,.35,.05,0,0,.78],[SPH,0xffc83a,0,3.5,0,.35,.35,.35]]);glow(g,0xff3a2a,0,2.6,0,2.2);label(g,'Tear it down',4)}
  if(o.type=='vine'){const l=[];for(let i=0;i<16;i++){const a=i*2.4,d=.3+i*.17;l.push([CYL,i%2?0x2f8a48:0x1f5f30,Math.cos(a)*d,.09,Math.sin(a)*d,.16,1.2,.16,1.57,a*1.7,0],[CONE,0x6fd06a,Math.cos(a)*d,.25,Math.sin(a)*d,.25,.4,.25])}m('vinepatch',l)}
  if(o.type=='lava'){const d=part(g,new THREE.CircleGeometry(1,24),0xff5a14,0,.07,0,1,1,1,1);d.rotation.x=-Math.PI/2;const c=part(g,new THREE.CircleGeometry(.6,18),0xffc23a,0,.09,0,1,1,1,1);c.rotation.x=-Math.PI/2}
  if(o.type=='goal'){glow(g,0x3dff7a,0,1,0,4);part(g,CYL,0x3dff7a,0,3,0,.12,6,.12,1)}
  return g;
}
