import {skeletonMesh} from './models.js';
import {STEPS,enterStep,stepDone} from './tutorial.js';
import {CHAIN,CHOICE,LORE,TIP,ELITE,thingMesh} from './campaign.js';
import {blockArena,showArena} from './arena.js';
import {questHtml,questGold,QUEST_ITEM} from './quest.js';
import {layout,keepOnRoad,showStage,hideStage,marker,HINT} from './story.js';
import {stats as records,endRun,track,mapBest,recordsHtml,canInstall,install} from './records.js';
import {sfx,music} from './audio.js';
import {openSettings,closeSettings} from './settings.js';
import {cfg,applyGfx} from './render.js';
import * as THREE from 'three';
import Peer from 'peerjs';
import QRCode from 'qrcode';
import {VER,$,rnd,pick,clamp,dist,esc,load,save,CL,MOB,BOSSES,RAR,GEAR,ST,BK,MAPS,EXTRA,unlocked,reward,REWARD_TEXT} from './data.js';
import {IC,icon,WIC} from './icons.js';
import {R,S,cam,sun,maxPR,size,G3,BOX,SPH,CYL,CONE,FLAT,TOR,ARC,RING,OCT,DISC,BODY,ROBE,mats,mat,part,PH,LIT,cache,dummy,col,bake,repaint,tex,restore,dataTex,soft,glows,glow,label,shadowMat,shadow,floor,crypt,flames,WN,weapon,limb,leg,arm,hero,BC,eyes,mobMesh,dropMesh,views,sync,FX,ring,AN,amats,addm,ARCG,ORB,anim,spark,burst,decal,radial,ice,scorch,patch,flame,numText,slash,pillar,effect,dress,attackPose,mobStatus,frame,nextFrame,lowerRes,stepFx,stone,grass,scenery,build,setMap} from './render.js';
// ---------- Simulation (solo and host) ----------
let G=null,V=null,myId='me',role='solo',paused=false,npc=null;
const stats=p=>{const c=CL[p.c],l=1+.12*(p.lv-1);return{dmg:c.dmg*l*(1+p.g.w/100),mhp:Math.round(c.hp*l+p.g.a),crit:.08+p.g.t/200}};
function mkPlayer(id,name,c,i){const p={id,name,c,x:i*2-3,z:4,r:Math.PI,lv:1,xp:0,gold:0,pot:2,g:{w:0,a:0,t:0},b:{},gn:{w:'Starter weapon',a:'Plain clothes',t:'No charm'},cd:[0,0,0,0],acd:0,sh:0,fr:0,down:false,in:{x:0,z:0,a:0,q:[]}};p.hp=p.mhp=stats(p).mhp;return p}
const power=p=>{const s=stats(p);return Math.round(s.dmg*(1+s.crit)/CL[p.c].rate+s.mhp/5)},ev=e=>G.ev.push(e),say=(text,to,col)=>ev({t:'m',text,to,col});
function spawn(k,scale,boss,at,idle){const a=rnd(6.28),e={id:++G.nid,k,x:Math.cos(a)*19,z:Math.sin(a)*19,idle,boss,cd:2,slow:0,tele:0,n:0};
 const n=Object.keys(G.p).length,m=MOB[k];
 e.hp=e.mhp=boss?650*scale*(.6+.4*n):m.hp*scale;e.dmg=(boss?22:m.dmg)*(G.mode=='wave'?1+.04*G.wave+.001*G.wave*G.wave:.7+.3*scale);e.sp=boss?2.6:m.sp*(1+Math.min(.3,G.wave*.008));e.name=boss||'';const tough=G.mode=='story'&&G.hard;if(tough){e.hp=e.mhp*=1.6;e.dmg*=1.5}if(G.mode=='story'){if(boss){at=G.L.end;e.idle=true}const src=at||G.en.find(q=>q.boss)||G.p.me;e.x=src.x+(boss?0:rnd(5)-2.5);e.z=src.z+(boss?0:rnd(5)-2.5)}bound(e);if(boss)Object.assign(e,{ab:BK[boss].ab,kit:BK[boss].c,wait:0});G.en.push(e);if(boss){ev({t:'s',n:'boss'});say(boss+' has arrived',null,3)}return e}
function bound(o){if(G.mode=='story'){keepOnRoad(G.L,o);if(G.gateZ!=null&&o.z<G.gateZ+1)o.z=G.gateZ+1}else{o.x=clamp(o.x,-21,21);o.z=clamp(o.z,-21,21);blockArena(G.map,o,o.k===undefined?0:o.id%2?.07:-.07)}return o}
function drop(x,z,r,slot){G.drops.push({...bound({x,z}),id:++G.nid,r,slot,c:pick(Object.values(G.p)).c,v:rnd(3)|0,life:slot=='q'?1e9:40})}
function loot(e){if(e.boss){for(let i=0;i<3+Object.keys(G.p).length;i++)drop(e.x+rnd(4)-2,e.z+rnd(4)-2,Math.random()<.65?2:3,pick(['w','a','t']));for(let i=0;i<5;i++)drop(e.x+rnd(5)-2.5,e.z+rnd(5)-2.5,0,'c');return}
 if(Math.random()<.35)drop(e.x+rnd(2)-1,e.z+rnd(2)-1,0,'c');
 if(Math.random()>.2)return;const v=Math.random(),r=v<.03?3:v<.12?2:v<.38?1:0;drop(e.x,e.z,r,Math.random()<.3?'p':pick(['w','a','t']))}
function hurt(e,d,p){if(e.hp<=0)return;e.idle=false;if(e.shield>0)d*=.3;const crit=Math.random()<stats(p).crit;d*=crit?2:1;d=Math.round(d);e.hp-=d;if(p.u>=4)p.hp=Math.min(p.mhp,p.hp+d*.04);ev({t:'f',k:'num',x:e.x,z:e.z,v:d,cr:crit});
 if(e.hp>0)return;if(!e.boss&&MOB[e.k].boom)hazard(e.x,e.z,3,.8,e.dmg);loot(e);G.kills++;
 if(e.boss)G.bk=(G.bk|0)+1;const xp=e.boss?150:[12,10,25,16][e.k];ev({t:'f',k:'xp',x:e.x,z:e.z,v:xp});
 for(const q of Object.values(G.p)){q.xp+=xp;while(q.xp>=q.lv*60){q.xp-=q.lv*60;q.lv++;q.mhp=stats(q).mhp;q.hp=q.mhp;say('Level '+q.lv+'! Damage and health up',q.id,3);ev({t:'u',to:q.id,x:q.x,z:q.z,c:0xffd040})}}}
function damage(p,d){if(p.down)return;p.hp-=d*(p.sh>0?.25:1);if(G.tut!=null)p.hp=Math.max(p.hp,p.mhp*.15);if(p.hp<=0&&p.u>=8&&!p.sw){p.sw=true;p.hp=p.mhp*.4;say('Second Wind!',p.id,3)}if(p.hp<=0){p.hp=0;p.down=true;say(p.name+' is down',null,0)}}
const nearest=(p,r)=>G.en.reduce((b,e)=>{const d=dist(p,e);return e.hp>0&&d<r?(r=d,e):b},null);
function shoot(p,a,d,foe){if(!foe)ev({t:'s',n:p.c=='mage'?'bolt':'arrow'});G.shots.push({id:++G.nid,x:p.x,z:p.z,vx:Math.sin(a)*(foe?8:20),vz:Math.cos(a)*(foe?8:20),d,life:foe?3:.6,foe,own:p.id,k:p.c})}
const chestAt=(o,r)=>G.mode=='story'&&G.things.find(q=>q.type=='chest'&&!q.on&&dist(o,q)<r);
function strike(p,o){o.hits=(o.hits|0)+1;o.shake=.35;const broke=o.hits>=3;ev({t:'b',x:o.x,z:o.z,broke});if(!broke)return;
 o.on=true;G.flags.chest=1;p.gold+=60*(G.stage+1);say('The chest breaks open! +'+60*(G.stage+1)+' gold',p.id,3);take(p,{slot:pick(['w','a','t']),r:G.tut!=null?1:G.hard?3:2,v:rnd(3)|0});autosave()}
