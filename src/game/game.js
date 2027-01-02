import {skeletonMesh} from './models.js';
import {speak,updateBubbles,clearBubbles,bubbleHooks} from './bubbles.js';
import {DIFF,bestKey,TRAITS,MAPTWIST,PERKS,MAPMOB,SPECIAL,SPECIAL_NAME,TWISTS,seeded,dailyFor,dailyBest,saveDaily,offerFor} from './survival.js';
import {STEPS,enterStep,stepDone} from './tutorial.js';
import {KING,toughen,bossPhase,dressKing,kingEnd} from './king.js';
import {endingScript,endingMessage} from '../story/ending.js';
import {playCutscene,stopCutscene,skipCutscene} from '../ui/cutscene.js';
import {TIP,thingMesh} from './campaign.js';
import {CHAPTERS,LEVELS,levelIndex,foe,migrate,migrateStars,storyXp,withPuzzleStars,MAX_STARS} from '../story/index.js';
import {SMASH} from '../story/rules.js';
import {chaptersHtml,wireChapters} from '../ui/chapters.js';
import {blocking,frameAt,script} from '../ui/director.js';
import * as I from './inventory.js';
import {swapKey,swapStatus,trySwap} from './petswap.js';
import * as F from './craft.js';
import {SETS,hasSet,setCount,setName,setValue} from './sets.js';
import {itemModel} from './items.js';
import {forgeHtml,shopHead,stallTip} from '../ui/forge.js';
import {tutorialHtml} from '../ui/tutorialscreen.js';
import {dailyHtml} from '../ui/daily.js';
import {welcomeHtml} from '../ui/welcome.js';
import {creatorScreen,forgetDraft} from '../ui/creator.js';
import {clean as cleanFace,DEFAULT as PLAIN_FACE} from './looks.js';
import {emblem,colour as classColour} from '../ui/emblem.js';
import {coopHtml,joinScan,stopJoinScan,showCode,roomTyped} from '../ui/coop.js';
import {importSave} from '../ui/savefile.js';
import {puzzleHtml,solvedHtml} from '../ui/puzzle.js';
import * as Z from './puzzles.js';
import {stall} from './stalls.js';
import {objective,puzzleSpots,tutorialSpots} from '../story/places.js';
import {PETS,petName} from './avatar.js';
import {makePet,heel,movePet,lead,FETCH,REACH} from './pet.js';
import {newMind,think,bagCount,newFind} from './petmind.js';
import {invHtml,enchanted,nextFate,setHtml,hex} from '../ui/inventory.js';
import * as P from './progress.js';
import {CAPES,TITLES,titleName} from './achievements.js';
import * as C from './card.js';
import {achievementsScreen,statsScreen,playerScreen,pumpBanner,earnedHtml,titleHtml} from '../ui/achieve.js';
import {blockArena,showArena} from './arena.js';
import {outfit,figure} from '../ui/portrait.js';
import {heroesScreen} from '../ui/heroes.js';
import {profileScreen} from '../ui/profile.js';
import {playerScreen as youScreen} from '../ui/player.js';
import {morph} from '../ui/morph.js';
import {drawHead,drawPet} from '../ui/character.js';
import {MAPART} from './mapart.js';
import {EMOTES,EMOTE_TIME,QUIPS,pose as emotePose} from './emotes.js';
import {questHtml} from './quest.js';
import {layout,keepOnRoad,showStage,hideStage,marker,tutorialLevel} from './story.js';
import * as W from './world.js';
import {showWilds,hideWilds,drawMini} from './wilds.js';
import {rollSet,setPiece} from './sets.js';
import {stats as records,endRun,track,mapBest,recordsHtml,canInstall,install} from './records.js';
import {sfx,music,hush} from './audio.js';
import {openSettings,closeSettings} from './settings.js';
import {cfg,applyGfx} from './render.js';
import * as THREE from 'three';
import Peer from 'peerjs';
import {peerOptions} from '../net.js';
import QRCode from 'qrcode';
import {shareGame} from '../ui/share.js';
import {VER,$,rnd,pick,clamp,dist,esc,load,save,CL,MOB,BOSSES,RAR,GEAR,BK,MAPS,EXTRA,unlocked,reward,REWARD_TEXT,gearTiers,ROLES,MASTER,roleOf,gearOf,baseOf,BOSSHERO,HEAD} from './data.js';
import * as T from './tasks.js';
import * as RS from './roster.js';
import {IC,icon,WIC} from './icons.js';
import {R,S,cam,sun,maxPR,size,G3,BOX,SPH,CYL,CONE,FLAT,TOR,ARC,RING,OCT,DISC,BODY,ROBE,mats,mat,part,PH,LIT,cache,dummy,col,bake,repaint,tex,restore,dataTex,soft,glows,glow,label,shadowMat,shadow,floor,crypt,flames,WN,weapon,limb,leg,arm,hero,BC,eyes,mobMesh,dropMesh,views,sync,FX,ring,AN,amats,addm,ARCG,ORB,anim,spark,burst,decal,radial,ice,scorch,patch,flame,numText,slash,pillar,effect,dress,attackPose,mobStatus,frame,nextFrame,lowerRes,stepFx,stone,grass,scenery,build,setMap} from './render.js';
// ---------- Simulation (solo and host) ----------
let G=null,V=null,myId='me',role='solo',paused=false,npc=null,netBag=null;const bagSent={};
const bagOpt=o=>({...load('bag',o)}); // the bag settings follow the player from game to game
const pk=(p,id)=>(p.pk||{})[id]|0;
const stats=p=>{const c=CL[p.c],l=(1+.12*(p.lv-1))*(p.ms?MASTER:p.bh?BOSSHERO:1);return{dmg:c.dmg*l*(1+p.g.w/100)*(1+.15*pk(p,'dmg'))*(hasSet(p,'showoff',2)?1.1:1),mhp:Math.round((c.hp*l+p.g.a+(p.g.h|0))*(1+.2*pk(p,'hp'))),crit:.08+p.g.t/200+(p.g.h|0)/2000+.08*pk(p,'crit')+(hasSet(p,'rogue',2)?.15:0)}};
function mkPlayer(id,name,role,i){const h=CL[role],ms=h?.master?1:0,bh=h?.bossHero?role:'',c=ms?ROLES[0]:bh?h.base:role,p={id,name,c,...(ms?{ms,sw:0,cdk:{}}:{}),...(bh?{bh}:{}),x:i*2-3,z:4,r:Math.PI,lv:1,xp:0,gold:0,pot:2,g:{w:0,a:0,t:0,h:0},b:{},pk:{},sd:0,sk:0,sr:0,gn:{...I.START},cd:[0,0,0,0],acd:0,sh:0,fr:0,down:false,in:{x:0,z:0,a:0,q:[]}};p.hp=p.mhp=stats(p).mhp;return p}
const power=p=>{const s=stats(p);return Math.round(s.dmg*(1+s.crit)/CL[p.c].rate+s.mhp/5)},ev=e=>G.ev.push(e),say=(text,to,col)=>ev({t:'m',text,to,col});
function spawn(k,scale,boss,at,idle){const a=rnd(6.28),e={id:++G.nid,k,x:Math.cos(a)*19,z:Math.sin(a)*19,idle,boss,cd:2,slow:0,tele:0,n:0};
 const n=Object.keys(G.p).length,m=MOB[k];
 e.hp=e.mhp=boss?650*scale*(.6+.4*n):m.hp*scale;const late=G.mode=='wave'?Math.max(0,G.wave-15):0,tw=G.daily?.twist;
 e.hp=e.mhp*=1+.07*late+.002*late*late;if(tw=='swarm'&&!boss)e.hp=e.mhp*=.75;
 e.dmg=(boss?22:m.dmg)*(G.mode=='wave'?(1+.04*G.wave+.001*G.wave*G.wave)*(1+.035*late)*(tw=='glass'?1.4:1):.7+.3*scale);e.sp=(boss?2.6:m.sp*(1+Math.min(.3,G.wave*.008)))*(tw=='fast'?1.3:1);e.name=boss||'';if(G.mode=='wave'){const D=DIFF[G.diff],early=clamp((16-G.wave)/12,0,1),ramp=clamp(G.wave/14,0,1);e.hp=e.mhp*=(1+(D.hp-1)*ramp)*(1+.05*early);e.dmg*=(1+(D.dmg-1)*ramp)*(1+.08*early)}
 if(G.mode=='story'&&G.tut==null){e.hp=e.mhp*=boss?1.6+.55*G.lv.power:1.25;e.dmg*=boss?1.35:1.45;e.sp*=1.08;if(G.hard){e.hp=e.mhp*=1.4;e.dmg*=1.28}}if(G.mode=='story'){if(boss){at=G.L.end;e.idle=true}const src=at||G.en.find(q=>q.boss)||G.p.me;e.x=src.x+(boss?0:rnd(5)-2.5);e.z=src.z+(boss?0:rnd(5)-2.5)}if(G.mode=='end')wild(e,k,boss,at);bound(e);if(boss)Object.assign(e,{ab:weave(BK[boss].ab,[...BK[boss].more,...(G.hard||G.mode=='wave'&&G.diff!='normal'?['Soul Drain']:[])]),kit:BK[boss].c,wait:0});if(boss&&G.mode=='story')toughen(e,G.lv.power,G.lv.bossMoves);G.en.push(e);if(boss){ev({t:'s',n:'boss'});say(boss+' has arrived',null,3)}return e}
function bound(o){if(G.mode=='end'){if(G.w)W.block(G.w,o,G.open,G.limit)}else if(G.mode=='story'){keepOnRoad(G.L,o);if(G.gateZ!=null&&o.z<G.gateZ+1)o.z=G.gateZ+1}else{o.x=clamp(o.x,-21,21);o.z=clamp(o.z,-21,21);blockArena(G.map,o,o.k===undefined?0:o.id%2?.07:-.07)}return o}
function drop(x,z,r,slot){G.drops.push({...bound({x,z}),id:++G.nid,r,slot,c:pick(Object.values(G.p)).c,v:rnd(3)|0,life:slot=='q'?1e9:40})}
function matDrop(x,z,m){drop(x,z,0,'m');G.drops.at(-1).m=m}
const allHad=d=>Object.keys(G.p).every(id=>d.had.includes(id));
function loot(e){
 const q=Math.random(),at=()=>[e.x+rnd(3)-1.5,e.z+rnd(3)-1.5];
 if(e.boss){matDrop(...at(),'core');Object.assign(G.drops.at(-1),{had:[],life:1e9}); // one each: it waits until every player has taken it
 matDrop(...at(),'gem');matDrop(...at(),'iron')}else if(e.tr||e.elite){if(q<.35)matDrop(...at(),'gem');else matDrop(...at(),'iron')}else if(q<.09)matDrop(...at(),'bone');else if(q<.15)matDrop(...at(),'iron');
 if(e.boss){for(let i=0;i<3+Object.keys(G.p).length;i++)drop(e.x+rnd(4)-2,e.z+rnd(4)-2,Math.random()<.65?2:3,pick(I.KINDS));for(let i=0;i<5;i++)drop(e.x+rnd(5)-2.5,e.z+rnd(5)-2.5,0,'c');return}
 if(Math.random()<.35)drop(e.x+rnd(2)-1,e.z+rnd(2)-1,0,'c');
 if(Math.random()>.2)return;const v=Math.random(),r=G.mode=='end'?W.gearRarity(v,G.tier):v<.03?3:v<.12?2:v<.38?1:0;drop(e.x,e.z,r,Math.random()<.3?'p':pick(I.KINDS))}
function hurt(e,d,p,echo){if(e.hp<=0||frozen())return;if(e.boss&&G.mode=='story'&&waiting())return;e.idle=false;if(e.shield>0)d*=.3;if(e.tr==1)d*=.6;if(G.daily?.twist=='glass')d*=1.4;const crit=Math.random()<stats(p).crit;d*=crit?2:1;d=Math.round(d);p.sd=(p.sd||0)+Math.min(d,e.hp);e.hp-=d;if(pk(p,'vamp')&&!p.down)p.hp=Math.min(p.mhp,p.hp+d*.03*pk(p,'vamp'));if(pk(p,'frost')&&Math.random()<.15*pk(p,'frost'))e.slow=2.5;
 if(!echo&&pk(p,'chain')&&Math.random()<.2*pk(p,'chain'))G.en.filter(o=>o!==e&&o.hp>0&&dist(o,e)<6).slice(0,2).forEach(o=>{ev({t:'f',x:o.x,z:o.z,r:1.4,c:0x8fe9ff});hurt(o,d*.5,p,true)});
 if(p.u>=4)p.hp=Math.min(p.mhp,p.hp+d*.04);ev({t:'f',k:'num',x:e.x,z:e.z,v:d,cr:crit});
 if(e.hp>0)return;if(crit&&hasSet(p,'rogue',4))p.cd[0]=0;if(p.fr>0&&hasSet(p,'reaver',4))p.fr=Math.max(p.fr,4); // Nightbloom and Ashbringer
 if(G.mode=='end')wildKill(e,p);if(!e.boss&&MOB[e.k].boom)hazard(e.x,e.z,3,.8,e.dmg);if(e.tr==3)hazard(e.x,e.z,3.5,.9,e.dmg*1.5);if(e.tr&&Math.random()<.25)drop(e.x,e.z,1,pick(I.KINDS));loot(e);G.kills++;if(e.tr||e.elite)G.ek=(G.ek|0)+1;if(e.tr)G.elk=(G.elk|0)+1;p.sk=(p.sk||0)+1;if(e.elite&&G.mode=='wave')drop(e.x,e.z,G.wave>20?2:1,pick(I.KINDS));
 if(e.boss==KING)G.kingBody=e; // kept for the film of his end
 if(e.boss)G.bk=(G.bk|0)+1;const base=e.boss?150:MOB[e.k].xp||[12,10,25,16,16,18,25,20,20][e.k],xp=G.mode=='story'?Math.round(base*storyXp(G.stage)):G.mode=='end'?Math.round(base*W.foeScale(G.tier).xp):base;ev({t:'f',k:'xp',x:e.x,z:e.z,v:xp});
 gainXp(xp)}
function gainXp(xp){for(const q of Object.values(G.p)){q.xp+=xp;while(q.xp>=q.lv*60){q.xp-=q.lv*60;q.lv++;q.mhp=stats(q).mhp;q.hp=q.mhp;say('Level '+q.lv+'! Damage and health up',q.id,3);ev({t:'u',to:q.id,x:q.x,z:q.z,c:0xffd040})}}}
// by is the foe that struck, for the Dawnwarden shield to throw the hit back at
function damage(p,d,by){if(p.down)return;p.hurtT=5;if(G.daily?.twist=='glass')d*=1.4;if(p.sh>0&&by?.hp>0&&hasSet(p,'knight',4))hurt(by,d,p,true);p.hp-=d*(p.sh>0?.25:1);if(G.tut!=null)p.hp=Math.max(p.hp,p.mhp*.15);if(p.hp<=0&&p.u>=8&&!p.wind){p.wind=true;p.hp=p.mhp*.4;say('Second Wind!',p.id,3)}if(p.hp<=0){p.hp=0;p.down=true;say(p.name+' is down',null,0)}}
const nearest=(p,r)=>G.en.reduce((b,e)=>{const d=dist(p,e);return e.hp>0&&d<r?(r=d,e):b},null);
function shoot(p,a,d,foe){if(!foe)ev({t:'s',n:p.c=='mage'?'bolt':'arrow'});G.shots.push({id:++G.nid,x:p.x,z:p.z,vx:Math.sin(a)*(foe?8:20),vz:Math.cos(a)*(foe?8:20),d,life:foe?3:.6,foe,own:p.id,k:p.c,pierce:foe?0:pk(p,'reach'),hit:[]})}
const chestAt=(o,r)=>G.things?.find(q=>(q.type=='chest'&&!q.on||SMASH[q.type])&&dist(o,q)<r+(q.fin?1:0));
function strike(p,o){o.hits=(o.hits|0)+1;o.shake=.35;const broke=o.hits>=(o.need||SMASH[o.type]||3);ev({t:'b',x:o.x,z:o.z,broke});if(!broke)return;
 if(SMASH[o.type]){G.things.splice(G.things.indexOf(o),1);p.gold+=10+G.wave;say(o.type=='cage'?'A captive is free':o.type=='grave'?'Grave destroyed':o.type=='nest'?'Nest destroyed':'Banner down',null,1);return}
 o.on=true;G.chk=(G.chk|0)+1;I.addMat(p,'iron',2);I.addMat(p,'gem');
 if(G.mode=='end')return wildChest(p,o);
 if(G.mode=='wave'){const n=25+4*G.wave;for(const q of Object.values(G.p))q.gold+=n;say(p.name+' opened a chest. Everyone gets '+n+' gold',null,3);take(p,{slot:pick(I.KINDS),r:G.wave>20?3:G.wave>8?2:1,v:rnd(3)|0});return}
 G.flags.chest=1;const gold=Math.max(30,Math.round(60*(G.lv.power+1)));p.gold+=gold;say('The chest breaks open! +'+gold+' gold',p.id,3);take(p,{slot:pick(I.KINDS),r:G.tut!=null?1:G.hard?3:2,v:rnd(3)|0});autosave()}
function skill(p,i){if(!unlocked(p,i)||p.cd[i]>0||p.down||p.carry)return;let[nm,type,cd,v]=i==3?EXTRA[p.c]:CL[p.bh||p.c].sk[i];if(i==0&&p.u>=7){v*=1.5;cd*=.75}if(p.u>=9)cd*=.8;cd*=Math.pow(.85,pk(p,'cd'));p.cd[i]=cd;p.cast=.45;p.ck=type;const s=stats(p),fx=(k,r,o=p,c)=>ev({t:'f',k,x:o.x,z:o.z,r,c}),near=(o,r)=>G.en.filter(e=>dist(o,e)<r);
 const box=(type=='nova'||type=='dash')&&chestAt(p,5);if(box)strike(p,box);
 if(type=='nova'){fx('spin',5,p,CL[p.bh||p.c].col);const struck=near(p,5).filter(e=>e.hp>0);struck.forEach(e=>hurt(e,s.dmg*v,p));
  if(i==0&&struck.length&&hasSet(p,'reaver',2)){p.hp=Math.min(p.mhp,p.hp+p.mhp*.04*Math.min(8,struck.length));fx('heal',2)}}
 if(type=='frost'){fx('frost',8);near(p,8).forEach(e=>{e.slow=4;hurt(e,s.dmg*v,p)})}
 if(type=='bomb'){const t=nearest(p,13)||p,at={x:t.x,z:t.z},meteor=p.c=='mage'&&i==0,
   wide=meteor&&hasSet(p,'mage',2)?Math.sqrt(1.3):1, // 30% more ground
   falls=meteor&&hasSet(p,'mage',4)&&(p.mc=(p.mc|0)+1)%3==0?3:1;
  fx('meteor',5*wide,at);for(let n=0;n<falls;n++){const late=n*.45;G.zones.push({...at,t:3.5+late,w:.35+late,fall:late,wide,own:p.id,hit:s.dmg*v})}}
 if(type=='fan'){const n=i==0&&hasSet(p,'ranger',2)?10:7;for(let k=0;k<n;k++)shoot(p,p.r+(k-(n-1)/2)*.18,s.dmg*v)}
 if(type=='dash'){if(i==1&&hasSet(p,'ranger',4))G.zones.push({x:p.x,z:p.z,t:8,w:.4,seen:0,own:p.id,trap:s.dmg*1.2});fx('dash',2);p.x+=Math.sin(p.r)*v;p.z+=Math.cos(p.r)*v;bound(p);p.sh=.6;fx('dash',2);near(p,3).forEach(e=>hurt(e,s.dmg*1.5,p))}
 if(type=='shield'){p.sh=hasSet(p,'knight',2)?v*1.5:v;fx('shield',2)}
 if(type=='fury'){p.fr=v;fx('fury',2)}
 if(type=='heal')for(const q of Object.values(G.p))if(!q.down&&dist(p,q)<10){q.hp=Math.min(q.mhp,q.hp+q.mhp*v);fx('heal',2,q)}}
// The master takes another class's shape. Each shape keeps its own cooldowns, and they run down while it waits
function shiftForm(p,k){
  if(!p.ms||p.down||p.carry||p.sw>0||k==p.c||!ROLES.includes(k))return;
  const part=p.mhp?p.hp/p.mhp:1;p.cdk={...p.cdk,[p.c]:p.cd};p.cd=p.cdk[k]||[0,0,0,0];delete p.cdk[k];p.c=k;p.sw=1.5;p.mhp=stats(p).mhp;p.hp=p.mhp*part;
  ev({t:'f',x:p.x,z:p.z,r:3,c:CL[k].col});ev({t:'s',n:'fury'});
  if(hasSet(p,'showoff',4)){ev({t:'f',k:'spin',x:p.x,z:p.z,r:5,c:CL[k].col});const d=stats(p).dmg*1.5;G.en.filter(e=>dist(p,e)<5).forEach(e=>hurt(e,d,p))}
}
function potion(p){if(G.daily?.twist=='nopotion')return say('No potions in today\'s challenge',p.id,0);if(G.mode=='story'&&G.phase=='boss'&&G.stage==LEVELS.length-1&&p.pot&&p.hp<p.mhp)G.flags.drank=1;if(p.pot&&!p.down&&p.hp<p.mhp){p.pot--;p.hp=Math.min(p.mhp,p.hp+p.mhp*Math.min(.9,.5+.25*pk(p,'potion')));ev({t:'f',x:p.x,z:p.z,r:2,c:0x3ee6c4})}}
function take(p,d){if(d.slot=='m'){I.addMat(p,d.m);say('+1 '+I.MATS[d.m][0],p.id,1);ev({t:'s',n:'coin',to:p.id});return}
 if(d.slot=='q'){G.got++;say('Found '+G.got+' of '+quest()[1],null,1);return}
 if(d.slot=='c'){const n=4+(rnd(8)|0);p.gold+=n;ev({t:'s',n:'coin',to:p.id});say('+'+n+' gold',p.id,3);return}
 if(d.slot=='p'){p.pot++;say('Potion +1',p.id,1);return}
 const k=d.slot;let set=d.set;
 // a set piece goes to the player of its class; with none here, it takes the finder's class
 if(set&&set!=gearOf(p)){const owner=Object.values(G.p).find(q=>gearOf(q)==set);if(owner){say(SETS[set].n+' piece sent to '+owner.name,p.id,3);p=owner}else set=gearOf(p)}
 const bonus=G.mode=='end'?W.gearBonus(G.tier):Math.max(0,Math.min(G.wave+Math.round((G.lv?.power||0)*4),40));
 let val=set?setValue(k,bonus):(d.r+1)*(k=='a'?20:9)+rnd(8)+bonus;
 val=Math.round(val/5)*5; // rounded, so that alike finds stack
 if(d.force)val=Math.max(val,I.worn(p,k)+(k=='a'?25:12));
 const v=set?0:d.v|0,r=set?3:d.r,item={k,r,v:k=='w'?v:0,c:k=='w'?set||p.c:'',val,name:set?setName(set,k):RAR[r][0]+' '+(k=='w'?WN[p.c][v]:k=='h'?HEAD[gearOf(p)]:GEAR[k][v]),...(set?{set}:{})};
 const was=power(p),got=I.gain(p,item);
 if(got.sold)say('Bag full: sold '+got.sold.item.name+' for '+got.sold.gold+' gold',p.id,0);
 if(got.equipped){fit(p);ev({t:'u',to:p.id,x:p.x,z:p.z,c:set?SETS[set].col:RAR[r][1],col:r,name:item.name,a:was,b:power(p)})}else say('Bagged: '+item.name,p.id,r)}
// The class of a worn set weapon, if there is one
const setW=p=>p.st?.includes('w')?gearOf(p):'';
// Tell the achievements whenever the number of set pieces worn changes
let setsOn=0;
const countSet=me=>{const n=setCount(me);if(n!=setsOn){setsOn=n;P.endless('setworn',n)}};
// Health follows what is worn
const fit=p=>{p.mhp=stats(p).mhp;p.hp=Math.min(p.hp,p.mhp)};
// Anything a hero does with their own bag
function invAct(p,[type,x,y]){
  if(!p)return;
  if(type=='equip'&&I.equip(p,x))fit(p);
  if(type=='best'&&I.equipBest(p))fit(p);
  if(type=='destroy'){const n=I.destroy(p,x,y);if(n)say('+'+n+' enchanting dust',p.id,2)}
  if(type=='destroymany'){const{n,dust}=I.destroyMany(p,x);if(n)say(n+' item'+(n>1?'s':'')+' turned to dust, +'+dust+' dust',p.id,2)}
  if(type=='opt')I.setOptions(p,x);
  if(type=='pet')swapPet(p,x,y);
  if((type=='forge'||type=='enhance'||type=='refine')&&atForge(p))craft(p,type,x,y);
  if(type=='vendor'&&(G.mode!='wave'||G.shopT>0)&&SHOPS.some(s=>dist(p,s)<4)){const{n,gold}=I.vendorSell(p),d=I.vendorDust(p),s=k=>k+' item'+(k>1?'s':''),told=[n&&'Sold '+s(n)+' for '+gold+' gold',d.n&&s(d.n)+' turned to dust, +'+d.dust+' dust'].filter(Boolean);if(told.length){say(told.join('. '),p.id,3);ev({t:'s',n:'coin',to:p.id})}}
}
// Work at the Rune Forge: only beside it, and only while it is open
const atForge=p=>!p.down&&(G.mode!='wave'||G.shopT>0)&&SHOPS.some(s=>s.forge&&dist(p,s)<4);
function craft(p,type,x,y){
  const was=power(p),done=(name,c)=>{fit(p);ev({t:'u',to:p.id,x:p.x,z:p.z,c,name,a:was,b:power(p)})};
  if(type=='enhance'){const it=F.enhance(p,x);if(it)done(it.name,RAR[it.r][1])}
  if(type=='forge'){const made=F.forge(p,x,y,'Forged '+WN[p.c][y]);if(made){if(made.equipped)done(made.item.name,RAR[x][1]);else say('Forged into your bag: '+made.item.name,p.id,x)}}
  if(type=='refine'){const n=F.refine(p,x,y);if(n)say('+'+n+' '+I.MATS['d'+(x+1)][0],p.id,2)}
}
// Waves come from a seeded source in the daily challenge, so everyone gets the same ones
const trait=(e,n)=>{if(!n)return;e.tr=n;if(n==2)e.sp*=1.45},leech=e=>{if(e?.tr==4&&e.hp>0)e.hp=Math.min(e.mhp,e.hp+e.mhp*.12)};
const rollTrait=()=>G.wave>=12&&wr()<DIFF[G.diff].elite?1+(wr()*4|0):0;
function startTwist(){const[type,text]=MAPTWIST[G.map];G.twist=type;
 for(let i=0,n={graves:3,vines:10,lava:5}[type];i<n;i++){const a=i*6.28/n+wr()*.8,r=7+wr()*9,at=bound({x:Math.cos(a)*r,z:Math.sin(a)*r});thing(type=='graves'?'grave':type=='vines'?'vine':'lava',at.x,at.z,{t:1+wr()*2,r:type=='lava'?1.5:3,age:0,shake:0})}
 say(text,null,3)}
