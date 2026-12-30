import * as THREE from 'three';
import {VER,$,rnd,pick,clamp,dist,esc,load,save,CL,MOB,BOSSES,RAR,GEAR,BK,MAPS,EXTRA,unlocked,reward,REWARD_TEXT,WEAR,gearTiers,gearOf,baseOf} from './data.js';
import {SETS} from './sets.js';
import {MATS} from './inventory.js';
import {drawEmblem} from '../ui/emblem.js';
// ---------- 3D ----------
const cfg={q:'auto',nums:true,petTalk:false,petTag:true,...load('cfg',{})},LEVELS={auto:[1.5,1],low:[.75,.35],medium:[1.15,.7],high:[2,1]};
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:(navigator.deviceMemory||4)>2,powerPreference:'high-performance'});
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(48,1,.1,120);
S.background=new THREE.Color(0x120d24);S.fog=new THREE.Fog(0x120d24,24,55);
S.add(new THREE.HemisphereLight(0xcfc4ff,0x302040,.85));const sun=new THREE.DirectionalLight(0xffd2a8,.7);sun.position.set(5,10,4);S.add(sun);
let maxPR=1.5;const size=()=>{R.setPixelRatio(Math.min(devicePixelRatio,maxPR));R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=size;size();
const G3=(n,...a)=>new THREE[n+'Geometry'](...a);
const BOX=G3('Box',1,1,1),SPH=G3('Sphere',.5,14,10),CYL=G3('Cylinder',.5,.5,1,12),CONE=G3('Cone',.5,1,10),FLAT=G3('Cylinder',.5,.5,1,4),TOR=G3('Torus',.5,.07,6,24),ARC=G3('Torus',.5,.06,6,20,Math.PI),RING=G3('Ring',.85,1,32),OCT=G3('Octahedron',.5,0),DISC=G3('Circle',.5,20);
const BODY=new THREE.LatheGeometry([[0,0],[.42,0],[.3,.35],[.4,.75],[.22,1],[0,1]].map(p=>new THREE.Vector2(...p)),14),ROBE=new THREE.LatheGeometry([[0,.1],[.55,0],[.35,.5],[.3,1],[0,1.1]].map(p=>new THREE.Vector2(...p)),14);
const mats={},mat=(c,glow)=>mats[c+'_'+glow]||(mats[c+'_'+glow]=glow?new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}):new THREE.MeshPhongMaterial({color:c,shininess:30}));
function part(p,g,c,x,y,z,sx,sy,sz,glow){const m=new THREE.Mesh(g,mat(c,glow));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m}
// Merge many parts into one smooth vertex-coloured mesh (one draw call)
const PH=new THREE.MeshPhongMaterial({vertexColors:true,shininess:45,specular:0x444466}),LIT=new THREE.MeshBasicMaterial({vertexColors:true}),cache={},dummy=new THREE.Object3D(),col=new THREE.Color();
function bake(key,list,m=PH){if(!cache[key]){const P=[],N=[],C=[];for(const [g,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0] of list()){const q=g.index?g.toNonIndexed():g.clone();dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();q.applyMatrix4(dummy.matrix);col.set(c);const a=q.attributes;for(let i=0;i<a.position.count;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));C.push(col.r,col.g,col.b)}}
 const b=cache[key]=new THREE.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([n,v])=>b.setAttribute(n,new THREE.Float32BufferAttribute(v,3)))}
 return new THREE.Mesh(cache[key],m)}
const repaint=[];function tex(w,h,draw,keep){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});draw(x);const t=new THREE.CanvasTexture(c);if(keep)repaint.push(()=>{x.clearRect(0,0,w,h);draw(x);t.needsUpdate=true});return t}
const restore=()=>repaint.forEach(f=>f());document.addEventListener('visibilitychange',()=>{if(!document.hidden)restore()});$('#c').addEventListener('webglcontextrestored',()=>setTimeout(restore));
// Floor and glow are plain pixel data, so the phone cannot wipe them
function dataTex(n,px){const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const[v,a]=px(x,y),i=(y*n+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=a}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const soft=dataTex(64,(x,y)=>[255,Math.max(0,1-Math.hypot(x-31.5,y-31.5)/32)*255]),glows={};
function glow(p,c,x,y,z,s){const m=glows[c]||(glows[c]=new THREE.SpriteMaterial({map:soft,color:c,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.75,visible:cfg.q!='low'}));const o=new THREE.Sprite(m);o.position.set(x,y,z);o.scale.set(s,s,1);p.add(o);return o}
function label(p,text,y,title,color,kind){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(256,64,x=>{let size=32;const head=title?title+' ':'',fit=()=>{x.font='bold '+size+'px sans-serif';return x.measureText(head+text).width};const badge=kind?40:0;while(fit()>246-badge&&size>18)size-=2;
 x.textAlign='left';x.lineWidth=6;let at=128-(x.measureText(head+text).width-badge)/2;if(kind)drawEmblem(x,kind,at-22,42-size*.34,17);x.lineWidth=6;x.strokeStyle='#000';for(const[s,c]of[[head,color],[text,'#fff']]){if(!s)continue;x.strokeText(s,at,42);x.fillStyle=c;x.fillText(s,at,42);at+=x.measureText(s).width}},true),depthTest:false}));o.position.y=y;o.scale.set(2.4,.6,1);p.add(o)}
