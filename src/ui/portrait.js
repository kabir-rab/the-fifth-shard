// Small head-and-shoulders pictures of the 3D heroes, for menus and the in-game display
import * as THREE from 'three';
import {hero,arm,dress} from '../game/render.js';
import {asPlayer} from '../game/avatar.js';
import {CAPES} from '../game/achievements.js';
import {pose as emotePose} from '../game/emotes.js';
const cache={},waiting={};
let studio;
// kind is the class; fc is the player's face (townsfolk have none). "plain" shows just the person, for the hero creator
export function portrait(kind,fc,plain){
  const key=[kind,fc?fc.join(''):'',plain?1:0].join();
  if(cache[key]||waiting[key])return cache[key]||'';
  waiting[key]=true;
  try{
    if(!studio){
      const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,20),light=new THREE.DirectionalLight(0xffd2a8,.8);
      r.setSize(128,128,false);cam.position.set(0,1.6,3.1);cam.lookAt(0,1.28,0);light.position.set(3,5,4);sc.add(light,new THREE.HemisphereLight(0xcfc4ff,0x302040,.9));studio={r,sc,cam};
    }
    const h=hero(kind,fc);h.rotation.y=.25;if(plain)h.userData.plain?.();
    // a few frames let the model settle into its standing pose before the picture is kept
    let frames=0;
    const step=()=>{try{const{r,sc,cam}=studio;sc.add(h);r.render(sc,cam);
      if(++frames<6){sc.remove(h);return void setTimeout(step,45)}
      cache[key]=r.domElement.toDataURL();sc.remove(h);
      document.querySelectorAll(`img[data-portrait="${key}"]`).forEach(i=>i.src=cache[key]);
      // free the second graphics context once every started picture is done
      if(Object.keys(waiting).every(k=>cache[k])){r.dispose();r.forceContextLoss?.();studio=null}
    }catch{}};
    setTimeout(step,45);
  }catch{}
  return '';
}
export const face=(kind,cls='',fc,plain)=>{const src=portrait(kind,fc,plain);return `<img class="face ${cls}" data-portrait="${[kind,fc?fc.join(''):'',plain?1:0].join()}" alt="" onerror="this.removeAttribute('src')"${src?` src="${src}"`:''}>`};

// A hero dressed as a saved look
export function outfit(look){
  const h=hero(look.c,look.fc);
  if(look.plain){h.userData.plain?.();return h}
  h.userData.cape?.(CAPES[look.cp]?.[1]??null);
  const p=asPlayer(look);arm(h,[p.c,look.wv,look.w,p.st.includes('w')&&p.c]);dress(h,p);
  return h;
}
// Full-body pictures for the stats screen and the share card, one at a time on their own canvas
const figures={};
// wide: a square picture from a little further back, so long weapons stay inside it
export function figure(look,{wide=false}={}){
  const key=Object.values(look).join()+(wide?',wide':'');
  return figures[key]||(figures[key]=new Promise(done=>{
    try{
      const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,wide?1:3/4,.1,30),light=new THREE.DirectionalLight(0xffd2a8,.8);
      r.setSize(wide?400:300,400,false);cam.position.set(0,1.5,wide?5.8:5.4);cam.lookAt(0,1.2,0);light.position.set(3,5,4);sc.add(light,new THREE.HemisphereLight(0xcfc4ff,0x302040,.9));
      const h=outfit(look),standing=look.pose=='stand';sc.add(h);
      let frames=0;
      // let the model settle, start the pose, and keep the picture part way through it
      const step=()=>{try{
        if(frames==5&&!standing)h.userData.emote?.(look.pose,2.2);
        h.position.y=0;h.rotation.set(0,.2,0);
        if(frames>5&&!standing)emotePose(h,look.pose,(frames-5)*.045);
        r.render(sc,cam);
        if(++frames<(standing?7:17))return void setTimeout(step,45);
        done(r.domElement.toDataURL());sc.remove(h);r.dispose();r.forceContextLoss?.();
      }catch{delete figures[key];done('')}};
      setTimeout(step,45);
    }catch{delete figures[key];done('')}
  }));
}