function skill(p,i){if(!unlocked(p,i)||p.cd[i]>0||p.down)return;let[nm,type,cd,v]=i==3?EXTRA[p.c]:CL[p.c].sk[i];if(i==0&&p.u>=7){v*=1.5;cd*=.75}if(p.u>=9)cd*=.8;p.cd[i]=cd;p.cast=.45;p.ck=type;const s=stats(p),fx=(k,r,o=p,c)=>ev({t:'f',k,x:o.x,z:o.z,r,c}),near=(o,r)=>G.en.filter(e=>dist(o,e)<r);
 const box=(type=='nova'||type=='dash')&&chestAt(p,5);if(box)strike(p,box);
 if(type=='nova'){fx('spin',5,p,CL[p.c].col);near(p,5).forEach(e=>hurt(e,s.dmg*v,p))}
 if(type=='frost'){fx('frost',8);near(p,8).forEach(e=>{e.slow=4;hurt(e,s.dmg*v,p)})}
 if(type=='bomb'){const t=nearest(p,13)||p,at={x:t.x,z:t.z};fx('meteor',5,at);G.zones.push({...at,t:3.5,w:.35,own:p.id,hit:s.dmg*v})}
 if(type=='fan')for(let k=-3;k<=3;k++)shoot(p,p.r+k*.18,s.dmg*v);
 if(type=='dash'){fx('dash',2);p.x+=Math.sin(p.r)*v;p.z+=Math.cos(p.r)*v;bound(p);p.sh=.6;fx('dash',2);near(p,3).forEach(e=>hurt(e,s.dmg*1.5,p))}
 if(type=='shield'){p.sh=v;fx('shield',2)}
 if(type=='fury'){p.fr=v;fx('fury',2)}
 if(type=='heal')for(const q of Object.values(G.p))if(!q.down&&dist(p,q)<10){q.hp=Math.min(q.mhp,q.hp+q.mhp*v);fx('heal',2,q)}}
function potion(p){if(p.pot&&!p.down&&p.hp<p.mhp){p.pot--;p.hp=Math.min(p.mhp,p.hp+p.mhp*.5);ev({t:'f',x:p.x,z:p.z,r:2,c:0x3ee6c4})}}
function take(p,d){if(d.slot=='q'){G.got++;say('Found '+G.got+' of '+quest()[1],null,1);return}
 if(d.slot=='c'){const n=4+(rnd(8)|0);p.gold+=n;ev({t:'s',n:'coin',to:p.id});say('+'+n+' gold',p.id,3);return}
 if(d.slot=='p'){p.pot++;say('Potion +1',p.id,1);return}
 const val=Math.round((d.r+1)*(d.slot=='a'?20:9)+rnd(8)+Math.min(G.wave+G.stage*4,40));
 if(val>p.g[d.slot]){const was=power(p);p.g[d.slot]=val;if(d.slot=='a')p.ar=d.r;if(d.slot=='t')p.tr=d.r;if(d.slot=='w'){p.wv=d.v;p.wr=d.r}p.gn[d.slot]=RAR[d.r][0]+' '+(d.slot=='w'?WN[p.c][d.v]:pick(GEAR[d.slot]));p.mhp=stats(p).mhp;ev({t:'u',to:p.id,x:p.x,z:p.z,c:RAR[d.r][1],col:d.r,name:p.gn[d.slot],a:was,b:power(p)})}else{p.gold+=5*(d.r+1);say('Sold a weaker item for '+5*(d.r+1)+' gold',p.id,0)}}
function newWave(){G.wave++;G.timer=60;const w=G.wave,n=Math.round((5+w*1.5)*(.6+.4*Object.keys(G.p).length));
 for(let i=0;i<n;i++)G.pend.push(rnd(1)<.5?0:w>2&&rnd(1)<.4?1:w>4&&rnd(1)<.4?2:w>3?3:0);
 for(const p of Object.values(G.p)){p.slow=p.burn=0;if(p.down){p.down=false;p.hp=p.mhp/2}else p.hp=Math.min(p.mhp,p.hp+p.mhp*.2)}
 if(w%10==0)spawn(2,1+w*.07+w*w*.003,pick(BOSSES));ev({t:'s',n:'wave'});say('Wave '+w,null,1)}
function questReward(){const[slot,r]=QUEST_ITEM[G.stage];for(const p of Object.values(G.p)){p.gold+=questGold(G.stage);take(p,{slot,r,v:rnd(3)|0})}}
function unlock(n){for(const p of Object.values(G.p))if(p.u<n){p.u=n;ev({t:'a',n,c:p.c})}}
function update(dt){const P=Object.values(G.p),alive=P.filter(p=>!p.down),st=ST[G.stage];
 for(const p of P){p.cd=p.cd.map(c=>Math.max(0,c-dt));p.acd-=dt;p.sh-=dt;p.fr-=dt;p.cast-=dt;p.slow-=dt;p.burn-=dt;if(p.burn>0&&!p.down)damage(p,p.mhp*.025*dt);
  for(const q of p.in.q.splice(0))q==3?potion(p):q>=10?buy(p,q-10):skill(p,q==4?3:q);
  if(p.down)continue;const c=CL[p.c],m=Math.hypot(p.in.x,p.in.z);
  if(m>.15){const k=c.sp*(p.u>=6?1.15:1)*(p.slow>0?.55:1)*dt/Math.max(1,m);p.x+=p.in.x*k;p.z+=p.in.z*k;bound(p);p.r=Math.atan2(p.in.x,p.in.z)}
  if(p.in.a&&p.acd<=0){p.acd=c.rate*(p.fr>0?.5:1);p.n=(p.n|0)+1;const t=nearest(p,c.rng+1)||chestAt(p,c.rng+1);if(t)p.r=Math.atan2(t.x-p.x,t.z-p.z);
   if(c.rng>5)shoot(p,p.r,stats(p).dmg);else{ev({t:'f',k:'slash',x:p.x,z:p.z,a:p.r,r:p.c=='knight'?c.rng:2,c:p.fr>0?0xff3a5a:p.c=='knight'?0x9fd0ff:0xff5d8f,d:p.n%2?1:-1,cr:p.wr>1});G.en.filter(e=>dist(p,e)<c.rng+(e.boss?1:0)).forEach(e=>hurt(e,stats(p).dmg,p));const box=chestAt(p,c.rng+.6);if(box)strike(p,box)}}
  G.drops=G.drops.filter(d=>dist(p,d)>1.3||(take(p,d),false))}
 hazards(dt,alive);
 for(const f of G.zones){f.t-=dt;if((f.w-=dt)>0)continue;f.w=.5;ev({t:'f',k:'burning',x:f.x,z:f.z});const o=G.p[f.own];if(!o)continue;if(f.hit){G.en.filter(e=>dist(f,e)<5).forEach(e=>hurt(e,f.hit,o));f.hit=0}G.en.filter(e=>dist(f,e)<4).forEach(e=>{e.burn=2.5;e.by=f.own})}
 G.zones=G.zones.filter(f=>f.t>0);
 for(const e of G.en){if(e.burn>0){e.burn-=dt;if((e.bt=(e.bt||0)-dt)<=0&&G.p[e.by]){e.bt=.6;hurt(e,stats(G.p[e.by]).dmg*.3,G.p[e.by])}}if(e.hp<=0||!alive.length)continue;if(e.idle){if(alive.some(p=>dist(p,e)<(e.boss?14:11)))e.idle=false;else continue}bound(e);const t=alive.reduce((a,b)=>dist(e,a)<dist(e,b)?a:b),d=dist(e,t),a=Math.atan2(t.x-e.x,t.z-e.z);
  e.slow-=dt;e.cd-=dt;e.atk-=dt;e.r=a;const sp=e.sp*(e.slow>0?.4:1),sh=!e.boss&&MOB[e.k].shoot;
  if(e.boss){e.shield-=dt;e.fury-=dt;if(e.go&&e.wait<=dt){e.x=e.go.x;e.z=e.go.z;e.go=null}if(e.wait>0){e.wait-=dt;continue}}
  if(d>(sh?8:e.boss?(e.kit[0]=='ranger'||e.kit[0]=='mage'?8:2.8):1.2)){e.x+=Math.sin(a)*sp*dt;e.z+=Math.cos(a)*sp*dt}
  if(e.cd<=0){
   if(e.boss){e.cd=(e.hp<e.mhp*.4?1.9:2.8)*(e.fury>0?.6:1);if(d<3)damage(t,e.dmg*.6);bossMove(e,t,alive);e.atk=.6}
   else if(sh){e.cd=2.5;e.atk=.5;shoot(e,a,e.dmg,1)}else if(d<1.6){e.cd=1.2;e.atk=.5;damage(t,e.dmg);const fx=MOB[e.k].fx;if(fx)t[fx]=2}}}
 for(const s of G.shots){s.x+=s.vx*dt;s.z+=s.vz*dt;s.life-=dt;
  if(s.foe){const p=alive.find(p=>dist(p,s)<.8);if(p){damage(p,s.d);s.life=0}}else{const e=G.en.find(e=>e.hp>0&&dist(e,s)<(e.boss?1.8:.8));if(e&&G.p[s.own]){hurt(e,s.d,G.p[s.own]);s.life=0}const box=s.life>0&&G.p[s.own]&&chestAt(s,1.1);if(box){strike(G.p[s.own],box);s.life=0}}}
 G.shots=G.shots.filter(s=>s.life>0);G.en=G.en.filter(e=>e.hp>0);G.drops=G.drops.filter(d=>(d.life-=dt)>0).filter((d,i,a)=>d.slot=='q'||i>a.length-30);
 while(G.pend.length&&G.en.length<32)spawn(G.pend.pop(),1+(G.mode=='story'?G.stage*.35:G.wave*.07+G.wave*G.wave*.004));
 if(G.over)return;
 if(G.mode=='wave'){if(G.shopT>0){if((G.shopT-=dt)<=0){G.shopT=0;newWave()}}else{G.timer-=dt;const clear=!G.en.length&&!G.pend.length;
  if(G.wave&&G.wave%20==0){if(clear){G.shopT=45;for(const p of P)if(p.down){p.down=false;p.hp=p.mhp/2}say('The vendors have arrived',null,3)}}else{if(clear&&G.timer>3)G.timer=3;if(G.timer<=0)newWave()}}}
 else{storyTick(dt,alive);if(G.tut!=null)tutorialTick(dt,alive[0])}
 if(!alive.length){G.over=true;ev({t:'over'})}}