const shadowMat=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false});
function shadow(p,s){const m=new THREE.Mesh(DISC,shadowMat);m.rotation.x=-Math.PI/2;m.position.y=.03;m.scale.set(s,s,1);p.add(m)}
const floor=new THREE.Mesh(G3('Plane',46,46),new THREE.MeshPhongMaterial({color:0x3b3352,shininess:8,map:dataTex(256,(x,y)=>{const row=y>>6,u=(x+(row%2)*32)%256,i=u>>6,edge=Math.min(u%64,63-u%64,y%64,63-y%64);return[edge<3?119:188+((i*37+row*53)%7)*9-((x*13+y*7)%31<2?30:0),255]})}));
floor.rotation.x=-Math.PI/2;S.add(floor);floor.material.map.wrapS=floor.material.map.wrapT=THREE.RepeatWrapping;floor.material.map.repeat.set(6,6);
const crypt=new THREE.Group();S.add(crypt);
crypt.add(bake('props',()=>{const l=[];for(let i=0;i<60;i++){const a=i*2.4,d=14+(i*7%9),x=Math.cos(a)*d,z=Math.sin(a)*d,s=.2+(i%4)*.09;l.push([OCT,i%5?0x6b6288:0xd8d0bc,x,s*.3,z,s*1.4,s,s,i,a,0])}for(let i=-22;i<=22;i+=5.5)for(const [x,z] of [[i,-23],[i,23],[-23,i],[23,i]])l.push([CYL,0x625580,x,1.3,z,1,2.6,1],[CYL,0x8c7cb0,x,.2,z,1.5,.4,1.5],[CYL,0x8c7cb0,x,2.65,z,1.4,.3,1.4]);return l}));
const flames=[];
for(let i=-22;i<=22;i+=5.5)for(const [x,z] of [[i,-23],[i,23],[-23,i],[23,i]]){const f=part(crypt,CONE,0xffb03a,x,3.3,z,.6,1.1,.6,1);glow(crypt,0xff7a20,x,3.2,z,3);flames.push(f)}
const WN={reaver:['Great axe','Splitter','Greatsword'],knight:['Longsword','War axe','Maul'],ranger:['Longbow','Recurve bow','Crossbow'],mage:['Orb staff','Moon staff','Crystal staff'],rogue:['Daggers','Sickles','Claws']};
// Weapons: grip at origin, pointing up. h = handle parts, e = edge parts (glow when rare or better)
const hooks={};
// set is the class of a set weapon, which glows in the set's colour
function weapon(c,v=0,r=0,set){c=baseOf(c);set=set&&baseOf(set);const m=hooks.weapon?.(c,v,r,set);if(m)return m;if(c=='showoff')c='knight';const g=new THREE.Group(),E=set?SETS[set].col:r?RAR[r][1]:0xdfe6f5,W=0x7a4a26,M=0xc9a14a;let h,e;
 if(c=='knight'||c=='reaver'){h=[[CYL,W,0,0,0,.1,.35,.1],[SPH,M,0,-.2,0,.16,.16,.16],[CYL,W,0,v?.55:.2,0,.09,v?.9:.05,.09]];
  e=[[[FLAT,E,0,.8,0,.24,1,.07],[CONE,E,0,1.42,0,.24,.26,.07]],[[CYL,E,.25,.95,0,.6,.07,.6,1.57],[CYL,E,-.25,.95,0,.6,.07,.6,1.57],[CONE,E,0,1.3,0,.14,.35,.14]],[[CYL,E,0,1.05,0,.45,.75,.45,0,0,1.57],[CONE,E,.5,1.05,0,.3,.3,.3,0,0,-1.57],[CONE,E,-.5,1.05,0,.3,.3,.3,0,0,1.57]]][v];if(!v)h.push([BOX,M,0,.24,0,.55,.1,.14])}
 if(c=='ranger'){h=[[BOX,0xeeeeee,0,.25,v==2?0:.02,v==2?.9:.015,.015,.015]];
  if(v<2){h[0]=[BOX,0xeeeeee,-.02,.25,0,.015,1.3,.015];e=[[ARC,E,0,.25,0,v?.8:.6,1.3,1,0,0,-1.57]];if(v)e.push([CONE,E,-.1,.95,0,.12,.3,.12,0,0,.9],[CONE,E,-.1,-.45,0,.12,.3,.12,0,0,2.2])}else{h.push([BOX,W,0,.3,0,.14,.8,.14]);e=[[ARC,E,0,.55,0,1,.6,1],[CONE,E,0,.85,0,.1,.3,.1]]}}
 if(c=='mage'){h=[[CYL,W,0,.45,0,.09,1.7,.09],[CYL,M,0,1.25,0,.18,.1,.18]];e=[[[SPH,E,0,1.52,0,.38,.38,.38],[TOR,E,0,1.52,0,.55,.55,.55]],[[ARC,E,0,1.6,0,.6,.6,1.6,0,0,3.14],[SPH,E,0,1.62,0,.2,.2,.2]],[[OCT,E,0,1.65,0,.3,.7,.3],[OCT,E,.22,1.45,0,.15,.35,.15,0,0,-.5],[OCT,E,-.22,1.45,0,.15,.35,.15,0,0,.5]]][v]}
 if(c=='rogue'){h=[[CYL,W,0,0,0,.09,.28,.09],[BOX,M,0,.17,0,.28,.06,.1]];e=[[[FLAT,E,0,.45,0,.16,.5,.05],[CONE,E,0,.8,0,.16,.22,.05]],[[ARC,E,.22,.45,0,.45,.6,1.4,0,0,.5],[FLAT,E,0,.3,0,.08,.25,.06]],[[CONE,E,0,.5,0,.09,.65,.05],[CONE,E,.13,.45,0,.08,.55,.05,0,0,-.25],[CONE,E,-.13,.45,0,.08,.55,.05,0,0,.25]]][v]}
 g.add(bake('wh'+c+v,()=>h),bake('we'+c+v+r+(set||''),()=>e,r?LIT:PH));
 if(r){const y=c=='mage'?1.5:c=='ranger'?.3:.8;glow(g,E,0,y,0,.6+r*.35);if(r>1)glow(g,E,0,y-.45,0,.8);if(r>2)for(let i=0;i<4;i++)glow(g,0xffe9a0,Math.cos(i*1.57)*.35,y-.4+i*.28,Math.sin(i*1.57)*.35,.25)}
 return g}
function limb(p,key,list,x,y){const g=new THREE.Group();g.position.set(x,y,0);g.add(bake(key,list));p.add(g);return g}
const leg=(p,c,x,key)=>limb(p,'leg'+key,()=>[[CYL,c,0,-.25,0,.22,.5,.22],[SPH,0x2a2038,0,-.5,.07,.28,.18,.4]],x,.58);
function arm(g,k){if(g.userData.setWeapon)return g.userData.setWeapon(k[1],k[2],k[3]);const u=g.userData,c=baseOf(k[0]),w=weapon(c,k[1],Math.max(0,k[2]-1),k[3]);w.position.set(0,-.4,.2);w.rotation.x=c=='ranger'||c=='mage'?0:.5;if(u.w)u.arm.remove(u.w);u.arm.add(w);u.w=w;
 if(c=='rogue'){if(u.w2)u.off.remove(u.w2);u.w2=w.clone();u.off.add(u.w2)}}
