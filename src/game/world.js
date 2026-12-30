// The Endless World's rules: how a map is laid out from a seed, where a hero may walk and how foes grow.
// No drawing and no game state, so every map can be checked on its own.
import * as Z from './puzzles.js';

export const ROAD=5.5,SPUR=4,CUT=3.5; // how far from the middle of a road, side path and shortcut a hero can walk
export const FOES=[150,180],MAX_AMBUSH=3,ELITE_AMBUSH=.35;
// Foes are indexes into MOB: [fighter, archer or caster, brute]. ground, road, edge (river or flow) and sky are colours
export const TERRAINS={
  woods:{n:'Whisperwood',foes:[9,10,11],ground:0x4f8a46,road:0x9a7a52,edge:0x2a78b0,sky:0x0c1f1a},
  ember:{n:'Ember Wastes',foes:[12,13,14],ground:0x6a3a32,road:0x9a7464,edge:0xff5a14,sky:0x240d10},
  barrows:{n:'Grey Barrows',foes:[15,16,17],ground:0x625486,road:0x968cb4,edge:0x241c3c,sky:0x120d24},
  frost:{n:'Frostfields',foes:[18,19,20],ground:0x9fbfe0,road:0xd6e4f2,edge:0x5fb4e8,sky:0x14233c}};
export const IDS=Object.keys(TERRAINS);
export const FLAVOURS=['village','fight','chest']; // what a forked path offers

export const seeded=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const shuffle=(list,r)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