function snapshot(){const o={p:Object.values(G.p).map(({in:_,...p})=>({...p,pw:power(p)})),en:G.en.map(({id,k,x,z,r,hp,mhp,boss,name,slow,burn,shield,kit,elite,atk})=>({atk:atk>0,id,k,x,z,r,hp,mhp,boss,name,elite,kit,sd:shield>0,fz:slow>0,bn:burn>0})),sh:G.shots.map(({id,x,z,foe,k,vx,vz})=>({id,x,z,foe,k,a:Math.atan2(vx,vz)})),dr:G.drops,wave:G.wave,timer:G.timer,map:G.map,kills:G.kills,bk:G.bk|0,shop:G.shopT,ev:G.ev,mode:G.mode,obj:''};
 if(G.mode=='story'){const s=ST[G.stage];const pl=Object.values(G.p)[0],next=G.phase=='quest'?G.stage*2+1:G.phase=='boss'&&G.stage<4?G.stage*2+2:0;o.obj='Stage '+(G.stage+1)+': '+s.n+'<br>'+(G.phase=='talk'?'Speak to '+s.g:G.phase=='quest'?quest()[2]:G.phase=='boss'?'Defeat '+s.boss:'Return to '+s.g)+(next?'<br><small>Reward: '+reward(pl.c,next)+'</small>':'')}return o}

// ---------- Icons and shops ----------
const SHOPS=[{n:'Apothecary',x:7,z:3,c:0x3ee6c4,items:[0,4]},{n:'Smithy',x:-8,z:3,c:0xff8a3d,items:[1,2,3]}],ITEMS=[['Potion','potion',25],['Weapon +10% damage','atk',60],['Armour +30 health','shield',50],['Charm +4% crit','fury',70],['Full heal','heal',20]];
const price=(p,i)=>Math.round(ITEMS[i][2]*(1+(i&&i<4?.4*((p.b||{})[i]|0):0)));
function buy(p,i){const s=SHOPS.find(s=>s.items.includes(i));if(!s||p.down||dist(p,s)>4||!(G.mode=='story'||G.shopT>0))return;const c=price(p,i);if(p.gold<c)return say('Not enough gold',p.id,0);if(i==4&&p.hp>=p.mhp)return;
 p.gold-=c;const was=power(p);if(i==0)p.pot++;if(i==1)p.g.w+=10;if(i==2)p.g.a+=30;if(i==3)p.g.t+=8;p.mhp=stats(p).mhp;if(i==2)p.hp=Math.min(p.mhp,p.hp+30);if(i==4)p.hp=p.mhp;
 if(i&&i<4){p.b=p.b||{};p.b[i]=(p.b[i]|0)+1;ev({t:'u',to:p.id,x:p.x,z:p.z,c:s.c,name:ITEMS[i][0],a:was,b:power(p)})}else say(ITEMS[i][0]+' bought',p.id,1)}
for(const s of SHOPS){const g=s.g=new THREE.Group();g.position.set(s.x,0,s.z);g.add(bake('stall'+s.n,()=>{const l=[[BOX,0x7a4a26,0,.5,.8,2.6,1,.6],[BOX,0xc9a14a,0,1.04,.8,2.8,.1,.75]];for(const x of[-1.3,1.3])l.push([CYL,0x5a3820,x,1.4,-.4,.14,2.8,.14]);for(let i=0;i<7;i++)l.push([BOX,i%2?0xf3eeff:s.c,-1.2+i*.4,2.8,0,.4,.14,1.6,.25]);for(let i=-2;i<3;i++)l.push([SPH,i%2?0xff3b6b:s.c,i*.45,1.25,.8,.3,.34,.3]);return l}));
 const v=hero(s.c==0x3ee6c4?'hooded':'barbarian');v.position.z=-.1;g.add(v);label(g,s.n,3.5);glow(g,s.c,1.3,2.2,.6,1.6);g.visible=false;S.add(g)}
let shopOpen=null;const nearShop=p=>V&&(V.mode=='story'||V.shop>0)&&SHOPS.find(s=>dist(p,s)<3.5);
function openShop(s){shopOpen=s;if(G?.tut!=null)G.t.shop=true;const e=$('#shop');e.classList.remove('hide');e.innerHTML=`<h2>${s.n}</h2><div id="gold"></div>${s.items.map(i=>`<button data-buy="${i}">${icon(ITEMS[i][1])}<span>${ITEMS[i][0]}</span><b></b></button>`).join('')}<button id="shut">Close</button>`;
 e.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>input.q.push(10+ +b.dataset.buy));$('#shut').onclick=closeShop;hud()}
function closeShop(){shopOpen=null;$('#shop').classList.add('hide')}

// ---------- Bosses: class kits plus signature moves ----------
function hazard(x,z,r,t,dmg,kind){G.haz.push({x,z,r,t,dmg,kind});ev({t:'w',x,z,r,d:t})}
function bossMove(e,t,alive){const m=e.ab[e.n++%e.ab.length],a=Math.atan2(t.x-e.x,t.z-e.z),D=e.dmg,fx=(k,r,o=e,c)=>ev({t:'f',k,x:o.x,z:o.z,r,c}),to=(x,z)=>{e.x=x;e.z=z;bound(e)};
 say(e.name+': '+m,null,2);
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
 for(const p of alive)if(dist(p,h)<h.r){damage(p,h.dmg);if(h.kind=='frost')p.slow=3;if(h.kind=='fire')p.burn=3}}
 G.haz=G.haz.filter(h=>h.t>0)}

// ---------- Character screen ----------
let prev=null,charOpen=false,charKey='';
function openChar(){const p=V?.p.find(p=>p.id==myId);if(!p)return;if(G?.tut!=null)G.t.char=true;closeShop();paused=role=='solo';charOpen=true;charKey='';$('#char').classList.remove('hide');
 if(!prev){const r=new THREE.WebGLRenderer({canvas:$('#pv'),alpha:true,antialias:true}),sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(40,160/190,.1,30),l=new THREE.DirectionalLight(0xffd2a8,.8);
  r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(160,190,false);c.position.set(0,1.7,4.3);c.lookAt(0,1.1,0);l.position.set(3,5,4);sc.add(l,new THREE.HemisphereLight(0xcfc4ff,0x302040,.9));prev={r,sc,c,h:null}}
 charInfo(p)}
function closeChar(){charOpen=false;paused=false;$('#char').classList.add('hide')}
const thumbs={};
function thumb(d){const k=[d.slot,d.c,d.v,d.r].join();if(!thumbs[k]){const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(34,1,.1,20),l=new THREE.DirectionalLight(0xffffff,.9);l.position.set(2,3,4);sc.add(l,new THREE.HemisphereLight(0xffffff,0x403060,.9));
  const m=dropMesh(d);m.userData.s.position.y=0;sc.add(m);c.position.set(0,.15,3.1);c.lookAt(0,.15,0);prev.r.setSize(128,128,false);prev.r.render(sc,c);thumbs[k]=prev.r.domElement.toDataURL();prev.r.setSize(160,190,false)}return thumbs[k]}
