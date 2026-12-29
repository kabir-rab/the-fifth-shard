// Speech bubbles for townsfolk. A greeting first, then sharper remarks if you keep coming back.
import * as THREE from 'three';
import {$} from './data.js';
const GUIDE_PHASE={talk:'Over here! I have work for you.',quest:'Still in one piece? Good. Keep going.',boss:'The boss is just ahead. No pressure.',done:'You did it! Come and talk to me.',tut:'Take your time. The ghouls have nowhere else to be.'};
const LINES={
 'Elder Mira':['Yes, still here. Standing is my main hobby.','Circle me once more and I am charging rent.','I am an elder, not a signpost. Off you go!','At my age, being stared at counts as cardio.'],
 'Scout Perrin':['Lost? It is a road. It has one job.','You keep coming back. Is it the hat?','I scout ahead. You scout me, apparently.','My lanterns do not find themselves. I checked.'],
 'Smith Brannoc':['I can fix a sword. I cannot fix indecision.','Hover any longer and I will forge you a hobby.','My anvil is better company. It also hits back less.','You want a chat? That costs extra.'],
 'Scholar Ilse':['I have catalogued your visits. It is a worrying number.','Some people read. You pace.','Fascinating. The hero has forgotten which way is forward.','Footnote twelve: subject returns again. Why?'],
 'Rune Forge':['Do not lick the crystals.','Dust in, legend out.','I can fix a sword. Your aim is another matter.','Five small dusts make one bigger dust. Magic is mostly counting.'],
 Apothecary:['No refunds. Especially for the dead.','The green one is soup. Tell no one.','Window shopping? I do not even have a window.','Side effects include surviving.'],
 Smithy:['I sell swords, not courage. Courage is out of stock.','Touch it, you bought it.','Browsing is free. Breathing on the anvil is not.','That blade looks tired. So do you.'],
 other:['I give the quests. You do the walking.','Still here? The road is that way.','Staring will not finish it any faster.','I would help, but someone has to stand right here.'],
 saved:['Still safe. Thanks for checking. Again.','You walked me here. Now you are just showing off.','Go be heroic somewhere else. I am resting.','Unless you brought snacks, we are done here.'],
 escort:['Are we there yet?','If something jumps out, I am hiding behind you.','I had a map. A wolf has it now.','You walk like someone with armour. Lucky you.']};
const HELLO={Apothecary:'Potions! Freshly bottled, mostly.',Smithy:'Sharp things, sharp prices.',saved:'Thank you again. Truly.',escort:'Lead on. I will be right behind you. Very behind.'};
const seen=new Map(),shown=new Map();
export const bubbleHooks={snap:null}; // called when someone has been pestered enough
export function clearBubbles(){seen.clear();shown.forEach(s=>s.el.remove());shown.clear()}
export function speak(id,text,seconds=4){
  let s=shown.get(id);
  if(!s){const el=document.createElement('div');el.className='bubble';el.style.display='none';$('#bubbles').append(el);shown.set(id,s={el,until:0})}
  s.el.textContent=text;s.until=performance.now()+seconds*1000;
}
// speakers: {id, who, x, z, y, phase}. player: {x, z}
export function updateBubbles(speakers,player,cam,hidden){
  const now=performance.now(),here=new Map(speakers.map(s=>[s.id,s]));
  $('#bubbles').classList.toggle('hide',!!hidden);
  if(hidden||!player)return;
  for(const s of speakers){
    if(s.quiet)continue; // pets speak for themselves
    const m=seen.get(s.id)||{near:false,visits:0,next:now+7000,far:false};seen.set(s.id,m);
    const d=Math.hypot(player.x-s.x,player.z-s.z),escort=s.who=='escort';
    if(!m.near&&d<4.5){m.near=true;m.visits++;if(m.visits==7&&!escort)bubbleHooks.snap?.();
      const lines=LINES[s.who]||(s.phase&&LINES.other),first=HELLO[s.who]||GUIDE_PHASE[s.phase],n=m.visits-(HELLO[s.who]||m.visits<3?2:3);
      // visit 1 greets, visit 2 repeats the useful bit, after that it gets cheeky
      if(m.visits==1||(!HELLO[s.who]&&m.visits==2))speak(s.id,first);else if(lines)speak(s.id,lines[Math.max(0,n)%lines.length]);
    }else if(m.near&&d>6.5)m.near=false;
    if(escort){
      if(!m.far&&d>9){m.far=true;speak(s.id,'Wait! My legs are mostly decorative!')}else if(d<6)m.far=false;
      if(now>m.next){m.next=now+9000;speak(s.id,LINES.escort[(m.chat=(m.chat|0)+1)%LINES.escort.length])}
    }
  }
  const v=new THREE.Vector3();
  shown.forEach((b,id)=>{const s=here.get(id);
    if(!s||now>b.until){b.el.style.display='none';return}
    v.set(s.x,s.y,s.z).project(cam);
    const off=Math.abs(v.x)>1.05||Math.abs(v.y)>1.1;
    b.el.style.display=off?'none':'';
    b.el.style.left=Math.max(110,Math.min(innerWidth-110,(v.x+1)/2*innerWidth))+'px';
    b.el.style.top=Math.max(80,(1-v.y)/2*innerHeight)+'px';
  });
}
