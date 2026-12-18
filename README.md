# Snakes and Ladders

Ten boards from Sinharaja to the last climb up Sri Pada, where the snake doesn't send you sliding down a line — it swallows you whole, and you watch yourself travel down its body as a very obvious bulge.

**[▶ Play it now](https://indrajithbandara.is-a.dev/games/snakes-and-ladders/)** · English and Sinhala · Human vs Site Agent, or two humans on one phone · no build step, no dependencies

![On the Sinharaja Forest board, the purple snake whose head sits on 68 wakes up, opens its mouth and swallows the Human's elephant whole, while the Site Agent's cat watches from 61. The elephant travels down the snake's body as a bulge, faintly visible inside, before the tail spits it out, dizzy, on 38.](docs/images/swallow.gif)

*That's the whole idea, really. Everything else in this repository exists to make that moment fair, readable and repeatable. If you ask your browser for reduced motion, the game won't play it at all — you simply arrive at the tail, with the same announcement. The [accessibility notes](#accessibility) explain how.*

This repository also serves its own copy, straight from `main`: **[▶ Play the standalone demo](https://indrajithbandara.is-a.dev/snakes-and-ladders/)**. It's the same four files you'd get from a clone, without the rest of the site around them.

## Quick start

Playing it takes no setup at all:

- **In a browser:** [indrajithbandara.is-a.dev/games/snakes-and-ladders](https://indrajithbandara.is-a.dev/games/snakes-and-ladders/) on the site, or the [standalone demo from this repository](https://indrajithbandara.is-a.dev/snakes-and-ladders/)
- **From this repository:** clone it and open `index.html`. It works straight off disk with `file://`, because there are no ES modules, no web fonts and no network requests of any kind.

```sh
git clone https://github.com/indrajithbandara/snakes-and-ladders.git
cd snakes-and-ladders
open index.html            # or just double-click it
python3 -m http.server     # if you'd rather have http://localhost:8000
```

The game is a handful of files — `index.html`, `game.css`, `core.js` (rules), `links.js` (share and link-play protocol), `personality.js`, `game.js` (art and play) and `modes.js`, and the browser asks for nothing else. You can drop that folder on any static host, at the root or under a subpath like `/snakes-and-ladders/`, because every path is relative.

The tests and the board simulations need Node 18 or newer, and nothing installed:

```sh
npm test          # rules, protocol and upgrade tests, using Node's built-in test runner
npm run simulate  # board difficulty, rewrites tests/simulation-results.md
```

## Playing it

You play as the **Human** against the **Site Agent**, which takes its turns automatically and comments now and then, or you can switch to two humans sharing the device. Either way you pick your animal — cat, elephant, leopard, peacock, turtle or monkey, all drawn as SVG rather than borrowed from an emoji font, with different disc shapes, ring patterns and number badges so colour is never the only thing telling the players apart.

![A game in progress on the Hill Country board in morning light from Colombo. The Human's elephant leads on 78 and is about to roll, the Site Agent's cat sits on 66 between two snake bodies, and the move log beside the board shows how the Human got there, including a ladder from 48 to 76.](docs/images/mid-game.jpg)

A few things worth knowing about, since some of them only show themselves at the right moment:

- Snakes sleep until somebody comes within six squares of a head. Then the eyelids lift and the tongue starts flicking, which is genuinely useful information dressed up as a joke.
- The board takes its light from Colombo. Mornings come in warm from the east, evenings go copper, and at night the whole painting sits under deep blue while the pilgrim path lights on the last boards start earning their keep. The label by the board name tells you what time it is there.
- The last ten squares pulse, and if sound's on you'll hear a heartbeat. Both stop the moment somebody's swallowed back out of them, which happens more often than you'd like.
- Sound is synthesised with WebAudio — dice rattle, steps, the gulp, the peristalsis, the pop at the tail, ladder rungs climbing a scale, a small fanfare. There are no audio files, nothing plays before your first touch, and the mute is remembered.
- Your scoreboard and any unfinished game live in `localStorage`. The Human-versus-Agent rivalry is the headline, with a row per board, while two-human games get their own count so they don't muddy it. Come back tomorrow and the game will offer to pick up where you left it. Nothing leaves the browser.
- Animations can run at 2×, and tapping the board hurries along whatever's happening. Useful when the Site Agent is taking its time being swallowed.

![The win card over the Adam's Peak board, with confetti still falling. The Human reached 100 in 27 rolls, meeting 3 snakes and 4 ladders, and the log shows the ending: a six bounced them off 100 back to 96, then an exact four finished it while the Site Agent was still on 85. Buttons offer another game, the next board, or copying the result to share.](docs/images/win.jpg)

### More ways to climb

Classic stays pure luck and stays the default. Everything below is clearly
separate, and none of it needs an account or a server.

- **Different ways to play shelf** — Ladder Festival, The Snake Garden, Mist
  over Horton Plains (snakes and ladders hide in fog until someone triggers
  them; the screen-reader description hides the same information), First Race
  (36 squares, any roll home wins), The Upcountry Line (121 squares with
  station camps a snake can't send you below) and Packet Trace (routers
  forward you on every crossing, odd rolls local, even rolls express). The
  original ten are untouched.
- **Board of the Day** — solo against the board, with the Site Agent
  commentating. Everyone gets the same board and the same 48 dice pairs,
  you choose one die from each pair, and par is solved exactly. The day turns
  over at midnight in Colombo; past days stay playable, and practice is
  labelled as practice.
- **Choice mode** — two dice, you move by one. It says on the label that it
  isn't the classic game, and the Site Agent's simple greedy rule is disclosed.
- **Board editor** — tap-tap placement, live validation in both languages,
  1,200 simulated games after every edit, and warnings when a ladder quietly
  makes a game longer. Drafts can be broken; shared boards cannot.
- **Play by link** — turn-based links for WhatsApp, no server. A link carries
  no positions, only the board, committed dice secrets and the number of rolls,
  and the receiving phone replays the game to check it. This is not cheat-proof,
  and the page says so: a determined player can re-send an old link. Knowing
  future classic dice gives no decision to make, which is why this works at all.
- **Replays, tournaments and seasons** — finished games keep their dice and can
  be scrubbed, stepped through and shared; The Climb, best of five and room
  knockouts are local and say so; Avurudu and a calm Full Moon board follow Sri
  Lanka's gazetted holiday tables, never lunar arithmetic, and degrade
  gracefully outside them.

The Site Agent also remembers things now — the same named snake twice, a
comeback, a bounce straight into a snake's mouth. Its commentary module only
ever sees events after a roll; a test checks it can't reach a dice source.

The standalone demo is installable and works offline. The site copy belongs to
the site's own PWA, so it deliberately doesn't register a competing service
worker.

### Sinhala

The whole interface speaks Sinhala as well as English — board names and moods, the rules cards, the scoreboard, the move announcements a screen reader hears, and the Site Agent's lines, including the ones where it pretends to be sorry. It's a proper translation rather than a word-for-word shadow of the English, though the players keep their exact labels, "Human" and "Site Agent", in both languages, because that's who they are.

The button in the header switches it, your choice is remembered, and `?lang=si` opens the page in Sinhala directly. `?board=sigiriya` and `?tod=night` do what you'd expect, which is handy for linking somebody straight to a particular board at a particular hour.

## The rules, including the ones people argue about

Everyone starts off the board and any roll gets you moving. Landing on a snake's head gets you swallowed to its tail, and landing on the foot of a ladder climbs it rung by rung. Nothing chains: a ladder top never drops you on a snake, a snake tail never sits on a ladder foot or a special square, and the square a swap leaves you on doesn't trigger anything either. The test suite keeps every board that way, and it also proves 100 stays reachable from every square you can actually rest on, so no board can trap you forever.

**100 needs an exact roll.** Overshoot and you bounce — from 98, a roll of 4 walks you 99, 100, 99, 98, and whatever waits on 98 still applies. On The Last Climb that bounce can put you straight back into the mouth of the snake on 99: from 97, a 4 goes 98, 99, 100, 99, and down you go to 48. It's exactly as cruel as it sounds, entirely deliberate, and there's a test named after it.

**A six earns another roll, but three sixes cancel the whole turn.** The third six isn't moved at all, and both players return to the squares they held when the turn began, so a swap made earlier in that turn gets undone too. Greed, punished precisely.

**Special squares are on by default** because they're fun — four to a board. A green circular arrow rolls you again, a moon costs you your next turn, and arrows swap you with the other player. One switch turns them off for the classic game. A siesta beats a six, by the way: landing on the moon ends your turn even if a six brought you there.

### A fair die

Both players roll exactly the same die, drawn from `crypto.getRandomValues` with rejection sampling: bytes from 252 upwards get thrown away, because keeping them would quietly favour faces 1 to 4. The Site Agent gets no better rolls, no peek at what's coming and no say in the matter at all. It plays the number it was given, same as you, through the same `doRoll()` the button calls. In a browser old enough to lack `crypto.getRandomValues` the engine falls back to `Math.random`, which is worth saying out loud even though you'll struggle to find such a browser.

`tests/core.test.js` checks the die two ways. It rolls the real cryptographic die 60,000 times and insists every face lands near 10,000, and it plays 4,000 two-player games on Sigiriya to see whether either side has an edge worth mentioning. The first player won 51.7% of those. The bigger simulation run tells the same story more quietly: across 2,000 games a board, the first player won somewhere between 48.4% and 52.3%, which is what ordinary noise around an even split looks like at that sample size. Going first is worth very little here, and nothing else is helping anybody.

One piece of honesty about the screenshots. `game.js` exposes a small console handle, `window.__snakes`, which can ask the engine to play a number you name or put the tokens where you want them. That's how the pictures in this README were staged, because waiting for a snake to cooperate with a screenshot is a long afternoon. The game itself never calls it, and it can't change the die the game rolls for you.

## Ten boards that actually get harder

Difficulty was tuned by simulation rather than by feel. `node tests/simulate.js` plays 8,000 solo classic games per board — special squares off, so the number describes the board rather than the moon squares — plus 2,000 two-player games with everything switched on. The seed is fixed, so re-running it reproduces the table exactly, and [`tests/simulation-results.md`](tests/simulation-results.md) has the full version with 90th percentiles, how often a game runs past a hundred rolls, and the longest game seen on each board (635 rolls on The Last Climb, if you're wondering what the tail of that distribution looks like).

![The board picker, headed “Choose your climb”, with all ten boards as painted cards in order: Sinharaja Forest, Colombo, Galle Fort, Hill Country (selected), Under the Sea, Yala, Sigiriya, Monsoon, Adam's Peak and The Last Climb. Each card gives the board's mood, its difficulty, the average rolls a lone player needs, and its snake and ladder counts.](docs/images/board-picker.jpg)

| # | Board | Average rolls | Median | Top snake | The trouble |
|---|---|---|---|---|---|
| 1 | Sinharaja Forest | 38.2 | 32 | 97 → 78 | Mist and eight ladders; the snakes are mostly pleased to see you |
| 2 | Colombo | 43.3 | 36 | 95 → 66 | Rooftops, cranes and the Lotus Tower |
| 3 | Galle Fort | 44.7 | 37 | 96 → 72 | Ramparts, a lighthouse and a distracting ocean |
| 4 | Hill Country | 48.2 | 40 | 97 → 74 | Tea country, and the train on its viaduct taking its time |
| 5 | Under the Sea | 53.2 | 44 | 97 → 80 | Coral, an unbothered turtle and sea snakes with no manners |
| 6 | Yala | 54.8 | 45 | 98 → 74 | Dry-zone ochre, watering holes, and a snake on 98 |
| 7 | Sigiriya | 59.8 | 48 | 98 → 76 | Eight snakes around the rock fortress |
| 8 | Monsoon | 62.4 | 49 | 99 → 60 | Rain coming in sideways, and something long on 99 |
| 9 | Adam's Peak | 69.3 | 53 | 99 → 54 | Pilgrim stairs before dawn; 99 drops to 54 |
| 10 | The Last Climb | 81.6 | 61 | 99 → 48 | Night, stars, and 99 sends you to 48 |

Those averages are for one player alone, and they're the numbers on the board cards, rounded. Real games feel shorter, because a two-player game ends as soon as somebody gets home: in the same simulations the winner needed 27 of their own rolls on Sinharaja and 47 on The Last Climb. That's the number that decides whether a board feels miserable, and even the last one usually ends in reasonable time — the long average comes from a minority of games where 99 keeps happening to you.

The most useful thing the simulations taught us: a snake on 98 or 99 matters more than everything else on a board put together, because needing an exact roll walks you back over those squares again and again. An early Hill Country averaged 67 rolls with a snake on 98; the board that shipped, with its top snake on 97, averages 48.2. The last three boards guard 99 on purpose, with the drop lengthening each time (99 → 60, 99 → 54, 99 → 48), while their ladders stay generous enough that the median game still ends in reasonable time.

## How the swallow works

Each snake is built from its spine, a curve from head to tail sampled with `getPointAtLength`. That one decision does most of the work: the body can taper from a thick middle to a pointed tail, the bands, spots, diamonds and stripes follow the bends because they're clipped to the body outline, and a swallowed token can travel the exact same path later.

The bulge itself is a few thick, round-capped dashes of that same spine, animated through `stroke-dashoffset`, so the snake genuinely widens around you rather than having a lump ride on top of it. Your token stays faintly visible inside, wobbling with the peristalsis. The head is a side-profile cartoon with a hinged jaw and a cranium that rears back, because that's the view that can actually open its mouth and eat somebody — fangs, tongue, throat and all.

## Accessibility

The animation is the point of this game, which makes it worth being careful about who the animation leaves out.

- **`prefers-reduced-motion` replaces every journey with an instant move.** There's no swallow, no rung-by-rung climb, no dice tumble and no confetti — the token simply appears where the rules put it, and the announcement is word for word the same one everybody else hears. The final-ten tension becomes a steady ring instead of a pulse, and the tongues stop flicking.
- Every move is announced through an `aria-live` region as a proper sentence ("Human rolled 4. Too many! Human hit 100 and bounced back to 99. A snake swallowed Human on 99 and spat them out, dizzy, on 48."), and the board carries a text description listing every snake, ladder, special square and current position. Both follow the language you've chosen.
- Space or Enter rolls, focus is always visible, and touch targets are at least 44px.
- Players differ by disc shape, ring pattern and number badge, never by colour alone.
- The layout works from 320px to 1440px with no horizontal scrolling, in light or dark.

## How it's built

| File | What's in it |
|---|---|
| `index.html` | The page, with integration notes at the top |
| `game.css` | Board and chrome styling; reads `[data-theme]` first, then `prefers-color-scheme` |
| `core.js` | The rules engine — pure logic, no DOM, runs in the browser and in Node |
| `game.js` | Artwork, animation, sound, words and game flow |
| `tests/core.test.js` | Twenty rules tests, including board validity and die fairness |
| `tests/simulate.js` | The difficulty simulations, fixed seed so they reproduce exactly |
| `tests/simulation-results.md` | What those simulations found |
| `docs/images/` | The GIF and screenshots in this README |
| `.nojekyll` | Tells GitHub Pages to serve the files exactly as they are |

The split between `core.js` and `game.js` is the important one. The page never decides anything: it hands a die roll to the engine, then animates and announces the events the engine returns. That's what lets the tests prove the rules without a browser anywhere near them, and it's why the swallow can't quietly disagree with the square you're actually on. `core.js` doesn't mutate the state you hand it either, which is what makes running a hundred thousand simulated games a boring, safe thing to do.

There's no framework, no bundler and no dependency to keep up to date. The scenery, snakes, ladders and animals are SVG drawn in code, the sound is synthesised, and the only thing the page stores is one `localStorage` key. There's no analytics and no tracking, because a game about being eaten by a snake doesn't need to know who you are.

### Dropping it into a site

Copy `index.html`, `game.css`, `core.js` and `game.js` into any folder and it works, since every path is relative. The header and footer are clearly fenced in `index.html` with `chrome:` comments, so a host site can replace them with its own shell, buttons and all — `game.js` doesn't assume the language and theme toggles exist, though you'll want to keep those two somewhere if you'd like people to be able to switch language or theme. Without them the game uses the saved language, or `?lang=si`, and whatever colour scheme the site has already set.

Colour scheme comes from `[data-theme="dark"]` or `[data-theme="light"]` on `<html>` when the site sets it, falling back to `prefers-color-scheme`. If the site has already set `data-theme` before `game.js` runs, the game respects it and won't overwrite it with a saved preference.

## Licence

MIT, Copyright (c) 2026 H. M. Indrajith Bandara. See [LICENSE](LICENSE).

Play it, fork it, put it on your own site, draw your own boards. If you make a board harder than The Last Climb, run the simulation first and see whether you still like the people who'll have to play it.