function hero(k,face){const h=hooks.hero?.(k,face);if(h)return h;
 // a boss hero's stand-in is its boss at hero size, holding its base class's weapon
 if(CL[k]?.bossHero){const g=mobMesh({boss:CL[k].n,hero:true});arm(g,[k,0,0]);return g}if(!CL[k])k=k=='barbarian'?'knight':'mage';const g=new THREE.Group(),c=CL[k].col,S2=0xf1c7a0,M=0xc9d0e0,u=g.userData;shadow(g,1.2);
 g.add(bake('h'+k,()=>{const l=[[BODY,c,0,.5,0,.95,.75,.75],[TOR,0xc9a14a,0,.72,0,.66,.55,1,1.57],[SPH,S2,0,1.52,0,.56,.58,.54],[SPH,0x221a30,-.11,1.54,.25,.07,.09,.05],[SPH,0x221a30,.11,1.54,.25,.07,.09,.05]];
  for(const s of[-1,1])l.push([SPH,k=='knight'?M:c,.36*s,1.14,0,.34,.28,.34]);
  if(k=='knight')l.push([SPH,M,0,1.67,-.03,.66,.5,.64],[BOX,M,0,1.56,.27,.07,.3,.06],[CONE,0xff4d4d,0,2.02,-.08,.18,.45,.4,-.5],[CYL,c,-.55,.9,.2,.7,.1,.85,1.57],[SPH,0xc9a14a,-.55,.9,.27,.2,.2,.12],[FLAT,0x2455a8,0,.8,-.33,.9,1,.1]);
  if(k=='ranger')l.push([SPH,0x2f7a3d,0,1.66,-.07,.66,.55,.66],[CONE,0x2f7a3d,0,1.85,-.25,.4,.5,.4,-.9],[CYL,0x7a4a26,-.2,1.05,-.34,.22,.75,.22,0,0,.45],[CONE,0xeeeeee,-.42,1.5,-.34,.16,.2,.16,0,0,.45],[FLAT,0x245c30,0,.8,-.3,.85,1,.08]);
  if(k=='mage')l.push([ROBE,c,0,.02,0,.95,.85,.95],[CYL,0x5b2f99,0,1.75,0,1,.05,1],[CONE,c,0,2.12,-.05,.55,.75,.55,-.2],[CONE,0xeeeeff,0,1.3,.2,.32,.4,.14,3.14]);
  if(k=='rogue')l.push([SPH,0x3a1a2c,0,1.62,-.08,.68,.66,.66],[BOX,0x3a1a2c,0,1.42,.22,.44,.18,.14],[FLAT,0x6d1f40,0,.85,-.3,.9,1.1,.08],[TOR,0x3a1a2c,0,1.25,0,.5,.5,1.5,1.57]);return l}));
 u.l=leg(g,0x34284f,-.17,'h');u.r=leg(g,0x34284f,.17,'h');const hand=()=>[[CYL,c,0,-.2,0,.16,.45,.16],[SPH,S2,0,-.42,0,.19,.19,.19]];
 u.arm=limb(g,'a'+k,hand,.46,1.12);u.off=limb(g,'a'+k,hand,-.46,1.12);arm(g,[k,0,0]);return g}