// ---------- The layout ----------
// where a path (a list of points running north) is at a given z
const xAt=(pts,z)=>{let i=1;while(i<pts.length-1&&pts[i].z>z)i++;const a=pts[i-1],b=pts[i],t=Math.max(0,Math.min(1,(a.z-z)/(a.z-b.z||1)));return a.x+(b.x-a.x)*t};
// North is towards smaller z. Three stretches, each a winding main road with one or two paths
// that leave it and come back wherever the dice say.
// Lengths, bends, villages and side trails are all rolled, so no two maps run the same way
export function generate(seed,n=0,from=null){
  const r=seeded(seed+n*7919),int=(a,b)=>a+(r()*(b-a+1)|0),jit=a=>(r()*2-1)*a;
  const M={seed,n,terrains:shuffle(IDS,r).slice(0,3),segs:[],circles:[],houses:[],caves:[],gates:[],rivers:[],ribbons:[],chests:[],puzzles:[],groups:[],branches:[],shop:null};
  const seg=(a,b,w,lock)=>M.segs.push({ax:a.x,az:a.z,bx:b.x,bz:b.z,r:w,lock}),road=(pts,w,lock)=>{for(let i=1;i<pts.length;i++)seg(pts[i-1],pts[i],w,lock)};
  const clearing=(p,rad)=>M.circles.push({x:p.x,z:p.z,r:rad});
  const house=(x,z)=>M.houses.push({x,z,n:['building_home_A_blue','building_home_B_blue','tent','building_well_blue'][int(0,3)],a:jit(1.2)});
  // houses scattered around a spot, clear of the roads and of each other. Built once every road is down
  const hamlets=[],hamlet=(p,count)=>hamlets.push({p,count});
  const build=({p,count})=>{let made=0;for(let t=0;t<120&&made<count;t++){const a=r()*Math.PI*2,d=12+r()*11,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
    if(nearest(M,x,z,true).ex>2&&M.houses.every(q=>Math.hypot(q.x-x,q.z-z)>6.5)){house(x,z);made++}}};
  const chest=(x,z,rich,puzzle)=>{const c={id:M.chests.length,x,z,rich,puzzle};M.chests.push(c);return c};

  M.start={x:0,z:0};const square=10+r()*2.5;clearing({x:0,z:-2},square);
  hamlet({x:0,z:-2},int(5,8));
  const shops=[{x:r()<.5?-8:8,z:-1-r()*5}],guards=[],spots=[];
  const count=int(2,3),withPuzzle=shuffle([0,1,2],r).slice(0,count),kinds=shuffle(Z.KINDS,r);
  let A={x:0,z:0};
  for(let s=0;s<3;s++){
    const terrain=M.terrains[s],ways=int(2,3),flavours=shuffle(['village',...shuffle(['fight','chest'],r).slice(0,ways-1)],r); // every land has a village
    const za=A.z,len=132+r()*40,fork={x:A.x+jit(7),z:za-12-r()*8};
    let mx=A.x+(r()<.5?-1:1)*(8+r()*22);if(Math.abs(mx)>30)mx=A.x-(mx-A.x); // the road wanders, but not off the edge of the world
    const meet={x:mx,z:za-len},end={x:meet.x,z:meet.z-14};
    road([A,fork],ROAD);clearing(fork,8);road([meet,end],ROAD);clearing(meet,8);
    // the main road, swinging from side to side
    const trunk=[fork],bends=int(3,5),first=r()<.5?-1:1;
    for(let j=0;j<bends;j++){const t=.17+.66*(j+.5+jit(.25))/bends;trunk.push({x:fork.x+(meet.x-fork.x)*t+(j%2?-first:first)*(3+r()*11),z:fork.z+(meet.z-fork.z)*t})}
    trunk.push(meet);road(trunk,ROAD);
    // the other paths leave it and rejoin it, each at its own places
    const sides=ways==3?[-1,0,1]:r()<.5?[-1,0]:[0,1];
    const branches=sides.map((side,i)=>{
      let pts=trunk;
      if(side){
        const za0=fork.z+(meet.z-fork.z)*(r()*.24),za1=fork.z+(meet.z-fork.z)*(.76+r()*.24),k=int(2,4),wide=25+r()*13;
        pts=[{x:xAt(trunk,za0),z:za0}];
        for(let j=0;j<k;j++){const z=za0+(za1-za0)*(j+.5+jit(.25))/k;pts.push({x:xAt(trunk,z)+side*(wide+jit(7)),z})}
        pts.push({x:xAt(trunk,za1),z:za1});road(pts,ROAD);
      }
      for(const p of pts.slice(1,-1))clearing(p,4.5+r()*3);
      return{section:s,flavour:flavours[i],lane:side*30,pts,out:side||(ways==2?-sides[i?0:1]:r()<.5?-1:1)};
    });
    M.branches.push(...branches);
    for(const b of branches){
      const mid=b.pts[int(1,b.pts.length-2)];
      if(b.flavour=='village'){clearing(mid,9+r()*3);hamlet(mid,int(3,6));shops.push({x:mid.x+(r()<.5?-7:7),z:mid.z+jit(3)})}
      if(b.flavour=='fight'){clearing(mid,10.5);chest(mid.x+b.out*6,mid.z-4,true);guards.push({x:mid.x,z:mid.z-2,terrain,elite:true,size:int(6,8),kind:'guard'})}
      if(b.flavour=='chest'){const at={x:mid.x+b.out*(14+r()*5),z:mid.z+jit(11)};road([mid,at],SPUR);clearing(at,7);chest(at.x+b.out*3,at.z,false);
        M.caves.push({x:at.x+b.out*9.5,z:at.z,side:b.out});guards.push({x:at.x-b.out*2,z:at.z,terrain,size:int(3,4),kind:'guard'})}
    }
    // tracks across from one path to the next
    for(let i=1;i<ways;i++)if(r()<.55){const a=branches[i-1].pts,from=a[int(1,a.length-2)],to=branches[i].pts.slice(1,-1).reduce((p,q)=>Math.abs(q.z-from.z)<Math.abs(p.z-from.z)?q:p);
      road([from,{x:(from.x+to.x)/2+jit(3),z:(from.z+to.z)/2+jit(9)},to],CUT)}
    let used=null; // the path a puzzle hangs off, kept clear of other side trails
    if(withPuzzle.includes(s)){ // a side clearing off one of the outer paths, never the one with the dead end
      const outer=shuffle([branches[0],branches[ways-1]],r),b=outer.find(q=>q.flavour!='chest')||outer[0];
      const early=b.flavour=='chest'||r()<.5,from=b.pts[early?1:b.pts.length-2],id=M.puzzles.length;
      const at={x:(b.out>0?Math.max:Math.min)(...b.pts.map(p=>p.x))+b.out*19,z:from.z};used=b;
      road([from,at],SPUR);clearing(at,10.5);
      const shortcut=early&&b.flavour!='chest'&&from.z-b.pts[b.pts.length-2].z>27&&r()<.6;
      if(shortcut){const to=b.pts[b.pts.length-2],corner={x:at.x,z:to.z};road([at,corner,to],CUT,id)}
      M.puzzles.push({id,kind:kinds[id],x:at.x,z:at.z,terrain,section:s,reward:shortcut?'shortcut':'chest',door:shortcut?{x:at.x,z:at.z-13}:null,chest:shortcut?null:chest(at.x,at.z-7,true,id).id});
      guards.push({x:from.x+b.out*6,z:from.z,terrain,size:int(3,4),kind:'guard'});
    }
    // trails that wander off and stop
    for(const b of[branches[0],branches[ways-1]])if(b!==used&&r()<.6){
      const from=b.pts[int(1,b.pts.length-2)],bend={x:from.x+b.out*(9+r()*5),z:from.z+jit(9)},tip={x:bend.x+b.out*(3+r()*7),z:bend.z+jit(12)};
      road([from,bend,tip],CUT);clearing(tip,4+r()*3)}
    // places on the paths where a group may stand, a little apart and away from where the paths meet
    for(const b of branches){let carry=0;
      for(let i=1;i<b.pts.length;i++){const a=b.pts[i-1],c=b.pts[i],len=Math.hypot(c.x-a.x,c.z-a.z),ux=(c.x-a.x)/len,uz=(c.z-a.z)/len;
        for(let d=carry;d<len;d+=11.5){const x=a.x+ux*d,z=a.z+uz*d;
          if(z<za-(s?20:30)&&z>meet.z+8)spots.push({x,z,terrain,ux,uz,room:Math.max(2.5,Math.min(5,d,len-d))})}
        carry=(carry-len)%11.5;if(carry<0)carry+=11.5}}
    // between the paths: a stream, a lava flow or a wall of rock, in lengths that follow the bends
    for(let i=1;i<ways;i++){const a=branches[i-1].pts,b=branches[i].pts,top=Math.max(a.at(-1).z,b.at(-1).z)+22;
      for(let z=Math.min(a[0].z,b[0].z)-22;z>top+4;z-=18){const z1=Math.max(top,z-18),zm=(z+z1)/2;M.ribbons.push({x:(xAt(a,zm)+xAt(b,zm))/2,z0:z,z1,terrain})}}
    if(s<2){const gate={x:end.x,z:end.z-14},next={x:end.x,z:end.z-28};road([end,next],ROAD);M.gates.push(gate);M.rivers.push({x:end.x,z:end.z-4,terrain});A=next}
    else{const gate={x:end.x,z:end.z-14},arena={x:end.x,z:end.z-34,r:18};road([end,arena],ROAD);clearing(arena,arena.r);M.gates.push(gate);M.arena=arena;M.exit={x:arena.x,z:arena.z-14}}
  }
  if(r()<.65){const s=shops[r()*shops.length|0];M.shop={x:s.x,z:s.z,i:int(0,2)}}

  // share the foes out: guards first, the rest in groups along the paths
  const total=int(FOES[0],FOES[1]),rest=total-guards.reduce((t,g)=>t+g.size,0);
  const free=spots.filter(q=>guards.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>11)); // not on top of a guard
  const g=Math.min(free.length,Math.ceil(rest/5)),chosen=Array.from({length:g},(_,i)=>free[Math.floor((i+.5)*free.length/g)]);
  chosen.forEach((q,i)=>guards.push({x:q.x,z:q.z,terrain:q.terrain,size:Math.floor(rest/g)+(i<rest%g?1:0),kind:r()<.55?'patrol':'camp',
    a:{x:q.x-q.ux*q.room,z:q.z-q.uz*q.room},b:{x:q.x+q.ux*q.room,z:q.z+q.uz*q.room}}));
  M.groups=guards.map((q,id)=>{
    const[fighter,archer,brute]=TERRAINS[q.terrain].foes,foes=[];
    if(q.elite||r()<.3)foes.push(brute);
    const archers=int(0,Math.max(1,q.size/3|0));
    for(let i=0;i<archers&&foes.length<q.size;i++)foes.push(archer);
    while(foes.length<q.size)foes.push(fighter);
    const{size,...kept}=q;return{...kept,id,foes};
  });
  M.total=total;
  hamlets.forEach(build);
  if(from)join(M,from);
  const xs=M.segs.flatMap(s=>[s.ax,s.bx]);
  M.bounds={x0:Math.min(...xs)-24,x1:Math.max(...xs)+24,z0:M.arena.z-M.arena.r-20,z1:M.start.z+(from?LINK+20:24)};
  return M;
}
// ---------- One map into the next ----------
export const LINK=62; // from the middle of a boss arena to the middle of the next village
// where the map after this one starts from, and the seed it will have
export const after=M=>({seed:(Math.imul(M.seed,1103515245)+12345)>>>0,n:M.n+1,from:{x:M.arena.x,z:M.arena.z,land:M.terrains[2]}});
// north of this line a map is drawn by its own rules; south of it by the map before
export const edge=M=>M.from?M.from.z-22:Infinity;
// moves a map beyond the arena it follows, with the road that leads there
function join(M,from){
  const dx=from.x,dz=from.z-LINK,seen=new Set();
  const move=o=>{if(!o||typeof o!='object'||seen.has(o))return;seen.add(o);
    for(const k of['x','ax','bx','lane'])if(typeof o[k]=='number')o[k]+=dx;
    for(const k of['z','az','bz','z0','z1'])if(typeof o[k]=='number')o[k]+=dz;
    for(const v of Object.values(o))move(v)};
  move(M);
  M.from={...from};
  M.segs.push({ax:from.x,az:from.z,bx:dx,bz:dz,r:ROAD});
  M.circles.push({x:from.x,z:from.z,r:18,ghost:true}); // the arena behind: walked on, but already drawn
  M.houses=M.houses.filter(h=>Math.abs(h.x-dx)>6||h.z<dz+9); // none stands on the road in
  grids.delete(M); // where one can walk has changed
}

