// What a pet notices, says and does. None of it touches a fight. Kept free of 3D so it can be tested.
// 1 Ember Sprite, 2 Hoard Drake, 3 Grumpy Crow, 4 Bear Cub, 5 Know-It-Owl, 6 Grabby the Mimic
export const LINES={
 1:{hello:['Ready when you are!','Ooh, an adventure!'],walk:['Such a nice road!','Are we exploring? I love exploring.'],wander:['Back again? I did not mind that bit.'],still:['I will keep you warm while you think.'],nap:['Just resting my glow...'],wake:['Off we go!'],hurt:['Careful! You look faint.','Drink something, please?'],down:['No no no, get up!'],potion:['Feel better?'],level:['You are glowing! Almost as much as me.'],rich:['Look what we found!'],boss:['That one is very big.'],win:['We did it!','Brilliant!'],kills:['You are on a roll!'],chest:['Presents!'],shop:['Buy something shiny?'],pet:['Hee! That tickles.','Warm hands.','Again!'],earn:['A new achievement! I am so proud.']},
 2:{hello:['I expect a cut of everything.'],walk:['Walking earns nothing. Loot earns.','My wings are decorative. Carry me.'],wander:['We checked there. I counted.'],still:['Time is money. You are spending both.'],nap:['Dreaming of gold...'],wake:['Did somebody drop a coin?'],hurt:['Do not die. I have not been paid.'],down:['Get up! Who will carry the gold?'],potion:['That potion cost real money.'],level:['Stronger hero, bigger hoard.'],rich:['Gold! Let me hold it. Just hold it.','I have seen dragons with less.'],boss:['Big fellow. Big pockets, I hope.'],win:['To the winner, the loot. To me, the loot.'],kills:['Check their pockets. All of them.'],chest:['Open it! Open it!'],shop:['Haggle! Never pay the first price.'],pet:['Acceptable. Payment is also welcome.','Under the chin. Yes.'],earn:['An achievement. Does it come with gold?'],sniff:['I smell treasure. This way!','Gold nose never lies. Over here.']},
 3:{hello:['Oh. It is you. Wonderful.'],walk:['Walking again? My wings are tired of watching.','You walk like your boots owe you money.','Is this the scenic route or are you lost?','Left, right, left. Riveting stuff.','I could fly there in seconds. But no. We stroll.','Your walk has a certain... wobble.'],
   wander:['We have been here. I recognise your footprints.','Forwards. Backwards. Pick one.','Circles. My favourite. Truly.','Do you want a map, or a chaperone?'],still:['Standing still. Your best work so far.','Take your time. The villagers are only doomed.','Are you thinking? Do not hurt yourself.'],nap:['Wake me when you do something.'],wake:['Oh, he moves. Alert the bards.'],
   hurt:['You are leaking. Just so you know.','Perhaps dodge? Some heroes try it.'],down:['I have seen better naps. Get up.','Shall I write your eulogy now or later?'],potion:['Drinking on the job. Classy.'],level:['A new level. Same face.'],rich:['All that gold and still those boots.'],boss:['That one is bigger than your ego. Just.','I will watch from up here. Good luck.'],win:['You won. I am as shocked as you are.'],kills:['Yes, yes, very violent. Very impressive.'],chest:['You broke a box. Alert the minstrels.'],shop:['Buy a better sense of direction.'],
   pet:['Fine. One pat. ONE.','Touch the feathers again and see.','...Do not stop. Tell anyone and I bite.'],earn:['A medal for turning up. How moving.'],caw:['CAW! Paper. Right here. You are welcome.','A lost page. You walked past it, naturally.']},
 4:{hello:['Hello, friend!'],walk:['Little legs, big walk.','Is there honey at the end?'],wander:['I think we have been round this tree.'],still:['Sitting is nice too.'],nap:['Bear nap...'],wake:['*yawn* Ready!'],hurt:['Stay close to me.'],down:['Please wake up.'],potion:['Was that honey?'],level:['You grew! Me next.'],rich:['Shiny. Can we eat it?'],boss:['Grr. I am being very brave.'],win:['Bear hug!'],kills:['So brave!'],chest:['Any snacks in there?'],shop:['Do they sell berries?'],pet:['Mmm. Behind the ears.','Best friend.'],earn:['Hooray for you!'],point:['This way, I think.','Follow my nose!']},
 5:{hello:['I have read ahead. You do fine.','Do keep up. I shall be gentle.'],walk:['Forty steps, by my count. You lost three.','Did you know owls can walk? We choose not to.'],wander:['I did mention it was the other way. In my head.'],still:['Thinking? How novel.','Take your time. I solved it already.'],nap:['Resting my enormous brain...'],wake:['I was not asleep. I was revising.'],hurt:['Statistically, you should drink something.'],down:['Up you get. That was not in the textbook.'],potion:['Correct choice. I am almost proud.'],level:['You are catching up. Slightly.'],rich:['Invest it wisely. Perhaps in books.'],boss:['I have read about this one. Run.'],win:['As I predicted.','Textbook. Mine, naturally.'],kills:['Thorough. I shall mark it a B plus.'],chest:['I knew what was in it.'],shop:['Ask if they sell spectacles.'],pet:['Mind the feathers. They are footnoted.','Scholarly head scratch. Acceptable.'],earn:['Top of the class. Second only to me.'],solve:['Stand back. I have a theory.','Oh, this one? Child\'s play.','Elementary. Watch and learn.']},
 // vanity only: it has no skill, just opinions about your luck
 6:{hello:['I was a chest once. Better loot in me than out here.','Oh good. The unlucky one.','Ready when you are. The good drops never are.'],
   walk:['All this walking and nothing to show for it.','Somewhere, another hero is finding your legendary.','One in a thousand. You are not the one.','I have seen your drops. I would walk away too.','Keep going. The good loot is always further on. Allegedly.','My insides are emptier than your luck.'],
   wander:['Searching the same spot twice will not improve the odds.','Been here. It did not drop then either.'],
   still:['Waiting for luck? I would sit down.','Standing still. The drop rate is unchanged.'],nap:['Wake me for something purple...'],wake:['Is it legendary? No? Of course not.'],
   hurt:['Careful. I am not inheriting that bag of junk.','Drink something. A potion, not me.'],down:['Get up. You have not even found anything good yet.','Died with those boots on. Tragic, both ways.'],
   potion:['Potions drop. Legendaries do not. Curious.'],level:['A new level. Same luck.'],rich:['Coins. The loot of people without loot.','Gold again. How original.'],
   boss:['Big one. Big drop? Ha.','It is holding something good. You will get the other thing.'],win:['You won. The prize was mostly disappointment.','Victory! Now check the loot and lose again.'],
   kills:['So many foes. So little worth keeping.'],chest:['That was my cousin.','You opened him for THAT?'],shop:['Buying it. The last refuge of the unlucky.','I would have charged less. I would have bitten more.'],
   loot:['Another {x}? Riveting.','Ooh, a {x}. Frame it.','A {x}. The collection nobody asked for.','Wow. A {x}. Hold me back.','I have eaten better than that {x}.','That {x} and four coins will get you four coins.'],
   jackpot:['A {x} worth keeping? Who did you bribe?','Even a stuck lid opens sometimes. Nice {x}.','That {x} was meant for someone luckier.'],
   pet:['I\'d drop it for you, but I\'m not that kind of chest.','Hands off the lid. I bite.','No, you cannot look inside.','Petting me does not raise the drop rate.','One pat. It is more than your loot deserves.','Careful. Last one who reached in is still counting fingers.'],
   earn:['An achievement. Shame it is not wearable.']}};

