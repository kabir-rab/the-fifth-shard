// Achievements, titles, stats, the share card and scanning another player's code.
// The screens here only draw and answer taps; the counting lives in game/progress.js.
import QRCode from 'qrcode';
import {$,CL,esc,load,save} from '../game/data.js';
import * as A from '../game/achievements.js';
import * as P from '../game/progress.js';
import * as C from '../game/card.js';
import {BACKS} from '../game/avatar.js';
import {stats} from '../game/records.js';
import {face,figure} from './portrait.js';
import {emblem,drawEmblem} from './emblem.js';
import {lockAttrs} from './lock.js';
import {profileScreen} from './profile.js';
import {CAMERA,qrReader} from './scan.js';

const fmt=n=>(n|0).toLocaleString('en-GB'),hex=c=>'#'+c.toString(16).padStart(6,'0');
// The badge colours are defined once for the whole page, outside anything that can be hidden
function gradients(){
  if(document.getElementById('medalDefs'))return;
  document.body.insertAdjacentHTML('beforeend',`<svg id="medalDefs" width="0" height="0" aria-hidden="true" style="position:absolute">${Object.entries({...A.TIERS,locked:['#4a4270','#2a2450']}).map(([k,[a,b]])=>`<linearGradient id="medal-${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`).join('')}</svg>`);
}
export function badge(icon,tier,size=46,level=''){
  const t=A.TIERS[tier],a=t?.[0],c=t?A.HUE[icon]:A.HUE.lock;
  gradients();
  return `<svg class="medal" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" >${t?`<path d="M32 2l26 15v30L32 62 6 47V17z" fill="none" stroke="${a}" stroke-opacity=".3" stroke-width="5"/>`:''}<path d="M32 2l26 15v30L32 62 6 47V17z" fill="url(#medal-${t?tier:'locked'})"/><path d="M32 8l21 12v24L32 56 11 44V20z" fill="#140f2b"/><path d="M32 8l21 12v24L32 56 11 44V20z" fill="${c}" opacity=".18"/><path d="${A.ICONS[icon]}" transform="translate(17 17) scale(1.25)" fill="none" stroke="${c}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>${level?`<rect x="15" y="49" width="34" height="13" rx="6" fill="#140f2b" stroke="${a}" stroke-width="1.500"/><text x="32" y="59" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${level}</text>`:''}</svg>`;
}
const medal=(a,level,size)=>badge(a.icon,level?A.tierOf(a,level):null,size,a.list&&level?A.roman(level):'');
export const titleHtml=(tt,f)=>A.TITLES[tt]?`<span class="ttl" style="color:${A.TITLES[tt].color}">${A.titleName(tt,f)}</span> `:'';

// ---------- Pop-up banners ----------
let showing=null;
export function pumpBanner(busy,sound){
  if(showing||busy||!P.waiting())return;
  const n=P.nextBanner(),e=$('#earned');if(!n||!e)return;
  if(n.title){
    const t=A.TITLES[n.title];
    e.innerHTML=`${badge('crown','gold',54)}<div><small>NEW TITLE UNLOCKED</small><b style="color:${t.color}">${t.names.join(' / ')}</b><span>Wear it from Achievements, under Titles</span></div>`;
  }else{
    const{a,level}=n,next=level<A.maxLevel(a)&&a.list?' · next: '+fmt(A.goal(a,level+1)):'';
    e.innerHTML=`${medal(a,level,46)}<div><small>ACHIEVEMENT EARNED</small><b>${a.name}${a.list?' '+A.roman(level):''}</b><span>${a.text(a.list?A.goal(a,level):a.need)}${next}</span></div><strong>+${A.TIERS[A.tierOf(a,level)][2]} ★</strong>`;
  }
  e.className=n.title?'big':'';
  sound(n.title?'clear':'level');navigator.vibrate?.(n.title?[60,60,60]:40);
  showing=setTimeout(()=>{e.className='hide';showing=setTimeout(()=>showing=null,300)},n.title?5000:3000);
}
// What this run or stage brought, for the end screens
export function earnedHtml(){
  const run=P.thisRun(),next=P.near();
  const rows=run.slice(-4).map(({a,level})=>`<li>${medal(a,level,30)}<b>${a.name}${a.list?' '+A.roman(level):''}</b></li>`).join('');
  return `${run.length?`<div class="earns"><small>${run.length} achievement${run.length>1?'s':''} earned</small><ul>${rows}</ul></div>`:''}${next?`<p class="closest">Closest next: ${next.a.name}${next.a.list?' '+A.roman(next.level):''}, ${fmt(next.have)} of ${fmt(next.need)}</p>`:''}`;
}

// ---------- Screens ----------
let tab='all';
const head=(back,title,right='')=>`${back}<header class="ahead"><h2>${title}</h2>${right}</header>`;
function card(a,values,got,isNew){
  const level=got[a.id]|0,max=A.maxLevel(a);
  if(a.hidden&&!level)return `<div class="acard" data-id="${a.id}" tabindex="0" ${lockAttrs('Hidden achievement','A surprise: keep playing to find it.')}>${badge('lock',null,46)}<div><b>Hidden</b><small>Keep playing to find it</small></div></div>`;
  const done=level>=max,need=a.list?A.goal(a,done?level:level+1):a.need,have=Math.min(need,values[a.key]||0);
  return `<div class="acard${done?' done':''}${isNew?' new':''}" data-id="${a.id}">${medal(a,level,46)}<div><b>${a.name}${a.list&&level?' '+A.roman(level):''}</b><small>${a.text(need)}</small><i class="bar"><i style="width:${need>1?have/need*100:done?100:0}%;background:${A.HUE[a.icon]}"></i></i><em>${need>1?fmt(have)+' / '+fmt(need):done?'':'Not yet'}${done?' ✓ Earned':''}</em></div>${isNew?'<i class="newm">NEW</i>':''}</div>`;
}

// ---------- New achievements ----------
// One stay on a tab: the order it was opened in, and what wears the NEW mark until the player moves on
let visit=null,watcher=null;
const inTab=(id,k)=>k=='all'||P.list.find(a=>a.id==id).cat==k;
const count=(ids,k)=>{const n=ids.filter(id=>inTab(id,k)).length;return n?`<em>${n>9?'9+':n}</em>`:''};
function recount(){
  const ids=P.unseenIds();
  document.querySelectorAll('.atabs [data-cat]').forEach(b=>{b.querySelector('em')?.remove();b.insertAdjacentHTML('beforeend',count(ids,b.dataset.cat))});
}
// A new one counts as viewed once most of its tile has really been on screen
function watch(){
  watcher?.disconnect();watcher=null;
  const grid=$('.agrid');if(!grid)return;
  const ids=P.unseenIds(),tiles=[...grid.querySelectorAll('.acard.new')].filter(e=>ids.includes(e.dataset.id));
  // not while the "turn your phone" notice covers the screen
  const view=e=>{const rot=$('#rot');if(!e.isConnected||rot&&getComputedStyle(rot).display!='none')return;P.view(e.dataset.id);recount()};
  grid.onscroll=null;
  if(window.IntersectionObserver){
    watcher=new IntersectionObserver(seen=>{for(const s of seen)if(s.isIntersecting&&s.intersectionRatio>=.59)view(s.target)},{threshold:.6});
    tiles.forEach(e=>watcher.observe(e));
  }else{
    const look=()=>{const g=grid.getBoundingClientRect();for(const e of tiles){const r=e.getBoundingClientRect();if(r.height&&Math.min(r.bottom,g.bottom,innerHeight)-Math.max(r.top,g.top,0)>=r.height*.6)view(e)}};
    grid.onscroll=look;requestAnimationFrame(look);
  }
}
addEventListener('resize',()=>{if($('.agrid'))watch()});
export function achievementsScreen(ui,back,go){
  P.check();
  const values=P.values(),got=P.got(),fresh=P.unseenIds();
  watcher?.disconnect();
  // a redraw of the tab being looked at keeps its marks and order; coming from anywhere else starts afresh
  if(visit?.tab!=tab||!$('.agrid')){
    const rank=a=>fresh.includes(a.id)?2:got[a.id]?1:0;
    visit={tab,marked:new Set(),order:P.list.filter(a=>tab=='all'||a.cat==tab).sort((a,b)=>rank(b)-rank(a))};
  }
  fresh.forEach(id=>visit.marked.add(id));
  ui(`<div class="screen ach">${head(back,'Achievements',`<span class="pts">★ ${fmt(P.points())}</span><button id="aTitles">Titles and capes</button><button id="aShare" class="primary">Share</button>`)}
<nav class="atabs">${[['all','All'],...Object.entries(A.CATS)].map(([k,n])=>`<button data-cat="${k}" class="${k==tab?'on':''}">${n}${count(fresh,k)}</button>`).join('')}</nav><div class="agrid" data-anim="${tab}">${visit.order.map(a=>card(a,values,got,visit.marked.has(a.id))).join('')}</div></div>`);
  watch();
  document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{tab=b.dataset.cat;achievementsScreen(ui,back,go)});
  $('#back').onclick=go.menu;$('#aTitles').onclick=()=>profileScreen(ui,away(back,()=>achievementsScreen(ui,back,go)),go,{tab:'title'});$('#aShare').onclick=()=>shareScreen(ui,back,go,()=>achievementsScreen(ui,back,go));
}
// This player's numbers, in the shape that is shared
export function myCard(go){
  const v=P.values(),w=P.worn(),t=stats(),got=P.got(),kind=go.hero();
  const look=P.avatar(kind,go.story()),badges=P.list.filter(a=>got[a.id]).map(a=>[a.id,got[a.id],A.TIERS[A.tierOf(a,got[a.id])][2]]).sort((a,b)=>b[2]-a[2]||b[1]-a[1]).slice(0,5).map(([id,l])=>[id,l]);
  return{name:go.name(),hero:look.c,look,title:w.tt,form:w.f,cape:w.cp,level:go.level(),points:P.points(),best:Math.max(load('best',0),...Object.values(t.best||{}).map(b=>b.wave|0)),waves:v.waves,foes:v.foes,bosses:v.bosses,stars:v.stars,revives:v.revives,earned:P.earnedCount(),badges};
}
const tile=(value,label,color='#fff')=>`<div class="tile2"><b style="color:${color}">${value}</b><small>${label}</small></div>`;
export function statsScreen(ui,back,go){
  P.check();
  const v=P.values(),c=myCard(go),t=stats(),chapters=Object.keys(v).filter(k=>/^ch\d/.test(k)).filter(k=>v[k]>=4).length;
  const maps=Object.entries(t.best||{}).map(([m,b])=>`<li>${go.mapName(m)}: wave ${b.wave|0} <small>${esc(b.hero)} level ${b.level|0}, ${b.players|0}P</small></li>`).join('');
  ui(`<div class="screen ach">${head(back,'Stats',`<button id="sEdit">Profile</button><button id="sScan">Scan a player</button><button id="sShare" class="primary">Share</button>`)}
<div class="scols"><div class="who"><img class="fig" id="fig" alt=""><p>${titleHtml(c.title,c.form)}${esc(c.name)}</p><small>${emblem(c.hero)} ${CL[c.hero].n} · Level ${c.level}</small><span class="pts">★ ${fmt(c.points)}</span><small>${c.earned} of ${P.list.length} achievements</small></div>
<div class="nums"><h4 style="color:#ff8a7a">Survival</h4><div class="tiles2">${tile(c.best,'Best wave','#3ee6c4')+tile(fmt(c.waves),'Waves cleared')+tile(fmt(c.foes),'Foes defeated')+tile(fmt(c.bosses),'Bosses beaten')+tile(fmt(t.runs),'Runs')+tile(fmt(v.elites),'Elites')+tile(fmt(v.chests),'Chests broken')+tile(fmt(c.revives),'Friends revived','#5dff9a')}</div>
<h4 style="color:#6fc8ff">Story</h4><div class="tiles2">${tile(v.king+' / 20','Stages','#6fc8ff')+tile(c.stars+' / 80','Stars','#ffd257')+tile(chapters+' / 5','Chapters')+tile(v.pages+' / 20','Lost pages','#8fe9ff')}</div>${maps?`<h4>Best by arena</h4><ul class="maps2">${maps}</ul>`:''}</div></div></div>`);
  $('#back').onclick=go.menu;$('#sScan').onclick=()=>scanScreen(ui,back,go);$('#sShare').onclick=()=>shareScreen(ui,back,go,()=>statsScreen(ui,back,go));
  $('#sEdit').onclick=()=>profileScreen(ui,away(back,()=>statsScreen(ui,back,go)),go);
  showFigure('#fig',c.look);
}
const showFigure=(id,look)=>figure(look).then(src=>{const e=$(id);if(e&&src)e.src=src});
// the back arrow as markup, carrying where it leads
const away=(back,to)=>Object.assign(()=>to(),{toString:()=>back,to});

