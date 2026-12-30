const VER='v4.32.0',$=s=>document.querySelector(s),rnd=a=>Math.random()*a,pick=a=>a[rnd(a.length)|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('ew_'+k))??d}catch(e){return d}},save=(k,v)=>{try{localStorage.setItem('ew_'+k,JSON.stringify(v))}catch(e){}};
// Heroes: skill = [name, type, cooldown, power]
const CL={
 knight:{n:'Knight',d:'Tough melee defender',col:0x4aa3ff,hp:170,dmg:22,rng:2.8,rate:.55,sp:6,sk:[['Cleave','nova',5,2.2],['Bulwark','shield',12,4],['Rally','heal',15,.35]]},
 ranger:{n:'Ranger',d:'Fast long-range archer',col:0x55d66b,hp:125,dmg:19,rng:11,rate:.45,sp:7,sk:[['Volley','fan',5,1.4],['Roll','dash',4,6],['Frenzy','fury',14,6]]},
 mage:{n:'Mage',d:'Area spells and frost',col:0xb06cff,hp:130,dmg:30,rng:10,rate:.7,sp:6,sk:[['Meteor','bomb',6,3],['Frost ring','frost',9,1],['Mend','heal',14,.4]]},
 rogue:{n:'Rogue',d:'Quick strikes, big crits',col:0xff5d8f,hp:120,dmg:17,rng:2.5,rate:.3,sp:7.8,sk:[['Shadow step','dash',3,6],['Blade storm','nova',7,3],['Frenzy','fury',12,5]]},
 reaver:{n:'Reaver',secret:true,d:'Secret hero: a berserker who hits like a landslide',col:0xff4a2a,hp:185,dmg:28,rng:3.1,rate:.55,sp:6.8,sk:[['Whirlwind','nova',5,2.6],['Leap','dash',4,6],['Blood rage','fury',12,6]]},
 // The master class. It only ever fights as one of the other five; these numbers are what the class picker shows
 showoff:{n:'Quintessence',secret:true,master:true,d:'The fifth essence: master of all five, and will not let you forget it',col:0xffd257,hp:232,dmg:36,rng:11,rate:.5,sp:7.8,sk:[['Shift','shift',1.5,0]]}};
export const ROLES=['knight','ranger','mage','rogue','reaver'],MASTER=1.25; // the master hits and lasts a quarter better in every form
// The class a player chose: a master is still the Quintessence whichever form it is wearing
export const roleOf=p=>p.ms?'showoff':p.c;
const MOB=[{hp:45,sp:3,dmg:8,s:1,col:0x8fae6a},{hp:28,sp:5,dmg:6,s:.75,col:0xd9a441},{hp:140,sp:2,dmg:18,s:1.5,col:0x9a5a5a},{hp:35,sp:2.5,dmg:9,s:.9,col:0x53c7c7,shoot:1},
{hp:40,sp:2.6,dmg:11,s:1,col:0xd8d0bc,look:0,shoot:1,acc:0x8a6a3a},{hp:50,sp:5.2,dmg:9,s:.95,col:0x3f9a4a,look:1,acc:0xff5a6a},{hp:150,sp:2.3,dmg:16,s:1.4,col:0x9fd8ff,look:2,fx:'slow',acc:0xffffff},{hp:80,sp:2.6,dmg:12,s:1.15,col:0x1f6f78,look:3,shoot:1,fx:'slow',acc:0x3ee6c4},{hp:65,sp:4.2,dmg:12,s:1,col:0xd9421f,look:1,fx:'burn',acc:0xffc83a,boom:1},
// The Endless World's foes, three to a land: woods, ember, barrows, frost. skel: [model, weapon, off hand, tint]; shape: built in code
{hp:30,sp:5,dmg:7,s:.85,col:0x7a6650,shape:'wolf',xp:12},{hp:34,sp:2.8,dmg:8,s:.95,col:0x7a5230,shape:'bandit',shoot:1,xp:14},{hp:135,sp:2,dmg:16,s:1.35,col:0x5a7a3a,shape:'tree',xp:26},
{hp:28,sp:4.6,dmg:7,s:.75,col:0xff6a2a,shape:'imp',fx:'burn',xp:12},{hp:45,sp:3,dmg:9,s:1,col:0x8a7a74,look:0,skel:['Minion','Blade',null,0x8a7468],xp:14},{hp:140,sp:2,dmg:17,s:1.4,col:0xc4421a,look:2,fx:'burn',boom:1,skel:['Warrior','Axe','Shield_Large_A',0xff7030],xp:28},
{hp:45,sp:3,dmg:9,s:1,col:0xd8d0bc,look:0,skel:['Minion','Blade'],xp:14},{hp:36,sp:2.4,dmg:10,s:.95,col:0x6a3a9a,look:3,shoot:1,skel:['Mage','Staff',null,0xa884ff],xp:18},{hp:115,sp:2.4,dmg:14,s:1.25,col:0xaab0c8,look:2,skel:['Warrior','Blade','Shield_Large_A',0xb8c4ff],xp:26},
{hp:34,sp:5,dmg:7,s:.9,col:0xd0e4ff,shape:'wolf',fx:'slow',xp:13},{hp:36,sp:2.6,dmg:9,s:.95,col:0x5aa0d8,look:1,shoot:1,fx:'slow',skel:['Rogue','Crossbow',null,0x80d0ff],xp:16},{hp:170,sp:1.9,dmg:18,s:1.65,col:0xe8f2ff,shape:'giant',fx:'slow',xp:30}];
const BOSSES=['Gravemaw','Mother Cinder','Sable Arrow','Nyx the Unseen','The Drowned Knight','Vexra the Hollow','Ironhide','The Ashen King'];
const RAR=[['Common',0xbfc3cc],['Rare',0x4a9dff],['Epic',0xb45cff],['Legendary',0xff9a2e]];
const GEAR={w:['Blade','Fang','Stave','Cleaver'],a:['Plate','Cloak','Ward','Mantle'],t:['Charm','Sigil','Ring','Eye']};
// What each class wears on its head. A found helmet takes the shape of whoever wears it
const HEAD={knight:'Helm',ranger:'Hood',mage:'Hat',rogue:'Cap',reaver:'Horns',showoff:'Crown'};