const BC=[0x6f8f5a,0x4a3a3a,0x7a3fbf,0x6b7f99,0xc4532a,0x2f8f9a],eyes=(l,y,z,c=0xffe23a)=>{for(const s of[-1,1])l.push([SPH,c,.12*s,y,z,.11,.09,.07])};
function mobMesh(e){if(!e.boss&&MOB[e.k].shape)return beastMesh(e);const g=new THREE.Group(),u=g.userData,mob=e.boss?null:MOB[e.k],k=e.boss?4:mob.look??e.k,bi=Math.max(0,BOSSES.indexOf(e.boss)),bk=e.boss?BK[e.boss]:null,c=bk?bk.col:mob.look!=null?mob.col:[0x86a860,0xe0662f,0x9a5560,0x2e7f8c][k],bone=0xe8e0cc,key='m'+(mob?e.k:'b')+bi;shadow(g,1.3);
 g.add(bake(key,()=>{const l=[],horns=(y,s,a)=>{for(const d of[-1,1])l.push([CONE,bone,.3*d,y,0,.16*s,.55*s,.16*s,0,0,-a*d])};
  if(k==0){l.push([BODY,c,0,.45,0,.9,.8,.8,.3],[SPH,c,0,1.34,.24,.66,.6,.6],[BOX,0x2a1a1a,0,1.18,.52,.3,.1,.06],[FLAT,0x5a4a38,0,.55,0,.75,.35,.6]);for(let i=-2;i<3;i++)l.push([CONE,bone,i*.06,1.22,.54,.05,.1,.05,3.14],[CONE,0x4f6b38,0,1.3-Math.abs(i)*.2,-.22,.14,.3,.14,-1.2]);for(const s of[-1,1])l.push([CONE,c,.42*s,1.4,.18,.2,.45,.1,0,0,-1.3*s])}
  if(k==1){l.push([BODY,c,0,.5,0,.7,.7,.65],[SPH,c,0,1.3,.05,.65,.6,.6],[CONE,c,0,.6,-.45,.12,.8,.12,-2],[CONE,0x40101a,0,.33,-.82,.22,.25,.08,-2]);horns(1.68,.9,.5);for(const s of[-1,1])l.push([FLAT,0x7a2030,.55*s,1.15,-.28,.7,.55,.04,0,0,.6*s],[CONE,0x7a2030,.95*s,1.45,-.28,.2,.45,.05,0,0,-1*s])}
  if(k==2||k==4){l.push([BODY,c,0,.45,0,1.35,.85,1],[SPH,c,0,1.4,.12,.55,.52,.55],[TOR,0x3a2a22,0,.68,0,.9,.75,1.5,1.57],[BOX,0x2a1515,0,1.27,.38,.28,.08,.08]);for(const s of[-1,1]){l.push([CONE,bone,.13*s,1.33,.41,.08,.24,.08],[SPH,0x5c5f70,.62*s,1.25,0,.55,.42,.55]);for(let i=-1;i<2;i++)l.push([CONE,bone,.62*s+i*.14,1.52,0,.11,.3,.11,0,0,-i*.5])}}
  if(k==4){horns(1.8,1.3,[.9,.2,1.4,.6,1.1,.4,1.3,.75][bi]);l.push([FLAT,0x3a0f1c,0,.85,-.45,1.5,1.4,.1],[OCT,0xffc247,0,1.05,.48,.28,.34,.18],[CYL,0xffc247,0,1.68,.1,.45,.12,.45]);for(let i=0;i<5;i++)l.push([CONE,0xffc247,Math.cos(i*1.26)*.2,1.82,.1+Math.sin(i*1.26)*.2,.1,.25,.1])}
  if(k==3){l.push([ROBE,c,0,.25,0,.95,1.1,.95],[SPH,c,0,1.55,0,.66,.72,.66],[SPH,0x07131a,0,1.52,.18,.46,.48,.38],[CONE,c,0,1.95,-.15,.35,.5,.35,-.7]);for(let i=0;i<7;i++)l.push([CONE,0x1d535c,Math.cos(i*.9)*.42,.24,Math.sin(i*.9)*.42,.2,.4,.2,3.14])}
  if(bk){const q=bk.c;if(q.includes('mage'))l.push([CYL,0x2a1844,0,1.7,.1,1.1,.06,1.1],[CONE,c,0,2.15,0,.6,.9,.6,-.2]);
   else if(q[0]=='ranger')l.push([SPH,0x23451f,0,1.55,0,.72,.62,.68],[CYL,0x7a4a26,-.25,1.1,-.55,.3,.9,.3,0,0,.5]);
   else if(q[0]=='rogue')l.push([SPH,0x2a1020,0,1.55,0,.72,.68,.66],[BOX,0x2a1020,0,1.3,.4,.4,.16,.1]);
   else l.push([SPH,0x8a93a8,0,1.65,.08,.66,.45,.62])}
  if(mob?.acc){for(let i=0;i<5;i++)l.push([CONE,mob.acc,(i-2)*.18,1.75-Math.abs(i-2)*.08,-.25,.14,.55,.14,-.5,0,(2-i)*.25]);if(e.k==4)l.push([TOR,mob.acc,.55,.9,.3,.9,1.4,1,0,1.57,0])}
  eyes(l,k==3?1.56:k==0?1.42:1.45,k==3?.37:k==0?.52:k==1?.35:.38,k==3?0x6ffcff:k==4?0xff3030:0xffe23a);return l}));
 if(k!=3){u.l=leg(g,c,-.22,'m'+key);u.r=leg(g,c,.22,'m'+key)}
 u.arm=limb(g,'ma'+key,()=>{const l=[[CYL,c,0,-.25,0,.2,.55,.2],[SPH,c,0,-.52,0,.26,.26,.26]];
  if(k<2)for(let i=-1;i<2;i++)l.push([CONE,bone,i*.08,-.68,.08,.07,.28,.07,2.7]);
  if(k==2)l.push([CYL,0x6b4226,0,-.45,.45,.16,.9,.16,1.57],[SPH,0x4a3020,0,-.45,.95,.45,.45,.55]);
  return l},k==2||k==4?.72:.45,1.12);
 u.off=limb(g,'mo'+key,()=>[[CYL,c,0,-.25,0,.2,.55,.2],[SPH,c,0,-.52,0,.26,.26,.26]],k==2||k==4?-.72:-.45,1.12);
 if(bk&&!e.hero)bk.c.slice(0,2).forEach((q,i)=>{const w=weapon(q,i,3);w.position.set(0,-.55,.3);w.rotation.x=q=='ranger'||q=='mage'?.2:1;w.scale.setScalar(.8);(i?u.off:u.arm).add(w)});if(k==3)glow(g,0x6ffcff,.45,.7,.35,.8);if(k==4)glow(g,c,0,1,-.2,3.2);
 if(e.hero)return g;
 g.scale.setScalar(e.boss?2.2:MOB[e.k].s*(e.elite?1.5:1));if(e.elite){label(g,e.elite,2.9);glow(g,0xffd21a,0,.4,0,2.2)}u.bar=part(g,BOX,0xff5470,0,2.4,0,1,.08,.08,1);return g}
