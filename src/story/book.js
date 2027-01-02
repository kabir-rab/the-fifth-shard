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
export function bookPages(){return[]}
