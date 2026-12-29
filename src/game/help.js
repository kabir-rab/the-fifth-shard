// How to play, one short page at a time
import {CL,EXTRA} from './data.js';
import {heroOpen} from './progress.js';
import {icon} from './icons.js';
import {morph} from '../ui/morph.js';
const WHAT={nova:'Hits everything around you',shield:'Cuts incoming damage for a while',heal:'Heals you and nearby allies',fan:'Fires a spread of shots',dash:'Leaps forward and strikes',fury:'Attacks twice as fast',bomb:'Blast that leaves burning ground',frost:'Damages and slows nearby foes'};
const rows=list=>'<ul class="tips">'+list.map(([ic,head,text])=>`<li>${icon(ic)}<div><b>${head}</b> ${text}</div></li>`).join('')+'</ul>';
const legend=['Your level, Power, gold, health and XP','Wave and countdown (survival)','Drag here to move','Attack (hold)','Abilities and potion','Settings, character, bag, leave','Quest log (story)'];
const PAGES=[
 {t:'The screen',ic:'image',html:()=>`<div class="map"><img src="./help/controls.jpg" alt="Diagram of the screen with numbered controls" onerror="this.remove()"><ol>${legend.map(x=>'<li>'+x+'</li>').join('')}</ol></div>`},
 {t:'Keyboard and back',ic:'hash',html:()=>rows([['dash','Move:','WASD or arrow keys'],['atk','Attack:','hold J or Space'],['nova','Abilities:','1, 2, 3, and 4 for the fourth'],['potion','Potion:','Q'],['bag','Inventory:','I, and Escape closes it'],['back','Back button:','closes the open panel, or asks before you leave']])},
 {t:'Heroes',ic:'hero',hero:true},
 {t:'Story',ic:'quest',html:()=>rows([['quest','Twenty stages in five chapters.','Walk the road, finish three quests, beat what waits at the end, then talk to your guide.'],['help','Markers:','yellow ! quest waiting, silver ? in progress (talk for a hint), green tick done.'],['nova','Unlocks:','you start with one attack and earn abilities and upgrades as you go.'],['charm','Story map and stars:','replay any stage you have reached. Stars for clearing it, finding both side rewards and never falling. Finishing opens Heroic.']])},
 {t:'Story quests',ic:'fury',html:()=>rows([['bag','Break:','attack graves, cages, nests and banners until they fall. Banners heal nearby enemies.'],['dash','Outrun:','when fire or snow starts, run for the green light.'],['bomb','Ordered braziers:','watch the blue flashes, then light them in the same order.'],['shield','Bell and guardians:','survive each toll; later you face bosses one after another.']])},
 {t:'Things you will find',ic:'bag',html:()=>rows([['fury','Campfire','heals, saves and is where you restart.'],['bomb','Brazier:','stand beside it to light it. Gates open when an objective is done.'],['bag','Chest:','attack it three times. Lost pages: walk up to read.'],['coin','Stalls:','walk up and tap Shop. People you help will thank you.'],['frost','Red circle:','move out before it fills.']])},
 {t:'Survival',ic:'friends',html:()=>rows([['dash','Waves','arrive every 60 seconds, even if foes remain. Solo or up to four players. In the lobby, tap Ready up, or Emote to wave, joke or fight.'],['atk','10 waves make a stage.','Beat its boss for Stage Clear, a reward and the vendors.'],['nova','Perks:','pick one of three every 5 waves. With friends it picks itself after 10 seconds.'],['bomb','Wave 15','unlocks your fourth ability, and foes get tougher.']])},
 {t:'Difficulty and dangers',ic:'shield',html:()=>rows([['shield','Normal, Heroic, Nightmare:','pick one under Usual play. Each keeps its own records.'],['charm','Ringed elites','from wave 12: blue shielded, yellow swift, orange explodes, purple heals.'],['frost','Map twists','from wave 9: open graves, vines and fog, or spreading lava.'],['fury','Red countdown:','the next wave will pile on top of this one.']])},
 {t:'Survival extras',ic:'fury',html:()=>rows([['bag','Chests','every third wave: gold for the team, gear for whoever breaks it.'],['shield','From wave 6:','elite packs, hold the shrine and treasure rushes.'],['heal','Revive:','stand beside a downed friend for 3 seconds.'],['quest','Daily challenge','(solo): its own tab on the run screen. Same map, twist and waves for everyone; changes at midnight UTC.']])},
 {t:'Levels and loot',ic:'charm',html:()=>rows([['nova','XP','goes to the whole team. Each level adds 12% of base damage and health.'],['atk','Power','sums up your damage and health.'],['bag','Loot','is Common, Rare, Epic or Legendary. Better gear equips itself while auto-equip is on; the rest goes in your bag.'],['shield','Gear shows:','armour and weapons turn teal, blue, purple then orange. A charm orbits you.']])},
 {t:'Inventory',ic:'bag',html:()=>rows([['bag','Open it','with the bag button. Tap an item to equip or destroy it. Alike items stack, 40 slots per tab.'],['hero','Auto-equip best','is in the bag and on your character screen. Turn it off to choose for yourself.'],['coin','Auto-sell:','pick rarities; they sell when you speak to a vendor. Gear stronger than yours is kept.'],['nova','Destroy','gives dust for enchanting in a future version. Misc holds potions, dust and lost pages.']])},
 {t:'Achievements and stats',ic:'charm',html:()=>rows([['nova','Achievements','are on the main menu. Many keep growing: each level is worth ★.'],['hero','Your profile:','tap your hero on the main menu to choose a hero, cape, title, pose and backdrop. It wears your story gear.'],['hash','Stats','shows your totals. Share makes a picture card for other apps.'],['friends','Scan a player','to compare. If your browser cannot scan, use the Camera app.']])},
 {t:'Saving and updates',ic:'download',html:()=>rows([['quest','Story auto-saves','after each objective, campfire and boss.'],['download','Offline:','after Ready to play offline, story and solo survival need no connection.'],['nova','Updates','are checked on the loading screen whenever you are online.'],['gear','Settings:','the cog. Choose Low graphics if the game stutters.']])}];
const heroCard=k=>{const c=CL[k];return rows([...c.sk,EXTRA[k]].map(([n,type,cd],i)=>[type,n,`(${cd}s${i==3?', fourth':''}): ${WHAT[type]}`]))};
export function mountHelp(el){
  let page=0,hero='knight';
  function draw(){
    const p=PAGES[page];
    morph(el,`<div class="dots">${PAGES.map((q,i)=>`<button data-p="${i}" class="${i==page?'on':i<page?'seen':''}" aria-label="${q.t}"></button>`).join('')}</div>
     <h3>${icon(p.ic)}<span>${p.t}</span><small>${page+1} of ${PAGES.length}</small></h3>
     <div class="page" data-anim="${page}${p.hero?hero:''}">${p.hero?`<div class="seg">${Object.entries(CL).filter(([k])=>heroOpen(k)).map(([k,c])=>`<button data-h="${k}" class="${k==hero?'on':''}">${c.n}</button>`).join('')}</div>${heroCard(hero)}`:p.html()}</div>
     <footer><button data-go="-1" ${page?'':'disabled'}>Previous</button><button data-go="1" class="primary">${page==PAGES.length-1?'Done':'Next'}</button></footer>`);
    el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{page=+b.dataset.p;draw()});
    el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{hero=b.dataset.h;draw()});
    el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const n=page+ +b.dataset.go;if(n>=PAGES.length)return document.querySelector('#sb').click();page=n;draw();el.parentNode.scrollTop=0});
  }
  draw();
}
