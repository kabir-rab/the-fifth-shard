// Class sets: the rules and the look of the four-piece Legendary sets. Plain data with no imports, so node can check it.

export const SET_CHANCE={boss:.025,mob:.001}; // chance of a set piece from one kill
// Does this kill drop a set piece? random01 is a number from 0 to 1, or a function giving one
export const rollSet=(boss,random01=Math.random)=>(typeof random01=='function'?random01():random01)<(boss?SET_CHANCE.boss:SET_CHANCE.mob);

const SLOT=['w','a','t','h'];
// The class that wears a set: a master is the Quintessence whatever form it takes
export const wearer=p=>p.ms?'showoff':p.c;
// A piece as it drops. v is the weapon's design; the bag works out its strength when it is picked up
export function setPiece(cls,slot=SLOT[Math.random()*4|0]){return SETS[cls]&&SLOT.includes(slot)?{slot,r:3,v:0,set:cls}:null}
// Always a little above the best ordinary Legendary found at the same place
export const setValue=(slot,bonus=0)=>Math.round((4*(slot=='a'?20:9)+8+bonus)*1.1/5)*5;
export const setName=(cls,slot)=>SETS[cls].n+' '+SETS[cls].pieces[slot];
// Set pieces worn. Friends' phones are only sent the letters of the worn slots, in p.st
export const setCount=hero=>!hero?0:hero.eq?SLOT.filter(k=>hero.eq[k]?.set&&hero.eq[k].set==wearer(hero)).length:(hero.st||'').length;
export const hasSet=(p,cls,n)=>wearer(p)==cls&&(p.st||'').length>=n;

// ---------- The look ----------
// Each piece: [slot, shape, colour, position, size, turn, glows], in the model's own units (arms out, feet on the floor)
const PI=Math.PI,H='h',A='a',C='t';
const both=(slot,shape,col,[x,y,z],size,[a,b,c]=[0,0,0],g=0)=>[[slot,shape,col,[x,y,z],size,[a,b,c],g],[slot,shape,col,[-x,y,z],size,[a,-b,-c],g]];
const one=(slot,shape,col,at,size,turn=[0,0,0],g=0)=>[[slot,shape,col,at,size,turn,g]];
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat();
const arc=(n,r,y,z,a0,a1)=>Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*i/(n-1);return[r*Math.sin(a),y+r*Math.cos(a),z,a]});

