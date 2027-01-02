// Sound: built-in synth effects and music. A file in public/audio with the same name replaces the built-in one.
import {cfg} from './render.js';
const AC=globalThis.AudioContext||globalThis.webkitAudioContext,files={},lastPlayed={};
let ctx,out,mus,bus,noiseBuf,mood='menu',track=null,trackFor='',next=0,step=0;
const NAMES=['swing','arrow','bolt','hit','crit','coin','upgrade','level','heal','shield','fury','dash','frost','meteor','warn','wave','boss','lose','click','clear','star'];
const url=n=>`./audio/${n}.mp3`;
function start(){
  if(!AC||hushed)return;
  if(ctx){if(ctx.state=='suspended')ctx.resume();if(track&&cfg.music!==false)track.play()?.catch(()=>{});return}
  ctx=new AC();out=ctx.createGain();mus=ctx.createGain();out.connect(ctx.destination);mus.connect(ctx.destination);bus=out;applyVolume();
  noiseBuf=ctx.createBuffer(1,22050,22050);const d=noiseBuf.getChannelData(0);for(let i=0;i<22050;i++)d[i]=Math.random()*2-1;
  for(const n of NAMES)fetch(url(n)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ctx.decodeAudioData(b)).then(a=>files[n]=a).catch(()=>{});
  setInterval(tick,90);
}
let hushed=false;
// Silence everything, and stay silent until told otherwise
export function hush(on){hushed=on;if(on){ctx?.suspend();track?.pause()}else start()}
addEventListener('pointerdown',start,true);addEventListener('keydown',start,true);
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){ctx.suspend();track?.pause()}else start()});
document.addEventListener('click',e=>{if(e.target.closest?.('button')){sfx('click');if(cfg.buzz!==false)navigator.vibrate?.(10)}});
function tone(f,dur,type='square',vol=.12,to=f,at=ctx.currentTime){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+dur);
  g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);o.connect(g);g.connect(bus);o.start(at);o.stop(at+dur);
}
function noise(dur,freq,vol=.2,to=freq,at=ctx.currentTime){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type='bandpass';f.frequency.setValueAtTime(freq,at);f.frequency.exponentialRampToValueAtTime(to,at+dur);
  g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);s.connect(f);f.connect(g);g.connect(bus);s.start(at);s.stop(at+dur);
}
const arp=(notes,gap,dur,type,vol)=>notes.forEach((f,i)=>tone(f,dur,type,vol,f,ctx.currentTime+i*gap));
const SYNTH={swing:()=>noise(.14,600,.25,2400),arrow:()=>noise(.1,3000,.18,900),bolt:()=>tone(700,.18,'sine',.14,200),hit:()=>noise(.07,400,.2,150),crit:()=>{noise(.12,900,.3,150);tone(220,.12,'square',.1,80)},
  coin:()=>arp([988,1319],.06,.14,'square',.07),upgrade:()=>arp([523,659,784,1047],.07,.2,'triangle',.18),level:()=>arp([392,523,659,784,1047],.09,.25,'square',.08),heal:()=>arp([523,784,1047],.08,.3,'sine',.14),
  shield:()=>tone(200,.4,'triangle',.2,600),fury:()=>tone(90,.4,'sawtooth',.15,260),dash:()=>noise(.2,500,.25,3000),frost:()=>{noise(.6,6000,.15,2000);arp([1568,1319,1047],.05,.25,'sine',.08)},
  meteor:()=>{noise(.8,900,.5,60);tone(120,.7,'sawtooth',.2,30)},warn:()=>arp([440,440],.14,.1,'square',.08),wave:()=>arp([196,262,392],.12,.35,'sawtooth',.1),boss:()=>arp([110,104,98,73],.22,.5,'sawtooth',.18),
  clear:()=>{arp([523,523,523,659,784,1047],.11,.3,'square',.09);[523,659,784,1047].forEach(f=>tone(f,1.1,'triangle',.11,f,ctx.currentTime+.66));noise(.9,5000,.08,9000,ctx.currentTime+.66)},
  star:()=>{arp([1319,1760,2637],.05,.35,'sine',.16);noise(.12,7000,.06)},
  lose:()=>arp([392,330,262,196],.2,.5,'triangle',.18),click:()=>tone(660,.04,'triangle',.1),
  page:()=>noise(.24,1800,.14,5200)};
export function sfx(n){
  if(!ctx||cfg.sfx===false||!SYNTH[n])return;
  const now=performance.now();if(now-(lastPlayed[n]||0)<70)return;lastPlayed[n]=now;
  if(files[n]){const s=ctx.createBufferSource();s.buffer=files[n];s.connect(out);s.start()}else SYNTH[n]();
}
export function music(m){mood=m}
// root notes in Hz, seconds per beat
const SONGS={menu:{r:[110,87,98,82],t:.36},battle:{r:[110,110,131,98],t:.2},boss:{r:[82,87,82,78],t:.16}},PAT=[1,1.5,2,2.4,3,2.4,2,1.5];
function tick(){
  if(trackFor!=mood){trackFor=mood;track?.pause();track=null;const a=new Audio(url('music_'+mood)),m=mood;a.loop=true;a.volume=.45;
    a.addEventListener('canplaythrough',()=>{if(trackFor==m&&!track){track=a;applyVolume();if(cfg.music!==false)a.play()?.catch(()=>{})}},{once:true})}
  if(track){if(cfg.music===false)track.pause();else if(track.paused&&!document.hidden)track.play()?.catch(()=>{});return}
  if(cfg.music===false||ctx.state=='suspended')return;
  bus=mus;const s=SONGS[mood];if(next<ctx.currentTime)next=ctx.currentTime+.05;
  while(next<ctx.currentTime+.25){const root=s.r[(step>>3)%4];
    if(step%4==0)tone(root/2,s.t*3,'triangle',.16,root/2,next);
    tone(root*2*PAT[step%8],s.t*.9,mood=='menu'?'sine':'square',mood=='menu'?.05:.025,root*2*PAT[step%8],next);
    if(mood!='menu'){if(step%4==0)tone(130,.14,'sine',.3,40,next);if(step%2)noise(.04,7000,.05,7000,next)}
    step++;next+=s.t}
  bus=out;
}
export function applyVolume(){const m=(cfg.mvol??70)/100,s=(cfg.svol??70)/100;if(out){out.gain.value=.9*s;mus.gain.value=.9*m}if(track)track.volume=.65*m}
