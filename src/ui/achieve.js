// Achievements, titles, stats, the share card and scanning another player's code.
// The screens here only draw and answer taps; the counting lives in game/progress.js.
import QRCode from 'qrcode';
import {$,CL,esc,load,save} from '../game/data.js';
import * as A from '../game/achievements.js';
import * as P from '../game/progress.js';
import * as C from '../game/card.js';
import {BACKS} from '../game/avatar.js';
import {stats} from '../game/records.js';
import {heroes,record,loadStory} from '../game/roster.js';
import {migrate,levelIndex,LEVELS} from '../story/index.js';
import {face,figure,portrait} from './portrait.js';
import {emblem,drawEmblem} from './emblem.js';
import {lockAttrs} from './lock.js';
import {playerScreen as youScreen} from './player.js';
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
  $('#back').onclick=go.menu;$('#aTitles').onclick=()=>youScreen(ui,away(back,()=>achievementsScreen(ui,back,go)),go);$('#aShare').onclick=()=>shareScreen(ui,back,go,()=>achievementsScreen(ui,back,go));
}
// One story hero as they stand: their save for the story, their record for Survival and co-op
function heroFacts(h){
  const s=migrate(loadStory(h.id)),r=record(h);
  return{id:h.id,name:h.name,c:h.c,face:P.worn(h).fc,level:s?.p?.lv||1,stage:s?Math.max(levelIndex(s.level),s.reach|0)+1:0,done:h.done?1:0,deaths:s?.deaths|0,
    best:r.best,waves:r.waves,foes:r.foes,bosses:r.bosses,runs:r.runs,elites:r.elites,chests:r.chests,revives:r.revives,maps:r.maps};
}
const SHARED=['name','c','face','level','stage','done','best','waves','foes','bosses','runs'];
// This player's numbers, in the shape that is shared
export function myCard(go){
  const v=P.values(),w=P.worn(),t=stats(),got=P.got(),kind=go.hero();
  const look=P.avatar(kind,go.story()),badges=P.list.filter(a=>got[a.id]).map(a=>[a.id,got[a.id],A.TIERS[A.tierOf(a,got[a.id])][2]]).sort((a,b)=>b[2]-a[2]||b[1]-a[1]).slice(0,5).map(([id,l])=>[id,l]);
  return{name:go.name(),hero:look.c,look,title:w.tt,form:w.f,cape:w.cp,level:go.level(),points:P.points(),best:Math.max(load('best',0),...Object.values(t.best||{}).map(b=>b.wave|0)),waves:v.waves,foes:v.foes,bosses:v.bosses,stars:v.stars,revives:v.revives,earned:P.earnedCount(),badges,
    heroes:heroes().map(h=>{const f=heroFacts(h);return Object.fromEntries(SHARED.map(k=>[k,f[k]]))})};
}
const tile=(value,label,color='#fff')=>`<div class="tile2"><b style="color:${color}">${value}</b><small>${label}</small></div>`;
const tiles=list=>`<div class="tiles2">${list.map(t=>tile(...t)).join('')}</div>`;
const arenas=(go,maps)=>{
  const rows=Object.entries(maps||{}).map(([m,b])=>`<li>${go.mapName(m)}: wave ${b.wave|0} <small>${esc(b.hero)} level ${b.level|0}, ${b.players|0}P</small></li>`).join('');
  return rows?`<h4>Best by arena</h4><ul class="maps2">${rows}</ul>`:'';
};
function allNumbers(go,c){
  const v=P.values(),t=stats(),chapters=Object.keys(v).filter(k=>/^ch\d/.test(k)).filter(k=>v[k]>=4).length;
  return `<h4 style="color:#ff8a7a">Survival</h4>${tiles([[c.best,'Best wave','#3ee6c4'],[fmt(c.waves),'Waves cleared'],[fmt(c.foes),'Foes defeated'],[fmt(c.bosses),'Bosses beaten'],[fmt(t.runs),'Runs'],[fmt(v.elites),'Elites'],[fmt(v.chests),'Chests broken'],[fmt(c.revives),'Friends revived','#5dff9a']])}
<h4 style="color:#6fc8ff">Story</h4>${tiles([[v.king+' / 20','Stages','#6fc8ff'],[c.stars+' / 80','Stars','#ffd257'],[chapters+' / 5','Chapters'],[v.pages+' / 20','Lost pages','#8fe9ff']])}${arenas(go,t.best)}`;
}
function heroNumbers(go,h){
  return `<h4 style="color:#ff8a7a">Survival <small>Survival and co-op, counted since v4.42.0</small></h4>${tiles([[h.best,'Best wave','#3ee6c4'],[fmt(h.waves),'Waves cleared'],[fmt(h.foes),'Foes defeated'],[fmt(h.bosses),'Bosses beaten'],[fmt(h.runs),'Runs'],[fmt(h.elites),'Elites'],[fmt(h.chests),'Chests broken'],[fmt(h.revives),'Friends revived','#5dff9a']])}
<h4 style="color:#6fc8ff">Story</h4>${tiles([[h.stage+' / '+LEVELS.length,'Stage reached','#6fc8ff'],[h.level,'Level'],[h.done?'Open':'Locked','Endless World','#ffd257'],[fmt(h.deaths),'Falls','#8fe9ff']])}${arenas(go,h.maps)}`;
}
export function statsScreen(ui,back,go){
  P.check();
  const c=myCard(go),list=heroes().map(heroFacts);
  const pick=(id,pic,name,sub)=>`<button data-who="${id}" class="${id?'':'on'}" aria-pressed="${!id}">${pic}<b>${name}</b><small>${sub}</small></button>`;
  ui(`<div class="screen ach">${head(back,`Stats <span class="pts">★ ${fmt(c.points)}</span> <small>${c.earned} of ${P.list.length} achievements</small>`,`<button id="sEdit">Player</button><button id="sScan">Scan a player</button><button id="sShare" class="primary">Share</button>`)}
<div class="scols"><nav class="hlist">${pick('','<i class="star">★</i>','All characters','Totals')+list.map(h=>pick(h.id,face(h.c,'',h.face),esc(h.name),`${CL[h.c].n} · Level ${h.level}`)).join('')}</nav>
<div class="nums">${allNumbers(go,c)}</div></div></div>`);
  const picks=document.querySelectorAll('.hlist [data-who]');
  picks.forEach(b=>b.onclick=()=>{
    const h=list.find(q=>q.id==b.dataset.who),nums=$('.nums');
    picks.forEach(o=>{o.classList.toggle('on',o==b);o.setAttribute('aria-pressed',o==b)});
    nums.innerHTML=h?heroNumbers(go,h):allNumbers(go,c);nums.scrollTop=0;
  });
  $('#back').onclick=go.menu;$('#sScan').onclick=()=>scanScreen(ui,back,go);$('#sShare').onclick=()=>shareScreen(ui,back,go,()=>statsScreen(ui,back,go));
  $('#sEdit').onclick=()=>youScreen(ui,away(back,()=>statsScreen(ui,back,go)),go);
}
const showFigure=(id,look)=>figure(look).then(src=>{const e=$(id);if(e&&src)e.src=src});
// the back arrow as markup, carrying where it leads
const away=(back,to)=>Object.assign(()=>to(),{toString:()=>back,to});

