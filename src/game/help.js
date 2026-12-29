import {CL} from './data.js';
const LEGEND=['Your level, Power, gold, health and XP, with teammates below','Wave number, countdown and foes left (survival)','Drag here to move','Attack (hold)','Abilities and potion, in an arc around Attack','Settings, character screen and leave','Quest log (story)'];
const KEYS=[['Move','WASD or arrows'],['Attack (hold)','J or Space'],['Abilities','1, 2, 3'],['Fourth ability (story)','4'],['Potion','Q']];
const FOURTH=[['Knight','Judgement','Meteor strike that leaves burning ground'],['Ranger','Frost trap','Damages and slows nearby foes'],['Mage','Arcane burst','Hits everything around you'],['Rogue','Knife fan','Fires a spread of knives']];
const TOPICS={
'Main menu':['Story, Survival solo, Survival with friends and How to play are the menu items.','The cog in the top corner opens Settings. In game, the cog also leads to this help.','A download icon appears beside the cog when the game can be installed.'],
'Tutorial':['Starting a new story offers a 12-step practice road. Skip it at any time.'],
'Story':['Five stages. Walk the winding road, finish a chain of three quests, beat the boss, then talk to your guide.','A yellow ! means a quest is waiting, a silver ? means it is in progress (talk for a hint) and a green tick means it is done.','Finish the story to open Heroic mode.','Stars: one for clearing a stage, one for both the chest and lost page, one for never falling.'],
'Things you will find':['Campfire: heals you, saves, and is where you restart.','Brazier: stand beside it until it catches.','Gate: opens when you finish the current objective.','Chest: attack it three times to break it open for gold and gear.','Lost page: walk up to read it.','Stalls: walk up and tap Shop.','Red circle: move out before it fills.'],
'Unlocks in solo story':['You start with only the basic attack and a potion.','Quests and bosses unlock your three abilities, Life Leech, a fourth ability, Swiftness, a stronger first ability, Second Wind and Mastery.','The fourth ability arrives after the first objective of stage 3.'],
'Survival':['A new wave every 60 seconds, even if foes remain. Solo or up to four players.','A random boss every 10 waves.','Clear every 20th wave for a 45 second vendor round.','Heroes keep their three class abilities here.'],
'Levels and scoring':['Every foe gives XP to the whole team: 10 to 25, or 150 for a boss.','The next level needs your level × 60 XP. Each level adds 12% of base damage and health.','Power sums up your strength: average damage per second (with crits) plus a fifth of your health.','Your survival score is the best wave you reach.'],
'Loot and shops':['Loot is Common, Rare, Epic or Legendary. Bosses drop Epic or Legendary.','Better gear equips itself. Weaker gear is sold for gold.','Vendors sell potions, healing and upgrades. Each gear upgrade costs more than the last.'],
'Saving and offline':['Story auto-saves after each objective, campfire and boss.','Open the game once online and wait for Ready to play offline. Story and solo survival then work without a connection.']};
const WHAT={nova:'Hits everything around you',shield:'Cuts incoming damage for a while',heal:'Heals you and nearby allies',fan:'Fires a spread of arrows',dash:'Leaps forward and strikes',fury:'Attacks twice as fast',bomb:'Meteor that leaves burning ground',frost:'Damages and slows nearby foes'};
const list=a=>'<ul>'+a.map(t=>'<li>'+t+'</li>').join('')+'</ul>';
export function helpHtml(){return `<img src="./help/controls.jpg" alt="Diagram of the screen with numbered controls" onerror="this.remove()"><ol>${LEGEND.map(t=>'<li>'+t+'</li>').join('')}</ol>
<h2>Keyboard</h2>${list(KEYS.map(([a,k])=>`${a}: <b>${k}</b>`))}
<h2>Heroes and abilities</h2>${Object.values(CL).map(c=>`<h3>${c.n}: ${c.d}</h3>`+list(c.sk.map(([n,t,cd])=>`<b>${n}</b> (${cd}s): ${WHAT[t]}`))).join('')}
<h3>Fourth ability (solo story)</h3>${list(FOURTH.map(([h,n,d])=>`${h}, <b>${n}</b>: ${d}`))}
${Object.entries(TOPICS).map(([h,a])=>`<h2>${h}</h2>`+list(a)).join('')}`}
