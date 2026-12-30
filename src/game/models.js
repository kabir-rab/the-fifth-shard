// Animated heroes, townsfolk and skeletons from KayKit packs (CC0, www.kaylousberg.com).
// Until the files load, or if anything fails, the game keeps its code-built monsters.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MOB,CL,RAR,WEAR,ROLES,BK,baseOf} from './data.js';
import {STYLES,HAIR,SKIN,BEARDS,EYES,OUTFIT,clean} from './looks.js';
import {REGALIA,HALO,PLATE} from './regalia.js';
import {HEADGEAR,CROWN,HEAD_Y} from './headgear.js';
import {CAPES} from './achievements.js';
import {crestFor,paintCape,CLOTH} from './crests.js';
import {AN,anim,glow,label,part,shadow,tex,BOX,RING,hooks} from './render.js';
import {SETS} from './sets.js';
import './setgear.js';

const clips={},models={},weapons={},materials={},heroes={},heroItems={};
const CHARS=['Minion','Warrior','Rogue','Mage'],ITEMS=['Blade','Axe','Staff','Crossbow','Shield_Large_A'];

const GEAR_PART=/Cape|Helmet|Hat/,HAT_PART=/Helmet|Hat/,HEAD_PART=/_Head$/,dyes={};
const capes={},capeDye=(color,skinning)=>capes[color+','+!!skinning]||(capes[color+','+!!skinning]=new THREE.MeshLambertMaterial({color,emissive:color,emissiveIntensity:.18,skinning:!!skinning}));
// Flat, lit colour for upgraded gear. Legendary shines brightest
function dye(tier,skinning,map){
  const key=tier+','+!!skinning+','+(map?map.uuid:'');
  return dyes[key]||(dyes[key]=new THREE.MeshLambertMaterial({color:map?0xffffff:WEAR[tier],map:map||null,emissive:new THREE.Color(WEAR[tier]).multiplyScalar(map?(tier>3?.6:.45):(tier>3?.4:.2)),skinning:!!skinning}));
}
// Headgear the packs don't have: seen once a helmet is worn, in its rarity's colour
const GEOMETRY={sphere:THREE.SphereGeometry,cone:THREE.ConeGeometry,cylinder:THREE.CylinderGeometry,box:THREE.BoxGeometry};
const worked={};
const cloth2=tier=>worked[tier]||(worked[tier]=new THREE.MeshLambertMaterial({color:WEAR[tier],emissive:new THREE.Color(WEAR[tier]).multiplyScalar(tier>3?.4:.2),side:THREE.DoubleSide}));
function makeHead(list){
  const g=new THREE.Group();
  for(const[shape,args,at,turn,stretch]of list){const o=new THREE.Mesh(new GEOMETRY[shape](...args),cloth2(1));o.position.set(...at);o.rotation.set(...turn);o.scale.set(...stretch);o.userData.metal=true;g.add(o)}
  g.visible=false;return g;
}
// A helmet as it looks in the bag: the class's own hat where the model has one, and its added pieces
function headItem(kind,rarity){
  kind=baseOf(kind);
  const model=heroes[kind=='showoff'?'knight':kind];if(!model)return null;
  const tier=(rarity|0)+1,all=new THREE.Group(),held=new THREE.Group();
  if(kind!='showoff'){model.scene.updateMatrixWorld(true);model.scene.traverse(o=>{if(o.isMesh&&HAT_PART.test(o.name)){
    const geo=o.geometry.clone();if(!o.isSkinnedMesh)geo.applyMatrix4(o.matrixWorld);all.add(new THREE.Mesh(geo,dye(tier,false)))}})}
  const list=kind=='showoff'?CROWN:HEADGEAR[kind];
  if(list){const extra=makeHead(list);extra.visible=true;extra.position.y=HEAD_Y;extra.children.forEach(o=>o.material=cloth2(tier));all.add(extra)}
  const box=new THREE.Box3().setFromObject(all);if(box.isEmpty())return null;
  const size=box.getSize(new THREE.Vector3()),mid=box.getCenter(new THREE.Vector3()),k=1.15/Math.max(size.x,size.y);
  all.position.copy(mid).multiplyScalar(-k);all.scale.setScalar(k);held.add(all);held.rotation.set(.12,.5,0);return held;
}