// ---------- The picture card ----------
const cardUrl=c=>location.href.split(/[?#]/)[0]+'?card='+C.encode(c);
const image=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
// The blank card both pictures start from: size, backdrop and gold edge
function sheet(){
  const cv=document.createElement('canvas');cv.width=1200;cv.height=720;const x=cv.getContext('2d');
  const box=(px,py,w,h,r)=>{x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()};
  const text=(s,px,py,size,color='#fff',weight=800,align='left',max)=>{x.font=`${weight} ${size}px Sora, system-ui, sans-serif`;x.fillStyle=color;x.textAlign=align;x.fillText(s,px,py,max)};
  const bg=x.createRadialGradient(260,0,60,400,200,1100);bg.addColorStop(0,'#46307e');bg.addColorStop(1,'#120d24');x.fillStyle=bg;x.fillRect(0,0,1200,720);
  x.strokeStyle='#ffd257';x.lineWidth=6;box(18,18,1164,684,44);x.stroke();
  // the title in its colour, then the name
  const who=c=>{
    let nx=60;const t=A.TITLES[c.title];
    if(t){const s=A.titleName(c.title,c.form)+' ';text(s,nx,125,58,t.color);nx+=x.measureText(s).width}
    text(c.name,nx,125,58,'#fff',800,'left',800-nx);
  };
  const code=async url=>{
    const qr=await image(await QRCode.toDataURL(url,{width:330,margin:2}));
    if(qr)x.drawImage(qr,848,392,284,284);
    text('Scan to see my stats',990,694,20,'#d9d2ff',400,'center');
  };
  return{cv,x,box,text,who,code};
}
export async function drawCard(c,url){
  const{cv,x,box,text,who,code}=sheet();
  const pic=await image(await figure(c.look));
  // the player, full length, on their backdrop
  const tone=BACKS.find(q=>q[0]==c.look.bg)?.[3]||BACKS[0][3],glow=x.createLinearGradient(0,40,0,380);glow.addColorStop(0,tone);glow.addColorStop(1,'#1c1538');
  box(825,40,330,340,28);x.fillStyle=glow;x.fill();
  x.beginPath();x.ellipse(990,352,96,17,0,0,7);x.strokeStyle='#3ee6c4';x.lineWidth=4;x.stroke();
  if(pic)x.drawImage(pic,862,40,255,340);else text(c.name[0]||'?',990,240,120,'#fff',800,'center');
  drawEmblem(x,c.hero,864,79,26);
  who(c);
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
  await code(url);
  return cv;
}
// The head picture is made in the background, so wait a moment for it; without one the emblem stands in
async function mug(kind,fc){
  for(let n=0;n<40;n++){const src=portrait(kind,fc);if(src)return image(src);await new Promise(r=>setTimeout(r,60))}
  return null;
}
// Every hero on one card
async function drawAll(c,url){
  const{cv,x,box,text,who,code}=sheet();
  who(c);
  text(`THE FIFTH SHARD  ·  ★ ${fmt(c.points)}`,60,180,28,'#ffd257',800,'left',740);
  const pics=[];
  for(const h of c.heroes)pics.push(await mug(h.c,h.face));
  c.heroes.forEach((h,i)=>{
    const py=215+i*118;
    box(60,py,740,104,20);x.fillStyle='#1c1538';x.fill();
    if(pics[i]){x.drawImage(pics[i],70,py+4,96,96);drawEmblem(x,h.c,162,py+80,18)}
    else drawEmblem(x,h.c,118,py+52,34);
    text(h.name,190,py+48,34,'#fff',800,'left',250);
    text(`${CL[h.c].n} · Level ${h.level}`,190,py+82,22,'#b9a8ff',400,'left',250);
    [[fmt(h.best),'Best wave','#3ee6c4',540],[h.stage+' / '+LEVELS.length,'Story stage','#6fc8ff',700]].forEach(([v,label,color,px])=>{
      text(v,px,py+52,36,color,800,'center',140);text(label,px,py+84,19,'#b9a8ff',400,'center')});
  });
  text('★ '+fmt(c.points),990,200,64,'#ffd257',800,'center',300);
  text(`${c.earned} of ${P.list.length} achievements`,990,250,26,'#d9d2ff',400,'center',300);
  await code(url);
  return cv;
}
// A drawn card, ready to hand to the share menu or to save
async function picture(cv){
  const src=cv.toDataURL('image/png'),blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  return{src,file:new File([blob],'fifth-shard-card.png',{type:'image/png'})};
}
// The card for one hero: today's design, with their look, name, class, level and records
const oneCard=(c,h)=>{
  const f=heroFacts(h),look=P.avatar(f.c,null,h);
  return{...c,name:f.name,hero:f.c,look,level:f.level,best:f.best,waves:f.waves,foes:f.foes,bosses:f.bosses};
};
export async function shareScreen(ui,back,go,prev){
  // the first time, offer to choose a look before it goes out
  if(!P.avatarAsked()){const on=()=>shareScreen(ui,back,go,prev);return youScreen(ui,away(back,prev),go,{next:on})}
  const c=myCard(go),url=cardUrl(c);
  ui(`<div class="screen ach">${head(back,'Share your card')}<div class="share"><div id="pic"><p>Drawing your card…</p></div><div class="sbtns"><button id="shImg" class="primary" disabled>Share image</button><button id="svImg" disabled>Save image</button><button id="shQr" disabled>Show code full screen</button><small id="shNote">Share image opens your phone's share menu: WhatsApp, Messages and other apps.</small></div></div></div>`);
  $('#back').onclick=prev;
  try{
    const main=await picture(await drawCard(c,url)),code=await QRCode.toDataURL(url,{width:600,margin:2});
    if(!$('#pic'))return;
    $('#pic').innerHTML=`<img src="${main.src}" alt="Your stats card">`;
    for(const id of['#shImg','#svImg','#shQr'])$(id).disabled=false;
    const note=t=>{if($('#shNote'))$('#shNote').textContent=t};
    const download=({src,file})=>{const a=document.createElement('a');a.href=src;a.download=file.name;document.body.append(a);a.click();a.remove()};
    // called straight from a tap: the share menu only opens for one
    const share=async pic=>{
      if(!navigator.canShare?.({files:[pic.file]})){download(pic);return note('This browser cannot share pictures, so the image was saved instead.')}
      try{await navigator.share({files:[pic.file],title:'The Fifth Shard',text:'My Fifth Shard card: '+url})}
      catch(e){
        if(e.name=='NotAllowedError'){download(pic);note('Sharing was not allowed, so the image was saved instead.')}
        else if(e.name!='AbortError')note('Sharing did not work here. Use Save image instead.');
      }
    };
    const keepPic=pic=>{download(pic);note('Saved. Look in your downloads or photos.')};
    // With two or more heroes, ask which picture. Each button wakes once its picture is drawn
    const drawn={};
    const ask=use=>{
      const list=heroes();
      if(list.length<2)return use(main);
      const o=document.createElement('div');o.className='which';
      o.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-label="Which characters?"><h2>All characters or one?</h2><div class="row"><button data-pick="" disabled>All characters</button>${list.map(h=>`<button data-pick="${h.id}" disabled>${emblem(h.c)} ${esc(h.name)}</button>`).join('')}<button class="no">Cancel</button></div></div>`;
      $('.share').append(o);
      o.querySelector('.no').onclick=()=>o.remove();
      // one at a time, so a phone is not asked for several 3D pictures at once
      (async()=>{
        for(const b of o.querySelectorAll('[data-pick]')){
          const id=b.dataset.pick;
          try{
            const pic=drawn[id]||(drawn[id]=await picture(await(id?drawCard(oneCard(c,list.find(h=>h.id==id)),url):drawAll(c,url))));
            if(!o.isConnected)return;
            b.disabled=false;b.onclick=()=>{o.remove();use(pic)};
          }catch{note('One of the cards could not be drawn on this phone.')}
        }
      })();
    };
    $('#shImg').onclick=()=>ask(share);
    $('#svImg').onclick=()=>ask(keepPic);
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
  // the scanned values are a stranger's, so names are escaped
  const theirs=c.heroes?.length?`<h4>Characters</h4><table class="versus chars"><tr><th>Name</th><th>Class</th><th>Level</th><th>Best wave</th><th>Story stage</th></tr>${c.heroes.map(h=>`<tr><td>${esc(h.name)}</td><td>${CL[h.c].n}</td><td>${fmt(h.level)}</td><td>${fmt(h.best)}</td><td>${fmt(h.stage)} / ${LEVELS.length}</td></tr>`).join('')}</table>`:'';
  ui(`<div class="screen ach">${head(back,'Player card',`<button id="again">Scan another</button>`)}<div class="scols"><div class="who other"${cape==null?'':` style="border-color:${hex(cape)}"`}><img class="fig" id="theirs" alt=""><p>${titleHtml(c.title,c.form)}${esc(c.name)}</p><small>${emblem(c.hero)} ${CL[c.hero].n} · Level ${c.level}</small><span class="pts">★ ${fmt(c.points)}</span><small>${c.earned} achievements</small><div>${c.badges.slice(0,3).map(([id,l])=>medal(P.list.find(a=>a.id==id),l,36)).join('')}</div></div>
<div class="nums"><table class="versus"><tr><td></td><th>${esc(c.name)}</th><th>You</th></tr>${rows}</table>${theirs}</div></div></div>`);
  $('#back').onclick=prev;$('#again').onclick=()=>scanScreen(ui,back,go);
  showFigure('#theirs',c.look);
}
