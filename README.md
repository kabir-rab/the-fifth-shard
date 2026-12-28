# The Fifth Shard

A 3D action RPG you play in your phone or desktop browser. Recover the shards in story mode, or see how many waves you can survive with up to three friends. **Version 2.2.0**

## Start playing

1. Open the game link in your browser and turn your phone sideways.
2. To install it, choose **Add to Home screen** or **Install app** in your browser menu.
3. Pick **Story**, **Survival, solo** or **Survival with friends**. To join a friend, scan their lobby QR code.

## The screen

![Game screen with numbered controls](public/help/controls.jpg)

1. Your level, Power, gold, health and XP, with teammates below
2. Wave number, countdown and foes left
3. Drag here to move
4. Attack (hold)
5. Three abilities and your potion
6. Character screen and leave (settings now sits beside them)
7. Loot on the ground: walk over it

Keyboard: WASD to move, J or Space to attack, 1 to 3 for abilities, Q for a potion.

## Heroes

| Hero | Style | Abilities |
|---|---|---|
| Knight | Tough melee defender | Cleave, Bulwark (shield), Rally (team heal) |
| Ranger | Fast long-range archer | Volley, Roll, Frenzy |
| Mage | Area spells and frost | Meteor, Frost ring, Mend (team heal) |
| Rogue | Quick strikes, big crits | Shadow step, Blade storm, Frenzy |

## Levels and scoring

- Every foe gives XP to the whole team: 10 to 25, or 150 for a boss.
- The next level needs your level × 60 XP. Each level adds 12% of base damage and health.
- Power sums up your strength: average damage per second (with crits) plus a fifth of your health.
- Your survival score is the best wave you reach.

## Loot and shops

- Loot is Common, Rare, Epic or Legendary. Bosses drop Epic or Legendary.
- Better gear equips itself. Weaker gear is sold for gold.
- Vendors sell potions, healing and upgrades. Each gear upgrade costs more than the last.

## Modes and bosses

- Story heroes start with only the basic attack. Each quest and boss unlocks something: your three abilities, Life Leech, a fourth ability, Swiftness, a stronger first ability, Second Wind and Mastery.
- Story: five stages. Talk to the guide, finish the quest, beat the boss, then return.
- Survival: a new wave every 60 seconds, even if foes remain. Solo or up to four players.
- A random boss every 10 waves. Clear every 20th wave for a 45 second vendor round.
- Move out of red circles before they fill.

## Settings and help

Tap the gear in game, or **Settings and help** on the menu, to change graphics quality, damage numbers and full screen. If the game stutters, choose Low.

## For developers

`npm install`, then `npm run dev`. To publish, set **Settings → Pages → Source** to **GitHub Actions** and push to `main`.

## Licence

[MIT](LICENSE)
