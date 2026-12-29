// Anything still locked wears a padlock and says how to open it: on hover, keyboard focus or tap.
// Put lockAttrs() on the element and LOCK inside it. One pop-up serves every screen.
const q=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
export const lockAttrs=(name,how)=>`data-lock="${q(how)}" data-lock-title="${q(name)}" aria-disabled="true" aria-label="${q(name)}, locked. ${q(how)}"`;
export const LOCK='<i class="lockb" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="5" y="11" width="14" height="10" rx="2"/></svg></i>';

let pop=null,owner=null,timer=0;
function hide(){clearTimeout(timer);pop?.remove();pop=owner=null}
function show(el){
  clearTimeout(timer);
  if(owner!==el){hide();owner=el;pop=document.createElement('div');pop.className='lockpop';pop.setAttribute('role','tooltip');
    const b=document.createElement('b'),p=document.createElement('p');b.textContent=el.dataset.lockTitle;p.textContent=el.dataset.lock;pop.append(b,p);document.body.append(pop)}
  // above the item when there is room, otherwise below, and always on screen
  const r=el.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2));
  const y=r.top-h-8>=8?r.top-h-8:Math.min(innerHeight-h-8,r.bottom+8);
  pop.style.left=x+'px';pop.style.top=y+'px';
}
const at=e=>e.target.closest?.('[data-lock]');
// caught on the way down, so a locked thing never does what an open one would
document.addEventListener('click',e=>{const el=at(e);if(!el)return hide();if(el.closest('.chaps')?._moved>6)return; // that was a drag, not a tap
  e.stopPropagation();e.preventDefault();show(el);timer=setTimeout(hide,4000)},true);
document.addEventListener('pointerover',e=>{if(e.pointerType!='mouse')return;const el=at(e);if(el)show(el);else if(owner)hide()});
document.addEventListener('focusin',e=>{const el=at(e);if(el)show(el)});
document.addEventListener('focusout',e=>{if(at(e)===owner)hide()});
document.addEventListener('keydown',e=>{if(e.key=='Escape')hide()},true);
document.addEventListener('scroll',hide,true);
addEventListener('resize',hide);addEventListener('popstate',hide);
