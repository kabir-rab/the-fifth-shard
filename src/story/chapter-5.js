// Chapter 5. One entry per stage, in play order. See README.md in this folder.
export default {name:'Crown of Ash',levels:[
  {id:'throne',name:'Throne of Ash',power:4,
   road:[[0,4],[18,-8],[18,-32],[-4,-36],[-20,-52],[-4,-70],[20,-78],[10,-102],[0,-132]],theme:'ash',floor:0x553028,
   guide:{name:'Elder Mira',model:'mage'},
   hi:['This is the last shard. The Ashen King will not give it up.','Cut through his guard. I will hold the gate.'],
   goals:[['escort',1,'Escort the Ember bearer'],['beacon',4,'Kindle the royal braziers'],['hunt',1,'Defeat the Ash Champion']],
   elite:'Ash Champion',mobs:[0,1,2,3,8,8],boss:'The Ashen King',
   escort:{name:'Ember bearer',thanks:'We made it. <b>Thank you.</b> The Ember is safe, and so, remarkably, am I.'},
   hint:'The royal guard holds every bend. Drink a potion early and visit the Smithy.',
   lore:'"He was a good king, until he feared the dark more than he loved his people."',
   choice:['A royal guard begs you to spare his post.','Spare him','Seize the armoury'],
   thanks:['Royal guard','knight','Thank you. Truth is, I never liked him either.'],
   reward:{item:['a',3],gold:250},unlock:{goal:9},
   // [speaker, line]: 'boss' or 'guide'; {name} is the hero. The boss cannot be hurt until the talk ends.
   talk:[['boss','So. A little flame walks into my hall, carrying four of my pieces.'],
    ['guide','They were never yours alone. The Ember warmed every hearth in the valley, my king.'],
    ['boss','And who guarded it when the dark came? I did. Alone.'],
    ['guide','You feared the dark more than you loved us. So you shut the light inside your own chest.'],
    ['boss','Inside me it is safe. Out there it is spent, squandered and blown out.'],
    ['guide','Fire that is never shared only burns whoever holds it. Look at yourself.'],
    ['boss','I see a king made whole. Grave, cinder, arrow and shadow: every shard remembers its guardian, and they all answer to me.'],
    ['guide','{name}, I cannot fight him. You can. Every shard you carry has already chosen you.'],
    ['boss','Then come, {name}. Bring me my pieces.']]}
]};
