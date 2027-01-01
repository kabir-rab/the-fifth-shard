// Camera work and running order for the talk before a chapter boss. Positions only: nothing here draws.
// b, g, h are the boss, guide and hero on the ground. f points from the boss down the road, r to its side.
export function blocking(boss,back){
  const d=Math.hypot(back.x-boss.x,back.z-boss.z)||1,f={x:(back.x-boss.x)/d,z:(back.z-boss.z)/d},r={x:-f.z,z:f.x};
  const at=(df,dr)=>({x:boss.x+f.x*df+r.x*dr,z:boss.z+f.z*df+r.z*dr});
  return{b:{x:boss.x,z:boss.z},g:at(6,-2.8),h:at(6.8,2.6),f,r};
}
// Each shot moves from one [camera, look-at] to another over some seconds.
// A point is [who, along f, along r, height].
const SHOTS={
  establish:[4.5,[['b',24,7,17],['b',4,0,1]],[['b',11,-1,4.5],['b',0,0,2.2]]],
  orbit:[5,[['b',5,-6.5,1.3],['b',0,0,2.2]],[['b',6.4,4.2,3],['b',0,0,2.4]]],
  bossClose:[7,[['b',8,2.6,2.8],['b',0,0,2.3]],[['b',5.8,1.2,2.5],['b',0,0,2.6]]],
  bossLow:[7,[['b',5.5,-3.8,.8],['b',0,0,2.6]],[['b',6.2,-1.8,1],['b',0,0,2.9]]],
  overGuide:[8,[['g',5,-3.4,3.2],['b',1.5,1,1.6]],[['g',4,-2.6,3],['b',1,.6,1.9]]],
  guideClose:[7,[['g',-3.9,1.7,2.3],['g',0,0,1.2]],[['g',-3,.9,2],['g',0,0,1.35]]],
  overBoss:[8,[['b',-3.6,-3.4,5.6],['g',0,0,.6]],[['b',-2.6,-2,5],['g',0,0,.8]]],
  wide:[9,[['b',5,13,3.6],['b',3.6,0,1.2]],[['b',2,12,3],['b',3.2,0,1.4]]],
  heroClose:[7,[['h',-4,-1.8,2.2],['h',0,0,1.1]],[['h',-3,-.8,1.9],['h',0,0,1.3]]],
  rise:[2.2,[['b',5,0,1],['b',0,0,2.5]],[['b',12,0,6.5],['b',0,0,2]]],
  // the ending: the hero steps up, the King breaks apart, the shards join, guide and hero stand in the light
  heroStep:[6,[['h',-3.4,2.4,1.6],['h',-.4,0,1.2]],[['h',-2.8,1.4,1.8],['h',-1,0,1.3]]],
  burst:[4,[['b',8,3,2.4],['b',0,0,2]],[['b',10.5,3.6,4],['b',0,0,2.6]]],
  gather:[5,[['b',9,-3,1.4],['b',0,0,3]],[['b',7,2,2],['b',0,0,3]]],
  pair:[8,[['g',5.6,3.4,2.6],['g',.4,2.7,1.6]],[['g',4.6,2.2,2.3],['g',.4,2.7,1.7]]]};
const ease=u=>u*u*(3-2*u);
// Where the camera is t seconds into a shot
export function frameAt(name,t,a){
  const[dur,from,to]=SHOTS[name]||SHOTS.wide,u=ease(Math.min(1,Math.max(0,t/dur)));
  const point=([who,df,dr,y])=>[a[who].x+a.f.x*df+a.r.x*dr,y,a[who].z+a.f.z*df+a.r.z*dr];
  const mix=i=>{const p=point(from[i]),q=point(to[i]);return p.map((v,k)=>v+(q[k]-v)*u)};
  const pos=mix(0),look=mix(1);look[1]-=.6; // keep faces clear of the talk bar
  return{pos,look};
}
const BOSS_SHOTS=['overGuide','wide','bossLow','bossClose'],GUIDE_SHOTS=['guideClose','overBoss','wide'];
// The whole scene: two title cards, the talk, and the moment the fight starts
export function script({level,chapter,boss,hero}){
  let b=0,g=0;
  const lines=level.talk.map(([who,line],i)=>{
    const toHero=who=='guide'&&line.startsWith('{name}')&&i>0;
    return{who:who=='boss'?'king':'npc',text:line.replaceAll('{name}',hero),shot:who=='boss'?BOSS_SHOTS[b++%4]:toHero?'heroClose':GUIDE_SHOTS[g++%3]};
  });
  return[{who:'title',shot:'establish',small:'Chapter '+(level.chapter+1),title:chapter.name,hold:4200},
    {who:'title',shot:'orbit',small:level.epithet||level.name,title:boss,hold:4600,fx:'reveal'},
    ...lines,
    {who:'title',shot:'rise',small:'Fight!',title:boss+' rises',hold:2200,fx:'roar'}];
}