function charInfo(p){const key=[p.c,p.wv|0,p.wr|0,p.ar|0,p.tr|0,p.lv].join();
 if(key!=charKey){charKey=key;if(prev.h)prev.sc.remove(prev.h);const h=prev.h=hero(p.c);arm(h,[p.c,p.wv|0,p.wr|0]);dress(h,p);h.scale.setScalar(1);prev.sc.add(h)}
 const st=stats(p),slot=(id,d,type,name,bonus,r)=>{$(id).innerHTML=`<img src="${thumb(d)}" alt=""><div><small>${type}</small><b style="color:#${RAR[r|0][1].toString(16).padStart(6,'0')}">${name}</b>${bonus}</div>`;$(id).style.borderColor='#'+RAR[r|0][1].toString(16).padStart(6,'0')};
 slot('#sw',{slot:'w',c:p.c,v:p.wv|0,r:p.wr|0},'Weapon',p.gn.w,`+${p.g.w}% damage`,p.wr);slot('#sa',{slot:'a',r:p.ar|0},'Armour',p.gn.a,`+${p.g.a} health`,p.ar);slot('#st',{slot:'t',r:p.tr|0},'Charm',p.gn.t,`+${p.g.t/2}% crit`,p.tr);slot('#sp',{slot:'p',r:0},'Potions',p.pot+' carried','Heals 50%',0);
 $('#cname').textContent=`${p.name}, level ${p.lv} ${CL[p.c].n}`+(p.u==null?'':`, ${p.u}/9 unlocks`);
 const saved=V.mode=='story'&&load('story');$('#rec').innerHTML=saved?`<div class="rec">Auto-saved: stage ${saved.stage+1}, ${PHASE[saved.phase||'talk']}</div>`:recordsHtml();
 $('#stats').innerHTML=[['Power',p.pw],['Health',Math.ceil(p.hp)+'/'+p.mhp],['Damage',Math.round(st.dmg)],['Crit',Math.round(st.crit*100)+'%'],['Attacks/s',(1/CL[p.c].rate).toFixed(1)],['Move',CL[p.c].sp],['XP',p.xp+'/'+p.lv*60],['Gold',p.gold]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}

// ---------- Screens ----------
let inLobby=false;const ui=h=>{inLobby=false;$('#ui').innerHTML=h;$('#ui').classList.toggle('hide',!h)};
const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
function dialog(title,text,btns){paused=role=='solo';const d=$('#dlg');d.classList.remove('hide');d.innerHTML=`<div class="box"><h2>${esc(title)}</h2><div>${text}</div><div class="row">${btns.map((b,i)=>`<button data-i="${i}">${b[0]}</button>`).join('')}</div></div>`;
 d.querySelectorAll('button').forEach(b=>b.onclick=()=>{d.classList.add('hide');paused=false;btns[b.dataset.i][1]?.()})}
let peer=null,conns={},hostConn=null,lobby={},me={name:load('name',''),c:''},room='';
function reset(){G=V=null;paused=false;const old=peer;peer=null;hostConn=null;conns={};old?.destroy();lobby={};role='solo';myId='me';$('#game').classList.add('hide');$('#dlg').classList.add('hide');views.forEach(m=>S.remove(m));views.clear();if(npc)S.remove(npc);npc=null;seenMap='';toggleQuest(false);$('#qbtn').classList.add('hide');hideStage();SHOPS.forEach((q,i)=>{q.x=[7,-8][i];q.z=3;q.g.position.set(q.x,0,q.z)});endRun();closeSettings();closeShop();closeChar();$('#up').classList.add('hide')}
// The service worker is only ready once every game file has been saved
let offlineReady=false;const offlineText=()=>offlineReady?'✓ Ready to play offline':'';
navigator.serviceWorker?.ready.then(()=>{offlineReady=true;const e=$('#off');if(e)e.textContent=offlineText()});
function menu(msg){reset();setMap();
 ['knight','ranger','mage','rogue'].forEach((k,i)=>sync('menu'+k,()=>hero(k),{x:i*2.4-3.6,z:0}));
 ui(`<div class="menu screen"><div id="corner"><button id="get" class="${canInstall()?'':'hide'}" aria-label="Download the app" title="Download the app">${icon('download')}</button><button id="menuSet" aria-label="Settings" title="Settings">${icon('gear')}</button></div><img class="logo" src="./logo.svg" alt="The Fifth Shard"><div>${msg||'Reclaim the five shards, or outlast the waves.'}</div><button class="primary" id="story">${icon('quest')}<span>Story</span></button><button id="solo">${icon('hero')}<span>Survival, solo</span></button><button id="multi">${icon('friends')}<span>Survival with friends</span></button><button id="how">${icon('help')}<span>How to play</span></button><small id="off">${offlineText()}</small><small>${VER} · Best wave ${load('best',0)} · ${records().kills} survival kills${load('story')?' · Story saved, stage '+(load('story').stage+1):''}</small></div>`);
 on('#get',()=>install(dialog));on('#menuSet',()=>openSettings(()=>{}));on('#how',()=>openSettings(()=>{},{help:true}));on('#story',()=>{const s=load('story');if(!s)return nameStep('story');dialog('Story','Auto-saved at stage '+(s.stage+1)+', '+PHASE[s.phase||'talk']+'. Level '+s.p.lv+'.',[['Continue',()=>{goFull();pendingTut=false;start('story',{me:s.p},s.stage);enterStage(s)}],['New game',()=>{pendingHard=false;nameStep('story')}],...(load('beaten')?[['New Heroic game',()=>{pendingHard=true;nameStep('story')}]]:[])])});on('#solo',()=>nameStep('wave'));on('#multi',()=>navigator.onLine===false?dialog('You are offline','Playing with friends needs an internet connection. Story and solo survival work offline.',[['OK']]):nameStep('host'))}
// An installed app is already full screen; asking again only makes the phone repeat its full screen message
function goFull(){if(document.hidden||window.matchMedia?.('(display-mode: fullscreen)').matches||navigator.standalone)return;const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||document.fullscreenElement||document.webkitFullscreenElement)return;
 Promise.resolve(f.call(d,{navigationUI:'hide'})).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}
addEventListener('pointerup',e=>{if(e.pointerType!='mouse'&&innerWidth>innerHeight)goFull()},true);
screen.orientation?.addEventListener?.('change',()=>{if(screen.orientation.type.startsWith('landscape'))goFull()});
const steps=n=>`<small>Step ${n} of 3: ${['Name','Hero','Lobby'][n-1]}</small>`;
function nameStep(mode,err){const mp=mode=='host'||mode=='join';
 ui(`${mp?steps(1):''}<h2>Name your hero</h2><input id="nm" maxlength="12" placeholder="Your name" value="${esc(me.name)}"><div>${err||''}</div><div class="row"><button id="back">Back</button><button class="primary" id="next">Choose hero</button></div>`);
 on('#back',()=>menu());on('#next',()=>{const n=$('#nm').value.trim();if(!n)return nameStep(mode,'Enter a name to continue.');me.name=n;save('name',n);goFull();heroStep(mode)})}
const taken=()=>Object.entries(lobby).filter(([id])=>id!=myId).map(x=>x[1]);
function heroStep(mode,err){const mp=mode=='host'||mode=='join';let sel=me.c;
 ui(`${mp?steps(2):''}<h2>Pick your hero</h2><div class="row">${Object.entries(CL).map(([k,c])=>{const t=taken().some(p=>p.c==k);return`<button class="card ${sel==k?'sel':''}" data-k="${k}" ${t?'disabled':''}><b>${c.n}</b>${t?'Taken':c.d}<br><br>${c.sk.map(s=>s[0]).join(', ')}</button>`}).join('')}</div><div>${err||''}</div><div class="row"><button id="back">Back</button><button class="primary" id="next">${mp?'Join lobby':'Start'}</button></div>`);
 document.querySelectorAll('.card').forEach(b=>b.onclick=()=>{sel=me.c=b.dataset.k;document.querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x==b))});
 on('#back',()=>nameStep(mode));
 on('#next',()=>{if(!sel||taken().some(p=>p.c==sel))return heroStep(mode,'Pick a free hero.');
  if(mode=='host')host();else if(mode=='join'){hostConn.send({t:'set',name:me.name,c:sel});ui('<h2>Joining…</h2><button id="back">Cancel</button>');on('#back',()=>menu())}else if(mode=='wave')mapStep();else dialog('First time here?','A short tutorial teaches moving, fighting, campfires, chests and shops.',[['Play tutorial',()=>{pendingTut=true;start('story',{me})}],['Skip to stage 1',()=>{pendingTut=false;start('story',{me})}]])})}