function twistTick(dt,alive){for(const o of G.things){
 if(o.type=='grave'){o.shake-=dt;if((o.t-=dt)<0){o.t=4;if(G.en.length<24)spawnAt(pick([0,MAPMOB[G.map]]),o)}}
 if(o.type=='vine')for(const p of alive)if(dist(p,o)<o.r)p.slow=Math.max(p.slow,.2);
 if(o.type=='lava'){o.r=Math.min(5,1.5+(o.age+=dt)*.1);for(const p of alive)if(dist(p,o)<o.r*.9)damage(p,p.mhp*.05*dt)}}}
// After each boss: an item, another perk or potions
const rewards=p=>{const dry=G.daily?.twist=='nopotion';return[G.wave>=30?3:2,dry]};
function chooseReward(p,i){if(!p.rw||i<0||i>2)return;p.rw=null;
 if(i==0){const slot=[...I.KINDS].sort((a,b)=>(p.g[a]|0)/(a=='a'?20:9)-(p.g[b]|0)/(b=='a'?20:9))[0];take(p,{slot,r:G.wave>=30?3:2,v:rnd(3)|0,force:true})}
 const perks=i==1?offerFor(p,G.daily?seeded(G.daily.date+'r'+G.wave):Math.random):[];
 if(perks.length){p.offer=perks;p.offerT=PICK_TIME}
 else if(i==1||i==2&&G.daily?.twist=='nopotion'){p.gold+=150+6*G.wave;say('Gold reward',p.id,3)}
 else if(i==2){p.pot+=3;say('Potion +3',p.id,1)}}
const wr=()=>G.rand?G.rand():Math.random(),spot=r=>{const a=wr()*6.28;return bound({x:Math.cos(a)*r,z:Math.sin(a)*r})};
// Picking a perk in Survival and co-op: ten seconds, with every foe frozen. When time is up the first card
// flashes for a moment, then is taken
const PICK_TIME=10,PICK_FLASH=1;
const frozen=()=>G.mode=='wave'&&Object.values(G.p).some(p=>p.offer);
function offerTick(p,dt){if(p.offer&&(p.offerT-=dt)<=-PICK_FLASH)choosePerk(p,0)}
function choosePerk(p,i){const perk=PERKS[p.offer?.[i]];if(!perk)return;p.offer=null;p.pk=p.pk||{};p.pk[perk.id]=pk(p,perk.id)+1;
 if(perk.id=='potion'&&G.daily?.twist!='nopotion')p.pot+=2;const was=p.mhp;p.mhp=stats(p).mhp;p.hp+=Math.max(0,p.mhp-was);
 say(p.name+' took '+(CL[p.c].rng>5&&perk.r||perk.n),null,1)}
function placeChest(guards){const at=spot(16);thing('chest',at.x,at.z,{shake:0,w:G.wave});for(let i=0;i<guards;i++)spawnAt(pick([0,MAPMOB[G.map]]),at)}
function spawnAt(k,at){const e=spawn(k,1+G.wave*.07+G.wave*G.wave*.004);e.x=at.x+rnd(4)-2;e.z=at.z+rnd(4)-2;bound(e);return e}
function newWave(){G.wave++;G.timer=60;const w=G.wave,P=Object.values(G.p),daily=G.daily;
 if(daily)G.rand=seeded(daily.date+':'+w);
 const bossEvery=daily?.twist=='boss'?5:10,isBoss=w%bossEvery==0;G.special=isBoss||w<6?null:SPECIAL[w%10]||null;
 G.things=G.things.filter(o=>o.type=='chest'&&!o.on&&o.w>w-3);G.hold=0; // unopened chests stay for two more waves
 let n=Math.round((5+w*1.5)*(.6+.4*P.length)*(daily?.twist=='swarm'?1.5:1));
 if(G.special=='elite')n=Math.round(n/2);
 for(let i=0;i<n;i++){const k=w>2&&wr()<.2?MAPMOB[G.map]:wr()<.5?0:w>2&&wr()<.4?1:w>4&&wr()<.4?2:w>3?3:0;G.pend.push(k+100*rollTrait())}
 for(const p of P){p.slow=p.burn=0;if(p.down){p.down=false;p.hp=p.mhp/2}else p.hp=Math.min(p.mhp,p.hp+p.mhp*.2);p.rv=0;
  if(w==15&&!p.x4){p.x4=true;say('Fourth ability unlocked: '+EXTRA[p.c][0],p.id,3);ev({t:'u',to:p.id,x:p.x,z:p.z,c:0xffd040})}}
 if(isBoss)spawn(2,1+w*.07+w*w*.003,BOSSES[wr()*BOSSES.length|0]);
 if(G.special=='elite')for(let i=0;i<1+P.length;i++){const e=spawnAt(MAPMOB[G.map],spot(15));e.elite='Elite';e.hp=e.mhp*=3.5;e.dmg*=1.15;if(w>=12)trait(e,1+(wr()*4|0))}
 if(G.special=='shrine'){thing('shrine',0,0);G.need=20}
 if(G.special=='rush'){G.timer=40;for(let i=0;i<3;i++)placeChest(0)}
 else if(w%3==0)placeChest(w<10?1:2);
 G.twist=null;if(!isBoss&&w>=9&&w%5==4)startTwist();
 // perks are offered every 5 waves, the same three for everyone on the daily challenge
 if(w%5==0)for(const p of P){if(p.offer)choosePerk(p,0);p.offer=offerFor(p,daily?seeded(daily.date+'p'+w):Math.random);p.offerT=PICK_TIME}
 ev({t:'s',n:'wave'});say('Wave '+w+(G.special?': '+SPECIAL_NAME[G.special]:''),null,G.special?3:1)}
// Shrine progress, shrine reward and reviving downed friends
function waveTick(dt,alive){
 const shrine=G.things.find(o=>o.type=='shrine');
 for(const o of G.things)if(o.type=='chest')o.shake-=dt;
 if(shrine){if(alive.some(p=>dist(p,shrine)<7))G.hold+=dt;
  if(G.hold<G.need){if(G.en.length+G.pend.length<4)G.pend.push(rnd(1)<.5?0:MAPMOB[G.map])}
  else{G.things=G.things.filter(o=>o!==shrine);for(const p of Object.values(G.p)){p.gold+=40+4*G.wave;if(G.daily?.twist!='nopotion')p.pot++;p.down=false;p.hp=p.mhp}say('Shrine held! Healed, a potion and gold for all',null,3)}}
 for(const p of Object.values(G.p)){if(!p.down){p.rv=0;continue}const friend=alive.find(q=>dist(p,q)<2.6);
  p.rv=friend?(p.rv||0)+dt:0;if(friend)p.helper=friend.name;
  if(friend&&(p.rvFx=(p.rvFx||0)-dt)<0){p.rvFx=.5;ev({t:'f',x:p.x,z:p.z,r:2.6,c:0x3dff7a})}
  if(p.rv>=3){p.down=false;p.hp=p.mhp*.4;p.rv=0;friend.sr=(friend.sr||0)+1;say(friend.name+' revived '+p.name,null,1)}}
 twistTick(dt,alive);
 return G.things.some(o=>o.type=='shrine'||o.type=='grave')||(G.special=='rush'&&G.things.some(o=>o.type=='chest'&&!o.on&&o.w==G.wave))}
function questReward(){const{item:[slot,r],gold}=G.lv.reward;for(const p of Object.values(G.p)){p.gold+=gold;take(p,{slot,r,v:rnd(3)|0})}}
function unlock(n){for(const p of Object.values(G.p))if(p.u<n){p.u=n;ev({t:'a',n,c:p.bh||p.c})}}
function update(dt){const P=Object.values(G.p),alive=P.filter(p=>!p.down),held=frozen();
 for(const p of P){p.cd=p.cd.map(c=>Math.max(0,c-dt));if(p.ms){p.sw-=dt;for(const k in p.cdk)p.cdk[k]=p.cdk[k].map(c=>Math.max(0,c-dt))}offerTick(p,dt);if(p.rw&&role!='solo'&&(p.rwT-=dt)<=0)chooseReward(p,0);p.acd-=dt;if(p.hurtT>0)p.hurtT-=dt;p.sh-=dt;p.fr-=dt;p.cast-=dt;p.slow-=dt;if(!held)p.burn-=dt;if(!held&&p.burn>0&&!p.down)damage(p,p.mhp*.025*dt);
  for(const q of p.in.q.splice(0))Array.isArray(q)?invAct(p,q):q>=40?shiftForm(p,ROLES[q-40]):q>=30?chooseReward(p,q-30):q>=20?!(p.offerT<=0)&&choosePerk(p,q-20):q==3?potion(p):q>=10?buy(p,q-10):skill(p,q==4?3:q);
  if(p.down)continue;const c=CL[p.c],m=Math.hypot(p.in.x,p.in.z);
  if(p.busy>0){p.busy-=dt}else if(m>.15){const k=c.sp*(p.carry?.85:1)*(p.u>=6?1.15:1)*(1+.12*pk(p,'speed'))*(p.slow>0?.55:1)*dt/Math.max(1,m);p.x+=p.in.x*k;p.z+=p.in.z*k;bound(p);p.r=Math.atan2(p.in.x,p.in.z)}
  if(p.in.a&&p.acd<=0&&!p.carry){p.acd=c.rate*(p.fr>0?.5:1);p.n=(p.n|0)+1;const rng=c.rng<=5?c.rng*(1+.25*pk(p,'reach')):c.rng,t=nearest(p,rng+1)||chestAt(p,rng+1);if(t)p.r=Math.atan2(t.x-p.x,t.z-p.z);
   if(c.rng>5)shoot(p,p.r,stats(p).dmg);else{ev({t:'f',k:'slash',x:p.x,z:p.z,a:p.r,r:p.c=='knight'||p.c=='reaver'?rng:2*rng/c.rng,c:p.fr>0?0xff3a5a:p.c=='knight'?0x9fd0ff:p.c=='reaver'?0xff6a2a:0xff5d8f,d:p.n%2?1:-1,cr:p.wr>1});G.en.filter(e=>dist(p,e)<rng+(e.boss?1:0)).forEach(e=>hurt(e,stats(p).dmg,p));const box=chestAt(p,rng+.6);if(box)strike(p,box)}}
  G.drops=G.drops.filter(d=>{if(dist(p,d)>(p.pt==1&&'cpm'.includes(d.slot)?FETCH:REACH)||d.had?.includes(p.id))return true;take(p,d);d.had?.push(p.id);return !!d.had&&!allHad(d)})}
 if(!held)hazards(dt,alive);
 for(const f of G.zones){if(held)break; // traps and fires wait too, so none is used up on a foe that cannot be hurt
  f.t-=dt;
  if(f.fall>0&&(f.fall-=dt)<=0)ev({t:'f',k:'meteor',x:f.x,z:f.z,r:5*f.wide}); // a later fall of the same Meteor
  if((f.w-=dt)>0)continue;const o=G.p[f.own],wide=f.wide||1;
  if(f.trap){f.w=.2;if(!o)continue;if(G.en.some(e=>e.hp>0&&dist(f,e)<2.5)){ev({t:'f',k:'frost',x:f.x,z:f.z,r:4});G.en.filter(e=>dist(f,e)<4).forEach(e=>{e.slow=4;hurt(e,f.trap,o)});f.t=0}else if(f.seen++%4==0)ev({t:'f',k:'frost',x:f.x,z:f.z,r:1.2});continue}
  f.w=.5;ev({t:'f',k:'burning',x:f.x,z:f.z});if(!o)continue;if(f.hit){G.en.filter(e=>dist(f,e)<5*wide).forEach(e=>hurt(e,f.hit,o));f.hit=0}G.en.filter(e=>dist(f,e)<4*wide).forEach(e=>{e.burn=2.5;e.by=f.own})}
 G.zones=G.zones.filter(f=>f.t>0);
 for(const e of G.en){if(held)continue;if(e.burn>0){e.burn-=dt;if((e.bt=(e.bt||0)-dt)<=0&&G.p[e.by]){e.bt=.6;hurt(e,stats(G.p[e.by]).dmg*.3,G.p[e.by])}}if(e.hp<=0||!alive.length)continue;if(G.mode=='end'&&!e.boss&&roam(e,dt,alive))continue;if(e.idle){if(!(e.boss&&G.mode=='story'&&waiting())&&alive.some(p=>dist(p,e)<(e.boss?14:11)))e.idle=false;else continue}bound(e);const t=alive.reduce((a,b)=>dist(e,a)<dist(e,b)?a:b),d=dist(e,t),a=Math.atan2(t.x-e.x,t.z-e.z);
  e.slow-=dt;e.cd-=dt;e.atk-=dt;e.r=a;const sp=e.sp*(e.slow>0?.4:1),sh=!e.boss&&MOB[e.k].shoot;
  if(e.boss){e.shield-=dt;e.fury-=dt;if(e.go&&e.wait<=dt){e.x=e.go.x;e.z=e.go.z;e.go=null}if(e.wait>0){e.wait-=dt;continue}}
  if(d>(sh?8:e.boss?(e.kit[0]=='ranger'||e.kit[0]=='mage'?8:2.8):1.2)){e.x+=Math.sin(a)*sp*dt;e.z+=Math.cos(a)*sp*dt}
  if(e.cd<=0){
   if(e.boss){const story=G.mode=='story',low=e.hp<e.mhp*.4;if(low&&!e.enraged){e.enraged=true;e.sp*=1.2;say(e.name+' is enraged!',null,3);ev({t:'f',k:'fury',x:e.x,z:e.z,r:3})}e.cd=(story?(low?1.25:1.9)*(G.hard?.85:1):(low?1.6:2.4)*DIFF[G.diff].cd)*(e.fury>0?.6:1)*(e.pace||1);if(story)bossPhase(e,G,{say,ev});if(d<3)damage(t,e.dmg*.6,e);bossMove(e,t,alive);e.atk=.6}
   else if(sh){e.cd=G.mode=='wave'&&G.wave<8?2.3:1.9;e.atk=.5;shoot(e,a,e.dmg,1)}else if(d<1.6){e.cd=G.mode=='wave'&&G.wave<8?1.1:.95;e.atk=.5;damage(t,e.dmg,e);leech(e);const fx=MOB[e.k].fx;if(fx)t[fx]=2}}}
 for(const s of G.shots){if(held&&s.foe)continue;s.x+=s.vx*dt;s.z+=s.vz*dt;s.life-=dt;
  if(s.foe){const p=alive.find(p=>dist(p,s)<.8);if(p){const by=G.en.find(q=>q.id==s.own);damage(p,s.d,by);leech(by);s.life=0}}else{const e=!held&&G.en.find(e=>e.hp>0&&!s.hit.includes(e.id)&&dist(e,s)<(e.boss?1.8:.8));if(e&&G.p[s.own]){s.hit.push(e.id);hurt(e,s.d,G.p[s.own]);if(s.pierce>0)s.pierce--;else s.life=0}const box=s.life>0&&G.p[s.own]&&chestAt(s,1.1);if(box){strike(G.p[s.own],box);s.life=0}}}
 G.shots=G.shots.filter(s=>s.life>0);G.en=G.en.filter(e=>e.hp>0);G.drops=G.drops.filter(d=>(d.life-=dt)>0).filter((d,i,a)=>d.had?!allHad(d):d.slot=='q'||d.set||i>a.length-30); // a player who left is not waited for
 while(!held&&G.pend.length&&G.en.length<32){const v=G.pend.pop();trait(spawn(v%100,1+(G.mode=='story'?G.lv.power*.35:G.wave*.07+G.wave*G.wave*.004)),v/100|0)}
 if(G.over)return;
 if(G.mode=='wave'){if(held){}else if(G.shopT>0){if((G.shopT-=dt)<=0){G.shopT=0;newWave()}}else{const busy=waveTick(dt,alive);G.timer-=dt;const clear=!G.en.length&&!G.pend.length;
  if(G.wave&&G.wave%10==0){if(clear){G.shopT=45;for(const p of P){if(p.down){p.down=false;p.hp=p.mhp/2}p.rw=rewards(p);p.rwT=20}ev({t:'clear',surv:G.wave/10,diff:G.diff});say('The vendors have arrived',null,3)}}else{if(clear&&!busy&&G.timer>3)G.timer=3;if(!clear&&G.timer<=10&&G.timer>0&&G.warned!=G.wave){G.warned=G.wave;ev({t:'s',n:'warn'});say('Next wave in 10s: '+(G.en.length+G.pend.length)+' foes still standing',null,3)}if(G.timer<=0)newWave()}}}
 else if(G.mode=='end'){if(alive[0])endTick(dt,alive[0])}
 else{storyTick(dt,alive);if(G.tut!=null)tutorialTick(dt,alive[0])}
 if(!alive.length&&G.mode=='end')return wildFall();
 if(!alive.length){G.over=true;for(const p of P)p.offer=p.rw=null;ev({t:'over',sum:G.mode=='wave'?{wave:G.wave,diff:G.diff,daily:G.daily,players:Object.values(G.p).map(p=>({name:p.name,tt:p.tt,f:p.f,c:roleOf(p),dmg:Math.round(p.sd||0),kills:p.sk||0,rev:p.sr||0}))}:null})}}
function snapshot(){const held=frozen(),o={p:Object.values(G.p).map(({in:_,inv,eq,opt,up,...p})=>({...p,pw:power(p),swap:swapStatus(p,stageKey(),G.en,G.over)})),en:G.en.map(({id,k,x,z,r,hp,mhp,boss,name,slow,burn,shield,kit,elite,atk,tr,ph})=>({atk:!held&&atk>0,tr,ph,id,k,x,z,r,hp,mhp,boss,name,elite,kit,sd:shield>0,fz:held||slow>0,bn:burn>0})),sh:G.shots.map(({id,x,z,foe,k,vx,vz})=>({id,x,z,foe,k,a:Math.atan2(vx,vz)})),dr:G.drops,wave:G.wave,timer:G.timer,left:G.en.length+G.pend.length,elk:G.elk|0,ek:G.ek|0,chk:G.chk|0,diff:G.diff,map:G.map,kills:G.kills,bk:G.bk|0,shop:G.shopT,ev:G.ev,mode:G.mode,obj:'',daily:G.daily,
  special:G.special=='shrine'?(G.things.some(o=>o.type=='shrine')?'Hold the shrine '+Math.floor(G.hold)+'/'+G.need+'s':''):SPECIAL_NAME[G.special]||'',
  th:G.mode=='wave'?G.things.map(({id,type,x,z,on,shake,r})=>({id,type,x,z,on,shake,r})):undefined};
 if(G.twist&&G.things.some(o=>o.type!='chest'))o.twist=G.twist;
 if(G.mode=='end')o.end={lv:G.tier,secs:G.secs,map:G.w.n+1,land:W.TERRAINS[W.terrainAt(G.w,G.p.me.z)].n,cp:G.cpn,boss:G.boss};
 if(G.mode=='story'){const s=G.lv,pl=Object.values(G.p)[0],next=G.phase=='quest'&&G.step==0?s.unlock?.goal:G.phase=='boss'?s.unlock?.boss:0;o.obj='Stage '+(G.stage+1)+': '+s.name+'<br>'+(G.phase=='talk'?'Speak to '+s.guide.name:G.phase=='quest'?quest()[2]:G.phase=='boss'?'Defeat '+foe(s):'Return to '+s.guide.name)+(next?'<br><small>Reward: '+reward(pl.bh||pl.c,next)+'</small>':'')}return o}

// ---------- Icons and shops ----------
const SHOPS=[{n:'Apothecary',x:7,z:3,c:0x3ee6c4,items:[0,4]},{n:'Smithy',x:-8,z:3,c:0xff8a3d,items:[1,2,3]},{n:'Rune Forge',x:0,z:9,c:0xb06cff,items:[],forge:true}],ITEMS=[['Potion','potion',25],['Weapon +10% damage','atk',60],['Armour +30 health','shield',50],['Charm +4% crit','fury',70],['Full heal','heal',20]];
const price=(p,i)=>Math.round(ITEMS[i][2]*(1+(i&&i<4?.4*((p.b||{})[i]|0):0)));
function buy(p,i){const s=SHOPS.find(s=>s.items.includes(i));if(!s||p.down||dist(p,s)>4||!(G.mode!='wave'||G.shopT>0))return;const c=price(p,i);if(p.gold<c)return say('Not enough gold',p.id,0);if(i==4&&p.hp>=p.mhp)return;
 p.gold-=c;const was=power(p);if(i==0){if(G.daily?.twist=='nopotion'){p.gold+=c;return say('No potions today',p.id,0)}p.pot++}if(i&&i<4){const k=I.KINDS[i-1];p.up[k]+=I.UPGRADE[k];I.apply(p)}p.mhp=stats(p).mhp;if(i==2)p.hp=Math.min(p.mhp,p.hp+30);if(i==4)p.hp=p.mhp;
 if(i&&i<4){p.b=p.b||{};p.b[i]=(p.b[i]|0)+1;ev({t:'u',to:p.id,x:p.x,z:p.z,c:s.c,name:ITEMS[i][0],a:was,b:power(p)})}else say(ITEMS[i][0]+' bought',p.id,1)}
for(const s of SHOPS){s.home=[s.x,s.z];s.g=stall(s);s.g.position.set(s.x,0,s.z);s.g.visible=false;S.add(s.g)}
// story roads move the stalls, so they go back to their arena places afterwards
function homeStalls(){for(const s of SHOPS){[s.x,s.z]=s.home;s.g.position.set(s.x,0,s.z)}}
let shopOpen=null;const nearShop=p=>V&&(V.mode!='wave'||V.shop>0)&&SHOPS.find(s=>dist(p,s)<3.5);
const LOOK={Apothecary:['apo','potion','Healing. Drink potions with the potion button or Q.'],Smithy:['smith','atk','Lasting upgrades on top of your gear. Each costs more next time.'],'Rune Forge':['rune']},
 ABOUT=['Carry it for later','+10% damage','+30 health','+4% crit','Full health now'];
let forgeTab='enhance',forgeRar=1,forgeDesign=0,forgeKey='';
function drawForge(){
  const p=bagOwner();if(!shopOpen?.forge||!p?.inv)return;
  const at=[p.ir,p.gold,p.lv,p.c,forgeTab,forgeRar,forgeDesign].join();if(at==forgeKey)return;forgeKey=at;
  const e=$('#shop');morph(e,forgeHtml({p,tab:forgeTab,r:forgeRar,v:forgeDesign,names:WN[p.c],thumb}));
  const on=(sel,fn)=>e.querySelectorAll(sel).forEach(b=>b.onclick=()=>{fn(b);drawForge()});
  on('[data-ftab]',b=>forgeTab=b.dataset.ftab);on('[data-rar]',b=>forgeRar=+b.dataset.rar);on('[data-design]',b=>forgeDesign=+b.dataset.design);
  on('[data-enhance]',b=>act(['enhance',b.dataset.enhance]));on('[data-forge]',()=>act(['forge',forgeRar,forgeDesign]));on('[data-refine]',b=>act(['refine',+b.dataset.refine]));on('[data-refineall]',b=>act(['refine',+b.dataset.refineall,true]));
  $('#shut').onclick=closeShop;bindTip();
}
// The stall's explanation: shown on the first visit, and by its ? button after that
const bindTip=()=>{const e=$('#shop');on('#shelp',()=>e.classList.toggle('tipping'));on('#tipok',()=>e.classList.remove('tipping'))};
function firstVisit(name){const seen=load('stalls',{});$('#shop').classList.toggle('tipping',!seen[name]);if(!seen[name])save('stalls',{...seen,[name]:1})}
function openShop(s){shopOpen=s;if(G?.tut!=null){G.t.shop=true;if(s.forge)G.t.forge=true}const e=$('#shop');e.classList.remove('hide');e.className='box '+LOOK[s.n][0];firstVisit(s.n);
 if(s.forge){preview3d();forgeKey='';e.innerHTML='';drawForge();return}
 const[,ic,about]=LOOK[s.n];
 e.innerHTML=shopHead(ic,s.n,about,'')+`<div class="goods">${s.items.map(i=>`<button data-buy="${i}">${icon(ITEMS[i][1])}<span>${ITEMS[i][0]}${s.n=='Apothecary'?`<small>${ABOUT[i]}</small>`:''}</span><b></b></button>`).join('')}</div>`+stallTip(s.n);bindTip();
 e.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>input.q.push(10+ +b.dataset.buy));$('#shut').onclick=closeShop;hud()}
function closeShop(){shopOpen=null;$('#shop').classList.add('hide')}