// Join the body parts that share a texture, so each skeleton costs only a few draw calls
function merge(scene,heads){
  const groups=new Map();
  scene.traverse(o=>{if(o.isSkinnedMesh){const k=o.material.uuid+(GEAR_PART.test(o.name)||heads&&HEAD_PART.test(o.name)?'|'+o.name:''); // gear stays separate so it can be recoloured, heroes keep their heads separate to be swapped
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
    if(!o.isMesh||o.userData.metal)return;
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
const ARMS={showoff:[['sword_2handed','r']],reaver:[['axe_2handed','r'],['axe_1handed','r'],['sword_2handed','r']],knight:[['sword_1handed','r'],['axe_1handed','r'],['sword_2handed','r']],ranger:[['bow_withString','l'],['crossbow_1handed','r'],['crossbow_2handed','r']],
  mage:[['staff','r'],['wand','r'],['staff','r']],rogue:[['dagger','r'],['axe_1handed','r'],['dagger','r']]};
const HERO_ITEMS=['axe_2handed','sword_1handed','sword_2handed','axe_1handed','shield_badge_color','bow_withString','crossbow_1handed','crossbow_2handed','staff','wand','dagger'];
function prepare(store,name,scene){
  merge(scene,store===heroes);scene.updateMatrixWorld(true);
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
// ---------- The player's own face on any class outfit ----------
// Colour sheets are 8 by 4 swatches, each a light-to-dark gradient. Dyeing a swatch keeps its shading.
const dyed={},faces={},SHEET=256; // small on purpose: every new combination keeps its own sheet

const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function recolour(map,key,swatches,tint){
  if(dyed[key])return dyed[key];
  const cv=document.createElement('canvas');cv.width=cv.height=SHEET;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(map.image,0,0,SHEET,SHEET);
  const image=x.getImageData(0,0,SHEET,SHEET),d=image.data,w=SHEET/8,h=SHEET/4,lum=i=>(d[i]+d[i+1]+d[i+2])/3;
  const each=(c,r,fn)=>{for(let y=r*h;y<(r+1)*h;y++)for(let i=(y*SHEET+c*w)*4,end=i+w*4;i<end;i+=4)fn(i)};
  for(const[[c,r],colour]of swatches){let sum=0;each(c,r,i=>sum+=lum(i));const mean=sum/(w*h)||1,to=rgb(colour);
    each(c,r,i=>{const k=lum(i)/mean;d[i]=to[0]*k;d[i+1]=to[1]*k;d[i+2]=to[2]*k})} // the array clamps to 0..255
  if(tint){const by=rgb(tint.colour);for(let y=0;y<SHEET;y++)for(let px=0;px<SHEET;px++){if(tint.skip.some(([c,r])=>(px/w|0)==c&&(y/h|0)==r))continue;const i=(y*SHEET+px)*4;for(let j=0;j<3;j++)d[i+j]*=by[j]/255}}
  x.putImageData(image,0,0);
  const t=new THREE.CanvasTexture(cv);t.flipY=map.flipY;t.encoding=THREE.LinearEncoding;t.wrapS=map.wrapS;t.wrapT=map.wrapT;t.magFilter=map.magFilter;t.minFilter=map.minFilter;
  return dyed[key]=new THREE.MeshLambertMaterial({map:t,skinning:true});
}
const skinnedIn=(root,re)=>{let found=null;root.traverse(o=>{if(!found&&o.isSkinnedMesh&&(!re||re.test(o.name)))found=o});return found};
// Some of a head's triangles, chosen by which swatch they use and where they are
function cut(geo,key,keep){
  if(faces[key])return faces[key];
  const uv=geo.attributes.uv,p=geo.attributes.position,ix=geo.index,index=[];
  for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)],mean=get=>(get(t[0])+get(t[1])+get(t[2]))/3;
    const c=mean(n=>uv.getX(n))*8|0,r=mean(n=>uv.getY(n))*4|0;
    if(keep(c,r,mean(n=>p.getY(n)),mean(n=>p.getZ(n))))index.push(...t)}
  const g=new THREE.BufferGeometry();for(const name in geo.attributes)g.setAttribute(name,geo.attributes[name]);g.setIndex(index);
  return faces[key]=g;
}
const HAIRY=(c,r)=>c==1&&r==0,RING_AT=(c,r)=>c==3&&r==0,LOW=(y,z)=>y<1.5&&z>-.02,BROW=(y,z)=>y>1.55&&y<1.79&&z>.33;
// Swaps the class's own head for the player's, and dyes the clothes and skin
function wearFace(body,kind,face,skeletons){
  const bones={};body.traverse(o=>{if(o.isBone)bones[o.name]=o});
  const own=skinnedIn(body,HEAD_PART),any=skinnedIn(body),o=OUTFIT[kind];
  const[style,hair,skin,beard,eyes,ring]=face,head=STYLES[style][1];
  if(!own||!any?.material.map||!heroes[head])return;
  const sheet=any.material.map,dress=recolour(sheet,['body',kind,skin].join(),[...[[0,0],...(o.skin||[])].map(c=>[c,SKIN[skin]]),...(o.cells||[]).map(c=>[c,o.cloth])],o.tint&&{colour:o.tint,skip:[[0,0]]});
  body.traverse(m=>{if(m.isSkinnedMesh)m.userData.base=dress});
  const add=(source,key,keep)=>{const from=heroes[source]&&skinnedIn(heroes[source].scene,HEAD_PART);if(!from?.material.map)return;
    const mat=recolour(from.material.map,['head',source,hair,skin,eyes].join(),[[[0,0],SKIN[skin]],[[1,0],HAIR[hair]],[[2,0],EYES[eyes]]]);
    const mesh=new THREE.SkinnedMesh(cut(from.geometry,source+':'+key,keep),mat);mesh.name='face';mesh.userData.base=mat;
    mesh.position.copy(from.position);mesh.quaternion.copy(from.quaternion);mesh.scale.copy(from.scale);own.parent.add(mesh);
    const s=new THREE.Skeleton(from.skeleton.bones.map(b=>bones[b.name]),from.skeleton.boneInverses);skeletons.push(s);mesh.bind(s,from.bindMatrix)};
  const helmet=kind=='knight',bearded=head=='ranger'||head=='barbarian',earred=head=='rogue';
  // facial hair and the earring are choices of their own; under a helmet only the eyebrows show
  add(head,helmet?'helmet':'head',(c,r,y,z)=>!(bearded&&HAIRY(c,r)&&LOW(y,z))&&!(earred&&RING_AT(c,r))&&!(helmet&&HAIRY(c,r)&&!BROW(y,z)));
  if(BEARDS[beard][1])add(BEARDS[beard][1],'beard',(c,r,y,z)=>HAIRY(c,r)&&LOW(y,z));
  if(ring)add('rogue','ring',RING_AT);
  own.parent.remove(own);
}
// A set weapon is one glowing colour
const blazes={},blaze=colour=>blazes[colour]||(blazes[colour]=new THREE.MeshLambertMaterial({color:colour,emissive:new THREE.Color(colour).multiplyScalar(.7)}));
const aura=(g,c,colour)=>{for(const[y,s]of[[c=='ranger'?0:.8,1.5],[.35,1.1],[1.1,.8]])glow(g,colour,0,y,0,s)};
function weaponModel(c,v=0,tier=0,set){
  const [item,side]=ARMS[c][v],source=heroItems[item];
  if(!source)return null;
  const g=new THREE.Group(),w=source.clone(true),rarity=set?0:Math.max(0,tier-1),colour=rarity&&RAR[rarity][1];
  paint(w,0xffffff);g.add(w);g.userData.side=side;
  if(tier)w.traverse(o=>{if(o.isMesh)o.material=dye(tier,false,o.material.map)}); // upgraded weapons take the tier colour
  if(set){w.traverse(o=>{if(o.isMesh)o.material=blaze(SETS[set].col)});aura(g,c,SETS[set].col)}
  if(rarity){
    glow(g,colour,0,c=='ranger'?0:.8,0,.6+rarity*.3);
    if(rarity>1)glow(g,colour,0,.35,0,.8);
    if(rarity>2)for(let i=0;i<4;i++)glow(g,0xffe9a0,Math.cos(i*1.57)*.3,.3+i*.28,Math.sin(i*1.57)*.3,.25);
  }
  return g;
}
// ---------- Capes with a crest ----------
// The cape is given flat coordinates seen from behind, so one picture covers it and still moves with its bones
const flat={},cloths={};
function flatCape(geo){
  if(flat[geo.uuid])return flat[geo.uuid];
  const p=geo.attributes.position,g=new THREE.BufferGeometry(),uv=new Float32Array(p.count*2);
  let left=1e9,right=-1e9,low=1e9,high=-1e9;
  for(let i=0;i<p.count;i++){left=Math.min(left,p.getX(i));right=Math.max(right,p.getX(i));low=Math.min(low,p.getY(i));high=Math.max(high,p.getY(i))}
  for(let i=0;i<p.count;i++){uv[i*2]=(right-p.getX(i))/(right-left||1);uv[i*2+1]=(p.getY(i)-low)/(high-low||1)}
  for(const name in geo.attributes)g.setAttribute(name,geo.attributes[name]);
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(geo.index);
  return flat[geo.uuid]=flat[g.uuid]=g;
}
function cloth(crest,colour,skinning){
  const key=[crest,colour,!!skinning].join();
  if(cloths[key])return cloths[key];
  const map=tex(CLOTH.w,256,x=>{x.save();x.scale(1,256/CLOTH.h);paintCape(x,crest,colour);x.restore()},true);
  return cloths[key]=new THREE.MeshLambertMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.22,skinning:!!skinning});
}
const css=n=>'#'+n.toString(16).padStart(6,'0');