// ---------- Multiplayer (host is the authority) ----------
let mapId='crypt',seenMap='';
const mapCards=()=>Object.entries(MAPS).map(([k,m])=>`<button class="card ${k==mapId?'sel':''}" data-map="${k}"><b>${m.n}</b>${m.d}<br>${mapBest(k)}</button>`).join(''),bindMaps=again=>document.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>{mapId=b.dataset.map;setMap(mapId);again()});
function mapStep(){ui(`<h2>Pick a map</h2><div class="row">${mapCards()}</div><div class="row"><button id="back">Back</button><button class="primary" id="next">Start</button></div>`);bindMaps(mapStep);on('#back',()=>heroStep('wave'));on('#next',()=>start('wave',{me}))}
const send=(c,d)=>c.open&&c.send(d),cast=d=>Object.values(conns).forEach(c=>send(c,d));
function host(){role='host';myId='h';room='ew'+Math.random().toString(36).slice(2,8);ui('<h2>Opening lobby…</h2><button id="back">Cancel</button>');on('#back',()=>menu());
 peer=new Peer(room);lobby={h:{name:me.name,c:me.c}};peer.on('open',lobbyScreen);peer.on('error',e=>menu('Could not open a lobby ('+e.type+'). Check your connection.'));
 peer.on('connection',c=>{c.on('open',()=>{if(G||Object.keys(conns).length>=3){send(c,{t:'full'});return}conns[c.peer]=c;lobby[c.peer]={name:'',c:''};send(c,{t:'lobby',l:lobby,you:c.peer});cast({t:'lobby',l:lobby});lobbyScreen()});
  c.on('data',d=>{const id=c.peer;if(!conns[id])return;
   if(d.t=='set'&&!G){const name=String(d.name).slice(0,12),others=Object.entries(lobby).filter(x=>x[0]!=id).map(x=>x[1]);
    const why=!CL[d.c]||others.some(p=>p.c==d.c)?'That hero was just taken.':others.some(p=>p.name.toLowerCase()==name.toLowerCase())?'That name is in use.':'';
    if(why)return send(c,{t:'no',why,l:lobby});lobby[id]={name,c:d.c};cast({t:'lobby',l:lobby});lobbyScreen()}
   if(d.t=='in'&&G?.p[id]){const i=G.p[id].in;i.x=clamp(+d.x||0,-1,1);i.z=clamp(+d.z||0,-1,1);i.a=!!d.a;i.q.push(...(d.q||[]).slice(0,4).filter(n=>Number.isInteger(n)&&(n>=0&&n<=3||n>=10&&n<=14)))}});
  c.on('close',()=>{if(!conns[c.peer])return;delete conns[c.peer];delete lobby[c.peer];if(G){delete G.p[c.peer];say('A player left',null,0)}else{cast({t:'lobby',l:lobby});lobbyScreen()}})})}
