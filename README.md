<p align="center"><img src="public/logo.svg" alt="The Fifth Shard" width="520" style="background:#120d24"></p>

# The Fifth Shard

A 3D action RPG you play in your phone or desktop browser. Recover the shards in story mode, or see how many waves you can survive with up to three friends. **Version 4.8.0**

## Start playing

1. Open the game link and turn your phone sideways.
2. Pick **Story**, **Survival** or **Co-op**. To join a friend, scan their lobby QR code. Tap **Ready up** when you're set, or **Emote** to wave, joke or fight while you wait. The host can start at any time.
3. New to it? Choose **Play tutorial**, or tap the **?** on the menu.

## Install the app

- **Android and desktop Chrome or Edge:** tap the download icon in the top corner of the menu.
- **iPhone and iPad:** in Safari, tap Share, then **Add to Home Screen**.

## Leaving the game

The Back button closes the open panel, or asks before you leave a run, a lobby or the game.

## The screen

![Diagram of the screen with numbered controls](public/help/controls.jpg)

1. Your level, Power, gold, health and XP, with teammates below
2. Wave number, countdown and foes left (survival)
3. Drag here to move
4. Attack (hold)
5. Abilities and potion, in an arc around Attack
6. Settings, character screen and leave
7. Quest log (story)

## Achievements, titles and stats

- **Achievements** and **Stats** sit under your name on the main menu.
- Growing goals have no end: for example **Tide Turner** gains a level every 25 waves.
- Each level earns ★ (10 Bronze, 20 Silver, 40 Gold, 60 Ember). ★ unlocks cape colours.
- The hardest goals unlock **titles** worn before your name, such as *Slayer*.
- **Share** makes a picture card with a code. **Scan a player** reads another card and compares. Where a browser cannot scan in the game (such as iPhone Safari), use the Camera app.
- Progress is kept on each device. Stats in a shared code come from the sender's phone, so they are for fun rather than proof.

## Keyboard

| Action | Key |
|---|---|
| Move | WASD or arrows |
| Attack (hold) | J or Space |
| Abilities | 1, 2, 3 |
| Fourth ability (story) | 4 |
| Potion | Q |
| Inventory | I |
| Close inventory or character screen | Escape |

## Heroes

| Hero | Style | Abilities | Fourth ability (solo story, survival wave 15) |
|---|---|---|---|
| Knight | Tough melee defender | Cleave, Bulwark (shield), Rally (team heal) | Judgement |
| Ranger | Fast long-range archer | Volley, Roll, Frenzy | Frost trap |
| Mage | Area spells and frost | Meteor, Frost ring, Mend (team heal) | Arcane burst |
| Rogue | Quick strikes, big crits | Shadow step, Blade storm, Frenzy | Knife fan |

## Main menu

- Story, Survival and Co-op are the three tiles. How to play, download and settings are the corner icons.
- The cog in the top corner opens Settings. In game, the cog also leads to this help.
- A download icon appears beside the cog when the game can be installed.

## Story bosses

- Each of the five chapters ends with a boss who has words with your guide before you can fight (tap to continue, or **Skip**).
- Bosses grow tougher through the story, learn extra moves and call for help at half health.
- At the Gate of Embers you face three earlier bosses one after another.
- The Ashen King starts with one shard's powers and wakes another at 75%, 50% and 25% health.

## Tutorial

- Starting a new story offers a 12-step practice road. Skip it at any time.

## Story

- Twenty stages in five chapters. Walk the winding road, finish a chain of three quests, beat what waits at the end, then talk to your guide.
- The **story map** shows every chapter and your stars. Replay any stage you have reached.
- Quests include breaking graves, cages and banners, outrunning fire and snow, lighting braziers in order and surviving the bell tower.
- Progress from version 3 is kept: you carry on at the start of the matching chapter.
- Level designers: the stages are data in `src/story/`. See the README there to add more.
- A yellow ! means a quest is waiting, a silver ? means it is in progress (talk for a hint) and a green tick means it is done.
- Finish the story to open Heroic mode. A new story then asks **Normal or Heroic**. Heroic mobs are tougher and hit harder, and bosses cast faster and drain your life.
- Beating a boss plays **Stage Clear** with your stars.
- Bosses get new moves in story mode, and grow enraged below 40% health.
- People you escort or spare thank you. Townsfolk speak in bubbles, and get cheekier if you keep visiting.
- Stars: one for clearing a stage, one for both the chest and lost page, one for never falling.

## Things you will find

- Campfire: heals you, saves, and is where you restart.
- Brazier: stand beside it until it catches.
- Gate: opens when you finish the current objective.
- Chest: attack it three times to break it open for gold and gear.
- Lost page: walk up to read it.
- Stalls: walk up and tap Shop.
- Red circle: move out before it fills.

