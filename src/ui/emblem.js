// Each class has one symbol and one colour, used wherever a hero is named
import {CL} from '../game/data.js';
export const PATHS={
  knight:'M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6zM12 7v10M8 11h8',
  ranger:'M6 3c8 2 12 6 12 9s-4 7-12 9M6 3v18M3 12h16M16 9l3 3-3 3M3 12l-1-2M3 12l-1 2',
  mage:'M12 2l2.2 6.3L21 9l-5.3 4.2L17.5 20 12 16.2 6.5 20l1.8-6.8L3 9l6.8-.7zM12 10a1.6 1.6 0 1 0 .01 0',
  rogue:'M4 4l3 1 9 9-2 2-9-9zM20 4l-3 1-9 9 2 2 9-9zM13 17l4-4M7 13l4 4M5 19l3-3M19 19l-3-3',
  reaver:'M14 4L4 20M11 3c4-2 9 1 10 6-3-1-5 0-6 3-1-3-3-5-7-5z',
  showoff:'M3 8l4.500 4L12 4l4.500 8L21 8l-2 11H5zM5 22h14'};
export const colour=k=>'#'+(CL[k]?.col??0x8d84bd).toString(16).padStart(6,'0');
export const emblem=(k,cls='')=>PATHS[k]?`<i class="emblem ${cls}" style="--c:${colour(k)}" title="${CL[k].n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k]}"/></svg></i>`:'';
// The same badge on a canvas (name tags over heroes, the share card)
export function drawEmblem(x,k,cx,cy,r){
  if(!PATHS[k])return;x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=colour(k);x.fill();
  x.translate(cx-r*.68,cy-r*.68);x.scale(r*1.36/24,r*1.36/24);x.strokeStyle='#fff';x.lineWidth=2.2;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(PATHS[k]));x.restore();
}