// ---------- Bosses: class kits plus signature moves ----------
// Story bosses alternate their usual moves with the extra ones
const weave=(a,b)=>a.flatMap((m,i)=>i%2&&b[i>>1]?[m,b[i>>1]]:[m]).concat(b.slice(a.length>>1));
function hazard(x,z,r,t,dmg,kind){G.haz.push({x,z,r,t,dmg,kind});ev({t:'w',x,z,r,d:t})}
function bossMove(e,t,alive){const m=e.ab[e.n++%e.ab.length],a=Math.atan2(t.x-e.x,t.z-e.z),D=e.dmg,fx=(k,r,o=e,c)=>ev({t:'f',k,x:o.x,z:o.z,r,c}),to=(x,z)=>{e.x=x;e.z=z;bound(e)};
 say(e.name+': '+m,null,2);
 if(m=='Shockwave'){for(let i=0;i<8;i++)hazard(e.x+Math.sin(i*.785)*4.5,e.z+Math.cos(i*.785)*4.5,2,.9,D);for(let i=0;i<12;i++)hazard(e.x+Math.sin(i*.524+.26)*9,e.z+Math.cos(i*.524+.26)*9,2.2,1.5,D);e.wait=.7}
 if(m=='Cross Slam')for(let k=0;k<4;k++)for(let i=1;i<=4;i++)hazard(e.x+Math.sin(a+k*1.571)*i*3,e.z+Math.cos(a+k*1.571)*i*3,1.8,.8+i*.18,D*1.1);
 if(m=='Soul Drain'){alive.forEach(p=>hazard(p.x,p.z,3,1.1,D*.9,'drain'));fx('heal',3)}
 if(m=='Raise Guard'){const n=G.hard?4:3;if(G.en.length<14){for(let i=0;i<n;i++)G.pend.push(i?0:G.mode=='wave'?MAPMOB[G.map]:G.mode=='end'?W.TERRAINS[W.terrainAt(G.w,e.z)].foes[0]:G.lv.mobs.at(-1));fx('fury',2)}}
 if(m=='Shard Storm'){for(let i=0;i<18;i++)hazard(e.x+Math.sin(i*.75)*(2.5+i*.55),e.z+Math.cos(i*.75)*(2.5+i*.55),2,.7+i*.09,D);e.wait=1}
 if(m=='Cleave'){hazard(e.x,e.z,5,.9,D*1.4);e.wait=.9}
 if(m=='Bulwark'){e.shield=4;fx('shield',3)}
 if(m=='Quake')for(let i=1;i<=4;i++)hazard(e.x+Math.sin(a)*i*3.2,e.z+Math.cos(a)*i*3.2,2.2,.6+i*.25,D*1.2);
 if(m=='Meteor')alive.forEach(p=>hazard(p.x,p.z,3.5,1.3,D*1.4,'fire'));
 if(m=='Frost Ring'){hazard(e.x,e.z,7,1.1,D*.7,'frost');e.wait=1.1}
 if(m=='Mend'){e.hp=Math.min(e.mhp,e.hp+e.mhp*.05);fx('heal',3)}
 if(m=='Volley')for(let k=-3;k<=3;k++)shoot({...e,c:'ranger'},a+k*.2,D*.6,1);
 if(m=='Tidal Ring')for(let k=0;k<14;k++)shoot(e,k*.449,D*.6,1);
 if(m=='Roll'){fx('dash',2);to(e.x+Math.sin(a+2.2)*7,e.z+Math.cos(a+2.2)*7)}
 if(m=='Arrow Rain')for(const p of alive)for(let i=0;i<3;i++)hazard(p.x+rnd(6)-3,p.z+rnd(6)-3,2,.9+i*.3,D*.8);
 if(m=='Frenzy'){e.fury=6;fx('fury',3)}
 if(m=='Shadow Step'){fx('dash',2);to(t.x-Math.sin(t.r)*2,t.z-Math.cos(t.r)*2);fx('dash',2);hazard(t.x,t.z,2.5,.7,D*1.3);e.wait=.7}
 if(m=='Blade Storm'){hazard(e.x,e.z,6,1,D*1.3);e.wait=1}
 if(m=='Charge'){for(let i=1;i<=3;i++)hazard(e.x+(t.x-e.x)*i/3,e.z+(t.z-e.z)*i/3,2.5,.9,D);e.go={x:t.x,z:t.z};e.wait=.9}
 if(m=='Shadow Twins'||m=='Cinder Brood'){for(let i=0;i<3;i++)G.pend.push(m=='Shadow Twins'?1:0);fx('fury',2)}}
function hazards(dt,alive){for(const h of G.haz){if((h.t-=dt)>0)continue;ev({t:'f',k:h.kind=='frost'?'frost':h.kind=='fire'?'meteor':'spin',x:h.x,z:h.z,r:h.r,c:0xff3b3b});
 for(const p of alive)if(dist(p,h)<h.r){damage(p,h.dmg,G.en.find(e=>e.boss));if(h.kind=='frost')p.slow=3;if(h.kind=='fire')p.burn=3;if(h.kind=='drain'){const b=G.en.find(e=>e.boss);if(b)b.hp=Math.min(b.mhp,b.hp+b.mhp*.04)}}}
 G.haz=G.haz.filter(h=>h.t>0)}

// ---------- Character screen ----------
let prev=null,charOpen=false,charKey='',charTab='hero';
function charPet(p){
  const pet=p.pt&&PETS.find(q=>q[0]==p.pt);
  if(prev.kind!=(p.pt|0)){if(prev.pet)prev.sc.remove(prev.pet);prev.kind=p.pt|0;prev.pet=null;if(pet){prev.pet=makePet(p.pt);prev.sc.add(prev.pet)}}
  drawPet({p,pet,tab:charTab,cfg,swap:petSwap(p),onTab:k=>{charTab=k;charInfo(p)},onCfg:k=>{cfg[k]=!cfg[k];save('cfg',cfg);charInfo(p)},onPick:pickPet});
}
// Changing pet from the character screen. swap is what the screen is told:
//  left: changes still allowed on this map
//  why: '' when a change is allowed, 'combat' while fighting, 'spent' when none are left
//  pets: every pet in order, {id, name, color, open: won by this player, on: walking with them}
// The rules are in petswap.js. The host works out left and why for everyone, and sends them in the snapshot
const petSwap=p=>({left:p.swap?.left??0,why:p.swap?p.swap.why:'spent',
  pets:PETS.map(([id,name,,color])=>({id,name,color,open:P.petOpen(id),on:p.pt===id}))});
// Asked for on this device. A friend's phone only saves the choice once the host has made the change
const petWant=new Set();
function pickPet(id){
  const p=V?.p.find(p=>p.id==myId);
  if(!p||p.pt===id||petSwap(p).why||!PETS.some(q=>q[0]===id)||!P.petOpen(id))return;
  petWant.add(id);act(['pet',id,petName(load('ach',{}).petNames?.[id])]);
  if(role=='client')return;
  V=snapshot();const now=V.p.find(q=>q.id==myId);keepPet(now); // solo is paused here, so redraw at once
  if(charOpen)charInfo(now);
}
// The pet now walking with this player becomes their saved choice
function keepPet(p){if(petWant.delete(p.pt))P.wear({pet:p.pt})}
// What the count of changes belongs to
const stageKey=()=>swapKey({mode:G.mode,tut:G.tut,level:G.lv?.id,hard:G.hard,seed:G.w?.seed,map:G.w?.n,wave:G.wave});
// Host and solo: the change itself, saved with a story or Endless World run so that leaving does not give it back
function swapPet(p,id,name){
  if(!trySwap(p,id,petName(name),stageKey(),G.en,G.over)||p.id!=myId)return;
  if(G.mode=='end')saveHero();
  if(G.mode=='story'&&G.tut==null&&G.cp){Object.assign(G.cp.p,{pt:p.pt,pn:p.pn,psw:p.psw});RS.saveStory(G.cp)}
}
function preview3d(){if(!prev){const r=new THREE.WebGLRenderer({canvas:$('#pv'),alpha:true,antialias:true}),sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(40,160/190,.1,30),l=new THREE.DirectionalLight(0xffd2a8,.8);
  r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(160,190,false);c.position.set(0,1.7,4.3);c.lookAt(0,1.1,0);l.position.set(3,5,4);sc.add(l,new THREE.HemisphereLight(0xcfc4ff,0x302040,.9));prev={r,sc,c,h:null}}}
function openChar(){const p=V?.p.find(p=>p.id==myId);if(!p)return;if(G?.tut!=null)G.t.char=true;closeShop();paused=role=='solo';charOpen=true;charKey='';charTab='hero';$('#char').classList.remove('hide');preview3d();charInfo(p)}
function closeChar(){charOpen=false;paused=false;$('#char').classList.add('hide')}
// The bag screen. A friend's phone shows what the host last sent; everyone else reads their own hero.
let invOpen=false,invTab='w',invSel='worn',invSure=false,invKey='',invPick=null;
const bagOwner=()=>{const seen=V?.p.find(p=>p.id==myId);return role=='client'?seen&&netBag&&{...seen,...netBag}:G?.p[myId]};
const act=a=>{if(role=='client')input.q.push(a);else invAct(G?.p[myId],a)};
function openInv(tab){if(!V)return;closeShop();toggleQuest(false);closeChar();preview3d();invOpen=true;invTab=tab||invTab;invSel='worn';invSure=false;invKey='';invPick=null;paused=role=='solo';$('#inv').classList.remove('hide');drawInv()}
function closeInv(){if(!invOpen)return;invOpen=false;paused=false;$('#inv').classList.add('hide');if(G?.mode=='story'&&G.tut==null&&role=='solo'&&!G.over&&!G.p.me?.down)autosave(true);saveHero()}
function drawInv(){
  const p=bagOwner();if(!invOpen||!p?.inv)return;
  const at=[p.ir,p.pot,p.hp<p.mhp,invTab,invSel,invSure,invPick?'on:'+[...invPick].join():'off'].join();if(at==invKey)return;invKey=at;
  const e=$('#inv');
  if(invPick)for(const k of invPick)if(!p.inv.items.some(q=>I.key(q)==k))invPick.delete(k);
  morph(e,invHtml({p,tab:invTab,sel:invSel,sure:invSure,thumb,picks:invPick}));
  $('#ix').onclick=closeInv;
  e.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{invTab=b.dataset.tab;invSel='worn';invSure=false;invPick=null;drawInv()});
  e.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.id;invSure=false;
    if(invPick){if(id!='worn'&&!invPick.delete(id))invPick.add(id)}else invSel=id;drawInv()});
  e.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{const w=b.dataset.opt,o=w=='equip'?{...p.opt,equip:!p.opt.equip}:nextFate(p.opt,+w);setBagOpt(o);if(w=='equip'&&o.equip)act(['best']);drawInv()});
  e.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>{const what=b.dataset.do,it=p.inv.items.find(q=>I.key(q)==invSel);
    if(what=='best')act(['best']);
    if(what=='select'){invPick=invPick?null:new Set();invSure=false;invSel='worn'}
    if(what=='dustpicks'&&invPick?.size){if(!invSure){invSure=true;return drawInv()}act(['destroymany',[...invPick]]);invPick=null;invSure=false}
    if(what=='potion')role=='client'?input.q.push(3):potion(G.p[myId]);
    if(what=='equip'&&it){act(['equip',invSel]);invSel='worn'}
    if((what=='one'||what=='all')&&it){
      if((it.r>1||it.plus)&&!invSure){invSure=true;return drawInv()} // epic, legendary and enchanted ask twice
      if(what=='all'||it.n<2)invSel='worn';invSure=false;act(['destroy',I.key(it),what=='all'])}
    drawInv()});
}
function setBagOpt(o){save('bag',o);act(['opt',o]);if(role=='client'&&netBag){netBag.opt=o;invKey=charKey=''}}
const thumbs={};
function thumb(d){if(d.slot=='i'&&!itemModel(d.id))return '';const k=[d.slot,d.c,d.v,d.r,d.id,d.set].join();if(!thumbs[k]){const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(34,1,.1,20),l=new THREE.DirectionalLight(0xffffff,.9);l.position.set(2,3,4);sc.add(l,new THREE.HemisphereLight(0xffffff,0x403060,.9));
  const m=dropMesh(d);m.userData.s.position.y=0;sc.add(m);c.position.set(0,.15,3.1);c.lookAt(0,.15,0);prev.r.setSize(128,128,false);prev.r.render(sc,c);thumbs[k]=prev.r.domElement.toDataURL();prev.r.setSize(160,190,false)}return thumbs[k]}
function charInfo(p){charPet(p);const tier=gearTiers(p),key=[p.c,p.wv|0,tier.w,tier.a,tier.t,tier.h,p.hr|0,p.ar|0,p.tr|0,p.lv,p.fc,p.st].join();
 if(key!=charKey){charKey=key;if(prev.h)prev.sc.remove(prev.h);const h=prev.h=hero(roleOf(p),p.fc);h.userData.setForm?.(p.c);arm(h,[p.c,p.wv|0,tier.w,setW(p)]);dress(h,p);h.scale.setScalar(1);prev.sc.add(h)}
 const st=stats(p),eq=bagOwner()?.eq||{},slot=(id,d,type,name,bonus,r,it)=>{$(id).classList.toggle('ench',!!it?.plus);$(id).classList.toggle('setp',!!it?.set);bonus+=enchanted(it);const col=hex(it?.set?SETS[it.set].col:RAR[r|0][1]);morph($(id),`<img src="${thumb({...d,set:it?.set,...(it?.set&&d.slot=='w'?{c:it.set}:{})})}" alt=""><div><small>${it?.set?SETS[it.set].n+' '+type.toLowerCase():type}</small><b style="color:${col}">${name}</b>${bonus}</div>`);$(id).style.borderColor=col;$(id).style.setProperty?.('--c',col)};
 slot('#sw',{slot:'w',c:p.c,v:p.wv|0,r:p.wr|0},'Weapon',p.gn.w,`+${p.g.w}% damage`,p.wr,eq.w);slot('#sa',{slot:'a',r:p.ar|0},'Armour',p.gn.a,`+${p.g.a} health`,p.ar,eq.a);slot('#shm',{slot:'h',c:roleOf(p),r:p.hr|0},'Helmet',p.gn.h||I.START.h,`+${p.g.h|0} health, +${I.headCrit(p.g.h|0)}% crit`,p.hr,eq.h);slot('#st',{slot:'t',r:p.tr|0},'Charm',p.gn.t,`+${p.g.t/2}% crit`,p.tr,eq.t);slot('#sp',{slot:'p',r:0},'Potions',p.pot+' carried','Heals 50%',0);
 {const own=bagOwner(),auto=own?.opt?.equip!==false,n=own?.inv?own.inv.items.reduce((t,q)=>t+q.n,0):0,at=auto+','+n,e=$('#cbag');
  if(e.dataset.at!==at){e.dataset.at=at;e.innerHTML=`<button id="cinv">Inventory (${n})</button><button id="cbest">Equip best</button><button id="cauto" class="${auto?'on':''}">Auto-equip best: ${auto?'on':'off'}</button>`;
   on('#cinv',()=>openInv());on('#cbest',()=>act(['best']));on('#cauto',()=>{const o={...(own?.opt||I.defaults()),equip:!auto};setBagOpt(o);if(o.equip)act(['best'])})}}
 for(const[id,k]of[['#sw','w'],['#sa','a'],['#st','t'],['#shm','h']])$(id).onclick=()=>openInv(k);
 drawHead(p);
 const saved=V.mode=='story'&&saveData();morph($('#rec'),(p.st?setHtml(roleOf(p),p.st.length):'')+(V.mode=='end'?`<div class="rec">Endless World: best foe level ${Math.max(RS.loadEndless().lv|0,V.end.lv)}</div>`:saved?`<div class="rec">Auto-saved: stage ${levelIndex(saved.level)+1}, ${PHASE[saved.phase||'talk']}</div>`:recordsHtml()));
 morph($('#stats'),[['Power',p.pw],['Health',Math.ceil(p.hp)+'/'+p.mhp],['Damage',Math.round(st.dmg)],['Crit',Math.round(st.crit*100)+'%'],['Attacks/s',(1/CL[p.c].rate).toFixed(1)],['Speed',CL[p.c].sp],['XP',p.xp+'/'+p.lv*60],['Gold',p.gold]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join(''))}

// ---------- Screens ----------
let inLobby=false,picking=null;let preview=false;const ui=h=>{inLobby=false;picking=null;preview=false;$('#ui').classList.remove('pick','arena','lobby');morph($('#ui'),h);$('#ui').classList.toggle('hide',!h)};
const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
// Every way back is the same arrow in the top corner; the Back button on the phone presses it too
const backArrow=(label='Back')=>`<button id="back" class="backb" aria-label="${label}" title="${label}">${icon('back')}</button>`;
function dialog(title,text,btns){paused=role=='solo';const d=$('#dlg');d.dataset.ask='';d.classList.remove('hide');d.innerHTML=`<div class="box"><h2>${esc(title)}</h2><div>${text}</div><div class="row">${btns.map((b,i)=>b[0]=='Back'?`<button data-i="${i}" class="backb" aria-label="Back" title="Back">${icon('back')}</button>`:`<button data-i="${i}">${b[0]}</button>`).join('')}</div></div>`;
 d.querySelectorAll('button').forEach(b=>b.onclick=()=>{d.classList.add('hide');paused=false;btns[b.dataset.i][1]?.()})}
let peer=null,conns={},hostConn=null,lobby={},me={name:load('name',''),c:''},room='';
function sayBye(){if(role=='client'&&hostConn)send(hostConn,{t:'bye'});if(role=='host')cast({t:'end'})}
function reset(){stopCutscene();stopJoinScan();sayBye();saveHero();hideWilds();$('#game').classList.remove('endless');G=V=null;paused=false;netTry++;const old=peer;peer=null;hostConn=null;conns={};seen={};hostSeen=0;if(old)setTimeout(()=>old.destroy(),300);lobby={};role='solo';myId='me';$('#game').classList.add('hide');$('#dlg').classList.add('hide');drawPerks();clearBubbles();endClear();$('#pz').classList.add('hide');$('#use').classList.add('hide');$('#game').classList.remove('puzzling','carrying','endless');pzKey='';views.forEach(m=>S.remove(m));views.clear();if(npc)S.remove(npc);npc=null;seenMap='';toggleQuest(false);$('#qbtn').classList.add('hide');hideStage();homeStalls();endRun();closeSettings();closeShop();closeChar();closeInv();netBag=null;petWant.clear();$('#up').classList.add('hide')}
// The service worker is only ready once every game file has been saved
let offlineReady=false;const offlineText=()=>offlineReady?'✓ Ready to play offline':'';
navigator.serviceWorker?.ready.then(()=>{offlineReady=true;const e=$('#off');if(e)e.textContent=offlineText()});
import {menuHtml} from '../ui/menu.js';
function menu(msg){reset();setMap();
 if(RS.defaultHero())RS.setActive(RS.defaultHero().id); // reset() has saved the run of the hero who was playing
 const saved=saveData(),look=P.avatar(go.hero(),go.story()),kind=look.c,own=RS.activeHero();
 ui(menuHtml({msg,save:saved&&{...saved,stage:levelIndex(saved.level)},stages:LEVELS.length,name:esc(me.name||'Hero'),title:titleHtml(P.worn().tt,P.worn().f),news:P.unseen(),kind,who:own&&esc(own.name),heroName:(own&&own.name!=CL[kind].n?esc(own.name)+' · ':'')+CL[kind].n,level:saved&&roleOf(saved.p)==kind?saved.p.lv:0,best:load('best',0),left:(d=>d.tasks.length-d.done)(T.daily()),version:VER,offline:offlineText(),install:canInstall(),tip:!load('getNo',0)}));
 on('#getNo',()=>{save('getNo',1);$('#getTip').classList.add('hide')});
 showLook(look);play(look.pose=='stand'?'wave':look.pose); // the player's own hero stands beside the tiles
 const leaveProfile=()=>{showBack(false);menu()};
 const profile=()=>youScreen(ui,Object.assign(()=>leaveProfile(),{toString:()=>backArrow(),to:leaveProfile}),go);
 on('#editMe',()=>heroesPage(undefined,'edit'));on('#plate',profile);turnable($('.hstage'),()=>play(['wave','hi','joke','fight'][rnd(4)|0]));
 on('#mAch',()=>achievementsScreen(ui,backArrow(),go));on('#mStats',()=>statsScreen(ui,backArrow(),go));
 on('#get',()=>install(dialog));on('#mDaily',dailyScreen);on('#shareGame',()=>shareGame(dialog));on('#menuSet',()=>openSettings(()=>{},{tutorial:playTutorial}));on('#how',()=>openSettings(()=>{},{help:true,tutorial:playTutorial}));on('#story',()=>heroesPage(undefined,'play'));on('#solo',()=>heroStep('wave'));on('#multi',()=>navigator.onLine===false?dialog('You are offline','Playing with friends needs an internet connection. Story and solo survival work offline.',[['OK']]):coopStep())
 if(!me.name||!P.face())ready(()=>menu()); // a new player gives a name and creates their hero first
}
// What the achievement and stats screens need to know about this player
// The player's own hero in 3D, on the title and profile screens
let heroAct={e:'',at:0,fresh:false},turn=0;
const play=e=>{heroAct={e:e=='stand'?'':e,at:performance.now(),fresh:true}};
const showLook=look=>{picking=look;setMap(look.bg)};
// the hero turns their back to show a cape, and faces front again after
let showingBack=false;
const showBack=on=>{if(on!=showingBack){showingBack=on;turn=on?Math.PI:0}};
// drag to turn the hero, tap to make them move
function turnable(el,tap){let from=null,moved=0;
 el.onpointerdown=e=>{if(e.target.closest('button'))return;from=e.clientX;moved=0;el.setPointerCapture?.(e.pointerId)};
 el.onpointermove=e=>{if(from==null)return;turn+=(e.clientX-from)*.02;moved+=Math.abs(e.clientX-from);from=e.clientX};
 el.onpointerup=()=>{if(from!=null&&moved<8)tap();from=null};el.onpointercancel=()=>from=null}
function drawLook(t){const l=picking,m=sync('av'+[l.c,l.wv,l.w,l.a,l.t,l.h,l.cp,l.fc,l.plain,l.st,l.sc].join(),()=>outfit(l),{x:0,z:0});
 if(l.pose!='stand'&&performance.now()-heroAct.at>7000)play(l.pose);
 const k=(performance.now()-heroAct.at)/1000;m.rotation.set(0,turn+Math.sin(t*.7)*.12,0);
 if(heroAct.fresh){heroAct.fresh=false;m.userData.emote?.(heroAct.e,EMOTE_TIME)}
 if(heroAct.e&&k<EMOTE_TIME)emotePose(m,heroAct.e,k)}
// Fit the hero into the space a screen leaves for it
function frameStage(el){const r=el.getBoundingClientRect(),tan=Math.tan(24*Math.PI/180),d=2.5*innerHeight/(2*tan*Math.max(60,r.height)),unit=2*d*tan/innerHeight,
 x=-(r.left+r.width/2-innerWidth/2)*unit,y=1.1+(r.top+r.height/2-innerHeight/2)*unit;cam.position.set(x,y,d);cam.lookAt(x,y,0)}
// What the character screen shows on its Stats and Gear tabs, from that hero's own save
function heroSheet(h){
 const p=migrate(RS.loadStory(h.id))?.p||mkPlayer('me',h.name,h.c,0);I.adopt(p);I.apply(p);preview3d();
 const st=stats(p),eq=p.eq,role=roleOf(p),item=(k,type,d,bonus)=>{const it=eq[k],r=p[k+'r']|0;return{type:it?.set?SETS[it.set].n+' '+type.toLowerCase():type,name:p.gn[k]||I.START[k],bonus:bonus+enchanted(it),colour:hex(it?.set?SETS[it.set].col:RAR[r][1]),img:thumb({...d,r,set:it?.set,...(it?.set&&d.slot=='w'?{c:it.set}:{})})}};
 const rec=RS.record(h);
 return{stats:[['Level',p.lv],['Power',power(p)],['Health',st.mhp],['Damage',Math.round(st.dmg)],['Crit',Math.round(st.crit*100)+'%'],['Attacks/s',(1/CL[p.c].rate).toFixed(1)],['Speed',CL[p.c].sp],['XP',p.xp+'/'+p.lv*60],['Gold',p.gold],['Potions',p.pot],['Best wave',rec.best],['Waves',rec.waves],['Foes',rec.foes],['Bosses',rec.bosses],['Runs',rec.runs]],
  gear:[item('w','Weapon',{slot:'w',c:p.c,v:p.wv|0},`+${p.g.w}% damage`),item('a','Armour',{slot:'a'},`+${p.g.a} health`),item('h','Helmet',{slot:'h',c:role},`+${p.g.h|0} health, +${I.headCrit(p.g.h|0)}% crit`),item('t','Charm',{slot:'t'},`+${p.g.t/2}% crit`)]}}
const go={sheet:heroSheet,play,turnable,show:showLook,back:showBack,editLook:back=>{showBack(false);forgetDraft();creatorScreen(ui,go,{done:back,back})},story:()=>saveData()?.p,setName:n=>{n=n.trim().slice(0,12);if(n){me.name=n;save('name',n)}},menu:()=>menu(),name:()=>me.name||'Hero',hero:()=>CL[load('hero')]?load('hero'):CL[saveData()?.p.c]?roleOf(saveData().p):'knight',level:()=>saveData()?.p.lv||1,
  mapName:m=>{const[id,d]=m.split(':');return(MAPS[id]?.n||id)+(d?' ('+d+')':'')}};
// An installed app is already full screen; asking again only makes the phone repeat its full screen message
function goFull(){if(leaving||document.hidden||window.matchMedia?.('(display-mode: fullscreen)').matches||navigator.standalone)return;const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||document.fullscreenElement||document.webkitFullscreenElement)return;
 Promise.resolve(f.call(d,{navigationUI:'hide'})).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}
