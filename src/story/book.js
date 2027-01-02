// The story book: the words, and which pages are open. Words only, nothing here draws.
//
// bookPages({name,kind,className,cleared,mercy}) -> [{id,title,art,after,locked,text:[paragraph,...]}]
//   name      the story hero's name (plain text, NOT escaped)
//   kind      'knight'|'ranger'|'mage'|'rogue'|'reaver'|'showoff' (a boss hero is given its base class)
//   className what the game calls the class, e.g. 'Knight', 'Paragon'
//   cleared   stages this hero has cleared, 0 to 20
//   mercy     the last choice at the throne: true spared the guard, false took the armoury, undefined not made
// after is the number of cleared stages that opens the page. A locked page has locked:true and text:[].
// art is the picture's id, the same as the page id. Each page is one spread: picture left, words right.
// One line per page for each kind of hero, so the tale fits what they carry
const LINES={
  knight:{dead:'They brought a sword, a shield and a steady heart.',
    crypt:'Bony fists rang on that shield, and the sword answered.',
    wood:'The shield turned the embers while the sword cut through thorns.',
    mountain:'Behind the shield, not even the cold could push them back.',
    water:'They held the shield high and kept the sword dry enough.',
    throne:'The shield was dented and the sword notched, but neither gave way.'},
  ranger:{dead:'They brought a good bow and a very sharp eye.',
    crypt:'The bowstring sang, and one by one the dead lay down.',
    wood:'Their arrows flew true between the walking roots.',
    mountain:'The huntress met a bow that was every bit her match.',
    water:'Even in the drowned dark, their arrows found a mark.',
    throne:'The bow never trembled, not even at the very end.'},
  mage:{dead:'They brought a staff and a head full of spells.',
    crypt:'The staff blazed, and the old dark shrank back.',
    wood:'Frost from their staff hushed the crackling roots.',
    mountain:'Their staff called down fire where the snow lay deepest.',
    water:'The glowing staff lit halls that had forgotten light.',
    throne:'Their staff burned bright, and this flame was made for sharing.'},
  rogue:{dead:'They brought two daggers and remarkably quiet boots.',
    crypt:'The daggers flickered, and the dead never saw them pass.',
    wood:'Quick daggers snipped through thorn after grasping thorn.',
    mountain:'Across the snow they darted, daggers first and gone again.',
    water:'Nyx knew shadows well, but so did those two daggers.',
    throne:'Two small daggers proved quite enough for a very great shadow.'},
  reaver:{dead:'They brought a great axe and very little patience.',
    crypt:'The great axe swung, and bones went everywhere.',
    wood:'The great axe made short work of the walking roots.',
    mountain:'Ice and iron alike gave way to the great axe.',
    water:'One mighty swing of the axe, and the water itself jumped.',
    throne:'The great axe was heavy, but their hope was the stronger thing.'},
  showoff:{dead:'They could take all five shapes, and mentioned it often.',
    crypt:'Knight, ranger, mage: the dead could not keep count.',
    wood:'Rogue one moment, reaver the next, they left the roots baffled.',
    mountain:'Five shapes took turns, so that nobody else had to.',
    water:'Nyx tried hiding from one hero and was found by five.',
    throne:'Sword, bow, staff, daggers and axe each had their turn.'}
};
const TITLES={ember:'The First Flame',king:'The Good King',breaking:'The Cold Night',dead:'A Stranger in Ashfall',
  crypt:'The Sunken Crypt',wood:'The Walking Wood',mountain:'The Frozen Road',water:'Under the Water',
  throne:'The Last Hearth',isles:'A Tale Not Yet Told'};

export function bookPages({name,kind,className,cleared=0,mercy}){
  const l=LINES[kind]||LINES.knight,a=/^[aeiou]/i.test(className)?'an':'a';
  const pages=[
    ['ember',0,[`Settle in, ${name}. Every ${className} should hear how it all began.`,
      'Long ago the valley was cold and its nights were deep. The founders made the Ember, the very first flame, and from it they lit every hearth.',
      'The dark stayed away as long as neighbours kept their fires and lit each other\'s.']],
    ['king',0,[`Before anyone had heard of ${name}, there was a good king. His people loved him, and scouts' lanterns guided him home from war.`,
      'Then he grew afraid of the dark. No fire seemed bright enough, and he began to believe that a flame shared was a flame made smaller.']],
    ['breaking',0,['One night the king broke the Ember into five shards. He gave four away to keepers, and the last he kept for himself.',
      'Every hearth went cold at once. The dead stirred, the roots woke and the waters rose.',
      `The valley needed someone, ${name}. It did not know it yet.`]],
    ['dead',0,['One grim night the dead walked into Ashfall, where Elder Mira was guarding the village\'s last good well.',
      `Up the road came ${name}, ${a} ${className}. ${l.dead}`,
      '"Will you help us?" asked Mira. Of course they would.']],
    ['crypt',4,[`${name} saw Old Bram safely home, quieted the graveyard and won past the Bone Warden.`,
      `Deep below waited Gravemaw. ${l.crypt}`,
      'The first shard was won! But the second lay out in Whisperwood, where the roots had begun to walk.']],
    ['wood',8,[`In Whisperwood, ${name} hung the scouts' lanterns again, freed the caged and outran a raging fire.`,
      l.wood,
      'Mother Cinder had kept the valley\'s hearths once. When she fell, the second shard was safe, and her long burning was over.']],
    ['mountain',12,[`${name} took back the ford, guarded Brannoc's forge, toppled Ironhide and outran an avalanche.`,
      l.mountain,
      'Beyond Frostgate, Sable Arrow had been hoarding summer. She lost, and the third shard came in from the cold.']],
    ['water',16,[`${name} led Archivist Pell to safety, calmed the Drowned Knight and stood firm as the great bell tolled.`,
      `In the drowned archive lurked Nyx the Unseen. ${l.water}`,
      'The fourth shard woke from its watery sleep.']],
    ['throne',20,[`${name} freed a guard from the keep, beat Vexra and faced the Ashen King.${mercy===true?' A royal guard was spared.':mercy===false?' The armoury was seized.':''}`,
      l.throne,
      'The king knelt. The Ember was made whole and shared, hearth to hearth, and the valley was warm.']],
    ['isles',20,['This tale has not been told yet.',
      'They say the warmth has lifted the clouds, and islands drift above, where dragons once flew and hearths are going dark.',
      `One day a young dragon with a cold lantern may come looking for ${name}.`]]
  ];
  return pages.map(([id,after,text])=>{const locked=cleared<after;return{id,title:TITLES[id],art:id,after,locked,text:locked?[]:text}});
}
