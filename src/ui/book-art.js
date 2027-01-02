// The story book's pictures, drawn as SVG.
// bookArt(id,{kind,locked}) -> an <svg viewBox="0 0 200 200"> string. id is a page id, or 'cover'.
// ids: cover, ember, king, breaking, dead, crypt, wood, mountain, water, throne, isles
// Flat shapes only: no gradients, clips or ids, so any number of pictures can share the page.

// class colours, as CL[kind].col in game/data.js; a boss played as a hero draws as its base class
const COL={knight:'#4aa3ff',ranger:'#55d66b',mage:'#b06cff',rogue:'#ff5d8f',reaver:'#ff4a2a',showoff:'#ffd257'};
const BASE={gravemaw:'knight',cinder:'mage',ironhide:'knight',sable:'ranger',drowned:'knight',nyx:'rogue',vexra:'mage',ashen:'knight'};
const SH=['#6fd98a','#ff8a3d','#f6d34c','#52c6ee','#ee4f6a']; // the five shards: crypt, roots, mountain, water, king
const INK='#1c1526',GOLD='#e8b84b',SKIN='#eab98f',BONE='#e6dfc8';

const P=(d,f,x='')=>`<path d="${d}" fill="${f}"${x}/>`;
const L=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const C=(x,y,r,f,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o?` opacity="${o}"`:''}/>`;
const E=(x,y,a,b,f,o)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${o?` opacity="${o}"`:''}/>`;
const R=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const G=(x,y,s,body,rot=0)=>`<g transform="translate(${x} ${y})${rot?` rotate(${rot})`:''} scale(${s})">${body}</g>`;
const bg=c=>R(0,0,200,200,c);
const glow=(x,y,r,c)=>C(x,y,r,c,.12)+C(x,y,r*.68,c,.16)+C(x,y,r*.4,c,.22);
const stars=(a,c='#fff4cf')=>a.map(([x,y],i)=>C(x,y,i%3?1:1.7,c,.85)).join('');
const flame=(x,y,s,a='#f2652a',b='#ffac33',c='#fff0a8')=>G(x,y,s,
 P('M0 20C-15 20-19 8-14-2C-11-8-6-10-7-20C0-16 3-11 3-6C6-9 8-12 7-16C15-8 19 1 15 9C12 17 7 20 0 20Z',a)+
 P('M0 19C-9 19-12 11-8 4C-6 0-2-2-1-9C6-3 12 5 9 12C7 17 4 19 0 19Z',b)+
 P('M0 18C-4 18-6 14-4 10C-2 7 0 6 1 2C5 7 7 12 4 16C3 17 2 18 0 18Z',c));
const shard=(x,y,s,c,rot=0)=>G(x,y,s,P('M0-18L9-3L5 14L-5 16L-9-2Z',c,` stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`)+P('M0-18L1 3L-5 16L-9-2Z','#fff',' opacity=".38"'),rot);

