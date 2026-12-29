// The story, as data. Add a chapter file here to extend it: no game code needs to change.
import c1 from './chapter-1.js';
import c2 from './chapter-2.js';
import c3 from './chapter-3.js';
import c4 from './chapter-4.js';
import c5 from './chapter-5.js';

export const CHAPTERS=[c1,c2,c3,c4,c5];
export const LEVELS=CHAPTERS.flatMap((c,i)=>c.levels.map(l=>({...l,chapter:i})));
// What waits at the end of a stage, for objectives and the quest log
export const foe=l=>l.finale?.name||(Array.isArray(l.boss)?'the '+l.boss.length+' shard guardians':l.boss);
// Heroes should not outgrow the road: the more stages there are, the less XP each foe is worth
// The first three stages pay in full so a new hero finds their feet.
export const storyXp=i=>i<3?1:Math.min(1,Math.max(.4,9/LEVELS.length));
export const levelIndex=id=>Math.max(0,LEVELS.findIndex(l=>l.id==id));

// The five stages of version 3, which saved progress and stars by number
const LEGACY=['crypt','moss','frost','archive','throne'];

// A version 3 save moves to the chapter that holds its old stage, keeping the hero
export function migrate(s){
  if(!s)return s;
  if(s.level!=null)return{...s,reach:Math.max(s.reach|0,levelIndex(s.level))};
  const chapter=LEGACY[s.stage]?CHAPTERS.find(c=>c.levels.some(l=>l.id==LEGACY[s.stage])):CHAPTERS[0];
  const level=chapter.levels[0].id,same=level==LEGACY[s.stage],{stage,...rest}=s;
  const flags={...s.flags};const p=s.p&&s.p.u==null?{...s.p,u:s.stage*2}:s.p;if(flags.kingSpoke){flags.spoke=1;delete flags.kingSpoke}
  return{...rest,p,level,reach:levelIndex(level),...(same?{flags}:{phase:'talk',step:0,camp:-1,flags:{}})};
}
// Stars are kept by level id, with an h: prefix for Heroic
export function migrateStars(all){
  const out={};
  for(const[k,v]of Object.entries(all||{})){const m=/^(h?)([0-9]+)$/.exec(k);out[m?(m[1]?'h:':'')+LEGACY[m[2]]:k]=v}
  return out;
}
// A stage is worth four stars: up to three from the fight, and one more for solving its puzzle.
// The puzzle star counts once the stage is cleared, whichever was done first.
export const MAX_STARS=4;
export function withPuzzleStars(stars,puzzles){
  const out={};
  for(const[k,n]of Object.entries(stars||{}))if((n|0)>0)out[k]=Math.min(3,n|0)+(puzzles?.[k]?1:0);
  return out;
}
