# Snakes and Ladders

Ten boards from Sinharaja to the last climb up Sri Pada, played against the Site Agent or shared between two humans on one phone. The snakes here don't send you sliding down a line — they wake up, open their mouths, swallow you whole, and you watch yourself travel down the body as a very obvious bulge before the tail spits you out, dizzy.


It's a standalone web game with no build step and no dependencies. Open `index.html` in a browser, or drop the folder on any static host. It even works straight off disk with `file://`, because there are no ES modules, no web fonts and no network requests of any kind.

## Playing it

You play as the **Human** against the **Site Agent**, which takes its turns automatically and comments now and then, or you can switch to two humans sharing the device. Either way you pick your animal — cat, elephant, leopard, peacock, turtle or monkey, all drawn as SVG rather than borrowed from an emoji font, with different disc shapes, ring patterns and number badges so colour is never the only thing telling the players apart.

A few things worth knowing about, since some of them only show themselves at the right moment:

- Snakes sleep until somebody comes within six squares of a head. Then the eyelids lift and the tongue starts flicking, which is genuinely useful information dressed up as a joke.
- The board takes its light from Colombo. Mornings come in warm from the east, evenings go copper, and at night the whole painting sits under deep blue while the pilgrim path lights on the last boards start earning their keep.
- The last ten squares pulse, and if sound's on you'll hear a heartbeat. Both stop the moment somebody's swallowed back out of them, which happens more often than you'd like.
- Sound is synthesised with WebAudio — dice rattle, steps, the gulp, the peristalsis, the pop at the tail, ladder rungs climbing a scale, a small fanfare. There are no audio files, nothing plays before your first touch, and the mute is remembered.
- Your scoreboard (overall and per board) and any unfinished game live in `localStorage`. Come back tomorrow and the game will offer to pick up where you left it. Nothing leaves the browser.
- The whole interface speaks Sinhala as well as English, including the Site Agent's lines. The players keep their exact labels in both languages.

## The rules, including the ones people argue about

Everyone starts off the board and any roll gets you moving. Landing on a snake's head gets you swallowed to its tail, and landing on the foot of a ladder climbs it rung by rung. Nothing chains: a ladder top never drops you on a snake, a snake tail never sits on a ladder foot, and the test suite keeps every board that way.

**100 needs an exact roll.** Overshoot and you bounce — from 98, a roll of 4 walks you 99, 100, 99, 98, and whatever waits on 98 still applies. On The Last Climb that bounce can put you straight back into the mouth of the snake on 99, which is exactly as cruel as it sounds and entirely deliberate.

**A six earns another roll, but three sixes cancel the whole turn.** The third six isn't moved at all, and both players return to the squares they held when the turn began, so a swap made earlier in that turn gets undone too. Greed, punished precisely.

**Special squares are on by default** because they're fun: a green circle rolls you again, a moon costs you your next turn, and arrows swap you with the other player. One switch turns them off for the classic game. A siesta beats a six, by the way — landing on the moon ends your turn even if a six brought you there.

### A fair die

Both players roll exactly the same die, drawn from `crypto.getRandomValues` with rejection sampling so the faces aren't quietly skewed by the modulo. The Site Agent gets no better rolls and no peek at what's coming. `tests/core.test.js` checks this two ways: sixty thousand rolls for face distribution, and thousands of simulated games to confirm the first player keeps only the small edge that going first always gives.

## Ten boards that actually get harder

Difficulty was tuned by simulation rather than by feel. `node tests/simulate.js` plays 8,000 solo classic games per board plus 2,000 two-player games, and [`tests/simulation-results.md`](tests/simulation-results.md) has the full table with medians, 90th percentiles and how often a game runs past a hundred rolls.