function knight(){
  const B=0x8a6a22,G=0xffd24a,L=0xfff3c0;
  return[ // winged helm with a sunburst
    ...both(H,'cone',L,[.74,2.18,-.05],[.2,.85,.07],[0,0,-.75],1),...both(H,'cone',G,[.76,1.98,-.08],[.18,.66,.06],[0,0,-1.15],1),...both(H,'cone',G,[.72,1.8,-.1],[.15,.5,.05],[0,0,-1.55],1),
    ...arc(7,.62,2.12,-.2,-1,1).flatMap(([x,y,z,a])=>one(H,'cone',L,[x,y+.18,z],[.09,.34,.06],[0,0,-a],1)),
    ...one(H,'gem',L,[0,2.14,.66],[.2,.28,.12],[0,0,0],1),
    ...both(A,'ball',B,[.55,1.25,0],[.6,.46,.66],[0,0,-.2]),...both(A,'band',G,[.58,1.16,0],[.6,.08,.66],[0,0,-.2],1),...both(A,'band',G,[.55,1.33,0],[.48,.05,.52],[0,0,-.2],1),
    ...both(A,'gem',L,[.62,1.52,.04],[.22,.34,.22],[0,0,0],1),...both(A,'ball',G,[.74,1.11,0],[.24,.27,.3],[0,0,0],1),
    ...one(A,'gem',L,[0,.95,.45],[.24,.3,.14],[0,0,0],1),
    ...seq(8,i=>{const a=i*PI/4;return one(A,'cone',G,[.2*Math.sin(a),.95+.2*Math.cos(a),.42],[.07,.17,.05],[0,0,-a],1)}),
    ...one(C,'band',G,[0,.56,0],[.82,.1,.74],[0,0,0],1),...one(C,'ball',G,[0,.52,.4],[.3,.3,.08],[0,0,0],1),...one(C,'ball',L,[0,.52,.45],[.14,.14,.07],[0,0,0],1)];
}
function ranger(){
  const B=0x1f4a2a,G=0x6dff4a,L=0xd8ffc0;
  return[ // antlers of living thorn
    ...both(H,'cone',G,[.56,2.42,-.05],[.13,.9,.13],[0,0,-.5],1),...both(H,'cone',L,[.86,2.45,-.05],[.09,.42,.09],[0,0,-1.25],1),...both(H,'cone',L,[.6,2.75,-.02],[.08,.4,.08],[0,0,.1],1),...both(H,'cone',G,[.92,2.72,-.06],[.07,.34,.07],[0,0,-.55],1),
    ...one(H,'gem',L,[0,2.3,.68],[.18,.26,.1],[0,0,0],1),
    ...[[1.34,-.02,1],[1.25,.12,.85],[1.2,-.16,.8]].flatMap(([y,z,s],i)=>both(A,'cone',i?B:G,[.62+i*.07,y+.06,z],[.2*s,.6*s,.08],[0,0,-1.15-i*.25],i?0:1)),
    ...both(A,'ball',B,[.5,1.22,0],[.42,.32,.5],[0,0,-.2]),...both(A,'band',G,[.73,1.11,0],[.27,.06,.3],[0,0,PI/2],1),
    ...[[1.08,-.2],[.95,-.05],[.82,.1],[.7,.24]].flatMap(([y,x])=>one(A,'cone',G,[x,y,.43],[.1,.24,.05],[0,0,.8],1)),
    ...one(C,'band',B,[0,.56,0],[.78,.1,.7]),...one(C,'gem',G,[.34,.46,.34],[.22,.36,.22],[0,0,0],1),...one(C,'ball',L,[-.06,.56,.37],[.14,.14,.08],[0,0,0],1),
    ...seq(3,i=>one(C,'cone',G,[.34+(i-1)*.1,.26,.34],[.06,.22,.04],[0,0,PI+(i-1)*.4],1))];
}
function mage(){
  const B=0x1d2a6a,G=0x4ac8ff,L=0xe8fbff;
  return[ // a ring of stars round the hat, and a star at its tip
    ...seq(7,i=>{const a=i*2*PI/7+.2;return one(H,'gem',i%2?L:G,[1.18*Math.sin(a),2.38+.1*Math.cos(a*2),1.18*Math.cos(a)],[.17,.26,.17],[0,0,0],1)}),
    ...one(H,'gem',L,[0,2.95,-.05],[.3,.44,.3],[0,0,0],1),...one(H,'band',G,[0,2.2,0],[1.02,.08,1.02],[0,0,0],1),
    ...both(A,'ball',B,[.52,1.22,0],[.44,.34,.52],[0,0,-.2]),...both(A,'gem',G,[.66,1.55,0],[.2,.42,.2],[0,0,-.35],1),...both(A,'gem',L,[.88,1.38,-.05],[.13,.26,.13],[0,0,-.8],1),
    ...one(A,'band',G,[0,1.2,.02],[.66,.07,.6],[.12,0,0],1),...one(A,'gem',L,[0,.96,.45],[.2,.28,.12],[0,0,0],1),...both(A,'box',G,[.14,.82,.43],[.05,.3,.04],[0,0,.35],1),
    ...both(A,'band',G,[.72,1.11,0],[.28,.06,.3],[0,0,PI/2],1),
    ...one(C,'gem',L,[-.82,.72,.3],[.24,.3,.24],[0,0,0],1),...one(C,'band',G,[-.82,.72,.3],[.42,.03,.42],[.5,0,.3],1),...one(C,'band',G,[-.82,.72,.3],[.36,.03,.36],[-.9,0,-.5],1)];
}
function rogue(){
  const B=0x3a1250,G=0xff3fd0,L=0xffd0f4;
  return[ // a night flower at the temple and thorns swept back
    ...seq(6,i=>{const a=i*PI/3;return one(H,'gem',G,[.66,2+.2*Math.cos(a),.3+.2*Math.sin(a)],[.12,.3,.14],[a,0,0],1)}),
    ...one(H,'ball',L,[.7,2,.3],[.14,.14,.14],[0,0,0],1),...both(H,'cone',G,[.3,2.38,-.3],[.09,.6,.05],[-.9,0,-.4],1),
    ...seq(3,i=>both(A,'cone',i==1?G:B,[.6+i*.08,1.34-i*.08,-.05],[.17,.52-i*.08,.1],[0,0,-.8-i*.35],i==1?1:0)),
    ...both(A,'ball',B,[.5,1.22,0],[.4,.3,.48],[0,0,-.2]),...both(A,'band',G,[.72,1.11,0],[.27,.05,.3],[0,0,PI/2],1),...both(A,'cone',L,[.73,1.29,-.06],[.07,.3,.05],[0,0,-.3],1),
    ...one(A,'box',G,[0,.92,.42],[.05,.52,.04],[0,0,.75],1),...one(A,'box',G,[0,.92,.42],[.05,.52,.04],[0,0,-.75],1),...one(A,'gem',L,[0,.92,.45],[.16,.2,.1],[0,0,0],1),
    ...one(C,'band',B,[0,.56,0],[.78,.1,.7]),
    ...[-.24,0,.24].flatMap(x=>one(C,'cone',G,[x,.38,.37-Math.abs(x)*.3],[.09,.3,.05],[0,0,PI],1)),
    ...one(C,'gem',L,[0,.57,.4],[.14,.18,.1],[0,0,0],1)];
}
function reaver(){
  const B=0x2a1614,G=0xff5a14,L=0xffc04a;
  return[ // great molten horns and a burning mane
    ...both(H,'cone',B,[.82,2.18,.02],[.3,.7,.3],[0,0,-1.25]),...both(H,'cone',G,[1.14,2.46,.02],[.19,.55,.19],[0,0,-.3],1),...both(H,'cone',L,[1.14,2.78,.02],[.1,.34,.1],[0,0,.25],1),
    ...[-.3,-.15,0,.15,.3].flatMap((x,i)=>one(H,'cone',i%2?L:G,[x,2.55-Math.abs(x)*.3,-.12],[.14,.55-Math.abs(x),.1],[-.35,0,-x],1)),
    ...both(A,'ball',B,[.55,1.26,0],[.62,.48,.66],[0,0,-.2]),...both(A,'cone',G,[.62,1.62,.08],[.16,.46,.16],[0,0,-.4],1),...both(A,'cone',L,[.85,1.48,-.05],[.13,.38,.13],[0,0,-1],1),...both(A,'cone',G,[.5,1.56,-.2],[.12,.34,.12],[-.5,0,-.15],1),
    ...both(A,'band',G,[.55,1.16,0],[.62,.06,.68],[0,0,-.2],1),...both(A,'band',G,[.72,1.11,0],[.3,.07,.34],[0,0,PI/2],1),
    ...[[-.12,1.03,.5],[.02,.93,-.6],[-.04,.8,.5],[.15,1.06,-.4]].flatMap(([x,y,a])=>one(A,'box',G,[x,y,.43],[.05,.2,.04],[0,0,a],1)),
    ...one(C,'band',B,[0,.56,0],[.84,.14,.76]),...one(C,'ball',B,[0,.54,.4],[.34,.32,.14]),...both(C,'gem',L,[.07,.57,.48],[.09,.07,.05],[0,0,0],1),...both(C,'cone',G,[.14,.4,.42],[.07,.2,.06],[0,0,PI-.3],1)];
}
function showoff(){
  // the master keeps its own armour; the set adds a ring of light and the five colours
  const five=[0xffd24a,0x6dff4a,0x4ac8ff,0xff3fd0,0xff5a14],W=0xf4ecff;
  return[
    ...arc(11,.98,2.05,-.45,-1.9,1.9).flatMap(([x,y,z,a])=>one(H,'gem',W,[x,y,z],[.12,.24,.1],[0,0,-a],1)),
    ...arc(5,.86,2.1,-.3,-1.05,1.05).flatMap(([x,y,z,a],i)=>one(H,'gem',five[i],[x,y+.22,z],[.2,.36,.16],[0,0,-a],1)),
    ...five.flatMap((c,i)=>one(A,'gem',c,[(i-2)*.15,.98-Math.abs(i-2)*.07,.47],[.11,.17,.09],[0,0,0],1)),
    ...seq(3,i=>both(A,'cone',W,[.8+i*.16,1.55-i*.2,-.25-i*.05],[.14,.75-i*.12,.05],[0,0,-.65-i*.35],1)),
    ...five.flatMap((c,i)=>{const a=(i-2)*.62;return one(C,'gem',c,[.95*Math.sin(a),.35+.1*Math.abs(i-2),.55*Math.cos(a)],[.14,.22,.14],[0,0,0],1)})];
}

