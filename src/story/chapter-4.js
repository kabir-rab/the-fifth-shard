// Chapter 4. One entry per stage, in play order. See README.md in this folder.
export default {name:'What the Water Kept',levels:[
  {id:'archive',name:'The Drowned Archive',power:3,
   road:[[0,4],[-4,-20],[-24,-28],[-24,-52],[0,-56],[22,-64],[20,-90],[-2,-96],[0,-128]],theme:'water',floor:0x1f4a55,
   guide:{name:'Scholar Ilse',model:'hooded'},
   hi:['I was wrong to send my students here. Their journals are still inside.','Find five pages. They name the thing that guards the shard.'],
   goals:[['relic',3,'Find the drowned pages'],['defend',30,'Guard the reading stone'],['hunt',1,'Slay the Tide Keeper']],
   elite:'Tide Keeper',mobs:[0,1,2,3,7,7],boss:'Nyx the Unseen',bossMoves:['Arrow Rain','Blade Storm'],
   hint:'The pages lie in side clearings beside the road. Follow the white beams of light.',
   lore:'"The fifth shard does not rest in a vault. It beats inside him."',
   choice:['A sealed archive chest hums with power.','Leave it sealed','Break the seal'],
   thanks:['The sealed archive',null,'The humming softens to a sigh. Somewhere, a librarian rests easier.'],
   reward:{item:['w',2],gold:200},unlock:{goal:7,boss:8}}
]};