// ---------- The picture card ----------
const cardUrl=c=>location.href.split(/[?#]/)[0]+'?card='+C.encode(c);
const image=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
export async function drawCard(c,url){
  const cv=document.createElement('canvas');cv.width=1200;cv.height=720;const x=cv.getContext('2d');
  const box=(px,py,w,h,r)=>{x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()};
  const text=(s,px,py,size,color='#fff',weight=800,align='left',max)=>{x.font=`${weight} ${size}px Sora, system-ui, sans-serif`;x.fillStyle=color;x.textAlign=align;x.fillText(s,px,py,max)};
  const bg=x.createRadialGradient(260,0,60,400,200,1100);bg.addColorStop(0,'#46307e');bg.addColorStop(1,'#120d24');x.fillStyle=bg;x.fillRect(0,0,1200,720);
  x.strokeStyle='#ffd257';x.lineWidth=6;box(18,18,1164,684,44);x.stroke();
  const pic=await image(await figure(c.look));
  // the player, full length, on their backdrop
  const tone=BACKS.find(q=>q[0]==c.look.bg)?.[3]||BACKS[0][3],glow=x.createLinearGradient(0,40,0,380);glow.addColorStop(0,tone);glow.addColorStop(1,'#1c1538');
  box(825,40,330,340,28);x.fillStyle=glow;x.fill();
  x.beginPath();x.ellipse(990,352,96,17,0,0,7);x.strokeStyle='#3ee6c4';x.lineWidth=4;x.stroke();
  if(pic)x.drawImage(pic,862,40,255,340);else text(c.name[0]||'?',990,240,120,'#fff',800,'center');
  drawEmblem(x,c.hero,864,79,26);
  let nx=60;const t=A.TITLES[c.title];
  if(t){const s=A.titleName(c.title,c.form)+' ';text(s,nx,125,58,t.color);nx+=x.measureText(s).width}
  text(c.name,nx,125,58,'#fff',800,'left',800-nx);
  text(`THE FIFTH SHARD  ·  ★ ${fmt(c.points)}  ·  ${CL[c.hero].n} level ${c.level}`,60,180,28,'#ffd257',800,'left',740);
  c.badges.forEach(([id,level],i)=>{
    const a=P.list.find(q=>q.id==id),[c1,c2]=A.TIERS[A.tierOf(a,level)],cx=60+i*148,cy=255;
    const hexagon=(pts,fill)=>{x.beginPath();pts.forEach(([px,py],n)=>x[n?'lineTo':'moveTo'](cx+px*2,cy+py*2));x.closePath();x.fillStyle=fill;x.fill()};
    const g=x.createLinearGradient(cx,cy,cx+128,cy+128);g.addColorStop(0,c1);g.addColorStop(.55,c2);g.addColorStop(1,c1);
    hexagon([[32,2],[58,17],[58,47],[32,62],[6,47],[6,17]],g);hexagon([[32,8],[53,20],[53,44],[32,56],[11,44],[11,20]],'#140f2b');
    x.save();x.translate(cx+34,cy+34);x.scale(2.5,2.5);x.strokeStyle=A.HUE[a.icon];x.lineWidth=1.9;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(A.ICONS[a.icon]));x.restore();
    if(a.list){box(cx+28,cy+100,72,28,14);x.fillStyle='#140f2b';x.fill();x.strokeStyle=c1;x.lineWidth=3;x.stroke();text(A.roman(level),cx+64,cy+121,20,'#fff',800,'center')}
  });
  if(!c.badges.length)text('First achievements on the way',60,330,30,'#b9a8ff',400);
  [[c.best,'Best wave','#3ee6c4'],[fmt(c.foes),'Foes defeated','#fff'],[c.stars+' / 80','Story stars','#ffd257'],[fmt(c.waves),'Waves cleared','#fff'],[fmt(c.bosses),'Bosses beaten','#fff'],[fmt(c.revives),'Friends revived','#5dff9a']].forEach(([v,label,color],i)=>{
    const px=60+(i%3)*244,py=430+(i/3|0)*128;box(px,py,228,112,20);x.fillStyle='#1c1538';x.fill();text(String(v),px+22,py+58,42,color,800,'left',190);text(label,px+22,py+92,22,'#b9a8ff',400)});
  const qr=await image(await QRCode.toDataURL(url,{width:330,margin:2}));
  if(qr)x.drawImage(qr,848,392,284,284);
  text('Scan to see my stats',990,694,20,'#d9d2ff',400,'center');
  return cv;
}
export async function shareScreen(ui,back,go,prev){
  // the first time, offer to choose a look before it goes out
  if(!P.avatarAsked()){const on=()=>shareScreen(ui,back,go,prev);return profileScreen(ui,away(back,prev),go,{next:on})}
  const c=myCard(go),url=cardUrl(c);
  ui(`<div class="screen ach">${head(back,'Share your card')}<div class="share"><div id="pic"><p>Drawing your card…</p></div><div class="sbtns"><button id="shImg" class="primary" disabled>Share image</button><button id="svImg" disabled>Save image</button><button id="shQr" disabled>Show code full screen</button><small id="shNote">Share image opens your phone's share menu: WhatsApp, Messages and other apps.</small></div></div></div>`);
  $('#back').onclick=prev;
  try{
    const cv=await drawCard(c,url),src=cv.toDataURL('image/png'),blob=await new Promise(r=>cv.toBlob(r,'image/png')),code=await QRCode.toDataURL(url,{width:600,margin:2});
    if(!$('#pic'))return;
    $('#pic').innerHTML=`<img src="${src}" alt="Your stats card">`;
    const file=new File([blob],'fifth-shard-card.png',{type:'image/png'}),download=()=>{const a=document.createElement('a');a.href=src;a.download=file.name;document.body.append(a);a.click();a.remove()};
    for(const id of['#shImg','#svImg','#shQr'])$(id).disabled=false;
    $('#shImg').onclick=async()=>{
      if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'The Fifth Shard',text:'My Fifth Shard card: '+url})}catch(e){if(e.name!='AbortError')$('#shNote').textContent='Sharing did not work here. Use Save image instead.'}}
      else{download();$('#shNote').textContent='This browser cannot share pictures, so the image was saved instead.'}};
    $('#svImg').onclick=()=>{download();$('#shNote').textContent='Saved. Look in your downloads or photos.'};
    $('#shQr').onclick=()=>{const o=document.createElement('button');o.className='bigqr';o.innerHTML=`<img src="${code}" alt="Your stats code"><span>Tap to close</span>`;o.onclick=()=>o.remove();$('.share').append(o)};
  }catch{if($('#pic'))$('#pic').innerHTML='<p>The card could not be drawn on this phone.</p>'}
}

