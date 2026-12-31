# The Fifth Shard: ideas and plan

Nothing here is built or promised yet. It records ideas discussed, so they are not lost.
What the game does today is in [SPEC.md](SPEC.md).

## Hero slots for story mode (agreed, not built; suggested as v4.40.0)
**Heroes and saves**
- Up to 4 hero slots. A hero can be deleted and a new one made in its place.
- Each hero has its own level, XP, gear, bag, gold, dust, story progress, checkpoint and Endless World run.
- Shared by all: achievements, titles and capes unlocked, pets unlocked, unlocked heroes and Heroic mode, best stars and daily tasks.
- No shared stash between heroes, at least at first.
- The current story save becomes the first hero, so nothing is lost.

**Heroes screen** (one screen, opened from both Story and the main menu)
- Each slot shows the hero in 3D with name, class, level and stage. An empty slot creates a new hero.
- Actions are icons: play, edit look (pencil), set as default (star) and delete (bin).
- The default hero is the one shown on the main menu.
- Deleting asks for confirmation, for example by typing the hero's name.

**Looks**
- Each hero has its own look and feel, in place of the single one made at first start-up.
- Some heroes, such as the boss playable ones, have a fixed look: face and colours cannot be changed. Their cape, title and pose can. They have their own gear and pet.
- Paragon stays as it is for now.

**Classes:** two slots can hold the same class.

**Survival and co-op** are unchanged: everyone starts fresh.

**Still to decide**
- Which look a player shows in survival and co-op (suggested: their hero of that class, otherwise the default hero's).
- Whether fixed-look heroes can change the backdrop.

### Plan for hero slots
| Block | What it does | Files | Needs |
|---|---|---|---|
| 0. Groundwork | Up to 4 hero records, a story save and Endless run for each, the current save moved into the first | new `src/game/roster.js` and its check script, `package.json` | nothing |
| A. Saves in play | The game reads and writes the active hero's save | `src/game/game.js` | 0 |
| B. Heroes screen | Four slots, icon actions, delete confirm | new `src/ui/heroes.js`, `src/ui/heroes.css` | 0 |
| C. Looks per hero | Face, cape, title, pose and pet per hero, fixed looks; lost pages counted across heroes | `src/game/avatar.js`, `src/game/progress.js`, `src/ui/creator.js`, `src/ui/profile.js` | 0 |
| D. Joining up | Story and the main menu pencil open the Heroes screen, default hero on the menu, survival and co-op look | `src/game/game.js`, `src/ui/menu.js` | A, B, C |
| E. Finishing | Tests, help, docs, one version bump | `tests/`, `src/game/help.js`, docs | D |

A, B and C can run in parallel after 0, as they share no files. D and E follow in order.

## Ideas, in suggested order
1. **Dodge for melee heroes** (Knight, Rogue, Reaver): a chance to avoid a hit completely.
   - A new stat, shown with the others on the character screen.
   - Grows with Damage (the game's attack power). Proposed: 5% + 20% x Damage / (Damage + 100), so it rises more slowly as Damage gets high and stays under 25%.
2. **Dodge skill** (melee): adds 90 points of dodge for a short time, up to a limit of 95%. Proposed: lasts 4 seconds, ready again after 15.
   - To decide: whether it replaces a skill or gets its own button, and whether Paragon gets it in melee forms.
3. **Gear with special effects:** more reason to choose between items than the higher number. Class sets are covered by the endgame below.
4. **Build choices in story mode:** let players shape their hero there too.
5. **Endgame: a never-ending world** (built solo in v4.28.0, rebuilt as road maps with class sets in v4.30.0; opens after the story; same hero, level, gear and bag).
   - The map keeps generating as you move, and the land changes on the way, for example forest into lava.
   - Foes keep levelling up the longer and further you go. No level limit.
   - A boss appears every 3 minutes or after a set number of kills, whichever comes first (proposed: 150 kills).
   - Shops appear at random.
   - This is where class sets are farmed. Set pieces glow and drop rarely. Players only get drops for their own class.
6. **Boss rush:** the story bosses one after another, with a short breather between, and a guaranteed Legendary at the end.

### Class sets (built in v4.30.0)
Four pieces each, one per gear slot: weapon, armour, charm and the new helmet.

| Class | Set | 2 pieces | Full set (4) |
|---|---|---|---|
| Knight | Dawnwarden | Bulwark lasts 50% longer | While shielded, hits are thrown back at attackers |
| Ranger | Thornstalker | Volley fires 3 more arrows | Roll leaves a frost trap behind |
| Mage | Starcaller | Meteor covers 30% more ground | Every third Meteor falls three times |
| Rogue | Nightbloom | +15% crit chance | Critical kills reset Shadow step |
| Reaver | Ashbringer | Whirlwind heals for each foe hit | Blood rage lasts while you keep killing |
| Paragon | Fifth Light | +10% damage in every form | Changing form sets off a burst |

Drop chances: 2.5% from a boss and 1 in 1,000 (0.1%) from any other foe. The piece is random, so duplicates are possible. The world is solo for now; co-op is to be decided.

### Fourth gear slot: helmet or cap (built in v4.27.0)
- Each class has its own look. It drops, sells, dusts and enchants like other gear.
- Adds health and a little crit. Dodge for melee heroes is to be added with the dodge stat.