// col is the set's colour, dark is what the hat, helm, hood or cap is made of
const set=(n,col,dark,[w,a,t,h],bonus,look)=>({n,col,dark,pieces:{w,a,t,h},bonus,look:look()});
export const SETS={
  knight:set('Dawnwarden',0xffd24a,0xc89a30,['Blade','Plate','Girdle','Helm'],['Bulwark lasts 50% longer','While shielded, hits are thrown back at attackers'],knight),
  ranger:set('Thornstalker',0x6dff4a,0x2c6a38,['Bow','Mantle','Belt','Hood'],['Volley fires 3 more arrows','Roll leaves a frost trap behind'],ranger),
  mage:set('Starcaller',0x4ac8ff,0x2a3c94,['Staff','Robes','Orb','Hat'],['Meteor covers 30% more ground','Every third Meteor falls three times'],mage),
  rogue:set('Nightbloom',0xff3fd0,0x54207a,['Fang','Shroud','Sash','Cap'],['+15% crit chance','Critical kills reset Shadow step'],rogue),
  reaver:set('Ashbringer',0xff5a14,0x4a2620,['Cleaver','Pauldrons','Girdle','Horns'],['Whirlwind heals for each foe hit','Blood rage lasts while you keep killing'],reaver),
  showoff:set('Fifth Light',0xf4ecff,null,['Blade','Wings','Stars','Halo'],['+10% damage in every form','Changing form sets off a burst'],showoff)};

// Which bone carries a piece, so it moves with the body
export function boneFor([slot,,,[x,y,z]]){
  if(slot=='h')return'head';
  if(slot=='t')return'hips';
  if(z<-.2)return'chest';
  const side=x>0?'l':'r';
  if(Math.abs(x)>=.7&&Math.abs(y-1.11)<.01)return'lowerarm'+side;
  return Math.abs(x)>=.45?'upperarm'+side:'chest';
}
