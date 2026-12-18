"use strict";
/*
 * Board simulations. `node tests/simulate.js [games]`
 *
 * Each board gets thousands of solo classic games (specials off, so the
 * number describes the board rather than the moon squares) plus a run of
 * two-player games with everything switched on. The solo average is the
 * difficulty number printed on the board cards; a real two-player game
 * is shorter, because it ends when the first player gets home.
 *
 * The seed is fixed, so re-running this reproduces the table exactly.
 * Tuning note worth keeping: a snake on 98 or 99 dominates everything
 * else, because the exact-roll bounce dance walks you over those squares
 * again and again. Early drafts with a 98 snake averaged 67 rolls on a
 * board that was supposed to be the fourth easiest.
 */
const fs = require("node:fs");
const path = require("node:path");
const C = require("../core.js");

const GAMES = Number(process.argv[2] || 8000);
const DUO = 2000;

function percentile(sorted, p) {
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
}

const rows = [];
C.BOARDS.forEach((board, i) => {
  const rnd = C.seededRandom(20261217 + i * 1009);
  const rolls = [];
  let snakes = 0, ladders = 0;
  for (let g = 0; g < GAMES; g++) {
    const r = C.simulateSoloGame(board.id, rnd);
    if (!r.finished) throw new Error(`${board.name}: a game hit the roll cap`);
    rolls.push(r.rolls); snakes += r.snakes; ladders += r.ladders;
  }
  rolls.sort((a, b) => a - b);

  const rnd2 = C.seededRandom(777000 + i * 313);
  let duoRolls = 0, firstWins = 0, winnerRolls = 0;
  for (let g = 0; g < DUO; g++) {
    let state = C.createGame({ boardId: board.id, specials: true });
    while (state.winner === null) state = C.applyRoll(state, C.rollDie(rnd2)).state;
    duoRolls += state.totalRolls;
    winnerRolls += state.players[state.winner].rolls;
    if (state.winner === 0) firstWins++;
  }

  rows.push({
    n: i + 1, name: board.name,
    snakes: Object.keys(board.snakes).length,
    ladders: Object.keys(board.ladders).length,
    top: Math.max(...Object.keys(board.snakes).map(Number)),
    avg: rolls.reduce((a, b) => a + b, 0) / GAMES,
    median: percentile(rolls, 0.5),
    p90: percentile(rolls, 0.9),
    over100: rolls.filter((r) => r > 100).length / GAMES * 100,
    min: rolls[0], max: rolls[rolls.length - 1],
    snakeHits: snakes / GAMES, ladderHits: ladders / GAMES,
    duo: duoRolls / DUO, winner: winnerRolls / DUO, first: firstWins / DUO * 100
  });
});

const head = "| # | Board | Snakes | Ladders | Top snake | Avg rolls | Median | 90th % | Over 100 rolls | Snakes met | Winner's rolls (2P) | First player wins |";
const sep = "|---|---|---|---|---|---|---|---|---|---|---|---|";
const lines = rows.map((r) =>
  `| ${r.n} | ${r.name} | ${r.snakes} | ${r.ladders} | ${r.top} | **${r.avg.toFixed(1)}** | ${r.median} | ${r.p90} | ${r.over100.toFixed(1)}% | ${r.snakeHits.toFixed(1)} | ${r.winner.toFixed(0)} of ${r.duo.toFixed(0)} total | ${r.first.toFixed(1)}% |`);

const out = `# Board simulation results

${GAMES.toLocaleString("en-GB")} solo classic games per board (special squares off), plus ${DUO.toLocaleString("en-GB")} two-player games with specials on. Fixed seed, so \`node tests/simulate.js\` reproduces this table exactly.

Solo averages are the difficulty numbers on the board cards. Real games feel shorter than the solo average suggests, because a two-player game ends as soon as somebody gets home: the second-to-last column shows how many rolls the winner needed, out of the total both players threw. That's the number that decides whether a board feels miserable, and even on The Last Climb the winner is typically home in under fifty of their own rolls. The last column is the fair-die check: across 2,000 games a board the first player wins somewhere between about 48% and 52%, which is what ordinary noise around an even split looks like at this sample size — going first is worth very little here, and nothing else is helping either side.

${head}
${sep}
${lines.join("\n")}

Shortest and longest solo games seen: ${rows.map((r) => `${r.name} ${r.min}–${r.max}`).join("; ")}.

The ramp was tuned, not guessed. A snake on 98 or 99 turns out to matter more than everything else on a board put together, because needing an exact roll for 100 walks you back over those squares again and again. An early Hill Country with a snake on 98 averaged 67 rolls; the board that shipped, with its top snake on 97, averages 48.2. The last three boards guard 99 on purpose, with the drop getting longer each time (99→60, 99→54, 99→48), and their ladders stay generous enough that the median game still ends in reasonable time.
`;

fs.writeFileSync(path.join(__dirname, "simulation-results.md"), out);
console.log(out);
