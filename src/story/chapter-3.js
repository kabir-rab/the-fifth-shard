// Chapter 3. One entry per stage, in play order. See README.md in this folder.
export default {name:'The Frozen Road',levels:[
  {id:'frost',name:'Frostgate Pass',power:2,
   road:[[0,4],[12,-10],[-10,-28],[-14,-48],[10,-58],[14,-78],[-8,-88],[-10,-108],[8,-128]],theme:'frost',floor:0x40566e,
   guide:{name:'Smith Brannoc',model:'barbarian'},
   hi:['The pass crawls with raiders.','Break their line and their warlord comes out to meet you.'],
   goals:[['hunt',1,'Take the gate key from the Raider Captain'],['kill',12,'Break the raider line'],['beacon',3,'Light the signal fires']],
   elite:'Raider Captain',mobs:[0,1,2,3,6,6],boss:'Sable Arrow',bossMoves:['Tidal Ring','Charge'],
   hint:'Raiders camp all along the pass. Fight one camp at a time so you are not surrounded.',
   lore:'"Brannoc forged the King\'s crown, and has regretted it ever since."',
   choice:['A raider offers to surrender.','Let him go','Demand his hoard'],
   thanks:['Surrendered raider','barbarian','You are letting me go? Thank you. I will take up something peaceful. Turnips, maybe.'],
   reward:{item:['t',2],gold:150},unlock:{goal:5,boss:6}}
]};
