import {decor,hasScenery} from './scenery.js';
// Story campaign data and the props used by its quests
import * as THREE from 'three';
import {BOX,SPH,CYL,CONE,OCT,bake,glow,part,label,hero} from './render.js';
// Three quests per stage: [type, amount, text]
export const CHAIN=[
  [['kill',8,'Put the restless dead to rest'],['beacon',3,'Light the crypt braziers'],['hunt',1,'Hunt the Bone Warden']],
  [['relic',3,'Recover the lanterns'],['escort',1,'Lead the lost scout to safety'],['defend',25,'Hold the old shrine']],
  [['hunt',1,'Take the gate key from the Raider Captain'],['kill',12,'Break the raider line'],['beacon',3,'Light the signal fires']],
  [['relic',3,'Find the drowned pages'],['defend',30,'Guard the reading stone'],['hunt',1,'Slay the Tide Keeper']],
  [['escort',1,'Escort the Ember bearer'],['beacon',4,'Kindle the royal braziers'],['hunt',1,'Defeat the Ash Champion']]];
export const ELITE=['Bone Warden','Thorn Alpha','Raider Captain','Tide Keeper','Ash Champion'];
export const TIP={kill:'Clear the camp beyond the last gate you passed.',relic:'Follow the white beams to the side clearings.',beacon:'Stand beside each brazier until it catches.',hunt:'The elite hits hard. Keep moving and use your potion.',defend:'Stay inside the glowing ring. The timer stops if you leave.',escort:'Stay close and they will follow you to the green light.'};
export const LORE=['"The Ember was not stolen. It was given away, one shard at a time."','"Perrin\'s lanterns once guided the King home from war."','"Brannoc forged the King\'s crown, and has regretted it ever since."','"The fifth shard does not rest in a vault. It beats inside him."','"He was a good king, until he feared the dark more than he loved his people."'];
// [question, safe option, risky option]
export const CHOICE=[['A wounded villager calls out near a supply cart.','Help the villager','Loot the cart'],['A wolf is caught in a raider snare.','Free the wolf','Take the snare bait'],['A raider offers to surrender.','Let him go','Demand his hoard'],['A sealed archive chest hums with power.','Leave it sealed','Break the seal'],['A royal guard begs you to spare his post.','Spare him','Seize the armoury']];
export function thingMesh(o){
  const g=new THREE.Group(),m=(key,list)=>g.add(bake(key,()=>list));
  if(o.type=='gate'){const l=[[BOX,0x5a3820,0,2.3,0,15,.35,.4],[BOX,0x5a3820,0,.8,0,15,.3,.4]];for(let x=-7;x<=7;x+=1)l.push([CYL,0x8d86a8,x,1.4,0,.3,2.8,.3],[CONE,0xc9a14a,x,3,0,.4,.5,.4]);m('gate',l)}
  if(o.type=='fire'){m('fire',[[CYL,0x5a3820,0,.2,0,.25,1.6,.25,0,0,1.57],[CYL,0x5a3820,0,.2,0,.25,1.6,.25,1.57,0,0]]);if(o.on){part(g,CONE,0xffb03a,0,.9,0,.8,1.3,.8,1);glow(g,0xff7a20,0,1,0,3.5)}}
  if(o.type=='beacon'){m('brazier',[[CYL,0x625580,0,.7,0,.35,1.4,.35],[CYL,0xc9a14a,0,1.5,0,1.1,.3,1.1]]);if(o.on){part(g,CONE,0xffb03a,0,2.2,0,.8,1.2,.8,1);glow(g,0xff7a20,0,2.2,0,3)}else glow(g,0xffd21a,0,3,0,.9)}
  if(o.type=='chest'&&!o.on){
    if(hasScenery())g.add(decor([{n:'chest_gold',x:0,z:0,h:1.3,r:1.1}]));
    else m('chest',[[BOX,0x7a4a26,0,.45,0,1.4,.8,.9],[BOX,0xffc83a,0,.9,0,1.5,.2,1],[BOX,0xffc83a,0,.55,.47,.25,.3,.08]]);
    glow(g,0xffc83a,0,1.4,0,2.4);label(g,'Attack to break',2.3);g.userData.hint=g.children[g.children.length-1];g.userData.hint.visible=false}
  if(o.type=='chest'&&o.on)m('wreck',[[BOX,0x5a3820,0,.12,0,1.4,.2,.9],[BOX,0x7a4a26,-.75,.35,0,.15,.6,.8,0,0,.5],[BOX,0x7a4a26,.6,.2,.45,.9,.14,.3,.2,.7,.2],[BOX,0x7a4a26,.3,.3,-.5,1,.5,.14,-.6],[BOX,0xc9a14a,.9,.08,-.2,.12,.1,.8,0,.4,0],[CYL,0xffc83a,-.2,.27,.1,.3,.07,.3],[CYL,0xffc83a,.2,.27,-.15,.3,.07,.3],[CYL,0xffc83a,.95,.06,.55,.3,.07,.3]]);
  if(o.type=='lore'){m('lore',[[CYL,0x625580,0,.5,0,.7,1,.7],[BOX,0xeadfc8,0,1.15,0,.7,.1,.5,.4]]);if(!o.on)glow(g,0x8fe9ff,0,1.6,0,1.6)}
  if(o.type=='shrine'){m('shrine',[[CYL,0x8c7cb0,0,.2,0,2.4,.4,2.4],[OCT,0x3ee6c4,0,1.8,0,1,2,1]]);glow(g,0x3ee6c4,0,1.8,0,4);const r=part(g,new THREE.RingGeometry(6.6,7,40),0x3ee6c4,0,.1,0,1,1,1,1);r.rotation.x=-Math.PI/2}
  if(o.type=='escort'){g.add(hero('hooded'));label(g,o.name||'Follow me',2.6)}
  if(o.type=='villager'){g.add(hero(o.skin));label(g,o.name,2.6)}
  if(o.type=='grave'){m('grave',[[BOX,0x8d86a8,0,.9,-.3,1.1,1.8,.35],[CYL,0x8d86a8,0,1.8,-.3,1.1,.35,1.1,1.57],[BOX,0x2a2036,0,.1,.5,1.3,.2,1.4],[BOX,0x5a3a6a,0,1.2,-.1,.15,.8,.08],[BOX,0x5a3a6a,0,1.35,-.1,.55,.15,.08]]);glow(g,0x7dff9a,0,.6,.5,2.6);label(g,'Break it',2.5)}
  if(o.type=='vine'){const l=[];for(let i=0;i<16;i++){const a=i*2.4,d=.3+i*.17;l.push([CYL,i%2?0x2f8a48:0x1f5f30,Math.cos(a)*d,.09,Math.sin(a)*d,.16,1.2,.16,1.57,a*1.7,0],[CONE,0x6fd06a,Math.cos(a)*d,.25,Math.sin(a)*d,.25,.4,.25])}m('vinepatch',l)}
  if(o.type=='lava'){const d=part(g,new THREE.CircleGeometry(1,24),0xff5a14,0,.07,0,1,1,1,1);d.rotation.x=-Math.PI/2;const c=part(g,new THREE.CircleGeometry(.6,18),0xffc23a,0,.09,0,1,1,1,1);c.rotation.x=-Math.PI/2}
  if(o.type=='goal'){glow(g,0x3dff7a,0,1,0,4);part(g,CYL,0x3dff7a,0,3,0,.12,6,.12,1)}
  return g;
}
