// A film scene: cinema bars, title cards, then a name and a line typed out. Tap to go on, or skip.
let live=null;
export function stopCutscene(){if(!live)return;clearInterval(live.timer);clearTimeout(live.hold);removeEventListener('keydown',live.key,true);live.el.remove();live.host.classList.remove('cine');live=null}
export function skipCutscene(){if(!live)return;const done=live.done;stopCutscene();done()}
export function playCutscene(host,beats,{names,onBeat,onEnd}){
  stopCutscene();
  const el=document.createElement('div');el.id='cine';
  el.innerHTML='<i class="cfade"></i><i class="cbar top"></i><button class="skip">Skip</button><div class="ctitle"><small></small><h2></h2></div><div class="cbar talk"><b></b><p></p><small>Tap to continue</small></div>';
  host.append(el);host.classList.add('cine');
  let i=-1,n=0;const $=s=>el.querySelector(s),who=$('.talk b'),text=$('.talk p'),card=$('.ctitle');
  // restart a CSS animation
  const again=(node,name)=>{node.classList.remove(name);void node.offsetWidth;node.classList.add(name)};
  const next=()=>{
    if(++i>=beats.length)return skipCutscene();
    const beat=beats[i];clearInterval(live.timer);clearTimeout(live.hold);el.dataset.who=beat.who;again($('.cfade'),'on');onBeat(beat,i);
    if(beat.who=='title'){$('.ctitle small').textContent=beat.small;$('.ctitle h2').textContent=beat.title;again(card,'on');live.hold=setTimeout(next,beat.hold);return}
    who.textContent=names[beat.who];n=0;text.textContent='';
    live.timer=setInterval(()=>{n+=2;text.textContent=beat.text.slice(0,n);if(n>=beat.text.length)clearInterval(live.timer)},32);
  };
  const tap=()=>{const line=beats[i]?.text;if(line&&text.textContent.length<line.length){clearInterval(live.timer);text.textContent=line}else next()};
  const key=e=>{if(!['Enter',' ','Escape'].includes(e.key))return;e.preventDefault();e.stopPropagation();e.key=='Escape'?skipCutscene():e.repeat||tap()};
  live={el,host,done:onEnd,timer:0,hold:0,key};
  el.onclick=tap;$('.skip').onclick=e=>{e.stopPropagation();skipCutscene()};
  addEventListener('keydown',key,true);
  next();
}
