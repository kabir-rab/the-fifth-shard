// The Quintessence's armour: black plate, gold crown, horns and war pauldrons, and five shards at its back.
// Plain data in the model's own units (arms out, feet on the floor), so it can be drawn and checked anywhere.
// [bone, shape, colour, position, size, turn, glow 0..1]
const GOLD=0xffc21f,DEEP=0xb8790a,PALE=0xffe9a0,BLACK=0x1d1430,RED=0xc4122f;
const both=(bone,shape,colour,[x,y,z],size,[rx,ry,rz],g)=>[[bone+'l',shape,colour,[x,y,z],size,[rx,ry,rz],g],[bone+'r',shape,colour,[-x,y,z],size,[rx,-ry,-rz],g]];
const head=(shape,colour,[x,y,z],size,turn,g)=>[['head',shape,colour,[x,y,z],size,turn,g],['head',shape,colour,[-x,y,z],size,[turn[0],-turn[1],-turn[2]],g]];
export const REGALIA=[
  // crown: a heavy band, five points and a red stone
  ['head','band',GOLD,[0,2.08,0],[1.02,.16,1.02],[0,0,0],.45],
  ['head','cone',GOLD,[0,2.36,.47],[.17,.46,.12],[.12,0,0],.5],
  ...head('cone',GOLD,[.3,2.3,.4],[.13,.32,.1],[.1,0,-.2],.5),
  ...head('cone',GOLD,[.5,2.28,.08],[.12,.28,.12],[0,0,-.35],.5),
  ['head','gem',RED,[0,2.09,.53],[.17,.22,.1],[0,0,0],.9],
  // horns sweeping out and up from the temples
  ...head('cone',BLACK,[.66,2.08,-.02],[.22,.46,.22],[0,0,-1.1],0),
  ...head('cone',PALE,[.85,2.34,-.02],[.13,.4,.13],[0,0,-.3],.35),
  // war pauldrons: broad, with a gold rim and two blades each
  ...both('upperarm','ball',BLACK,[.53,1.23,0],[.56,.44,.62],[0,0,-.2],0),
  ...both('upperarm','band',GOLD,[.55,1.14,0],[.56,.07,.62],[0,0,-.2],.5),
  ...both('upperarm','ball',GOLD,[.58,1.42,.05],[.2,.14,.24],[0,0,-.3],.45),
  ...both('upperarm','cone',GOLD,[.66,1.6,.02],[.16,.48,.16],[0,0,-.55],.55),
  ...both('upperarm','cone',DEEP,[.84,1.38,-.08],[.13,.38,.13],[0,0,-1.15],.3),
  // gauntlets
  ...both('lowerarm','ball',GOLD,[.72,1.11,0],[.24,.27,.3],[0,0,0],.35),
  // chest: the shard itself, a gorget and a lion-gold belt
  ['chest','band',GOLD,[0,1.19,.02],[.62,.09,.56],[.12,0,0],.45],
  ['chest','gem',PALE,[0,.93,.42],[.22,.34,.14],[0,0,0],1],
  ...[[.17,1],[-.17,-1]].map(([x,s])=>['chest','box',GOLD,[x,.96,.38],[.24,.07,.05],[0,0,.55*s],.5]),
  ['hips','band',GOLD,[0,.56,0],[.8,.13,.72],[0,0,0],.4],
  ['hips','gem',RED,[0,.55,.37],[.16,.18,.09],[0,0,0],.8],
  ['hips','cone',GOLD,[0,.4,.36],[.24,.24,.06],[0,0,3.14159],.4]];
// the five shards that hang behind the master, in the colour of each class it commands: knight, ranger, mage, rogue, reaver
export const HALO={at:[0,1.58,-.62],radius:.9,angles:[0,1.257,-1.257,2.513,-2.513],size:[.17,.36,.12]};
export const PLATE={cape:0x8a0f2c}; // the master's own cloak, unless an achievement cape is worn