const BK={'Gravemaw':{c:['knight'],more:['Shockwave','Raise Guard'],ab:['Cleave','Bulwark','Quake'],col:0x6f8f5a},
'Mother Cinder':{c:['mage'],more:['Cross Slam','Shockwave'],ab:['Meteor','Cinder Brood','Frost Ring','Mend'],col:0xc4532a},
'Sable Arrow':{c:['ranger'],more:['Cross Slam','Raise Guard'],ab:['Volley','Roll','Arrow Rain','Frenzy'],col:0x3f7a3a},
'Nyx the Unseen':{c:['rogue'],more:['Soul Drain','Cross Slam'],ab:['Shadow Step','Blade Storm','Shadow Twins','Frenzy'],col:0x8a2f5f},
'The Drowned Knight':{c:['knight','ranger'],more:['Shockwave','Soul Drain'],ab:['Cleave','Volley','Tidal Ring','Bulwark'],col:0x2f8f9a},
'Vexra the Hollow':{c:['mage','rogue'],more:['Soul Drain','Cross Slam'],ab:['Shadow Step','Meteor','Frost Ring','Tidal Ring'],col:0x7a3fbf},
'Ironhide':{c:['knight','mage'],more:['Shockwave','Raise Guard'],ab:['Charge','Bulwark','Meteor','Quake'],col:0x6b7f99},
'The Ashen King':{c:['knight','mage','rogue'],more:['Shockwave','Cross Slam','Raise Guard'],ab:['Cleave','Meteor','Shadow Step','Arrow Rain','Cinder Brood','Quake'],col:0x4a3a3a}};
const MAPS={crypt:{n:'Sunken Crypt',d:'Torchlit stone arena',floor:0x6a5c90,bg:0x120d24},forest:{n:'Whisperwood',d:'Moonlit forest clearing',floor:0x4f8a46,bg:0x0c1f1a},ember:{n:'Ember Wastes',d:'Black rock and lava',floor:0x7a4438,bg:0x240c0a}};

// Story unlocks. p.u counts rewards earned; survival heroes have no p.u and keep their three class abilities
const EXTRA={knight:['Judgement','bomb',12,3],ranger:['Frost trap','frost',11,1.2],mage:['Arcane burst','nova',8,2.4],rogue:['Knife fan','fan',7,1.3],reaver:['Earthsplitter','bomb',9,3.6]};
const unlocked=(p,i)=>p.ms||(p.u==null?i<3||!!p.x4:p.u>=[1,2,3,5][i]);
const reward=(c,n)=>[CL[c].sk[0][0],CL[c].sk[1][0],CL[c].sk[2][0],'Life Leech',EXTRA[c][0],'Swiftness','Empowered '+CL[c].sk[0][0],'Second Wind','Mastery'][n-1];
const REWARD_TEXT=['New ability','New ability','New ability','Heal for 4% of the damage you deal','A new fourth ability','Move 15% faster','50% stronger with a shorter cooldown','Once per stage, get back up after falling','All cooldowns 20% shorter'];

// Worn gear colour by tier: 0 is the starting look, then common, rare, epic, legendary
const WEAR=[0,0x2fd1a5,0x3f8cff,0xb45cff,0xff9a2e];
// A dropped item or a shop upgrade both change the look
const gearTiers=p=>{const t=(slot,r,bought)=>p.g?.[slot]>0?Math.min(4,Math.max((r|0)+1,1+(bought|0))):0;return{w:t('w',p.wr,p.b?.[1]),a:t('a',p.ar,p.b?.[2]),t:t('t',p.tr,p.b?.[3]),h:t('h',p.hr)}};

export {HEAD,WEAR,gearTiers,EXTRA,unlocked,reward,REWARD_TEXT,VER,$,rnd,pick,clamp,dist,esc,load,save,CL,MOB,BOSSES,RAR,GEAR,BK,MAPS};
