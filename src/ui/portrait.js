// Small head-and-shoulders pictures of the 3D heroes, for menus and the in-game display
import * as THREE from 'three';
import {hero} from '../game/render.js';
const cache={},waiting={};
let studio;
export function portrait(kind){
  if(cache[kind]||waiting[kind])return cache[kind]||'';
  waiting[kind]=true;
  try{
    if(!studio){
      const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,20),light=new THREE.DirectionalLight(0xffd2a8,.8);
      r.setSize(128,128,false);cam.position.set(0,1.6,3.1);cam.lookAt(0,1.28,0);light.position.set(3,5,4);sc.add(light,new THREE.HemisphereLight(0xcfc4ff,0x302040,.9));studio={r,sc,cam};
    }
    const h=hero(kind);h.rotation.y=.25;
    // a few frames let the model settle into its standing pose before the picture is kept
    let frames=0;
    const step=()=>{try{const{r,sc,cam}=studio;sc.add(h);r.render(sc,cam);
      if(++frames<6){sc.remove(h);return void setTimeout(step,45)}
      cache[kind]=r.domElement.toDataURL();sc.remove(h);
      document.querySelectorAll(`img[data-portrait="${kind}"]`).forEach(i=>i.src=cache[kind]);
      // free the second graphics context once every started picture is done
      if(Object.keys(waiting).every(k=>cache[k])){r.dispose();r.forceContextLoss?.();studio=null}
    }catch{}};
    setTimeout(step,45);
  }catch{}
  return '';
}
export const face=(kind,cls='')=>{const src=portrait(kind);return `<img class="face ${cls}" data-portrait="${kind}" alt="" onerror="this.removeAttribute('src')"${src?` src="${src}"`:''}>`};
