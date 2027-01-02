# The Fifth Shard: specification

**Describes version 4.49.3.** This is the brief for building the game again from an empty folder. Sections 1 to 14 give the requirements. Appendix A holds the exact data, copied from the code. Where a number is in both, Appendix A wins.

## 1. Product

A 3D action RPG in the browser, played in landscape on phones and computers.

- **Story:** solo, 20 stages in 5 chapters, quests, townsfolk, bosses and film scenes, Normal and Heroic, plus a tutorial.
- **Survival:** endless waves, solo or 2 to 4 players in co-op, plus a daily challenge.
- **Meta:** loot, a bag, shops, achievements, titles, capes, records and shareable stats.

**Goals:** simple to pick up; a modern dark look; smooth on low-end phones; works offline once loaded; free to host.

**Constraints:** static hosting (GitHub Pages), no backend, no accounts, no tracking, all progress on the device. Relative paths only, so it works from any sub-folder.

## 2. Technology

- Vite 5 with `@vitejs/plugin-react` and `vite-plugin-pwa`; `base: './'`; ES modules.
- React 18 renders the loading screen and fixed markup once. Game code is plain JavaScript that updates the DOM.
- three.js 0.128.0, PeerJS 1.5.4, qrcode 1.5.4, jsqr 1.4.0 (loaded only when a scan needs it), `@fontsource/sora` (400, 700) and `@fontsource/unbounded` (800).
- `localStorage` for saves, Web Audio for sound, Wake Lock, Fullscreen, Vibration, Web Share and BarcodeDetector where available. Each must fail quietly.
- GitHub Actions: Node 22, `npm install`, `npm run build`, publish `dist/`; also runnable by hand.
- Build checks before Vite: the scripts in `scripts/` (see tests/README.md).

### Assets

KayKit packs by Kay Lousberg (CC0): Adventurers 2.0 (Knight, Ranger, Mage, Rogue, Rogue Hooded, Barbarian and their weapons), Skeletons 1.1 (Minion, Warrior, Rogue, Mage and weapons), Medium rig animations (General, Movement Basic), and scenery from the Forest Nature, Dungeon and Medieval Hexagon packs (list in A.8).

Also: logo (SVG), app icons 192 and 512, a maskable 512, Apple touch icon, favicons, and a numbered picture of the controls for the help pages.

## 3. Architecture

- One authoritative state, advanced by `update(dt)` with `dt` capped at 0.05 s. A `snapshot()` of it drives drawing and HUD.
- Solo and host simulate. Clients send input and draw snapshots.
- Effects are events in the snapshot (sound, floating numbers, messages, rings, unlocks).
- Keep rules that need no drawing (bag, achievements, card encoding, story data) in pure modules that scripts can test.
- Story content is data. Adding a stage or chapter must need no game code unless it introduces a new objective or boss move.

## 4. Screens