// The hero: feet at 0,0 and about 50 tall
function hero(kind,x,y,s){
 const k=COL[kind]?kind:BASE[kind]||'knight',c=COL[k],o=` stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
 let back='',front='',head=C(0,-36,7,SKIN,0)+C(-2.4,-36,1,INK)+C(2.4,-36,1,INK);
 const legs=P('M-7-14L-8 0H-2L0-10L2 0H8L7-14Z',INK),body=P('M-8-30Q0-34 8-30L11-11H-11Z',c,o)+R(-10,-18,20,3,INK);
 const hood=P('M-9-31Q-11-47 0-49Q11-47 9-31L6-34Q6-43 0-43Q-6-43-6-34Z',c,o);
 if(k=='knight'){
  head+=P('M-8-37Q-8-47 0-47Q8-47 8-37H2V-33H-2V-37Z','#c9d2e0',o)+P('M0-47Q2-54 9-52Q4-50 3-46Z',c);
  front=L('M13-18L19-46',INK,6)+L('M13-18L19-46','#eef3fa',3.2)+L('M9-21L18-18',GOLD,3)+P('M-20-29L-6-29V-18Q-7-9-13-6Q-19-9-20-18Z',c,o)+L('M-13-26V-11M-18-21H-8','#fff',2);
 }else if(k=='ranger'){
  back=P('M-8-31L-15-4H15L8-31Z','#24462f',o)+L('M-7-30L-14-46M-4-31L-9-48','#d9c08a',2);
  head+=hood;front=L('M13-46Q27-26 13-6','#a8703a',3.5)+L('M13-46L13-6','#f4ead0',1)+L('M5-24L24-26','#f4ead0',1.4);
 }else if(k=='mage'){
  back=L('M14-2L16-46','#8a5a30',3)+glow(16,-49,10,c)+C(16,-49,4,'#f3e4ff');
  head+=P('M-7-34Q0-22 7-34Q0-30-7-34Z','#f0ecf5')+P('M-14-40Q0-45 14-40Q0-36-14-40ZM-8-41L1-63L12-58L5-56L8-41Q0-44-8-41Z',c,o)+C(0,-48,1.6,GOLD);
 }else if(k=='rogue'){
  back=P('M-8-31L-13-6L-5-11L0-5L5-11L13-6L8-31Z','#5a2440',o);
  head+=hood+P('M-6-34H6L3-30H-3Z',c);
  front=L('M-11-20L-22-31M11-20L22-31',INK,5.5)+L('M-11-20L-22-31M11-20L22-31','#eef3fa',2.8)+L('M-13-23L-8-18M13-23L8-18',GOLD,2.4);
 }else if(k=='reaver'){
  back=P('M-9-32L-17-6H17L9-32Z','#5b1d18',o);
  head+=P('M-8-38Q0-49 8-38L4-40H-4Z','#6a5560',o)+P('M-6-42Q-18-43-16-55Q-12-47-3-46ZM6-42Q18-43 16-55Q12-47 3-46Z',BONE,o)+P('M-5-33Q0-25 5-33Z','#b0441f');
  front=L('M9-6L20-50','#8a5a30',3.6)+P('M18-49Q6-54 9-38Q14-42 17-40ZM20-49Q33-46 27-31Q24-39 18-39Z','#cfd6e2',o);
 }else{
  back=L('M-13-40A15 15 0 1 1 13-40',GOLD,2)+SH.map((h,i)=>{const a=Math.PI*(1+i/4);return shard(Math.cos(a)*18,-39+Math.sin(a)*18,.3,h,i*45-90)}).join('')+P('M-8-31L-16-3H16L8-31Z','#a6761f',o);
  head+=P('M-7-40L-8-48L-3-44L0-50L3-44L8-48L7-40Z',GOLD,o);
  front=L('M13-14L18-44',INK,5.5)+L('M13-14L18-44','#fff2c0',3)+L('M10-18L18-17',GOLD,3);
 }
 return G(x,y,s,E(0,0,15,3,'#000',.28)+back+legs+body+head+front);
}

const house=(x,y,s,w='#4a3550',r='#7a3d45')=>G(x,y,s,glow(0,-9,24,'#ffae3d')+R(-13,-16,26,16,w)+P('M-18-14L0-31L18-14Z',r)+R(7,-29,4,9,w)+R(-9,-11,6,6,'#ffd35a')+R(3,-11,6,11,'#ffb63d'));
const lantern=(x,y,s,f='#ffc84a')=>G(x,y,s,glow(0,0,24,f)+L('M-4-10Q0-18 4-10',INK,2)+R(-7,-10,14,3,INK)+R(-6,-7,12,14,f,2)+L('M0-7V7M-6-7V7M6-7V7',INK,1.4)+R(-8,7,16,3,INK));
const skull=(x,y,s,eye)=>G(x,y,s,C(0,0,8,BONE)+R(-4.5,4,9,6,BONE,2)+C(-3,0,2.4,INK)+C(3,0,2.4,INK)+(eye?C(-3,0,1,eye)+C(3,0,1,eye):'')+L('M-2 7V10M1 7V10',INK,1));
const hand=(x,y,s,rot=0)=>G(x,y,s,L('M0 14V0M0 2L-8-9M0 0L-3-13M0 0L3-13M0 2L8-8',BONE,3)+E(0,15,10,3,'#241a24'),rot);

const ART={
cover(){
 let s=C(100,100,88,'none')+`<circle cx="100" cy="100" r="86" fill="none" stroke="${GOLD}" stroke-width="3"/><circle cx="100" cy="100" r="78" fill="none" stroke="${GOLD}" stroke-width="1" stroke-dasharray="2 5"/>`+glow(100,102,52,'#ff9a2e');
 SH.forEach((c,i)=>{const a=i*72,t=(a-90)*Math.PI/180,u=(a-54)*Math.PI/180,X=100+Math.cos(t)*55,Y=100+Math.sin(t)*55;
  s+=G(100+Math.cos(u)*62,100+Math.sin(u)*62,1,P('M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z',GOLD))+`<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="19" fill="none" stroke="${GOLD}" stroke-width="1.2" opacity=".7"/>`+shard(+X.toFixed(1),+Y.toFixed(1),1.05,c,a)});
 return s+flame(100,99,1.6);
},
ember(){
 return bg('#18183a')+stars([[22,24],[48,14],[76,34],[128,18],[150,40],[182,16],[108,42],[34,52]])+C(164,32,11,'#f5ecc8')+C(159,28,10,'#18183a')+
 P('M0 112Q40 82 82 108Q130 76 200 104V200H0Z','#27264d')+glow(100,130,88,'#ff9a2e')+P('M0 140Q60 118 104 132Q154 118 200 136V200H0Z','#332a4a')+
 house(36,138,.9)+house(164,136,.95)+house(68,126,.6)+house(136,124,.6)+P('M0 170Q100 142 200 168V200H0Z','#4a3347')+
 P('M82 170H118L110 158H90Z','#8d7a78')+R(94,170,12,12,'#6d5c60')+flame(100,139,1.25)+house(36,184,1.05,'#5a4058','#8e4a46')+house(166,182,1.05,'#5a4058','#8e4a46')+
 P('M0 0Q34 20 12 48Q40 60 10 88Q28 108 0 122ZM200 0Q164 24 190 50Q162 66 192 92Q176 108 200 124Z','#0b0a1c',' opacity=".85"')+
 E(11,66,2,1.4,'#b9a8ff')+E(19,66,2,1.4,'#b9a8ff')+E(181,76,2,1.4,'#b9a8ff')+E(189,76,2,1.4,'#b9a8ff');
},
king(){
 return bg('#2a2142')+P('M40 200V78Q40 24 100 24Q160 24 160 78V200Z','#3c2e55')+stars([[76,48],[126,44],[104,36]])+R(0,174,200,26,'#4a3040')+
 lantern(32,92,1.4)+lantern(170,92,1.4)+L('M32 106L26 176M170 106L176 176','#6a4a38',4)+
 P('M64 98Q40 130 42 184H158Q160 130 136 98Z','#a83a48')+P('M78 100Q70 140 72 184H128Q130 140 122 100Z','#4d5aa0')+P('M62 100Q100 130 138 100L128 90Q100 106 72 90Z','#f2ead8')+
 [76,90,110,124].map((x,i)=>C(x,i%3?109:102,1.8,INK)).join('')+R(74,140,52,7,GOLD)+C(100,143,6,'#ff8a3d')+
 C(100,72,24,SKIN)+P('M76 70Q74 96 86 108Q100 122 114 108Q126 96 124 70Q118 86 110 84Q100 80 90 84Q82 86 76 70Z','#7a4a32')+L('M90 70Q94 66 98 70M102 70Q106 66 110 70',INK,2.4)+L('M92 91Q100 97 108 91','#f2d0b0',2.6)+C(86,80,4,'#e8886a',.6)+C(114,80,4,'#e8886a',.6)+
 P('M74 57L70 28L86 42L100 20L114 42L130 28L126 57Q100 48 74 57Z',GOLD,` stroke="${INK}" stroke-width="2" stroke-linejoin="round"`)+C(100,43,4.5,'#ee4f6a')+C(85,49,2.6,'#52c6ee')+C(115,49,2.6,'#6fd98a');
},
breaking(){
 let rays='',sh='';
 SH.forEach((c,i)=>{const a=i*72,t=(a-90)*Math.PI/180,X=+(100+Math.cos(t)*66).toFixed(1),Y=+(100+Math.sin(t)*66).toFixed(1),q=t+.17,w=t-.17,f=v=>v.toFixed(1);
  rays+=P(`M100 100L${f(100+Math.cos(w)*62)} ${f(100+Math.sin(w)*62)}L${f(100+Math.cos(q)*62)} ${f(100+Math.sin(q)*62)}Z`,c,' opacity=".45"');sh+=glow(X,Y,26,c)+shard(X,Y,1.35,c,a)});
 return bg('#1d1030')+stars([[20,30],[178,26],[24,168],[176,172],[62,18],[142,190]])+rays+glow(100,100,46,'#fff0b0')+
 P('M100 66L110 86L132 80L120 100L136 118L112 114L106 138L96 118L72 126L82 106L66 88L90 88Z','#fff3c4')+flame(100,97,1)+
 L('M100 74L94 66L97 56M122 94L132 96L138 90M109 122L112 132L106 140M78 112L68 110L62 116','#fff3c4',2)+sh;
},
dead(h){
 return bg('#33305c')+R(0,62,200,30,'#6a4a74')+R(0,86,200,30,'#c06a6e')+R(0,108,200,24,'#f0a066')+C(52,122,24,'#ffe09a')+stars([[24,18],[66,30],[150,14],[178,40],[110,22]])+
 P('M0 132V108L18 94L36 110V118L52 108L70 124V132ZM138 132V112L156 96L176 112V104L186 104V118L200 108V132Z','#3a2a48')+P('M0 128Q100 114 200 128V200H0Z','#4c3a4e')+
 glow(108,126,40,'#8affc0')+L('M84 134V82M132 134V82','#6a4630',6)+P('M72 88L108 62L144 88Z','#8e4a46')+L('M84 92H132','#6a4630',4)+L('M108 92V112','#e6d3a0',1.5)+R(102,108,12,10,'#8a5a30',2)+
 E(108,132,32,9,'#a89aa0')+E(108,132,24,5.5,'#9affc8')+P('M76 132Q108 148 140 132V160Q108 174 76 160Z','#877886')+L('M77 146Q108 160 139 146M94 141V153M122 141V153M108 156V166','#5d5064',2)+
 skull(108,122,1.15,'#6dffb0')+L('M96 133L90 122L93 114M120 133L128 124',BONE,3)+
 G(166,150,1.1,L('M0 24V6M-9 10H9M-7 16H7M-9 8L-17-6M9 8L15 18',BONE,3.5)+skull(0,-6,1.1,'#6dffb0'))+E(166,177,20,5,'#2c2030')+
 hand(28,158,1,-14)+hand(142,176,.9,10)+hand(92,182,.7,-6)+hero(h,52,188,1.3);
},
crypt(h){
 const arch=x=>P(`M${x} 150V62Q${x} 28 ${x+30} 22Q${x+60} 28 ${x+60} 62V150Z`,'#111f22')+L(`M${x} 150V62Q${x} 28 ${x+30} 22Q${x+60} 28 ${x+60} 62V150`,'#47625c',7);
 return bg('#1f3236')+arch(2)+arch(138)+arch(70)+R(0,150,200,50,'#1d4a48')+L('M12 164H52M118 172H170M40 190H96M150 154H188','#5fa99a',2,' opacity=".7"')+
 G(112,0,1,glow(0,100,56,'#6fd98a')+
  P('M-46 166Q-52 96-30 78Q0 58 30 78Q52 96 46 166Z','#556b4c')+P('M-34 84Q-62 84-60 116L-40 110ZM34 84Q62 84 60 116L40 110Z','#8b978c')+
  L('M-48 106Q-66 134-56 152M48 106Q66 134 56 152','#556b4c',15)+C(-56,156,11,'#8b978c')+C(56,156,11,'#8b978c')+
  P('M-24 72Q-26 36 0 34Q26 36 24 72L14 88H-14Z','#8b978c')+P('M-20 48Q-40 44-40 22Q-30 38-14 38ZM20 48Q40 44 40 22Q30 38 14 38Z',BONE)+
  P('M-18 62L-4 66L-6 72L-16 70ZM18 62L4 66L6 72L16 70Z','#b6ffc4')+P('M-13 80L-9 88L-5 80L-1 88L3 80L7 88L13 80Z',BONE)+
  P('M0 92L22 108L14 136H-14L-22 108Z',INK)+shard(0,113,1.15,SH[0])+L('M-18 100L18 132M18 100L-18 132','#a7b0a4',3))+
 E(112,168,58,7,'#0f2a2a',.8)+E(34,180,30,7,'#6a7a70')+hero(h,34,180,1.05)+skull(176,184,1)+skull(160,190,.7)+C(22,70,3,'#b6ffc4',.8)+C(182,96,2.4,'#b6ffc4',.8);
},
wood(){
 const tree=(x,y,s,c)=>G(x,y,s,L('M-6-6Q-14 6-30 2M0-4Q-2 10-14 16M6-6Q14 6 30 4M2-4Q8 8 18 16',c,6)+P('M-11 0Q-6-40-14-74L0-62L14-76Q6-40 11 0Z',c)+L('M-6-58Q-22-66-28-86M-20-66L-34-68M6-60Q22-66 26-88M22-72L36-76',c,5)+E(-4,-38,3,4,'#ffd35a')+E(5,-38,3,4,'#ffd35a')+L('M-5-26L-1-23L2-27L6-24','#ffd35a',1.8));
 return bg('#16302c')+C(100,62,44,'#2f5a48')+[14,50,152,186].map(x=>P(`M${x-8} 150L${x-4} 0H${x+5}L${x+9} 150Z`,'#21443a')).join('')+
 E(40,20,56,26,'#27503f')+E(164,18,58,28,'#27503f')+P('M0 150Q100 128 200 152V200H0Z','#2c2a26')+tree(34,168,1,'#5a4030')+tree(171,164,.95,'#4c3628')+
 glow(104,116,60,'#ff7a2a')+P('M74 178Q80 132 90 104Q86 70 106 66Q128 68 122 104Q136 134 144 178L124 170L112 182L98 170L84 180Z','#3a2e32')+
 P('M92 100Q86 62 108 60Q130 64 122 100Q108 112 92 100Z','#5a4648')+E(107,88,11,14,'#1a1214')+E(102,85,2.4,2,'#ffb03a')+E(112,85,2.4,2,'#ffb03a')+
 L('M92 66L84 48M104 61L104 42M118 66L128 50M94 52L88 52','#5a4648',3.5)+L('M98 112L92 132L100 146L92 164M118 114L124 134L116 148L126 166M108 140L108 160','#ff8a3d',2.6)+
 L('M92 112Q76 128 94 134M122 112Q138 128 118 134','#5a4648',8)+glow(106,128,18,'#ffb03a')+shard(106,126,.85,SH[1])+
 L('M10 196Q40 166 62 188Q80 198 92 184M190 194Q166 170 140 190Q128 198 116 190','#6d4c36',7)+
 [[60,100],[150,80],[138,130],[68,50],[166,120],[46,132]].map(([x,y])=>C(x,y,2,'#ffb03a',.9)).join('');
},
mountain(h){
 return bg('#7fa6d0')+R(0,0,200,50,'#5c7fb4')+glow(100,96,62,'#ffd35a')+C(100,96,18,'#ffe58a')+
 P('M-10 160L46 34L96 160Z','#5a6f9c')+P('M104 160L158 24L214 160Z','#4f6390')+P('M46 34L62 70L52 64L44 74L38 64L30 70ZM158 24L176 66L166 60L156 72L148 60L140 68Z','#f4f8ff')+
 P('M54 160V92H72V160ZM128 160V92H146V160Z','#6d7488')+P('M50 94L63 78L76 94ZM124 94L137 78L150 94Z','#f4f8ff')+L('M70 102Q100 68 130 102','#6d7488',11)+L('M72 96Q100 66 128 96','#f4f8ff',3)+
 [78,84,117,123].map(x=>P(`M${x-2} 90H${x+2}L${x} 106Z`,'#dff4ff')).join('')+
 P('M0 152Q60 134 100 160Q144 134 200 148V200H0Z','#e8f0fc')+P('M84 158L100 142L118 160L156 200H52Z','#c7d6ee')+
 P('M200 124L164 130L140 150L156 160L200 156Z','#3f4a6a')+P('M200 120L164 127L140 150L168 138L200 136Z','#f4f8ff')+
 G(165,130,1.15,P('M-6-28Q-20-16-18 0L-4-4Z','#b0462e')+L('M-4-12L-8 0M4-12L7-1',INK,4)+P('M-7-28H7L9-10H-9Z','#3f7a3a')+C(0,-34,6,SKIN)+P('M-7-33Q-8-45 2-43Q10-41 7-32L4-38H-3Z','#2c5530')+L('M-17-48Q-34-26-17-4',INK,3)+L('M-17-48L6-25L-17-4','#fff',1)+L('M-28-26L6-25',INK,1.6)+P('M-33-26L-26-30V-22Z',SH[2])+L('M0-25L6-25','#3f7a3a',4))+
 shard(100,122,.8,SH[2])+hero(h,50,187,1.05)+stars([[20,26],[70,18],[92,48],[124,30],[186,66],[14,90],[112,130],[34,120],[130,182],[182,180]],'#fff');
},
water(){
 const book=(x,y,r,c)=>G(x,y,1,R(-10,-7,20,14,c,1.5)+R(-8,-5,16,3,'#f1e7c6')+L('M-5 2H5',GOLD,1.4),r);
 return bg('#0f3550')+R(0,0,200,44,'#1d5a78')+P('M30 0H66L96 150H70ZM112 0H134L190 130H166Z','#8fe0e8',' opacity=".1"')+L('M0 22Q12 14 25 22T50 22T75 22T100 22T125 22T150 22T175 22T200 22','#9fe8ee',2.5)+
 R(40,62,62,138,'#3d6a78')+P('M32 66L71 24L110 66Z','#2a4d60')+L('M71 24V12M66 16H76','#7fb0b4',2.5)+P('M53 112V90Q53 74 71 74Q89 74 89 90V112Z','#0c2436')+
 G(71,92,1,P('M-12 12Q-9 9-8-2Q-7-12 0-12Q7-12 8-2Q9 9 12 12Z',GOLD)+C(0,15,3.5,GOLD)+L('M0-17V-12',GOLD,2),12)+L('M88 84Q96 92 88 100M95 78Q108 92 95 106','#9fe8ee',1.8)+
 [126,148].map(y=>R(48,y,46,3,'#8ab8b4')+[50,56,61,69,75,83,88].map((x,i)=>R(x,y-14+i%3*2,4,14-i%3*2,SH[(i+3)%5])).join('')).join('')+
 P('M0 178Q60 164 104 180Q150 166 200 174V200H0Z','#1d3f46')+L('M14 186Q4 164 16 150Q26 136 14 122M30 190Q40 174 28 160M188 184Q198 162 186 146','#3f8a68',5)+
 book(24,66,-22,'#a83a48')+book(118,174,14,'#6a4a90')+book(178,40,26,'#3f7a58')+
 glow(150,112,46,'#c05ab8')+P('M150 62Q124 70 128 104L116 166L134 152L140 176L152 156L164 178L170 154L186 164L172 104Q176 70 150 62Z','#2a1638')+E(150,90,13,16,'#0d0716')+E(144,88,3.4,1.8,'#ff7ac8')+E(156,88,3.4,1.8,'#ff7ac8')+
 L('M134 112L116 104M166 112L184 100','#2a1638',7)+L('M116 104L100 88M184 100L190 76','#e4f2ff',3)+shard(150,124,.8,SH[3])+
 [[112,50],[116,36],[108,26],[30,100],[160,190],[190,120]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${2+i%3}" fill="none" stroke="#bdf0f4" stroke-width="1.2"/>`).join('');
},
throne(h){
 const ring=SH.map((c,i)=>{const a=(i*72-90)*Math.PI/180;return shard(+(100+Math.cos(a)*33).toFixed(1),+(58+Math.sin(a)*33).toFixed(1),.65,c,i*72)}).join('');
 return bg('#2b2036')+[10,174].map(x=>R(x,0,16,152,'#453452')+R(x-4,146,24,8,'#5a4666')).join('')+P('M134 152V66L143 50L152 70L161 46L170 66V152Z','#17101f')+R(0,152,200,48,'#4a3548')+P('M72 152H128L160 200H40Z','#8e3444')+
 glow(100,58,68,'#ffc247')+`<circle cx="100" cy="58" r="33" fill="none" stroke="${GOLD}" stroke-width="1.5" stroke-dasharray="3 4"/>`+flame(100,56,1.45)+ring+
 G(146,184,1.2,E(0,0,30,4,'#000',.3)+P('M4-46Q30-34 28-1H0Z','#5d2530')+L('M10-16L-14-14L-12-2M12-14L20-2H28','#2c2430',9)+P('M-8-44Q6-52 16-40L18-14H-4Z','#5a4e5c')+L('M-2-38L-18-32L-28-40M4-34L-14-26L-26-34','#73667a',5.5)+E(-29,-39,4,2.6,SKIN)+E(-27,-33,4,2.6,SKIN)+
  C(-8,-51,8.5,'#d8bfa8')+P('M-16-49Q-18-34-8-32Q-2-36 0-48Q-6-42-16-49Z','#b9b4bc')+L('M-14-53L-10-52M-6-52L-2-53',INK,1.6)+P('M-15-58L-17-70L-11-64L-7-73L-3-64L4-69L0-56Z','#a8924e',` stroke="${INK}" stroke-width="1"`))+
 hero(h,48,186,1.35);
},
isles(h){
 const isle=(x,y,s,top='')=>G(x,y,s,P('M-40 0Q-30 24-8 30L0 46L8 28Q30 22 40 0Z','#6d5470')+P('M-26 10L-16 26L-10 12ZM10 12L18 24L28 8Z','#574260')+E(0,0,40,9,'#6fb56a')+top);
 const pine=x=>P(`M${x} -30L${x+9} -4H${x-9}Z`,'#3f7d58');
 return bg('#6f9fd8')+R(0,120,200,40,'#a9c6ea')+R(0,160,200,40,'#f1d6c4')+C(164,34,17,'#fff0b8')+
 isle(42,72,.8,pine(-16)+pine(4)+house(24,0,.6))+isle(166,104,.62,pine(0))+isle(104,32,.35,pine(-8))+
 [[20,128],[74,140],[170,150],[130,58]].map(([x,y])=>E(x,y,26,8,'#fff',.75)+E(x+8,y-6,13,8,'#fff',.75)).join('')+
 G(108,100,1.05,
  P('M4-6Q8-48 54-46Q40-38 44-28Q32-30 32-18Q22-22 18-2Z','#d8563e')+L('M4-6Q26-34 54-46M8-10L32-18','#8e2f34',2)+
  L('M26 14Q54 28 52 4Q52-6 62-8','#3fae9a',9)+P('M58-6L70-16L68-2Z','#d8563e')+
  E(10,8,26,17,'#3fae9a')+E(6,15,18,9,'#f3e2a8')+L('M-6 0Q-18-12-26-22','#3fae9a',15)+L('M2 22L0 32M24 20L28 30','#2f8a7c',7)+
  E(-32,-28,17,13,'#3fae9a')+E(-47,-24,10,7.5,'#3fae9a')+P('M-26-38L-14-52L-19-34ZM-36-40L-32-54L-28-40Z','#f3e2a8')+C(-34,-31,4.2,'#fff')+C(-35,-31,2.4,INK)+C(-53,-26,1.2,INK)+L('M-52-20Q-46-18-40-21',INK,1.3)+
  P('M-2-8Q-6-36 26-38Q16-30 20-22Q10-22 8-8Z','#ee7a52')+L('M-26-14Q-22 2-14 6',INK,1.5)+lantern(-14,18,1,'#bfe6ff'))+
 isle(52,174,1.15)+hero(h,44,174,1.05);
}};

