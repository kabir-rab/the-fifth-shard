# Tests

There are two kinds, and neither needs a server or an internet connection once the tools are installed.

| Kind | Where | What it does | Time |
|---|---|---|---|
| Checks (14) | `scripts/check-*.mjs` | Test the rules and data in plain Node. Every build runs them | Seconds |
| Browser tests (51) | `tests/browser/*.js` | Play the game's screens in headless Chromium | About 17 minutes |

## Tools you need

| Tool | Version | Used for |
|---|---|---|
| Node.js and npm | 22 | Everything |
| `npm install` | from `package.json` | The game's packages, including `esbuild` (comes with Vite) |
| Playwright with Chromium | 1.63 | Driving the browser |
| `sh`, GNU `sed`, GNU `timeout` | any recent | The two runner scripts |
| Python 3 | 3.8 or newer | One step of the test build |

**Linux** has the shell tools already. **Windows:** use WSL (Ubuntu). **macOS:** the built-in `sed` and `timeout` will not work, so run `brew install coreutils gnu-sed` and put both `gnubin` folders first on your `PATH`, as Homebrew describes when it installs them.

## Set up once

```bash
git clone https://github.com/kabir-rab/the-fifth-shard.git
cd the-fifth-shard
npm install
npm install --no-save playwright@1.63.0
npx playwright install --with-deps chromium
```

Running `npm install` again removes Playwright, because it was not saved. Run the fourth line again if that happens.

## Run them

```bash
npm run check                     # the checks
node scripts/check-roster.mjs     # one check
npm test                          # every browser test
sh tests/run.sh inv coop          # only these browser tests
```

Each test prints `ok` or `FAIL`. Its full output is in `tests/.out/out_NAME.txt`, beside any screenshots it took.

Some tests (ach, all, av, coop, film, inv, inv2, inv3, join, smooth, v10) print what they saw as well as any crash. The runner fails them on a crash or a page error, but a wrong value needs a person to read the output file.

## On GitHub

The **Tests** workflow (`.github/workflows/tests.yml`) runs both kinds on every `v*` branch, on pull requests to `main`, and by hand from the Actions tab. If it fails, download the `test-output` file from the run. It does not publish anything.

## How the browser tests work

`tests/build.sh` copies the game into `tests/.out`, bundles it with `esbuild` into one script and adds a few hooks on `window.__t` (`start`, `menu`, `hero`, `G` and others). `tests/run.sh` then runs each test there.

- `tests/page/stub.js` stands in for the 3D engine, and tests that need co-op stand in for the network. The QR writer is replaced by a blank picture.
- `tests/page/*.html` is a copy of the markup in `src/App.jsx`. Update it when that markup changes.

So the tests cover screens and rules. They do **not** cover how anything looks in 3D, sound, speed, QR scanning, real phones or real co-op: play those by hand.

## Add a test

1. Create `tests/browser/NAME.js`. Start with a `//` line saying what it covers. `sharegame.js` is a short example.
2. Print `ok ...` or `FAIL ...` for each thing checked, and end with `console.log('errors', errs)` listing page errors.
3. Add `NAME` to the `ALL` list in `tests/run.sh`, and a row below.

A new check goes in `scripts/check-NAME.mjs`, and in the `check` line of `package.json`.

## If something fails

| You see | Try |
|---|---|
| `esbuild not found` | `npm install` |
| `Cannot find module 'playwright'` | The Playwright lines under Set up once |
| `Executable doesn't exist` | `npx playwright install chromium` |
| `sed: ... invalid command code` | You are using macOS `sed`: see Tools you need |
| A test times out once | Run it again on its own. A busy machine can make timed steps slow |

## The checks

| Script | Checks |
|---|---|
| `check-achievements.mjs` | Goals must come in order and titles must be reachable. |
| `check-crests.mjs` | Every cape has its own crest. |
| `check-forge.mjs` | Refining dust at the Rune Forge, one set at a time or all of one kind at once. |
| `check-inventory.mjs` | The bag must never lose or copy an item by mistake. |
| `check-items.mjs` | Every item model, its data and its texture must be where it is asked for, and repainting must change only the chosen pixels. |
| `check-layout.mjs` | Nothing on a story road may stand on top of anything else. |
| `check-levels.mjs` | A stage that is broken or half written stops the release. |
| `check-pets.mjs` | Pets notice the right things, and never say too much. |
| `check-petswap.mjs` | A pet can only be changed out of a fight, and only twice a stage. |
| `check-puzzles.mjs` | No stage may be given a puzzle without an answer. |
| `check-roster.mjs` | Hero slots: the old save moves into the first slot, four at most, each with its own saves |
| `check-sets.mjs` | Class sets drop, wear and survive the bag's automatic tidying as they should. |
| `check-tasks.mjs` | The daily tasks, the run of 15 days and the heroes it wins behave as agreed. |
| `check-world.mjs` | Every Endless World map must be walkable from the village to the boss. |

