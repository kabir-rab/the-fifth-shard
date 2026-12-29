// Chapter 2. One entry per stage, in play order. See README.md in this folder.
export default {name:'Lanterns in the Green',levels:[
  {id:'moss',name:'Mosswood Ruins',power:1,
   road:[[0,4],[-14,-12],[-18,-32],[-2,-42],[16,-50],[20,-72],[2,-82],[-14,-96],[-6,-124]],theme:'forest',floor:0x2f4a38,
   guide:{name:'Scout Perrin',model:'ranger'},
   hi:['My signal lanterns are scattered all over these ruins.','Bring back all four and I can light the path to the beast.'],
   goals:[['relic',3,'Recover the lanterns'],['escort',1,'Lead the lost scout to safety'],['defend',25,'Hold the old shrine']],
   elite:'Thorn Alpha',mobs:[0,1,2,3,5,5],boss:'Mother Cinder',bossMoves:['Quake','Frenzy'],
   hint:'Each lantern sits in a small clearing just off the road. Look for the white beams.',
   lore:'"Perrin\'s lanterns once guided the King home from war."',
   choice:['A wolf is caught in a raider snare.','Free the wolf','Take the snare bait'],
   thanks:['The freed wolf',null,'The wolf sniffs your hand, decides you are not lunch, and trots off. High praise.'],
   reward:{item:['a',1],gold:100},unlock:{goal:3,boss:4}}
]};
