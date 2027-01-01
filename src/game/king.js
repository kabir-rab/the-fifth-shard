// Story bosses are tougher as the story goes on, and the Ashen King holds the power of every shard
import {part,glow,OCT,CONE} from './render.js';

export const KING='The Ashen King';
// One set of moves per shard. The King starts with the first and gains the next at 75%, 50% and 25% health.
const PHASES=[
  ['Cleave','Shockwave','Quake','Raise Guard','Bulwark'],
  ['Meteor','Cross Slam','Frost Ring','Cinder Brood','Mend'],
  ['Arrow Rain','Volley','Tidal Ring','Roll','Frenzy'],
  ['Shard Storm','Shadow Step','Soul Drain','Blade Storm','Charge','Shadow Twins']];
const SHARD_OF=['Gravemaw','Mother Cinder','Sable Arrow','Nyx'];
export const SHARD_COL=[0x9dff8a,0xff6a2a,0x6fd8ff,0xd06cff,0xffd040]; // the fifth is his own
// Called once when a story boss appears. power is the stage's difficulty; extra moves come from the level.
export function toughen(e,power,extra=[]){
  if(!(power>0))return;
  e.hp=e.mhp*=1+.32*power;e.dmg*=1+.16*power;e.sp*=1+.04*power;e.pace=Math.max(.7,1-.06*power);
  if(e.boss==KING){e.ph=0;e.ab=PHASES[0]}
  else e.ab=e.ab.concat(extra);
}

// Called as the boss fights: a call for guards at half health, or the next shard for the King
export function bossPhase(e,G,{say,ev}){
  const left=e.hp/e.mhp;
  if(e.boss==KING){
    const ph=Math.min(3,Math.floor((1-left)*4));
    if(ph>(e.ph|0)){e.ph=ph;e.ab=PHASES.slice(0,ph+1).reverse().flat();e.n=0;e.shield=2.5;e.cd=1.2;
      say('The shard of '+SHARD_OF[ph]+' awakens!',null,3);ev({t:'f',k:'fury',x:e.x,z:e.z,r:6});ev({t:'f',k:'shield',x:e.x,z:e.z,r:5});ev({t:'s',n:'boss'})}
  }else if(G.lv.power>=1&&!e.called&&left<.55){e.called=true;
    for(let i=0;i<1+Math.round(G.lv.power);i++)G.pend.push(i?0:G.lv.mobs.at(-1));
    say(e.name+' calls for help!',null,3);ev({t:'f',k:'fury',x:e.x,z:e.z,r:4})}
}

// Crystal shards in his shoulders and crown, and five more circling him. A shard flares when its power wakes.
export function dressKing(m,e,t){
  let k=m.userData.shards;
  if(!k){
    k=m.userData.shards={root:new m.constructor(),orbit:new m.constructor(),list:[]};
    m.scale.multiplyScalar(1.2);k.root.scale.setScalar(1/m.scale.x);m.add(k.root);k.root.add(k.orbit);
    SHARD_COL.forEach((c,i)=>{const s=new m.constructor(),a=i*Math.PI*2/5;
      part(s,OCT,c,0,0,0,.42,1,.42,1);glow(s,c,0,0,0,1.5);s.position.set(Math.cos(a)*2.3,2.4,Math.sin(a)*2.3);k.orbit.add(s);k.list.push(s)});
    // grown into him: two clusters on the shoulders and a crown
    k.base=m.scale.x;k.grown=new m.constructor();k.root.add(k.grown);
    for(const side of[-1,1])for(let i=0;i<3;i++)part(k.grown,CONE,SHARD_COL[i+(side>0?1:0)],side*(.85+i*.22),3.05-i*.2,-.15,.3,1.1-i*.2,.3,1).rotation.z=-side*(.35+i*.28);
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;part(k.grown,CONE,SHARD_COL[i],Math.cos(a)*.42,4.25,Math.sin(a)*.42,.16,.62,.16,1)}
    glow(k.grown,0xffd040,0,2.3,.75,1.6);
  }
  k.orbit.rotation.y=t*.9;
  k.list.forEach((s,i)=>{const awake=i==4||i<=(e.ph|0);s.scale.setScalar(awake?1.15+Math.sin(t*5+i)*.12:.65);s.position.y=2.4+Math.sin(t*2+i*1.3)*.35;s.rotation.y=t*3});
}

// His ending, called every frame in place of dressKing. stage is 'kneel', 'break' or 'whole' and s the seconds since it
// began. Everything is worked out from those two, so a tap or Skip can jump to any stage.
export function kingEnd(m,stage,s,t){
  const k=m.userData.shards;if(!k)return;
  const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
  const down=stage=='kneel'?ease(s/1.4):1,left=stage=='kneel'?1:stage=='break'?1-ease(s/2):0,join=stage=='whole'?ease(s/2.2):0;
  const tilt=.45*down,sink=.9*down,size=(typeof k.base=='number'?k.base:1.2)*Math.max(.001,left);
  m.rotation.order='YXZ';m.rotation.x=tilt;m.position.y=-sink;m.scale.setScalar(size);
  // the shards stay full size, upright and over his feet while the body under them tips and shrinks
  k.root.scale.setScalar(1/size);k.root.rotation.x=-tilt;k.root.position.set(0,sink*Math.cos(tilt)/size,-sink*Math.sin(tilt)/size);
  k.grown.scale.setScalar(Math.max(.001,left));
  k.orbit.rotation.y=t*1.4;
  k.list.forEach((sh,i)=>{
    const a=i*Math.PI*2/5+join*Math.PI*3,r=(2.3+1.3*down)*(1-join),y=2.4+Math.sin(t*2+i*1.3)*(.35+.3*down)*(1-join);
    const whole=i==4?1.15+join*(1.45+Math.sin(t*4)*.2):1.15*Math.max(.001,1-ease(join*1.25-.25));
    sh.position.set(Math.cos(a)*r,y,Math.sin(a)*r);sh.scale.setScalar(whole);sh.rotation.y=t*(i==4&&join==1?1.2:3)});
}
