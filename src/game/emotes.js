// Lobby emotes: what each hero says, and the body movement that goes with it
export const EMOTES=[['wave','👋','Wave'],['hi','🙂','Hi'],['joke','😂','Joke'],['fight','⚔️','Fight']];
export const EMOTE_TIME=2.2;
export const QUIPS={
  showoff:{wave:['You may wave back. Just the once.','I waved with all five of my classes. You only saw one.'],
    hi:['Hello. Yes, the crown is real. No, you may not.','Greetings. I have 160 stars. How many do you have? Never mind.'],
    joke:['I would tell you my weakness, but I have not found it yet.','Knight, ranger, mage, rogue, reaver. I am my own full party.','I tried being humble once. Got four stars at it.'],
    fight:['Which of me would you like to lose to?','Watch closely. I only show off five ways.']},
  reaver:{wave:['This is my friendly wave. The axe is also waving.','I waved. Nothing broke. Personal best.'],
    hi:['Hello. I have been asleep for a very long time. Is it still Tuesday?','Greetings. You must have collected a lot of stars to see me.'],
    joke:['I tried knocking once. The door is still recovering.','Anger management? I manage to be angry just fine.','My axe has two hands because it needs a hug.'],
    fight:['ONE swing. I am being generous.','Good. I was getting polite.']},
  knight:{wave:['I would wave both arms, but one is busy being noble.','This gauntlet weighs a lot. Please wave back quickly.'],
    hi:['Hail! I have rehearsed that in the armour all morning.','Greetings. Stand behind me. No, further behind.'],
    joke:['Why do knights never win at cards? The king is always in check.','I polish my armour so the monsters can see themselves lose.','My shield and I are very close. It has my front.'],
    fight:['For honour! And a modest share of the loot.','Come on then. I skipped leg day, not sword day.']},
  ranger:{wave:['I saw you from three hills away. Nice hat.','Waving. Do not get used to it, it scares the deer.'],
    hi:['Hello. I was here the whole time. In the bush.','Hi. I have already counted your footsteps.'],
    joke:['I would tell an arrow joke, but it has no point yet.','Trees are great listeners. Terrible at dodging.','I never miss. I just hit things I was not aiming for.'],
    fight:['One arrow each. Two if you are being difficult.','Run. It makes it more interesting for me.']},
  mage:{wave:['I am waving. Nothing is meant to catch fire this time.','A wave! Much safer than my last spell.'],
    hi:['Hello! Do you also smell burning, or is that me?','Greetings. I read about friends once.'],
    joke:['I tried a spell for patience. It is taking ages.','My meteor has one rule: do not stand there.','I know a great frost joke, but it leaves people cold.'],
    fight:['Stand back. Further. Further than your feelings.','Time to solve this with far too much fire.']},
  rogue:{wave:['Wave with one hand. Check your pockets with the other.','That was not a wave. It was a distraction.'],
    hi:['Hi. Is that your coin purse? Was that your coin purse?','Hello. You never saw me say this.'],
    joke:['I stole the punchline. You may have it back for gold.','Honesty is the best policy. I have never read it.','I am very trustworthy. Ask my other name.'],
    fight:['Blink and you will miss it. Please blink.','I fight fair. Fair warning: I do not.']}};
// Moves the whole hero; models add arm and clip animation of their own
export function pose(m,e,t){
  if(e=='hi')m.position.y=Math.abs(Math.sin(Math.min(t,1.2)*5.2))*.35;
  if(e=='joke'){m.position.y=Math.abs(Math.sin(t*14))*.1;m.rotation.z=Math.sin(t*9)*.09}
  if(e=='fight'){m.rotation.y+=Math.min(1,Math.max(0,(t-.5)/.6))*Math.PI*2;m.position.y=t>.5&&t<1.1?Math.sin((t-.5)/.6*Math.PI)*.6:0}
}