## Unlocks in solo story

- You start with only the basic attack and a potion.
- Quests and bosses unlock your three abilities, Life Leech, a fourth ability, Swiftness, a stronger first ability, Second Wind and Mastery.
- Abilities arrive after stages 1, 3 and 6, the fourth after stage 12, and upgrades after stages 8, 14, 16, 18 and 19.

## Survival

- A new wave every 60 seconds, even if foes remain. Solo or up to four players.
- Every 10 waves is a stage, ending with a random boss. Clear it for **Stage Clear**, a reward (an item, an extra perk or potions) and a 45 second vendor round.
- **Normal, Heroic or Nightmare:** pick one, two or three skulls on the **Usual play** tab (the host picks under **Change map and difficulty** in the lobby). Each has its own records.
- **Elite traits** from wave 12, shown by a ring: blue is shielded, yellow swift, orange explodes on death, purple drains health.
- **Map twists** every five waves from wave 9: break the open graves in the Crypt, dodge vines and fog in Whisperwood, keep off spreading lava in Ember Wastes.
- The countdown turns red in the last 10 seconds if foes remain.
- Every 5 waves, pick one of three perks. Solo waits for you; with friends it picks itself after 10 seconds.
- Your fourth ability unlocks at wave 15, and foes get tougher from there.
- Chests appear every third wave, usually guarded. Attack one to share gold with the team and win gear.
- Each map has its own foe: bone archers in the Crypt, thorn creatures in Whisperwood, burning imps in Ember Wastes.
- Special waves from wave 6: an elite pack (waves ending 3), hold the shrine (ending 6) and a treasure rush (ending 8).
- With friends, stand beside a downed player for 3 seconds to revive them.
- Daily challenge (solo, its own tab beside Usual play): the same map, twist, waves, bosses and perk choices for everyone that day. The day changes at midnight UTC.
- When you fall, a summary shows damage, kills and revives.

## Levels and scoring

- Every foe gives XP to the whole team: 10 to 25, or 150 for a boss.
- The next level needs your level × 60 XP. Each level adds 12% of base damage and health.
- Power sums up your strength: average damage per second (with crits) plus a fifth of your health.
- Your survival score is the best wave you reach.

## Loot and shops

- Loot is Common, Rare, Epic or Legendary. Bosses drop Epic or Legendary.
- Open your **inventory** with the bag button (or **I**). Tabs hold weapons, armour, charms and misc items, with 40 slots per gear tab and alike items stacked.
- Tap an item to **equip** or **destroy** it. Destroying gives enchanting dust, kept for a future version.
- **Auto-equip best** is on to start with. Turn it off in the inventory or on the character screen to choose for yourself.
- **Auto-sell** sells the rarities you pick when you speak to a vendor (Common to start with). Gear stronger than what you wear is never sold.
- If a tab is full, the weakest item is sold to make room.
- Upgrades show on your hero: armour recolours your cape and helmet or hat (Ranger and Rogue gain a cap), weapons take the same colour, and a charm orbits you. Teal is common, blue rare, purple epic, orange legendary.
- Vendors sell potions, healing and upgrades. Each gear upgrade costs more than the last.

## Saving and offline

- Each time the game opens with a connection, it checks for a new version and installs it on the loading screen.
- Story auto-saves after each objective, campfire and boss.
- Open the game once online and wait for Ready to play offline. Story and solo survival then work without a connection.

## Settings and sound

Change graphics quality, damage numbers, music and effects volume, and full screen. If the game stutters, choose Low. To use your own audio, see `public/audio/README.txt`.

## For developers

`npm install`, then `npm run dev`. To publish, set **Settings → Pages → Source** to **GitHub Actions** and push to `main`.

## Credits

Characters, weapons, animations and scenery: [KayKit](https://www.kaylousberg.com) Adventurers, Skeletons, Forest Nature, Dungeon and Medieval Hexagon packs by Kay Lousberg, CC0.

## Licence

[MIT](LICENSE)

## Co-op connection

Phones first try to connect directly. Some Wi-Fi and most mobile networks block this, so they need a relay (TURN) server.

1. Make a free account at [Metered Open Relay](https://www.metered.ca/tools/openrelay/) (20 GB of relay traffic a month).
2. In the dashboard, create a TURN credential, show its **API key** and note your domain (`yourname.metered.live`).
3. Open `seal.html` on your live site (`https://<you>.github.io/<repo>/seal.html`), enter both and copy the result.
4. Paste it over the contents of `public/relay.json`, then commit.

The key is scrambled so it can't be read by glancing at the code, but a determined person can still recover it. Use a credential made only for this game, and never the account's **Secret key**. Without it, the lobby shows **Direct only**.
