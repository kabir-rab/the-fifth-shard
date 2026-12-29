// Story bosses after the first are tougher, and the Ashen King holds the power of every shard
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
// Extra moves for the bosses of stages 2 to 4
const EXTRA_MOVES=[[],['Quake','Frenzy'],['Tidal Ring','Charge'],['Arrow Rain','Blade Storm']];

// Called once when a story boss appears. stage counts from 0, so stage 1 is left as it was.
export function toughen(e,stage){
  if(!stage)return;
  e.hp=e.mhp*=1+.32*stage;e.dmg*=1+.16*stage;e.sp*=1+.04*stage;e.pace=1-.06*stage;
  if(e.boss==KING){e.ph=0;e.ab=PHASES[0]}
  else e.ab=e.ab.concat(EXTRA_MOVES[stage]||[]);
}

// Called as the boss fights: a call for guards at half health, or the next shard for the King
export function bossPhase(e,G,{say,ev}){
  const left=e.hp/e.mhp;
  if(e.boss==KING){
    const ph=Math.min(3,Math.floor((1-left)*4));
    if(ph>(e.ph|0)){e.ph=ph;e.ab=PHASES.slice(0,ph+1).reverse().flat();e.n=0;e.shield=2.5;e.cd=1.2;
      say('The shard of '+SHARD_OF[ph]+' awakens!',null,3);ev({t:'f',k:'fury',x:e.x,z:e.z,r:6});ev({t:'f',k:'shield',x:e.x,z:e.z,r:5});ev({t:'s',n:'boss'})}
  }else if(G.stage&&!e.called&&left<.55){e.called=true;
    for(let i=0;i<1+G.stage;i++)G.pend.push(i?0:4+G.stage);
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
    for(const side of[-1,1])for(let i=0;i<3;i++)part(k.root,CONE,SHARD_COL[i+(side>0?1:0)],side*(.85+i*.22),3.05-i*.2,-.15,.3,1.1-i*.2,.3,1).rotation.z=-side*(.35+i*.28);
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;part(k.root,CONE,SHARD_COL[i],Math.cos(a)*.42,4.25,Math.sin(a)*.42,.16,.62,.16,1)}
    glow(k.root,0xffd040,0,2.3,.75,1.6);
  }
  k.orbit.rotation.y=t*.9;
  k.list.forEach((s,i)=>{const awake=i==4||i<=(e.ph|0);s.scale.setScalar(awake?1.15+Math.sin(t*5+i)*.12:.65);s.position.y=2.4+Math.sin(t*2+i*1.3)*.35;s.rotation.y=t*3});
}

// The talk before the last fight: [speaker, line]. speaker is 'king' or 'npc'.
export const kingTalk=name=>[
  ['king','So. A little flame walks into my hall, carrying four of my pieces.'],
  ['npc','They were never yours alone. The Ember warmed every hearth in the valley, my king.'],
  ['king','And who guarded it when the dark came? I did. Alone.'],
  ['npc','You feared the dark more than you loved us. So you shut the light inside your own chest.'],
  ['king','Inside me it is safe. Out there it is spent, squandered and blown out.'],
  ['npc','Fire that is never shared only burns whoever holds it. Look at yourself.'],
  ['king','I see a king made whole. Grave, cinder, arrow and shadow: every shard remembers its guardian, and they all answer to me.'],
  ['npc',name+', I cannot fight him. You can. Every shard you carry has already chosen you.'],
  ['king','Then come, '+name+'. Bring me my pieces.']];
