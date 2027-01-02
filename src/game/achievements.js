// Achievements, titles and capes: the rules only, so they can be tested on their own.
// Every icon is a single path, shared by the screens and the picture card.
export const ICONS={
 skull:'M12 3a8 8 0 00-5 14v3h3v-2h1v2h2v-2h1v2h3v-3a8 8 0 00-5-14zM7.500 11a1.500 1.500 0 103 0 1.500 1.500 0 10-3 0M13.500 11a1.500 1.500 0 103 0 1.500 1.500 0 10-3 0',
 wave:'M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0',
 crown:'M4 19h16M4 16L3 7l5 4 4-7 4 7 5-4-1 9z',
 chest:'M4 10h16v9H4zM4 10c0-7 16-7 16 0M10 12h4v3h-4z',
 heart:'M12 20s-8-5-8-11a4.500 4.500 0 018-2.500A4.500 4.500 0 0120 9c0 6-8 11-8 11zM12 9v6M9 12h6',
 shard:'M12 2l6 8-6 12-6-12zM6 10h12M12 2v20',
 coin:'M4 12a8 8 0 1016 0 8 8 0 10-16 0M12 7v10M15 9c-1-1.500-6-2-6 1s6 1 6 4-5 2.500-6 1',
 shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5',
 book:'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
 star:'M12 3l2.700 5.600 6.100.900-4.400 4.300 1 6.100-5.400-2.900-5.400 2.900 1-6.100-4.400-4.300 6.100-.900z',
 flask:'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M7.500 15h9',
 talk:'M4 5h16v11H11l-5 4v-4H4zM8 10.500h.100M12 10.500h.100M16 10.500h.100',
 lock:'M6 11h12v9H6zM9 11V8a3 3 0 016 0v3',
 map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
 gate:'M4 21V9a8 8 0 0116 0v12M9 21V6M15 21V6M4 13h16M4 17h16'};
