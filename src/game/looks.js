// The face a player creates for their hero. It is the same whichever class they play.
// A look is six small numbers: [hair style, hair colour, skin, facial hair, eyes, earring].
// Rules only (no drawing), so they can be checked on their own. Whatever arrives from another phone goes through clean().
export const STYLES=[['Short','knight'],['Swept','ranger'],['Long','mage'],['Wavy','rogue'],['Bald','barbarian']]; // name, whose head it uses
export const HAIR=['#e8c99a','#d9822b','#9b5a45','#4a2c1d','#221f22','#c9c9cf','#8a2f3c','#3b6ea8'];
export const SKIN=['#fbdcc4','#f6c09c','#e0a878','#c68642','#9a6239','#6b4328'];
export const BEARDS=[['None',null],['Goatee','ranger'],['Full beard','barbarian']];
export const EYES=['#13191b','#2f5f8f','#2f6b45','#6b3f22'];
export const RINGS=['No earring','Earring'];
export const PARTS=[STYLES,HAIR,SKIN,BEARDS,EYES,RINGS]; // in the order of a look
export const DEFAULT=[0,0,1,0,0,0];

export const clean=f=>Array.isArray(f)&&f.length==6&&f.every((n,i)=>Number.isInteger(n)&&n>=0&&n<PARTS[i].length)?[...f]:null;
export const random=(rnd=Math.random)=>PARTS.map(p=>Math.floor(rnd()*p.length));

// The colour each class's clothes are dyed, and which swatches of its colour sheet (column, row of 8 by 4) are cloth.
// The Reaver keeps its bear outfit and ember tint.
export const OUTFIT={
  knight:{cloth:'#4aa3ff',cells:[[0,1]]},
  ranger:{cloth:'#3fc95a',cells:[[0,1]]},
  mage:{cloth:'#a05cf5',cells:[[0,1],[1,1],[2,1]],skin:[[7,2]]}, // the mage's hands use a second skin swatch
  rogue:{cloth:'#e0437a',cells:[[0,1],[1,1]]},
  reaver:{tint:'#ff8468'},
  showoff:{tint:'#6a5288'}}; // black plate; the gold is added on top (regalia.js)