## The browser tests

| Name | Covers |
|---|---|
| `ach` | Achievements, titles and capes, starting as a player from an older version |
| `all` | Story: every stage at every quest step, checking each one loads and draws without errors |
| `av` | Main menu and Player screen: the first share offers the profile once, and the layout |
| `ending` | The film when the Ashen King falls, and the ending message for Normal, Heroic and each last choice |
| `unlock` | Beating a stage's boss shows the Unlocked pop-up once the stage-clear banner has gone |
| `guest` | A co-op guest over a slow line: the Paragon switching roles, picked reward cards staying away, Second Wind |
| `book` | The story book: its button, cover, contents, locked pages, page turning and closing, on two phone sizes |
| `bosscore` | A boss core in co-op: one each, never twice, and it waits for everyone |
| `bosshero` | The eight bosses as heroes: locked and won in the picker and profile, playable in story and survival, abilities, save and continue, and nothing counted as one of the classes they borrow from |
| `capes` | Six capes, each with its own crest |
| `charscreen` | The character screen: one window for Hero and Pet, a header that stays, and changing pet |
| `coop` | The joiner forges at the stall during a vendor round |
| `creator` | The hero creator: every choice fits and can be tapped, and nothing is saved before Save |
| `dailyui` | The daily tasks screen, from the menu and drawn from hand-made data at small landscape sizes |
| `ench` | Enchanting at the Rune Forge: worn gear says it is enchanted, and the screens fit |
| `exit` | Exit on the "Close The Fifth Shard?" prompt: stops, explains, and can be undone |
| `film` | The boss cutscene at the end of each chapter plays through |
| `gettip` | The browser offers the install after the menu is already up |
| `helm` | The fourth gear slot: a helmet on the character screen, in the bag and at the forge |
| `helptut` | How to play: six topics down the side with pictures, and the tutorial button always there |
| `heroes` | Hero slots: the old save becomes the first hero; four slots, each with its own story; icons; delete; looks |
| `hud` | The health panel keeps its width, sits small in the corner; the pencil clears the cards |
| `inv` | The bag in a story: pick up, auto equip, stack, and speak to a vendor |
| `inv2` | The bag for a friend in co-op (builds on join.js) |
| `inv3` | Vendors: buy an upgrade, open by key and close with Escape |
| `join` | Co-op with two pretend phones: a stand-in connection library relays messages between two pages |
| `joined` | The maps, the class sets and the achievements working together |
| `journey` | A hero is needed for survival and co-op; hero and class are picked together; records stay with the hero |
| `leave` | Leaving: the co-op alias, joining by code and what each player is told |
| `locks` | Every locked choice shows a padlock, explains how to win it and changes nothing |
| `master` | The Master of All reward: how old and new saves are marked, and the Know-It-Owl |
| `menuart` | Main menu: card pictures, the Daily button and its count of tasks left |
| `mimic` | Grabby the Mimic and the Endless World achievements |
| `name` | A new player is asked for a name once, then creates a hero |
| `owl` | The Know-It-Owl has a body of its own, and is carried like the other pets |
| `perks` | The ten seconds to pick a perk: the countdown, the marked card, the flash, and foes frozen |
| `petlive` | Pets behave as if alive: what they say and do as you walk about |
| `pets` | Pets: locked and won states, then a story with a pet where each stall can be opened |
| `petswap` | Changing pet in a run: out of a fight only, twice a stage, saved with the run, and decided by the host in co-op |
| `pettalk` | Pet talk: with auto talk off, the pet stays quiet |
| `pz` | Every stage's puzzle, played only through the buttons; walking over things changes nothing |
| `refine` | The Refine dust tab: Refine all on each row, on landscape phones and for a friend in co-op |
| `save` | Moving your save: export from Settings, bad files refused, restore on a new device |
| `screens` | The Player screen (you) and the Character screen (one hero) are separate, and the names go where they should |
| `sets` | Class sets: drops picked up, what each bonus does in a fight, and what the bag and character screen say |
| `shapes` | One shape for menus: every visible button, field and card has slanted corners; a short list stays round or square |
| `sharegame` | The share button on the main menu: its link follows the page's address, with QR, share sheet, copy and Back |
| `smooth` | Redraws keep the screen in place instead of flashing or replaying animations |
| `tut` | The tutorial page, the puzzle and dust lessons, the stalls and a story puzzle |
| `v10` | Locked rewards in the class and pet pickers, and swiping the story chapters |
| `world` | The Endless World: map after map with patrols, puzzles, checkpoints that shut, a boss gate, falling and coming back |
