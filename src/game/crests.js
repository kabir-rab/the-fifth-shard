// The crest on every cape. Drawn in a 100 by 100 square as filled shapes, so the same design serves
// the 3D cape, the profile list and the tests. [path, colour, fill rule]
const poly=points=>'M'+points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')+'Z';
const circle=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`;
const star=(x,y,points,outer,inner,turn=0)=>poly(Array.from({length:points*2},(_,i)=>{const a=turn+i*Math.PI/points,r=i%2?inner:outer;return[x+Math.sin(a)*r,y-Math.cos(a)*r]}));
const spin=(list,deg,cx,cy)=>{const a=deg*Math.PI/180;return poly(list.map(([x,y])=>[cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a)]))};
const dagger=deg=>[[[0,-46],[7,-30],[5,12],[-5,12],[-7,-30]],[[-15,12],[15,12],[15,19],[-15,19]],[[-3.500,19],[3.500,19],[3.500,36],[-3.500,36]],[[0,34],[6,40],[0,46],[-6,40]]].map(p=>spin(p,deg,50,50)).join('');

const IVORY='#fff6dc',GOLD='#ffd24a',INK='#1b1030';

export const CRESTS={
  // ---- worn as it comes: one for each class ----
  knight:{name:'Oath Shield',layers:[
    ['M14 10H86V46C86 72 68 86 50 96C32 86 14 72 14 46Z',IVORY],
    ['M22 18H78V46C78 66 64 78 50 86C36 78 22 66 22 46Z','#2a6fd6'],
    ['M46 24L50 18L54 24V54H68V62H54V76H46V62H32V54H46Z',GOLD]]},
  ranger:{name:'Greenwood Stag',layers:[
    ['M43 52L33 40L17 38L5 22L17 30L24 30L13 8L28 27L34 31L31 5L40 31L48 50ZM57 52L67 40L83 38L95 22L83 30L76 30L87 8L72 27L66 31L69 5L60 31L52 50Z',GOLD],
    ['M50 96L40 76L37 62L20 54L37 52L43 46H57L63 52L80 54L63 62L60 76Z',IVORY],
    ['M39 61L47 63L42 68ZM61 61L53 63L58 68ZM45 84H55L50 90Z',INK]]},
  mage:{name:'Seer Star',layers:[
    [star(50,50,8,48,24),IVORY],
    ['M18 50Q50 20 82 50Q50 80 18 50Z',INK],
    [circle(50,50,14),GOLD],[circle(50,50,6),INK],[circle(54,45,3),IVORY]]},
  rogue:{name:'Crossed Fangs',layers:[
    [dagger(-40),IVORY],[dagger(40),IVORY],
    [circle(50,50,11),INK],['M50 41C55 48 58 51 58 55A8 8 0 0 1 42 55C42 51 45 48 50 41Z','#ff4d6d']]},
  // ---- earned with achievement stars, in the order of CAPES ----
  crimson:{name:'Dire Wolf',layers:[
    ['M50 96L36 78L18 70L27 59L10 48L23 40L17 4L40 25L50 20L60 25L83 4L77 40L90 48L73 59L82 70L64 78Z',IVORY],
    ['M23 15L37 29L26 36ZM77 15L63 29L74 36Z','#a8102a'],
    ['M28 46L45 52L34 57ZM72 46L55 52L66 57Z',INK],
    ['M41 74H59L50 84ZM48 58H52V72H48Z',INK]]},
  emerald:{name:'World Tree',layers:[
    [circle(50,50,48)+circle(50,50,42),GOLD,'evenodd'],
    [[[50,22,13],[31,32,11],[69,32,11],[22,48,9],[78,48,9],[39,19,9],[61,19,9],[36,42,8],[64,42,8]].map(([x,y,r])=>circle(x,y,r)).join(''),'#c8ffb0'],
    ['M44 82C47 72 47 66 44 59L29 47L34 42L46 51V32H54V51L66 42L71 47L56 59C53 66 53 72 56 82L72 90L57 87L50 95L43 87L28 90Z',IVORY]]},
  sapphire:{name:'Moon and Tide',layers:[
    ['M56 4A32 32 0 1 0 88 50A26 26 0 1 1 56 4Z',IVORY],
    [star(20,20,4,13,3.500)+star(14,46,4,8,2.500)+star(80,16,4,7,2),GOLD],
    ['M4 66Q15.500 54 27 66T50 66T73 66T96 66V74Q84.500 86 73 74T50 74T27 74T4 74Z','#9fe6ff'],
    ['M10 84Q20 74 30 84T50 84T70 84T90 84V91Q80 101 70 91T50 91T30 91T10 91Z',IVORY]]},
  gold:{name:'Sun Crown',layers:[
    [star(50,50,12,49,31),'#5a2400'],
    [circle(50,50,29),'#8a3a00'],
    ['M30 62L27 35L40 47L50 28L60 47L73 35L70 62Z',IVORY],
    ['M30 66H70V73H30Z',IVORY],
    [circle(50,56,4.500),'#d42a3a']]},
  ember:{name:'Phoenix',layers:[
    ['M50 46C40 40 28 28 6 4C8 20 13 28 20 33C14 33 8 31 3 27C7 42 16 48 26 50C20 52 14 52 9 50C18 63 32 66 45 61ZM50 46C60 40 72 28 94 4C92 20 87 28 80 33C86 33 92 31 97 27C93 42 84 48 74 50C80 52 86 52 91 50C82 63 68 66 55 61Z',GOLD],
    ['M45 62C43 75 36 85 25 94C39 93 45 87 50 78C55 87 61 93 75 94C64 85 57 75 55 62Z','#ffe9a0'],
    ['M50 27C57 34 59 48 55 63L50 72L45 63C41 48 43 34 50 27Z',IVORY],
    [circle(50,24,8),IVORY],['M46 17L50 4L54 17ZM40 20L36 9L47 17ZM60 20L64 9L53 17Z',GOLD],['M47 25L53 25L50 33Z','#d42a3a']]},
  // ---- the master ----
  showoff:{name:'The Fifth Shard',layers:[
    ...['#4aa3ff','#55d66b','#b06cff','#ff5d8f','#ff4a2a'].map((c,i)=>{const a=i*Math.PI*2/5,x=50+Math.sin(a)*35,y=52-Math.cos(a)*35;return[spin([[0,-15],[8,0],[0,15],[-8,0]],i*72,x,y),c]}),
    ['M34 62L31 40L42 51L50 34L58 51L69 40L66 62ZM34 66H66V72H34Z',GOLD]]}};

// The names of the earned capes' crests, by cape number (0 is the cape as worn)
const EARNED=[null,'crimson','emerald','sapphire','gold','ember'];
// Which crest a hero shows. kind is the class (showoff included), cape the number of the cape worn
export const crestFor=(kind,cape)=>EARNED[cape|0]||(CRESTS[kind]?kind:null);
export const crestSvg=key=>CRESTS[key]?`<svg class="crest" viewBox="0 0 100 100" aria-label="${CRESTS[key].name}">${CRESTS[key].layers.map(([d,c,r])=>`<path d="${d}" fill="${c}" stroke="#0008" stroke-width="3" paint-order="stroke"${r?` fill-rule="${r}"`:''}/>`).join('')}</svg>`:'';

// The whole cloth, painted flat: its colour, a hem and the crest where it shows below the head
export const CLOTH={w:256,h:300};
export function paintCape(x,key,colour){
  const{w,h}=CLOTH;
  x.fillStyle=colour;x.fillRect(0,0,w,h);
  const shade=x.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#0005');shade.addColorStop(.45,'#0000');shade.addColorStop(1,'#0004');x.fillStyle=shade;x.fillRect(0,0,w,h);
  x.fillStyle=key=='gold'?'#8a3a00':GOLD;x.fillRect(0,h-22,w,9);x.fillStyle='#0006';x.fillRect(0,h-13,w,4);
  const c=CRESTS[key];if(!c)return;
  x.save();x.translate(w/2-80,h*.65-80);x.scale(1.6,1.6);x.lineJoin='round';
  for(const[d,fill,rule]of c.layers){const p=new Path2D(d);x.lineWidth=4.500;x.strokeStyle='#0008';x.stroke(p);x.fillStyle=fill;x.fill(p,rule||'nonzero')}
  x.restore();
}
