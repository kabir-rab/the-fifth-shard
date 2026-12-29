// Animated heroes, townsfolk and skeletons from KayKit packs (CC0, www.kaylousberg.com).
// Until the files load, or if anything fails, the game keeps its code-built monsters.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MOB,CL,RAR,WEAR} from './data.js';
import {AN,anim,glow,label,part,shadow,BOX,RING,hooks} from './render.js';

const clips={},models={},weapons={},materials={},heroes={},heroItems={};
const CHARS=['Minion','Warrior','Rogue','Mage'],ITEMS=['Blade','Axe','Staff','Crossbow','Shield_Large_A'];

const GEAR_PART=/Cape|Helmet|Hat/,dyes={};
const capes={},capeDye=(color,skinning)=>capes[color+','+!!skinning]||(capes[color+','+!!skinning]=new THREE.MeshLambertMaterial({color,emissive:color,emissiveIntensity:.18,skinning:!!skinning}));
// Flat, lit colour for upgraded gear. Legendary shines brightest
function dye(tier,skinning,map){
  const key=tier+','+!!skinning+','+(map?map.uuid:'');
  return dyes[key]||(dyes[key]=new THREE.MeshLambertMaterial({color:map?0xffffff:WEAR[tier],map:map||null,emissive:new THREE.Color(WEAR[tier]).multiplyScalar(map?(tier>3?.6:.45):(tier>3?.4:.2)),skinning:!!skinning}));
}
// Ranger and Rogue start bare-headed, so their armour upgrades add a cap
function makeCap(kind){
  const cap=new THREE.Group(),add=(geo,x,y,z,sy=1,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,dye(1));o.position.set(x,y,z);o.scale.y=sy;o.rotation.set(rx,0,rz);cap.add(o);return o};
  add(new THREE.SphereGeometry(.69,14,8,0,6.29,0,1.58),0,.66,0,.8);
  add(new THREE.CylinderGeometry(.72,.72,.11,14,1,true),0,.68,0);
  if(kind=='ranger'){add(new THREE.ConeGeometry(.1,.7,6),.5,1.14,-.12,1,-.5,-.45);add(new THREE.BoxGeometry(.5,.07,.3),0,.66,.66,1,.25)}
  else{add(new THREE.ConeGeometry(.16,.55,6),.14,.5,-.72,1,-2.2,.3);add(new THREE.ConeGeometry(.13,.45,6),-.14,.48,-.7,1,-2.3,-.3)}
  cap.visible=false;return cap;
}

// Join the body parts that share a texture, so each skeleton costs only a few draw calls
function merge(scene){
  const groups=new Map();
  scene.traverse(o=>{if(o.isSkinnedMesh){const k=o.material.uuid+(GEAR_PART.test(o.name)?'|'+o.name:''); // gear stays separate so it can be recoloured
if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)}});
  for(const list of groups.values()){
    if(list.length<2)continue;
    const geo=new THREE.BufferGeometry(),index=[];
    for(const [name,size,Type] of [['position',3,Float32Array],['normal',3,Float32Array],['uv',2,Float32Array],['skinIndex',4,Uint16Array],['skinWeight',4,Float32Array]]){
      const data=[];
      for(const mesh of list){const a=mesh.geometry.attributes[name];for(let i=0;i<a.count;i++)for(let j=0;j<size;j++)data.push([a.getX,a.getY,a.getZ,a.getW][j].call(a,i))}
      geo.setAttribute(name,new THREE.BufferAttribute(new Type(data),size));
    }
    let offset=0;
    for(const mesh of list){const g=mesh.geometry;for(let i=0;i<g.index.count;i++)index.push(g.index.getX(i)+offset);offset+=g.attributes.position.count}
    geo.setIndex(index);
    list[0].geometry=geo;
    for(const extra of list.slice(1))extra.parent.remove(extra);
  }
}
// A skinned model needs its own bones in every copy
function clone(source,skeletons){
  const copy=source.clone(true),map=new Map(),skinned=[];
  (function pair(a,b){map.set(a,b);if(a.isSkinnedMesh)skinned.push([a,b]);a.children.forEach((c,i)=>pair(c,b.children[i]))})(source,copy);
  for(const [a,b] of skinned){
    const s=new THREE.Skeleton(a.skeleton.bones.map(bone=>map.get(bone)),a.skeleton.boneInverses);
    skeletons.push(s);b.bind(s,a.bindMatrix);
  }
  return copy;
}
function paint(root,tint){
  root.traverse(o=>{
    if(!o.isMesh)return;
    const base=o.userData.base||(o.userData.base=o.material),key=base.uuid+tint+!!o.isSkinnedMesh;
    if(!materials[key]){
      if(base.map)base.map.encoding=THREE.LinearEncoding;
      materials[key]=new THREE.MeshLambertMaterial({map:base.map,color:tint,skinning:!!o.isSkinnedMesh});
    }
    o.material=materials[key];
  });
}
const HEROES={knight:'Knight',ranger:'Ranger',mage:'Mage',rogue:'Rogue',reaver:'Barbarian',hooded:'Rogue_Hooded',barbarian:'Barbarian'};
// [weapon, hand] for the three weapon designs of each class
const ARMS={reaver:[['axe_2handed','r'],['axe_1handed','r'],['sword_2handed','r']],knight:[['sword_1handed','r'],['axe_1handed','r'],['sword_2handed','r']],ranger:[['bow_withString','l'],['crossbow_1handed','r'],['crossbow_2handed','r']],
  mage:[['staff','r'],['wand','r'],['staff','r']],rogue:[['dagger','r'],['axe_1handed','r'],['dagger','r']]};
