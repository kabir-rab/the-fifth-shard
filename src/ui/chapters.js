// The story map: one card per chapter, one node per stage
import {lockAttrs,LOCK} from './lock.js';
import {LANDSCAPE} from './landscape.js';
import {esc} from '../game/data.js';
export const chaptersHtml=({chapters,levels,reach,now,stars,hard,level,back,endless,finished,tutorial,who})=>{
  const key=l=>(hard?'h:':'')+l.id,got=levels.reduce((n,l)=>n+(stars[key(l)]||0),0);
  let i=0;
  const cards=chapters.map((c,ci)=>{
    const nodes=c.levels.map(()=>{const n=i++,l=levels[n],open=n<=reach,s=stars[key(l)]||0;
      return `<button class="node${n==now?' now':''}${open?'':' locked'}" ${open?`data-level="${n}"`:lockAttrs(l.name,`Finish stage ${n}, ${levels[n-1]?.name}, to open this one.`)}><i>${n+1}</i><span><b>${l.name}</b><small>${'★'.repeat(s)}<u>${'★'.repeat(4-s)}</u></small></span>${open?'':LOCK}</button>`}).join('');
    return `<section class="chap${i-c.levels.length>reach?' locked':''}"><h3><small>Chapter ${ci+1}</small>${c.name}</h3>${nodes}</section>`}).join('');
  const endCard=`<section class="chap endchap"><button id="endB" class="endcard${endless?'':' locked'}${finished?' now':''}" ${endless?'':lockAttrs('Endless World','Finish the story to open it.')}>${LANDSCAPE}<span><small>After the story</small><b>Endless World</b><em>Map after map, four lands. Foes keep growing.</em></span>${endless?'':LOCK}</button></section>`;
  return `<div class="screen cmap">${back}<button id="bookB" aria-label="Story book" title="Story book"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5q5-2 9 1q4-3 9-1v14q-5-2-9 1q-4-3-9-1zM12 6v14"/></svg></button>
  <header><h2>Your story <em class="mode${hard?' heroic':''}">${hard?'Heroic':'Normal'} mode</em></h2><small>${who?esc(who)+' · Level '+level:'Level '+level+' hero'} · ★ ${got} of ${levels.length*4}</small></header>
  <div class="chaps">${cards}${endCard}</div>
  <nav class="cpages"><button class="cnav" data-step="-1" aria-label="Previous chapter">‹</button>${chapters.map((c,n)=>`<button class="cdot" data-chap="${n}" aria-label="Chapter ${n+1}: ${c.name}"></button>`).join('')}<button class="cdot" data-chap="${chapters.length}" aria-label="Endless World"></button><button class="cnav" data-step="1" aria-label="Next chapter">›</button></nav>
  <footer>${tutorial?'<button id="tutB">Tutorial</button>':''}<button id="newS">Start again</button><button id="cont" class="primary">Continue: ${finished?'Endless World':'stage '+(now+1)}</button></footer></div>`;
};
// Swiping, the arrows, the dots and dragging with a mouse. Opens on the chapter being played.
export function wireChapters(root,current){
  const row=root.querySelector('.chaps'),cards=[...row.children],dots=[...root.querySelectorAll('[data-chap]')];
  // the first and last cards sit against the edges, so the dots light every chapter in view, not one in the middle
  const left=c=>c.offsetLeft-cards[0].offsetLeft;
  const at=()=>{let best=0,d=1e9;cards.forEach((c,i)=>{const e=Math.abs(left(c)-row.scrollLeft);if(e<d){d=e;best=i}});return best};
  const go=(i,smooth=true)=>{const c=cards[Math.max(0,Math.min(cards.length-1,i))];row.scrollTo({left:left(c),behavior:smooth?'smooth':'auto'})};
  const atEnd=()=>row.scrollLeft>=row.scrollWidth-row.clientWidth-2;
  const mark=()=>{const b=row.getBoundingClientRect();dots.forEach((d,n)=>{const r=cards[n].getBoundingClientRect(),seen=Math.min(r.right,b.right)-Math.max(r.left,b.left);d.classList.toggle('on',seen>r.width*.6)});
    root.querySelector('[data-step="-1"]').disabled=row.scrollLeft<=2;root.querySelector('[data-step="1"]').disabled=atEnd()};
  root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>go(at()+ +b.dataset.step));
  dots.forEach(d=>d.onclick=()=>go(+d.dataset.chap));
  row.onscroll=mark;
  // a mouse has no swipe, so let it drag; a drag must not also press the stage under it
  let from=null;
  row.onpointerdown=e=>{if(e.pointerType!='mouse')return;from=e.clientX;row._moved=0;row.style.scrollSnapType='none'};
  row.onpointermove=e=>{if(from==null)return;if(!e.buttons)return end();const d=e.clientX-from;from=e.clientX;row._moved+=Math.abs(d);row.scrollLeft-=d};
  const end=()=>{if(from==null)return;from=null;row.style.scrollSnapType='';if(row._moved>6)go(at())};
  row.onpointerup=row.onpointerleave=end;
  if(!row._wired){row._wired=true;row.addEventListener('click',e=>{if(row._moved>6){e.stopPropagation();e.preventDefault();row._moved=0}},true)}
  go(current,false);mark();
}
