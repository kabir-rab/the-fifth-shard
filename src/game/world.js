// The Endless World's rules. No drawing and no game state, so they can be checked on their own.
export const CHUNK=24; // the land is laid in squares this wide
export const ZONE=70;  // the kind of land changes every this many steps from the start
export const VARIANTS=3;
export const BOSS_EVERY=180,BOSS_KILLS=150; // whichever comes first
export const SHOP_EVERY=75,SHOP_LASTS=70,SHOP_LEAVES=60;
// foes: indexes into MOB. ground and sky are colours
export const BIOMES=[
  {id:'forest',n:'Whisperwood',ground:0x4f8a46,sky:0x0c1f1a,foes:[0,1,5,0,3],grass:true},
  {id:'ember',n:'Ember Wastes',ground:0x7a4438,sky:0x240d10,foes:[0,2,8,1,8]},
  {id:'grave',n:'Grey Barrows',ground:0x6a5c90,sky:0x120d24,foes:[0,4,3,2,4]},
  {id:'frost',n:'Frostfields',ground:0x9fbfe0,sky:0x14233c,foes:[6,0,7,6,1]}];
export const zoneAt=(x,z)=>Math.floor(Math.hypot(x,z)/ZONE);
export const biomeAt=(x,z)=>BIOMES[zoneAt(x,z)%BIOMES.length];
export const chunkOf=v=>Math.floor((v+CHUNK/2)/CHUNK); // chunk 0 is centred on the start
const hash=(x,z)=>{let h=(x*374761393+z*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0};
export const variantAt=(cx,cz)=>hash(cx,cz)%VARIANTS;
export const chunkBiome=(cx,cz)=>biomeAt(cx*CHUNK,cz*CHUNK);
// What stands in the way on one square: [x, z, radius] from its middle. The middle is always clear
export const SPOTS=[
  [[-7,-6,1.7],[7,-4,1.4],[-5,8,1.5],[8,7,1.8]],
  [[0,-8,2],[-8,2,1.5],[7,4,1.6]],
  [[-8,-8,1.4],[5,-7,1.6],[8,3,1.3],[-2,8,2],[-9,3,1.3]]];
export function blockWorld(o,slide=0){
  const cx=chunkOf(o.x),cz=chunkOf(o.z),mx=cx*CHUNK,mz=cz*CHUNK;
  for(const[x,z,r]of SPOTS[variantAt(cx,cz)]){
    const dx=o.x-mx-x,dz=o.z-mz-z,d=Math.hypot(dx,dz),min=r+.5;
    if(d>=min)continue;
    const nx=d?dx/d:1,nz=d?dz/d:0;
    o.x=mx+x+nx*min-nz*slide;o.z=mz+z+nz*min+nx*slide;
  }
  return o;
}
// Foes grow with time, kills and how far the hero has wandered. There is no top
export const levelFor=(secs,kills,far)=>1+Math.floor(secs/45)+Math.floor(kills/60)+Math.floor(far/ZONE);
const BASE=3; // about as strong as the middle of the story's last chapter
export function foeScale(level){
  const n=level-1,scale=1+BASE*.35;
  return{scale,hp:1.25*(1+.14*n+.012*n*n),dmg:1.45*(1+.07*n+.002*n*n),bossHp:(1.6+.55*BASE)*(1+.16*n+.01*n*n),bossDmg:1.35*(1+.07*n+.002*n*n),xp:1+.08*n};
}
export const foesWanted=level=>Math.min(28,9+level);
export const gearBonus=level=>20+3*level; // added to a found item's value
// Better rarities turn up as the level rises. v is a random number from 0 to 1
export const gearRarity=(v,level)=>v<Math.min(.2,.03+.004*level)?3:v<Math.min(.45,.12+.008*level)?2:v<Math.min(.75,.38+.01*level)?1:0;
export const bossDue=(since,kills)=>since>=BOSS_EVERY||kills>=BOSS_KILLS;
const POINTS=['north','north-east','east','south-east','south','south-west','west','north-west'];
export const heading=(from,to)=>POINTS[Math.round(Math.atan2(to.x-from.x,from.z-to.z)/(Math.PI/4)+8)%8];
export const ARROWS={north:'↑','north-east':'↗',east:'→','south-east':'↘',south:'↓','south-west':'↙',west:'←','north-west':'↖'};
export const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
