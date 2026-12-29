// Run before every build: a stage that is broken or half written stops the release.
import {CHAPTERS,LEVELS} from '../src/story/index.js';
import {BK,MOB} from '../src/game/data.js';
import {GOALS,FINALES,SMASH,THEMES} from '../src/story/rules.js';

const bad=[],ids=new Set(),text=v=>typeof v=='string'&&v.trim().length>0;
const need=(ok,id,what)=>{if(!ok)bad.push(`${id}: ${what}`)};
for(const c of CHAPTERS)need(text(c.name)&&c.levels?.length,c.name||'chapter','needs a name and at least one level');
for(const l of LEVELS){
  const id=l.id||'(no id)';
  need(/^[a-z][a-z0-9-]*$/.test(id)&&!ids.has(id),id,'needs a unique lower-case id');ids.add(id);
  need(text(l.name),id,'needs a name');
  need(Number.isFinite(l.power)&&l.power>-1,id,'needs a difficulty (power) above -1');
  need(Array.isArray(l.road)&&l.road.length==9,id,'road needs exactly 9 points');
  need(l.road?.every((p,i,a)=>i<2||p[1]<a[i-1][1]),id,'road must keep heading forward (each z lower than the last)');
  need(THEMES.includes(l.theme),id,'unknown theme');
  need(text(l.guide?.name)&&['knight','ranger','mage','rogue','barbarian','hooded'].includes(l.guide?.model),id,'guide needs a name and a known model');
  need(l.hi?.length==2&&l.hi.every(text),id,'needs two greeting lines (hi)');
  need(l.goals?.length==3,id,'needs exactly three goals');
  for(const[type,n,line,skin]of l.goals||[]){const g=GOALS[type];if(type=='flee')need(['fire','snow'].includes(skin),id,'flee needs fire or snow');if(type=='smash')need(!!SMASH[skin],id,'smash needs one of '+Object.keys(SMASH));need(!!g,id,'unknown goal type '+type);
    need(n>=1&&n<=(g?.max??99)&&text(line),id,`goal "${type}" needs 1 to ${g?.max??99} and a description`)}
  need(l.mobs?.length&&l.mobs.every(k=>MOB[k]),id,'mobs must list known mob numbers');
  if(l.goals?.some(g=>g[0]=='hunt'))need(text(l.elite),id,'a hunt goal needs an elite name');
  const bosses=[].concat(l.boss||[]);
  need(bosses.length||FINALES[l.finale?.type],id,'needs a boss, or a finale of a known type');
  if(l.finale?.type=='elite')need(l.finale.elites?.length&&l.finale.elites.every(([n,k])=>text(n)&&MOB[k]),id,'elite finale needs named elites with known mob numbers');
  if(l.finale?.type=='smash')need(SMASH[l.finale.kind]&&text(l.finale.name),id,'smash finale needs a name and one of '+Object.keys(SMASH));
  need(bosses.every(b=>BK[b]),id,'unknown boss '+bosses.join(', '));
  need(text(l.hint)&&text(l.lore),id,'needs a hint and a lost page (lore)');
  need(l.choice?.length==3&&l.choice.every(text),id,'choice needs a question, a safe and a risky option');
  need(l.thanks?.length==3&&text(l.thanks[2]),id,'thanks needs a name, a model (or null) and a line');
  need(['w','a','t'].includes(l.reward?.item?.[0])&&l.reward.item[1]>=0&&l.reward.item[1]<=3&&l.reward.gold>=0,id,'reward needs an item and gold');
  for(const n of Object.values(l.unlock||{}))need(n>=1&&n<=9,id,'unlocks are numbered 1 to 9');
  if(l.talk)need(l.boss&&l.talk.every(([who,line])=>(who=='boss'||who=='guide')&&text(line)),id,'talk needs a boss, and lines from boss or guide');
}
for(const c of CHAPTERS)need(c.levels.some(l=>l.talk),c.name,'every chapter needs one boss scene (talk)');
if(bad.length){console.error('Story levels are not ready:\n  '+bad.join('\n  '));process.exit(1)}
console.log(`Story levels OK: ${LEVELS.length} stages in ${CHAPTERS.length} chapters`);