| # | Board | Average rolls | The trouble |
|---|---|---|---|
| 1 | Sinharaja Forest | 38 | Mist and eight ladders; the snakes are mostly pleased to see you |
| 2 | Colombo | 43 | Rooftops, cranes and the Lotus Tower |
| 3 | Galle Fort | 45 | Ramparts, a lighthouse and a distracting ocean |
| 4 | Hill Country | 48 | Tea terraces and the train on its viaduct |
| 5 | Under the Sea | 53 | Coral, a turtle and sea snakes with no manners |
| 6 | Yala | 55 | Dry-zone ochre and a snake on 98 |
| 7 | Sigiriya | 60 | Eight snakes around the rock fortress |
| 8 | Monsoon | 62 | Rain coming in sideways, and something long on 99 |
| 9 | Adam's Peak | 69 | Pilgrim stairs before dawn; 99 drops to 54 |
| 10 | The Last Climb | 82 | Night, stars, and 99 sends you to 48 |

The most useful thing the simulations taught us: a snake on 98 or 99 matters more than everything else on a board put together, because needing an exact roll walks you back over those squares again and again. An early Hill Country averaged 67 rolls with a snake on 98, and 47 without it. The last three boards guard 99 on purpose, with the drop lengthening each time, while their ladders stay generous enough that the median game still ends in reasonable time.

## How the swallow works

Each snake is built from its spine, a curve from head to tail sampled with `getPointAtLength`. That one decision does most of the work: the body can taper from a thick middle to a pointed tail, the bands, spots, diamonds and stripes follow the bends because they're clipped to the body outline, and a swallowed token can travel the exact same path later.

The bulge itself is a few thick, round-capped dashes of that same spine, animated through `stroke-dashoffset`, so the snake genuinely widens around you rather than having a lump ride on top of it. Your token stays faintly visible inside, wobbling with the peristalsis. The head is a side-profile cartoon with a hinged jaw and a cranium that rears back, because that's the view that can actually open its mouth and eat somebody — fangs, tongue, throat and all.

## Accessibility

- Space or Enter rolls, focus is always visible, and touch targets are at least 44px.
- Every move is announced through an `aria-live` region as a proper sentence ("Human rolled 4. Too many! Human hit 100 and bounced back to 98."), and the board carries a text description listing every snake, ladder, special square and current position.
- `prefers-reduced-motion` collapses all travel into an instant move with the same announcement. The final-ten tension becomes a steady ring instead of a pulse.
- Players differ by disc shape, ring pattern and number badge, never by colour alone.
- The layout works from 320px to 1440px with no horizontal scrolling, in light or dark.

## Files

| File | What's in it |
|---|---|
| `index.html` | The page, with integration notes at the top |
| `game.css` | Board and chrome styling; reads `[data-theme]` first, then `prefers-color-scheme` |
| `core.js` | The rules engine — pure logic, no DOM, runs in the browser and in Node |
| `game.js` | Artwork, animation, sound, words and game flow |
| `tests/core.test.js` | Twenty rules tests, including board validity and die fairness |
| `tests/simulate.js` | The difficulty simulations, fixed seed so they reproduce exactly |
| `tests/simulation-results.md` | What those simulations found |

The split between `core.js` and `game.js` is the important one. The page never decides anything: it hands a die roll to the engine, then animates and announces the events the engine returns. That's what lets the tests prove the rules without a browser anywhere near them.

```sh
npm test          # rules tests
npm run simulate  # board difficulty, rewrites tests/simulation-results.md
```

Neither needs anything installed; Node's built-in test runner does the work.

## Dropping it into a site

Copy `index.html`, `game.css`, `core.js` and `game.js` into any folder and it works, since every path is relative. The header and footer are clearly fenced in `index.html` with `chrome:` comments, and nothing in `game.js` looks for them, so a host site can replace them with its own shell — though the language and theme buttons live in the header, so keep those two buttons somewhere if you want them.

Colour scheme comes from `[data-theme="dark"]` or `[data-theme="light"]` on `<html>` when the site sets it, falling back to `prefers-color-scheme`. If the site has already set `data-theme` before `game.js` runs, the game respects it and won't overwrite it with a saved preference.

## Licence

MIT, Copyright (c) 2026 H. M. Indrajith Bandara. See [LICENSE](LICENSE).