addEventListener('pointerup',e=>{if(e.pointerType!='mouse'&&innerWidth>innerHeight)goFull()},true);
screen.orientation?.addEventListener?.('change',()=>{if(screen.orientation.type.startsWith('landscape'))goFull()});
const steps=n=>`<small>Step ${n} of 2: ${['Hero','Lobby'][n-1]}</small>`;
// In co-op a player may go by an alias. Without one, friends see their name
const coName=()=>load('alias','')||me.name||'Hero';
// The chapter map: carry on, or replay any stage this hero has reached
function playStage(s,i){
  goFull();pendingTut=false;pendingHard=s.hard;start('story',{me:s.p},i);
  enterStage(i==levelIndex(s.level)?s:{level:LEVELS[i].id,reach:s.reach,phase:'talk',step:0,camp:-1,flags:{},deaths:0,hard:s.hard,p:s.p});
}
function storyMap(){
  const s=saveData();if(!s)return newStory();
  const now=levelIndex(s.level),last=LEVELS.length-1;
  // all twenty stages done: stage 20 is cleared, or the hero has gone back to an earlier one since
  const finished=!!endHero()&&s.reach>=last&&(now==last?s.phase=='done':!!starData()[starKey(LEVELS[last].id,s.hard)]);
  ui(chaptersHtml({chapters:CHAPTERS,levels:LEVELS,reach:s.reach,now,stars:starData(),hard:s.hard,level:s.p.lv,who:RS.activeHero()?.name,back:backArrow(),tutorial:!P.tutorialDone(),endless:!!endHero(),finished}));
  wireChapters($('#ui .cmap'),finished?CHAPTERS.length:LEVELS[now].chapter);
  on('#tutB',()=>tutorialPage(s));on('#endB',()=>{if(endHero())playEndless()});
  on('#back',()=>heroesPage(RS.activeHero()?.id));on('#cont',()=>finished?playEndless():playStage(s,now));on('#newS',()=>dialog('Start again',esc(RS.activeHero().name)+' goes back to level 1. Their gear and Endless World run are lost. Your stars are kept.',[['Start again',()=>{RS.restartHero(RS.activeHero().id);newStory()}],['Keep going']]));
  wireBook(s,finished);
  document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{const i=+b.dataset.level;
    if(i==now)return playStage(s,i);
    dialog('Stage '+(i+1)+': '+LEVELS[i].name,(i<now?'Play this stage again':'Go to this stage')+' with your level '+s.p.lv+' hero? Progress inside stage '+(now+1)+' starts over.',[['Play',()=>playStage(s,i)],['Cancel']])});
  document.querySelector(finished?'#endB':'.cmap .node.now')?.scrollIntoView?.({inline:'nearest',block:'nearest'});
}
// The story book, written about this hero. The map's button wears a dot while there are pages not yet seen,
// and the book opens where it was last left
let shutBook=null;
function wireBook(s,finished){
  const h=RS.activeHero();if(!h)return;
  const key='book-'+h.id,kept=load(key,{}),cls=roleOf(s.p),m=s.flags?.mercy,
    pages=bookPages({name:h.name,kind:s.p.c,className:CL[cls].n,cleared:finished?LEVELS.length:s.reach|0,mercy:m==null?undefined:!!m}),
    open=pages.filter(p=>!p.locked).length,kind=cls=='showoff'?cls:s.p.c,b=$('#bookB');
  b.classList.toggle('new',open>(kept.open|0));
  b.onclick=()=>{b.classList.remove('new');let at=kept.at|0;save(key,Object.assign(kept,{open}));
    shutBook=openBook({pages,art:(id,o)=>bookArt(id,{...o,kind}),title:'The Fifth Shard',owner:h.name,at,
      onPage:n=>save(key,Object.assign(kept,{at:n})),onClose:()=>{shutBook=null},sound:()=>sfx('page')})};
}
// Once Heroic is unlocked, a new story asks which way to play it
function newStory(){pendingHard=false;const h=RS.activeHero();if(!h)return heroesPage(undefined,'play');me.c=h.c;if(!load('beaten'))return tutorialPage();const all=starData(),total=h=>LEVELS.reduce((n,l)=>n+(all[h+l.id]||0),0),most=LEVELS.length*MAX_STARS;
 ui(`<div class="menu screen">${backArrow()}<h2>Choose your story</h2><div class="modes"><button id="mNormal">${icon('quest')}<b>Normal</b><small>The story as you know it.</small><em>★ ${total('')} of ${most}</em></button><button id="mHeroic" class="heroic">${icon('fury')}<b>Heroic</b><small>Tougher mobs that hit harder. Bosses cast faster and drain your life. Better chest loot.</small><em>★ ${total('h:')} of ${most}</em></button></div></div>`);
 const go=hard=>{pendingHard=hard;tutorialPage()};on('#mNormal',()=>go(false));on('#mHeroic',()=>go(true));on('#back',()=>heroesPage(h.id))}
// ---------- Heroes: up to four for the story, each with its own save ----------
let heroTap='play';
function heroesPage(sel,tap=heroTap){heroTap=tap;
 showBack(false);clearViews();const own=RS.defaultHero();sel=heroSel=RS.hero(sel)?sel:own?.id;
 const redraw=()=>{if($('#ui > .heroes'))heroesPage(heroSel)};
 const cards=RS.heroes().map(h=>{const story=migrate(RS.loadStory(h.id)),card={id:h.id,c:h.c,name:h.name,level:story?.p.lv||0,stage:story?levelIndex(story.level):null,stages:LEVELS.length,done:!!h.done,isDefault:h.id==own.id,fixed:RS.fixedLook(h.c),img:''};
  // the picture of the hero in their gear is drawn once, and the screen drawn again when it is ready
  const look={...P.avatar(h.c,story?.p,h),pt:0,pose:'stand'},key=JSON.stringify(look);
  if(key in shots)card.img=shots[key];else figure(look,{wide:true}).then(url=>{if(url){shots[key]=url;redraw()}});
  return card});
 heroesScreen(ui,{back:backArrow(),cards,max:RS.MAX_HEROES,sel,open:tap,on:{
  play:id=>{RS.setActive(id);me.c=RS.hero(id).c;saveData()?storyMap():newStory()},
  edit:id=>{RS.setActive(id);const leave=()=>{showBack(false);heroesPage(id)};profileScreen(ui,Object.assign(()=>leave(),{toString:()=>backArrow(),to:leave}),go)},
  star:id=>{RS.setDefault(id);heroesPage(id)},
  remove:id=>{RS.removeHero(id);heroesPage()},
  create:()=>createHero()}});
 on('#back',()=>menu());
}
const shots={};let heroSel;
// pick a class and a name, then make their face; then(id) is where to go after
function createHero(then=heroesPage,back=null){if(RS.full())return heroesPage();createBack=back;ready(()=>heroStep('create',undefined,then))}
// Asked once, the first time the game is opened. It can be changed later in the profile
// anything still missing about the player is asked for, then they carry on
function ready(next){if(!me.name)return welcome(()=>ready(next));if(!P.face()){forgetDraft();return creatorScreen(ui,go,{done:next})}next()}
function welcome(next,err){
 ui(welcomeHtml(err));const input=$('#nm');
 const done=()=>{const n=input.value.trim().slice(0,12);if(!n)return welcome(next,'Enter a name to continue.');me.name=n;save('name',n);goFull();next()};
 on('#next',done);on('#wimp',importSave);input.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')done()};
}
const taken=()=>Object.entries(lobby).filter(([id])=>id!=myId).map(x=>x[1]);
import {heroPickHtml,heroStats,heroSkills} from '../ui/heropick.js';
import {pickHtml} from '../ui/pick.js';
// when the fourth ability arrives: in the story it is the fifth reward
const fourthHow=()=>{const i=LEVELS.findIndex(l=>l.unlock?.boss==5||l.unlock?.goal==5);return `Story: beat stage ${i+1}, ${LEVELS[i].name}. Survival: reach wave 15.`};
// Survival and co-op are played by one of your heroes, so without any you make one first
function needHero(next){
 reset();
 ui(`<div class="screen need">${backArrow()}<div class="box"><h2>Create your hero</h2><p>Your records, look and pet are saved to a hero. Make one to play Survival or Co-op.</p><button id="mk" class="primary">Create hero</button></div></div>`);
 on('#back',()=>menu());on('#mk',()=>createHero(()=>next(),()=>needHero(next)));
}
// the hero in the preview and the class they will play: the last pair used, while both can still be had
function pickStep(mode,err){
 const mp=mode!='wave',list=RS.heroes(),free=k=>P.heroOpen(k)&&!taken().some(p=>p.c==k),mem=load('pick',null)||{};
 // a boss hero is only ever their own class
 const usable=h=>!RS.fixedLook(h.c)||free(h.c);
 let h=[RS.hero(mem.id),RS.defaultHero(),...list].find(x=>x&&usable(x))||list[0];
 let cls=[mem.c,me.c,h.c,...Object.keys(CL)].find(k=>CL[k]&&free(k));
 const settle=()=>{if(RS.fixedLook(h.c))cls=h.c;else if(!CL[cls]||!free(cls))cls=[h.c,...Object.keys(CL)].find(free)};
 const name=()=>mp?coName():h.name;
 const draw=err=>{
  settle();me.c=cls;const w=P.worn(h);
  ui(pickHtml({back:backArrow(),mode:mp?'coop':'solo',steps:mp?steps(1):'',err,heroes:list.map(x=>({id:x.id,c:x.c,name:x.name,fc:P.worn(x).fc})),sel:h.id,cls,open:P.heroOpen,secretHow:P.secretHow,takenBy:k=>taken().find(p=>p.c==k)?.name||'',fixed:RS.fixedLook(h.c),how:fourthHow(),title:titleHtml(w.tt,w.f),name:name(),alias:mp?{value:esc(load('alias','')),name:esc(me.name||'Hero')}:null,go:mode=='join'?'Join lobby':mode=='host'?'Host':'Next'}));
  $('#ui').classList.add('pick');$('.hpick').style.setProperty('--c',classColour(cls));
  picking={c:cls,fc:w.fc,cp:w.cp,pt:w.pt,pose:'stand',wv:0,w:0,a:0,t:0,h:0};
  const alias=$('#alias');if(alias){alias.oninput=()=>save('alias',alias.value.trim().slice(0,12));alias.onchange=()=>draw();alias.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')alias.blur()}}
  document.querySelectorAll('.hpick [data-hero]').forEach(b=>b.onclick=()=>{const next=RS.hero(b.dataset.hero);if(!usable(next))return draw(next.name+"'s class is taken.");
   // leaving a boss hero, the next one starts as their own class
   if(RS.fixedLook(h.c))cls=next.c;h=next;draw()});
  document.querySelectorAll('.hpick .card[data-k]').forEach(b=>b.onclick=()=>{cls=b.dataset.k;draw()});
  on('#back',()=>mode=='host'?coopStep():menu());
  on('#next',()=>{if(!free(cls))return draw('Pick a free class.');
   save('pick',{id:h.id,c:cls});save('hero',cls);me.c=cls;RS.setActive(h.id);
   if(mode=='host')host();else if(mode=='join'){hostConn.send({t:'set',name:coName(),c:cls,...P.worn()});ui(backArrow('Cancel')+'<h2>Joining…</h2>');on('#back',()=>menu())}else mapStep()});
 };
 play('stand');turn=0;draw(err);
}
let createBack=null;
function heroStep(mode,err,then){
 if(mode=='wave'||mode=='host'||mode=='join'){if(!RS.heroes().length)return needHero(()=>heroStep(mode,err));return pickStep(mode,err)}
 const mp=mode=='host'||mode=='join',free=k=>P.heroOpen(k)&&!taken().some(p=>p.c==k);// in co-op your own hero is picked for you, unless a friend has taken it
 let sel=mp&&!me.c&&P.avatarHero()&&free(P.avatarHero())?P.avatarHero():me.c&&free(me.c)?me.c:Object.keys(CL).find(free);me.c=sel;
 ui(heroPickHtml({fc:P.worn().fc,back:backArrow(),steps:mp?steps(1):'',err,sel,free,open:P.heroOpen,secretHow:P.secretHow,go:mp?'Join lobby':mode=='create'?'Create':'Start',alias:mp?{value:esc(load('alias','')),name:esc(me.name||'Hero')}:mode=='create'?{label:'Name',value:'',name:'Hero name'}:null}));
 const alias=$('#alias');if(alias){if(mp)alias.oninput=()=>save('alias',alias.value.trim().slice(0,12));alias.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')alias.blur()}}
 $('#ui').classList.add('pick');
 play('stand');turn=0;const show=()=>{const w=P.worn(RS.lookFor(sel)||undefined);picking=sel?{c:sel,fc:w.fc,cp:mode=='create'?0:w.cp,pose:'stand',wv:0,w:0,a:0,t:0,h:0}:null;$('.hpick').style.setProperty('--c',classColour(sel));$('#who').innerHTML=sel?heroStats(sel):'';$('#skills').innerHTML=sel?heroSkills(sel,fourthHow()):''};show();
 on('#look',()=>go.editLook(()=>heroStep(mode,undefined,then)));if(mode=='create')$('#look').classList.add('hide'); // the face comes after
 document.querySelectorAll('.card').forEach(b=>b.onclick=()=>{sel=me.c=b.dataset.k;document.querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x==b));show()});
 on('#back',()=>mode=='create'?(createBack||heroesPage)():menu());
 on('#next',()=>{if(!sel||taken().some(p=>p.c==sel))return heroStep(mode,'Pick a free hero.',then);
  if(mode=='create'){const h=RS.addHero({c:sel,name:($('#alias').value.trim()||CL[sel].n).slice(0,12),face:RS.fixedLook(sel)?null:P.face()});if(!h)return heroesPage();
   return RS.fixedLook(sel)?then(h.id):go.editLook(()=>then(h.id))}
  save('hero',sel);if(RS.lookFor(sel))RS.setActive(RS.lookFor(sel).id); // survival and co-op wear that hero's look
  if(mode=='host')host();else if(mode=='join'){hostConn.send({t:'set',name:coName(),c:sel,...P.worn()});ui(backArrow('Cancel')+'<h2>Joining…</h2>');on('#back',()=>menu())}else if(mode=='wave')mapStep();else tutorialPage()})}

// ---------- Multiplayer (host is the authority) ----------
function coopStep(){ui(coopHtml(backArrow()));const input=$('#code');
 const go=()=>{const room=roomTyped(input.value);if(!room)return $('#codeErr').textContent='Enter all six numbers.';input.blur();goFull();join(room)};
 input.oninput=()=>$('#codeErr').textContent='';input.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')go()};
 on('#back',()=>menu());on('#hostG',()=>heroStep('host'));on('#joinG',go);on('#scanG',()=>joinScan(ui,backArrow(),coopStep,join))}
// Each side says it is still there every 2 seconds, so a phone that vanishes without a goodbye is noticed
const BEAT=2000,GUEST_SILENT=15000,HOST_SILENT=45000; // the host gets longer: it leaves the screen to share the code
let seen={},hostSeen=0,lastBeat=Date.now();
function dropPlayer(id){const c=conns[id];if(!c)return;delete conns[id];delete lobby[id];delete seen[id];delete bagSent[id];
 if(G){delete G.p[id];say('A player left',null,0)}else{cast({t:'lobby',l:lobby});lobbyScreen()}setTimeout(()=>c.close?.(),300)}
function beat(now=Date.now()){const slept=now-lastBeat>BEAT*2.5;lastBeat=now; // if this phone was asleep, the silence was ours
 if(role=='host')for(const[id,c]of Object.entries(conns)){send(c,{t:'hb'});if(!seen[id])continue;if(slept)seen[id]=now;else if(now-seen[id]>GUEST_SILENT){send(c,{t:'gone'});dropPlayer(id)}}
 else if(role=='client'&&hostConn){send(hostConn,{t:'hb'});if(!hostSeen)return;if(slept)hostSeen=now;else if(now-hostSeen>HOST_SILENT)menu('Lost contact with the host.')}}
setInterval(beat,BEAT);
addEventListener('pagehide',sayBye); // the app or tab is closing
addEventListener('pageshow',e=>{if(e.persisted&&role!='solo')menu('You left the game.')});
let lobbyMap='crypt',mapId='crypt',seenMap='',diffId=DIFF[load('diff')]?load('diff'):'normal',lobbyDiff='normal';
const DIFF_TEXT={normal:'The standard run.',heroic:'Tougher foes that hit harder, with more elites.',nightmare:'The hardest: huge hits, many elites, fast bosses.'};
const diffSeg=()=>`<div class="seg diffs">${Object.entries(DIFF).map(([k,d])=>`<button data-diff="${k}" class="${k==diffId?'on':''}" style="--c:${d.col}">${d.n}</button>`).join('')}</div>`,bindDiff=again=>document.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{diffId=b.dataset.diff;save('diff',diffId);again()});
const mapCards=()=>Object.entries(MAPS).map(([k,m])=>`<button class="card map ${k==mapId?'sel':''}" data-map="${k}" >${MAPART[k]}<b>${m.n}</b><small>${mapBest(k,diffId)}</small></button>`).join(''),bindMaps=again=>document.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>{mapId=b.dataset.map;setMap(mapId);again()});
import {runSelectHtml} from '../ui/runselect.js';
let runTab='usual',previewMap='crypt'; // which tab is open, and the arena shown behind it
function mapStep(){const d=dailyFor(),day=new Date(d.date+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 ui(runSelectHtml({back:backArrow(),tab:runTab,map:mapId,diff:diffId,diffText:DIFF_TEXT[diffId],daily:d,twist:TWISTS[d.twist],best:dailyBest(),day}));
 preview=true;$('#ui').classList.add('arena');previewMap=runTab=='daily'?d.map:mapId;setMap(previewMap);
 document.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>{runTab=b.dataset.run;mapStep()});
 bindMaps(mapStep);bindDiff(mapStep);document.querySelector('.mcard.sel')?.scrollIntoView({inline:'nearest',block:'nearest'});
 on('#back',()=>{setMap();heroStep('wave')});on('#next',()=>{pendingDaily=null;start('wave',{me})});on('#daily',()=>{pendingDaily=d;start('wave',{me})})}
const send=(c,d)=>c.open&&c.send(d),cast=d=>{if(d.t=='lobby'){d.diff=diffId;d.map=mapId}Object.values(conns).forEach(c=>send(c,d))};
let netTry=0,hasRelay=false; // netTry goes up whenever an attempt is abandoned
async function host(){sheet=null;fan=false;role='host';myId='h';room='ew'+(100000+Math.random()*900000|0); // six digits, easy to typeui(backArrow('Cancel')+'<h2>Opening lobby…</h2>');on('#back',()=>menu());
 const mine=++netTry,{options,relay}=await peerOptions();if(mine!==netTry)return;hasRelay=relay;
 const p=peer=new Peer(room,options);let opened=false;lobby={h:{name:coName(),c:me.c,...P.worn()}};
 const fail=type=>menu('Could not open a lobby ('+type+'). Check your connection.'),timer=setTimeout(()=>{if(peer===p&&!opened)fail('no answer')},20000);
 p.on('open',()=>{clearTimeout(timer);if(!opened){opened=true;lobbyScreen()}});
 // once the lobby is up, a dropped server link is repaired rather than closing the game
 p.on('error',e=>{if(peer===p&&!opened){clearTimeout(timer);if(e.type=='unavailable-id'){peer=null;p.destroy();return host()}fail(e.type)}}); // that number is in use: pick another
 p.on('disconnected',()=>setTimeout(()=>{if(peer===p&&!p.destroyed&&p.disconnected)p.reconnect()},2000));
 peer.on('connection',c=>{c.on('open',()=>{if(peer!==p)return;if(G||Object.keys(conns).length>=3){send(c,{t:'full'});return}conns[c.peer]=c;lobby[c.peer]={name:'',c:''};send(c,{t:'lobby',l:lobby,you:c.peer,diff:diffId,map:mapId});cast({t:'lobby',l:lobby});lobbyScreen()});
  c.on('data',d=>{const id=c.peer;if(!conns[id])return;
   if(d.t=='bye')return dropPlayer(id);if(d.t=='hb'){seen[id]=Date.now();return}if(seen[id])seen[id]=Date.now();
   if(d.t=='set'&&!G){const name=String(d.name).slice(0,12),others=Object.entries(lobby).filter(x=>x[0]!=id).map(x=>x[1]);
    const why=!CL[d.c]||others.some(p=>p.c==d.c)?'That hero was just taken.':others.some(p=>p.name.toLowerCase()==name.toLowerCase())?'That name is in use.':'';
    if(why)return send(c,{t:'no',why,l:lobby});lobby[id]={name,c:d.c,...lobbyLook(d)};cast({t:'lobby',l:lobby});lobbyScreen()}
   if(d.t=='emote'&&!G)hostEmote(id,d.e|0);
   if(d.t=='ready'&&!G&&lobby[id]?.c){lobby[id].ready=!!d.v;cast({t:'lobby',l:lobby});lobbyScreen()}
   if(d.t=='in'&&G?.p[id]){const i=G.p[id].in;i.x=clamp(+d.x||0,-1,1);i.z=clamp(+d.z||0,-1,1);i.a=!!d.a;i.q.push(...(d.q||[]).slice(0,4).filter(n=>I.validAction(n)||Number.isInteger(n)&&(n>=0&&n<=4||n>=10&&n<=14||n>=20&&n<=22||n>=30&&n<=32||n>=40&&n<40+ROLES.length)))}});
  c.on('close',()=>dropPlayer(c.peer))})}
