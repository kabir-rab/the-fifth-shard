# The Fifth Shard: ideas and plan

Nothing here is built or promised yet. It records ideas discussed, so they are not lost.
What the game does today is in [SPEC.md](SPEC.md).

## Android and Apple store apps (not started)
Today the game installs from the browser on both. For the app stores, wrap the same game with Capacitor, so there is one codebase and no rewrite.
1. Pack every game file inside the app, so it runs offline from the first launch.
2. Landscape only, notches, the Android Back button, camera permission for QR scanning, and no install prompts.
3. Keep saves in the phone's own storage. Web players bring theirs across with Export and Import.
4. Test speed, sound, co-op and QR on real phones.
5. Release Android first, then iPhone. Keep the web version: store updates wait for review.

Needed from the stores (checked December 2026, check again before starting):
- **Google Play:** $25 once. A new personal account needs a closed test with at least 12 testers for 14 days before release.
- **Apple:** $99 a year, and a Mac or cloud Mac to build. Review can reject an app that feels like a website, so add phone touches such as vibration and Game Center.

First step when picked up: an Android test build installed straight onto a phone, which needs no account or fee.

### To prepare for the stores
Facts and sizes checked January 2027; check again before submitting.

**Accounts**
- [ ] Google Play developer account ($25 once, ID check) and Apple Developer Program ($99 a year). Personal accounts show your legal name.
- [ ] A support email that can be public, and the EU trader declaration (Apple asks for it even if you skip the EU).
- [ ] A Mac or cloud Mac for the iPhone build.

**Decide once**
- [ ] Store name (30 characters at most): check "The Fifth Shard" is free in both stores.
- [ ] App ID, for example `com.kabirrab.fifthshard`. It cannot be changed later.
- [ ] Price (free or paid), countries, and the age group it is for. Aiming at under-13s brings stricter rules.

**Legal and forms**
- [ ] Privacy policy on a public page, linked from both listings and inside the app. It must cover: saves kept on the phone; camera used only to scan QR codes; co-op using outside servers (PeerJS, Metered relay, Google and Cloudflare STUN), which see players' IP addresses; no ads or tracking.
- [ ] Support page with a way to contact you.
- [ ] Google data safety form and Apple app privacy answers, matching the policy.
- [ ] Age rating questionnaire in both (fantasy violence).
- [ ] Credits screen in the app: KayKit art and the code libraries with their licences.

**Store text**
- [ ] Short description (Google, 80 characters) and subtitle (Apple, 30 characters).
- [ ] Full description (4,000 characters at most) and "What's new".
- [ ] Apple keywords (100 characters) and promotional text (170).

**Pictures and video**
- [ ] App icon: 512 x 512 for Google, 1024 x 1024 for Apple.
- [ ] Google feature graphic, 1024 x 500.
- [ ] Landscape screenshots from real phones: at least 2 for Google; iPhone and iPad 13-inch sets for Apple (up to 10 each). Suggested shots: a boss fight, co-op with four, hero pick, pets, Endless World.
- [ ] A 30-second gameplay clip (trailer and store preview).

**Testing and release**
- [ ] At least 12 testers for Google's 14-day closed test. Invite more than 12 in case some drop out.
- [ ] TestFlight testers for iPhone.
- [ ] A note for Apple's reviewer: how to try co-op with one phone, and what makes it more than a website.

**Getting found**
- [ ] A landing page with screenshots, the clip, both store badges and a press kit (logo, pictures, short text).
- [ ] Game sites: itch.io first; web portals such as CrazyGames or Poki if their rules suit.
- [ ] Communities: Reddit (r/WebGames, r/playmygame, r/AndroidGaming, r/iosgaming), reading each one's self-promotion rules.
- [ ] Short videos on YouTube Shorts and TikTok; a Product Hunt launch.
- [ ] Ask small mobile-game reviewers and YouTubers to try it.
- [ ] Google Play pre-registration and Apple pre-orders, to collect interest before release.

### Store achievements: Google Play Games and Apple Game Center (not started)
The web game cannot award these; they need the store apps above. Its own achievements stay as they are, on the web and in the apps. Open choices below are left undecided until this is picked up. Limits checked January 2027; check again before starting.

**One list for both stores**
- [ ] To be decided: which of the game's achievements to mirror, and which steps of the ones that keep growing. Apple allows 100 achievements, 100 points each and 1,000 points in total; Google allows more (400, and 2,000 points, in fives from 5 to 200), so one list inside Apple's limits serves both.
- [ ] Have at least 10, with 4 that anyone can earn in the first hour (Google's Level Up programme, which is optional).
- [ ] A unique name, a description and a picture for each. Apple also asks for separate wording before and after it is earned. To be decided: which stay hidden.
- [ ] Never rename an ID after release.

**Set up**
- [ ] Google: a Play Games Services entry in Play Console, the achievements listed there, and the sign-in settings for the Android app.
- [ ] Apple: turn on Game Center for the app and list the achievements in App Store Connect. They are reviewed with the app.

**Build**
- [ ] One plugin for both (try the community `capacitor-game-connect`; check it works with the current Capacitor first).
- [ ] One place in the game that reports an unlock or progress to the store, doing nothing on the web.
- [ ] Send achievements already earned the first time a player signs in.
- [ ] Play the game fully when the player is signed out or offline, and send what was earned later.
- [ ] To be decided: how four heroes share one store account.
- [ ] Add it to the privacy policy and the store data forms.

**Test**
- [ ] Android: tester accounts on a real phone. iPhone: TestFlight with a sandbox Game Center account.

## Next expansion: the Sky Isles (not started)
Working title. A new story on flying islands, with flying mounts, possibly dragons. The background and the opening are in [the background story](docs/story/BACKGROUND.md).

**Story**
- [ ] New chapters that follow the ending of the valley story, on the same hero, level, gear and bag.
- [ ] New guides, foes and bosses, with an opening and an ending film.
- [ ] Decide when it opens (proposed: once the valley story is finished).

**Flying mounts (dragons)**
- [ ] Earn the first dragon in the story; more through bosses or achievements.
- [ ] Flying between islands, with take-off and landing places.
- [ ] Decide: can you fight while mounted, do mounts level up, and are they looks only or do they add abilities?
- [ ] Decide how mounts work beside pets, and in co-op (one dragon each).

**The islands**
- [ ] New map type: separate islands with gaps, bridges and falls, and new scenery.
- [ ] Dragon and island art, free to use like the current art, or made for the game.
- [ ] Check speed on low-end phones, and load the expansion only when it is played, to keep the first download small.

**Telling the background story in the game**
- [x] A story book on the story map, with pages that unlock as stages are cleared (v4.49.0).
- [ ] An opening film for a new hero.

## Hero slots for story mode (built in v4.40.0)
Four heroes, each with their own level, gear, story progress and Endless World run. From v4.42.0 they also have their own Survival and co-op records, and you pick one for those modes. Details are in [SPEC.md](SPEC.md).
Possible later: a shared stash to pass gear between heroes.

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
