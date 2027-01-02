# The story, as data

Each `chapter-N.js` file is one chapter: a name and its stages in play order. `index.js` lists the chapters.

Also here: `book.js` is the words of the in-game story book and which stages open each page, `ending.js` the ending film and message, `places.js` where things sit on a road, and `rules.js` the objective types.
For reading rather than coding, see [the story book](../../docs/story/STORYBOOK.md) and [the background story](../../docs/story/BACKGROUND.md).
**Changed the book's words or pictures?** Update `docs/story/` to match: it is a copy and does not update itself.

**Add a stage:** copy a level object, give it a new `id`, and change what you need.
**Add a chapter or a new book:** make a new chapter file and add it to `CHAPTERS` in `index.js`.
**Check your work:** `node scripts/check-levels.mjs`. The GitHub build runs it too, so a broken stage is not published.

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
