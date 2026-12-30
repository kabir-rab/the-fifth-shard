// Each class has one symbol and one colour, used wherever a hero is named
import {CL} from '../game/data.js';
export const PATHS={
  knight:'M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6zM12 7v10M8 11h8',
  ranger:'M6 3c8 2 12 6 12 9s-4 7-12 9M6 3v18M3 12h16M16 9l3 3-3 3M3 12l-1-2M3 12l-1 2',
  mage:'M12 2l2.2 6.3L21 9l-5.3 4.2L17.5 20 12 16.2 6.5 20l1.8-6.8L3 9l6.8-.7zM12 10a1.6 1.6 0 1 0 .01 0',
  rogue:'M4 4l3 1 9 9-2 2-9-9zM20 4l-3 1-9 9 2 2 9-9zM13 17l4-4M7 13l4 4M5 19l3-3M19 19l-3-3',
  reaver:'M14 4L4 20M11 3c4-2 9 1 10 6-3-1-5 0-6 3-1-3-3-5-7-5z',
  showoff:'M3 8l4.500 4L12 4l4.500 8L21 8l-2 11H5zM5 22h14',
  // the bosses: gravestone, flame, shield wall, arrow feather, anchor, eye, hollow ring, broken crown
  gravemaw:'M6 21V9a6 6 0 0 1 12 0v12M3 21h18M12 8v7M9 11h6',
  cinder:'M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-7 0 3 1 4 2 4 2-3 1-6 2-10z',
  ironhide:'M4 4h16v7c0 5-4 9-8 10-4-1-8-5-8-10zM4 9h16M4 14h16M12 4v17',
  sable:'M5 19L19 5M19 5h-6M19 5v6M5 19v-5M5 19h5M9 15V9M9 15h6',
  drowned:'M12 8v13M12 8a2.500 2.500 0 1 0-.010 0M8 11h8M4 14c0 5 4 7 8 7s8-2 8-7',
  nyx:'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 8c2 2 2 6 0 8-2-2-2-6 0-8z',
  vexra:'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M18 6l3-3',
  ashen:'M3 8l5 5 3-9 1 7 2-2v5l7-6-2 13H5zM5 21h14'};
// some bosses are too dark to read on the menus, so they are named in a lighter shade of their own
const LIGHT={nyx:0xd4568f,vexra:0xa96cf0,ashen:0xc79a8a};
export const colour=k=>'#'+(LIGHT[k]??CL[k]?.col??0x8d84bd).toString(16).padStart(6,'0');
export const emblem=(k,cls='')=>PATHS[k]?`<i class="emblem ${cls}" style="--c:${colour(k)}" title="${CL[k].n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k]}"/></svg></i>`:'';
// The same badge on a canvas (name tags over heroes, the share card)
export function drawEmblem(x,k,cx,cy,r){
  if(!PATHS[k])return;x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=colour(k);x.fill();
  x.translate(cx-r*.68,cy-r*.68);x.scale(r*1.36/24,r*1.36/24);x.strokeStyle='#fff';x.lineWidth=2.2;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(PATHS[k]));x.restore();
}
