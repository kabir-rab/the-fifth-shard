// A talking scene: cinema bars, a name, a line typed out. Tap to go on, or skip.
let live=null;
export function stopCutscene(){if(!live)return;clearInterval(live.timer);removeEventListener('keydown',live.key,true);live.el.remove();live.host.classList.remove('cine');live=null}
export function skipCutscene(){if(!live)return;const done=live.done;stopCutscene();done()}
export function playCutscene(host,lines,{names,onLine,onEnd}){
  stopCutscene();
  const el=document.createElement('div');el.id='cine';
  el.innerHTML='<i class="cbar top"></i><button class="skip">Skip</button><div class="cbar talk"><b></b><p></p><small>Tap to continue</small></div>';
  host.append(el);host.classList.add('cine');
  let i=-1,n=0;const who=el.querySelector('b'),text=el.querySelector('p');
  const next=()=>{
    if(++i>=lines.length)return skipCutscene();
    const[speaker,line]=lines[i];who.textContent=names[speaker];el.dataset.who=speaker;onLine(speaker,i);
    n=0;text.textContent='';clearInterval(live.timer);
    live.timer=setInterval(()=>{n+=2;text.textContent=line.slice(0,n);if(n>=line.length)clearInterval(live.timer)},32);
  };
  const tap=()=>{const line=lines[i]?.[1];if(line&&text.textContent.length<line.length){clearInterval(live.timer);text.textContent=line}else next()};
  const key=e=>{if(!['Enter',' ','Escape'].includes(e.key))return;e.preventDefault();e.stopPropagation();e.key=='Escape'?skipCutscene():e.repeat||tap()};
  live={el,host,done:onEnd,timer:0,key};
  el.onclick=tap;el.querySelector('.skip').onclick=e=>{e.stopPropagation();skipCutscene()};
  addEventListener('keydown',key,true);
  next();
}