// The Endless World's beasts, built from simple shapes: a body, two legs and two things that swing
function beastMesh(e){const g=new THREE.Group(),u=g.userData,m=MOB[e.k],c=m.col,key='b'+e.k,bone=0xe8e0cc,at=(list,x,y,z,tag)=>{const q=new THREE.Group();q.position.set(x,y,z);q.add(bake(key+tag,list));g.add(q);return q};shadow(g,1.3);
 if(m.shape=='wolf'){const paw=(x,z,tag)=>at(()=>[[CYL,c,0,-.22,0,.17,.46,.17],[SPH,c,0,-.44,.05,.22,.16,.28]],x,.5,z,tag);
  g.add(bake(key,()=>{const l=[[SPH,c,0,.72,-.05,.66,.62,1.25],[SPH,c,0,.85,.3,.7,.7,.65],[SPH,c,0,1.02,.68,.5,.46,.48],[CONE,c,0,.96,.98,.28,.42,.26,1.57],[SPH,0x1a1416,0,.97,1.19,.1,.09,.08],[CONE,c,0,.95,-.78,.24,.7,.24,-2.2]];for(const s of[-1,1])l.push([CONE,c,.17*s,1.33,.6,.17,.3,.12],[CONE,bone,.08*s,.84,1.02,.05,.12,.05,3.14]);eyes(l,1.1,.9);return l}));
  u.l=paw(-.22,-.42,'b');u.r=paw(.22,-.42,'b');u.arm=paw(-.24,.38,'f');u.off=paw(.24,.38,'f')}
 else{const tree=m.shape=='tree',giant=m.shape=='giant',imp=m.shape=='imp',big=tree||giant;
  g.add(bake(key,()=>{const l=[];
   if(tree){l.push([CYL,0x5a3a22,0,.95,0,.85,1.2,.7],[CYL,0x6b4a2a,0,1.6,0,.6,.5,.55],[SPH,c,0,2.05,0,1.15,.8,1],[SPH,0x6f9a48,.35,2.2,-.1,.7,.55,.7],[SPH,0x46682e,-.4,2.1,.05,.65,.5,.65],[BOX,0x1d120a,0,1.05,.36,.34,.12,.06]);eyes(l,1.45,.33)}
   if(giant){l.push([BODY,c,0,.5,0,1.5,1.05,1.2],[SPH,c,0,1.75,.12,.66,.6,.6],[SPH,0x7ab0d8,0,1.68,.36,.42,.34,.2],[BOX,0x8a6a4a,0,.72,0,1.05,.24,.85]);for(const s of[-1,1])l.push([SPH,0xc8d8ea,.6*s,1.5,0,.55,.45,.6],[CONE,0x9fd8ff,.62*s,1.82,0,.22,.4,.22,0,0,-.5*s],[CONE,bone,.3*s,2,.05,.14,.4,.14,0,0,-.8*s]);eyes(l,1.8,.43,0x2a50ff)}
   if(imp){l.push([BODY,c,0,.5,0,.6,.6,.55],[SPH,c,0,1.3,.04,.62,.56,.56],[CONE,c,0,.55,-.4,.1,.7,.1,-2],[OCT,0xffc23a,0,.55,-.72,.2,.3,.2]);for(const s of[-1,1])l.push([CONE,0x40101a,.22*s,1.68,0,.13,.4,.13,0,0,-.5*s],[FLAT,0x9a2a10,.45*s,1.05,-.25,.6,.45,.04,0,0,.6*s]);eyes(l,1.34,.3)}
   if(m.shape=='bandit'){l.push([BODY,c,0,.5,0,.85,.75,.7],[SPH,0xd8a078,0,1.45,0,.5,.52,.5],[SPH,0x3a4a22,0,1.62,-.08,.64,.52,.64],[CONE,0x3a4a22,0,1.8,-.26,.36,.48,.36,-.9],[BOX,0x6d2020,0,1.34,.23,.4,.18,.08],[TOR,0x3a2a1c,0,.8,0,.6,.5,1.4,1.57],[CYL,0x5a3820,-.18,1.05,-.34,.2,.7,.2,0,0,.45]);eyes(l,1.5,.24,0x1a1010)}
   return l}));
  u.l=leg(g,tree?0x4a2e1a:c,big?-.3:-.18,key);u.r=leg(g,tree?0x4a2e1a:c,big?.3:.18,key);
  const hand=()=>big?[[CYL,tree?0x5a3a22:c,0,-.4,0,.3,.85,.3],[SPH,tree?c:0xc8d8ea,0,-.85,0,.5,.5,.5]]:[[CYL,c,0,-.22,0,.17,.48,.17],[SPH,imp?0xffc23a:0xd8a078,0,-.48,0,.2,.2,.2]],
   bow=()=>[...hand(),[TOR,0x7a4a26,0,-.45,.12,.2,1.1,.5,0,1.57,0],[BOX,0xeeeeee,0,-.45,-.02,.02,1,.02]];
  u.arm=at(m.shape=='bandit'?bow:hand,big?.78:.44,big?1.45:1.12,0,'a');u.off=at(hand,big?-.78:-.44,big?1.45:1.12,0,'o');
  if(imp)glow(g,0xff6a1a,0,.9,0,1.5)}
 g.scale.setScalar(m.s*(e.elite?1.5:1));if(e.elite){label(g,e.elite,2.9);glow(g,0xffd21a,0,.4,0,2.2)}u.bar=part(g,BOX,0xff5470,0,2.5,0,1,.08,.08,1);return g}
function dropMesh(d){
 const model=hooks.item?.(d.slot=='m'?d.m:d.slot=='p'?'potion':d.slot=='i'?d.id:'');
 if(d.slot=='i'){const g=new THREE.Group(),s=new THREE.Group();g.add(s);g.userData.s=s;if(model){model.scale.setScalar(1.45);model.position.y=.15;s.add(model)}return g} // a picture for the bag
 if(d.set)return setDrop(d);
 if(d.slot=='h'&&d.c){const worn=hooks.head?.(d.c,d.r);if(worn){const g=new THREE.Group(),s=new THREE.Group();g.add(s);g.userData.s=s;worn.position.y=.15;s.add(worn);return g}}
 const g=new THREE.Group(),s=new THREE.Group(),c=d.slot=='q'?0xffffff:d.slot=='p'?0x3ee6c4:d.slot=='c'?0xffc83a:d.slot=='m'?parseInt(MATS[d.m][1].slice(1),16):RAR[d.r][1];g.add(s);g.userData.s=s;shadow(g,.9);
 if(d.slot=='w'){const w=weapon(d.c,d.v,d.r);w.rotation.z=-.7;w.position.set(-.3,-.4,0);s.add(w)}
 else if(d.slot=='c')s.add(bake('coins',()=>{const l=[[CYL,0xffc83a,0,.2,0,.6,.09,.6,1.57],[CYL,0xfff0a0,0,.2,0,.4,.11,.4,1.57]];for(let i=0;i<7;i++)l.push([CYL,i%2?0xffd451:0xe0a520,Math.cos(i*2)*.3,-.42+(i%3)*.08,Math.sin(i*2)*.3,.34,.07,.34,0,0,(i%3)*.1]);return l}));
 else if(model){model.scale.setScalar(.95);s.add(model)}
 else if(d.slot=='m')s.add(bake('mat'+d.m,()=>d.m=='bone'?[[CYL,c,0,0,0,.16,.7,.16,0,0,.9],[SPH,c,-.3,.2,0,.24,.24,.2],[SPH,c,.3,-.2,0,.24,.24,.2]]:d.m=='iron'?[[BOX,c,0,0,0,.6,.22,.34,0,.4,.2],[BOX,0xdfe6f5,.1,.2,.05,.3,.14,.22,0,-.3]]:[[OCT,c,0,0,0,.42,.62,.42],[OCT,c,.3,-.15,.1,.2,.3,.2]],LIT));
 else if(d.slot=='p')s.add(bake('flask',()=>[[SPH,0xff3b6b,0,0,0,.55,.55,.55],[CYL,0xcfeeff,0,.33,0,.2,.25,.2],[CYL,0x9a6a3a,0,.5,0,.24,.13,.24]]));
 else if(d.slot=='h')s.add(bake('helm'+d.r,()=>[[SPH,c,0,.08,0,.85,.7,.85],[CYL,0xdfe6f5,0,-.08,0,.98,.1,.98],[BOX,0x1d1430,0,-.02,.38,.42,.14,.14],[OCT,0xffd451,0,.5,0,.18,.34,.18]]));
 else if(d.slot=='a')s.add(bake('plate'+d.r,()=>[[BODY,c,0,-.4,0,1,.85,.6],[SPH,0xdfe6f5,-.38,.32,0,.36,.3,.36],[SPH,0xdfe6f5,.38,.32,0,.36,.3,.36],[OCT,0xffd451,0,.08,.25,.2,.26,.1]]));
 else if(d.slot=='t')s.add(bake('amu'+d.r,()=>[[TOR,0xffd451,0,.25,0,.65,.65,.65],[TOR,0xffd451,0,-.15,0,.35,.35,1],[OCT,c,0,-.15,0,.3,.38,.2]]));
 else s.add(bake('relic',()=>[[OCT,0xffffff,0,0,0,.5,.8,.5],[TOR,0xffd451,0,0,0,.9,.9,.9,1.2]],LIT));
 glow(g,c,0,.7,0,d.slot=='c'?1.1:1.2+(d.r||0)*.35);if(d.r>1&&d.slot!='c'){const b=part(g,CYL,c,0,2.2,0,.07,3.5,.07,1);glow(g,c,0,.1,0,2.6)}return g}