const HERO_ITEMS=['axe_2handed','sword_1handed','sword_2handed','axe_1handed','shield_badge_color','bow_withString','crossbow_1handed','crossbow_2handed','staff','wand','dagger'];
function prepare(store,name,scene){
  merge(scene);scene.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(scene);
  store[name]={scene,scale:1.9/((box.max.y-box.min.y)||1.9)};
}
// One job per file, so the loading screen can show progress
export function modelJobs(get){
  const jobs=[];
  for(const file of ['Rig_Medium_General.glb','Rig_Medium_MovementBasic.glb'])jobs.push(async()=>{for(const c of (await get(file)).animations)clips[c.name]=c});
  for(const name of CHARS)jobs.push(async()=>prepare(models,name,(await get(`Skeleton_${name}.glb`)).scene));
  for(const name of ITEMS)jobs.push(async()=>{weapons[name]=(await get(`Skeleton_${name}.gltf`)).scene});
  for(const [key,name] of Object.entries(HEROES))jobs.push(async()=>prepare(heroes,key,(await get(`heroes/${name}.glb`)).scene));
  for(const name of HERO_ITEMS)jobs.push(async()=>{heroItems[name]=(await get(`heroes/${name}.gltf`)).scene});
  return jobs;
}
function weaponModel(c,v=0,tier=0){
  const [item,side]=ARMS[c][v],source=heroItems[item];
  if(!source)return null;
  const g=new THREE.Group(),w=source.clone(true),rarity=Math.max(0,tier-1),colour=rarity&&RAR[rarity][1];
  paint(w,0xffffff);g.add(w);g.userData.side=side;
  if(tier)w.traverse(o=>{if(o.isMesh)o.material=dye(tier,false,o.material.map)}); // upgraded weapons take the tier colour
  if(rarity){
    glow(g,colour,0,c=='ranger'?0:.8,0,.6+rarity*.3);
    if(rarity>1)glow(g,colour,0,.35,0,.8);
    if(rarity>2)for(let i=0;i<4;i++)glow(g,0xffe9a0,Math.cos(i*1.57)*.3,.3+i*.28,Math.sin(i*1.57)*.3,.25);
  }
  return g;
}
function hero(kind){
  const model=heroes[kind];
  if(!model||!clips.Idle_A)return null;
  const group=new THREE.Group(),skeletons=[],body=clone(model.scene,skeletons),hands={},u=group.userData;
  body.scale.setScalar(model.scale);group.add(body);paint(body,kind=='reaver'?0xff8468:0xffffff);shadow(group,1.2);
  if(kind=='reaver'){glow(group,0xff4a1c,0,1.1,0,2.4);const ember=part(group,RING,0xff4a1c,0,.06,0,.85,.85,1,1);ember.rotation.x=-Math.PI/2} // the Reaver smoulders
  body.traverse(o=>{if(/handslot.?r$/i.test(o.name))hands.r=o;if(/handslot.?l$/i.test(o.name))hands.l=o});
  group.addEventListener('removed',()=>skeletons.forEach(s=>s.dispose()));
  // cape, helmet and hat change colour with better armour
  const gear=[],head=[];body.traverse(o=>{if(o.isMesh&&GEAR_PART.test(o.name)){o.userData.start=o.material;gear.push(o)}if(o.name=='head')head.push(o)});
  const cap=(kind=='ranger'||kind=='rogue')&&head[0]?makeCap(kind):null;if(cap)head[0].add(cap);
  let capeColor=null,worn=0;
  u.wear=tier=>{worn=tier;for(const o of gear)o.material=tier?dye(tier,o.isSkinnedMesh):o.userData.start;if(cap){cap.visible=tier>0;if(tier)cap.children.forEach(o=>o.material=dye(tier))}
    if(capeColor!=null)for(const o of gear)if(/Cape/.test(o.name))o.material=capeDye(capeColor,o.isSkinnedMesh)};
  // a cape colour earned with achievements stays on over better armour
  u.cape=color=>{capeColor=color;u.wear(worn)};
  u.tint=color=>paint(body,color);
  const mixer=new THREE.AnimationMixer(body),actions={};
  const bone=re=>{let b=null;body.traverse(o=>{if(!b&&re.test(o.name))b=o});return b},upper=bone(/^upperarm.?r$/i),lower=bone(/^lowerarm.?r$/i),hand=bone(/^wrist.?r$/i);
  let waving=0,rest=null,carrying=false,stowed=0,arms=null;
  // while carrying, the weapon is put away and both arms are held out in front
  const holdOut=()=>{arms=arms||['r','l'].map(k=>[bone(new RegExp('^upperarm.?'+k+'$','i')),bone(new RegExp('^lowerarm.?'+k+'$','i')),bone(new RegExp('^wrist.?'+k+'$','i'))]);
    group.updateWorldMatrix(true,true);const q=group.getWorldQuaternion(new THREE.Quaternion()),way=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(q);rest=[];
    for(const[up,low,end]of arms)if(up&&low&&end){const side=Math.sign(group.worldToLocal(up.getWorldPosition(new THREE.Vector3())).x)||1;
      rest.push([up,up.quaternion.clone()],[low,low.quaternion.clone()]);aim(up,low,way(side*.25,-.45,.9));aim(low,end,way(-side*.12,.05,1))}};
  u.carry=on=>{if(!!on===carrying)return;carrying=!!on;if(!dead)play('PickUp',true,1.6);if(!on)stowed=.5};
  // turns a bone so it points a chosen way, whatever axes the rig uses
  const aim=(b,child,dir)=>{const from=child.getWorldPosition(new THREE.Vector3()).sub(b.getWorldPosition(new THREE.Vector3())).normalize(),turn=new THREE.Quaternion().setFromUnitVectors(from,dir.normalize()),parent=b.parent.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.premultiply(parent.clone().invert().multiply(turn).multiply(parent));b.updateWorldMatrix(false,true)};
  const raiseArm=t=>{if(!upper||!lower||!hand)return;group.updateWorldMatrix(true,true);rest=[[upper,upper.quaternion.clone()],[lower,lower.quaternion.clone()]];
    const q=group.getWorldQuaternion(new THREE.Quaternion()),side=Math.sign(group.worldToLocal(upper.getWorldPosition(new THREE.Vector3())).x)||-1,way=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(q);
    aim(upper,lower,way(side,.35,.2));aim(lower,hand,way(side*.1+Math.sin(t*11)*.55,1,.15))};
  u.emote=(name,seconds)=>{if(dead)return;waving=0;
    if(name=='wave'){play('Idle_A');waving=lock=seconds}
    else play(name=='hi'?'Jump_Full_Short':name=='joke'?'Use_Item':'Throw',true,name=='joke'?.9:1.3);
    if(name=='fight')setTimeout(()=>play('Throw',true,1.8),900)};
  let current,lock=0,dead=false,last=performance.now(),px=null,pz=null,held=[],acd=0,cast=0,hp=null;
  function play(clip,once,speed=1){
    if(!clips[clip])return;
    const next=actions[clip]||(actions[clip]=mixer.clipAction(clips[clip]));
    if(next===current&&!once)return;
    next.reset();next.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);next.clampWhenFinished=once;next.timeScale=speed;
    if(current&&current!==next)current.fadeOut(.1);
    next.fadeIn(.1).play();current=next;
    if(once)lock=clips[clip].duration/speed*.85;
  }
  // idle and running follow the model's own movement, wherever it is shown
  function tick(){
    const now=performance.now(),dt=Math.min(.05,(now-last)/1000);
    if(dt<.004)return;
    last=now;lock-=dt;
    const moving=px!==null&&Math.hypot(group.position.x-px,group.position.z-pz)/dt>.8;
    px=group.position.x;pz=group.position.z;
    if(!dead&&lock<=0)play(moving?(carrying?'Walking_A':'Running_A'):'Idle_A');
    stowed-=dt;for(const w of held)w.visible=!carrying&&stowed<=0;
    if(rest){for(const[b,q]of rest)b.quaternion.copy(q);rest=null}
    mixer.update(dt);
    if(waving>0){waving-=dt;raiseArm(waving)}
    else if(carrying&&!dead&&lock<=0)holdOut();
  }
  let driver=null;body.traverse(o=>{if(o.isSkinnedMesh&&!driver)driver=o});
  if(driver)driver.onBeforeRender=tick;
  if(ARMS[kind]){
    u.setWeapon=(v=0,tier=0)=>{
      held.forEach(w=>w.parent.remove(w));held=[];
      const main=weaponModel(kind,v,tier);
      if(main&&hands[main.userData.side]){hands[main.userData.side].add(main);held.push(main)}
      const off=kind=='knight'&&v<2?heroItems.shield_badge_color?.clone(true):kind=='rogue'?weaponModel(kind,v,tier):null;
      if(off&&hands.l){paint(off,0xffffff);if(tier&&kind=='knight')off.traverse(o=>{if(o.isMesh)o.material=dye(tier,false,o.material.map)});hands.l.add(off);held.push(off)}
    };
    u.setWeapon(0,0);
    // called each frame for players: attacks, spells, hits and falling
    u.hero=(m,p)=>{
      u.carry(p.carry);
      const rate=CL[p.c].rate,swing=Math.max(0,Math.min(1,p.acd/rate)),q=1-swing;
      m.rotation.z=0;m.position.y=0;
      if(p.down){if(!dead){dead=true;play('Death_A',true,1.3)}}
      else if(dead){dead=false;lock=0}
      if(!p.down){
        if((p.cast||0)>cast+.05)play('Use_Item',true,2);
        else if(p.acd>acd+.05)play(p.c=='ranger'?'Use_Item':'Throw',true,Math.min(3.5,(clips.Throw?.duration||1)/rate));
        else if(hp!==null&&hp-p.hp>p.mhp*.08&&lock<=0)play('Hit_A',true,1.6);
        if(p.cast>0&&p.ck=='nova')m.rotation.y+=p.cast*25;
        else if(swing>0){
          if(p.c=='knight')m.rotation.y+=(.5-q)*1.2;
          if(p.c=='reaver')m.rotation.y+=(.5-q)*2;
          if(p.c=='rogue')m.rotation.y+=(p.n%2?-.6:.6)*swing;
          if(p.c=='mage')m.position.y=.25*Math.sin(q*3.14);
        }
      }
      if(u.orb)u.orb.rotation.y=performance.now()/400;
      acd=p.acd;cast=p.cast||0;hp=p.hp;
    };
  }
  tick();play('Idle_A');
  return group;
}
hooks.hero=hero;
hooks.weapon=(c,v,r)=>ARMS[c]?weaponModel(c,v,r+1):null; // dropped loot shows the colour it will have when worn