// ---------- The Paragon's armour ----------
let shapes=null;const metals={};
const shape=name=>(shapes||(shapes={ball:new THREE.SphereGeometry(.5,12,9),cone:new THREE.ConeGeometry(.5,1,7),box:new THREE.BoxGeometry(1,1,1),
  gem:new THREE.OctahedronGeometry(.5),band:new THREE.CylinderGeometry(.5,.5,1,18,1,true)}))[name];
const metal=(colour,shine)=>metals[colour+','+shine]||(metals[colour+','+shine]=new THREE.MeshLambertMaterial({color:colour,emissive:new THREE.Color(colour).multiplyScalar(shine*.6),side:THREE.DoubleSide}));
function piece(kind,colour,size,shine){const m=new THREE.Mesh(shape(kind),metal(colour,shine));m.userData.metal=true;m.scale.set(...size);return m}
// Pieces are placed on the model as it stands, then handed to their bone so they move with it
function crown(body,scale){
  const bones={};body.traverse(o=>{if(o.isBone)bones[o.name.toLowerCase().replace(/[^a-z]/g,'')]=o});
  body.updateMatrixWorld(true);
  for(const[bone,kind,colour,at,size,turn,shine]of REGALIA){
    const m=piece(kind,colour,size,shine);m.position.set(...at);m.rotation.set(...turn);body.add(m);m.updateMatrixWorld(true);
    bones[bone]?.attach(m);
  }
}
// A boss's own weapon or shield, which a boss hero carries until it changes weapon design
function bossItem(name,tier,tint){
  if(!weapons[name])return null;
  const g=new THREE.Group(),w=weapons[name].clone(true);paint(w,tint);g.add(w);g.userData.side='r';
  if(tier)w.traverse(o=>{if(o.isMesh)o.material=dye(tier,false,o.material.map)});
  if(tier>2)glow(g,RAR[tier-1][1],0,.8,0,.6+(tier-1)*.3);
  return g;
}
function hero(kind,face){
  // A boss hero is its boss's skeleton, tint, weapons and glow at hero size, fighting as its base class
  const boss=CL[kind]?.bossHero?BK[CL[kind].n]:null,[look,right,left]=boss?BOSS[boss.c[0]]:[],tint=boss&&(boss.col|0x808080);
  const master=kind=='showoff',model=boss?models[look]:heroes[master?'knight':kind];
  if(!model||!clips.Idle_A)return null;
  const group=new THREE.Group(),skeletons=[],body=clone(model.scene,skeletons),hands={},u=group.userData;
  const mine=clean(face)&&OUTFIT[kind]; // players have a face of their own; townsfolk keep the model's
  if(mine)wearFace(body,kind,face,skeletons);
  body.scale.setScalar(model.scale);group.add(body);paint(body,boss?tint:kind=='reaver'&&!mine?0xff8468:0xffffff);shadow(group,1.2);
  if(boss)glow(group,boss.col,0,1,-.3,2.6);
  if(master){body.traverse(o=>{if(/Helmet/.test(o.name))o.visible=false});crown(body)}
  // Set pieces can go on at any moment, so remember where each bone stands before it first moves
  body.updateMatrixWorld(true);
  const stand={},root=new THREE.Matrix4().copy(body.matrixWorld).invert();
  body.traverse(o=>{if(o.isBone){const k=o.name.toLowerCase().replace(/[^a-z]/g,'');stand[k]=[o,new THREE.Matrix4().multiplyMatrices(root,o.matrixWorld).invert()]}});
  u.unit=model.scale;
  u.attach=(name,mesh)=>{const[bone,back]=stand[name]||[];if(bone){mesh.applyMatrix4(back);bone.add(mesh)}else body.add(mesh)};
  const glowRings={},glowRing=c=>glowRings[c]||(glowRings[c]=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,opacity:.85}));
  if(kind=='reaver'){glow(group,0xff4a1c,0,1.1,0,2.4);const ember=part(group,RING,0xff4a1c,0,.06,0,.85,.85,1,1);ember.rotation.x=-Math.PI/2} // the Reaver smoulders
  body.traverse(o=>{if(/handslot.?r$/i.test(o.name))hands.r=o;if(/handslot.?l$/i.test(o.name))hands.l=o});
  group.addEventListener('removed',()=>skeletons.forEach(s=>s.dispose()));
  // the cape changes colour with better armour, the helmet or hat with a better helmet
  const gear=[],hats=[],head=[];body.traverse(o=>{if(o.isMesh&&GEAR_PART.test(o.name)){o.userData.start=o.material;(HAT_PART.test(o.name)?hats:gear).push(o)}if(o.name=='head')head.push(o)});
  const cap=HEADGEAR[kind]&&head[0]?makeHead(HEADGEAR[kind]):null;if(cap)head[0].add(cap);
  let capeColor=master?PLATE.cape:null,worn=0,helmed=0,dark=null,form=master?'knight':kind,halo=null;
  if(master){
    halo=new THREE.Group();halo.position.set(...HALO.at.map(n=>n*model.scale));group.add(halo);
    HALO.angles.forEach((a,i)=>{const id=ROLES[i],m=piece('gem',CL[id].col,HALO.size,1);m.position.set(Math.sin(a)*HALO.radius*model.scale,Math.cos(a)*HALO.radius*model.scale,0);m.rotation.z=-a;m.userData.role=id;halo.add(m)});
    glow(group,0xffc21f,0,1.1,-.25,2.6);
    const ground=part(group,RING,CL.knight.col,0,.06,0,1,1,1,1);ground.rotation.x=-Math.PI/2;group.userData.ground=ground;
  }
  u.hasCape=gear.length>0;
  u.wear=(tier,helm=helmed)=>{worn=tier;helmed=helm;for(const o of gear)o.material=tier?dye(tier,o.isSkinnedMesh):o.userData.start;
    for(const o of hats)o.material=helm?dye(helm,o.isSkinnedMesh):o.userData.start;if(cap){cap.visible=helm>0;if(helm)cap.children.forEach(o=>o.material=cloth2(helm))}
    // a set helm turns the hat to the set's dark metal; the Reaver's set brings horns of its own
    if(dark!=null&&!master){for(const o of hats)o.material=capeDye(dark,o.isSkinnedMesh);if(cap){cap.visible=kind!='reaver'&&!plain;cap.children.forEach(o=>o.material=capeDye(dark,false))}}
    for(const o of gear)if(/Cape/.test(o.name)){
      if(!mine){if(capeColor!=null)o.material=capeDye(capeColor,o.isSkinnedMesh);continue}
      // a player's cape always carries a crest: the one for its colour, or their class's on the cape as worn
      const earned=Math.max(0,CAPES.findIndex(c=>c[1]===capeColor)),own=capeColor??(tier?WEAR[tier]:null);
      o.geometry=flatCape(o.geometry);o.material=cloth(crestFor(kind,earned),own==null?mine.cloth:typeof own=='number'?css(own):own,o.isSkinnedMesh)}};
  u.setHat=colour=>{if(colour===dark)return;dark=colour;u.wear(worn)};
  // a cape colour earned with achievements stays on over better armour
  u.cape=color=>{capeColor=color??(master?PLATE.cape:null);u.wear(worn)};
  if(mine||master)u.wear(0);
  // the master takes another class's shape: its weapons, its way of attacking and its shard shines brightest
  u.form=()=>form;
  u.setForm=id=>{if(!master||!ARMS[id])return;form=id;
    for(const m of halo.children){const on=m.userData.role==id;m.scale.set(...HALO.size.map(n=>n*(on?1.7:1)))}
    if(u.ground)u.ground.material=glowRing(CL[id].col)};
  u.tint=color=>paint(body,color);
  const mixer=new THREE.AnimationMixer(body),actions={};
  const bone=re=>{let b=null;body.traverse(o=>{if(!b&&re.test(o.name))b=o});return b},upper=bone(/^upperarm.?r$/i),lower=bone(/^lowerarm.?r$/i),hand=bone(/^wrist.?r$/i);
  let waving=0,rest=null,carrying=false,stowed=0,arms=null,plain=false;
  // just the person: no hat, cape or weapon (the hero creator)
  u.plain=()=>{plain=true;body.traverse(o=>{if(o.isMesh&&/Cape|Helmet|Hat|Quiver/.test(o.name))o.visible=false});if(cap)cap.visible=false};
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
    if(halo)halo.children.forEach((m,i)=>{m.position.z=Math.sin(now/520+i*1.3)*.07;m.rotation.y+=dt*1.6});
    // where it stands in the world: a villager is carried along by the group around it, not by its own position
    const at=group.matrixWorld.elements,moving=px!==null&&Math.hypot(at[12]-px,at[14]-pz)/dt>.8;
    px=at[12];pz=at[14];
    if(!dead&&lock<=0)play(moving?(carrying||u.stroll?'Walking_A':'Running_A'):'Idle_A',false,moving&&u.stroll?1.4:1);
    stowed-=dt;for(const w of held)w.visible=!plain&&!carrying&&stowed<=0;
    if(rest){for(const[b,q]of rest)b.quaternion.copy(q);rest=null}
    mixer.update(dt);
    if(waving>0){waving-=dt;raiseArm(waving)}
    else if(carrying&&!dead&&lock<=0)holdOut();
  }
  let driver=null;body.traverse(o=>{if(o.isSkinnedMesh&&!driver)driver=o});
  if(driver)driver.onBeforeRender=tick;
  const style=boss?baseOf(kind):kind;
  if(ARMS[style]){
    u.setWeapon=(v=0,tier=0,set)=>{
      held.forEach(w=>w.parent.remove(w));held=[];
      const kind=boss?style:form,main=boss&&!v&&!set&&bossItem(right,tier,tint)||weaponModel(kind,ARMS[kind][v]?v:0,tier,set);
      if(main&&hands[main.userData.side]){hands[main.userData.side].add(main);held.push(main)}
      const shield=boss&&left&&weapons[left];
      const off=kind=='knight'&&v<2?(shield||heroItems.shield_badge_color)?.clone(true):kind=='rogue'?boss&&!v&&!set&&bossItem(left,tier,tint)||weaponModel(kind,v,tier,set):null;
      if(off&&hands.l){paint(off,boss&&(kind=='knight'?shield:!v&&!set)?tint:0xffffff);if(tier&&kind=='knight')off.traverse(o=>{if(o.isMesh)o.material=dye(tier,false,o.material.map)});hands.l.add(off);held.push(off)}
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
hooks.head=headItem;
hooks.weapon=(c,v,r,set)=>ARMS[baseOf(c)]?weaponModel(baseOf(c),v,r+1,set&&baseOf(set)):null; // dropped loot shows the colour it will have when worn

// Mob type: model, weapon, off-hand and tint
const LOOK=[['Minion','Blade'],['Rogue','Blade'],['Warrior','Axe','Shield_Large_A'],['Mage','Staff'],['Rogue','Crossbow'],
  ['Minion','Blade',null,0x9dff8a],['Warrior','Axe',null,0x9fd8ff],['Mage','Staff',null,0x5fd8d0],['Rogue','Blade',null,0xff8a5a]];
const BOSS={knight:['Warrior','Axe','Shield_Large_A'],mage:['Mage','Staff'],ranger:['Rogue','Crossbow'],rogue:['Rogue','Blade','Blade']};

function build(e,boss){
  const [name,right,left,tint=0xffffff]=e.boss?[BOSS[boss.c[0]][0],BOSS[boss.c[0]][1],BOSS[boss.c[0]][2],boss.col|0x808080]:MOB[e.k].skel||LOOK[e.k];
  const {scene,scale}=models[name],group=new THREE.Group(),skeletons=[],body=clone(scene,skeletons);
  body.scale.setScalar(scale);group.add(body);
  const hands={};
  body.traverse(o=>{if(/handslot.?r$/i.test(o.name))hands.r=o;if(/handslot.?l$/i.test(o.name))hands.l=o});
  for(const [side,item] of [['r',right],['l',left]])if(item&&weapons[item]&&hands[side])hands[side].add(weapons[item].clone(true));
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
    if(focus&&Math.hypot(m.position.x-focus.position.x,m.position.z-focus.position.z)>34)return;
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
  if(!models.Minion||!weapons.Blade||!clips.Idle_A||!e.boss&&MOB[e.k].shape)return null;
  try{return build(e,e.boss?bosses[e.boss]:null)}catch(err){console.warn('Skeleton model failed',err);return null}
}