// A set piece: its own shape, in a tall beam of the set's colour
function setDrop(d){const g=new THREE.Group(),s=new THREE.Group(),c=SETS[d.set].col;g.add(s);g.userData.s=s;shadow(g,.9);
 if(d.slot=='w'){const w=weapon(d.set,0,3,d.set);w.rotation.z=-.7;w.position.set(-.3,-.4,0);s.add(w)}
 else{const o=hooks.setItem?.(d.set,d.slot);if(o)s.add(o)}
 glow(g,c,0,.7,0,2.4);part(g,CYL,c,0,2.6,0,.09,4.4,.09,1);glow(g,c,0,.1,0,3.2);return g}
const views=new Map();
function sync(key,make,o,y=0){let m=views.get(key);if(!m){m=make();m.position.set(o.x,y,o.z);views.set(key,m);S.add(m)}
 m.seen=frame;m.position.x+=(o.x-m.position.x)*.35;m.position.z+=(o.z-m.position.z)*.35;m.position.y=y;return m}
let FX=[];
function ring(x,z,r,c){if(FX.length>20)return;const m=part(S,RING,c,x,.1,z,.2,.2,1,1);m.rotation.x=-Math.PI/2;FX.push({m,r,t:0})}

// ---------- Effects ----------
const AN=[],amats={},addm=(c,o=.85)=>amats[c+'_'+o]||(amats[c+'_'+o]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
const ARCG=new THREE.RingGeometry(.5,1,24,1,0,2.4),ORB=new THREE.SphereGeometry(1,16,10);
function anim(o,life,up){if(AN.length>220)return;S.add(o);AN.push({o,t:0,life,up})}
function spark(x,y,z,c,s,vx=0,vy=0,vz=0,life=.6,g=0){if(Math.random()>LEVELS[cfg.q][1])return;const h=new THREE.Group();glow(h,c,0,0,0,1);h.position.set(x,y,z);anim(h,life,(o,q,dt)=>{o.position.x+=vx*dt;o.position.y=Math.max(.05,o.position.y+vy*dt);o.position.z+=vz*dt;vy-=g*dt;o.scale.setScalar(s*(1-q*.8))})}
function burst(x,z,c,n,r,vy,g=0,y=.4,s=.5){for(let i=0;i<n;i++){const a=rnd(6.28),v=rnd(r);spark(x,y,z,c,s,Math.cos(a)*v,rnd(vy),Math.sin(a)*v,.4+rnd(.5),g)}}
const decal=(draw)=>{const m=new THREE.MeshBasicMaterial({map:tex(128,128,draw,true),transparent:true,depthWrite:false});return r=>{const o=new THREE.Mesh(DISC,m);o.rotation.x=-Math.PI/2;o.rotation.z=rnd(6);o.position.y=.05+rnd(.02);o.scale.set(r*2,r*2,1);return o}};
const radial=(x,a,b)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,a);g.addColorStop(.7,b);g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,128,128)};
const ice=decal(x=>{radial(x,'#dffbffdd','#6fd0ff99');x.strokeStyle='#fff';x.lineWidth=2;for(let i=0;i<12;i++){x.save();x.translate(64,64);x.rotate(i*.524);x.beginPath();x.moveTo(0,0);x.lineTo(56,0);x.moveTo(30,0);x.lineTo(42,10);x.moveTo(30,0);x.lineTo(42,-10);x.stroke();x.restore()}});
const scorch=decal(x=>{radial(x,'#ffb030cc','#a0200099');for(let i=0;i<60;i++){x.fillStyle=i%2?'#1a0800aa':'#ffd04088';x.fillRect(20+rnd(88),20+rnd(88),3+rnd(8),3)}});
function patch(f,x,z,r,life){const o=f(r);o.position.x=x;o.position.z=z;anim(o,life,(o,q)=>{const s=r*2*Math.min(1,q*life*5)*(q>.8?(1-q)*5:1);o.scale.set(s,s,1)})}
const flame=(x,z,r)=>spark(x+rnd(r*2)-r,.2,z+rnd(r*2)-r,pick([0xff3a10,0xff8a20,0xffd040]),.5+rnd(.7),0,1.5+rnd(2),0,.35+rnd(.3));
function numText(x,z,text,color,s,y=2.2,pop=false){if(!cfg.nums)return;const h=new THREE.Group();h.position.set(x+rnd(.8)-.4,y,z);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(256,64,c=>{c.font=(pop?'900 54px':'bold 44px')+' sans-serif';c.textAlign='center';c.lineWidth=pop?10:7;c.strokeText(text,128,48);c.fillStyle=color;c.fillText(text,128,48)}),depthTest:false}));h.add(sp);anim(h,pop?1:.8,(o,q,dt)=>{o.position.y+=dt*(pop?q<.2?3.5:1.2:2);const k=pop?q<.12?.5+q*9:q<.28?1.58-(q-.12)*3.6:1:1;sp.scale.set(s*4*k,s*k,1);sp.material.opacity=q>.75?(1-q)*4:1;if(q>=1){sp.material.map.dispose();sp.material.dispose()}})}
function slash(x,z,a,c,r,dir=1){const m=new THREE.Mesh(ARCG,addm(c));m.rotation.x=-Math.PI/2;m.position.set(x,.9,z);const base=a-Math.PI/2-1.2;anim(m,.22,(o,q)=>{o.rotation.z=base+(q-.5)*2.2*dir;o.scale.setScalar(r*(.75+q*.35))})}
function pillar(x,z,c){const m=new THREE.Mesh(CYL,addm(c,.4));m.position.set(x,2,z);anim(m,.9,(o,q)=>o.scale.set(1.8*(1-q),4+q*3,1.8*(1-q)));burst(x,z,c,18,2,5,4)}
function effect(e){const{x,z,k}=e;
 if(k=='slash'){slash(x,z,e.a,e.c,e.r,e.d);if(e.cr)burst(x+Math.sin(e.a)*1.5,z+Math.cos(e.a)*1.5,e.c,5,4,2,6,.9,.3)}
 if(k=='spin'){for(let i=0;i<3;i++)slash(x,z,i*2.1,e.c,e.r,1);burst(x,z,e.c,24,e.r*2,2)}
 if(k=='frost'){patch(ice,x,z,e.r*.8,3);ring(x,z,e.r,0x8fe9ff);for(let i=0;i<45;i++){const a=rnd(6.28),d=rnd(e.r);spark(x+Math.cos(a)*d,2+rnd(2),z+Math.sin(a)*d,i%3?0x8fe9ff:0xffffff,.35,Math.cos(a),-2,Math.sin(a),1.2)}
  for(let i=0;i<14;i++){const a=i*.45,s=new THREE.Mesh(CONE,addm(0x8fe9ff,.7)),h=1+rnd(1.2);s.position.set(x+Math.cos(a)*e.r*.6,0,z+Math.sin(a)*e.r*.6);anim(s,1.4,(o,q)=>{const g=Math.min(1,q*6)*(q>.7?(1-q)*3.3:1);o.scale.set(.5,h*g+.01,.5);o.position.y=h*g/2})}}
 if(k=='meteor'){const m=new THREE.Group();part(m,OCT,0x5a2410,0,0,0,2,2,2);glow(m,0xff6a10,0,0,0,4);m.position.set(x-4,12,z);anim(m,.35,(o,q)=>{o.position.set(x-4*(1-q),12*(1-q),z);flame(o.position.x,z,.5);if(q>=1){patch(scorch,x,z,4,3.5);ring(x,z,5,0xff7a20);burst(x,z,0xff8a20,40,9,7,10,.5,.8);for(let i=0;i<40;i++)flame(x,z,3.5)}})}
 if(k=='burning')for(let i=0;i<5;i++)flame(x,z,3.5);
 if(k=='heal'){ring(x,z,2,0x5dff9a);for(let i=0;i<16;i++)spark(x+rnd(2)-1,rnd(1),z+rnd(2)-1,0x5dff9a,.4,0,2+rnd(1),0,1)}
 if(k=='shield'){const m=new THREE.Mesh(ORB,addm(0x4aa3ff,.3));m.position.set(x,1,z);anim(m,.8,(o,q)=>o.scale.setScalar(1+Math.sin(q*3.14)*.8));ring(x,z,2.5,0x4aa3ff)}
 if(k=='fury'){burst(x,z,0xff2a4a,30,2,4);ring(x,z,2.5,0xff2a4a)}
 if(k=='dash'){burst(x,z,0xb06cff,20,3,2,0,.8,.7)}
 if(k=='xp')numText(x,z,'+'+e.v+' XP','#3ee6c4',.55,1.4);
 if(k=='num')numText(x,z,e.cr?e.v+'!':e.v,e.cr?'#ffd040':'#fff',(e.cr?.9:.45)+Math.min(.5,e.v/300),2.2,!!e.cr)}