export const HUE={skull:'#ff5a6a',wave:'#3ee6c4',crown:'#ffb43e',chest:'#c98bff',heart:'#5dff9a',shard:'#6fc8ff',coin:'#ffd257',shield:'#8fa8ff',book:'#8fe9ff',star:'#ffd257',flask:'#ff8ad8',talk:'#9dff6a',map:'#8fd66a',gate:'#ff9a5a',lock:'#6f679c'};
export const TIERS={bronze:['#d98b52','#7a4322',10,'Bronze'],silver:['#cfd8ea','#66718c',20,'Silver'],gold:['#ffd257','#a96a00',40,'Gold'],ember:['#ff6a3d','#7b1fa2',60,'Ember']};
export const CATS={story:'Story',survival:'Survival',collector:'Collector',coop:'Co-op',world:'Endless World'};
export const roman=n=>{let out='';for(const[v,s]of[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){out+=s;n-=v}return out};
const levelTier=l=>l<3?'bronze':l<5?'silver':l<7?'gold':'ember';
const fmt=n=>n.toLocaleString('en-GB');

// Goals that keep growing: the listed steps first, then every `step` more (capped ones stop at the list)
const grow=(id,cat,icon,name,what,key,list,step)=>({id,cat,icon,name,key,list,step,text:n=>what.replace('#',fmt(n))});
// One-off goals
const once=(id,cat,icon,name,text,tier,key,need=1,hidden=false)=>({id,cat,icon,name,tier,key,need,hidden,text:()=>text});

export function catalogue(chapterNames){
  return[
    grow('foes','survival','skull','Bone Breaker','Defeat # foes in survival','foes',[100,200,500,1000,2000,5000],5000),
    grow('waves','survival','wave','Tide Turner','Clear # waves in total','waves',[25],25),
    grow('bosses','survival','crown','Kingslayer','Beat # survival bosses','bosses',[1,10,25],25),
    grow('elites','survival','skull','Elite Hunter','Defeat # ringed elites','elites',[10,50,100],100),
    once('untouched','survival','shield','Untouchable','Reach wave 20 without falling','gold','untouched',20),
    once('heroes','survival','star','Master of Arms','Reach wave 10 with all four basic classes','gold','heroes',4),
    once('first','story','book','First Steps','Finish the tutorial','bronze','tut'),
    ...chapterNames.map((n,i)=>once('ch'+i,'story','shard',n,'Finish chapter '+(i+1),i<2?'silver':'gold','ch'+i,4)),
    once('king','story','crown','Ashfall Restored','Defeat the Ashen King','gold','king',20),
    once('heroic','story','shield','Heroic Heart','Finish a chapter on Heroic','gold','heroic'),
    once('kingh','story','crown','King of Kings','Defeat the Ashen King on Heroic','ember','kingh'),
    once('neverfell','story','shield','Never Fallen','Finish every stage of a chapter without falling','gold','neverfell'),
    once('pet','story','heart','Warm Company','Finish Heroic mode and gain a companion','gold','kingh'),
    once('reaver','story','star','The Reaver Wakes','Earn three stars on every Heroic stage, wake a secret hero and gain a Bear Cub','ember','secret',1,true),
    once('perfect','story','star','Overachiever','Earn all four stars on every stage, in Normal and Heroic','ember','perfect',1),
    once('nopot','story','flask','Iron Will','Beat the Ashen King without a potion','ember','nopot'),
    grow('stars','story','star','Star Seeker','Earn # stage stars','stars',[10,20,30,40,50,60,70,80],0),
    grow('pages','story','book','Page Turner','Find # lost pages','pages',[5,10,15,20],0),
    grow('people','story','heart','Village Friend','Lead # people to safety','people',[5,10,15],10),
    grow('chests','collector','chest','Treasure Nose','Break # chests','chests',[5,20,50],50),
    once('legend','collector','star','Legend Found','Find your first Legendary item','silver','legend'),
    once('dust','collector','flask','Dust Keeper','Hold 500 enchanting dust','gold','dust',500),
    once('hoard','collector','coin','Dragon Hoard','Hold 1,000 gold at once and gain a Hoard Drake','silver','gold',1000,true),
    once('snap','collector','talk','Just One More Word','Pester someone until they snap and gain a Grumpy Crow','bronze','snap',1,true),
    grow('medic','coop','heart','Field Medic','Revive # friends','revives',[5,15,30],30),
    once('full','coop','wave','Full House','Reach wave 10 with four players','gold','full'),
    {...grow('wayfarer','world','map','Wayfarer','','maps',[1,5,10,25,50],0),text:n=>n==1?'Clear your first Endless World map':'Clear '+n+' Endless World maps'},
    once('mimic','world','chest','It Followed Me Home','Clear 10 Endless World maps and gain Grabby the Mimic','gold','maps',10),
    grow('gatekeeper','world','gate','Gatekeeper','Beat # gate bosses','gates',[5,25,100],0),
    grow('warden','world','shield','Road Warden','Beat # patrols','patrols',[25,100,500],0),
    grow('riddles','world','book','Riddle Breaker','Solve # map puzzles','solved',[5,25,50],0),
    once('lands','world','wave','Four Lands','Beat foes in the woods, the ember lands, the barrows and the frost','silver','lands',4),
    once('unscathed','world','heart','Unscathed','Clear a whole map without falling','silver','unscathed'),
    once('glow','world','shard','First Glow','Find your first set piece','silver','glow'),
    once('radiance','world','star','Full Radiance','Wear all four set pieces','ember','worn',4),
    once('odds','world','coin','Against All Odds','Get a set piece from a normal foe','ember','odds',1,true),
    once('wrong','world','skull','Wrong Answer','Set off 5 elite puzzle ambushes','bronze','ambushes',5,true)];
}
export const goal=(a,level)=>level<=a.list.length?a.list[level-1]:a.step?a.list.at(-1)+(level-a.list.length)*a.step:a.list.at(-1);
export const maxLevel=a=>a.list?(a.step?Infinity:a.list.length):1;
export function levelFor(a,value){
  if(!a.list)return value>=a.need?1:0;
  let l=a.list.filter(g=>value>=g).length;
  if(a.step&&l==a.list.length)l+=Math.floor((value-a.list.at(-1))/a.step);
  return l;
}
export const tierOf=(a,level)=>a.list?levelTier(level):a.tier;
export const points=(a,level)=>{let n=0;for(let l=1;l<=Math.min(level,a.list?level:1);l++)n+=TIERS[tierOf(a,l)][2];return n};
export const total=(list,got)=>list.reduce((n,a)=>n+points(a,got[a.id]|0),0);

// Story values come from the saved stars, so progress made before this update counts
export function storyValues(chapters,stars,safe){
  const done=id=>!!(stars[id]||stars['h:'+id]),out={tut:0,stars:0,king:0,heroic:0,kingh:0,neverfell:0,secret:0,perfect:0},all=chapters.flat();
  if(all.length&&all.every(id=>(stars['h:'+id]|0)>=3))out.secret=1; // three stars on every Heroic stage
  if(all.length&&all.every(id=>(stars[id]|0)>=4&&(stars['h:'+id]|0)>=4))out.perfect=1;
  chapters.forEach((ids,i)=>{out['ch'+i]=ids.filter(done).length;if(ids.every(id=>stars['h:'+id]))out.heroic=1;if(ids.every(id=>safe.includes(id)))out.neverfell=1});
  const last=all.at(-1);
  out.king=done(last)?all.length:all.filter(done).length>=all.length?all.length-1:all.filter(done).length;
  out.kingh=stars['h:'+last]?1:0;
  out.stars=all.reduce((n,id)=>n+Math.max(stars[id]|0,stars['h:'+id]|0),0);
  return out;
}
// What is newly reached. Returns [{a, level, from}] and records it in got.
export function award(list,values,got){
  const fresh=[];
  for(const a of list){
    const level=Math.min(maxLevel(a),levelFor(a,values[a.key]||0)),from=got[a.id]|0;
    if(level>from){got[a.id]=level;fresh.push({a,level,from})}
  }
  return fresh;
}
// The nearest goal still to reach
export function nearest(list,values,got){
  let best=null;
  for(const a of list){
    if(a.hidden||(got[a.id]|0)>=maxLevel(a))continue;
    const level=(got[a.id]|0)+1,need=a.list?goal(a,level):a.need,have=Math.min(need,values[a.key]||0),part=have/need;
    if(part>0&&part<1&&(!best||part>best.part))best={a,level,have,need,part};
  }
  return best;
}

// Titles go before the name. Some come in two forms.
export const TITLES={
  hero:{names:['Hero'],color:'#6fc8ff',how:'Defeat the Ashen King',need:(v,pts,got)=>!!got.king},
  hunter:{names:['Hunter'],color:'#c98bff',how:'Defeat 400 ringed elites',need:v=>v.elites>=400},
  champion:{names:['Champion'],color:'#ffb43e',how:'Beat 50 survival bosses',need:v=>v.bosses>=50},
  sage:{names:['Sage'],color:'#8fe9ff',how:'Earn all 80 stage stars',need:v=>v.stars>=80},
  warden:{names:['Warden'],color:'#3ee6c4',how:'Clear 300 waves in total',need:v=>v.waves>=300},
  slayer:{names:['Slayer'],color:'#ff6a5a',how:'Defeat 10,000 foes',need:v=>v.foes>=10000},
  lord:{names:['Lord','Lady'],color:'#ffd257',how:'Earn 1,000 ★',need:(v,pts)=>pts>=1000},
  emperor:{names:['Emperor','Empress'],color:'#ff8ad8',how:'Earn 3,000 ★ and defeat the Ashen King on Heroic',need:(v,pts,got)=>pts>=3000&&!!got.kingh}};
export const titles=(values,pts,got)=>Object.keys(TITLES).filter(k=>TITLES[k].need(values,pts,got));
export const titleName=(k,form)=>TITLES[k]?TITLES[k].names[form&&TITLES[k].names[1]?1:0]:'';

// Cape colours, unlocked by ★
export const CAPES=[['As worn',null,0],['Crimson',0xd42a3a,100],['Emerald',0x1fb86a,300],['Sapphire',0x2a6cff,600],['Gold',0xffb515,1500],['Ember',0xff4a1c,2500]];