// ---------- Scanning another player ----------
let stream=null,looking=0;
export function stopScan(){looking++;stream?.getTracks().forEach(t=>t.stop());stream=null}
export async function scanScreen(ui,back,go){
  stopScan();const mine=++looking,prev=()=>{stopScan();statsScreen(ui,back,go)};
  ui(`<div class="screen ach">${head(back,'Scan a player')}<div class="scan"><video id="cam" playsinline muted></video><p id="scanNote">Starting the camera…</p></div></div>`);
  $('#back').onclick=prev;
  const cannot=why=>{if($('#scanNote')){$('#scanNote').innerHTML=why;$('#cam').classList.add('hide')}};
  const manual='Open your <b>Camera app</b> and point it at their code. It opens their card in the browser.';
  let read;
  try{read=await qrReader()}
  catch{return cannot('The scanner could not load.<br>'+manual)}
  try{
    const s=await navigator.mediaDevices.getUserMedia(CAMERA);
    if(mine!=looking||!$('#cam')){s.getTracks().forEach(t=>t.stop());return}
    stream=s;const v=$('#cam');v.srcObject=s;await v.play();$('#scanNote').textContent='Point at the code on their card';
    const look=async()=>{
      if(mine!=looking||!v.isConnected)return stopScan();
      try{for(const text of await read(v)){const c=C.fromScan(text);if(c){stopScan();return playerScreen(ui,back,go,c,prev)}$('#scanNote').textContent='That is not a player card'}}catch{}
      setTimeout(look,250)};
    look();
  }catch{cannot('The camera is not available. Allow camera access and try again, or:<br>'+manual)}
}
export function playerScreen(ui,back,go,c,prev){
  const me=myCard(go);
  const rows=[['Best wave','best'],['Waves cleared','waves'],['Foes defeated','foes'],['Bosses beaten','bosses'],['Story stars','stars'],['Friends revived','revives']]
    .map(([n,k])=>`<tr><th>${n}</th><td class="${c[k]>me[k]?'win':''}">${fmt(c[k])}</td><td class="${me[k]>c[k]?'win':''}">${fmt(me[k])}</td></tr>`).join('');
  const cape=A.CAPES[c.cape][1];
  ui(`<div class="screen ach">${head(back,'Player card',`<button id="again">Scan another</button>`)}<div class="scols"><div class="who other"${cape==null?'':` style="border-color:${hex(cape)}"`}><img class="fig" id="theirs" alt=""><p>${titleHtml(c.title,c.form)}${esc(c.name)}</p><small>${emblem(c.hero)} ${CL[c.hero].n} · Level ${c.level}</small><span class="pts">★ ${fmt(c.points)}</span><small>${c.earned} achievements</small><div>${c.badges.slice(0,3).map(([id,l])=>medal(P.list.find(a=>a.id==id),l,36)).join('')}</div></div>
<div class="nums"><table class="versus"><tr><td></td><th>${esc(c.name)}</th><th>You</th></tr>${rows}</table></div></div></div>`);
  $('#back').onclick=prev;$('#again').onclick=()=>scanScreen(ui,back,go);
  showFigure('#theirs',c.look);
}
