// The end of the story: the film once the Ashen King falls, and the message after it. Words only, nothing here draws.

// hero is the hero's name, mercy the last choice (true: spared the guard), hard is Heroic.
// Beats are as ui/director.js script() makes them: {who,text,shot} or {who:'title',shot,small,title,hold}.
// who: 'title' | 'king' | 'npc' (Elder Mira) | 'hero'.
// shot: 'establish','bossClose','bossLow','overGuide','heroClose','heroStep','burst','gather','pair','rise'.
// fx (optional): 'kneel' the King drops, 'walk' Mira comes up, 'step' the hero steps forward,
//                'break' the King breaks into embers, 'whole' the shards join.
export function endingScript({hero,mercy,hard}){
  const line=(who,shot,text,fx)=>({who,shot,text,...(fx?{fx}:{})}),card=(shot,small,title,hold,fx)=>({who:'title',shot,small,title,hold,...(fx?{fx}:{})});
  return[card('establish','Throne of Ash','The King falls',3600,'kneel'),
    line('king','bossLow','Give them back. It is so dark without them.'),
    line('npc','overGuide','It was never the shards that held back the dark. It was the hearths.','walk'),
    line('hero','heroClose',"Rest now. We'll keep the fires."),
    line('king','bossClose','And when one goes out?'),
    line('hero','heroStep','Then a neighbour lights it again.','step'),
    card('burst','','',3000,'break'),
    card('gather','The fifth shard','The Ember is whole',3800,'whole'),
    line('npc','pair',mercy?'You showed mercy on the way to a king. The valley will remember that first.':"You took what you needed and never looked back. I'm glad you were on our side."),
    ...hard?[line('npc','pair','He was at his most terrible, and still you stood.')]:[],
    line('hero','pair','What happens now?'),
    line('npc','pair','Now we share it.'),
    card('rise','','',2600)];
}

// firstOpen: this clear opened Heroic. stars/heroicStars: account totals, out of max.
// Returns {title, body}: body is HTML without the star line or buttons; name is not yet escaped.
export function endingMessage({name,level,mercy,hard,firstOpen,heroicStars,max}){
  const safe=String(name).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),left=Math.max(0,max-heroicStars);
  const choice=mercy?'You spared the guard, and your mercy is remembered.':'You seized the armoury, and your strength is remembered.';
  const next=hard?'Heroic conquered. '+(left?left+' Heroic star'+(left>1?'s':'')+' still to find.':'Every Heroic star is yours.')
    :firstOpen?'Heroic mode is now open. Choose it when a hero starts the story: Start again on the story map, or a new hero.'
    :left?'Try this story again on Heroic: Start again on the story map, or take a new hero.':'Every Heroic star is already yours.';
  return{title:'The Ember is whole'+(hard?': Heroic':''),body:`${safe}, level ${level}. ${choice}<br><br>${next}<br>Endless World is open for this hero.`};
}
