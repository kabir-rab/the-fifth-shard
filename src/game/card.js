// A player's stats packed into a link, so one phone can show another's with no server.
// Whatever is scanned comes from a stranger: every field is checked before it is used.
import {TITLES,CAPES,catalogue,maxLevel} from './achievements.js';
import {POSES,BACKS} from './avatar.js';
import {clean as cleanFace,DEFAULT as PLAIN_FACE} from './looks.js';
import {baseOf,BOSS_HEROES} from './data.js';
const HEROES=['knight','ranger','mage','rogue','reaver','showoff',...BOSS_HEROES],ids=new Map(catalogue(['','','','','']).map(a=>[a.id,a]));
const NUM=['level','points','best','waves','foes','bosses','stars','revives','earned'];
const SLOTS=['w','a','t','h'];
// pose and backdrop by number, weapon design, gear tiers and face, then the helmet and the worn set pieces (added last, so older codes still read)
// Every hero of the player, one short list each (added last, so older codes still read and older copies skip it)
const HERO_NUM=['level','stage','done','best','waves','foes','bosses','runs'];
const heroOf=h=>[h.name,h.c,cleanFace(h.face)||PLAIN_FACE,...HERO_NUM.map(k=>h[k]|0)];
const readHeroes=list=>(Array.isArray(list)?list:[]).slice(0,4).filter(h=>Array.isArray(h)&&typeof h[0]=='string'&&HEROES.includes(h[1])).map(h=>{
  const o={name:clip(h[0]),c:h[1],face:cleanFace(h[2])||[...PLAIN_FACE]};HERO_NUM.forEach((k,i)=>o[k]=num(h[3+i]));return o});
const clip=s=>s.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,12)||'Hero';
const lookOf=l=>[Math.max(0,POSES.findIndex(p=>p[0]==l?.pose)),Math.max(0,BACKS.findIndex(b=>b[0]==l?.bg)),l?.wv|0,l?.w|0,l?.a|0,l?.t|0,...(cleanFace(l?.fc)||PLAIN_FACE),l?.h|0,l?.st&&l.sc==baseOf(l.c)?SLOTS.reduce((n,k,i)=>n|(l.st.includes(k)?1<<i:0),0):0];
const num=n=>Number.isFinite(+n)?Math.max(0,Math.min(1e9,Math.floor(+n))):0;
export function encode(c){
  const data=[1,c.name,c.hero,c.title||'',c.form|0,c.cape|0,NUM.map(k=>c[k]|0),(c.badges||[]).map(([id,l])=>[id,l]),lookOf(c.look)];
  if(c.heroes?.length)data.push(c.heroes.slice(0,4).map(heroOf));
  let bin='';for(const b of new TextEncoder().encode(JSON.stringify(data)))bin+=String.fromCharCode(b);
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export function decode(text){
  try{
    if(typeof text!='string'||text.length>1500)return null;
    const bin=atob(text.replace(/-/g,'+').replace(/_/g,'/')),d=JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,ch=>ch.charCodeAt(0))));
    if(!Array.isArray(d)||d[0]!==1||typeof d[1]!='string'||!HEROES.includes(d[2]))return null;
    const c={name:d[1].replace(/[\u0000-\u001f\u007f]/g,'').slice(0,12)||'Hero',hero:d[2],title:Object.hasOwn(TITLES,d[3])?d[3]:'',form:d[4]?1:0,cape:CAPES[d[5]]?d[5]|0:0};
    NUM.forEach((k,i)=>c[k]=num(d[6]?.[i]));
    c.badges=(Array.isArray(d[7])?d[7]:[]).slice(0,5).filter(b=>Array.isArray(b)&&ids.has(b[0])).map(([id,l])=>[id,Math.max(1,Math.min(maxLevel(ids.get(id)),num(l),999))]);
    const [p,b,wv,w,a,t]=Array.isArray(d[8])?d[8].map(num):[],up=(n,max)=>Math.min(max,n|0);
    c.look={c:c.hero,cp:c.cape,pose:(POSES[p|0]||POSES[0])[0],bg:(BACKS[b|0]||BACKS[0])[0],wv:up(wv,2),w:up(w,4),a:up(a,4),t:up(t,4),h:up(num(d[8]?.[12]),4),fc:cleanFace((Array.isArray(d[8])?d[8]:[]).slice(6,12))||[...PLAIN_FACE]};
    const mask=num(d[8]?.[13]);if(mask&15)Object.assign(c.look,{st:SLOTS.filter((k,i)=>mask>>i&1).join(''),sc:baseOf(c.hero)});
    if(d[9])c.heroes=readHeroes(d[9]);
    return c;
  }catch{return null}
}
// The code may be a whole link or just the packed part
export const fromScan=text=>{const m=/[?&]card=([A-Za-z0-9_-]+)/.exec(String(text));return decode(m?m[1]:text)};