const roster=()=>Object.values(lobby).map(p=>p.c?`<div><b>${esc(p.name)}</b>, ${CL[p.c].n}</div>`:'<div>A player is choosing a hero…</div>').join('');
function lobbyScreen(){if(G)return;const h=role=='host',url=location.href.split(/[?#]/)[0]+'?join='+room;
 ui(`<div class="row" style="align-items:flex-start;width:100%;justify-content:space-between"><div class="box" style="padding:10px;gap:2px;font-size:12px">${steps(3)}${roster()}<small>${Object.keys(lobby).length}/4 players</small></div>${h?'<div id="qr"></div>':'<div>Waiting for the host to start</div>'}</div><div style="flex:1"></div>${h?`<div class="row">${mapCards()}</div>`:''}<div class="row"><button id="back">Leave lobby</button>${h?'<button id="copy">Copy link</button><button class="primary" id="go">Start game</button>':''}</div>`);
 inLobby=true;bindMaps(lobbyScreen);
 if(h)QRCode.toDataURL(url,{width:110,margin:1}).then(u=>{const q=$('#qr');if(q)q.innerHTML=`<img src="${u}" alt="Join code">`});
 on('#back',()=>menu());on('#copy',()=>navigator.clipboard?.writeText(url));on('#go',()=>{cast({t:'start'});start('wave',Object.fromEntries(Object.entries(lobby).filter(x=>x[1].c)))})}
function join(code){role='client';room=code;ui('<h2>Finding the lobby…</h2><button id="back">Cancel</button>');on('#back',()=>menu());
 peer=new Peer();peer.on('error',e=>menu('Could not reach that lobby ('+e.type+').'));
 peer.on('open',()=>{hostConn=peer.connect(code);
  hostConn.on('data',d=>{if(d.t=='full')return menu('That game is full or already running.');
   if(d.t=='lobby'){const first=d.you;if(first){myId=d.you;lobby=d.l;return nameStep('join')}lobby=d.l;if(lobby[myId]?.c)lobbyScreen()}
   if(d.t=='no'){lobby=d.l;heroStep('join',d.why)}
   if(d.t=='start'){if(!lobby[myId]?.c)return menu('The game started before you joined.');ui('');$('#game').classList.remove('hide');clearViews();hud()}
   if(d.t=='s'){V=d.s;if(V.map&&V.map!=seenMap)setMap(seenMap=V.map);events(V.ev)}});
  const hc=hostConn;hc.on('close',()=>hostConn===hc&&menu('The host ended the game.'))})}

// ---------- Game flow ----------
const clearViews=()=>{views.forEach(m=>S.remove(m));views.clear()};
function start(mode,who,stage=0){input.q=[];clearViews();ui('');$('#game').classList.remove('hide');
 G={mode,p:{},en:[],shots:[],drops:[],zones:[],haz:[],ev:[],pend:[],nid:0,wave:0,timer:3,shopT:0,stage,tut:mode=='story'&&pendingTut?0:null,kills:0,got:0,spawnT:0,phase:'talk',over:false};
 Object.entries(who).forEach(([id,p],i)=>G.p[role=='solo'?'me':id]=mkPlayer(role=='solo'?'me':id,p.name,p.c,i));
 if(mode=='story')enterStage();else setMap(G.map=mapId);hud()}
// ---------- Story campaign ----------
let pendingHard=false,pendingTut=false;
const PHASE={talk:'start',quest:'on the road',boss:'at the boss',done:'boss defeated'},quest=()=>CHAIN[G.stage][Math.min(G.step,2)];
function thing(type,x,z,extra={}){const o={id:++G.nid,type,x,z,t:0,...extra};G.things.push(o);return o}
function autosave(){const p=G.p.me;if(!p||G.tut!=null)return;G.cp={stage:G.stage,phase:G.phase,step:G.step,camp:G.camp,hard:G.hard,deaths:G.deaths,flags:{...G.flags},p:JSON.parse(JSON.stringify(p))};save('story',G.cp);ev({t:'m',text:'Progress saved',col:0})}
const near=(p,o,r)=>dist(p,o)<r;
function camp(at,n){const pool=G.stage?[0,1,2,3,4+G.stage,4+G.stage]:[0,1,4,4];for(let i=0;i<n;i++)spawn(pool[(i+G.stage)%pool.length],1+G.stage*.35,null,at,true)}
function elite(at,name){const e=spawn(4+G.stage,1+G.stage*.35,null,at,true);e.elite=name;e.hp=e.mhp=e.mhp*7;e.dmg*=1.4;return e}
function startStep(){
  const[type,n]=quest(),s=G.step,at=G.L.pts[[2,4,6][s]];G.got=0;G.k0=G.kills;G.hold=0;
  G.things=G.things.filter(o=>!['beacon','shrine','escort','goal'].includes(o.type));G.drops=G.drops.filter(d=>d.slot!='q');
  if(type=='kill')camp(at,n+2);
  if(type=='hunt')G.target=elite(at,ELITE[G.stage]);
  if(type=='relic')for(const r of G.L.relics[s].slice(0,n))drop(r.x,r.z,3,'q');
  if(type=='beacon')for(let i=0;i<n;i++)thing('beacon',at.x+Math.cos(i*6.28/n+.5)*4.5,at.z+Math.sin(i*6.28/n+.5)*4.5);
  if(type=='defend')thing('shrine',at.x,at.z);
  if(type=='escort'){const a=G.L.pts[[1,3,5][s]];thing('escort',a.x+2,a.z);const b=G.L.pts[[3,4,6][s]];thing('goal',b.x-2,b.z+(s==0?4:-3))}
  say('New objective: '+quest()[2],null,3);
}
const have=()=>{const t=quest()[0];return t=='kill'?G.kills-G.k0:t=='relic'?G.got:t=='beacon'?G.things.filter(o=>o.type=='beacon'&&o.on).length:t=='defend'?Math.floor(G.hold):G.hunted?1:0};
const gates=()=>{G.gateZ=G.phase=='boss'||G.phase=='done'?null:G.L.pts[[3,5,7][G.step]].z};
function finishStep(){
  const done=G.step++,p=G.p.me;G.hunted=false;
  if(done==0)unlock(G.stage*2+1);
  if(G.step>=3){questReward();G.phase='boss';G.giver=G.L.meet;npc.position.set(G.giver.x,0,G.giver.z);G.things=G.things.filter(o=>!['gate','shrine','escort','goal'].includes(o.type));gates();spawn(2,1+G.stage*.4,ST[G.stage].boss);say('The last gate is open. '+ST[G.stage].boss+' awaits',null,3)}
  else{G.things=G.things.filter(o=>!(o.type=='gate'&&o.n==done));gates();startStep()}
  autosave();
  if(done==1){const[q,a,b]=CHOICE[G.stage];dialog('A choice',q,[[a+' (+2 potions, heal)',()=>{p.pot+=2;p.hp=p.mhp;G.flags.mercy=1;autosave()}],[b+' (rare gear, ambush)',()=>{take(p,{slot:pick(['w','a','t']),r:Math.min(3,2+(G.hard?1:0)),v:rnd(3)|0});camp({x:p.x,z:p.z-6},5);G.en.slice(-5).forEach(e=>e.idle=false);G.flags.mercy=0;autosave()}]])}
}
// The tutorial is a short road of its own, played before stage 1
function enterTutorial(){
 const L=showStage(5,0x2f4a38),p=G.p.me;G.L=L;
 Object.assign(G,{haz:[],zones:[],en:[],pend:[],shots:[],drops:[],things:[],phase:'tut',step:0,camp:-1,flags:{},deaths:0,hard:false,gateZ:L.pts[4].z,tut:0,t:{}});
 p.u=0;p.x=L.start.x;p.z=L.start.z;
 SHOPS.forEach((q,i)=>{q.x=L.pts[6].x+(i?-3.5:3.5);q.z=L.pts[6].z;q.g.position.set(q.x,0,q.z)});
 thing('gate',L.pts[4].x,L.pts[4].z,{n:0});
 G.giver=L.end;if(npc)S.remove(npc);npc=hero('mage');npc.position.set(G.giver.x,0,G.giver.z);label(npc,ST[0].g,2.6);S.add(npc);
 enterStep(tutApi());
}
const tutApi=()=>({G,p:G.p.me,thing,say,hazard,spawn:(n,at)=>{for(let i=0;i<n;i++){const e=spawn(0,.6,null,at,true);e.dmg=3}},open:()=>{G.gateZ=null;G.things=G.things.filter(o=>o.type!='gate')}});
function tutorialTick(dt,p){if(!p||G.tut>=STEPS.length-1)return;if(stepDone(tutApi(),dt,!!shopOpen)){G.tut++;G.things=G.things.filter(o=>o.type!='goal');sfx('level');enterStep(tutApi())}}
function endTutorial(){save('tutorial',1);pendingTut=false;start('story',{me})}
let tutKey='';
function drawTut(){const e=$('#tut'),on=G&&G.tut!=null;e.classList.toggle('hide',!on);$('#game').classList.toggle('tutorial',!!on);
 const key=on?G.tut:'';if(key===tutKey)return;tutKey=key;
 document.querySelectorAll('.teach').forEach(b=>b.classList.remove('teach'));if(!on)return;
 const s=STEPS[G.tut];e.innerHTML=`<small>Tutorial, step ${G.tut+1} of ${STEPS.length}</small><b>${s.title}</b><div>${s.text}</div><button id="skip">Skip tutorial</button>`;$('#skip').onclick=endTutorial;
 if(s.teach)$(s.teach)?.classList.add('teach')}
function enterStage(load){
  if(G.tut!=null)return enterTutorial();
  const s=ST[G.stage],L=showStage(G.stage,s.f),p=G.p.me;G.L=L;
  Object.assign(G,{haz:[],zones:[],en:[],pend:[],shots:[],drops:[],things:[],kills:0,got:0,k0:0,hold:0,hunted:false,over:false,phase:load?.phase||'talk',step:load?.step||0,camp:load?.camp??-1,flags:{...load?.flags},deaths:load?.deaths||0,hard:load?load.hard:pendingHard});
  if(load)Object.assign(p,load.p,{in:p.in});
  p.u=p.u??G.stage*2;Object.assign(p,{sw:false,cd:[0,0,0,0],down:false,slow:0,burn:0,mhp:stats(p).mhp});p.hp=p.mhp;
  const late=G.phase=='boss'||G.phase=='done',from=G.camp>=0?L.pts[[3,5,7][G.camp]]:late?L.entrance:L.start;p.x=from.x;p.z=from.z;
  SHOPS.forEach((q,i)=>{q.x=L.shops[i].x;q.z=L.shops[i].z;q.g.position.set(q.x,0,q.z)});
  [3,5,7].forEach((k,i)=>{thing('fire',L.pts[k].x+2.5,L.pts[k].z+3,{n:i,on:G.camp>=i});if(!late&&i>=G.step)thing('gate',L.pts[k].x,L.pts[k].z,{n:i})});
  thing('chest',L.pockets[0].x,L.pockets[0].z,{on:G.flags.chest});thing('lore',L.pockets[1].x,L.pockets[1].z,{on:G.flags.lore});
  for(const k of[1,5]){const a=L.pts[k],b=L.pts[k+1];thing('trap',(a.x+b.x)/2,(a.z+b.z)/2,{t:2})}
  if(!late){const a=L.pts[[2,4,6][G.stage%3]];thing('ambush',a.x,a.z-3);camp(L.pts[1],4);camp(L.pts[3],3);camp(L.pts[5],3);if(!G.flags.lore)elite(L.pockets[1],'Lore Guardian')}
  G.giver=late?L.meet:L.giver;if(npc)S.remove(npc);npc=hero(['mage','ranger','barbarian','hooded','mage'][G.stage]);npc.position.set(G.giver.x,0,G.giver.z);label(npc,s.g,2.6);S.add(npc);
  gates();if(G.phase=='quest')startStep();if(G.phase=='boss')spawn(2,1+G.stage*.4,s.boss);
  autosave();
}
function storyTick(dt,alive){
  const p=alive[0];
  if(p)for(const o of[...G.things]){
    if(o.type=='fire'&&!o.on&&near(p,o,3)){o.on=true;G.camp=o.n;p.hp=p.mhp;say('Campfire lit. Healed and saved',null,1);autosave()}
    if(o.type=='chest')o.shake-=dt;
    if(o.type=='lore'&&!o.on&&near(p,o,2.2)){o.on=true;G.flags.lore=1;p.pot++;autosave();dialog('A lost page',LORE[G.stage],[['Keep it']])}
    if(o.type=='trap'&&near(p,o,13)&&(o.t-=dt)<0){o.t=3;hazard(o.x+rnd(3)-1.5,o.z+rnd(3)-1.5,2.6,1.1,14*(1+G.stage*.35))}
    if(o.type=='ambush'&&near(p,o,6)){G.things.splice(G.things.indexOf(o),1);camp({x:p.x,z:p.z},5);G.en.slice(-5).forEach(e=>e.idle=false);say('Ambush!',null,3)}
    if(o.type=='beacon'&&!o.on){o.t=near(p,o,2.5)?o.t+dt:0;if(o.t>1.5){o.on=true;ev({t:'s',n:'fury'});spawn(rnd(2)|0,1+G.stage*.35)}}
    if(o.type=='shrine'&&near(p,o,7)){G.hold+=dt;if((o.t-=dt)<0){o.t=2.5;spawn(pick([0,1,4+G.stage]),1+G.stage*.35,null,{x:o.x+rnd(10)-5,z:o.z+rnd(10)-5})}}
    if(o.type=='escort'){const d=dist(p,o);if(d>2.5&&d<12){o.x+=(p.x-o.x)/d*4.5*dt;o.z+=(p.z-o.z)/d*4.5*dt;bound(o)}const g=G.things.find(q=>q.type=='goal');if(G.phase=='quest'&&g&&dist(o,g)<3)o.arrived=true}
  }
  if(G.phase=='quest'){
    const[type,n]=quest();if(type=='hunt'&&G.target&&G.target.hp<=0)G.hunted=true;
    if(type=='escort'?G.things.some(o=>o.arrived):have()>=n)finishStep();
  }else if(G.phase=='boss'&&!G.en.some(e=>e.boss)){
    if(G.stage<4)unlock(G.stage*2+2);G.phase='done';G.haz=[];G.pend=[];G.en=[];
    const got=1+(G.flags.chest&&G.flags.lore?1:0)+(G.deaths?0:1),all=load('stars',{}),k=(G.hard?'h':'')+G.stage;all[k]=Math.max(all[k]||0,got);save('stars',all);
    autosave();say('The boss has fallen. '+'★'.repeat(got)+' Speak to '+ST[G.stage].g,null,3);
  }
}
const starText=()=>{const a=load('stars',{});return ST.map((_,i)=>`Stage ${i+1} ${'★'.repeat(a[i]||0)||'-'}${a['h'+i]?' · Heroic '+'★'.repeat(a['h'+i]):''}`).join('<br>')};
function talk(){
  if(!G||G.mode!='story')return;const p=G.p.me,s=ST[G.stage];
  if(G.tut!=null)return G.tut<STEPS.length-1?dialog(s.g,'Finish the lesson first, then come and see me.',[['OK']]):dialog(s.g,'Well done. A yellow <b style="color:#ffd21a">!</b> means someone has a quest. A silver <b>?</b> means it is in progress, so talk again for a hint. A green <b style="color:#3dff7a">✓</b> means it is complete.',[['Begin Stage 1',endTutorial],['Look around']]);
  if(G.phase=='talk')dialog(s.g,s.hi[0],[['Tell me more',()=>dialog(s.g,s.hi[1],[['Accept quest',()=>{G.phase='quest';startStep();autosave()}],['Not yet']])],['Not yet']]);
  else if(G.phase=='done'){
    if(G.stage==4){save('beaten',1);return dialog('The Ember is whole',`${esc(p.name)}, level ${p.lv}. ${G.flags.mercy?'Your mercy is remembered in every village.':'They remember your strength, and fear it a little.'}<br><br>${starText()}<br><br>Heroic mode is now open.`,[['Main menu',()=>{save('story',null);menu()}]])}
    dialog(s.g,'You did it. The shard is ours, and the road goes on.',[['Travel to the next stage',()=>{G.stage++;G.camp=-1;enterStage()}]]);
  }else if(G.phase=='quest')dialog(s.g,`Remember: ${quest()[2].toLowerCase()}.<br><br><b>Hint:</b> ${TIP[quest()[0]]}`,[['On my way']]);
  else dialog(s.g,`✓ <b>All quests complete.</b> ${s.boss} waits just ahead.`,[['I am ready']]);
}
// Splinters on each hit; planks and coins fly when the chest gives way
function chestFx(e){const n=e.broke?16:5;for(let i=0;i<n;i++){const coin=e.broke&&i%3==0,h=new THREE.Group();part(h,coin?CYL:BOX,coin?0xffc83a:0x7a4a26,0,0,0,coin?.35:.55,coin?.08:.14,coin?.35:.2,coin);
  const a=rnd(6.28),v=1+rnd(e.broke?3.5:2);let vy=3+rnd(4);h.position.set(e.x,.8,e.z);anim(h,e.broke?1.4:.7,(o,q,dt)=>{vy-=14*dt;o.position.x+=Math.cos(a)*v*dt;o.position.z+=Math.sin(a)*v*dt;o.position.y=Math.max(.1,o.position.y+vy*dt);if(o.position.y>.12){o.rotation.x+=9*dt;o.rotation.z+=7*dt}o.scale.setScalar(q>.75?(1-q)*4:1)})}
 if(e.broke){burst(e.x,e.z,0xffd040,24,4,5,9,1);ring(e.x,e.z,3,0xffc83a)}}
const FXS={slash:'swing',num:'hit',frost:'frost',meteor:'meteor',heal:'heal',shield:'shield',fury:'fury',dash:'dash',spin:'swing'};
function events(list){for(const e of list){
 if(e.t=='b'){chestFx(e);sfx(e.broke?'meteor':'hit')}
 if(e.t=='over')track(V,myId);
 if(!e.to||e.to==myId)sfx(e.t=='f'?(e.cr&&e.k=='num'?'crit':FXS[e.k]):e.t=='w'?'warn':e.t=='u'?(e.name?'upgrade':'level'):e.t=='a'?'level':e.t=='over'?'lose':e.t=='s'?e.n:'');
 if(e.t=='a')dialog('Unlocked: '+reward(e.c,e.n),REWARD_TEXT[e.n-1],[['Continue']]);
 if(e.t=='f')e.k?effect(e):ring(e.x,e.z,e.r,e.c);
 if(e.t=='u'){pillar(e.x,e.z,e.c);if(e.name&&e.to==myId){const u=$('#up');u.innerHTML=`<b style="color:#${e.c.toString(16).padStart(6,'0')}">${e.name}</b><br>Power ${e.a} → ${e.b} <b style="color:#5dff9a">▲ ${e.b-e.a}</b>`;u.classList.remove('hide');clearTimeout(u.t);u.t=setTimeout(()=>u.classList.add('hide'),2800)}}
 if(e.t=='w'){const o=new THREE.Mesh(DISC,addm(0xff2020,.35)),i=new THREE.Mesh(DISC,addm(0xff6020,.5));for(const m of[o,i]){m.rotation.x=-Math.PI/2;m.position.set(e.x,.12,e.z)}anim(o,e.d,m=>m.scale.setScalar(e.r));anim(i,e.d,(m,q)=>m.scale.setScalar(e.r*q+.01))}
 if(e.t=='m'&&(!e.to||e.to==myId)){const d=document.createElement('div');d.textContent=e.text;d.style.color='#'+RAR[e.col||0][1].toString(16);$('#toast').append(d);setTimeout(()=>d.remove(),2200);while($('#toast').children.length>4)$('#toast').firstChild.remove()}
 if(e.t=='over'){save('best',Math.max(load('best',0),V.mode=='wave'?V.wave:0));
  if(V.mode=='story')dialog('You have fallen','You restart from your last auto-save.',[['Try again',()=>{const c={...G.cp,deaths:G.cp.deaths+1};G.stage=c.stage;enterStage(c)}],['Main menu',()=>menu()]]);
  else{paused=false;dialog('Overrun at wave '+V.wave,'Your best is wave '+load('best',0)+'.',[['Main menu',()=>menu()]])}}}}

// ---------- Input, HUD, loop ----------
const keys={},input={x:0,z:0,a:0,q:[]};let joy=null,atk=false;
onkeydown=e=>{const k=e.key.toLowerCase();keys[k]=1;if('123q4'.includes(k)&&!e.repeat)input.q.push('123q4'.indexOf(k))};onkeyup=e=>keys[e.key.toLowerCase()]=0;
const stick=$('#stick'),knob=stick.firstChild;
$('#c').onpointerdown=e=>{if(e.clientX<innerWidth/2){joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};stick.style.left=e.clientX-55+'px';stick.style.bottom=innerHeight-e.clientY-55+'px'}};
onpointermove=e=>{if(joy?.id!=e.pointerId)return;let x=(e.clientX-joy.x)/45,y=(e.clientY-joy.y)/45,m=Math.max(1,Math.hypot(x,y));joy.dx=x/m;joy.dy=y/m;knob.style.transform=`translate(${joy.dx*35}px,${joy.dy*35}px)`};
const release=e=>{if(joy?.id==e.pointerId){joy=null;knob.style.transform=''}};addEventListener('pointerup',release);addEventListener('pointercancel',release);
$('#atk').onpointerdown=e=>{atk=true;e.currentTarget.setPointerCapture(e.pointerId)};$('#atk').onpointerup=$('#atk').onpointercancel=()=>atk=false;
document.querySelectorAll('[data-s]').forEach(b=>b.onpointerdown=()=>input.q.push(+b.dataset.s));$('#potB').onpointerdown=()=>input.q.push(3);
$('#bagB').innerHTML=icon('hero');$('#leave').innerHTML=icon('leave');
on('#talk',()=>{const p=V?.p.find(p=>p.id==myId),s=p&&nearShop(p);s?openShop(s):talk()});
on('#leave',()=>dialog('Leave the game?',role=='host'?'You are the host, so this ends the game for everyone.':'Your wave run ends. Story progress is saved at the start of each stage.',[['Stay'],['Leave',()=>menu()]]));
applyGfx();$('#setB').innerHTML=icon('gear');on('#setB',()=>{closeShop();paused=role=='solo';openSettings(()=>paused=false,{inGame:true})});$('#qbtn').innerHTML=icon('quest');on('#qbtn',()=>toggleQuest(!qOpen));on('#bagB',openChar);on('#cx',closeChar);
let qOpen=false,qKey='';
function drawQuest(){const p=G?.p.me;if(!p||G.mode!='story')return;const n=have(),key=[G.stage,G.phase,G.step,n,G.flags.chest,G.flags.lore].join();if(key==qKey)return;qKey=key;$('#quest').innerHTML=questHtml({stage:G.stage,phase:G.phase,step:G.step,have:n,cls:p.c,flags:G.flags,hard:G.hard});$('#qx').onclick=()=>toggleQuest(false)}
function toggleQuest(open){qOpen=open;$('#quest').classList.toggle('open',open);paused=open;if(open){qKey='';closeShop();drawQuest()}}
function hud(){const p=V?.p.find(p=>p.id==myId);if(!p)return;
 const bar=(v,c)=>`<div class="bar"><i style="width:${v*100}%;background:${c}"></i></div>`;
 $('#me').innerHTML=`<b>${esc(p.name)}</b> ${p.down?'(down)':''}<br>Level ${p.lv}, <b style="color:#ffd040">Power ${p.pw}</b>, ${p.gold} gold${bar(p.hp/p.mhp,'#ff5470')}${bar(p.xp/(p.lv*60),'#3ee6c4')}<small>XP ${p.xp} / ${p.lv*60}</small><br>`+V.p.filter(q=>q!=p).map(q=>`<div class="pt">${esc(q.name)}${bar(q.hp/q.mhp,'#ff9a2e')}</div>`).join('');
 const b=V.en.find(e=>e.boss);
 $('#obj').innerHTML=(V.mode=='wave'?(V.shop>0?`<h2>Vendor round</h2>${Math.floor(V.shop/60)}:${String(Math.floor(V.shop%60)).padStart(2,'0')} to shop`:`<h2>Wave ${V.wave}</h2>${V.wave&&V.wave%20==0?'Clear it to open the vendors':'Next in '+Math.ceil(V.timer)+'s'}, ${V.en.length} foes`):'')+(b?`<br><b>${b.name}</b> <small>${b.kit.map(k=>CL[k].n).join(' + ')}</small>${bar(b.hp/b.mhp,'#b06cff')}`:'');
 const face=(e,ic,text,key=ic+text)=>{if(e.dataset.k!=key){e.dataset.k=key;e.innerHTML=icon(ic)+`<small>${text}</small>`}};
 $('#pad').classList.toggle('four',unlocked(p,3));
 [...CL[p.c].sk,EXTRA[p.c]].forEach((s,i)=>{const e=$(`[data-s="${i==3?4:i}"]`),w=Math.ceil(p.cd[i]);e.style.display=unlocked(p,i)?'':'none';face(e,s[1],w>0?w+'s':s[0]);e.style.opacity=w>0?.5:1});face($('#potB'),'potion','Potion '+p.pot);face($('#atk'),WIC[p.c],'Attack');
 track(V,myId);
 $('#qbtn').classList.toggle('hide',V.mode!='story'||G?.tut!=null);if(qOpen)drawQuest();
 if(charOpen)charInfo(p);
 if(shopOpen){if(!nearShop(p))closeShop();else{$('#gold').textContent='Your gold: '+p.gold;document.querySelectorAll('[data-buy]').forEach(b=>{const c=price(p,+b.dataset.buy);b.lastChild.textContent=c+'g';b.style.opacity=p.gold<c?.45:1})}}}
let slow=0,last=performance.now(),netT=0,hudT=0,evBuf=[];
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;nextFrame();
 const t=now/1000;flames.forEach((f,i)=>{f.scale.y=1.2+Math.sin(t*9+i)*.3;f.rotation.y=t});
 let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+(joy?.dx||0),iz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+(joy?.dy||0);
 Object.assign(input,{x:ix,z:iz,a:atk||keys.j||keys[' ']?1:0});
 if(G){const mine=G.p[myId];if(mine){mine.in.x=input.x;mine.in.z=input.z;mine.in.a=input.a;mine.in.q.push(...input.q.splice(0))}
  if(!G.over&&(!paused||role=='host'))update(dt);
  V=snapshot();const out=G.ev.splice(0);evBuf.push(...out);
  if(role=='host'&&(netT+=dt)>.08){netT=0;cast({t:'s',s:{...V,ev:evBuf}});evBuf=[]}else if(role=='solo')evBuf=[];
  if(out.length)events(out)}
 else if(hostConn&&V&&(netT+=dt)>.06){netT=0;send(hostConn,{t:'in',...input});input.q=[]}
 let focus=null;
 const pose=(m,swing)=>{const u=m.userData,moving=Math.hypot(m.position.x-u.px,m.position.z-u.pz)>.01,w=moving?Math.sin(t*11+m.id)*.7:0;u.px=m.position.x;u.pz=m.position.z;if(u.l){u.l.rotation.x=w;u.r.rotation.x=-w}u.arm.rotation.x=swing>0?-2.2*swing:-w*.6;u.off.rotation.x=w*.6};
 if(V){for(const p of V.p){const m=sync('p'+p.id,()=>{const h=hero(p.c);if(V.p.length>1)label(h,p.name,2.6);return h},p);const key=(p.wv|0)+','+(p.wr|0);if(m.userData.key!=key){m.userData.key=key;arm(m,[p.c,p.wv|0,p.wr|0])}dress(m,p);m.rotation.y=p.r;if(m.userData.hero)m.userData.hero(m,p);else{m.rotation.z=p.down?1.5:0;pose(m,0);attackPose(m,p)}mobStatus(m,{x:p.x,z:p.z,fz:p.slow>0,bn:p.burn>0});if(p.fr>0&&Math.random()<.2)spark(p.x,.3,p.z,0xff2a4a,.5,0,2.5,0,.5);if(p.id==myId)focus=m}
  for(const e of V.en){const m=sync('e'+e.id,()=>(cfg.q!='low'&&skeletonMesh(e,BK))||mobMesh(e),e,e.k==3&&!e.boss?.25+Math.sin(t*3+e.id)*.15:0);m.rotation.y=e.r||0;m.userData.bar.scale.x=Math.max(.01,e.hp/e.mhp);mobStatus(m,e);if(e.sd&&Math.random()<.3)spark(e.x+rnd(3)-1.5,rnd(3),e.z+rnd(3)-1.5,0x4aa3ff,.7,0,1,0,.4);if(m.userData.skel){m.userData.update(m,e,dt,focus);continue}pose(m,Math.hypot(e.x-(focus?.position.x??99),e.z-(focus?.position.z??99))<2.5?Math.max(0,Math.sin(t*5+e.id)):0)}
  for(const q of V.sh){const c=q.foe?0xff3b6b:q.k=='mage'?0xb06cff:0xffe08a,arrow=q.k=='ranger',o=sync('s'+q.id,()=>{const g=new THREE.Group();if(arrow)g.add(bake('arrow',()=>[[CYL,0xc9a14a,0,0,0,.08,1.1,.08,1.57],[CONE,0xffffff,0,0,.65,.22,.3,.22,1.57],[FLAT,0x55d66b,0,0,-.5,.3,.3,.04,1.57]],LIT));else{part(g,SPH,0xffffff,0,0,0,.3,.3,.3,1);glow(g,c,0,0,0,1.6)}return g},q,1);o.rotation.y=q.a;if(Math.random()<(arrow?.2:.5))spark(o.position.x,1,o.position.z,c,arrow?.25:.45,0,0,0,.3)}
  if(G?.mode=='story')for(const o of G.things)if(o.type!='trap'&&o.type!='ambush'){const m=sync('t'+o.id+(o.on?'on':''),()=>thingMesh(o),o);
   if(o.type=='chest'&&!o.on){const close=focus&&Math.hypot(o.x-focus.position.x,o.z-focus.position.z)<4.5;m.rotation.z=o.shake>0?Math.sin(t*45)*.2:close&&Math.sin(t*3)>0?Math.sin(t*22)*.06:0;m.scale.setScalar(o.shake>0?1.12:1);if(m.userData.hint)m.userData.hint.visible=!!close}}
  for(const d of V.dr){const u=sync('d'+d.id,()=>dropMesh(d),d).userData.s;u.rotation.y=t*2;u.position.y=.75+Math.sin(t*3+d.id)*.12}}
 else if(inLobby){const L=Object.entries(lobby).filter(x=>x[1].c);L.forEach(([id,p],i)=>{const m=sync('l'+id+p.c+p.name,()=>{const h=hero(p.c);label(h,p.name,2.6);return h},{x:(i-(L.length-1)/2)*2.4,z:0});m.rotation.y=Math.sin(t+i)*.25})}
 if(V||inLobby){views.forEach((m,k)=>{if(m.seen!=frame){if(!(k[0]=='e'&&m.userData.die?.(m)))S.remove(m);views.delete(k)}})}
 if(V&&(hudT+=dt)>.12){hudT=0;hud()}
 if(G||V){slow=dt>.034?slow+1:Math.max(0,slow-1);if(slow>90){slow=0;lowerRes()}}
 for(let i=AN.length;i--;){const f=AN[i];f.t+=dt;const q=Math.min(1,f.t/f.life);f.up(f.o,q,dt);if(q>=1){S.remove(f.o);AN.splice(i,1)}}
 stepFx(dt);showArena(V&&V.mode=='wave'?V.map||'crypt':null);music(V?(V.en.some(e=>e.boss)?'boss':'battle'):'menu');
 const me2=V?.p.find(p=>p.id==myId),shops=!!V&&(V.mode=='story'||V.shop>0),sh=me2&&nearShop(me2),quest=!!me2&&V.mode=='story'&&dist(me2,G.giver)<3.5;
 if(npc&&G)marker(npc,G.tut!=null?'talk':G.phase);
 drawTut();
 SHOPS.forEach(s=>s.g.visible=shops);$('#talk').textContent=sh?'Shop':'Talk';$('#talk').classList.toggle('hide',!(sh||quest)||!!shopOpen);
 if(inLobby){cam.position.set(0,3.6,9.5);cam.lookAt(0,1.6,0)}else if(focus){cam.position.set(focus.position.x,13,focus.position.z+11);cam.lookAt(focus.position.x,0,focus.position.z)}else{cam.position.set(Math.sin(t*.2)*9,4.5,Math.cos(t*.2)*9);cam.lookAt(0,1,0)}
 R.render(S,cam);if(charOpen&&prev.h){prev.h.rotation.y=Math.sin(t*.8)*.7;prev.r.render(prev.sc,prev.c)}}
menu();requestAnimationFrame(loop);
const code=new URLSearchParams(location.search).get('join');if(code){join(code);history.replaceState(0,'',location.pathname)}