import {lobbyHtml,placeSlots,slotX} from '../ui/lobby.js';
import {bookPages} from '../story/book.js';
import {bookArt} from '../ui/book-art.js';
import {openBook} from '../ui/book.js';
let sheet=null,fan=false; // kept here so an open panel survives the lobby redrawing when someone joins
function lobbyScreen(){if(G)return;const h=role=='host',url=location.href.split(/[?#]/)[0]+'?join='+room;
 ui(lobbyHtml({code:showCode(room),canShare:!!navigator.share,back:backArrow('Leave lobby'),isHost:h,myId,lobby,mapName:MAPS[h?mapId:lobbyMap].n,diffName:DIFF[h?diffId:lobbyDiff].n+(hasRelay?'':' · Direct only'),maps:h?mapCards():'',diffs:h?diffSeg():'',sheet,fan}));
 inLobby=true;$('#ui').classList.add('arena','lobby');setMap(h?mapId:lobbyMap);placeSlots();
 if(h){const share=()=>{cast({t:'lobby',l:lobby});lobbyScreen()};bindMaps(share);bindDiff(share);
  const show=v=>{sheet=v;$('#mapSheet').classList.toggle('hide',v!='map');$('#qrSheet').classList.toggle('hide',v!='qr')};
  on('#setup',()=>show('map'));document.querySelectorAll('[data-qr]').forEach(b=>b.onclick=()=>show('qr'));document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>show(null));
  QRCode.toDataURL(url,{width:220,margin:1}).then(u=>{const q=$('#qr');if(q)q.innerHTML=`<img src="${u}" alt="Join code">`})}
 on('#emoteBtn',()=>{fan=!fan;document.querySelector('.efan').classList.toggle('open',fan);$('#emoteBtn').setAttribute('aria-expanded',fan)});
 document.querySelectorAll('[data-emote]').forEach(btn=>btn.onclick=()=>{const e=+btn.dataset.emote;if(role=='host')hostEmote(myId,e);else send(hostConn,{t:'emote',e})});
 on('#ready',()=>send(hostConn,{t:'ready',v:!lobby[myId]?.ready}));
 on('#back',()=>menu());on('#copy',()=>navigator.clipboard?.writeText(url));on('#share',()=>navigator.share({title:'The Fifth Shard',text:'Join my Fifth Shard game. Code '+showCode(room),url}).catch(()=>{}));on('#go',()=>{pendingDaily=null;sheet=null;cast({t:'start',diff:diffId});start('wave',Object.fromEntries(Object.entries(lobby).filter(x=>x[1].c)))})}
// A title and cape sent by another phone: only known ones are shown
const lobbyLook=d=>({fc:cleanFace(d.fc)||[...PLAIN_FACE],pt:PETS.some(q=>q[0]===d.pt)?d.pt:0,pn:petName(d.pn),tt:Object.hasOwn(TITLES,d.tt)?d.tt:'',f:d.f?1:0,cp:CAPES[d.cp]?d.cp|0:0});
const capeOn=(m,cp)=>{const u=m.userData;if(u.cp!==(cp|0)&&u.cape){u.cp=cp|0;u.cape(CAPES[cp|0]?.[1]??null)}};
// Emotes: the host picks the line so everyone reads the same one, and ignores rapid tapping
let emotes={};
function hostEmote(id,e){const p=lobby[id],now=performance.now();if(!p?.c||!EMOTES[e]||now-(emotes[id]?.at||-1e9)<1500)return;const n=rnd(60)|0;cast({t:'emote',id,e,n});playEmote(id,e,n)}
function playEmote(id,e,n){const p=lobby[id];if(!p?.c||!EMOTES[e])return;const name=EMOTES[e][0],lines=QUIPS[baseOf(p.c)][name];emotes[id]={e:name,at:performance.now(),fresh:true};speak('lb'+id,lines[n%lines.length],3.2);sfx(name=='fight'?'fury':name=='joke'?'coin':'click')}
function joinFailed(code,why){netTry++;const old=peer;peer=null;hostConn=null;old?.destroy();
 ui(`${backArrow()}<h2>Could not join</h2><div class="why">${why}</div><div class="row"><button class="primary" id="retry">Try again</button></div>`);
 on('#back',()=>menu());on('#retry',()=>{menu();join(code)})}
async function join(code){if(!RS.heroes().length)return needHero(()=>join(code));sheet=null;fan=false;role='client';room=code;
 const status=t=>{ui(backArrow('Cancel')+`<h2>Joining</h2><div>${t}</div>`);on('#back',()=>menu())};status('Reaching the matching server…');
 const mine=++netTry,{options,relay}=await peerOptions();if(mine!==netTry)return;hasRelay=relay;
 let stage='server',joined=false;const p=peer=new Peer(options),live=()=>peer===p;
 const noRoute=()=>joinFailed(code,'The host was found, but the two phones could not connect to each other.<br>'+(relay?'Check both have a working internet connection, then try again.':'No relay server is set up yet. For now, try with one phone connected to the other\'s hotspot.'));
 const timer=setTimeout(()=>{if(!live()||joined)return;stage=='server'?joinFailed(code,'The matching server did not answer. Check your internet connection.'):noRoute()},20000);
 p.on('error',e=>{if(!live()||joined)return;clearTimeout(timer);
  e.type=='peer-unavailable'?joinFailed(code,'No open lobby has that code. Check the number, and keep the game on screen on the host phone.'):e.type=='webrtc'||e.type=='negotiation-failed'?noRoute():joinFailed(code,'Could not reach the lobby ('+e.type+').')});
 p.on('open',()=>{if(!live()||hostConn)return;stage='host';status('Connecting to the host…');hostConn=p.connect(code,{reliable:true});
  hostConn.on('error',()=>{if(live()&&!joined){clearTimeout(timer);noRoute()}});
  hostConn.on('data',()=>{joined=true;clearTimeout(timer)});
  hostConn.on('data',d=>{if(hostConn!==hc)return;
   if(d.t=='end')return menu('The host ended the game.');
   if(d.t=='gone')return menu('You were removed after losing connection. Join again with the same code.');
   if(d.t=='hb'){hostSeen=Date.now();return}if(hostSeen)hostSeen=Date.now();
   if(d.t=='emote'){if(inLobby)playEmote(d.id,d.e|0,d.n|0);return}
   if(d.t=='full')return menu('That game is full or already running.');
   if(d.t=='lobby'){if(DIFF[d.diff])lobbyDiff=d.diff;if(MAPS[d.map])lobbyMap=d.map;const first=d.you;if(first){myId=d.you;lobby=d.l;return heroStep('join')}lobby=d.l;if(lobby[myId]?.c)lobbyScreen()}
   if(d.t=='no'){lobby=d.l;heroStep('join',d.why)}
   if(d.t=='start'){if(!lobby[myId]?.c)return menu('The game started before you joined.');ui('');$('#game').classList.remove('hide');clearViews();netBag=null;P.newRun();counted=null;input.q.push(['opt',load('bag',I.defaults())]);bestBefore=load(bestKey(d.diff),0);dailyBefore=dailyBest();hud()}
   if(d.t=='inv'){netBag=d.bag;return}
  if(d.t=='s'){V=d.s;if(V.map&&V.map!=seenMap)setMap(seenMap=V.map);events(V.ev)}});
  const hc=hostConn;hc.on('close',()=>{if(hostConn!==hc)return;clearTimeout(timer);joined?menu('The host ended the game.'):noRoute()})})}

addEventListener('visibilitychange',()=>{if(!document.hidden&&role=='host'&&peer?.disconnected&&!peer.destroyed)peer.reconnect()});

// ---------- Game flow ----------
const clearViews=()=>{views.forEach(m=>S.remove(m));views.clear()};
function start(mode,who,stage=0){endClear();P.newRun();counted=null;input.q=[];const diff=pendingDaily?'normal':diffId;bestBefore=load(bestKey(diff),0);dailyBefore=dailyBest();if(mode!='wave')pendingDaily=null;if(mode=='story'&&!RS.activeHero())RS.addHero({c:roleOf(who.me)||'knight',name:me.name||'Hero'});clearViews();ui('');$('#game').classList.remove('hide');
 G={diff,twist:null,daily:pendingDaily,best0:0,things:[],special:null,hold:0,mode,p:{},en:[],shots:[],drops:[],zones:[],haz:[],ev:[],pend:[],nid:0,wave:0,timer:3,shopT:0,stage,tut:mode=='story'&&pendingTut?0:null,kills:0,got:0,spawnT:0,phase:'talk',over:false};
 Object.entries(who).forEach(([id,p],i)=>G.p[role=='solo'?'me':id]=mkPlayer(role=='solo'?'me':id,role=='solo'&&mode=='wave'&&RS.activeHero()?.name||p.name,p.c,i));
 Object.values(G.p).forEach(I.adopt);for(const id in G.p){const from=who[id=='me'?'me':id],w=role=='solo'?P.worn():lobbyLook(from||{});Object.assign(G.p[id],w)}for(const id in bagSent)delete bagSent[id];{const mine=G.p[role=='solo'?'me':'h'];if(mine)mine.opt=bagOpt(mine.opt)}
  if(mode!='story')homeStalls(); // a story road moves the stalls
 if(mode=='story')enterStage();else if(mode=='end')enterWorld();else{setMap(G.map=pendingDaily?pendingDaily.map:mapId);if(pendingDaily?.twist=='nopotion')for(const p of Object.values(G.p))p.pot=0}hud()}
// ---------- The Endless World ----------
// Opens after the story, for the same hero. What they find and learn there is theirs to keep.
// A run is a row of maps, each laid out from a seed (world.js). It is remembered, so leaving carries on where it was
const FAR=1e8,endHero=()=>RS.activeHero()?.done&&saveData()||null;
function playEndless(){const s=endHero();if(!s)return storyMap();ready(()=>{reset();start('end',{me:{...me,c:roleOf(s.p)}})})}
const closeStall=()=>{for(const s of SHOPS){s.x=s.z=FAR;s.g.position.set(FAR,0,FAR)}G.stall=null};
const spawnPoint=()=>G.cpn?{x:G.w.gates[G.cpn-1].x,z:G.w.gates[G.cpn-1].z-4}:G.w.start;
const wipe=()=>Object.assign(G,{en:[],pend:[],shots:[],drops:[],haz:[],zones:[],live:{},streamT:0});
function enterWorld(){$('#game').classList.add('endless');
  const p=G.p.me,s=saveData();delete p.eq;delete p.up;delete p.inv;Object.assign(p,JSON.parse(JSON.stringify(s.p)),{in:p.in});
  I.adopt(p);p.opt=bagOpt(p.opt);Object.assign(p,P.worn(),{name:RS.activeHero()?.name||p.name});
  p.u=p.u??0;Object.assign(p,{carry:false,busy:0,sw:0,wind:false,cd:[0,0,0,0],acd:0,sh:0,fr:0,hurtT:0,down:false,slow:0,burn:0,sd:0,sk:0});p.mhp=stats(p).mhp;p.hp=p.mhp;
  Object.assign(G,{tier:1,secs:0,made:0,saveT:15,bkSaved:0,lv0:p.lv});
  hideStage();if(npc){S.remove(npc);npc=null}setMap('crypt'); // nothing of the story is left standing
  const run=RS.loadEndless().run;
  p.psw=run?.psw; // the run keeps its own count of pet changes, apart from the story's
  if(run&&!run.done){Object.assign(G,{secs:run.secs|0,kills:run.kills|0,bk:run.bk|0,bkSaved:run.bk|0,tier:run.tier||1});buildMap(run.n,run.seed,run)}
  else buildMap(run?run.n+1:0);
  say('The Endless World. Everything you find is yours to keep',null,3);
}
// Lays out a map and stands the hero on it. The one before is forgotten
function buildMap(n,seed=Math.random()*4294967296>>>0,run={}){
  wipe();setUp(W.generate(seed,n,run.from),run);
  const at=spawnPoint(),p=G.p.me;p.x=at.x;p.z=at.z;p.r=Math.PI;
  if(G.w.from&&!G.cpn)shutBehind();
}
// Makes a map the one in play. The map beyond it is made too, so that it can be seen
function setUp(M,run={}){
  const n=M.n,next=W.after(M);G.w=M;G.nx=W.generate(next.seed,next.n,next.from);
  Object.assign(G,{things:[],cpn:run.cp|0,boss:0,dead:{...run.dead},opened:[...run.opened||[]],solved:[...run.solved||[]],amb:{...run.amb},lands:[...run.lands||[]],fell:run.fell|0,fallen:false,
    entering:false,pz:null,pzAt:null,pzc:null,carry:null,pzs:M.puzzles.map(q=>({...q}))});
  G.open=M.puzzles.filter(q=>q.reward=='shortcut'&&G.solved.includes(q.id)).map(q=>q.id);
  G.limit=G.cpn?M.gates[G.cpn-1].z-1:Infinity;
  M.gates.forEach((g,i)=>{if(i<G.cpn)thing('gate',g.x,g.z);if(i<2)thing('fire',g.x+3.5,g.z-5,{n:i,on:i<G.cpn})});
  for(const c of M.chests)if(c.puzzle===undefined||G.solved.includes(c.puzzle))wildBox(c);
  thing('gate',M.arena.x,M.arena.z-M.arena.r+1); // the way on, shut until the boss falls
  closeStall();if(M.shop){const s=SHOPS[M.shop.i];s.x=M.shop.x;s.z=M.shop.z;s.g.position.set(s.x,0,s.z);G.stall={s}}
  G.tier=Math.max(G.tier,W.levelFor(n,G.cpn,G.kills));
}
const wildBox=c=>thing('chest',c.x,c.z,{cid:c.id,rich:c.rich,shake:0,on:G.opened.includes(c.id)});
// A set piece still on the ground is too rare to lose: it goes in the bag before the land is cleared away
function pocketSets(){const p=G?.p.me;if(!p||G.mode!='end')return;const left=G.drops.filter(d=>d.set);if(!left.length)return;G.drops=G.drops.filter(d=>!d.set);for(const d of left)take(p,d)}
// What the hero has becomes the story hero's, so nothing found is lost. The run is kept too
function saveHero(){
  const s=G?.mode=='end'&&G.w&&saveData(),p=s&&G.p.me;if(!p)return;
  pocketSets();
  const{in:_,psw,...kept}=p;s.p={...JSON.parse(JSON.stringify(kept)),psw:s.p.psw,down:false,carry:false,sw:0,wind:false,cdk:kept.ms?{}:undefined};RS.saveStory(s);
  const best=RS.loadEndless(),run={seed:G.w.seed,n:G.w.n,from:G.w.from,cp:Math.min(2,G.cpn),done:false,dead:G.dead,opened:G.opened,solved:G.solved,amb:G.amb,lands:G.lands,fell:G.fell,secs:Math.floor(G.secs),kills:G.kills,bk:G.bk|0,tier:G.tier,psw};
  RS.saveEndless({lv:Math.max(best.lv|0,G.tier),secs:Math.max(best.secs|0,Math.floor(G.secs)),bosses:Math.max(best.bosses|0,G.bk|0),run});
}
addEventListener('pagehide',saveHero);addEventListener('visibilitychange',()=>{if(document.hidden)saveHero()});
// Where a foe of the Endless World appears, and how strong it is
function wild(e,k,boss,at){
  const F=W.foeScale(G.tier),m=MOB[k],near=G.en.find(q=>q.boss)||G.p.me,a=rnd(6.28),d=5+rnd(5);
  e.hp=e.mhp=boss?650*F.scale*F.bossHp:m.hp*F.scale*F.hp;e.dmg=boss?22*F.bossDmg:m.dmg*(.7+.3*F.scale)*F.dmg;e.sp=boss?2.8:m.sp*1.08*(1+Math.min(.25,G.tier*.006));
  e.x=at?at.x:near.x+Math.cos(a)*d;e.z=at?at.z:near.z+Math.sin(a)*d;
}
// Groups wait along the paths. Only those near the hero are brought to life; the fallen stay fallen
function wildGroups(p){
  for(const g of G.w.groups){
    const dead=G.dead[g.id]|0;if(dead==(1<<g.foes.length)-1||g.z>G.limit)continue;
    if(G.live[g.id]){if(dist(p,g)>60&&!G.en.some(e=>e.g===g.id&&dist(p,e)<60)){G.en=G.en.filter(e=>e.g!==g.id);delete G.live[g.id]}continue}
    if(dist(p,g)>46)continue;
    const left=g.foes.map((k,i)=>[k,i]).filter(([,i])=>!(dead>>i&1));if(G.en.length+left.length>40)continue;
    G.live[g.id]=1;
    for(const[k,i]of left){const a=i*2.4,r=i?1.4+i*.3:0,dx=Math.cos(a)*r,dz=Math.sin(a)*r,e=spawn(k,1,null,{x:g.x+dx,z:g.z+dz},true);
      Object.assign(e,{g:g.id,i,home:{x:e.x,z:e.z}});
      if(g.kind=='patrol'){e.pa=bound({x:g.a.x+dx,z:g.a.z+dz});e.pb=bound({x:g.b.x+dx,z:g.b.z+dz})}
      if(g.elite&&!i){e.elite='Champion';e.hp=e.mhp*=3.5;e.dmg*=1.15}
      else if(++G.made%25==0)trait(e,1+(Math.random()*4|0))}
  }
}
// A foe that has not noticed anyone walks its stretch, or stands. It gives up a long chase and goes back
function roam(e,dt,alive){
  if(!e.home)return false;
  const p=alive.reduce((a,b)=>dist(e,a)<dist(e,b)?a:b),d=dist(e,p);
  if(!e.idle){if(d<24&&dist(e,e.home)<36)return false;e.idle=true;e.back=true;return true}
  if(d<(e.back?7:12)){e.idle=e.back=false;return false}
  e.slow-=dt;const to=e.back?e.home:e.pa&&(e.to?e.pa:e.pb);if(!to)return true;
  const l=dist(e,to);
  if(l<.7){if(e.back)e.back=false;else e.to=!e.to;return true}
  const v=Math.min(l,e.sp*(e.back?1:.4)*(e.slow>0?.4:1)*dt);e.x+=(to.x-e.x)/l*v;e.z+=(to.z-e.z)/l*v;e.r=Math.atan2(to.x-e.x,to.z-e.z);bound(e);
  return true;
}
// Every foe the hero beats: it stays beaten, and now and then leaves a piece of a class set
function wildKill(e,p){
  if(e.g!==undefined){const g=G.w.groups[e.g],dead=G.dead[e.g]=(G.dead[e.g]|0)|1<<e.i;if(g.kind=='patrol'&&dead==(1<<g.foes.length)-1)P.endless('patrol')}
  const land=W.terrainAt(G.w,e.z);if(!G.lands.includes(land)){G.lands.push(land);P.endless('terrain',land)}
  if(!rollSet(!!e.boss,Math.random()))return;
  const item=setPiece(gearOf(p),pick(I.KINDS));if(!item)return;
  drop(e.x,e.z,item.r??3,item.slot);Object.assign(G.drops.at(-1),item,{c:gearOf(p),life:1e9});P.endless('setfound',{boss:!!e.boss});
}
function wildChest(p,o){
  G.opened.push(o.cid);const gold=Math.round(60*W.foeScale(G.tier).xp*(o.rich?2:1));p.gold+=gold;say('The chest breaks open! +'+gold+' gold',p.id,3);
  take(p,{slot:pick(I.KINDS),r:Math.max(o.rich?2:1,W.gearRarity(Math.random(),G.tier+(o.rich?12:4))),v:rnd(3)|0});
  if(o.rich){p.pot++;say('Potion +1',p.id,1)}
  saveHero();
}
// ---------- its puzzles: only the one nearby is set out, and each keeps its own state ----------
const isPz=o=>['stone','crate','pad','plate'].includes(o.type),stones=pz=>pz&&!Z.boxes(pz.kind);
function nearPuzzle(q){
  if(G.pzc===q)return;
  if(G.pzc){G.pzc.kept={pz:G.pz,pzAt:G.pzAt,things:G.things.filter(isPz)};G.things=G.things.filter(o=>!isPz(o))}
  G.pzc=q;
  if(q.kept){G.pz=q.kept.pz;G.pzAt=q.kept.pzAt;G.things.push(...q.kept.things);return}
  puzzle(q.kind,Math.min(4,1+G.w.n),{x:q.x,z:q.z},G.solved.includes(q.id));
  if(stones(G.pz))q.moves=q.budget=W.moveBudget(G.pz);
}
// stone puzzles allow a few presses more than are needed; after that the noise draws foes and the stones reset
function wildPress(r){
  const q=G.pzc;if(!q||r=='solved'||(G.amb[q.id]|0)>=W.MAX_AMBUSH)return;
  if(--q.moves>0)return;
  say('Out of moves. The stones reset',null,0);wildAmbush();resetPuzzle();q.moves=q.budget;
}
function wildAmbush(){
  const q=G.pzc;if(!q||(G.amb[q.id]|0)>=W.MAX_AMBUSH)return;
  G.amb[q.id]=(G.amb[q.id]|0)+1;
  const{elite,n}=W.ambush(Math.random(),Math.random()),foes=W.TERRAINS[q.terrain].foes;
  for(let i=0;i<n;i++){const a=i*6.28/n+rnd(6.28),e=spawn(elite?foes[2]:foes[rnd(1)<.7?0:1],1,null,{x:q.x+Math.cos(a)*7,z:q.z+Math.sin(a)*7});
    if(elite){e.elite='Ambusher';e.hp=e.mhp*=4;e.dmg*=1.2}}
  if(elite)P.endless('ambush');
  say(elite?'Ambush! Something big heard that':'Ambush!',null,3);ev({t:'s',n:'warn'});
}
function wildSolved(p){
  const q=G.pzc;G.solved.push(q.id);P.endless('puzzle');
  const gold=Math.round(80*W.foeScale(G.tier).xp);p.gold+=gold;
  if(q.reward=='shortcut'){G.open.push(q.id);say('Solved! +'+gold+' gold. The way north is open',null,3)}
  else{const c=G.w.chests[q.chest];wildBox(c);ev({t:'f',k:'fury',x:c.x,z:c.z,r:3});say('Solved! +'+gold+' gold. A chest appears',null,3)}
  saveHero();
}
// ---------- gates, the boss and the next map ----------
// Walking through a checkpoint shuts it: there is no going back
function passGate(i){
  const g=G.w.gates[i],p=G.p.me;pocketSets();G.cpn=i+1;G.limit=g.z-1;thing('gate',g.x,g.z);ev({t:'s',n:'click'});
  G.en=G.en.filter(e=>e.z<g.z);G.drops=G.drops.filter(d=>d.z<g.z);for(const id in G.live)if(G.w.groups[id].z>g.z)delete G.live[id];
  P.endless('gate');task('checkpoint');
  if(i<2){for(const o of G.things)if(o.type=='fire'&&o.n==i)o.on=true;p.hp=p.mhp;say('Checkpoint. The gate shuts behind you',null,1)}
  else{G.boss=1;say('The boss gate shuts behind you',null,3);spawn(2,1,pick(BOSSES),{x:G.w.arena.x,z:G.w.arena.z-7})}
  saveHero();
}
// The boss falls and the road on opens. There is nothing to load: the next map is already there
function bossDown(){
  pocketSets();P.endless('map',{fell:G.fell>0});task('map');
  Object.assign(G,{en:[],pend:[],shots:[],haz:[],zones:[],live:{},streamT:0});
  if(G.carry!=null)dropCrate(G.p.me,true);
  setUp(G.nx);G.entering=true;
  say('The boss is beaten. The road north is open',null,3);saveHero();
}
// Once in the next village, the way back closes
function shutBehind(){const s=G.w.start;G.entering=false;G.limit=s.z+11;thing('gate',s.x,s.z+12)}
function endTick(dt,p){
  if(G.fallen)return;
  G.secs+=dt;
  const lv=W.levelFor(G.w.n,Math.min(2,G.cpn),G.kills);if(lv>G.tier){G.tier=lv;say('Foe level '+lv,null,2)}
  const gate=G.w.gates[G.cpn];if(gate&&p.z<gate.z-3)passGate(G.cpn);
  if((G.streamT-=dt)<=0){G.streamT=.25;wildGroups(p);G.en=G.en.filter(e=>e.boss||e.g!==undefined||dist(p,e)<55)}
  if(G.boss==1&&!G.en.some(e=>e.boss)&&!G.pend.length)bossDown();
  if(G.entering&&p.z<G.w.start.z+2){shutBehind();say('Map '+(G.w.n+1)+'. The road goes on',null,3);saveHero()}
  if(G.carry==null){const q=G.pzs.find(q=>dist(p,q)<22);if(q)nearPuzzle(q)}
  else if(dist(p,G.pzAt)>24)dropCrate(p,true);
  puzzleTick(dt,p);
  if((G.saveT-=dt)<=0||(G.bk|0)!=G.bkSaved){G.saveT=15;G.bkSaved=G.bk|0;saveHero()}
}
// Falling costs the walk back from the last checkpoint. Everything picked up stays
function wildFall(){
  if(G.fallen)return;G.fallen=true;G.fell++;saveHero();
  dialog('You have fallen',`<p>Foe level <b>${G.tier}</b>, map ${G.w.n+1}. Everything you found is in your bag, and the foes you beat stay beaten.</p>`+earnedHtml(),
    [[G.cpn?'Back to the checkpoint':'Back to the village',wildRise],['Main menu',()=>{wildRise();menu()}]]);
}
function wildRise(){
  const p=G.p.me;if(G.carry!=null)dropCrate(p,true);pocketSets();wipe();
  if(G.cpn>2){G.cpn=2;G.boss=0;G.limit=G.w.gates[1].z-1;const z=G.w.gates[2].z;G.things=G.things.filter(o=>o.type!='gate'||o.z!=z)} // the boss waits behind its gate again
  const at=spawnPoint();Object.assign(p,{x:at.x,z:at.z,down:false,hp:p.mhp,slow:0,burn:0,sh:2,hurtT:0});G.fallen=false;saveHero();
}
// the corner map
let mini=null,miniT=0;
function drawCorner(now){
  if(!G?.w||G.mode!='end'||now-miniT<200)return;miniT=now;
  if(!mini){mini=document.createElement('canvas');mini.id='mini';mini.width=192;mini.height=264;$('#game').append(mini)}
  const p=G.p.me;drawMini(mini,G.w,{x:p.x,z:p.z,cpn:G.cpn,open:G.open,opened:G.opened,solved:G.solved,dead:G.dead,live:G.live,
    foes:G.en.filter(e=>e.hp>0),sets:G.drops.filter(d=>d.set)});
}
// ---------- Story campaign ----------
// ---------- Daily tasks ----------
// Kills, bosses, elites, chests and waves are read from what is on screen, so a co-op guest counts them too
let counted=null;
const COUNTED={kill:'kills',boss:'bk',elite:'ek',chest:'chk'};
function tally(v){
  if(!v)return;
  const now=Object.fromEntries(Object.entries(COUNTED).map(([e,k])=>[e,v[k]|0]));
  if(counted)for(const e in now){const d=now[e]>=counted[e]?now[e]-counted[e]:now[e];if(d>0)task(e,d)}
  const seen=counted?.wave;
  counted={...now,wave:v.wave};
  if(v.mode=='wave'&&v.wave&&v.wave!=seen){task('wave',v.wave);if(v.daily)task('twist',v.wave)}
}
function task(event,n=1){
  const r=T.report(event,n,{mode:V?.mode||G?.mode});
  for(const t of r.finished)note('Daily task done: '+t);
  if(r.won)note(CL[r.won].n+' is now yours to play!');else if(r.dayDone)note('All of today’s tasks are done');
}
function note(text){const d=document.createElement('div');d.textContent=text;d.style.color='#'+RAR[3][1].toString(16);$('#toast').append(d);setTimeout(()=>d.remove(),3200)}
function dailyScreen(){
  ui(dailyHtml({back:backArrow(),d:T.daily()}));
  on('#back',()=>menu());on('#twist',()=>{runTab='daily';heroStep('wave')});
}
let pendingHard=false,pendingTut=false,pendingDaily=null,bestBefore=0,dailyBefore=0;
const PHASE={talk:'start',quest:'on the road',boss:'at the boss',done:'boss defeated'},quest=()=>G.lv.goals[Math.min(G.step,2)];
// The saved story, with saves from older versions brought up to date
const saveData=()=>migrate(RS.loadStory()),savedStars=()=>migrateStars(load('stars',{})),starData=()=>withPuzzleStars(savedStars(),load('puzzles',{})),starKey=(id,hard)=>(hard?'h:':'')+id;
// A boss with something to say cannot be hurt or provoked until it has said it
const waiting=()=>!!G.lv.talk&&!G.flags.spoke;
function thing(type,x,z,extra={}){const o={id:++G.nid,type,x,z,t:0,...extra};G.things.push(o);return o}
function autosave(quiet){const p=G.p.me;if(!p||G.tut!=null)return;G.reach=Math.max(G.reach|0,G.stage);G.cp={level:G.lv.id,reach:G.reach,phase:G.phase,step:G.step,camp:G.camp,hard:G.hard,deaths:G.deaths,flags:{...G.flags},p:JSON.parse(JSON.stringify(p))};RS.saveStory(G.cp);if(!quiet)ev({t:'m',text:'Progress saved',col:0})}
const near=(p,o,r)=>dist(p,o)<r;
function camp(at,n){const pool=G.lv.mobs,from=Math.max(0,Math.round(G.lv.power));for(let i=0;i<n;i++)spawn(pool[(i+from)%pool.length],1+G.lv.power*.35,null,at,true)}
function elite(at,name,k=G.lv.mobs.at(-1)){const e=spawn(k,1+G.lv.power*.35,null,at,true);e.elite=name;e.hp=e.mhp=e.mhp*7;e.dmg*=MOB[k].hp>=140?.85:1.35;return e} // brutes already hit hard
// Puzzles. Stones are pressed and crates are carried, both only when the player taps the button.
function puzzle(kind,level,at,done){
  const pz=Z.make(kind,level);pz.solved=!!done;
  if(done){if(kind=='lights'||kind=='colours')pz.v=[...pz.goal];if(kind=='weights'){pz.v=[pz.target];pz.on=[true]}if(kind=='order')pz.at=[...pz.sol]}
  G.things=G.things.filter(o=>!['stone','crate','pad','plate'].includes(o.type));G.pz=pz;G.carry=null;if(G.p.me)G.p.me.carry=false;
  const start=JSON.stringify(pz);
  const at2=puzzleSpots(kind,at,kind=='order'?pz.n:pz.v.length);
  G.pzAt={x:at.x,z:at.z,kind,start,plate:{x:at.x,z:at.z-2.5},pads:at2.pads,homes:[]};
  if(kind=='weights'){thing('plate',G.pzAt.plate.x,G.pzAt.plate.z);
    pz.v.forEach((w,i)=>{const h=at2.homes[i];G.pzAt.homes.push(h);thing('crate',h.x,h.z,{i,txt:String(w)})})}
  else if(kind=='order'){const mix=[...Array(pz.n).keys()].sort(()=>Math.random()-.5);
    at2.pads.forEach((q,k)=>thing('pad',q.x,q.z,{n:k}));
    for(let c=0;c<pz.n;c++){const h=at2.homes[mix[c]];G.pzAt.homes[c]=h;thing('crate',h.x,h.z,{i:c,c,txt:Z.COLOUR_NAMES[c]})}}
  else at2.stones.forEach((q,i)=>thing('stone',q.x,q.z,{i,kind}));
  if(done)for(const o of G.things)if(o.type=='crate')Object.assign(o,crateSpot(o.i,kind=='weights'?true:pz.at[o.i]));
  paintPuzzle();
}
function paintPuzzle(){const pz=G.pz;for(const o of G.things)if(o.type=='stone'){o.v=pz.v[o.i];if(pz.kind=='colours')o.aim=pz.goal[o.i]}}
// where a crate sits on the plate (spot true) or on a numbered pad
const crateSpot=(i,spot)=>spot===true?{x:G.pzAt.plate.x+[-1,1,0,-1,1][i]*.95,z:G.pzAt.plate.z+[-.6,-.6,.5,.9,.9][i]}:{x:G.pzAt.pads[spot].x,z:G.pzAt.pads[spot].z};
const carried=()=>G.things.find(o=>o.id===G.carry);
// What the button would do where the hero stands
function reach(p){
  if(!G?.pz||!p||p.down||G.cine)return null;
  if(G.carry!=null)return{label:'Drop'};
  if(G.pz.solved)return null;
  const type=Z.boxes(G.pz.kind)?'crate':'stone';
  let best=null;for(const o of G.things)if(o.type==type&&dist(p,o)<2.1&&(!best||dist(p,o)<dist(p,best)))best=o;
  return best&&{label:type=='crate'?'Pick up':'Press',o:best};
}
function use(){
  const p=G?.p.me,at=reach(p);if(!at||paused||p.busy>0)return;
  if(G.carry!=null)return dropCrate(p);
  const o=at.o;p.r=Math.atan2(o.x-p.x,o.z-p.z);
  if(o.type=='stone'){const r=Z.press(G.pz,o.i);if(!r)return;p.busy=.25;paintPuzzle();ev({t:'s',n:'coin'});ev({t:'f',x:o.x,z:o.z,r:1.6,c:0x3ee6c4});if(r=='solved')solved(p);if(G.mode=='end')wildPress(r);return}
  const r=Z.place(G.pz,o.i,G.pz.kind=='weights'?false:-1);G.carry=o.id;p.carry=true;p.busy=.45;o.lift=0;ev({t:'s',n:'click'});
  if(r=='solved')solved(p); // taking a crate off can leave the plate exactly right
}
function dropCrate(p,quiet){
  const o=carried();if(!o){G.carry=null;p.carry=false;return}
  const front={x:p.x+Math.sin(p.r)*1.2,z:p.z+Math.cos(p.r)*1.2},pz=G.pz,at=G.pzAt;
  let spot,to=front;
  if(pz.kind=='weights'){spot=dist(front,at.plate)<2.8||dist(p,at.plate)<2.2;if(spot)to=crateSpot(o.i,true)}
  else{spot=at.pads.findIndex(q=>dist(front,q)<1.7);if(spot<0)spot=at.pads.findIndex(q=>dist(p,q)<1.4);if(spot>=0)to=crateSpot(o.i,spot)}
  const r=Z.place(pz,o.i,spot);
  if(r=='taken')return say('That pad already has a crate',p.id,0);
  if((spot===false||spot===-1)&&dist(front,at)>11){to=at.homes[o.i];if(!quiet)say('The crate slides back to its place',p.id,0)}
  Object.assign(o,{x:to.x,z:to.z,y:0});G.carry=null;p.carry=false;p.busy=.35;ev({t:'s',n:'click'});
  if(r=='over')say('Too heavy. Take one off the plate',p.id,0);
  if(r=='wrong')say('All down, but a clue is broken',p.id,0);
  if(r=='solved')solved(p);
  if(G.mode=='end'&&!quiet&&(r=='over'||r=='wrong'))wildAmbush();
}
function resetPuzzle(){
  const p=G?.p.me,at=G?.pzAt;if(!at||G.pz.solved)return;
  Object.assign(G.pz,JSON.parse(at.start));G.carry=null;p.carry=false;
  for(const o of G.things)if(o.type=='crate')Object.assign(o,at.homes[o.i],{y:0});
  paintPuzzle();ev({t:'s',n:'click'});
}
function owlSolves(p){
  const pz=Z.answer(G.pz);G.owl=0;G.carry=null;p.carry=false;
  for(const o of G.things)if(o.type=='crate'){const spot=pz.kind=='weights'?pz.on[o.i]:pz.at[o.i];Object.assign(o,spot===false?G.pzAt.homes[o.i]:crateSpot(o.i,spot),{y:0})}
  paintPuzzle();say(p.pn?p.pn+' solved it':'The owl solved it',p.id,3);solved(p);
}
// The carried crate rides in front of the hero
function puzzleTick(dt,p){
  // the Know-It-Owl thinks for a moment as you walk up, then does the whole thing
  const owl=p.pt==5&&(G.mode=='story'&&G.tut==null||G.mode=='end')&&G.pz&&!G.pz.solved&&!p.down&&!G.cine&&!clearing&&dist(p,G.pzAt)<9;
  G.owl=owl?(G.owl||0)+dt:0;if(G.owl>1.4)return owlSolves(p);
  if(G.carry==null)return;
  const o=carried();if(!o||p.down)return dropCrate(p,true);
  o.lift=Math.min(1,(o.lift||0)+dt/.45);o.x=p.x+Math.sin(p.r)*.85;o.z=p.z+Math.cos(p.r)*.85;o.y=.85*o.lift;o.r=p.r;
}
let pzKey='';
function drawPuzzle(){
  const p=G?.p.me,on=!!(p&&G.pz&&G.pzAt&&!G.pz.solved&&(G.mode=='story'&&G.tut==null||G.mode=='end')&&dist(p,G.pzAt)<13&&!G.cine&&!clearing);
  const box=$('#pz');box.classList.toggle('hide',!on);$('#game').classList.toggle('puzzling',on);$('#game').classList.toggle('carrying',!!p?.carry);
  const at=G&&!shopOpen&&!paused&&reach(p),b=$('#use');b.classList.toggle('hide',!at);G&&(G.useId=at?.o?.id??G.carry??null);
  if(at&&b.textContent!=at.label)b.textContent=at.label;
  // in the Endless World, mistakes draw foes
  const q=G?.mode=='end'&&G.pzc,risk=on&&q&&(G.amb[q.id]|0)<W.MAX_AMBUSH?stones(G.pz)?`${q.moves} moves left before foes come`:'A wrong load draws foes':'';
  const key=on?JSON.stringify(G.pz)+risk:'';if(key==pzKey)return;pzKey=key;
  if(on){box.innerHTML=puzzleHtml(G.pz)+(risk?`<br><small class="risk">${risk}</small>`:'');$('#pzReset').onclick=resetPuzzle}
}
// A stage's puzzle pays grandly the first time, with something to show for it
function solved(p){
  if(G.tut==null)task('puzzle');
  ev({t:'f',k:'fury',x:G.pzAt.x,z:G.pzAt.z,r:7});ev({t:'s',n:'fury'});
  for(let i=0;i<5;i++)ev({t:'f',k:'fury',x:G.pzAt.x+rnd(10)-5,z:G.pzAt.z+rnd(8)-4,r:2.5});
  views.get('p'+p.id)?.userData.emote?.('hi',1.2);
  if(G.tut!=null)return say('Solved!',null,3);
 if(G.mode=='end')return wildSolved(p);
  const seen=load('puzzles',{}),k=starKey(G.lv.id,G.hard),first=!seen[k],q=Z.prize(G.lv.chapter,first),dust=I.MATS['d'+q.dust];
  G.flags.pz=1;seen[k]=1;save('puzzles',seen);
  for(const[id,n]of[['d'+q.dust,q.amount],['iron',q.iron],['gem',q.gem],['core',q.core]])if(n)I.addMat(p,id,n);
  p.gold+=q.gold;p.pot+=q.potions;
  const chips=[[`+${q.amount} ${dust[0]}`,dust[1]],[`+${q.iron} ${I.MATS.iron[0]}`,I.MATS.iron[1]]];
  if(q.gem)chips.push([`+${q.gem} ${I.MATS.gem[0]}`,I.MATS.gem[1]],[`+${q.core} ${I.MATS.core[0]}`,I.MATS.core[1]]);
  chips.push([`+${q.gold} gold`,'#ffd040']);if(first)chips.unshift(['★ Puzzle star','#ffd21a']);if(q.potions)chips.push([`+${q.potions} potions`,'#3ee6c4']);
  if(q.xp){const xp=p.lv*45;gainXp(xp);chips.push([`+${xp} XP`,'#3ee6c4'])}
  if(q.gear){const slot=pick(I.KINDS);take(p,{slot,r:q.gear,v:rnd(3)|0,force:1});chips.push([`${RAR[q.gear][0]} ${slot=='w'?'weapon':slot=='a'?'armour':slot=='h'?'helmet':'charm'}`,RAR[q.gear][1]])}
  puzzleBanner(chips);autosave();P.check();
}
function puzzleBanner(chips){endClear();clearing=true;$('#game').classList.add('clearing');const d=$('#clear');d.innerHTML=solvedHtml(G.stage+1,chips);d.classList.remove('hide');sfx('clear');
  [700,1100,1500].forEach(ms=>clearT.push(setTimeout(()=>sfx('star'),ms)));clearT.push(setTimeout(endClear,4800))}
function startStep(){
  const[type,n]=quest(),s=G.step,at=G.L.pts[[2,4,6][s]];G.got=0;G.k0=G.kills;G.hold=0;
  G.things=G.things.filter(o=>!['beacon','shrine','escort','goal','wall'].includes(o.type)&&!o.goal);G.fled=false;G.queue=[];G.tolls=0;G.bellT=2;G.seq=null;G.drops=G.drops.filter(d=>d.slot!='q');
  if(type=='kill')camp(at,n+2);
  if(type=='hunt')G.target=elite(at,G.lv.elite);
  const put=objective(G.L,type,n,s);
  if(type=='relic')for(const r of put)drop(r.x,r.z,3,'q');
  if(type=='beacon')for(const o of put)thing('beacon',o.x,o.z);
  if(type=='flee'){const b=G.L.pts[[3,5,7][s]],me=G.p.me;thing('goal',put[0].x,put[0].z);thing('wall',0,me.z+11,{skin:quest()[3]});camp({x:(me.x+b.x)/2,z:(me.z+b.z)/2},4)}
  if(type=='order'){const turn=[...Array(n).keys()].sort(()=>Math.random()-.5);turn.forEach((ord,i)=>thing('beacon',put[i].x,put[i].z,{ord}));G.seq={t:0,idle:0}}
  if(type=='waves')thing('shrine',at.x,at.z,{skin:'bell'});
  if(type=='defend')thing('shrine',at.x,at.z,{skin:quest()[3]});
  if(type=='smash'){const kind=quest()[3];for(const o of put)thing(kind,o.x,o.z,{goal:1});camp(at,3)}
  if(type=='escort'){thing('escort',put[0].x,put[0].z,{name:G.lv.escort?.name||'Lost scout'});thing('goal',put[1].x,put[1].z)}
  say('New objective: '+quest()[2],null,3);
}
// The person you escorted stays at the drop-off, thanks you, and only then does the quest move on
function delivered(o){
  P.add('people');G.things=G.things.filter(q=>q!==o&&q.type!='goal');const v=thing('villager',o.x,o.z,{skin:'hooded',name:o.name+' ✓ safe'});
  burst(o.x,o.z,0x3dff7a,30,3,6,8,1);ring(o.x,o.z,4,0x3dff7a);sfx('level');say(o.name+' delivered safely!',null,1);speak('t'+v.id,'Thank you! You saved my life.',5);
  dialog(o.name,G.lv.escort?.thanks||'You got me here in one piece. <b>Thank you!</b> I was fairly sure I would be somebody\'s dinner.',[['You are welcome',finishStep]]);
}
// For sparing or helping at a stage's choice
function thank(p){const[name,skin,text]=G.lv.thanks;
  if(skin){const v=thing('villager',p.x+2,p.z-1,{skin,name});bound(v);speak('t'+v.id,'Thank you!',5)}
  dialog(name,text,[['Glad to help']])}
const have=()=>{const t=quest()[0];return t=='kill'?G.kills-G.k0:t=='relic'?G.got:t=='beacon'?G.things.filter(o=>o.type=='beacon'&&o.on).length:t=='defend'?Math.floor(G.hold):t=='smash'?quest()[1]-G.things.filter(o=>o.goal).length:t=='flee'?(G.fled?1:0):t=='order'?G.things.filter(o=>o.type=='beacon'&&o.on).length:t=='waves'?G.tolls-(G.en.some(e=>e.bell)||G.pend.length?1:0):G.hunted?1:0};
const gates=()=>{G.gateZ=G.phase=='boss'||G.phase=='done'?null:G.L.pts[[3,5,7][G.step]].z};
function finishStep(){
  const done=G.step++,p=G.p.me;G.hunted=false;
  if(done==0&&G.lv.unlock?.goal)unlock(G.lv.unlock.goal);
  if(G.step>=3){questReward();G.phase='boss';G.giver=G.L.meet;npc.position.set(G.giver.x,0,G.giver.z);G.things=G.things.filter(o=>!['gate','shrine','escort','goal','wall'].includes(o.type));gates();finale();say('The last gate is open. '+foe(G.lv)+' awaits',null,3)}
  else{G.things=G.things.filter(o=>!(o.type=='wall'||o.type=='gate'&&o.n==done));gates();startStep()}
  autosave();
  if(done==1){const[q,a,b]=G.lv.choice;dialog('A choice',q,[[a+' (+2 potions, heal)',()=>{p.pot+=2;p.hp=p.mhp;G.flags.mercy=1;autosave();thank(p)}],[b+' (rare gear, ambush)',()=>{take(p,{slot:pick(I.KINDS),r:Math.min(3,2+(G.hard?1:0)),v:rnd(3)|0});camp({x:p.x,z:p.z-6},5);G.en.slice(-5).forEach(e=>e.idle=false);G.flags.mercy=0;autosave()}]])}
}
function finale(){
  const l=G.lv,f=l.finale,at=G.L.end;
  if(f?.type=='elite')f.elites.forEach(([name,k],i)=>{const e=elite({x:at.x+(i-(f.elites.length-1)/2)*6,z:at.z},name,k);e.fin=true;e.hp=e.mhp*=2.8/Math.sqrt(f.elites.length)*(MOB[k].hp>=140?.65:1);e.dmg*=f.elites.length>1?.9:1});
  else if(f?.type=='smash'){thing(f.kind,at.x,at.z,{fin:1,need:Math.round(SMASH[f.kind]*(2.5+Math.max(0,l.power)*.5)),name:f.name.replace(/^the /,'')});camp({x:at.x,z:at.z+5},5)}
  else if(Array.isArray(l.boss)){G.queue=l.boss.slice();nextGuardian()}
  else spawn(2,1+l.power*.4,l.boss);
}
// Several bosses one after another, each a lighter echo of the first meeting
function nextGuardian(){const e=spawn(2,1+G.lv.power*.4,G.queue.shift());e.hp=e.mhp*=.5;e.dmg*=.8}
// The stage is won when nothing that guards the end is left
const finaleLeft=()=>G.en.some(e=>e.boss||e.fin)||G.things.some(o=>o.fin);
// The tutorial is a short road of its own, played before stage 1
function enterTutorial(){
 const L=showStage({...tutorialLevel,floor:0x2f4a38}),p=G.p.me;G.L=L;G.lv=LEVELS[0];
 Object.assign(G,{haz:[],zones:[],en:[],pend:[],shots:[],drops:[],things:[],phase:'tut',step:0,camp:-1,flags:{},deaths:0,hard:false,gateZ:L.pts[4].z,tut:0,t:{}});
 p.u=0;p.x=L.start.x;p.z=L.start.z;
 SHOPS.forEach((q,i)=>{q.x=L.shops[i].x;q.z=L.shops[i].z;q.g.position.set(q.x,0,q.z)});
 const T=tutorialSpots(L.pts);thing('gate',T.gate.x,T.gate.z,{n:0});
 G.giver=T.guide;if(npc)S.remove(npc);npc=hero('mage');npc.position.set(G.giver.x,0,G.giver.z);label(npc,LEVELS[0].guide.name,2.6);S.add(npc);
 enterStep(tutApi());
}
// a spare sword in the bag, for the dust lesson
const spare=p=>{p.inv.items.push({k:'w',r:0,v:0,c:p.c,val:1,name:'Blunt '+WN[p.c][0],n:1});p.ir++};
// for the stall lesson: a worn weapon, and exactly what one enchantment of it costs
const supply=p=>{if(!p.eq.w){p.eq.w={k:'w',r:0,v:0,c:p.c,val:5,name:'Plain '+WN[p.c][0],n:1};I.apply(p)}
  for(const[id,n]of Object.entries(F.enhanceCost(p,'w')||{})){const have=id=='gold'?p.gold:I.mat(p,id);if(have<n){if(id=='gold')p.gold=n;else I.addMat(p,id,n-have)}}};
const tutApi=()=>({G,p:G.p.me,thing,say,hazard,puzzle,spare,supply,dust:()=>I.dustTotal(G.p.me),spawn:(n,at)=>{for(let i=0;i<n;i++){const e=spawn(0,.6,null,at,true);e.dmg=3}},open:()=>{G.gateZ=null;G.things=G.things.filter(o=>o.type!='gate')}});
function tutorialTick(dt,p){if(!p||G.tut>=STEPS.length-1)return;if(stepDone(tutApi(),dt,!!shopOpen)){G.tut++;G.things=G.things.filter(o=>o.type!='goal');sfx('level');enterStep(tutApi())}}
function endTutorial(){save('tutorial',1);pendingTut=false;if(practice){practice=false;return menu()}start('story',{me})}
// The page before the tutorial. Practice runs leave the saved story alone.
let practice=false;
// asked for from How to play, on the menu or in the middle of a run
function playTutorial(){
  const go=()=>{menu();ready(()=>RS.activeHero()?tutorialPage(saveData()):createHero(()=>newStory()))};
  closeSettings();
  if(!G)return go();
  dialog('Play the tutorial?','This leaves your current run.',[['Stay',()=>paused=false],['Play tutorial',go]]);
}
function tutorialPage(saved){
  ui(tutorialHtml({back:backArrow(),skip:saved?'':'Skip to stage 1'}));
  on('#back',saved?storyMap:()=>heroesPage(RS.activeHero()?.id));
  on('#tgo',()=>{goFull();practice=!!saved;pendingTut=true;pendingHard=false;if(saved){me.c=roleOf(saved.p);me.name=me.name||'Hero'}start('story',{me})});
  on('#tskip',()=>{pendingTut=false;start('story',{me})});
}
let tutKey='',tutT=0;
function drawTut(){const e=$('#tut'),on=G&&G.tut!=null;e.classList.toggle('hide',!on);$('#game').classList.toggle('tutorial',!!on);
 const key=on?G.tut:'';if(key===tutKey)return;tutKey=key;
 document.querySelectorAll('.teach').forEach(b=>b.classList.remove('teach'));if(!on)return;
 const s=STEPS[G.tut];
 // a small card at the side: full for a few seconds, then just the title, so the road stays clear
 e.innerHTML=`<header><i>${icon(s.ic)}</i><div><small>Tutorial ${G.tut+1} of ${STEPS.length}</small><b>${s.title}</b></div><button id="skip">Skip</button></header><div class="more"><p>${s.text}</p></div><span class="prog"><i style="width:${(G.tut+1)/STEPS.length*100}%"></i></span>`;
 e.classList.remove('mini','fresh');void e.offsetWidth;e.classList.add('fresh');
 clearTimeout(tutT);tutT=setTimeout(()=>e.classList.add('mini'),7000);
 e.onclick=()=>{clearTimeout(tutT);e.classList.toggle('mini')};
 $('#skip').onclick=ev=>{ev.stopPropagation();endTutorial()};
 if(s.teach)$(s.teach)?.classList.add('teach')}
function enterStage(load){
  stopCutscene();G.cine=null;clearBubbles();
  if(G.tut!=null)return enterTutorial();
  const s=G.lv=LEVELS[G.stage],L=showStage(s),p=G.p.me;G.L=L;G.reach=Math.max(load?.reach|0,load?G.stage:G.reach|0);
  Object.assign(G,{haz:[],zones:[],en:[],pend:[],shots:[],drops:[],things:[],kills:0,got:0,k0:0,hold:0,queue:[],hunted:false,over:false,phase:load?.phase||'talk',step:load?.step||0,camp:load?.camp??-1,flags:{...load?.flags},deaths:load?.deaths||0,hard:load?load.hard:pendingHard});
  if(load){delete p.eq;delete p.up;delete p.inv;Object.assign(p,JSON.parse(JSON.stringify(load.p)),{in:p.in})}
  I.adopt(p);p.opt=bagOpt(p.opt);Object.assign(p,P.worn(),{name:RS.activeHero()?.name||p.name});
  if(p.psw&&p.psw.k!==stageKey())delete p.psw; // another stage starts its count afresh
  p.u=p.u??0;Object.assign(p,{carry:false,busy:0,sw:0,wind:false,cd:[0,0,0,0],down:false,hurtT:0,slow:0,burn:0,mhp:stats(p).mhp});p.hp=p.mhp;
  const late=G.phase=='boss'||G.phase=='done',from=G.camp>=0?L.pts[[3,5,7][G.camp]]:late?L.entrance:L.start;p.x=from.x;p.z=from.z;
  SHOPS.forEach((q,i)=>{q.x=L.shops[i].x;q.z=L.shops[i].z;q.g.position.set(q.x,0,q.z)});
  [3,5,7].forEach((k,i)=>{thing('fire',L.fires[i].x,L.fires[i].z,{n:i,on:G.camp>=i});if(!late&&i>=G.step)thing('gate',L.pts[k].x,L.pts[k].z,{n:i})});
  puzzle(Z.KINDS[G.stage%Z.KINDS.length],G.lv.chapter,L.puzzle,G.flags.pz);thing('post',L.sign.x,L.sign.z);
  thing('chest',L.pockets[0].x,L.pockets[0].z,{on:G.flags.chest});thing('lore',L.pockets[1].x,L.pockets[1].z,{on:G.flags.lore});
  for(const o of L.traps)thing('trap',o.x,o.z,{t:2})
  if(!late){const a=L.pts[[2,4,6][G.stage%3]];thing('ambush',a.x,a.z-3);camp(L.pts[1],4);camp(L.pts[3],3);camp(L.pts[5],3);if(!G.flags.lore)elite(L.pockets[1],'Lore Guardian')}
  G.giver=late?L.meet:L.giver;if(npc)S.remove(npc);npc=hero(s.guide.model);npc.position.set(G.giver.x,0,G.giver.z);label(npc,s.guide.name,2.6);S.add(npc);
  gates();if(G.phase=='quest')startStep();if(G.phase=='boss')finale();
  autosave();say(`Stage ${G.stage+1} · ${G.hard?'Heroic':'Normal'} mode`,null,G.hard?3:0);
}
// Each chapter's boss has words with the guide first: a short film, shown once
function startTalk(e){
  const game=G,p=G.p.me,was={x:p.x,z:p.z,r:p.r},cast=blocking(e,G.L.pts[7]),face=(from,to)=>Math.atan2(to.x-from.x,to.z-from.z);
  closeInv();paused=true;atk=false;joy=null;for(const k in keys)keys[k]=0;closeShop();toggleQuest(false);clearBubbles();
  npc.position.set(cast.g.x,0,cast.g.z);npc.rotation.y=face(cast.g,cast.b);p.x=cast.h.x;p.z=cast.h.z;p.r=face(cast.h,cast.b);e.r=face(cast.b,cast.h);
  G.cine={cast,shot:'establish',at:performance.now()};
  // a gesture: the boss swings, the guide or hero acts
  const roar=()=>{e.atk=.5;setTimeout(()=>{e.atk=0},500);ring(e.x,e.z,7,0xff6a2a);burst(e.x,e.z,0xff8a3a,30,4,6,8,1);sfx('boss')};
  playCutscene($('#game'),script({level:G.lv,chapter:CHAPTERS[G.lv.chapter],boss:e.boss,hero:p.name}),{names:{king:e.boss,npc:G.lv.guide.name},
    onBeat:beat=>{game.cine.shot=beat.shot;game.cine.at=performance.now();
      e.r=face(cast.b,beat.who=='npc'?cast.g:cast.h);
      if(beat.fx)roar();else if(beat.who=='king'){e.atk=.5;setTimeout(()=>{e.atk=0},500)}
      if(beat.who=='npc')npc.userData.emote?.('joke',1.5);
      if(beat.shot=='heroClose')views.get('p'+p.id)?.userData.emote?.('fight',2)},
    onEnd:()=>{
      if(G!==game)return;blend={at:performance.now(),pos:cam.position.clone(),turn:cam.quaternion.clone()};
      G.cine=null;paused=false;G.flags.spoke=1;e.idle=false;e.atk=0;e.cd=2.5;Object.assign(p,was);npc.position.set(G.giver.x,0,G.giver.z);npc.rotation.y=0;
      ev({t:'f',k:'fury',x:e.x,z:e.z,r:7});ev({t:'s',n:'boss'});say(e.boss+' rises to fight!',null,3);autosave()}});
}
function storyTick(dt,alive){
  const p=alive[0];
  if(G.p.me)puzzleTick(dt,G.p.me);
  if(waiting()&&G.phase=='boss'&&p){const boss=G.en.find(e=>e.boss);if(boss){boss.idle=true;if(dist(p,boss)<19)return startTalk(boss)}}
  if(p)for(const o of[...G.things]){
    if(o.type=='fire'&&!o.on&&near(p,o,3)){o.on=true;G.camp=o.n;p.hp=p.mhp;say('Campfire lit. Healed and saved',null,1);autosave()}
    if(o.type=='chest'||SMASH[o.type])o.shake-=dt;
    if((o.type=='grave'||o.type=='nest')&&near(p,o,10)&&(o.t-=dt)<0){o.t=o.type=='nest'?3.5:5;if(G.en.length<14){const e=spawn(G.lv.mobs[rnd(G.lv.mobs.length)|0],.8+G.lv.power*.3,null,{x:o.x,z:o.z});e.idle=false}}
    if(o.type=='lore'&&!o.on&&near(p,o,2.2)){o.on=true;G.flags.lore=1;p.pot++;if(!p.inv.pages.some(q=>q.id==G.lv.id)){p.inv.pages.push({id:G.lv.id,title:G.lv.name,text:G.lv.lore});p.ir++}autosave();dialog('A lost page',G.lv.lore,[['Keep it']])}
    if(o.type=='trap'&&near(p,o,13)&&(o.t-=dt)<0){o.t=3;hazard(o.x+rnd(3)-1.5,o.z+rnd(3)-1.5,2.6,1.1,14*(1+G.lv.power*.35))}
    if(o.type=='wall'){o.z-=(G.hard?3.3:2.8)*dt;const goal=G.things.find(q=>q.type=='goal');
      if(p.z>o.z-1){damage(p,p.mhp*.12*dt);if(o.skin=='snow')p.slow=.3}
      if((o.t-=dt)<0){o.t=2.2;hazard(p.x+rnd(8)-4,p.z-2-rnd(5),2.2,1.2,10*(1+G.lv.power*.3))}
      if(goal&&near(p,goal,3.5))G.fled=true}
    if(o.type=='banner')for(const e of G.en)if(!e.boss&&e.hp>0&&dist(e,o)<9)e.hp=Math.min(e.mhp,e.hp+e.mhp*.06*dt);
    if(o.type=='ambush'&&near(p,o,6)){G.things.splice(G.things.indexOf(o),1);camp({x:p.x,z:p.z},5);G.en.slice(-5).forEach(e=>e.idle=false);say('Ambush!',null,3)}
    if(o.type=='beacon'&&o.ord!=null){
      // Show the order: each brazier flashes blue in turn. Again after a mistake or a long wait.
      const step=Math.floor((G.seq.t-1.5)/.9);o.fl=!o.on&&step==o.ord&&(G.seq.t-1.5)%.9<.65;
      const showing=G.seq.t<1.5+.9*quest()[1];
      if(!o.on&&!showing&&near(p,o,2.5)){o.t+=dt;if(o.t>1.2){o.t=0;
        if(o.ord==have()){o.on=true;G.seq.idle=0;ev({t:'s',n:'fury'})}
        else{say('Wrong order. Watch again',null,3);for(const b of G.things)if(b.ord!=null){b.on=false;b.t=0}G.seq={t:0,idle:0};for(let i=0;i<2;i++){const e=spawn(G.lv.mobs.at(-1),1+G.lv.power*.3,null,{x:o.x,z:o.z});e.idle=false}}}}
      else o.t=0}
    else if(o.type=='beacon'&&!o.on){o.t=near(p,o,2.5)?o.t+dt:0;if(o.t>1.5){o.on=true;ev({t:'s',n:'fury'});spawn(rnd(2)|0,1+G.lv.power*.35)}}
    if(o.type=='shrine'&&near(p,o,7)){G.hold+=dt;if((o.t-=dt)<0){o.t=2.5-Math.min(0,G.lv.power)*3;spawn(pick([0,1,G.lv.mobs.at(-1)]),1+G.lv.power*.35,null,{x:o.x+rnd(10)-5,z:o.z+rnd(10)-5})}}
    if(o.type=='escort'){const d=dist(p,o);if(d<12)o.r=Math.atan2(p.x-o.x,p.z-o.z);if(d>2.5&&d<12){o.x+=(p.x-o.x)/d*4.5*dt;o.z+=(p.z-o.z)/d*4.5*dt;bound(o)}const g=G.things.find(q=>q.type=='goal');if(G.phase=='quest'&&g&&dist(o,g)<3)o.arrived=true}
  }
  if(G.phase=='quest'&&quest()[0]=='order'&&G.seq){G.seq.t+=dt;if((G.seq.idle+=dt)>16)G.seq={t:0,idle:0}}
  // The bell tolls again once the last wave is down, or when it grows impatient
  if(G.phase=='quest'&&quest()[0]=='waves'&&p){const bell=G.things.find(o=>o.type=='shrine'),left=G.en.some(e=>e.bell);G.bellT-=dt;
    if(bell&&G.tolls<quest()[1]&&(G.bellT<=0||!left&&G.bellT<18)){G.tolls++;G.bellT=22;say('The bell tolls: wave '+G.tolls+' of '+quest()[1],null,3);ev({t:'s',n:'warn'});
      for(let i=0;i<4+G.tolls;i++){const a=i*6.28/(4+G.tolls),e=spawn(G.lv.mobs[i%G.lv.mobs.length],1+G.lv.power*.3,null,{x:bell.x+Math.cos(a)*7,z:bell.z+Math.sin(a)*7});e.idle=false;e.bell=1}}}
  if(G.phase=='quest'){
    const[type,n]=quest();if(type=='hunt'&&G.target&&G.target.hp<=0)G.hunted=true;
    if(type=='escort'){const o=G.things.find(o=>o.type=='escort'&&o.arrived);if(o&&!o.thanked){o.thanked=true;delivered(o)}}
    else if(have()>=n)finishStep();
  }else if(G.phase=='boss'&&!finaleLeft()&&G.queue?.length){
    G.haz=[];for(const q of Object.values(G.p)){q.hp=Math.min(q.mhp,q.hp+q.mhp*.5);q.pot++}say('Catch your breath. The next guardian comes',null,1);nextGuardian();
  }else if(G.phase=='boss'&&!finaleLeft()){
    G.phase='done';G.haz=[];G.pend=[];G.en=[];
    const side=!!(G.flags.chest&&G.flags.lore),safe=!G.deaths,got=1+(side?1:0)+(safe?1:0),all=savedStars(),k=starKey(G.lv.id,G.hard);all[k]=Math.max(all[k]||0,got);save('stars',all);
    G.reach=Math.max(G.reach|0,Math.min(LEVELS.length-1,G.stage+1));
    const ended=G.stage==LEVELS.length-1;if(ended){G.flags.opened=load('beaten')?0:1;save('beaten',1);RS.markDone()} // kept at once, should the film be cut off
    task('stage');ev({t:'clear',film:ended,stage:G.stage,hard:G.hard,side,safe,pz:!!load('puzzles',{})[k]});if(safe)P.safeStage(G.lv.id);if(G.stage==LEVELS.length-1&&!G.flags.drank)P.flag('nopot');P.check();if(G.lv.unlock?.boss)unlock(G.lv.unlock.boss);
    autosave();if(!ended)say('Speak to '+G.lv.guide.name,null,3);
  }
}
const starText=()=>{const a=starData(),n=h=>LEVELS.reduce((t,l)=>t+(a[starKey(l.id,h)]||0),0),all=LEVELS.length*MAX_STARS;return `★ ${n(false)} of ${all}`+(n(true)?` · Heroic ★ ${n(true)} of ${all}`:'')};
function showEnding(){
  const p=G.p.me,a=starData(),m=endingMessage({name:p.name,level:p.lv,mercy:!!G.flags.mercy,hard:G.hard,firstOpen:!!G.flags.opened,
    heroicStars:LEVELS.reduce((n,l)=>n+(a[starKey(l.id,true)]||0),0),max:LEVELS.length*MAX_STARS});
  dialog(m.title,`<div class="ending">${m.body}<br><br>${starText()}${earnedHtml()}</div>`,[['Keep exploring'],['Story map',()=>{const id=RS.activeHero()?.id;menu();RS.setActive(id);storyMap()}],['Main menu',()=>menu()]]);
}
// The Ashen King's end: a short film where he fell, then the stars, then the last message
function endFilm(cleared){
  const game=G,p=G.p.me,was={x:p.x,z:p.z,r:p.r},k={...(G.kingBody||{id:++G.nid,k:2,boss:KING,x:G.L.end.x,z:G.L.end.z,ph:3}),hp:1,mhp:1,atk:0,slow:0,burn:0,shield:0,tele:0};
  const cast=blocking(k,G.L.pts[7]),face=(from,to)=>Math.atan2(to.x-from.x,to.z-from.z);
  const far={x:cast.g.x+cast.f.x*5,z:cast.g.z+cast.f.z*5},near={x:cast.h.x-cast.f.x*1.8,z:cast.h.z-cast.f.z*1.8};
  closeInv();paused=true;atk=false;joy=null;for(const key in keys)keys[key]=0;closeShop();toggleQuest(false);clearBubbles();
  npc.position.set(far.x,0,far.z);npc.rotation.y=face(far,cast.b);p.x=cast.h.x;p.z=cast.h.z;p.r=face(cast.h,cast.b);k.r=face(cast.b,cast.h);
  const now=performance.now(),cine=G.cine={cast,shot:'establish',at:now,king:k,stage:'kneel',stageAt:now,end:1,walk:null,to:cast.g};
  playCutscene($('#game'),endingScript({hero:p.name,mercy:!!G.flags.mercy,hard:G.hard}),{names:{king:KING,npc:G.lv.guide.name,hero:p.name},
    onBeat:beat=>{cine.shot=beat.shot;cine.at=performance.now();
      if(beat.fx=='walk'){cine.walk=cine.at;npc.userData.emote?.('wave',1.5)}
      if(beat.fx=='step'){p.x=near.x;p.z=near.z}
      if(beat.fx=='break'||beat.fx=='whole'){cine.stage=beat.fx;cine.stageAt=cine.at;const end=beat.fx=='whole';
        ring(k.x,k.z,end?9:6,end?0xffd040:0xff6a2a);burst(k.x,k.z,end?0xffe58a:0xff8a3a,end?40:60,4,6,8,1);sfx(end?'star':'boss')}},
    onEnd:()=>{
      if(G!==game)return;blend={at:performance.now(),pos:cam.position.clone(),turn:cam.quaternion.clone()};
      G.cine=null;paused=false;G.kingBody=null;const m=views.get('e'+k.id);if(m){S.remove(m);views.delete('e'+k.id)}
      Object.assign(p,was);npc.position.set(G.giver.x,0,G.giver.z);npc.rotation.y=0;
      stageClear(cleared);afterClear(showEnding)}});
}
function talk(){
  if(!G||G.mode!='story')return;const p=G.p.me,s=G.lv,who=s.guide.name;
  if(G.tut!=null&&G.tut>=STEPS.length-1)P.flag('tut');
  if(G.tut!=null)return G.tut<STEPS.length-1?dialog(who,'Finish the lesson first, then come and see me.',[['OK']]):dialog(who,'Well done. A yellow <b style="color:#ffd21a">!</b> means someone has a quest. A silver <b>?</b> means it is in progress, so talk again for a hint. A green <b style="color:#3dff7a">✓</b> means it is complete.',[['Begin Stage 1',endTutorial],['Look around']]);
  if(G.phase=='talk')dialog(who,s.hi[0],[['Tell me more',()=>dialog(who,s.hi[1],[['Accept quest',()=>{G.phase='quest';startStep();autosave()}],['Not yet']])],['Not yet']]);
  else if(G.phase=='done'){
    if(G.stage==LEVELS.length-1)return showEnding();
    dialog(who,'You did it. The shard is ours, and the road goes on.'+earnedHtml(),[['Travel to the next stage',()=>{G.stage++;G.camp=-1;enterStage()}]]);
  }else if(G.phase=='quest')dialog(who,`Remember: ${quest()[2].toLowerCase()}.<br><br><b>Hint:</b> ${TIP[quest()[0]]}`,[['On my way']]);
  else dialog(who,`✓ <b>All quests complete.</b> ${foe(s)} waits just ahead.`,[['I am ready']]);
}
// Splinters on each hit; planks and coins fly when the chest gives way
function chestFx(e){const n=e.broke?16:5;for(let i=0;i<n;i++){const coin=e.broke&&i%3==0,h=new THREE.Group();part(h,coin?CYL:BOX,coin?0xffc83a:0x7a4a26,0,0,0,coin?.35:.55,coin?.08:.14,coin?.35:.2,coin);
  const a=rnd(6.28),v=1+rnd(e.broke?3.5:2);let vy=3+rnd(4);h.position.set(e.x,.8,e.z);anim(h,e.broke?1.4:.7,(o,q,dt)=>{vy-=14*dt;o.position.x+=Math.cos(a)*v*dt;o.position.z+=Math.sin(a)*v*dt;o.position.y=Math.max(.1,o.position.y+vy*dt);if(o.position.y>.12){o.rotation.x+=9*dt;o.rotation.z+=7*dt}o.scale.setScalar(q>.75?(1-q)*4:1)})}
 if(e.broke){burst(e.x,e.z,0xffd040,24,4,5,9,1);ring(e.x,e.z,3,0xffc83a)}}
const FXS={slash:'swing',num:'hit',frost:'frost',meteor:'meteor',heal:'heal',shield:'shield',fury:'fury',dash:'dash',spin:'swing'};
// Stage clear plays over the game itself; anything modal waits until it has finished
let clearing=false,clearT=[];
function endClear(){clearT.forEach(clearTimeout);clearT=[];clearing=false;$('#clear').classList.add('hide');$('#game').classList.remove('clearing')}
function stageClear(e){endClear();clearing=true;$('#game').classList.add('clearing');const d=$('#clear');
 if(e.surv){d.innerHTML=`<small>Waves ${e.surv*10-9} to ${e.surv*10}${e.diff!='normal'?' · '+DIFF[e.diff].n:''}</small><h1>STAGE ${e.surv} CLEAR</h1>`;d.classList.remove('hide');sfx('clear');clearT.push(setTimeout(endClear,3200));return}
 const stars=[['Stage cleared',true],['Side rewards',e.side],['No falls',e.safe],['Puzzle solved',e.pz]].sort((a,b)=>b[1]-a[1]);
 d.innerHTML=`<small>Stage ${e.stage+1}${e.hard?' · Heroic':''}</small><h1>STAGE CLEAR</h1><div class="stars">${stars.map(([n,on],i)=>`<span class="${on?'on':''}" style="animation-delay:${.7+i*.45}s"><b>★</b><small>${n}</small></span>`).join('')}</div>`;
 d.classList.remove('hide');sfx('clear');stars.forEach(([,on],i)=>on&&clearT.push(setTimeout(()=>sfx('star'),900+i*450)));clearT.push(setTimeout(endClear,4800))}
// Shows fn once the stage-clear banner and any open message have gone. It waits on a timer of its own: endClear
// cancels the banner's timers when it ends, and a reward or the last message must still come
function afterClear(fn){const game=G,wait=()=>{if(G!==game)return;if(clearing||!$('#dlg').classList.contains('hide'))setTimeout(wait,300);else fn()};if(clearing)setTimeout(wait,300);else fn()}
function events(list){for(const e of list){
 if(e.t=='clear'){petWins++;e.film?endFilm(e):stageClear(e)}
 if(e.t=='b'){chestFx(e);sfx(e.broke?'meteor':'hit')}
 if(e.t=='over'&&!V.daily)track(V,myId);
 if(!e.to||e.to==myId)sfx(e.t=='f'?(e.cr&&e.k=='num'?'crit':FXS[e.k]):e.t=='w'?'warn':e.t=='u'?(e.name?'upgrade':'level'):e.t=='a'?'level':e.t=='over'?'lose':e.t=='s'?e.n:'');
 if(e.t=='a')afterClear(()=>dialog('Unlocked: '+reward(e.c,e.n),REWARD_TEXT[e.n-1],[['Continue']]));
 if(e.t=='f')e.k?effect(e):ring(e.x,e.z,e.r,e.c);
 if(e.t=='u'){pillar(e.x,e.z,e.c);if(e.name&&e.to==myId){const u=$('#up');u.innerHTML=`<b style="color:#${e.c.toString(16).padStart(6,'0')}">${e.name}</b><br>Power ${e.a} → ${e.b} <b style="color:#5dff9a">▲ ${e.b-e.a}</b>`;u.classList.remove('hide');clearTimeout(u.t);u.t=setTimeout(()=>u.classList.add('hide'),2800)}}
 if(e.t=='w'){const o=new THREE.Mesh(DISC,addm(0xff2020,.35)),i=new THREE.Mesh(DISC,addm(0xff6020,.5));for(const m of[o,i]){m.rotation.x=-Math.PI/2;m.position.set(e.x,.12,e.z)}anim(o,e.d,m=>m.scale.setScalar(e.r));anim(i,e.d,(m,q)=>m.scale.setScalar(e.r*q+.01))}
 if(e.t=='m'&&(!e.to||e.to==myId)){const d=document.createElement('div');d.textContent=e.text;d.style.color='#'+RAR[e.col||0][1].toString(16);$('#toast').append(d);setTimeout(()=>d.remove(),2200);while($('#toast').children.length>4)$('#toast').firstChild.remove()}
 if(e.t=='over'){if(e.sum?.daily)saveDaily(e.sum.wave);else if(V.mode=='wave')save(bestKey(V.diff),Math.max(load(bestKey(V.diff),0),V.wave));
  if(V.mode=='story')dialog('You have fallen','You restart from your last auto-save.',[['Try again',()=>{const c={...G.cp,deaths:G.cp.deaths+1};G.stage=levelIndex(c.level);enterStage(c)}],['Main menu',()=>menu()]]);
  else{paused=false;summary(e.sum)}}}}
import {resultsHtml,countUp} from '../ui/results.js';
function summary(s){tally(V);const d=s.daily,before=d?dailyBefore:bestBefore,hard=s.diff&&s.diff!='normal';P.observe(V,bagOwner()||V?.p.find(p=>p.id==myId));P.check();
 dialog('Overrun at wave '+s.wave,resultsHtml({wave:s.wave,record:s.wave>before,before,daily:d,dailyName:d?TWISTS[d.twist][0]:'',diffName:hard?DIFF[s.diff].n:'',diffCol:hard?DIFF[s.diff].col:'',players:s.players})+earnedHtml(),
  [...(role=='solo'?[['Play again',()=>{reset();pendingDaily=d;start('wave',{me})}]]:[]),['Main menu',()=>menu()]]);
 countUp($('#dlg'))}
// Perk cards sit at the top; solo waits for the choice, groups keep fighting
let perkKey='',picked=null;
// A guest's tap takes a moment to reach the host, and news sent before then still offers the same cards. They stay
// hidden meanwhile, and come back if the host has not taken the pick after three seconds
const sendPick=(code,key)=>{input.q.push(code);picked={key,at:performance.now()}};
function drawPerks(p){const e=$('#perks'),rw=!p?.offer&&p?.rw,o=clearing?null:p?.offer,key=o?o.join()+V.wave:rw&&!clearing?'rw'+V.wave:'';
 if(picked&&(picked.key!=key||performance.now()-picked.at>3000))picked=null;
 const show=!!key&&!picked;e.classList.toggle('hide',!show);$('#game').classList.toggle('picking',show);
 e.classList.remove('hurry','taken');
 if(!show){perkKey='';return}
 if(rw){if(key!=perkKey){perkKey=key;const[r,dry]=rw,list=[[WIC[p.c],RAR[r][0]+' item','Upgrades your weakest slot'],['nova','Extra perk','Pick one more'],dry?['coin','Gold','Spend it with the vendors']:['potion','3 potions','Stock up']];
   e.innerHTML=`<b>Boss reward</b><small></small><div>${list.map(([ic,n,d],i)=>`<button data-rw="${i}" ${i?'':`style="--glow:#${RAR[r][1].toString(16).padStart(6,'0')}"`}>${icon(ic)}<b>${n}</b><small>${d}</small></button>`).join('')}</div>`;
   e.querySelectorAll('[data-rw]').forEach(b=>b.onclick=()=>{if(role=='solo'&&G){G.p.me.in.q.length=0;chooseReward(G.p.me,+b.dataset.rw)}else sendPick(30+ +b.dataset.rw,key);e.classList.add('hide')})}
  e.querySelector('small').textContent=role=='solo'?'':' Picks the item in '+Math.max(0,Math.ceil(p.rwT))+'s';return}
 if(key!=perkKey){perkKey=key;const ranged=CL[p.c].rng>5;
  e.innerHTML=`<b>Choose a perk</b><small></small><i class="drain"><i></i></i><div>${o.map((n,i)=>{const k=PERKS[n],have=(p.pk||{})[k.id]|0;return`<button data-perk="${i}">${i?'':'<em>Auto pick</em>'}${icon(k.ic)}<b>${ranged&&k.r||k.n}${have?' '+(have+1):''}</b><small>${ranged&&k.rd||k.d}</small></button>`}).join('')}</div>`;
  e.querySelectorAll('[data-perk]').forEach(b=>b.onclick=()=>{if(p.offerT<=0||V.p.find(q=>q.id==myId)?.offerT<=0)return;if(role=='solo'&&G){G.p.me.in.q.length=0;choosePerk(G.p.me,+b.dataset.perk)}else sendPick(20+ +b.dataset.perk,key);e.classList.add('hide')})}
 const left=Math.max(0,p.offerT),done=p.offerT<=0,first=PERKS[o[0]];
 e.classList.toggle('hurry',!done&&left<=3);e.classList.toggle('taken',done);
 e.querySelector('small').textContent=done?' Time up: '+(CL[p.c].rng>5&&first.r||first.n)+' picked':' Picks itself in '+Math.ceil(left)+'s';
 e.querySelector('.drain i').style.width=Math.min(100,left*100/PICK_TIME)+'%'}

// ---------- Input, HUD, loop ----------
const keys={},input={x:0,z:0,a:0,q:[]};let joy=null,atk=false;
onkeydown=e=>{const k=e.key.toLowerCase();keys[k]=1;if(k=='escape'){shutBook?shutBook():invOpen?closeInv():charOpen&&closeChar()}if(k=='e'&&!e.repeat&&e.target.tagName!='INPUT')use();if(k=='i'&&!e.repeat&&V&&!G?.cine&&e.target.tagName!='INPUT')invOpen?closeInv():openInv();if('123q4'.includes(k)&&!e.repeat)input.q.push('123q4'.indexOf(k));if(k=='r'&&!e.repeat&&e.target.tagName!='INPUT'){const p=V?.p.find(p=>p.id==myId);if(p?.ms)shiftTo((ROLES.indexOf(p.c)+1)%ROLES.length)}};onkeyup=e=>keys[e.key.toLowerCase()]=0;
const stick=$('#stick'),knob=stick.firstChild;
$('#c').onpointerdown=e=>{if(fuss(e.clientX,e.clientY))return;if(e.clientX<innerWidth/2){joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};stick.style.left=e.clientX-55+'px';stick.style.bottom=innerHeight-e.clientY-55+'px'}};
onpointermove=e=>{if(joy?.id!=e.pointerId)return;let x=(e.clientX-joy.x)/45,y=(e.clientY-joy.y)/45,m=Math.max(1,Math.hypot(x,y));joy.dx=x/m;joy.dy=y/m;knob.style.transform=`translate(${joy.dx*35}px,${joy.dy*35}px)`};
const release=e=>{if(joy?.id==e.pointerId){joy=null;knob.style.transform=''}};addEventListener('pointerup',release);addEventListener('pointercancel',release);
$('#atk').onpointerdown=e=>{atk=true;e.currentTarget.setPointerCapture(e.pointerId)};$('#atk').onpointerup=$('#atk').onpointercancel=()=>atk=false;
document.querySelectorAll('[data-s]').forEach(b=>b.onpointerdown=()=>input.q.push(+b.dataset.s));$('#potB').onpointerdown=()=>input.q.push(3);
$('#bagB').innerHTML=icon('hero');$('#leave').innerHTML=icon('leave');
$('#use').onclick=use;
$('#forms').innerHTML=ROLES.map((k,i)=>`<button data-f="${i}" aria-label="Become ${CL[k].n}">${emblem(k)}<small>${CL[k].n}</small></button>`).join('');
const shiftTo=i=>{input.q.push(40+i);$('#forms').classList.add('hide')};
$('#shiftB').onpointerdown=()=>$('#forms').classList.toggle('hide');
$('#forms').querySelectorAll('[data-f]').forEach(b=>b.onpointerdown=()=>shiftTo(+b.dataset.f));
on('#talk',()=>{const p=V?.p.find(p=>p.id==myId),s=p&&nearShop(p);s?(act(['vendor']),openShop(s)):talk()});
// The phone's Back button closes what is open, and asks before leaving anything
const ask=(title,text,yes,go)=>{dialog(title,text,[['Stay'],[yes,go]]);$('#dlg').dataset.ask='1'};
const askLeave=()=>ask('Leave the game?',role=='host'?'You are the host, so this ends the game for everyone.':V?.mode=='story'?'Story progress is saved at your last campfire or objective.':V?.mode=='end'?'Your hero keeps everything found so far.':'Your wave run ends.','Leave',()=>menu());
on('#leave',askLeave);
let leaving=false;
const guard=()=>{if(!leaving&&!history.state?.guard)history.pushState({guard:1},'')};
addEventListener('click',guard);addEventListener('keydown',guard);
addEventListener('popstate',()=>{
 if(leaving||history.state?.guard)return;
 guard();
 const shown=s=>!$(s).classList.contains('hide'),d=$('#dlg');
 if(shutBook)shutBook();
 else if(G?.cine)skipCutscene();
 else if(shown('#inv'))closeInv();
 else if(shown('#char'))closeChar();
 else if(shown('#set'))$('#sb').click();
 else if(shopOpen)closeShop();
 else if(qOpen)toggleQuest(false);
 else if(shown('#dlg')){if(d.dataset.ask){d.classList.add('hide');paused=false}} // story choices wait for an answer
 else if(G||V)askLeave();
 else if(inLobby&&sheet){sheet=null;lobbyScreen()}else if(inLobby)ask('Leave the lobby?',role=='host'?'This closes the lobby for everyone.':'You can join again with the same code.','Leave',()=>menu());
 else if($('#back'))$('#back').click();
 else ask('Close The Fifth Shard?','Are you sure you want to exit?','Exit',exitApp);
});
// A web page may not close itself (only the phone can), so Exit shuts the game down and says how to finish
function exitApp(){
 leaving=true;hush(true);
 // step off our extra history entry, so one Back press now leaves. Where there is an earlier page, this goes to it
 if(history.state?.guard)history.back();
 setTimeout(()=>{history.back();window.close?.()},120);
 setTimeout(goodbye,450);
}
function goodbye(){
 if(document.fullscreenElement)document.exitFullscreen?.()?.catch?.(()=>{});
 const installed=navigator.standalone||window.matchMedia?.('(display-mode: standalone), (display-mode: fullscreen)').matches,touch=window.matchMedia?.('(pointer: coarse)').matches;
 const how=!installed?'Close this tab to finish.':/iP(hone|ad|od)/.test(navigator.userAgent)?'Swipe up from the bottom edge to close the game.':touch?'Press Back once more, or swipe the app away.':'Close this window to finish.';
 let e=$('#bye');if(!e){e=document.createElement('div');e.id='bye';e.className='screen';document.body.append(e)}
 e.innerHTML=`<h2>Thanks for playing</h2><p>Your progress is saved.</p><p class="how">${how}</p><button id="byeBack" class="primary">Back to the game</button>`;
 $('#byeBack').onclick=()=>{e.remove();leaving=false;hush(false)};
}
// desktop: warn before a tab with a run in progress is closed
addEventListener('beforeunload',e=>{if((G&&!G.over)||(!G&&V)){e.preventDefault();e.returnValue=''}});
applyGfx();$('#setB').innerHTML=icon('gear');on('#setB',()=>{closeShop();paused=role=='solo';openSettings(()=>paused=false,{inGame:true,tutorial:playTutorial})});$('#qbtn').innerHTML=icon('quest');on('#qbtn',()=>toggleQuest(!qOpen));on('#bagB',openChar);$('#invB').innerHTML=icon('bag');on('#invB',()=>openInv());$('#cx').innerHTML=icon('close');on('#cx',closeChar);
let qOpen=false,qKey='';
function drawQuest(){const p=G?.p.me;if(!p||G.mode!='story')return;const n=have(),key=[G.stage,G.phase,G.step,n,G.flags.chest,G.flags.lore,G.lv?.id].join();if(key==qKey)return;qKey=key;$('#quest').innerHTML=questHtml({stage:G.stage,phase:G.phase,step:G.step,have:n,cls:p.c,flags:G.flags,hard:G.hard});$('#qx').onclick=()=>toggleQuest(false)}
function toggleQuest(open){qOpen=open;$('#quest').classList.toggle('open',open);paused=open;if(open){qKey='';closeShop();drawQuest()}}
import {meHtml,cooldown} from '../ui/hud.js';
function hud(){const p=V?.p.find(p=>p.id==myId);if(!p)return;
 keepPet(p);
 const mine=meHtml(p,V.p.filter(q=>q!=p),V.mode=='story'&&G?.hard);if($('#me')._h!==mine||!$('#me').firstChild){$('#me')._h=mine;$('#me').innerHTML=mine}
 const bar=(v,c)=>`<div class="bar"><i style="width:${v*100}%;background:${c}"></i></div>`;
 const b=V.en.find(e=>e.boss);
 $('#obj').innerHTML=(V.mode=='end'?'':V.mode=='wave'?(V.shop>0?`<h2>Vendor round</h2>${Math.floor(V.shop/60)}:${String(Math.floor(V.shop%60)).padStart(2,'0')} to shop`:`<h2>Wave ${V.wave}${V.diff!='normal'?' <small style="color:'+DIFF[V.diff].col+'">'+DIFF[V.diff].n+'</small>':''}</h2>${V.wave&&V.wave%10==0?'Clear it to open the vendors':V.wave&&V.timer<=10&&V.left?'<b class="overrun">Next wave in '+Math.ceil(V.timer)+'s</b>':'Next in '+Math.ceil(V.timer)+'s'}, ${V.left} foes${V.special?'<br><b style="color:#ffd040">'+V.special+'</b>':''}${V.daily?'<br><small>Daily: '+TWISTS[V.daily.twist][0]+'</small>':''}`):'')+(b?`<br><b>${b.name}</b> <small>${b.kit.map(k=>CL[k].n).join(' + ')}</small>${bar(b.hp/b.mhp,'#b06cff')}`:'')+(V.mode=='story'&&G&&G.tut==null?`<div class="modetag${G.hard?' heroic':''}">${G.hard?'Heroic':'Normal'}</div>`:'');
 const face=(e,ic,text,key=ic+text)=>{if(e.dataset.k!=key){e.dataset.k=key;e.innerHTML=icon(ic)+`<small>${text}</small>`}};
 $('#pad').classList.toggle('four',unlocked(p,3));
 [...CL[p.bh||p.c].sk,EXTRA[p.c]].forEach((s,i)=>{const e=$(`[data-s="${i==3?4:i}"]`),w=Math.ceil(p.cd[i]);e.style.display=unlocked(p,i)?'':'none';face(e,s[1],w>0?w+'s':s[0]);cooldown(e,p.cd[i])});face($('#potB'),'potion','Potion '+p.pot);face($('#atk'),WIC[p.c],'Attack');
 const sw=$('#shiftB');sw.classList.toggle('hide',!p.ms);if(!p.ms)$('#forms').classList.add('hide');
 else{const w=Math.ceil(p.sw);if(sw.dataset.k!=p.c+w){sw.dataset.k=p.c+w;sw.innerHTML=emblem(p.c)+`<small>${w>0?w+'s':'Shift'}</small>`;$('#forms').querySelectorAll('[data-f]').forEach(b=>b.classList.toggle('on',ROLES[b.dataset.f]==p.c))}}
 if(!V.daily)track(V,myId);
 drawPerks(p);
 $('#qbtn').classList.toggle('hide',V.mode!='story'||G?.tut!=null);if(qOpen)drawQuest();
 if(charOpen)charInfo(p);
 drawInv();
 if(shopOpen){if(!nearShop(p))closeShop();else if(shopOpen.forge)drawForge();else{$('#gold').textContent=p.gold+' gold';document.querySelectorAll('[data-buy]').forEach(b=>{const c=price(p,+b.dataset.buy);b.lastChild.textContent=c+'g';b.style.opacity=p.gold<c?.45:1})}}}