// ---------- Where one can walk ----------
const CELL=16,grids=new WeakMap();
function grid(M){
  let g=grids.get(M);if(g)return g;
  g={all:[...M.segs,...M.circles],cells:new Map()};
  for(const s of g.all){
    const seg=s.ax!==undefined,x0=(seg?Math.min(s.ax,s.bx):s.x)-s.r-8,x1=(seg?Math.max(s.ax,s.bx):s.x)+s.r+8,z0=(seg?Math.min(s.az,s.bz):s.z)-s.r-8,z1=(seg?Math.max(s.az,s.bz):s.z)+s.r+8;
    for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){
      const k=i+','+j;if(!g.cells.has(k))g.cells.set(k,[]);g.cells.get(k).push(s)}
  }
  grids.set(M,g);return g;
}
// How far outside the walkable land a point is (negative inside), and the nearest safe spot.
// open: the solved puzzles whose shortcuts may be walked; true counts every one
export function nearest(M,x,z,open){
  const g=grid(M),shut=s=>s.lock!==undefined&&open!==true&&!open?.includes(s.lock);let ex=1e9,bx=x,bz=z,list=g.cells.get(Math.floor(x/CELL)+','+Math.floor(z/CELL));
  if(!list?.some(s=>!shut(s)))list=g.all; // far from any road: look at all of them
  for(const s of list){
    if(shut(s))continue;
    let cx=s.x,cz=s.z;
    if(s.ax!==undefined){const dx=s.bx-s.ax,dz=s.bz-s.az,t=Math.max(0,Math.min(1,((x-s.ax)*dx+(z-s.az)*dz)/(dx*dx+dz*dz||1)));cx=s.ax+dx*t;cz=s.az+dz*t}
    const d=Math.hypot(x-cx,z-cz),e=d-s.r;
    if(e<ex){ex=e;bx=cx+(x-cx)/(d||1)*(s.r-.05);bz=cz+(z-cz)/(d||1)*(s.r-.05)}
  }
  return{ex,x:bx,z:bz};
}
// limit: the last gate passed has shut, so nothing goes back south of it
export function block(M,o,open,limit=Infinity){
  if(o.z>limit)o.z=limit;
  const q=nearest(M,o.x,o.z,open);
  if(q.ex<=0)return o;
  if(q.z<=limit){o.x=q.x;o.z=q.z;return o}
  const back=nearest(M,o.x,limit-3,open); // the nearest ground is behind a shut gate, so look ahead of it
  if(back.ex>0){o.x=back.x;o.z=Math.min(back.z,limit)}else o.z=limit-3;
  return o;
}
// Which land lies here: 0, 1 or 2 along the road, and how far into the change to the next
export const BLEND=22;
export const landId=(M,i)=>i<0?M.from.land:M.terrains[i];
export function mixAt(M,z){
  if(M.from){const b=M.from.z-41; // along the road in, the land behind gives way to this one
    if(z>b+BLEND)return{a:-1,b:-1,t:0};
    if(z>b-BLEND)return{a:-1,b:0,t:(b+BLEND-z)/(2*BLEND)}}
  for(let i=0;i<2;i++){const b=M.gates[i].z+4;
    if(z>b+BLEND)return{a:i,b:i,t:0};
    if(z>b-BLEND)return{a:i,b:i+1,t:(b+BLEND-z)/(2*BLEND)}}
  return{a:2,b:2,t:0};
}
export const terrainAt=(M,z)=>{const m=mixAt(M,z);return landId(M,m.t<.5?m.a:m.b)};

