// Chapter 1. One entry per stage, in play order. See README.md in this folder.
export default {name:'The Waking Dead',levels:[
  {id:'crypt',name:'The Sunken Crypt',power:0,
   road:[[0,4],[0,-16],[15,-28],[16,-46],[-2,-56],[-17,-68],[-12,-88],[4,-98],[2,-124]],theme:'crypt',floor:0x3b3352,
   guide:{name:'Elder Mira',model:'mage'},
   hi:['The Ember that warms our valley was broken into five shards.','Something below the crypt holds the first. Thin out the dead and it will show itself.'],
   goals:[['kill',8,'Put the restless dead to rest'],['beacon',3,'Light the crypt braziers'],['hunt',1,'Hunt the Bone Warden']],
   elite:'Bone Warden',mobs:[0,1,4,4],boss:'Gravemaw',
   hint:'Dead things wait in the clearings along the road. Walk up to draw them out, and use abilities on groups.',
   lore:'"The Ember was not stolen. It was given away, one shard at a time."',
   choice:['A wounded villager calls out near a supply cart.','Help the villager','Loot the cart'],
   thanks:['Wounded villager','hooded','Thank you, kind stranger. Take these potions. I was saving them for a worse day, and this was it.'],
   reward:{item:['w',1],gold:50},unlock:{goal:1,boss:2}}
]};
