# Board simulation results

8,000 solo classic games per board (special squares off), plus 2,000 two-player games with specials on. Fixed seed, so `node tests/simulate.js` reproduces this table exactly.

Solo averages are the difficulty numbers on the board cards. Real games feel shorter than the solo average suggests, because a two-player game ends as soon as somebody gets home: the second-to-last column shows how many rolls the winner needed, out of the total both players threw. That's the number that decides whether a board feels miserable, and even on The Last Climb the winner is typically home in under fifty of their own rolls. The last column is the fair-die check: across 2,000 games a board the first player wins somewhere between about 48% and 52%, which is what ordinary noise around an even split looks like at this sample size — going first is worth very little here, and nothing else is helping either side.

| # | Board | Snakes | Ladders | Top snake | Avg rolls | Median | 90th % | Over 100 rolls | Snakes met | Winner's rolls (2P) | First player wins |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Sinharaja Forest | 7 | 8 | 97 | **38.2** | 32 | 68 | 2.4% | 3.6 | 27 of 52 total | 48.5% |
| 2 | Colombo | 7 | 7 | 95 | **43.3** | 36 | 78 | 4.0% | 3.7 | 30 of 59 total | 50.2% |
| 3 | Galle Fort | 7 | 7 | 96 | **44.7** | 37 | 82 | 5.4% | 4.3 | 30 of 58 total | 51.6% |
| 4 | Hill Country | 7 | 7 | 97 | **48.2** | 40 | 88 | 6.6% | 4.8 | 32 of 63 total | 49.6% |
| 5 | Under the Sea | 7 | 7 | 97 | **53.2** | 44 | 97 | 8.9% | 5.6 | 35 of 68 total | 49.5% |
| 6 | Yala | 7 | 7 | 98 | **54.8** | 45 | 104 | 10.8% | 5.5 | 36 of 71 total | 52.3% |
| 7 | Sigiriya | 8 | 7 | 98 | **59.8** | 48 | 114 | 13.9% | 6.8 | 38 of 75 total | 49.5% |
| 8 | Monsoon | 7 | 7 | 99 | **62.4** | 49 | 122 | 16.2% | 6.5 | 41 of 81 total | 48.4% |
| 9 | Adam's Peak | 7 | 7 | 99 | **69.3** | 53 | 138 | 19.9% | 7.0 | 43 of 86 total | 49.9% |
| 10 | The Last Climb | 8 | 7 | 99 | **81.6** | 61 | 167 | 27.7% | 9.1 | 47 of 93 total | 50.5% |

Shortest and longest solo games seen: Sinharaja Forest 5–239; Colombo 10–240; Galle Fort 5–292; Hill Country 6–265; Under the Sea 7–303; Yala 7–405; Sigiriya 7–401; Monsoon 8–524; Adam's Peak 8–488; The Last Climb 9–635.

The ramp was tuned, not guessed. A snake on 98 or 99 turns out to matter more than everything else on a board put together, because needing an exact roll for 100 walks you back over those squares again and again. An early Hill Country with a snake on 98 averaged 67 rolls; the board that shipped, with its top snake on 97, averages 48.2. The last three boards guard 99 on purpose, with the drop getting longer each time (99→60, 99→54, 99→48), and their ladders stay generous enough that the median game still ends in reasonable time.