// ---------- Puzzles ----------
// The fewest presses that solve a stone puzzle. A few more than that are allowed before the noise brings trouble
export function minMoves(pz){
  const seen=new Set([pz.v.join()]);let now=[pz.v];
  for(let n=0;now.length;n++){
    const next=[];
    for(const v of now){if(v.join()==pz.goal.join())return n;
      for(let i=0;i<v.length;i++){const q={...pz,v,solved:false};Z.press(q,i);if(!seen.has(q.v.join())){seen.add(q.v.join());next.push(q.v)}}}
    now=next;
  }
  return 0;
}
export const moveBudget=pz=>minMoves(pz)+3;
// a and b are random numbers from 0 to 1
export const ambush=(a,b)=>a<ELITE_AMBUSH?{elite:true,n:1}:{elite:false,n:4+(b*3|0)};

// ---------- How hard, and what it pays ----------
// Foes grow with every map, checkpoint and kill. There is no top
export const levelFor=(map,cp,kills)=>1+map*3+cp+Math.floor(kills/70);
const BASE=3; // about as strong as the middle of the story's last chapter
export function foeScale(level){
  const n=level-1,scale=1+BASE*.35;
  return{scale,hp:1.25*(1+.14*n+.012*n*n),dmg:1.45*(1+.07*n+.002*n*n),bossHp:(1.6+.55*BASE)*(1+.16*n+.01*n*n),bossDmg:1.35*(1+.07*n+.002*n*n),xp:1+.08*n};
}
export const gearBonus=level=>20+3*level; // added to a found item's value
// Better rarities turn up as the level rises. v is a random number from 0 to 1
export const gearRarity=(v,level)=>v<Math.min(.2,.03+.004*level)?3:v<Math.min(.45,.12+.008*level)?2:v<Math.min(.75,.38+.01*level)?1:0;
export const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