| Screen | Contents |
|---|---|
| Loading | Logo, progress bar. Checks for a new version when online; downloads it and reloads. Offers retry if start-up fails |
| Main menu | Logo, the player's own hero in 3D on a glowing platform (drag to turn, tap to move, a people icon labelled Your characters opens Heroes; the Story card shows the default hero's stage, with their name when it differs from the player's), three picture cards (Story, Survival, Co-op; `public/cards/*.jpg`, rendered from the game's models, cropped from the bottom, at most 350 px high), name plate with title and a pencil (opens Player), as wide as the buttons under it: Achievements (with new-count badge) and Stats under it; top right, a gold Daily button (shard and word) with a bubble counting the tasks left today (bubble and glow gone when all are done), then icons for help, install and settings, offline status, version |
| Welcome | Shown once, on the first visit, before anything else: name, up to 12 characters, required, then Create your hero. A lobby link is followed afterwards. No other mode asks for a name. Survival, Co-op and the daily challenge need a hero, including joins by code, QR or link: a player with none creates one and carries on |
| Create your hero | Shown after the name on the first visit (no way past), and from **Edit look** on the Character screen. Tabs on the left: Hair (5), Hair colour (8), Skin (6), Face (none, goatee, full beard), Eyes (4), Earring. Live 3D person with no hat, cape or weapon in the middle; choices on the right; Surprise me; Save hero. Back discards |
| Class | Stats bars on the left, abilities on the right (fourth marked unlocked later), a card per class below showing the face in that outfit with its symbol and colour (the secret one as ??? until earned), 3D preview on a ring in the class colour. In Survival and co-op the same screen also picks the hero (look, cape, pet), then any unlocked class, whatever their story class; a boss hero keeps its own class, and a boss class gives the boss's look. No Edit look here. In co-op, taken classes are disabled |
| Heroes | Opened by Story and by Your characters on the menu (`ui/heroes.js`). From Story it is headed Pick your hero (Create your hero with none) and says to tap one or create a new one. Four slots: a picture of the hero in their gear, name, class, level and stage, a Default tag, and icons edit (opens that hero's Character screen), star (default) and bin (type the name to confirm). Tapping a card plays it when opened from Story (no Play button), and opens the Character screen when opened from Your characters. Empty slots create a hero: class screen with a name field, then Create your hero (skipped for boss heroes, whose look is fixed) |
| Story choice | Normal or Heroic for a new or restarted hero, once any hero has finished the story |
| Story map | Five chapter columns with a node per stage and its stars; chapter 1 starts at the left edge; continue, replay, start this hero again (level, gear and Endless run are lost) |
| Run choice | Tabs for Usual play (three map cards with pictures and best wave, difficulty as 1 to 3 skulls) and Daily challenge. The arena turns behind it |
| Lobby | Four places across the middle with heroes visible, join code (opens large) with copy link, emote fan, Ready up, and for the host a map and difficulty sheet and Start. Hero and class cannot be changed here: leave and join again |
| Player | Opened by the name plate (`ui/player.js`). Player name and which hero stands for you on the left, that hero in 3D, titles on the right |
| Character | Opened from Your characters (`ui/profile.js`). Name, class and Edit look on the left, the hero in 3D, tabs Cape, Pose, Backdrop, Pet, Stats, Gear on the right. Changes save at once; locked choices say how to earn them |
| HUD | See **HUD** under this table |
| Character (in game) | Turning 3D hero with gear slots around it, stats, and survival records |
| Bag | Tabs Weapons, Helmets, Armour, Charms, Misc; grid and detail panel; auto options. No dust total in the header: dust amounts are on the Misc tab |
| Shop | One shared panel for all three stalls: header with icon, name, one-line purpose, gold and close. Apothecary has two tiles, Smithy a list, Rune Forge tabs. Each has one accent colour. The tutorial card hides while a shop is open |
| Tutorial page | Four short cards (fighting, loot and dust, the three stalls, puzzles), Start tutorial, and Skip to stage 1 for a new story |
| Quest log, perk and reward cards, dialog, stage clear, results | Overlays |
| Settings | Graphics Auto, Low, Med, High; damage numbers; music and effects switches with volume; vibration; full screen; Export and Import of the save file (menu only, not in game); version. In game it links to help |
| Share the game | A button at the top of the main menu: QR code, link, the share sheet where there is one, and Copy link. The address is read from the page, so it follows a change of domain |
| Help | Seven topics down the side (Controls, Heroes, Story, Survival, Endless, Loot, Rewards), each walked through with screenshots and pictures of the game's models. More detail holds the fine print; Play tutorial is always under the topics |
| Achievements, Titles, Stats, Share, Scan, Player | See section 11 |

**HUD:** top left, portrait with level, name, health and XP bars, Power and gold, then teammates. Top centre, wave and countdown. Top right, settings, character, bag, leave. Left half, floating joystick. Bottom right, a large Attack button with abilities and potion on an arc from about 8 o'clock to 2 o'clock, each with an icon, a label and a cooldown sweep. The quest button on the right opens a panel that slides in and pauses solo play.

**Locked things:** secret class, capes, titles, backdrops, pet, unreached story stages, the fourth ability on the class screen and hidden achievements show a padlock (hidden achievements their lock medal). Hover, keyboard focus or tap opens a small pop-up with the name and how to unlock it, with current progress for ★ and Heroic stars; it stays on screen, closes on an outside tap, Escape, scroll or screen change (4 s after a tap), and a locked thing never acts. Hidden achievements reveal nothing.

**Rules for all screens:** landscape lock (a "turn your phone" cover in portrait); safe-area insets; text large enough to read on a small phone; smooth transitions; respect reduced motion; back arrows rather than "Back" buttons.

**Redrawing:** update only what changed. A tap or tab change must not flash the screen, replay its entrance or lose the scroll position. New screens and tabs ease in; do not draw the 3D world behind a screen that hides it.

**Back button:** closes the top panel, otherwise asks before leaving a run, lobby or the app. Warn before closing a tab with a run in progress.

**Back and Exit:** Back closes what is open, and on the menu asks before closing. A web page may not close itself, so Exit mutes the game, leaves full screen and shows how to finish (close the tab, press Back once more, or swipe the app away), with a button to return.

**Full screen:** request on the first touch in landscape, except in an installed app, which is already full screen.

**Controls:** drag on the left half to move; hold Attack; tap abilities. Keys: WASD or arrows, J or Space, 1 to 4, Q, I, Escape.

**Cape crests** (`crests.js`): each design is filled paths in a 100×100 square, drawn both as SVG on the Character screen and onto a canvas for the 3D cape. The cape mesh is given flat coordinates seen from behind (from its own bounding box), so it needs no authored UVs and still follows its bones. Cape as worn: class crest (Oath Shield, Greenwood Stag, Seer Star, Crossed Fangs, The Fifth Shard) in the class cloth colour, or the armour tier's colour. Earned colours: Dire Wolf, World Tree, Moon and Tide, Sun Crown, Phoenix. Only players get crests. The profile's Cape tab turns the hero to show the back.

**One face, many classes:** the player's face is worn by every class. The class head mesh is swapped for the chosen style's head (under the Knight helmet only the eyebrows are added), skin, hair, eyes and clothes are dyed on a copy of the colour sheet, and facial hair and the earring are added from other heads. Townsfolk, monsters and the secret class outfit keep their look; the secret class still shows the player's face. All share one body shape. Symbols and colours: Knight blue shield, Ranger green bow, Mage purple star, Rogue pink crossed blades, Reaver red axe. They appear on class cards, HUD portraits, lobby plates, name tags, the menu plate, stats and the share picture. The face travels to co-op peers and inside player cards; a missing or invalid one shows the default.

## 5. Combat and growth

- Damage = base × (1 + 0.12 × (level − 1)) × (1 + weapon%/100) × perk bonus.
- Max health = (base × the same level factor + armour + helmet) × perk bonus.
- Critical chance = 8% + charm/200 + helmet/2000 + perks. A critical deals double.
- Power = round(damage × (1 + crit) ÷ attack interval + health ÷ 5).
- Level up at level × 60 XP. XP goes to every player and a level restores full health.
- Attacks aim at the nearest target in range. Range above 5 fires arrows or bolts; otherwise it is a swing that hits everything in reach.
- Heroes start with 2 potions. A potion restores 50% (up to 90% with perks).
- Effects: shield takes 25% damage; fury halves the attack interval; frost slows foes to 40% speed; a slowed hero moves at 55%; burning takes 2.5% of max health per second.
- Ability kinds: `nova` (hit all around), `shield`, `heal` (allies within 10), `fan` (seven shots), `dash` (leap and hit), `fury`, `bomb` (falling strike that leaves fire), `frost` (hit and slow around).
- Any attack can break chests and breakable objects.

### Story unlocks

The player earns numbered rewards from the chapter data (`unlock`): 1 to 3 the class abilities, 4 heal 4% of damage dealt, 5 the fourth ability, 6 move 15% faster, 7 first ability 50% stronger and 25% quicker, 8 get up once per stage at 40% health, 9 all cooldowns 20% shorter.

## 6. Loot, bag and shops

**Foe drops:** 35% chance of 4 to 11 gold. Separately 20% chance of an item: 30% of those are potions, and gear rarity rolls 3% Legendary, 9% Epic, 26% Rare, 62% Common.

**Boss drops:** 3 + player count pieces of gear (65% Epic, 35% Legendary) and 5 piles of coins.

**Item value:** (rarity index + 1) × (20 for armour, otherwise 9) + random 0 to 8 + a bonus up to 40 from the wave or stage, rounded to 5. Weapons add that % damage, armour that much health, charms half that % crit; helmets that much health and a twentieth of it as % crit.

**Gear slots:** weapon, helmet, armour, charm. A helmet takes the shape of whoever wears it (`HEAD`: helm, hood, hat, cap, horns, crown). The Smithy sells no helmet upgrade. A save from before helmets gets a Common "Plain cap" (value 5); a new hero starts bare-headed.

**Other gear:** a story chest gives Epic (Legendary on Heroic); a survival chest gives Rare, Epic after wave 8, Legendary after wave 20; elite-pack foes in survival always drop gear.

Drops lie for 40 seconds, at most 30 at once, and are picked up on contact. A boss core is the exception: it does not expire, each player takes one, and it stays until every player in the run has theirs. Weapons come in three designs per class.

**Item models** (`src/game/items.js`): Misc pictures and ground drops use KayKit models in `public/models/items`, sharing the pack textures already shipped, some repainted by hue (potion and dusts from bottles and a pot, iron from stone blocks, bone from the skeleton's head, lost page from a spellbook). Soul gem and boss core are built in code. Primitive shapes and icons remain as the fallback if a file fails to load.

**Install reminder:** while installing is possible (Android install prompt offered, iOS or desktop Safari, not already running as the app), the main menu shows an arrow and card pointing to the download button until **Skip** is tapped (stored as `ew_getNo`). A browser tab in requested full screen does not count as installed.

**Bag:** 40 slots per gear kind, stacks of 99. Auto-equip (default on) wears anything with a higher value. Each rarity is set to Keep, Sell or Dust (default: sell Common, keep the rest), applied when the player speaks to a vendor; neither selling nor dusting touches an enchanted item or one stronger than what is worn. A Multi-select tick box lets several bag items be ticked and dusted at once (second tap confirms, with a warning for enchanted or stronger gear). Worn items are not in the bag and cannot be destroyed. A full tab sells its weakest unenchanted item first. Enchanted items show an "Enchanted +n" badge and glow; destroying one asks twice and refunds nothing. Each stall shows a short explanation on first visit (stored as `ew_stalls`), reopened by its ? button. Sale price 5 × (rarity index + 1). Destroying gives 3 dust for a weapon and 2 for armour or a charm, of that item's rarity (Pale, Azure, Violet, Ember). Dust from older saves becomes Pale. Destroying an Epic or Legendary item also asks twice. Misc holds potions, dust, materials and lost pages that can be reread.

**Worn gear shows** on the model: weapon glow and colour by rarity; cape tinted by armour tier (heroes without one show shoulder gems); helmet or hat tinted by helmet tier, with a hood (Ranger), cap (Rogue), horns (Reaver) or floating stone (Paragon) added (`headgear.js`); a charm effect.

**Shops:** Apothecary sells a potion (25) and full heal (20). Smithy sells weapon +10% (60), armour +30 (50) and crit +4% (70); each upgrade costs 40% of its base price more every time it is bought. Open in the story, and in survival during the vendor round. Each stall and its keeper look different in the world (striped awning and cauldron; furnace and anvil; stone dais, pillars and crystals). Shop windows share the game's theme.

**Materials:** a normal foe drops bone (9%) or iron (6%); an elite or ringed foe drops a soul gem (35%) or iron; a boss drops a core, a gem and iron; a chest gives 2 iron and a gem to whoever breaks it.

**Rune Forge** (third stall):

| Work | Cost | Result |
|---|---|---|
| Forge Rare | 6 Azure dust, 3 iron, 80 gold | New weapon, chosen design |
| Forge Epic | 8 Violet dust, 5 iron, 1 gem, 180 gold | |
| Forge Legendary | 10 Ember dust, 8 iron, 2 gems, 1 core, 400 gold | |
| Enchant level n (0 to 4) | 2 + 2n dust of the item's rarity, 30 (n + 1) gold; weapon n + 1 iron, armour n + 2 bone, helmet n + 1 bone, charm ceil((n + 1) / 2) gems; 1 core from n = 3 | +6 weapon, +14 armour, +8 helmet or +4 charm; maximum +5 |
| Refine | 5 of one dust | 1 of the next |

Refine all on a row refines every set of five of that dust, keeps the remainder and does not carry on to the next row. No confirmation.

A forged weapon's value is (rarity index + 1) × 14 + min(40, level × 4), rounded to 5. The host checks every forge request: the player is at the open stall and can pay.

**Story stalls:** each stall stands beside the road (6.3 to 9 units from its middle) with a walkable circle of radius 4.2, placed by rule so it never overlaps quest items from any objective, puzzles, campfires, chest, page, sign, guide, gates, village buildings or another stall. All such positions live in `src/story/places.js`, and `scripts/check-layout.mjs` fails the build on any overlap in any stage or the tutorial.

**Heroic rewards:** finishing the last stage on Heroic gives the Ember Sprite (follows its hero, the only pet that picks up coins, potions and materials within 4.5 units; can be switched off on the Character screen).

**More pets:** each hidden achievement wins one: Hoard Drake (hold 1,000 gold), Grumpy Crow (pester someone until they snap), Bear Cub (three stars on every Heroic stage).

**Changing pet:** from the Pet tab. Two changes per story stage, Endless World map and 10-wave Survival stage; retrying or resuming does not refill them. Refused in combat (a living foe within 10 units, an awake boss within 24, damage in the last 5 s) or while down. Choosing the current pet costs nothing. The host decides in co-op. The choice is saved to the profile. The character screen header shows the name, level, class and story rewards, with the Hero/Pet switch in the middle.

**Pet settings** (`cfg.petTalk`, default off; `cfg.petTag`, default on): in Settings and on the in-game character screen's Pet tab (pet preview, name, skill, how it was won). With auto talk off only the tap and skill lines are said (`pet`, `sniff`, `caw`, `point`, `solve`).

**Overachiever (all four stars on every stage, Normal and Heroic):** wins the Know-It-Owl. The Paragon also needs wave 50 cleared (beaten, not just reached) in one Survival run, solo or co-op, any difficulty. Older runs count if a saved best shows 51 or higher, and a player who had all the stars before 4.34.0 keeps the Paragon.
- **Know-It-Owl** (pet 5): within 9 of an unsolved puzzle, on a story stage or in the Endless World, after 1.4 s, it fills in the answer and the puzzle pays as if solved by hand. Not in the tutorial. It has the same speech, trail, dance, nap, fuss and naming as the other pets.
- **The Paragon** (class `showoff`): always plays as one of the five classes (`p.c`), with `p.ms=1`. A Shift button opens the five; R cycles; 1.5 s between shifts. Weapon, attack and abilities follow the form; all abilities are unlocked; each form keeps its own cooldowns, which run while it waits; health keeps its proportion; ×1.25 health and damage. Look: the Knight model darkened, helmet hidden, gold crown, horns, war pauldrons, red cloak and five class-coloured shards at its back, the current form's larger (`regalia.js`). It does not count towards Master of Arms. Locked ones show a hint only. The chosen pet walks; with none chosen, the first won; "No pet" is remembered.

**Pet skills (never affect fighting):** only the Ember Sprite fetches. The Drake leads to an unbroken chest within 18 units; the Crow flies to an unread lost page within 25 and caws within 12; the Cub, after 2.5 s of standing with no foe near, leads to the next objective, campfire or guide.

**Pet life:** speech bubbles (own pet only, at most one every 9 s; a fuss, a caw, falling, a boss and napping answer sooner) on greeting, long walks, doubling back, standing, hurt, potion, level, gold, kills, chest, shop, boss, win and achievement. The Crow complains about walking after 7 s, others after 18. Each pet has its own lines in `src/game/petmind.js`. Trail in the pet's colour (thinned on low graphics), a 2.6 s dance on a clear or achievement, a nap after 14 s still (Cub 20) with no foe near, hearts when tapped, and an optional name up to 12 characters shown over the pet and shared in co-op. No dress-up.

**Story map:** chapter cards snap to the centre, with chapter 1 starting at the left edge; swipe from anywhere on them, or use arrows, dots or mouse drag. The dots light every chapter in view. It opens on the current chapter.

### Class sets

Four Legendary pieces (weapon, armour, charm, helmet) for each class, from the Endless World only. A piece drops from 2.5% of bosses and 0.1% of other foes, in a random slot, always for the player's own class. Set pieces glow, and are never sold, dusted or discarded automatically. One still on the ground is put in the bag before the land is cleared away.

| Class | Set | 2 pieces | 4 pieces |
|---|---|---|---|
| Knight | Dawnwarden | Bulwark lasts 50% longer | While shielded, hits are thrown back |
| Ranger | Thornstalker | Volley fires 3 more arrows | Roll leaves a frost trap |
| Mage | Starcaller | Meteor covers 30% more ground | Every third Meteor falls three times |
| Rogue | Nightbloom | +15% crit chance | Critical kills reset Shadow step |
| Reaver | Ashbringer | Whirlwind heals for each foe hit | Blood rage lasts while killing |
| Paragon | Fifth Light | +10% damage in every form | Changing form sets off a burst |

## 7. Story

### Road

Each level gives nine points that make a winding road, each further forward. Players and foes stay within about 5.5 units of it, plus round clearings. Trees, hills, walls and buildings fill the edges by theme (village, crypt, forest, frost, water, ash). The road holds: a guide at the start, three campfires (checkpoints) each with a gate, two side pockets (a chest, and a lost page with a "Lore Guardian"), two traps, two shops, camps of foes that wake when approached, and one ambush.

### Flow

`talk` → three objectives in order → `boss` → `done`.

1. Talk to the guide (two greeting lines) and accept.
2. Finish the objectives. Each opens the next gate. After the second, offer the level's choice: mercy (2 potions and full heal) or greed (better gear, with an ambush).
3. The third pays the reward, moves the guide near the end and starts the finale.
4. Beating the finale clears the stage, saves stars and applies the boss unlock. Talk to the guide to travel on.

### Objectives

| Type | Goal |
|---|---|
| `kill` | Defeat a number of foes |
| `beacon` | Stand by each brazier for 1.5 s |
| `order` | Light braziers in the order they flash; a mistake resets and sends foes |
| `hunt` | Kill a named elite (7 times normal health) |
| `relic` | Collect items from side clearings |
| `escort` | Lead a follower to a green light; they thank you |
| `defend` | Stay within 7 units of the object for a number of seconds while foes arrive |
| `smash` | Break graves (3 hits), cages (4), nests (8) or banners (5). Graves and nests spawn foes; banners heal them |
| `flee` | Outrun a wall of fire or snow to the green light |
| `waves` | Survive waves called by a bell |

A finale is a named boss, a list of bosses fought in turn (heal 50% and gain a potion between), one or more elites, or an object to smash.

**Markers over the guide:** yellow ! (quest waiting), silver ? (in progress; talking repeats the task and a hint), green tick.

### Saving, stars, falling

Save after accepting, each objective, each campfire, chest, page and boss. Falling offers a restart from the last save. Four stars per stage. Up to three are saved from the fight (cleared; chest and page both found; never fell), keeping the best per stage, separately for Heroic. The fourth is for solving the stage's puzzle (`puzzles` save) and counts once the stage is cleared, so earlier solves count. Finishing stage 20 unlocks Heroic and opens Endless World for that hero (see Ending). A story map allows replaying any stage reached.

### Ending

When the last boss falls, the story is marked finished at once and an ending film plays (`story/ending.js` holds its words), every time, with Skip: the King drops to his knees as the five shards tear loose, he, Elder Mira and the hero speak, he breaks into embers and the shards join into one Ember. Mira's words follow the last choice (guard spared or armoury seized), and Heroic adds a line. Then the stage clear plays, and the ending message opens by itself; talking to Mira later shows it again without the film. The message offers **Keep exploring** (stay on the stage, for a chest or puzzle left behind; Elder Mira repeats the message), Story map and Main menu.

The message follows the choice and the mode. Normal, first clear on the account: Heroic mode is now open. Normal with Heroic already open: try the story again on Heroic. Heroic: Heroic is conquered, with the Heroic stars still to find, or that every one is found. All say Endless World is open for this hero.

### Story book
A book button in the corner of the story map opens a full-screen book: a cover with the hero's name, contents, then one spread per page (picture left, words right). Swipe, press the buttons beside the book, tap a page's outer part or use the arrow keys to turn. The next button shows only while there is an open page still ahead. It is written about the story hero by name and class, and the throne page follows the last choice.
Pages open as that hero clears stages: four from the start, then at 4, 8, 12, 16 and 20 (the last also opens the tale of what comes after). The button wears a dot while there are pages not yet seen, and the book opens where it was left. Text is in `story/book.js`, pictures in `ui/book-art.js`, the viewer in `ui/book.js`.

### Difficulty

- Story foes: health × 1.25, damage × 1.45, speed × 1.08. Bosses: health × (1.6 + 0.55 × power), damage × 1.35.
- Bosses with `power` above 0 also gain health × (1 + 0.32p), damage × (1 + 0.16p), speed × (1 + 0.04p) and act sooner (cooldown factor max(0.7, 1 − 0.06p)).
- From power 1, a boss calls 1 + round(p) helpers below 55% health. Below 40% it is enraged.
- Heroic: health × 1.4, damage × 1.28 on top.
- XP is paid in full for stages 1 to 3, then scaled by 9 ÷ stage count (at least 0.4).

### Boss scenes

The boss ending each chapter talks with the guide before it can be hurt. Play once per stage. Cinema bars; a sweeping chapter card; a low circling reveal with the boss's name and epithet; a different camera shot for each line; typed text with tap to continue; a "rises" card; then glide back to the playing camera. **Skip** ends it at once and must always return control.

### The final boss

The Ashen King starts with the first shard's moves and wakes another at 75%, 50% and 25% health, with a short shield each time. He wears crystal shards on shoulders and crown with five circling him, each lighting when woken.

### Tutorial

A new story opens the tutorial page, which leads to the lessons or straight to stage 1. Until the First Steps achievement is earned, the story map has a Tutorial button at its bottom left. How to play always has Play tutorial under its topics, which asks before leaving a run. A replay does not touch the saved story and returns to the menu. Skippable at any time, 15 lessons each with its own goal (A.6), including a stone puzzle, carrying a crate, destroying a spare sword for dust, and visiting the Rune Forge. Show a small side card that shrinks after 7 seconds so the road stays clear, and highlight the button being taught. The hero cannot drop below 15% health.

### Puzzles

One optional puzzle per stage, 14 units to the side of the seventh road point, on whichever side is farther from the road, with a sign at the road's edge. Kind rotates by stage number (lights, weights, colours, order); size follows the chapter. **Walking never changes a puzzle.** One contextual button (and the E key) reads Press, Pick up or Drop for whatever is within 2.1 units, and a ring marks that object. A card at the top shows title, rule, progress, clues and Reset while the hero is within 13 units.

- **Lights:** 3 stones (chapters 1–2) or 4. A press flips that stone and its neighbours. All lit wins.
- **Colours:** 3 or 4 stones, three colours. A press advances that stone and the one to its right, wrapping round, in the order red, blue, gold. Each stone's floor disc shows its goal colour.
- **Weights:** numbered crates (2,3,4,6 or 2,3,5,7,8) and a plate. The crates on the plate must total a target that needs 2 or 3 of them.
- **Order:** 3 or 4 coloured crates and numbered pads left to right. Clues (on a pad, not on a pad, on an end, left of, next to, not next to) have exactly one answer, with no spare clue. Chapters 3–5 never name a pad outright.

**Carrying:** pick-up animation, both arms held out, weapons hidden, walking pace 85%, no attacks or abilities. The hero drops the crate if downed. A crate dropped more than 11 units from the puzzle returns to its place.

**Reward:** the first solve of a stage (per difficulty) pays 12 dust of rarity 1,1,2,2,3 by chapter, 6 iron, 3 soul gems, 1 boss core, 150 × chapter number gold, 3 potions, XP of 45 × level, and an item that is always an upgrade (Epic in chapters 1–2, Legendary after). Later solves pay 3 dust, 2 iron and 40 × chapter number gold. A full-width banner with each reward and confetti celebrates it.

## 8. Survival

### Waves

- A new wave every 60 s, cleared or not. A warning at 10 s. Clearing early shortens the wait to 3 s.
- Foes per wave: round((5 + 1.5 × wave) × (0.6 + 0.4 × players)). At most 32 alive; the rest queue.
- Foe mix: mostly the basic foe, with fast ones from wave 3, shooters from wave 4, brutes from wave 5 and the map's own foe (20%) from wave 3.
- Scaling: health × (1 + 0.07w + 0.004w²), then after wave 15 with L = w − 15, × (1 + 0.07L + 0.002L²). Damage × (1 + 0.04w + 0.001w²) × (1 + 0.035L). Speed up to +30%. Difficulty multipliers phase in over the first 14 waves. Early waves get a small extra push that fades by wave 16.
- Between waves everyone heals 20%; fallen players stand at 50%.
- A downed player is revived by an ally standing within 2.6 units for 3 s, at 40% health. The run ends when all are down.
- Wave 15 unlocks the fourth ability.

### Structure

| When | What happens |
|---|---|
| Every 10th wave | A random boss. When all foes are dead: reward choice (20 s) and a 45 s vendor round |
| Every 5th wave | Choose 1 of 3 perks; each stacks to 3. 10 s to pick, solo and co-op, with foes, their shots, hazards, spawns and the wave clock frozen until everyone has picked. Foes cannot be hurt during this freeze (player shots pass through, traps and fires wait); foes slowed or frozen by a skill can be. The first card is marked Auto pick, pulses in the last 3 s, flashes for 1 s at zero, then is taken. Solo also stops the hero and the clock stops while a menu is open |
| Waves ending 3, 6, 8 (from 6) | Elite pack; hold the shrine; treasure rush (40 s timer, three chests) |
| Every 3rd wave (a treasure rush has three chests of its own) | A chest: 25 + 4 × wave gold for all, gear for the breaker |
| Waves ending 4 or 9 (from 9) | Map danger: graves (crypt), vines and fog (forest), spreading lava (wastes) |
| From wave 12 | Some foes get a coloured ring: shielded, swift, volatile or draining |

**Boss reward:** an item for the weakest slot (Epic, Legendary from wave 30), or an extra perk, or 3 potions.

**Arenas:** 42 × 42 units with solid obstacles that players and foes go round. Three themes (A.4).

**Daily challenge:** seeded from the UTC date: map, one twist (A.3) and identical waves. Normal difficulty. Best wave kept for the day.

**Records:** runs, total waves, kills, bosses, and best per map and difficulty.

## 8b. Daily tasks and the boss ladder

- **Five tasks a day** (`tasks.js`), alternating 3 + 2 and 2 + 3 by date: Endless World tasks (story stage tasks until it opens; fixed when the day starts) and Survival tasks, solo or co-op, including a wave target in the day's twist run. Events count only in the matching mode. The day is the player's local date.
- **The ladder:** a day counts when all five are done. 15 consecutive counted days win the next boss hero; a missed day restarts only the current 15. A clock set back never counts a day twice. No server, so a changed device date cannot be detected.
- **Screen:** today's tasks with progress, a path of 14 shards with the next hero's locked portrait as the 15th, all eight heroes, and a button to today's twist run.
- **Boss heroes** (`bh`, in ladder order: gravemaw, cinder, ironhide, sable, drowned, nyx, vexra, ashen): each has its own three abilities, its boss's look at hero size, and 1.12x the health and damage of its base class, whose weapons, gear, sets and fourth ability it uses. They do not count towards Master of Arms and have no cape crest.

## 8a. Endless World

Solo only. It uses the story hero with level, gear, bag, gold and abilities.

- **Getting in:** the story map has an Endless World card after chapter 5, with the four lands blended into one picture. It is locked until that hero has finished stage 20. Once the current story's twenty stages are done, the map opens on the card and Continue goes there.
- **Story mode shown:** the story map header says Normal mode or Heroic mode. Each stage says which as it loads and keeps a small tag at the top of the screen.

- **A run:** an unlimited chain of seeded maps. Each starts at a village, has three stretches of winding road with one or two paths that leave it and rejoin, passes through three of the four lands (woods, ember, barrows, frost) and ends at a boss gate. The land changes gradually, and its edges bound walking.
- **No breaks:** there is no loading screen or jump. The road runs from the boss arena into the next map's village, which is in view beforehand, and the way back shuts once the hero is in it. Ground and road fade from one land into the next, and road edges fade into the fields.
- **Paths:** every land has a village on one of its paths; the others hold an elite fight with a rich chest or a dead-end chest. Bends, lengths, where paths split and rejoin, tracks across, trails that stop, and where the houses stand are all rolled from the map's seed, so no two maps run the same way.
- **Corner map (Endless World only):** the roads, the hero, foes (red; elites orange; the boss large), groups not yet met (dim), unopened chests, unsolved puzzles, the shop, set pieces lying on the ground, checkpoints and the boss. There is no panel at the top of the screen.
- **Checkpoints:** two, then the boss gate. Each shuts behind the hero. Falling returns to the last one; beaten foes, opened chests and solved puzzles stay done. 
- **Foes:** 150 to 180 a map, 12 types of their own, as patrols, camps and guards. Nothing respawns around the hero.
- **Puzzles:** two or three a map, of the four story kinds. A wrong answer, or running out of moves, sets off an ambush: 35% one elite, otherwise four to six foes, at most three times a puzzle.
- **Shops:** at most one a map.
- **Foe level:** 1 + 3 for each map + 1 for each checkpoint + 1 for every 70 kills. No top.
- **Saving:** the hero is written back to the story save, and the run (map, checkpoint, what is cleared) is kept, so leaving resumes it.

## 9. Bosses

Bosses use the hero classes' styles plus their own moves, alternating between the two lists. Harder modes add more. Every damaging ground move shows a red circle that fills before it hits.

| Move | Effect |
|---|---|
| Cleave | Large circle on itself |
| Quake | A line of circles towards the target |
| Shockwave | Two rings of circles spreading out |
| Cross Slam | Four arms of circles |
| Shard Storm | A spiral of circles |
| Meteor, Arrow Rain | Circles on each player; meteor burns |
| Frost Ring, Tidal Ring | Slowing circle; ring of shots |
| Volley | Fan of shots |
| Charge, Shadow Step | Rush along a marked path; jump behind the target and strike |
| Blade Storm | Spin hit on itself |
| Soul Drain | Circles that heal the boss if they hit |
| Bulwark, Frenzy, Mend | Shield; act faster; heal 5% |
| Roll | Leap away |
| Raise Guard, Shadow Twins, Cinder Brood | Summon helpers |

## 10. Co-op

- The host is authoritative. Room id is `ew` plus six digits (retry if taken); the digits are the game number players type, shown as `123 456`. The join link is `?join=<room>`, shown as a QR code with the number, Share and Copy.
- The Co-op tile opens Host or Join. Join takes the typed number, or scans the QR code with `BarcodeDetector` where the browser has it and jsQR elsewhere, such as on iPhone (only the room id is read from it). If the camera or scanner fails, it explains the camera app.
- Leaving: a guest sends `bye`, a host `end`, on Back, Leave or `pagehide`. Both sides send `hb` every 2 s. A guest silent for 15 s is sent `gone` and removed; a host silent for 45 s ends the game for the guest. Silence during the listener's own sleep is not counted.
- At most 4 players, unique names (ignoring case) and unique classes. Joining is a stepper: hero and class (one screen), lobby; neither can be changed from the lobby. That step has an optional alias (up to 12 characters, remembered), used instead of the name in co-op only.
- Reliable data channel. Host sends state about every 80 ms; clients send input about every 60 ms.

| Client to host | Host to client |
|---|---|
| `set` (name, hero, title, cape) | `lobby` (players, map, difficulty) |
| `ready` | `no` (why refused), `full` |
| `emote` | `emote` |
| `hb`, `bye` | `hb`, `end`, `gone` |
| `in` (stick, attack, up to 4 actions) | `start`, `s` (state and events), `inv` (that player's bag) |

- **The host must check everything a client sends:** clamp the stick, accept only known actions, titles and capes, and cap string lengths. Escape all names before showing them.
- Connection: public STUN, plus TURN from `relay.json` when set. The relay key is sealed with AES-GCM so it is not readable at a glance; it is not a true secret.
- Show a clear message for each failure: server unreachable, lobby gone, no route between phones, lobby full, host left. Reconnect to the matching server if the link drops.
- Lobby emotes: wave, hi, joke, fight, each with an animation and a random witty line per class, at most one every 1.5 s.

## 11. Achievements, titles, capes, stats

- Achievements are in five groups: Story, Survival, Endless World, Collector, Co-op. Full list in A.5. Some are hidden until earned.
- A new achievement is counted on the menu button, on its category tab and on All, and its tile is marked NEW and listed first. It counts as viewed once the tile has been on screen; the mark stays until the tab is changed or the screen left.
- Growing ones have levels with no end. Badge colour by level: 1 to 2 Bronze, 3 to 4 Silver, 5 to 6 Gold, 7+ Ember. Points per level: 10, 20, 40, 60 ★.
- When earned: a banner at the top with sparks, chime and vibration; queue several; hold it during scenes, dialogs, stage clear and loading; never pause play. List what was earned after a stage or run.
- Titles show before the name everywhere, including overhead. Some have two forms (Lord or Lady).
- Cape colours unlock by total ★ and replace the armour tint.
- **Heroes and looks** (`roster.js`): up to four heroes, two may share a class, which is fixed for the story. Each keeps their own name, face, cape, pose (Stand, Wave, Hi, Joke, Fight), backdrop (two arenas free, the third at 300 ★), chosen pet, gear, story save, Endless run and Survival and co-op records (counted from v4.42.0). The title (with its form), unlocks, pet names, stars, lost pages, achievements and daily tasks are shared.
- **Survival and co-op heroes:** pick a hero (look, cape, pet), then any unlocked class. Start at level 1. A boss hero keeps its own class; a boss class gives the boss's look. Survival shows the hero's name; co-op shows the player name or alias.
- **Player and Character:** Player (the name plate) holds what is about the person (player name, which hero stands for you, the title for all heroes); Character holds one hero (name, the looks above, Edit look except boss heroes, stats and view-only gear). Editing a hero is reached through Your characters. Class is fixed at creation. The first Share offers the Player screen once, with Skip.
- **Stats screen:** a list on the left, All characters (totals) then each hero; points and achievement count in the heading; survival and story figures, with Share and Scan. Achievements, titles, stars and lost pages are shared.
- **Share:** a 1200 × 720 picture with the full-length hero in their pose and backdrop, name, title, figures, top badges and a QR code, sent through the system share sheet or saved. Share image and Save image first ask "All characters or one?". The QR code always carries all the player's heroes. The screen is otherwise unchanged.
- **Card code:** the page address with `?card=` and base64url JSON, including pose, backdrop and gear tiers. Cards without them still open. `d[9]` lists the characters: `[[name,class,face[6],level,stage,done,best,waves,foes,bosses,runs]]`. **Treat it as hostile:** limit length, allow only known heroes, titles, capes and badges, strip control characters and clamp numbers.
- **Scan:** camera with BarcodeDetector where supported, else jsQR (`src/ui/scan.js` serves both scanners). If the camera or scanner fails, tell the player to use the Camera app, whose link opens the card. Show the other player beside your own figures, and list their characters.
- Players updating from an older version are credited with what their saves already show.

### Endless World achievements

Wayfarer (1, 5, 10, 25, 50 maps), Gatekeeper (5, 25, 100 gates), Road Warden (25, 100, 500 patrols), Riddle Breaker (5, 25, 50 puzzles), Four Lands, Unscathed (a map without falling), First Glow (a set piece), Full Radiance (all four worn), It Followed Me Home (10 maps). Hidden: Against All Odds (a set piece from a normal foe), Wrong Answer (5 elite ambushes).

**Grabby the Mimic:** a walking chest that comes with It Followed Me Home. Vanity only. It grumbles about your loot and follows the pet auto talk setting.

## 12. Look, sound and feel

- Dark indigo base (`#120d24`), orange primary, teal highlight, slanted corners (small top-left and bottom-right, large top-right and bottom-left) on every menu button, field, card and box. Kept round or square: the movement stick, attack, skill, potion and emote buttons, switches and slider knobs, page markers, checkboxes, small badges and tags, speech bubbles, pictures, and the quest log drawer (`tests/browser/shapes.js` checks this). Unbounded for headings, Sora for text. Rarity colours in A.1.
- Animated title and menus. Distinct attack and ability animations per class. Frost leaves ice under slowed foes; fire leaves flames; bosses have clear tells.
- Stage clear plays over the game, not in a dialog: title, four stars one by one, fanfare.
- Townsfolk, guides and vendors speak in bubbles: a greeting, then cheekier lines on repeat visits (A.7).
- Effects and music are synthesised with Web Audio: separate menu, battle and boss tunes. An MP3 in `audio/` with a matching name replaces each one.
- Keep the screen awake while visible.

## 13. Performance, offline and updates

- Merge static geometry to cut draw calls; reuse materials; join skinned parts that share a texture.
- Pixel ratio: Low 0.75, Med 1.15, High 2, Auto 1.5, and lower it automatically after a long run of slow frames. Low hides glows and uses simple code-built monsters and scenery.
- Cap foes at 32 and drops at 30. No shadows beyond a flat disc.
- If a model fails or takes over 20 s, carry on with code-built shapes.
- Precache every file, including models, so it runs offline. Web manifest: full screen, landscape.
- Check for updates on the loading screen with time limits, and never block play or loop on reload.

## 14. Acceptance checks

1. A new player can finish the tutorial and stage 1 on a phone without reading anything outside the game.
2. Every stage's puzzle can be solved and pays once.
3. All four heroes, and the Reaver, can finish all 20 stages, on Normal and Heroic.
4. Every boss scene returns control, whether watched or skipped.
5. A closed and reopened game continues from the last save, and older saves still load.
6. Two phones on different networks can join a lobby and play, with a relay configured.
7. After one online visit, story and solo survival run in flight mode.
8. A shared card shows correctly on another device, and a tampered one is refused.
9. A low-end phone stays playable in a late wave on Low.
10. The menu shows the version, and `npm run build` passes.
11. A save exported on one device and imported on another shows the same progress; a bad file changes nothing.

---

# Appendix A: data

## A.1 Heroes, foes, bosses, rarity, gear and maps

Skills are `[name, type, cooldown seconds, power]`. Foe fields: `hp`, `sp` speed, `dmg`, `s` size, `col` colour, `shoot`, `look` and `acc` styling, `fx` on hit, `boom` explodes on death. Foe order: ghoul, runner, brute, caster, bone archer, thorn creature, frost brute, tide shooter, cinder imp. In `BK`, `c` is the class styles, `more` the signature moves, `ab` the class moves.

```js
// Heroes: skill = [name, type, cooldown, power]
const CL={
 knight:{n:'Knight',d:'Tough melee defender',col:0x4aa3ff,hp:170,dmg:22,rng:2.8,rate:.55,sp:6,sk:[['Cleave','nova',5,2.2],['Bulwark','shield',12,4],['Rally','heal',15,.35]]},
 ranger:{n:'Ranger',d:'Fast long-range archer',col:0x55d66b,hp:125,dmg:19,rng:11,rate:.45,sp:7,sk:[['Volley','fan',5,1.4],['Roll','dash',4,6],['Frenzy','fury',14,6]]},
 mage:{n:'Mage',d:'Area spells and frost',col:0xb06cff,hp:130,dmg:30,rng:10,rate:.7,sp:6,sk:[['Meteor','bomb',6,3],['Frost ring','frost',9,1],['Mend','heal',14,.4]]},
 rogue:{n:'Rogue',d:'Quick strikes, big crits',col:0xff5d8f,hp:120,dmg:17,rng:2.5,rate:.3,sp:7.8,sk:[['Shadow step','dash',3,6],['Blade storm','nova',7,3],['Frenzy','fury',12,5]]},
 reaver:{n:'Reaver',secret:true,d:'Secret hero: a berserker who hits like a landslide',col:0xff4a2a,hp:185,dmg:28,rng:3.1,rate:.55,sp:6.8,sk:[['Whirlwind','nova',5,2.6],['Leap','dash',4,6],['Blood rage','fury',12,6]]},
 // The master class. It only ever fights as one of the other five; these numbers are what the class picker shows
 showoff:{n:'Paragon',secret:true,master:true,d:'Master of all five classes, and will not let you forget it',col:0xffd257,hp:232,dmg:36,rng:11,rate:.5,sp:7.8,sk:[['Shift','shift',1.5,0]]}};
const MOB=[{hp:45,sp:3,dmg:8,s:1,col:0x8fae6a},{hp:28,sp:5,dmg:6,s:.75,col:0xd9a441},{hp:140,sp:2,dmg:18,s:1.5,col:0x9a5a5a},{hp:35,sp:2.5,dmg:9,s:.9,col:0x53c7c7,shoot:1},
{hp:40,sp:2.6,dmg:11,s:1,col:0xd8d0bc,look:0,shoot:1,acc:0x8a6a3a},{hp:50,sp:5.2,dmg:9,s:.95,col:0x3f9a4a,look:1,acc:0xff5a6a},{hp:150,sp:2.3,dmg:16,s:1.4,col:0x9fd8ff,look:2,fx:'slow',acc:0xffffff},{hp:80,sp:2.6,dmg:12,s:1.15,col:0x1f6f78,look:3,shoot:1,fx:'slow',acc:0x3ee6c4},{hp:65,sp:4.2,dmg:12,s:1,col:0xd9421f,look:1,fx:'burn',acc:0xffc83a,boom:1}];
const BOSSES=['Gravemaw','Mother Cinder','Sable Arrow','Nyx the Unseen','The Drowned Knight','Vexra the Hollow','Ironhide','The Ashen King'];
const RAR=[['Common',0xbfc3cc],['Rare',0x4a9dff],['Epic',0xb45cff],['Legendary',0xff9a2e]];
const GEAR={w:['Blade','Fang','Stave','Cleaver'],a:['Plate','Cloak','Ward','Mantle'],t:['Charm','Sigil','Ring','Eye']};

const BK={'Gravemaw':{c:['knight'],more:['Shockwave','Raise Guard'],ab:['Cleave','Bulwark','Quake'],col:0x6f8f5a},
'Mother Cinder':{c:['mage'],more:['Cross Slam','Shockwave'],ab:['Meteor','Cinder Brood','Frost Ring','Mend'],col:0xc4532a},
'Sable Arrow':{c:['ranger'],more:['Cross Slam','Raise Guard'],ab:['Volley','Roll','Arrow Rain','Frenzy'],col:0x3f7a3a},
'Nyx the Unseen':{c:['rogue'],more:['Soul Drain','Cross Slam'],ab:['Shadow Step','Blade Storm','Shadow Twins','Frenzy'],col:0x8a2f5f},
'The Drowned Knight':{c:['knight','ranger'],more:['Shockwave','Soul Drain'],ab:['Cleave','Volley','Tidal Ring','Bulwark'],col:0x2f8f9a},
'Vexra the Hollow':{c:['mage','rogue'],more:['Soul Drain','Cross Slam'],ab:['Shadow Step','Meteor','Frost Ring','Tidal Ring'],col:0x7a3fbf},
'Ironhide':{c:['knight','mage'],more:['Shockwave','Raise Guard'],ab:['Charge','Bulwark','Meteor','Quake'],col:0x6b7f99},
'The Ashen King':{c:['knight','mage','rogue'],more:['Shockwave','Cross Slam','Raise Guard'],ab:['Cleave','Meteor','Shadow Step','Arrow Rain','Cinder Brood','Quake'],col:0x4a3a3a}};
const MAPS={crypt:{n:'Sunken Crypt',d:'Torchlit stone arena',floor:0x6a5c90,bg:0x120d24},forest:{n:'Whisperwood',d:'Moonlit forest clearing',floor:0x4f8a46,bg:0x0c1f1a},ember:{n:'Ember Wastes',d:'Black rock and lava',floor:0x7a4438,bg:0x240c0a}};
// Story unlocks. p.u counts rewards earned; survival heroes have no p.u and keep their three class abilities
const EXTRA={knight:['Judgement','bomb',12,3],ranger:['Frost trap','frost',11,1.2],mage:['Arcane burst','nova',8,2.4],rogue:['Knife fan','fan',7,1.3],reaver:['Earthsplitter','bomb',9,3.6]};
const unlocked=(p,i)=>p.u==null?i<3||!!p.x4:p.u>=[1,2,3,5][i];
const reward=(c,n)=>[CL[c].sk[0][0],CL[c].sk[1][0],CL[c].sk[2][0],'Life Leech',EXTRA[c][0],'Swiftness','Empowered '+CL[c].sk[0][0],'Second Wind','Mastery'][n-1];
const REWARD_TEXT=['New ability','New ability','New ability','Heal for 4% of the damage you deal','A new fourth ability','Move 15% faster','50% stronger with a shorter cooldown','Once per stage, get back up after falling','All cooldowns 20% shorter'];
// Worn gear colour by tier: 0 is the starting look, then common, rare, epic, legendary
const WEAR=[0,0x2fd1a5,0x3f8cff,0xb45cff,0xff9a2e];
```

## A.2 Shops and foe XP

```js
const SHOPS=[{n:'Apothecary',x:7,z:3,c:0x3ee6c4,items:[0,4]},{n:'Smithy',x:-8,z:3,c:0xff8a3d,items:[1,2,3]},{n:'Rune Forge',x:0,z:9,c:0xb06cff,items:[],forge:true}],ITEMS=[['Potion','potion',25],['Weapon +10% damage','atk',60],['Armour +30 health','shield',50],['Charm +4% crit','fury',70],['Full heal','heal',20]];
const XP=[12,10,25,16,16,18,25,20,20]; // by foe, same order as A.1; a boss gives 150
```

## A.3 Survival: perks, difficulties, traits, special waves and twists

```js
export const PERKS=[
  {id:'chain',n:'Chain lightning',d:'20% chance for hits to arc to 2 foes',ic:'nova'},
  {id:'reach',n:'Wide swing',r:'Piercing shots',d:'25% longer melee reach',rd:'Shots pass through one more foe',ic:'atk'},
  {id:'potion',n:'Quick potions',d:'+2 potions, and potions heal more',ic:'potion'},
  {id:'vamp',n:'Vampire',d:'Heal 3% of damage dealt',ic:'heal'},
  {id:'speed',n:'Swift boots',d:'Move 12% faster',ic:'dash'},
  {id:'dmg',n:'Sharpened',d:'15% more damage',ic:'fury'},
  {id:'hp',n:'Tough hide',d:'20% more health',ic:'shield'},
  {id:'cd',n:'Focus',d:'Abilities recharge 15% faster',ic:'bomb'},
  {id:'frost',n:'Frost touch',d:'15% chance to slow foes',ic:'frost'},
  {id:'crit',n:'Keen eye',d:'+8% critical chance',ic:'charm'}];
export const MAX_STACK=3;
export const MAPMOB={crypt:4,forest:5,ember:8}; // bone archer, thorn creature, cinder imp
export const SPECIAL={3:'elite',6:'shrine',8:'rush'}; // by the last digit of the wave
export const SPECIAL_NAME={elite:'Elite pack',shrine:'Hold the shrine',rush:'Treasure rush'};
export const TWISTS={
  nopotion:['No potions','Potions are disabled'],
  swarm:['Swarm','Half as many foes again, each a little weaker'],
  glass:['Glass cannon','You deal and take 40% more damage'],
  fast:['Stampede','Foes move 30% faster'],
  boss:['Big game','A boss every 5 waves']};

// Difficulty levels, elite traits and each map's twist
export const DIFF={normal:{n:'Normal',hp:1,dmg:1,cd:1,elite:.08,col:'#3ee6c4'},heroic:{n:'Heroic',hp:1.2,dmg:1.15,cd:.9,elite:.14,col:'#ff9a2e'},nightmare:{n:'Nightmare',hp:1.4,dmg:1.3,cd:.8,elite:.22,col:'#ff4d5e'}};
export const bestKey=d=>!d||d=='normal'?'best':'best_'+d;
export const TRAITS=[null,{n:'Shielded',col:0x4a9dff},{n:'Swift',col:0xffd21a},{n:'Volatile',col:0xff5a2e},{n:'Draining',col:0xb45cff}];
export const MAPTWIST={crypt:['graves','Open graves: break them!'],forest:['vines','Vines and fog'],ember:['lava','Lava is spreading']};
```

## A.4 Arena obstacles

Each is `[x, z, radius]`.

```js
export const OBSTACLES={
  crypt:[[-10,-8,1.6],[10,-9,1.6],[-12,10,1.6],[11,10,1.6],[0,-14,2.2],[0,15,2],[-16,-1,1.8],[16,-1,1.8]],
  forest:[[-13,-12,2.4],[-4,-10,1.5],[12,-13,2.2],[15,4,2],[6,12,1.6],[-9,13,2.4],[-15,-2,1.6],[9,-4,1.3]],
  ember:[[-11,-11,2.6],[11,-11,2.6],[-11,12,2.6],[11,12,2.6],[0,-10,1.4],[-15,1,1.6],[15,1,1.6]]};
```

## A.5 Achievements, titles and capes

`grow(id, group, icon, name, text, value, steps, then every)`; `once(id, group, icon, name, text, tier, value, needed, hidden)`.

```js
export function catalogue(chapterNames){
  return[
    grow('foes','survival','skull','Bone Breaker','Defeat # foes in survival','foes',[100,200,500,1000,2000,5000],5000),
    grow('waves','survival','wave','Tide Turner','Clear # waves in total','waves',[25],25),
    grow('bosses','survival','crown','Kingslayer','Beat # survival bosses','bosses',[1,10,25],25),
    grow('elites','survival','skull','Elite Hunter','Defeat # ringed elites','elites',[10,50,100],100),
    once('untouched','survival','shield','Untouchable','Reach wave 20 without falling','gold','untouched',20),
    once('heroes','survival','star','Master of Arms','Reach wave 10 with all four basic classes','gold','heroes',4),
    once('first','story','book','First Steps','Finish the tutorial','bronze','tut'),
    ...chapterNames.map((n,i)=>once('ch'+i,'story','shard',n,'Finish chapter '+(i+1),i<2?'silver':'gold','ch'+i,4)),
    once('king','story','crown','Ashfall Restored','Defeat the Ashen King','gold','king',20),
    once('heroic','story','shield','Heroic Heart','Finish a chapter on Heroic','gold','heroic'),
    once('kingh','story','crown','King of Kings','Defeat the Ashen King on Heroic','ember','kingh'),
    once('neverfell','story','shield','Never Fallen','Finish every stage of a chapter without falling','gold','neverfell'),
    once('pet','story','heart','Warm Company','Finish Heroic mode and gain a companion','gold','kingh'),
    once('reaver','story','star','The Reaver Wakes','Earn three stars on every Heroic stage, wake a secret hero and gain a Bear Cub','ember','secret',1,true),
    once('perfect','story','star','Overachiever','Earn all four stars on every stage, in Normal and Heroic','ember','perfect',1),
    once('nopot','story','flask','Iron Will','Beat the Ashen King without a potion','ember','nopot'),
    grow('stars','story','star','Star Seeker','Earn # stage stars','stars',[10,20,30,40,50,60,70,80],0),
    grow('pages','story','book','Page Turner','Find # lost pages','pages',[5,10,15,20],0),
    grow('people','story','heart','Village Friend','Lead # people to safety','people',[5,10,15],10),
    grow('chests','collector','chest','Treasure Nose','Break # chests','chests',[5,20,50],50),
    once('legend','collector','star','Legend Found','Find your first Legendary item','silver','legend'),
    once('dust','collector','flask','Dust Keeper','Hold 500 enchanting dust','gold','dust',500),
    once('hoard','collector','coin','Dragon Hoard','Hold 1,000 gold at once and gain a Hoard Drake','silver','gold',1000,true),
    once('snap','collector','talk','Just One More Word','Pester someone until they snap and gain a Grumpy Crow','bronze','snap',1,true),
    grow('medic','coop','heart','Field Medic','Revive # friends','revives',[5,15,30],30),
    once('full','coop','wave','Full House','Reach wave 10 with four players','gold','full'),
    {...grow('wayfarer','world','map','Wayfarer','','maps',[1,5,10,25,50],0),text:n=>n==1?'Clear your first Endless World map':'Clear '+n+' Endless World maps'},
    once('mimic','world','chest','It Followed Me Home','Clear 10 Endless World maps and gain Grabby the Mimic','gold','maps',10),
    grow('gatekeeper','world','gate','Gatekeeper','Beat # gate bosses','gates',[5,25,100],0),
    grow('warden','world','shield','Road Warden','Beat # patrols','patrols',[25,100,500],0),
    grow('riddles','world','book','Riddle Breaker','Solve # map puzzles','solved',[5,25,50],0),
    once('lands','world','wave','Four Lands','Beat foes in the woods, the ember lands, the barrows and the frost','silver','lands',4),
    once('unscathed','world','heart','Unscathed','Clear a whole map without falling','silver','unscathed'),
    once('glow','world','shard','First Glow','Find your first set piece','silver','glow'),
    once('radiance','world','star','Full Radiance','Wear all four set pieces','ember','worn',4),
    once('odds','world','coin','Against All Odds','Get a set piece from a normal foe','ember','odds',1,true),
    once('wrong','world','skull','Wrong Answer','Set off 5 elite puzzle ambushes','bronze','ambushes',5,true)];
}
// Titles go before the name. Some come in two forms.
export const TITLES={
  hero:{names:['Hero'],color:'#6fc8ff',how:'Defeat the Ashen King',need:(v,pts,got)=>!!got.king},
  hunter:{names:['Hunter'],color:'#c98bff',how:'Defeat 400 ringed elites',need:v=>v.elites>=400},
  champion:{names:['Champion'],color:'#ffb43e',how:'Beat 50 survival bosses',need:v=>v.bosses>=50},
  sage:{names:['Sage'],color:'#8fe9ff',how:'Earn all 80 stage stars',need:v=>v.stars>=80},
  warden:{names:['Warden'],color:'#3ee6c4',how:'Clear 300 waves in total',need:v=>v.waves>=300},
  slayer:{names:['Slayer'],color:'#ff6a5a',how:'Defeat 10,000 foes',need:v=>v.foes>=10000},
  lord:{names:['Lord','Lady'],color:'#ffd257',how:'Earn 1,000 ★',need:(v,pts)=>pts>=1000},
  emperor:{names:['Emperor','Empress'],color:'#ff8ad8',how:'Earn 3,000 ★ and defeat the Ashen King on Heroic',need:(v,pts,got)=>pts>=3000&&!!got.kingh}};
// Cape colours, unlocked by ★
export const CAPES=[['As worn',null,0],['Crimson',0xd42a3a,100],['Emerald',0x1fb86a,300],['Sapphire',0x2a6cff,600],['Gold',0xffb515,1500],['Ember',0xff4a1c,2500]];
```

## A.6 Tutorial lessons

1. **Move.** Drag on the left side of the screen (or use WASD) and walk to the green light.
2. **Campfire.** Walk up to the campfire. It heals you, and in the story it saves your progress. You restart there if you fall.
3. **Attack.** Hold the big Attack button (or J / Space) and defeat the ghouls ahead.
4. **Abilities.** You earned an ability! Tap it (or press 1) near the ghouls. The number shows its cooldown. The story unlocks more.
5. **Potion.** You are hurt. Tap Potion (or press Q) to restore half your health.
6. **Braziers and gates.** Stand beside the unlit brazier until it catches. Gates open when you finish an objective.
7. **Chests.** The gate is open. Find the chest and attack it until it breaks.
8. **Your gear.** Better loot equips itself. Tap the hero button to see your gear and stats, then close it.
9. **Lost pages.** Glowing pages hide in side clearings. Walk up to this one to read it.
10. **Stone puzzle.** Stand by a stone and tap Press (or E). It also flips the stones beside it. Light them all.
11. **Carry crates.** Tap Pick up, carry a crate to the gold plate and tap Drop. Your weapon is put away while you carry.
12. **Dust.** A blunt sword is in your bag. Open the bag, tap it and choose Destroy. Gear gives dust of its rarity.
13. **Three stalls.** Apothecary heals. Smithy upgrades. The Rune Forge spends your dust. At the Forge, tap Enchant on your weapon, then close it.
14. **Danger circles.** Traps and boss attacks show a red circle. Move out before it fills.
15. **Quests.** Follow the road to Elder Mira, under the yellow !, and tap Talk.

## A.7 Dialogue: emotes, bubbles and hints

```js
export const QUIPS={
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
const GUIDE_PHASE={talk:'Over here! I have work for you.',quest:'Still in one piece? Good. Keep going.',boss:'The boss is just ahead. No pressure.',done:'You did it! Come and talk to me.',tut:'Take your time. The ghouls have nowhere else to be.'};
const LINES={
 'Elder Mira':['Yes, still here. Standing is my main hobby.','Circle me once more and I am charging rent.','I am an elder, not a signpost. Off you go!','At my age, being stared at counts as cardio.'],
 'Scout Perrin':['Lost? It is a road. It has one job.','You keep coming back. Is it the hat?','I scout ahead. You scout me, apparently.','My lanterns do not find themselves. I checked.'],
 'Smith Brannoc':['I can fix a sword. I cannot fix indecision.','Hover any longer and I will forge you a hobby.','My anvil is better company. It also hits back less.','You want a chat? That costs extra.'],
 'Scholar Ilse':['I have catalogued your visits. It is a worrying number.','Some people read. You pace.','Fascinating. The hero has forgotten which way is forward.','Footnote twelve: subject returns again. Why?'],
 'Rune Forge':['Do not lick the crystals.','Dust in, legend out.','I can fix a sword. Your aim is another matter.','Five small dusts make one bigger dust. Magic is mostly counting.'],
 Apothecary:['No refunds. Especially for the dead.','The green one is soup. Tell no one.','Window shopping? I do not even have a window.','Side effects include surviving.'],
 Smithy:['I sell swords, not courage. Courage is out of stock.','Touch it, you bought it.','Browsing is free. Breathing on the anvil is not.','That blade looks tired. So do you.'],
 other:['I give the quests. You do the walking.','Still here? The road is that way.','Staring will not finish it any faster.','I would help, but someone has to stand right here.'],
 saved:['Still safe. Thanks for checking. Again.','You walked me here. Now you are just showing off.','Go be heroic somewhere else. I am resting.','Unless you brought snacks, we are done here.'],
 escort:['Are we there yet?','If something jumps out, I am hiding behind you.','I had a map. A wolf has it now.','You walk like someone with armour. Lucky you.']};
const HELLO={Apothecary:'Potions! Freshly bottled, mostly.',Smithy:'Sharp things, sharp prices.',saved:'Thank you again. Truly.',escort:'Lead on. I will be right behind you. Very behind.'};
export const TIP={kill:'Clear the camp beyond the last gate you passed.',relic:'Follow the white beams to the side clearings.',beacon:'Stand beside each brazier until it catches.',smash:'Attack each one until it breaks. Look around the clearing.',flee:'Do not stop. Run for the green light and only fight what blocks you.',order:'Watch the blue flashes, then stand beside the braziers in the same order.',waves:'Stay near the bell and beat each wave. The next toll will not wait for ever.',hunt:'The elite hits hard. Keep moving and use your potion.',defend:'Stay inside the glowing ring. The timer stops if you leave.',escort:'Stay close and they will follow you to the green light.'};
```

## A.8 Scenery models

```json
{"dun": ["pillar", "pillar_decorated", "barrel_large", "crates_stacked", "rubble_half", "rubble_large", "torch_lit", "wall", "wall_broken", "barrier_half", "shelves", "table_long_broken", "table_small_decorated_A", "banner_red", "chest", "chest_gold"], "forest": ["Tree_1_A_Color1", "Tree_2_B_Color1", "Tree_3_A_Color1", "Tree_4_A_Color1", "Tree_Bare_1_A_Color1", "Tree_Bare_2_A_Color1", "Bush_1_A_Color1", "Rock_1_A_Color1", "Rock_3_A_Color1", "Grass_1_A_Color1"], "hex": ["mountain_A", "mountain_B", "mountain_C", "hill_single_A", "hill_single_B", "rock_single_A", "waterlily_A", "waterplant_A", "building_home_A_blue", "building_home_B_blue", "building_well_blue", "building_destroyed", "tent"]}
```

## A.9 Saved data

```js
// localStorage keys, each prefixed "ew_"
heroes   // {list:[{id,c,name,face,title,form,cape,pet,pose,bg,done,rec}], active, def}
         // rec: {runs,waves,foes,bosses,elites,chests,revives,best,maps}, Survival and co-op, counted from v4.42.0
story_h1 // one per hero: {level, reach, phase, step, camp, hard, deaths, flags, p: hero with bag}
stars    // {levelId: 1-3, "h:levelId": 1-3}  (puzzle stars come from `puzzles`)
beaten   // 1 once stage 20 is finished
endless_h1 // one per hero: {lv, secs, bosses, run}
// Old `story` and `endless` keys are moved into hero h1 the first time, and left in place
tutorial // 1 once done
name, alias, hero, diff, cfg, bag  // preferences
face     // [hair style, hair colour, skin, facial hair, eyes, earring], indexes; none until created
// Save file: {game:'the-fifth-shard', format:1, version, saved, data:{key: stored string}}, every ew_ key.
// Import checks the whole file, asks first, removes all ew_ keys, writes the file's, then reloads.
// Other origin data is untouched; a failed write puts the old save back.
puzzles, stalls, pick, getNo  // story puzzles solved, stalls visited, last class or hero picked, install prompt dismissed
stats    // {runs, waves, kills, bosses, best: {"map" or "map:diff": record}}
best, best_heroic, best_nightmare, daily
ach      // counts, levels reached, titles, pages, chosen title, cape, look (av) and pet
tasks    // today's daily tasks, the run of days and the boss heroes won
```

## A.10 Story

One file per chapter, in play order. Level `id` values never change once released.

| Field | What it is |
|---|---|
| `id` | Unique, never changes once released: saved progress uses it |
| `name`, `theme`, `floor`, `road` | The place. `road` is 9 points, each further forward |
| `power` | Difficulty. 0 is gentle, 4 is the hardest so far |
| `guide`, `hi` | Who gives the quest and their two greeting lines |
| `goals` | Three of `[type, amount, description]`. Types are in `rules.js` |
| `elite`, `mobs` | Hunt target's name, and which monsters live here |
| `boss` or `finale` | What waits at the end |
| `epithet` | Optional line shown under the boss's name in its scene |
| `talk` | Optional talk before the boss: `['boss'\|'guide', line]` |
| `hint`, `lore`, `choice`, `thanks` | Writing for hints, the lost page and the choice |
| `reward`, `unlock` | Gear, gold and which ability or upgrade is earned |

A new kind of objective or a new boss move still needs game code.

## Rules

```js
// What a level may ask for. max is the most of that thing one objective can hold.
export const GOALS={kill:{max:30},beacon:{max:5},hunt:{max:1},relic:{max:3},escort:{max:1},defend:{max:60},smash:{max:5},flee:{max:1},order:{max:5},waves:{max:5}};
export const SMASH={grave:3,cage:4,nest:8,banner:5}; // hits needed to break each
export const FINALES={elite:1,smash:1};
export const THEMES=['village','crypt','forest','frost','water','ash'];
```

## Chapter 1

```js
// Chapter 1. One entry per stage, in play order. See README.md in this folder.
export default {name:'The Waking Dead',levels:[
  {id:'ashfall',name:'Ashfall Village',power:-.6,
   road:[[0,4],[2,-14],[10,-26],[8,-42],[-6,-52],[-10,-68],[-2,-80],[8,-94],[2,-112]],theme:'village',floor:0x3a4a34,
   guide:{name:'Elder Mira',model:'mage'},
   hi:['The dead walked into Ashfall last night. Our well is all that keeps this village alive.','Hold them off it, bring old Bram home, and clear the road behind him.'],
   goals:[['defend',20,'Defend the village well','well'],['escort',1,'Lead Old Bram to safety'],['kill',10,'Drive off the night walkers']],
   mobs:[0,0,1,4],finale:{type:'elite',name:'the Grave Caller',elites:[['Grave Caller',4]]},
   escort:{name:'Old Bram',thanks:'Seventy years in Ashfall and nobody ever walked me home. <b>Thank you.</b>'},
   hint:'Stay near the well and let them come to you. A dash or a wide swing clears a crowd.',
   lore:'"The night the Ember broke, every hearth in the valley went cold at once."',
   choice:['A farmer is trapped in his burning shed.','Pull him out','Grab the strongbox'],
   thanks:['Rescued farmer','barbarian','My shed is gone, but I am not. Take these, you have earned them.'],
   reward:{item:['a',0],gold:30},unlock:{boss:1}},
  {id:'graveyard',name:'The Old Graveyard',power:-.4,
   road:[[0,4],[-12,-10],[-10,-28],[6,-38],[14,-52],[2,-66],[-14,-74],[-12,-92],[0,-112]],theme:'crypt',floor:0x34304a,
   guide:{name:'Gravedigger Tam',model:'barbarian'},
   hi:['Thirty years I have buried them, and they have stayed buried. Until now.','Smash the open graves or they will never stop climbing out.'],
   goals:[['smash',3,'Break the open graves','grave'],['beacon',3,'Light the grave lamps'],['kill',12,'Put the walkers back to rest']],
   mobs:[0,1,4,4],finale:{type:'elite',name:'the Bone Twins',elites:[['Rattle',4],['Clatter',5]]},
   hint:'Attack a grave until it breaks. It keeps raising the dead while you stand near it.',
   lore:'"Tam buried the first king of this valley. He says the second would not stay still."',
   choice:['A mourner begs you to guard her family tomb.','Guard the tomb','Open the tomb'],
   thanks:['Grateful mourner','hooded','They can sleep now. So, perhaps, can I.'],
   reward:{item:['t',0],gold:35}},
  {id:'ossuary',name:'Ossuary Stairs',power:-.2,
   road:[[0,4],[14,-8],[8,-26],[-10,-32],[-18,-50],[-6,-62],[12,-70],[14,-90],[0,-114]],theme:'crypt',floor:0x2e2a40,
   guide:{name:'Sister Wren',model:'hooded'},
   hi:['The crypt below is locked three times over, and the keys went missing with their keepers.','Find the keys. Whatever guards the bottom of these stairs will not wait for ever.'],
   goals:[['relic',3,'Find the three ossuary keys'],['kill',12,'Clear the stairs'],['hunt',1,'Hunt down the Key Keeper']],
   elite:'Key Keeper',mobs:[0,1,2,4],finale:{type:'elite',name:'the Bone Warden',elites:[['Bone Warden',2]]},
   hint:'The keys lie in side clearings. Follow the white beams of light.',
   lore:'"The Warden was once a knight who swore to guard the shard. He is still keeping the oath."',
   choice:['A trapped grave robber calls from behind a grate.','Free him','Take his loot sack'],
   thanks:['Grave robber','ranger','I am retiring. Today. Possibly to a village with no basement.'],
   reward:{item:['w',1],gold:40},unlock:{boss:2}},
  {id:'crypt',epithet:'Warden of the First Shard',name:'The Sunken Crypt',power:0,
   road:[[0,4],[0,-16],[15,-28],[16,-46],[-2,-56],[-17,-68],[-12,-88],[4,-98],[2,-124]],theme:'crypt',floor:0x3b3352,
   guide:{name:'Elder Mira',model:'mage'},
   hi:['The Ember that warms our valley was broken into five shards.','Something below the crypt holds the first. Thin out the dead and it will show itself.'],
   goals:[['kill',8,'Put the restless dead to rest'],['beacon',3,'Light the crypt braziers'],['hunt',1,'Hunt the Crypt Keeper']],
   elite:'Crypt Keeper',mobs:[0,1,4,4],boss:'Gravemaw',
   hint:'Dead things wait in the clearings along the road. Walk up to draw them out, and use abilities on groups.',
   lore:'"The Ember was not stolen. It was given away, one shard at a time."',
   choice:['A wounded villager calls out near a supply cart.','Help the villager','Loot the cart'],
   thanks:['Wounded villager','hooded','Thank you, kind stranger. Take these potions. I was saving them for a worse day, and this was it.'],
   reward:{item:['a',1],gold:50},
   talk:[['boss','Another warm one. The last who came down here are still on the shelves.'],
    ['guide','Gravemaw! The shard under your ribs belongs to the valley.'],
    ['boss','Belongs? A king put it here. He said the dead would keep it safer than the living.'],
    ['guide','{name}, he is slow to fall and quick to call for help. Do not let them surround you.']]}
]};
```

## Chapter 2

```js
// Chapter 2. One entry per stage, in play order. See README.md in this folder.
export default {name:'Lanterns in the Green',levels:[
  {id:'whisper',name:'Whisperwood Edge',power:.25,
   road:[[0,4],[-10,-12],[-4,-28],[12,-36],[18,-52],[6,-66],[-12,-72],[-16,-92],[-2,-114]],theme:'forest',floor:0x284430,
   guide:{name:'Scout Perrin',model:'ranger'},
   hi:['My signal lanterns went out one by one last night, and something carried them off.','Find them and hang them again, or my scouts will never find their way home.'],
   goals:[['relic',3,'Recover the lanterns'],['beacon',3,'Hang the lanterns on their posts'],['kill',12,'Drive back the thorn pack']],
   mobs:[0,1,3,5],finale:{type:'elite',name:'the Thorn Alpha',elites:[['Thorn Alpha',5]]},
   hint:'Each lantern sits in a small clearing just off the road. Look for the white beams.',
   lore:'"The wood was quiet until the second shard sank into its roots. Now the roots walk."',
   choice:['A scout hangs tangled in a thorn bush.','Cut her down','Search the pack she dropped'],
   thanks:['Tangled scout','ranger','I have been upside down since dawn. The wood looked better that way, honestly.'],
   reward:{item:['a',1],gold:70}},
  {id:'hollow',name:'Thorn Hollow',power:.5,
   road:[[0,4],[12,-10],[16,-28],[0,-36],[-18,-44],[-16,-64],[4,-70],[10,-92],[-4,-116]],theme:'forest',floor:0x1f3a2a,
   guide:{name:'Warden Ysolde',model:'rogue'},
   hi:['Three of my scouts are caged in the hollow. The thorns are saving them for later.','Break them out, get the wounded one home, and burn whatever is hatching down there.'],
   goals:[['smash',3,'Free the caged scouts','cage'],['escort',1,'Lead the wounded scout out'],['kill',12,'Cut down the hatchlings']],
   mobs:[0,1,1,3,5],finale:{type:'smash',name:'the Brood Nest',kind:'nest'},
   escort:{name:'Wounded scout',thanks:'I counted the eggs while I was in there. I stopped at sixty. <b>Thank you.</b>'},
   hint:'Attack cages and nests until they break. The nest keeps hatching, so hit it first and often.',
   lore:'"Where a shard rests too long, things are born that have no mothers."',
   choice:['A merchant\'s cart sits abandoned among the webs, its owner calling from a tree.','Help him down','Empty the cart'],
   thanks:['Treed merchant','hooded','I owe you my life and roughly half a cart of turnips.'],
   reward:{item:['t',1],gold:80},unlock:{boss:3}},
  {id:'burning',name:'The Burning Grove',power:.75,
   road:[[0,4],[-14,-10],[-12,-30],[4,-40],[16,-52],[12,-72],[-6,-80],[-10,-100],[6,-120]],theme:'ash',floor:0x4a2a1c,
   guide:{name:'Scout Perrin',model:'ranger'},
   hi:['Raiders set the grove alight to drive the beast out. The wind is bringing the fire this way.','Hold the stream, clear the path, then run. Do not stop to admire it.'],
   goals:[['defend',22,'Hold the stream crossing'],['kill',14,'Clear the path of cinder hounds'],['flee',1,'Outrun the fire to the far side','fire']],
   mobs:[0,1,5,8],finale:{type:'elite',name:'the Ember Stalker',elites:[['Ember Stalker',8]]},
   hint:'When the fire starts, keep moving toward the green light. Fight only what is in your way.',
   lore:'"Mother Cinder did not start fires. She was the valley\'s hearth keeper, once."',
   choice:['A deer is pinned under a fallen branch.','Lift the branch','Grab the raider satchel nearby'],
   thanks:['The freed deer',null,'The deer stares at you for a long moment, then leaves without a word. Rude, but fair.'],
   reward:{item:['w',2],gold:90}},
  {id:'moss',epithet:'Hearth Keeper Turned to Ash',name:'Mosswood Ruins',power:1,
   road:[[0,4],[-14,-12],[-18,-32],[-2,-42],[16,-50],[20,-72],[2,-82],[-14,-96],[-6,-124]],theme:'forest',floor:0x2f4a38,
   guide:{name:'Scout Perrin',model:'ranger'},
   hi:['The shrine at the heart of these ruins has been broken apart.','Bring back its three stones and I can light the path to the beast.'],
   goals:[['relic',3,'Recover the shrine stones'],['escort',1,'Lead the lost scout to safety'],['defend',25,'Hold the old shrine']],
   mobs:[0,1,2,3,5,5],boss:'Mother Cinder',bossMoves:['Quake','Frenzy'],
   hint:'Each shrine stone sits in a small clearing just off the road. Look for the white beams.',
   lore:'"Perrin\'s lanterns once guided the King home from war."',
   choice:['A wolf is caught in a raider snare.','Free the wolf','Take the snare bait'],
   thanks:['The freed wolf',null,'The wolf sniffs your hand, decides you are not lunch, and trots off. High praise.'],
   reward:{item:['a',2],gold:100},unlock:{boss:4},
   talk:[['boss','You put out my fires and hung up little lamps. Do you know how cold it gets?'],
    ['guide','You burned the wood to keep yourself warm, Cinder. Give the shard back.'],
    ['boss','He gave it to me. The King. Keep it warm, he said, until I call for it.'],
    ['guide','{name}, watch the ground when she casts. And do not let her brood pile up.']]}
]};
```

## Chapter 3

```js
// Chapter 3. One entry per stage, in play order. See README.md in this folder.
export default {name:'The Frozen Road',levels:[
  {id:'ford',name:'Raider\'s Ford',power:1.25,
   road:[[0,4],[10,-12],[20,-24],[8,-38],[-12,-42],[-18,-62],[-2,-74],[14,-86],[4,-112]],theme:'frost',floor:0x3a4c60,
   guide:{name:'Captain Hollis',model:'knight'},
   hi:['Raiders took the ford at dawn, and every cart to the mountains goes through it.','Take it back, hold it, and bring me their captain\'s axe.'],
   goals:[['kill',14,'Clear the raider pickets'],['defend',25,'Hold the ford crossing'],['hunt',1,'Silence the Horn Blower']],
   elite:'Horn Blower',mobs:[0,1,3,6],finale:{type:'elite',name:'the Raider Captain',elites:[['Raider Captain',6]]},
   hint:'Stay inside the ring at the crossing. Use your widest ability when they bunch up.',
   lore:'"The raiders did not come for gold. Someone promised them a warm winter."',
   choice:['A raider cook throws down his ladle and begs for mercy.','Let him go','Empty the war chest'],
   thanks:['Raider cook','barbarian','I only made soup. Mostly bad soup. Thank you all the same.'],
   reward:{item:['a',2],gold:120}},
  {id:'forge',name:'Brannoc\'s Forge',power:1.5,
   road:[[0,4],[-12,-8],[-16,-28],[-2,-38],[14,-42],[20,-62],[6,-76],[-10,-84],[-4,-112]],theme:'frost',floor:0x4a3c44,
   guide:{name:'Smith Brannoc',model:'barbarian'},
   hi:['I made a crown once. Now I want to make something to undo it.','I need star iron from the slopes, and nobody touching my forge while it is hot.'],
   goals:[['relic',3,'Gather the star iron'],['defend',30,'Defend the forge while it heats'],['kill',14,'Clear the slopes']],
   mobs:[0,1,2,3,6],boss:'Ironhide',
   hint:'The ore lies in side clearings. Ironhide charges in a straight line, so step aside, not back.',
   lore:'"Ironhide was Brannoc\'s apprentice. He wanted armour nothing could pierce, and got it."',
   choice:['A miner is stuck behind a rockfall.','Dig him out','Take his ore cart'],
   thanks:['Trapped miner','barbarian','Three days in there. I named all the rocks. Do not ask me to choose a favourite.'],
   reward:{item:['w',2],gold:135}},
  {id:'avalanche',name:'Avalanche Trail',power:1.75,
   road:[[0,4],[14,-10],[10,-30],[-8,-36],[-20,-52],[-8,-68],[12,-74],[16,-94],[0,-118]],theme:'frost',floor:0x50687e,
   guide:{name:'Guide Ketta',model:'ranger'},
   hi:['The high trail is the only way round the pass, and the snow above it is in a mood.','Light the markers, clear the trail, and when you hear it, run.'],
   goals:[['beacon',3,'Light the trail markers'],['kill',14,'Clear the trail'],['flee',1,'Outrun the avalanche','snow']],
   mobs:[0,1,3,6],finale:{type:'elite',name:'the Frost Brute',elites:[['Frost Brute',6]]},
   hint:'When the snow starts, keep moving toward the green light. Being caught slows you down.',
   lore:'"The mountain was silent for a hundred years. Then the third shard woke under the ice."',
   choice:['A mountain goat is wedged between two rocks.','Free the goat','Take the pack frozen beside it'],
   thanks:['The freed goat',null,'The goat bleats, headbutts your shin by way of thanks, and climbs out of sight.'],
   reward:{item:['t',2],gold:150}},
  {id:'frost',epithet:'Huntress of the Kept Summer',name:'Frostgate Pass',power:2,
   road:[[0,4],[12,-10],[-10,-28],[-14,-48],[10,-58],[14,-78],[-8,-88],[-10,-108],[8,-128]],theme:'frost',floor:0x40566e,
   guide:{name:'Smith Brannoc',model:'barbarian'},
   hi:['The pass crawls with raiders.','Break their line and their warlord comes out to meet you.'],
   goals:[['hunt',1,'Take the gate key from the Raider Lieutenant'],['kill',12,'Break the raider line'],['beacon',3,'Light the signal fires']],
   elite:'Raider Lieutenant',mobs:[0,1,2,3,6,6],boss:'Sable Arrow',bossMoves:['Tidal Ring','Charge'],
   hint:'Raiders camp all along the pass. Fight one camp at a time so you are not surrounded.',
   lore:'"Brannoc forged the King\'s crown, and has regretted it ever since."',
   choice:['A raider offers to surrender.','Let him go','Demand his hoard'],
   thanks:['Surrendered raider','barbarian','You are letting me go? Thank you. I will take up something peaceful. Turnips, maybe.'],
   reward:{item:['a',2],gold:170},unlock:{boss:5},
   talk:[['boss','You broke my line, lit my fires and took my key. Rude, but impressive.'],
    ['guide','Sable! You were the valley\'s best hunter. What happened to you?'],
    ['boss','The King pays in summers. Three of them, for one little shard kept cold.'],
    ['guide','{name}, she never stands still for long. Get close while she draws.']]}
]};
```

## Chapter 4

```js
// Chapter 4. One entry per stage, in play order. See README.md in this folder.
export default {name:'What the Water Kept',levels:[
  {id:'market',name:'Flooded Market',power:2.25,
   road:[[0,4],[-10,-14],[-20,-26],[-8,-40],[8,-46],[20,-60],[10,-76],[-8,-84],[-2,-110]],theme:'water',floor:0x24505a,
   guide:{name:'Scholar Ilse',model:'hooded'},
   hi:['My archivist, Pell, went back for the catalogue. Of course he did.','Fish him out of the market, and save whatever journals are still dry.'],
   goals:[['relic',3,'Salvage the floating journals'],['escort',1,'Escort Archivist Pell'],['kill',15,'Drive off the drowned']],
   mobs:[0,1,3,7],finale:{type:'elite',name:'the Tide Keeper',elites:[['Tide Keeper',7]]},
   escort:{name:'Archivist Pell',thanks:'I saved the catalogue. It is mostly pulp now, but it is <b>alphabetical</b> pulp. Thank you.'},
   hint:'Stay close to Pell. He stops if you run too far ahead.',
   lore:'"The water rose in a single night. The fourth shard had been put to sleep beneath it."',
   choice:['A fishwife is trapped on a sinking stall.','Help her across','Take the floating coin box'],
   thanks:['Stranded fishwife','hooded','Bless you. Have these, they were dry when I packed them.'],
   reward:{item:['a',2],gold:185}},
  {id:'causeway',name:'Scholar\'s Causeway',power:2.5,
   road:[[0,4],[16,-10],[14,-30],[-4,-34],[-18,-48],[-16,-68],[2,-76],[12,-92],[0,-118]],theme:'water',floor:0x1c4250,
   guide:{name:'Scholar Ilse',model:'hooded'},
   hi:['The founders locked the causeway with fire. The braziers must be lit in their order.','Watch which flame answers first, then second, and so on. Get it wrong and something notices.'],
   goals:[['kill',15,'Clear the causeway'],['order',4,'Light the braziers in the order they flash'],['defend',30,'Hold the founders\' stone']],
   mobs:[0,1,2,3,7],boss:'The Drowned Knight',
   hint:'Watch the blue flames first. They flash again if you wait or make a mistake.',
   lore:'"The Drowned Knight stayed at his post when the water came. He has not been told he may leave."',
   choice:['A diver is tangled in old netting.','Cut him free','Haul up his salvage'],
   thanks:['Tangled diver','ranger','I went down for treasure and found you instead. Well, found by you. Thank you.'],
   reward:{item:['t',2],gold:200},unlock:{boss:6}},
  {id:'bells',name:'The Bell Tower',power:2.75,
   road:[[0,4],[-16,-8],[-18,-28],[0,-36],[18,-46],[16,-68],[-2,-74],[-14,-90],[0,-116]],theme:'water',floor:0x2a3a58,
   guide:{name:'Scholar Ilse',model:'hooded'},
   hi:['The tower bell wakes the drowned. It also opens the archive door, on the third toll.','Somebody has to stand under it and ring. I nominate you.'],
   goals:[['beacon',4,'Light the tower lamps'],['waves',3,'Survive three tolls of the bell'],['kill',15,'Clear the archive steps']],
   mobs:[0,1,2,3,7],finale:{type:'elite',name:'the Bell Ringer',elites:[['Bell Ringer',7]]},
   hint:'Stay near the bell so you can see them coming. Save your widest ability for each toll.',
   lore:'"He rang the warning as the flood came, and nobody was left to hear it."',
   choice:['The old bell keeper\'s ghost asks you to ring his hours once more.','Ring them for him','Pry the silver from his desk'],
   thanks:['The bell keeper',null,'Twelve soft notes, and the air feels lighter. Somewhere, a shift has finally ended.'],
   reward:{item:['w',3],gold:215}},
  {id:'archive',epithet:'Silent Guardian of the Archive',name:'The Drowned Archive',power:3,
   road:[[0,4],[-4,-20],[-24,-28],[-24,-52],[0,-56],[22,-64],[20,-90],[-2,-96],[0,-128]],theme:'water',floor:0x1f4a55,
   guide:{name:'Scholar Ilse',model:'hooded'},
   hi:['I was wrong to send my students here. Their journals are still inside.','Find five pages. They name the thing that guards the shard.'],
   goals:[['relic',3,'Find the drowned pages'],['defend',30,'Guard the reading stone'],['hunt',1,'Slay the Ink Warden']],
   elite:'Ink Warden',mobs:[0,1,2,3,7,7],boss:'Nyx the Unseen',bossMoves:['Arrow Rain','Blade Storm'],
   hint:'The pages lie in side clearings beside the road. Follow the white beams of light.',
   lore:'"The fifth shard does not rest in a vault. It beats inside him."',
   choice:['A sealed archive chest hums with power.','Leave it sealed','Break the seal'],
   thanks:['The sealed archive',null,'The humming softens to a sigh. Somewhere, a librarian rests easier.'],
   reward:{item:['a',3],gold:230},unlock:{boss:7},
   talk:[['boss','Such a noisy reader. I have been watching you turn pages for an hour.'],
    ['guide','Nyx. You were the archive\'s own guardian. My students trusted you.'],
    ['boss','And they are still here. Quiet, safe, and never going to lose anything again.'],
    ['guide','{name}, when you see two of her, watch your back.']]}
]};
```

## Chapter 5

```js
// Chapter 5. One entry per stage, in play order. See README.md in this folder.
export default {name:'Crown of Ash',levels:[
  {id:'cinder',name:'Cinder Fields',power:3.25,
   road:[[0,4],[-8,-14],[6,-26],[20,-36],[16,-54],[-2,-60],[-18,-72],[-10,-90],[2,-114]],theme:'ash',floor:0x4a2620,
   guide:{name:'Captain Hollis',model:'knight'},
   hi:['The King\'s army is camped across the fields. His banners keep them on their feet long after they should fall.','Tear the banners down first. Then we can talk about winning.'],
   goals:[['smash',3,'Tear down the war banners','banner'],['beacon',3,'Set fire to the siege stores'],['kill',16,'Break the King\'s line']],
   mobs:[0,1,2,3,8],finale:{type:'elite',name:'the Ash Champion',elites:[['Ash Champion',8]]},
   hint:'Enemies near a standing banner heal. Bring the banner down before you fight them.',
   lore:'"His soldiers were farmers once. He paid them in warmth and called it loyalty."',
   choice:['A young soldier drops his spear and asks to go home.','Send him home','Take the paymaster\'s chest'],
   thanks:['Young soldier','knight','My mother has a farm two valleys over. I intend to be very boring there.'],
   reward:{item:['a',3],gold:240}},
  {id:'keep',name:'The Traitor\'s Keep',power:3.5,
   road:[[0,4],[12,-10],[12,-30],[-6,-36],[-18,-52],[-6,-66],[14,-70],[16,-90],[0,-116]],theme:'ash',floor:0x3a2430,
   guide:{name:'Warden Ysolde',model:'rogue'},
   hi:['A royal guard who refused an order is rotting in the keep below Vexra.','He knows the way through the King\'s gate. Get him out in one piece.'],
   goals:[['kill',16,'Break into the keep'],['smash',1,'Break open the guard\'s cell','cage'],['escort',1,'Get the guard out']],
   mobs:[0,1,2,3,7,8],boss:'Vexra the Hollow',
   escort:{name:'Guard Aldous',thanks:'The gate has a weak hinge on the left. Also, I have not eaten since autumn. <b>Thank you.</b>'},
   hint:'Vexra drains life when she is close. Keep your distance while she heals.',
   lore:'"Vexra was the King\'s physician. She kept him alive by taking a little from everyone else."',
   choice:['Another prisoner calls from a dark cell.','Free her too','Search the warden\'s strongroom'],
   thanks:['Freed prisoner','hooded','I was in for saying the King looked unwell. I stand by it.'],
   reward:{item:['t',3],gold:260},unlock:{boss:8}},
  {id:'gate',name:'Gate of Embers',power:3.75,
   road:[[0,4],[-14,-12],[-8,-30],[12,-34],[18,-54],[2,-64],[-16,-70],[-12,-92],[0,-118]],theme:'ash',floor:0x602c22,
   guide:{name:'Elder Mira',model:'mage'},
   hi:['The gate will not open while the old guardians\' echoes stand behind it.','You beat them once, one at a time, and well rested. Do it again.'],
   goals:[['defend',35,'Hold the gatehouse'],['beacon',4,'Light the four shard fires'],['hunt',1,'Fell the Gate Warden']],
   elite:'Gate Warden',mobs:[0,1,2,3,6,7,8],boss:['Gravemaw','Mother Cinder','Sable Arrow'],
   hint:'Three guardians come one after another. You catch your breath between them, so save a potion for the last.',
   lore:'"A shard remembers the hand that guarded it. Take the shard, and the echo comes looking."',
   choice:['The shade of a fallen scout asks you to carry her letter home.','Carry the letter','Take the offering left at her marker'],
   thanks:['The scout\'s shade',null,'She nods once and fades, lighter than she arrived.'],
   reward:{item:['w',3],gold:280},unlock:{boss:9}},
  {id:'throne',epithet:'Keeper of the Fifth Shard',name:'Throne of Ash',power:4,
   road:[[0,4],[18,-8],[18,-32],[-4,-36],[-20,-52],[-4,-70],[20,-78],[10,-102],[0,-132]],theme:'ash',floor:0x553028,
   guide:{name:'Elder Mira',model:'mage'},
   hi:['This is the last shard. The Ashen King will not give it up.','Cut through his guard. I will hold the gate.'],
   goals:[['escort',1,'Escort the Ember bearer'],['beacon',4,'Kindle the royal braziers'],['hunt',1,'Defeat the Royal Champion']],
   elite:'Royal Champion',mobs:[0,1,2,3,8,8],boss:'The Ashen King',
   escort:{name:'Ember bearer',thanks:'We made it. <b>Thank you.</b> The Ember is safe, and so, remarkably, am I.'},
   hint:'The royal guard holds every bend. Drink a potion early and visit the Smithy.',
   lore:'"He was a good king, until he feared the dark more than he loved his people."',
   choice:['A royal guard begs you to spare his post.','Spare him','Seize the armoury'],
   thanks:['Royal guard','knight','Thank you. Truth is, I never liked him either.'],
   reward:{item:['a',3],gold:300},
   // [speaker, line]: 'boss' or 'guide'; {name} is the hero. The boss cannot be hurt until the talk ends.
   talk:[['boss','So. A little flame walks into my hall, carrying four of my pieces.'],
    ['guide','They were never yours alone. The Ember warmed every hearth in the valley, my king.'],
    ['boss','And who guarded it when the dark came? I did. Alone.'],
    ['guide','You feared the dark more than you loved us. So you shut the light inside your own chest.'],
    ['boss','Inside me it is safe. Out there it is spent, squandered and blown out.'],
    ['guide','Fire that is never shared only burns whoever holds it. Look at yourself.'],
    ['boss','I see a king made whole. Grave, cinder, arrow and shadow: every shard remembers its guardian, and they all answer to me.'],
    ['guide','{name}, I cannot fight him. You can. Every shard you carry has already chosen you.'],
    ['boss','Then come, {name}. Bring me my pieces.']]}
]};
```