// Everyone nearby who has something to say
// ---------- Pets: what they see, where they go and what they say ----------
let petWins=0,petFuss=0,myPet=null;
// the next thing worth walking to
function wayOn(things){
  const goal=things.find(o=>o.type=='beacon'&&!o.on||o.goal||['shrine','goal','escort'].includes(o.type))||V.dr.find(d=>d.slot=='q');
  if(goal||V.mode!='story'||!G)return goal||things.find(o=>o.type=='chest'&&!o.on)||null;
  return(G.phase=='quest'?null:G.giver&&G.phase!='boss'?G.giver:G.L.end)||things.find(o=>o.type=='fire'&&!o.on)||null;
}
function runPet(p,t,dt){
  const m=sync('pet'+p.id+'-'+p.pt+p.pn,()=>{const pet=makePet(p.pt);if(p.pn){label(pet,p.pn,1.45);pet.userData.tag=pet.children.at(-1)}pet.userData.mind=newMind(p.pt);return pet},heel(p));
  const u=m.userData,mine=p.id==myId;if(u.tag)u.tag.visible=cfg.petTag;
  const things=(V.mode=='wave'?V.th:G?.things)||[],boss=V.en.some(e=>e.boss);
  const bag=mine&&bagOwner(); // a new find is something to remark on
  if(bag?.inv&&u.ir!==bag.ir){u.ir=bag.ir;const now=bagCount(bag),found=newFind(u.bag,now);u.bag=now;if(found)u.loot={...found,n:(u.loot?.n|0)+1}}
  const mood=think(u.mind,{chatty:cfg.petTalk,x:p.x,z:p.z,hp:p.hp/p.mhp,down:!!p.down,pot:p.pot|0,lv:p.lv|0,gold:p.gold|0,kills:V.kills|0,boss,danger:V.en.some(e=>dist(e,p)<11),shop:!!shopOpen&&mine,
    chests:things.filter(o=>o.type=='chest'&&o.on).length,wins:petWins,earned:mine?P.earnedCount():0,pets:mine?petFuss:0,loot:u.loot,
    chest:things.find(o=>o.type=='chest'&&!o.on),page:things.find(o=>o.type=='lore'&&!o.on),next:wayOn(things),puzzle:V.mode=='story'&&G?.tut==null&&G?.pz&&!G.pz.solved?G.pzAt:null},t,dt);
  const at=mood.guide?lead(p,mood.guide):heel(p),far=movePet(m,at,t,String(p.id).length,mood);
  // a trail in its own colour while it is on the move, and sparkles towards what it has found
  if((u.spark=(u.spark||0)-dt)<0&&(far>.4||mood.guide||mood.cheer)){u.spark=mood.guide?.12:.2;const c=PETS.find(q=>q[0]==p.pt)?.[6]??0xff8a3d;
    spark(m.position.x,u.body.position.y,m.position.z,c,.42,0,.25,0,.55);
    if(mood.guide){const k=.35+Math.random()*.65;spark(at.x+(mood.guide.x-at.x)*k,.3,at.z+(mood.guide.z-at.z)*k,c,.34,0,.5,0,.7)}}
  if(mine){myPet=m;if(mood.line)speak('mypet',mood.line,mood.asleep?3:3.6)}
}
// a tap on your own pet is a fuss, not the start of a walk
function fuss(x,y){
  if(!myPet?.parent||!V?.p.some(p=>p.id==myId&&p.pt))return false;
  const v=new THREE.Vector3().copy(myPet.position);v.y+=.5;v.project(cam);
  if(!(Math.hypot((v.x+1)/2*innerWidth-x,(1-v.y)/2*innerHeight-y)<46))return false;
  petFuss++;burst(myPet.position.x,myPet.position.z,0xff5a9a,10,1.2,3,4,.9,.45);sfx('coin');return true;
}
function talk3d(me){
 const who=[];
 if(V&&myPet?.parent)who.push({id:'mypet',quiet:true,x:myPet.position.x,z:myPet.position.z,y:1.9});
 if(inLobby){Object.entries(lobby).forEach(([id,p],i)=>p.c&&who.push({id:'lb'+id,x:slotX(i,cam.aspect),z:0,y:3.4}));updateBubbles(who,{x:999,z:999},cam,false);return}
 if(V){if(V.mode=='story'&&G){
   if(npc)who.push({id:'guide',who:G.lv.guide.name,x:G.giver.x,z:G.giver.z,y:4.3,phase:G.tut!=null?'tut':G.phase});
   for(const o of G.things)if(o.type=='escort'||o.type=='villager')who.push({id:'t'+o.id,who:o.type=='escort'?'escort':'saved',x:o.x,z:o.z,y:3.2})}
  if(V.mode!='wave'||V.shop>0)for(const s of SHOPS)if(s.x<FAR)who.push({id:s.n,who:s.n,x:s.x,z:s.z,y:4.2})}
 updateBubbles(who,me,cam,!V||!!G?.cine||paused||shopOpen||charOpen)}