const LOCKED=bg('#d9ceb2')+R(30,18,140,164,'#e9e0c8',6)+L('M30 24V176','#c4b696',3)+L('M56 44H144M56 156H144M64 132H136M74 142H126','#c9bc9e',3)+
 `<circle cx="100" cy="88" r="30" fill="none" stroke="#c4b595" stroke-width="2" stroke-dasharray="3 5"/>`+L('M91 86V78Q91 68 100 68Q109 68 109 78V86','#9c8d72',5)+R(84,84,32,25,'#9c8d72',4)+C(100,94,4,'#e9e0c8')+R(98,95,4,8,'#e9e0c8')+
 L('M46 40Q52 30 62 34M154 160Q148 170 138 166','#b9a985',2);
const NAME={cover:'Five shards around a flame',ember:'A village of hearths holding back the night',king:'The good king by lantern light',breaking:'The Ember breaking into five shards',dead:'The dead rising at the well of Ashfall',crypt:'Gravemaw in the sunken crypt',wood:'Mother Cinder among the walking roots',mountain:'The huntress Sable Arrow at Frostgate Pass',water:'Nyx by the drowned bell tower',throne:'The Ashen King kneeling before the whole Ember',isles:'A young dragon with a lantern among floating islands'};

export function bookArt(id,{kind='knight',locked=false}={}){
 const ok=Object.hasOwn(ART,id),hide=locked||!ok;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${hide?'Not yet written':NAME[id]}">${hide?LOCKED:ART[id](kind)}</svg>`;
}