// Gear and level show on the hero
function dress(m,p){const g=gearTiers(p),st=p.st||'',cls=p.sc||gearOf(p),key=[g.a,g.t,g.h,p.lv,st,cls].join();if(m.userData.dk==key)return;m.userData.dk=key;if(m.userData.d)m.remove(m.userData.d);const d=m.userData.d=new THREE.Group();m.add(d);
 // set pieces bring their own look and light in place of the rarity colours
 const has=k=>st.includes(k);
 if(m.userData.wear){m.userData.wear(has('a')?0:g.a,g.h);if(g.a>2&&!has('a'))glow(d,WEAR[g.a],0,.9,-.35,1+g.a*.2);if(g.h>2&&!has('h'))glow(d,WEAR[g.h],0,2.35,0,.5+g.h*.15)}
 hooks.setwear?.(m,cls,st,d);
 // with no cape to colour, armour shows on the shoulders
 if(g.a&&!has('a')&&!m.userData.hasCape)for(const s of[-1,1]){part(d,OCT,WEAR[g.a],.42*s,1.34,0,.35,.45,.35,1);glow(d,WEAR[g.a],.42*s,1.34,0,.3+g.a*.2)}
 m.userData.orb=null;
 if(g.t&&!has('t')){const o=m.userData.orb=new THREE.Group(),c=WEAR[g.t];part(o,OCT,c,1,1.7,0,.25,.35,.25,1);glow(o,c,1,1.7,0,.7);d.add(o)}
 if(p.lv>2){const c=p.lv>9?0xff9a2e:p.lv>5?0xb45cff:0x4a9dff,o=new THREE.Mesh(RING,addm(c));o.rotation.x=-Math.PI/2;o.position.y=.08;o.scale.setScalar(.9);d.add(o)}
 m.scale.setScalar(1+Math.min(.2,(p.lv-1)*.015))}