export const NAP={1:14,2:14,3:14,4:20,5:14,6:14}; // seconds of standing still before it curls up (the cub shows the way first)
// Said even with pet chatter switched off: a tap, and a pet using its skill
export const ALWAYS={pet:1,sniff:1,caw:1,point:1,solve:1};
const URGENT={pet:1,solve:1,caw:1,down:1,boss:1,nap:1,wake:1}; // said even if it spoke a moment ago
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// What the bag holds, worn or not, counted by name. newFind() tells what has turned up since the last look
export function bagCount(bag){const out={};for(const it of[...Object.values(bag.eq||{}),...(bag.inv?.items||[])])if(it){const e=out[it.name]||(out[it.name]={n:0,r:it.r|0});e.n+=it.n||1}return out}
export function newFind(was,now){
  const sum=o=>Object.values(o).reduce((n,e)=>n+e.n,0);if(!was||sum(now)<=sum(was))return null;
  const name=Object.keys(now).find(k=>now[k].n>(was[k]?.n||0));if(!name)return null;
  const word=name.split(' ').at(-1).toLowerCase();
  return{r:now[name].r,x:/s$/.test(word)?'pair of '+word:word};
}
// o: {chatty (false: only taps and skills speak),x,z,hp (0..1),down,pot,lv,gold,kills,boss,danger,shop,chests,wins,earned,pets, chest,page,next,puzzle: {x,z} or null, loot: {n,r,x} the latest find}
export function newMind(kind){return{kind,last:null,still:0,walk:0,turns:[],heading:null,said:-99,count:{},asleep:false,cheer:0,z:0}}
export function think(m,o,now,dt){
  const was=m.last,L=LINES[m.kind]||LINES[1],out={line:null,asleep:false,guide:null,fly:false,cheer:false};
  m.last={...o};
  const say=(event,x)=>{const list=L[event];if(!list||out.line||o.chatty===false&&!ALWAYS[event])return false;if(now-m.said<(URGENT[event]?1.5:9))return false;
    const n=m.count[event]|0;m.count[event]=n+1;out.line=list[n%list.length];if(x)out.line=out.line.replaceAll('{x}',x);m.said=now;return true};
  const moved=was?far(o,was):0,walking=moved>dt*.8&&moved<3; // a jump between stages is not a walk
  if(walking){
    m.still=0;m.walk+=dt;const h=Math.atan2(o.x-was.x,o.z-was.z);
    if(m.heading!=null&&Math.abs(Math.atan2(Math.sin(h-m.heading),Math.cos(h-m.heading)))>2.3)m.turns.push(now);
    m.heading=h;
  }else{m.still+=dt;if(m.still>1)m.walk=0}
  m.turns=m.turns.filter(t=>now-t<7);
  // where this pet's own skill would take it
  if(!o.down){
    if(m.kind==2&&o.chest&&far(o,o.chest)<18){out.guide=o.chest;say('sniff')}
    if(m.kind==3&&o.page&&far(o,o.page)<25){out.guide=o.page;out.fly=true;if(far(o,o.page)<12)say('caw')}
    if(m.kind==4&&o.next&&m.still>2.5&&!o.danger&&m.still<NAP[4]&&far(o,o.next)>3){out.guide=o.next;say('point')}
    if(m.kind==5&&o.puzzle&&far(o,o.puzzle)<11){out.guide=o.puzzle;out.fly=true;say('solve')}
  }
  const rest=m.still>=NAP[m.kind]&&!o.danger&&!o.down&&!o.boss&&!out.guide;
  if(rest&&!m.asleep){m.asleep=true;say('nap')}else if(!rest&&m.asleep){m.asleep=false;say('wake')}
  out.asleep=m.asleep;
  if(!was){say('hello');return out}
  // things worth remarking on, most pressing first
  if(o.pets>was.pets){m.said=-99;say('pet')}
  if(o.down&&!was.down)say('down');
  if(o.boss&&!was.boss)say('boss');
  if(o.wins>was.wins){m.cheer=now+2.6;say('win')}
  if(o.earned>was.earned){m.cheer=now+2.6;say('earn')}
  if(o.lv>was.lv)say('level');
  if(o.hp<.3&&was.hp>=.3&&!o.down)say('hurt');
  if(o.pot<was.pot)say('potion');
  if(o.chests>was.chests)say('chest');
  if(o.shop&&!was.shop)say('shop');
  if(o.loot&&o.loot.n!=was.loot?.n)say(o.loot.r>=2?'jackpot':'loot',o.loot.x);
  if((o.gold/100|0)>(was.gold/100|0))say('rich');
  if((o.kills/20|0)>(was.kills/20|0))say('kills');
  if(!m.asleep&&!o.danger){
    if(m.turns.length>=3){if(say('wander'))m.turns=[]}
    // the crow and the mimic cannot help themselves: they moan about walking far sooner than the others
    else if(m.walk>(m.kind==3||m.kind==6?7:18)){if(say('walk'))m.walk=0}
    else if(m.still>5&&m.still<7&&!out.guide)say('still');
  }
  out.cheer=now<m.cheer;
  return out;
}