let slow=0,last=performance.now(),netT=0,hudT=0,evBuf=[],blend=null; // blend glides the camera back after a boss scene
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;nextFrame();
 const t=now/1000;flames.forEach((f,i)=>{f.scale.y=1.2+Math.sin(t*9+i)*.3;f.rotation.y=t});
 let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+(joy?.dx||0),iz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+(joy?.dy||0);
 Object.assign(input,{x:ix,z:iz,a:atk||keys.j||keys[' ']?1:0});
 if(G){const mine=G.p[myId];if(mine){mine.in.x=input.x;mine.in.z=input.z;mine.in.a=input.a;mine.in.q.push(...input.q.splice(0))}
  if(!G.over&&!G.cine){const me=G.p.me;
   if(role=='host'||!paused&&!(role=='solo'&&(me?.offer||me?.rw)))update(dt);
   else if(role=='solo'&&!paused&&me?.offer)offerTick(me,dt)} // solo is stopped for the cards, but their clock runs
  V=snapshot();const out=G.ev.splice(0);evBuf.push(...out);
  if(role=='host')for(const id in conns){const q=G.p[id];if(q&&bagSent[id]!==q.ir){bagSent[id]=q.ir;send(conns[id],{t:'inv',bag:{inv:q.inv,eq:q.eq,opt:q.opt,ir:q.ir}})}}
  if(role=='host'&&(netT+=dt)>.08){netT=0;cast({t:'s',s:{...V,ev:evBuf}});evBuf=[]}else if(role=='solo')evBuf=[];
  if(out.length)events(out)}
 else if(hostConn&&V&&(netT+=dt)>.06){netT=0;send(hostConn,{t:'in',...input});input.q=[]}
 let focus=null;
 const pose=(m,swing)=>{const u=m.userData,moving=Math.hypot(m.position.x-u.px,m.position.z-u.pz)>.01,w=moving?Math.sin(t*11+m.id)*.7:0;u.px=m.position.x;u.pz=m.position.z;if(u.l){u.l.rotation.x=w;u.r.rotation.x=-w}u.arm.rotation.x=swing>0?-2.2*swing:-w*.6;u.off.rotation.x=w*.6};
 if(V){for(const p of V.p){const m=sync('p'+p.id,()=>{const h=hero(roleOf(p),p.fc);if(V.p.length>1){label(h,p.name,2.6,titleName(p.tt,p.f),TITLES[p.tt]?.color,p.bh||p.c);const ring=part(h,RING,CL[p.bh||p.c].col,0,.05,0,1.05,1.05,1,1);ring.rotation.x=-Math.PI/2}return h},p);capeOn(m,p.cp);const tw=gearTiers(p).w,key=p.c+','+(p.wv|0)+','+tw+','+setW(p);m.userData.setForm?.(p.c);if(m.userData.key!=key){m.userData.key=key;arm(m,[p.c,p.wv|0,tw,setW(p)])}dress(m,p);m.rotation.y=p.r;if(m.userData.hero)m.userData.hero(m,p);else{m.rotation.z=p.down?1.5:0;pose(m,0);attackPose(m,p)}mobStatus(m,{x:p.x,z:p.z,fz:p.slow>0,bn:p.burn>0});if(p.fr>0&&Math.random()<.2)spark(p.x,.3,p.z,0xff2a4a,.5,0,2.5,0,.5);if(p.id==myId)focus=m}
  for(const p of V.p)if(p.pt)runPet(p,t,dt);
  for(const e of V.en){const m=sync('e'+e.id,()=>(cfg.q!='low'&&skeletonMesh(e,BK))||mobMesh(e),e,e.k==3&&!e.boss?.25+Math.sin(t*3+e.id)*.15:0);m.rotation.y=e.r||0;if(e.boss==KING)dressKing(m,e,t);if(e.tr&&!m.userData.trait){const c=m.userData.trait=part(m,RING,TRAITS[e.tr].col,0,.12,0,1.3,1.3,1,1);c.rotation.x=-Math.PI/2}m.userData.bar.scale.x=Math.max(.01,e.hp/e.mhp);m.userData.bar.visible=!G?.cine;mobStatus(m,e);if(e.sd&&Math.random()<.3)spark(e.x+rnd(3)-1.5,rnd(3),e.z+rnd(3)-1.5,0x4aa3ff,.7,0,1,0,.4);if(m.userData.skel){m.userData.update(m,e,dt,focus);continue}pose(m,Math.hypot(e.x-(focus?.position.x??99),e.z-(focus?.position.z??99))<2.5?Math.max(0,Math.sin(t*5+e.id)):0)}
  const c=G?.cine;if(c?.king){const k=c.king,m=sync('e'+k.id,()=>(cfg.q!='low'&&skeletonMesh(k,BK))||mobMesh(k),k);m.rotation.y=k.r;
   if(!m.userData.shards)dressKing(m,k,t);if(m.userData.bar)m.userData.bar.visible=false;if(m.userData.skel)m.userData.update(m,k,dt,focus);
   kingEnd(m,c.stage,(performance.now()-c.stageAt)/1000,t);
   if(c.walk){const u=Math.min(1,(performance.now()-c.walk)/2200),from={x:c.to.x+c.cast.f.x*5,z:c.to.z+c.cast.f.z*5};npc.position.set(from.x+(c.to.x-from.x)*u,0,from.z+(c.to.z-from.z)*u)}}
  for(const q of V.sh){const c=q.foe?0xff3b6b:q.k=='mage'?0xb06cff:0xffe08a,arrow=q.k=='ranger',o=sync('s'+q.id,()=>{const g=new THREE.Group();if(arrow)g.add(bake('arrow',()=>[[CYL,0xc9a14a,0,0,0,.08,1.1,.08,1.57],[CONE,0xffffff,0,0,.65,.22,.3,.22,1.57],[FLAT,0x55d66b,0,0,-.5,.3,.3,.04,1.57]],LIT));else{part(g,SPH,0xffffff,0,0,0,.3,.3,.3,1);glow(g,c,0,0,0,1.6)}return g},q,1);o.rotation.y=q.a;if(Math.random()<(arrow?.2:.5))spark(o.position.x,1,o.position.z,c,arrow?.25:.45,0,0,0,.3)}
  for(const o of (V.mode=='wave'?V.th:G?.things)||[])if(o.type!='trap'&&o.type!='ambush'){const m=sync('t'+o.id+(o.on?'on':'')+(o.fl?'fl':'')+[o.v,o.aim].join(),()=>thingMesh(o),o,o.y||0);
   if(o.type=='lava')m.scale.set(o.r,1,o.r);if(o.type=='escort')m.rotation.y=o.r||0;if(o.type=='grave')m.rotation.z=o.shake>0?Math.sin(t*45)*.2:0;
   if(o.type=='chest'&&!o.on){const close=focus&&Math.hypot(o.x-focus.position.x,o.z-focus.position.z)<4.5;m.rotation.z=o.shake>0?Math.sin(t*45)*.2:close&&Math.sin(t*3)>0?Math.sin(t*22)*.06:0;m.scale.setScalar(o.shake>0?1.12:1);if(m.userData.hint)m.userData.hint.visible=!!close;if(o.type=='crate'){if(G?.carry===o.id){m.position.x=o.x;m.position.z=o.z;m.rotation.y=o.r}else m.rotation.y=0}if(m.userData.sel)m.userData.sel.visible=G?.useId===o.id&&G.carry!==o.id}}
  for(const d of V.dr){if(d.had?.includes(myId))continue; // already taken: gone from this screen
   const u=sync('d'+d.id,()=>dropMesh(d),d).userData.s;u.rotation.y=t*2;u.position.y=.75+Math.sin(t*3+d.id)*.12}}
 else if(inLobby){Object.entries(lobby).forEach(([id,p],i)=>{if(!p.c)return;const m=sync('l'+id+p.c+p.name+p.fc,()=>hero(p.c,p.fc),{x:slotX(i,cam.aspect),z:0});capeOn(m,p.cp);const a=emotes[id],k=a?(performance.now()-a.at)/1000:9;m.rotation.y=Math.sin(t+i)*.25;m.rotation.z=0;
  if(a?.fresh){a.fresh=false;m.userData.emote?.(a.e,EMOTE_TIME);if(a.e=='fight')burst(m.position.x,0,CL[p.c].col,18,3,3,7,1)}
  const u=m.userData;if(u.arm){u.arm.rotation.z=0;u.arm.rotation.x=0}
  if(k<EMOTE_TIME){emotePose(m,a.e,k);if(u.arm&&!u.emote){if(a.e=='wave'||a.e=='hi')u.arm.rotation.z=2.4+Math.sin(k*12)*.4;if(a.e=='fight')u.arm.rotation.x=-2.2*Math.abs(Math.sin(k*8))}}})}
 if(picking?.c){drawLook(t);if(picking.pt){const m=sync('pet-look'+picking.pt,()=>makePet(picking.pt),{x:1.05,z:.3});movePet(m,{x:1.05,z:.3},t,1);m.rotation.y=-.5}}
 else if(picking){const m=sync('pick'+picking,()=>hero(picking),{x:0,z:0});capeOn(m,P.worn().cp);m.rotation.y=Math.sin(t*.9)*.5}
 if(V||inLobby||picking){views.forEach((m,k)=>{if(m.seen!=frame){if(!(k[0]=='e'&&m.userData.die?.(m)))S.remove(m);views.delete(k)}})}
 if(V&&(hudT+=dt)>.12){hudT=0;hud()}
 if(G||V){slow=dt>.034?slow+1:Math.max(0,slow-1);if(slow>90){slow=0;lowerRes()}}
 for(let i=AN.length;i--;){const f=AN[i];f.t+=dt;const q=Math.min(1,f.t/f.life);f.up(f.o,q,dt);if(q>=1){S.remove(f.o);AN.splice(i,1)}}
 const fogged=V?.twist=='vines';S.fog.near+=((V?.end?36:fogged?17:24)-S.fog.near)*.05;S.fog.far+=((V?.end?84:fogged?31:55)-S.fog.far)*.05;
 stepFx(dt);showWilds(V?.end?V.p.find(p=>p.id==myId):null,G?.w,G?.open,G?.nx);drawCorner(now);showArena(V&&V.mode=='wave'?V.map||'crypt':preview?previewMap:inLobby?(role=='client'?lobbyMap:mapId):null);music(V?(V.en.some(e=>e.boss)?'boss':'battle'):'menu');
 const me2=V?.p.find(p=>p.id==myId),shops=!!V&&(V.mode!='wave'||V.shop>0),sh=me2&&nearShop(me2),quest=!!me2&&V.mode=='story'&&dist(me2,G.giver)<3.5;
 if(npc&&G){marker(npc,G.tut!=null?'talk':G.phase);npc.userData.mark.visible=!G.cine}
 drawTut();
 SHOPS.forEach(s=>s.g.visible=shops&&s.x<FAR);drawPuzzle();$('#talk').textContent=sh?'Shop':'Talk';$('#talk').classList.toggle('hide',!(sh||quest)||!!shopOpen);
 const side=4.6*Math.tan(24*Math.PI/180)*cam.aspect*.66;
 if(G?.cine){const c=G.cine,{pos,look}=frameAt(c.shot,(performance.now()-c.at)/1000,c.cast);cam.position.set(...pos);cam.lookAt(...look)}
 else if(picking?.c&&$('#ui [data-stage]'))frameStage($('#ui [data-stage]'));
 else if(picking&&$('#ui').classList.contains('pick')){cam.position.set(0,1.9,5.4);cam.lookAt(0,.55,0)}
 else if(picking){cam.position.set(side,1.9,4.6);cam.lookAt(side,.95,0)}
 else if(preview){cam.position.set(Math.sin(t*.12)*15,11,Math.cos(t*.12)*15);cam.lookAt(0,0,0)}
 else if(inLobby){cam.position.set(0,3.6,9.5);cam.lookAt(0,1.6,0)}else if(focus&&V?.end){cam.position.set(focus.position.x,16.5,focus.position.z+14);cam.lookAt(focus.position.x,0,focus.position.z-4)}
 else if(focus){cam.position.set(focus.position.x,13,focus.position.z+11);cam.lookAt(focus.position.x,0,focus.position.z)}else{cam.position.set(Math.sin(t*.2)*9,4.5,Math.cos(t*.2)*9);cam.lookAt(0,1,0)}
 // glide back from the film camera to the playing one
 if(blend){const k=(performance.now()-blend.at)/1000;if(k>=1||!G||G.cine)blend=null;else{const u=k*k*(3-2*k),to=cam.quaternion.clone();cam.position.lerpVectors(blend.pos,cam.position.clone(),u);cam.quaternion.copy(blend.turn).slerp(to,u)}}
 if(!invOpen&&!$('#ui>.ach'))R.render(S,cam); // full screens hide the world, so it is not drawn behind them
 talk3d(me2);if(charOpen&&prev.h){const pet=charTab=='pet';prev.h.visible=!pet;prev.h.rotation.y=Math.sin(t*.8)*.7;
  if(prev.pet){prev.pet.visible=pet;movePet(prev.pet,{x:0,z:0},t,1);prev.pet.rotation.y=Math.sin(t*.8)*.7}
  prev.c.position.set(0,pet?1:1.7,pet?2.6:4.3);prev.c.lookAt(0,pet?.55:1.1,0);prev.r.render(prev.sc,prev.c)}}
bubbleHooks.snap=()=>P.flag('snap');
T.setup(()=>RS.anyDone());menu();requestAnimationFrame(loop);
// Count what has happened, and announce it when nothing more important is on screen
setInterval(()=>{if(V&&G?.tut==null){const me=bagOwner()||V.p.find(p=>p.id==myId);if(me)countSet(me);P.observe(V,me);tally(V)}
  pumpBanner(!!G?.cine||clearing||!$('#dlg').classList.contains('hide')||!!$('#load'),sfx)},250);
const shared=new URLSearchParams(location.search).get('card');
if(shared){history.replaceState(0,'',location.pathname);const c=C.decode(shared);c?playerScreen(ui,backArrow(),go,c,()=>menu()):menu('That player card could not be read.')}
const code=new URLSearchParams(location.search).get('join');if(code)history.replaceState(0,'',location.pathname);
// A shared lobby link is followed at once, after a new player has given a name
if(code)ready(()=>join(code))