function attackPose(m,p){const u=m.userData,c=CL[p.c],s=clamp(p.acd/c.rate,0,1),q=1-s;u.arm.rotation.y=u.arm.rotation.z=0;u.arm.position.z=u.off.position.z=0;
 if(u.orb)u.orb.rotation.y=performance.now()/400;
 if(s>0){if(p.c=='knight'||p.c=='reaver'){u.arm.rotation.x=-1.5;u.arm.rotation.y=1.5-q*3;m.rotation.y+=(.5-q)*.8}
  if(p.c=='ranger'){u.arm.rotation.x=u.off.rotation.x=-1.55;u.arm.position.z=-.35*Math.sin(q*3.14)}
  if(p.c=='mage'){u.arm.rotation.x=-2.7*Math.sin(q*3.14);u.off.rotation.x=-1.4*s;m.position.y+=.25*Math.sin(q*3.14)}
  if(p.c=='rogue'){const h=p.n%2?u.arm:u.off;h.rotation.x=-1.6;h.position.z=.5*Math.sin(q*3.14);m.rotation.y+=(p.n%2?-.4:.4)*s}}
 if(p.cast>0){if(p.ck=='nova')m.rotation.y+=p.cast*25;else{u.arm.rotation.x=u.off.rotation.x=-2.8}}}
function mobStatus(m,e){const u=m.userData;if(e.fz&&!u.ice){u.ice=new THREE.Group();u.ice.add(ice(1));for(let i=0;i<5;i++){const c=new THREE.Mesh(CONE,addm(0x8fe9ff,.65));c.position.set(Math.cos(i*1.26)*.65,.3,Math.sin(i*1.26)*.65);c.scale.set(.3,.6+i%2*.4,.3);u.ice.add(c)}m.add(u.ice)}
 if(u.ice)u.ice.visible=!!e.fz;if(e.fz&&Math.random()<.06)spark(e.x,2,e.z,0xdffbff,.3,0,-1.5,0,.8);if(e.bn&&Math.random()<.35)flame(e.x,e.z,.4)}


let frame=0;const nextFrame=()=>++frame;
function lowerRes(){if(cfg.q=='auto'&&maxPR>.8){maxPR-=.35;size()}}
function stepFx(dt){FX=FX.filter(f=>{f.t+=dt*3;const s=.2+f.r*f.t;f.m.scale.set(s,s,1);if(f.t<1)return true;S.remove(f.m)});
 for(let i=AN.length;i--;){const f=AN[i];f.t+=dt;const q=Math.min(1,f.t/f.life);f.up(f.o,q,dt);if(q>=1){S.remove(f.o);AN.splice(i,1)}}}
// ---------- Survival maps (each is one merged mesh) ----------
const stone=floor.material.map,grass=dataTex(128,(x,y)=>[170+((x*37^y*91)%64)+(((x>>4)+(y>>4))%2)*12,255]);grass.wrapS=grass.wrapT=THREE.RepeatWrapping;grass.repeat.set(8,8);
const scenery={};
function build(id){const g=new THREE.Group();g.userData.mapScenery=true;const forest=id=='forest';if(!hooks.scenery?.())g.add(bake('map'+id,()=>{const l=[];
  for(let i=0;i<110;i++){const side=i%4,t=(i*7.3%50)-25,e=22.5+(i*3%7)*.6,x=side<2?t:side==2?e:-e,z=side<2?(side?e:-e):t,h=1+(i%5)*.25;
   if(forest)l.push([CYL,0x5a3a22,x,h*.7,z,.45,h*1.4,.45],[CONE,0x1f6b3a,x,h*1.7,z,2.4,h*1.6,2.4],[CONE,0x2f8a48,x,h*2.4,z,1.8,h*1.4,1.8]);
   else l.push([CONE,i%3?0x241a1c:0x3a2422,x,h,z,1.6,h*2.4,1.6,0,i,(i%3-1)*.2])}
  for(let i=0;i<70;i++){const a=i*2.4,d=6+(i*11%15),x=Math.cos(a)*d,z=Math.sin(a)*d;
   if(forest)l.push(i%6?[CONE,0x3f9a4a,x,.18,z,.2,.36,.2]:[CYL,0xeadfc8,x,.15,z,.12,.3,.12],[SPH,i%6?0x52b060:0xff5a6a,x+(i%6?.15:0),i%6?.1:.32,z,i%6?.3:.45,i%6?.2:.22,i%6?.3:.45]);
   else l.push([OCT,0x2a1c20,x,.1,z,.7,.35,.5,0,a,0])}
  return l}));
 for(let i=0;i<9;i++){const a=i*.7,x=Math.cos(a)*(9+i%3*5),z=Math.sin(a)*(9+i%3*5);
  if(forest)glow(g,0x9dff7a,x,1+i%3*.4,z,.6);else{const m=part(g,DISC,0xff6a1a,x,.04,z,2.4,1.6,1,1);m.rotation.x=-Math.PI/2;glow(g,0xff5a10,x,.3,z,3)}}
 return g}
function setMap(id='crypt',tint){const m=MAPS[id]||MAPS.crypt;crypt.visible=id=='crypt';if(id!='crypt'&&!scenery[id])S.add(scenery[id]=build(id));
 for(const k in scenery)scenery[k].visible=k==id;S.background.set(m.bg);S.fog.color.set(m.bg);floor.material.map=id=='forest'?grass:stone;floor.material.color.set(tint??m.floor);if(tint!=null)floor.material.color.multiplyScalar(1.6)}

function applyGfx(){maxPR=LEVELS[cfg.q][0];for(const k in glows)glows[k].visible=cfg.q!='low';size()}

export {hooks,cfg,applyGfx,R,S,cam,sun,maxPR,size,G3,BOX,SPH,CYL,CONE,FLAT,TOR,ARC,RING,OCT,DISC,BODY,ROBE,mats,mat,part,PH,LIT,cache,dummy,col,bake,repaint,tex,restore,dataTex,soft,glows,glow,label,shadowMat,shadow,floor,crypt,flames,WN,weapon,limb,leg,arm,hero,BC,eyes,mobMesh,dropMesh,views,sync,FX,ring,AN,amats,addm,ARCG,ORB,anim,spark,burst,decal,radial,ice,scorch,patch,flame,numText,slash,pillar,effect,dress,attackPose,mobStatus,frame,nextFrame,lowerRes,stepFx,stone,grass,scenery,build,setMap};