// Mob type: model, weapon, off-hand and tint
const LOOK=[['Minion','Blade'],['Rogue','Blade'],['Warrior','Axe','Shield_Large_A'],['Mage','Staff'],['Rogue','Crossbow'],
  ['Minion','Blade',null,0x9dff8a],['Warrior','Axe',null,0x9fd8ff],['Mage','Staff',null,0x5fd8d0],['Rogue','Blade',null,0xff8a5a]];
const BOSS={knight:['Warrior','Axe','Shield_Large_A'],mage:['Mage','Staff'],ranger:['Rogue','Crossbow'],rogue:['Rogue','Blade','Blade']};

function build(e,boss){
  const [name,right,left,tint=0xffffff]=e.boss?[BOSS[boss.c[0]][0],BOSS[boss.c[0]][1],BOSS[boss.c[0]][2],boss.col|0x808080]:LOOK[e.k];
  const {scene,scale}=models[name],group=new THREE.Group(),skeletons=[],body=clone(scene,skeletons);
  body.scale.setScalar(scale);group.add(body);
  const hands={};
  body.traverse(o=>{if(/handslot.?r$/i.test(o.name))hands.r=o;if(/handslot.?l$/i.test(o.name))hands.l=o});
  for(const [side,item] of [['r',right],['l',left]])if(item&&hands[side])hands[side].add(weapons[item].clone(true));
  paint(body,tint);
  // free bone textures when the enemy leaves the scene
  group.addEventListener('removed',()=>skeletons.forEach(s=>s.dispose()));
  const mixer=new THREE.AnimationMixer(body),actions={};
  let current,lock=0,hp=e.hp;
  function play(clip,once,speed=1){
    if(!clips[clip])return;
    const next=actions[clip]||(actions[clip]=mixer.clipAction(clips[clip]));
    if(next===current&&!once)return;
    next.reset();next.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);next.clampWhenFinished=once;next.timeScale=speed;
    if(current&&current!==next)current.fadeOut(.12);
    next.fadeIn(.12).play();current=next;
    if(once)lock=clips[clip].duration/speed*.8;
  }
  shadow(group,1.3);
  group.scale.setScalar(e.boss?2.2:MOB[e.k].s*(e.elite?1.5:1));
  if(e.elite){label(group,e.elite,2.9);glow(group,0xffd21a,0,.4,0,2.2)}
  if(e.boss)glow(group,boss.col,0,1,-.3,3.2);
  const u=group.userData;
  u.skel=true;u.bar=part(group,BOX,0xff5470,0,2.4,0,1,.08,.08,1);
  u.update=(m,enemy,dt,focus)=>{
    const moved=Math.hypot(m.position.x-(u.px??m.position.x),m.position.z-(u.pz??m.position.z))>.004;
    m.position.y=0;u.px=m.position.x;u.pz=m.position.z;lock-=dt;
    // skip animation work for enemies well off screen
    if(focus&&Math.hypot(m.position.x-focus.position.x,m.position.z-focus.position.z)>26)return;
    if(enemy.atk&&!u.attacking)play('Throw',true,1.8);
    else if(enemy.hp<hp&&lock<=0)play('Hit_A',true,1.6);
    else if(lock<=0)play(moved?(!e.boss&&MOB[e.k].sp>4?'Running_A':'Walking_A'):'Idle_A');
    u.attacking=enemy.atk;hp=enemy.hp;
    mixer.update(dt);
  };
  u.die=m=>{
    if(AN.length>190)return false;
    u.bar.visible=false;play('Death_A',true,1.3);
    anim(m,1.4,(o,q,dt)=>{mixer.update(dt);if(q>.7)o.position.y-=dt*1.5});
    return true;
  };
  play('Spawn_Ground',true,1.6);
  return group;
}
export function skeletonMesh(e,bosses){
  if(!models.Minion||!weapons.Blade||!clips.Idle_A)return null;
  try{return build(e,e.boss?bosses[e.boss]:null)}catch(err){console.warn('Skeleton model failed',err);return null}
}
