# The Fifth Shard: developer guide

**Version 4.49.3.** For players, see [README.md](README.md). For the full design and rules, see [SPEC.md](SPEC.md).

## Stack

| Part | Used for |
|---|---|
| Vite 5 and `vite-plugin-pwa` | Build, service worker and web manifest |
| React 18 | Loading screen and static markup only |
| Plain JavaScript modules | The game, its screens and its rules |
| three.js 0.128 | 3D |
| PeerJS 1.5 | Co-op, peer to peer |
| `qrcode` 1.5 | Join codes and share cards |
| `jsqr` 1.4 | Reading QR codes where the browser can't, such as on iPhone |
| Sora and Unbounded (`@fontsource`) | Fonts, bundled for offline use |

There is no backend. All progress is in the browser's `localStorage`.

## Run it

Needs Node.js 22 (the version the deploy uses).

```bash
npm install
npm run dev       # development server
npm run build     # checks, then a production build in dist/
npm run preview   # serve the build
```

Opening `index.html` from disk does not work; use one of the servers above. You do not need to build before pushing to GitHub.

To test on a phone, run `npm run dev -- --host` and open the shown address on the same network. Installation, offline play, camera scanning and co-op need HTTPS, so test those on the deployed site.

## Publish

1. In the repository, set **Settings → Pages → Source** to **GitHub Actions**.
2. Push to `main`, or run the **Deploy** workflow by hand from the Actions tab.

`.github/workflows/deploy.yml` installs, builds and publishes `dist/`. A failed check stops the publish. `tests.yml` runs the tests and publishes nothing.

## Layout

```
src/
  main.jsx, App.jsx     start-up, loading screen, static markup
  net.js, seal.js       connection settings and the relay key
  update.js             update check on the loading screen
  styles.css            shared styles (each screen also has its own in ui/)
  game/
    game.js             simulation, networking, screen flow, main loop
    data.js             version, heroes, mobs, bosses, maps, storage helpers
    survival.js         perks, difficulties, special waves, daily challenge
    world.js, wilds.js  Endless World: map generator and rules (pure), its land (3D)
    sets.js, setgear.js class sets: rules (pure) and their look (3D)
    items.js, inventory.js   item data, bag rules (pure)
    craft.js            forge, enchant and refine rules (pure)
    puzzles.js          stone puzzle rules (pure)
    achievements.js, crests.js   achievement, title and cape rules, cape crests
    tasks.js            daily tasks and the heroes they win (pure)
    progress.js         this device's counts and unlocks
    roster.js           the four hero slots and their saves
    records.js          survival records and the install button
    card.js, backup.js  share card encoding, export and import
    avatar.js, looks.js the chosen look and the choices for it
    stalls.js, pet.js, petmind.js, petswap.js   stalls and companions
    story.js, quest.js, campaign.js, king.js, tutorial.js, arena.js
    settings.js, help.js     Settings and How to play
    render.js, models.js, scenery.js, assets.js, headgear.js, regalia.js, mapart.js   drawing
    audio.js, emotes.js, bubbles.js, icons.js
  story/                the story as data (see its README)
  ui/                   one .js and .css per screen
docs/story/             reading copies of the story book and background
public/                 icons, models, cards, help pictures, relay.json, seal.html, audio/
scripts/                build checks
tests/                  browser tests (see tests/README.md)
```

## How it fits together

- `game.js` holds the authoritative state `G`. `update(dt)` advances it and `snapshot()` makes `V`, which the drawing and HUD read.
- Solo and host run the simulation. A co-op client only sends input and draws the snapshots it receives.
- One-off effects (sound, messages, damage numbers) travel as events in `G.ev`.
- React renders the markup once. The game then changes the DOM directly, so do not add React state for game screens.
- Draw screens that can redraw with `morph` (`src/ui/morph.js`), not `innerHTML`. Give list items an id or `data-` key, mark a tabbed area with `data-anim`, and mark script-filled boxes with `data-keep`.
- The build is strict ES modules. An undeclared variable throws at run time, so test the built game, not only the source.

## Checks and tests

`npm run check` runs the 14 scripts in `scripts/`, and `npm run build` runs it first, so a failed check stops a release. `npm test` runs the browser tests, which use a stand-in for 3D, so play the changed parts by hand before merging.

The tools you need, setup, every check and test, and how to add one are in **[tests/README.md](tests/README.md)**.

## Common changes

- **Version:** update `VER` in `src/game/data.js`, `version` in `package.json` and `package-lock.json`, the SPEC.md header, both READMEs and `tests/browser/joined.js`. The menu shows `VER`.
- **Add a stage or chapter:** see [src/story/README.md](src/story/README.md). Never change a released level `id`, because saves use it.
- **Sounds:** drop MP3 files in `public/audio/` (names in `public/audio/README.txt`) to replace the synthesised ones.
- **Scenery:** add the model under `public/models/scenery/<pack>/` and its name to `src/game/props.json`.
- **Saved data:** keys start with `ew_`. Older saves must keep loading (see `migrate` in `src/story/index.js` and `adopt` in `src/game/inventory.js`).
- **Hero records:** each hero in `ew_heroes` may have `rec`: `{runs,waves,foes,bosses,elites,chests,revives,best,maps}` (Survival and co-op, counted from v4.42.0). See `record` and `addRecord` in `src/game/roster.js`.
- **Card code:** `d[9]` lists the player's characters: `[[name,class,face[6],level,stage,done,best,waves,foes,bosses,runs]]`.

## Co-op connection

Phones first try to connect directly, using public STUN servers. Some Wi-Fi and most mobile networks block this, so they need a relay (TURN) server.

1. Make a free account at [Metered Open Relay](https://www.metered.ca/tools/openrelay/).
2. In the dashboard, create a TURN credential, show its **API key** and note your domain (`yourname.metered.live`).
3. Open `seal.html` on your live site (`https://<you>.github.io/<repo>/seal.html`), enter both and copy the result.
4. Paste it over the contents of `public/relay.json`, then commit.

**Security:** the key is scrambled, not secret. The game has to be able to open it, so a determined person can too. Use a credential made only for this game, and never the account's **Secret key**. Without a relay, the lobby shows **Direct only**.

`relay.json` may instead hold a ready list: `{ "iceServers": [ ... ] }`.

## Licences

Code: [MIT](LICENSE). QR reading: [jsQR](https://github.com/cozmo/jsQR), Apache 2.0. Models: KayKit packs, CC0 (licence files are beside them in `public/models/`).

Ideas not yet built are in [ROADMAP.md](ROADMAP.md).
