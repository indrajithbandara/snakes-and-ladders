"use strict";
/*
 * Rules tests. Run with `npm test` or `node --test tests/`.
 *
 * These cover the engine only, which is the point: the page animates
 * whatever core.js decides, so if the engine is right the game is right.
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../core.js");

/* Put a game into an exact position without playing forty rolls to get
 * there. turnStart matters for the three-sixes rule, so it's kept honest. */
function gameAt(positions, options) {
  const state = C.createGame(Object.assign({ boardId: "sinharaja" }, options));
  positions.forEach((pos, i) => { state.players[i].pos = pos; });
  state.turnStart = state.players.map((p) => ({ pos: p.pos, skip: p.skip }));
  return state;
}
const types = (events) => events.map((e) => e.type);
const find = (events, type) => events.find((e) => e.type === type);

test("the board snakes back and forth, 1 bottom-left and 100 top-left", () => {
  assert.deepEqual(C.squareToRowCol(1), { row: 0, col: 0 });
  assert.deepEqual(C.squareToRowCol(10), { row: 0, col: 9 });
  assert.deepEqual(C.squareToRowCol(11), { row: 1, col: 9 });
  assert.deepEqual(C.squareToRowCol(20), { row: 1, col: 0 });
  assert.deepEqual(C.squareToRowCol(100), { row: 9, col: 0 });
});

test("any roll gets you onto the board, and turns alternate", () => {
  let { state, events } = C.applyRoll(C.createGame(), 2);
  assert.equal(state.players[0].pos, 2);
  assert.equal(state.current, 1);
  assert.deepEqual(types(events), ["roll", "move", "turn"]);
  ({ state } = C.applyRoll(state, 1));
  assert.equal(state.players[1].pos, 1);
  assert.equal(state.current, 0);
});

test("the engine doesn't mutate the state you hand it", () => {
  const before = gameAt([10, 20]);
  const copy = JSON.stringify(before);
  C.applyRoll(before, 6);
  assert.equal(JSON.stringify(before), copy);
});

test("overshooting 100 bounces back, step by step", () => {
  assert.deepEqual(C.movePath(98, 4), [99, 100, 99, 98]);
  assert.deepEqual(C.movePath(97, 6), [98, 99, 100, 99, 98, 97]);
  assert.deepEqual(C.movePath(99, 1), [100]);
  assert.deepEqual(C.movePath(0, 3), [1, 2, 3]);

  const { state, events } = C.applyRoll(gameAt([98, 40]), 4);
  assert.equal(state.players[0].pos, 98);
  assert.equal(state.winner, null);
  assert.equal(find(events, "move").bounced, true);
});

test("a bounce can land you on a snake, and the snake still eats you", () => {
  /* The Last Climb has the monster on 99. From 97 a roll of 4 goes
   * 98, 99, 100, 99 — straight back into its mouth. */
  const { state, events } = C.applyRoll(gameAt([97, 40], { boardId: "lastclimb" }), 4);
  assert.deepEqual(find(events, "move").path, [98, 99, 100, 99]);
  assert.deepEqual(
    { from: find(events, "snake").from, to: find(events, "snake").to },
    { from: 99, to: 48 }
  );
  assert.equal(state.players[0].pos, 48);
});

test("only an exact roll wins", () => {
  const near = C.applyRoll(gameAt([99, 40], { boardId: "galle" }), 2);
  assert.equal(near.state.winner, null);
  const exact = C.applyRoll(gameAt([94, 40]), 6);
  assert.equal(exact.state.winner, 0);
  assert.equal(exact.state.players[0].pos, 100);
  assert.ok(find(exact.events, "win"));
  assert.throws(() => C.applyRoll(exact.state, 3), /already finished/);
});

test("a six earns another roll", () => {
  const { state, events } = C.applyRoll(gameAt([10, 20]), 6);
  assert.equal(state.players[0].pos, 16);
  assert.equal(state.current, 0, "the turn hasn't passed");
  assert.deepEqual(find(events, "extra"), { type: "extra", player: 0, reason: "six" });
});

test("three sixes cancel the whole turn and send you back to where it began", () => {
  let state = gameAt([10, 20]);
  state = C.applyRoll(state, 6).state;            /* 10 -> 16 */
  state = C.applyRoll(state, 6).state;            /* 16 -> 22 */
  assert.equal(state.players[0].pos, 22);
  const { state: after, events } = C.applyRoll(state, 6);
  assert.ok(find(events, "forfeit"));
  assert.equal(find(events, "move"), undefined, "the third six isn't moved at all");
  assert.equal(after.players[0].pos, 10, "back to the turn-start square");
  assert.equal(after.current, 1, "and the turn passes");
  assert.equal(after.sixesInTurn, 0);
});

test("three sixes also undo a swap made earlier in the same turn", () => {
  /* Sinharaja's swap square is 44. Six from 38 lands on it, trading
   * places with the player on 60; two more sixes must put both back. */
  let state = gameAt([38, 60]);
  state = C.applyRoll(state, 6).state;
  assert.deepEqual(state.players.map((p) => p.pos), [60, 44]);
  state = C.applyRoll(state, 6).state;            /* 60 -> 66 */
  const { state: after, events } = C.applyRoll(state, 6);
  assert.equal(find(events, "forfeit").restored.length, 2);
  assert.deepEqual(after.players.map((p) => p.pos), [38, 60]);
});

test("snakes swallow you to the tail and ladders carry you to the top", () => {
  const board = C.boardById("sinharaja");
  const head = Number(Object.keys(board.snakes)[3]);
  const snake = C.applyRoll(gameAt([head - 3, 0]), 3);
  assert.equal(snake.state.players[0].pos, board.snakes[head]);
  assert.equal(snake.state.players[0].snakes, 1);

  const foot = Number(Object.keys(board.ladders)[2]);
  const ladder = C.applyRoll(gameAt([foot - 2, 0]), 2);
  assert.equal(ladder.state.players[0].pos, board.ladders[foot]);
  assert.equal(ladder.state.players[0].ladders, 1);
});

test("special squares: roll again, siesta, and swapping places", () => {
  /* Sinharaja: 14 and 85 roll again, 60 is a siesta, 44 swaps. */
  const again = C.applyRoll(gameAt([11, 30]), 3);
  assert.equal(find(again.events, "special").kind, "again");
  assert.equal(again.state.current, 0, "you roll again even without a six");

  const miss = C.applyRoll(gameAt([57, 30]), 3);
  assert.equal(miss.state.players[0].skip, 1);
  assert.equal(miss.state.current, 1);
  /* The other player rolls, and the sleeper's turn is consumed and
   * reported rather than silently skipped. */
  const next = C.applyRoll(miss.state, 2);
  assert.deepEqual(find(next.events, "missTurn"), { type: "missTurn", player: 0 });
  assert.equal(next.state.current, 1, "the turn comes straight back");
  assert.equal(next.state.players[0].skip, 0);

  const swap = C.applyRoll(gameAt([41, 77]), 3);
  assert.deepEqual(swap.state.players.map((p) => p.pos), [77, 44]);
  assert.equal(find(swap.events, "special").kind, "swap");
});

test("a siesta beats a six, and a swap never chains", () => {
  /* Colombo's siesta is on 60, and a six from 54 lands squarely on it. */
  const result = C.applyRoll(gameAt([54, 30], { boardId: "colombo" }), 6);
  assert.equal(result.state.players[0].pos, 60);
  assert.equal(result.state.players[0].skip, 1);
  assert.equal(result.state.current, 1, "no extra roll — you're asleep");

  /* Swapping onto a square the other player was resting on can't trigger
   * anything, even when that square is next to trouble. */
  const swap = C.applyRoll(gameAt([41, 14]), 3);
  assert.deepEqual(swap.state.players.map((p) => p.pos), [14, 44]);
  assert.equal(find(swap.events, "extra"), undefined, "14 is a roll-again square, but swaps don't chain");
});

test("classic mode really is classic", () => {
  const { state, events } = C.applyRoll(gameAt([41, 77], { specials: false }), 3);
  assert.equal(state.players[0].pos, 44, "44 is just a square");
  assert.equal(find(events, "special"), undefined);
});

test("the die is fair and rejects nonsense", () => {
  assert.throws(() => C.applyRoll(C.createGame(), 7), /1 to 6/);
  assert.throws(() => C.applyRoll(C.createGame(), 0), /1 to 6/);
  assert.throws(() => C.applyRoll(C.createGame(), 2.5), /1 to 6/);

  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 60000; i++) counts[C.rollDie()]++;
  counts.slice(1).forEach((n, i) => {
    assert.ok(Math.abs(n - 10000) < 700, `face ${i + 1} came up ${n} times in 60000 rolls`);
  });
});

test("every board is valid: no chains, nothing out of range, 100 always reachable", () => {
  assert.equal(C.BOARDS.length, 10);
  for (const board of C.BOARDS) {
    assert.deepEqual(C.validateBoard(board), [], `${board.name} should be valid`);
  }
});

test("the validator actually catches a broken board", () => {
  const broken = JSON.parse(JSON.stringify(C.BOARDS[0]));
  broken.snakes[99] = 44;                 /* tail on a special square */
  broken.ladders[30] = 68;                /* ladder top on a snake head */
  broken.snakes[50] = 68;                 /* a snake that goes up */
  const errors = C.validateBoard(broken).join("\n");
  assert.match(errors, /special square \(chain\)/);
  assert.match(errors, /snake's head \(chain\)/);
  assert.match(errors, /doesn't go downwards/);

  /* A wall of snakes across the last row must fail reachability. */
  const walled = {
    id: "walled", name: "Walled",
    snakes: { 94: 10, 95: 11, 96: 12, 97: 13, 98: 14, 99: 15 },
    ladders: {}, specials: {}
  };
  assert.match(C.validateBoard(walled).join("\n"), /can't be reached|isn't reachable/);
});

test("later boards have longer snakes and a monster near the top", () => {
  const longest = (b) => Math.max(...Object.entries(b.snakes).map(([h, t]) => h - t));
  const topSnake = (b) => Math.max(...Object.keys(b.snakes).map(Number));
  assert.ok(longest(C.BOARDS[9]) > longest(C.BOARDS[0]));
  C.BOARDS.slice(7).forEach((b) => assert.equal(topSnake(b), 99, `${b.name} should guard 99`));
  assert.ok(C.BOARDS[9].snakes[99] <= 50, "the last snake sends you a very long way down");
});

test("simulated difficulty rises across the ten boards", () => {
  /* A smaller run than tests/simulate.js so the suite stays quick, but
   * enough games that the order can't be an accident. */
  const averages = C.BOARDS.map((board, i) => {
    const rnd = C.seededRandom(1000 + i);
    let total = 0;
    const games = 1500;
    for (let g = 0; g < games; g++) {
      const result = C.simulateSoloGame(board.id, rnd);
      assert.ok(result.finished, `${board.name} produced a game that never ended`);
      total += result.rolls;
    }
    return total / games;
  });
  for (let i = 1; i < averages.length; i++) {
    assert.ok(
      averages[i] > averages[i - 1] - 1.5,
      `${C.BOARDS[i].name} (${averages[i].toFixed(1)}) shouldn't be easier than ${C.BOARDS[i - 1].name} (${averages[i - 1].toFixed(1)})`
    );
  }
  assert.ok(averages[0] > 30 && averages[0] < 45, `first board averaged ${averages[0]}`);
  assert.ok(averages[9] > 62 && averages[9] < 92, `last board averaged ${averages[9]}`);
  assert.ok(averages[9] > averages[0] * 1.7, "the climb should be a real climb");
});

test("two-player games always finish, specials and all", () => {
  for (const board of C.BOARDS) {
    const rnd = C.seededRandom(board.id.length * 77 + 5);
    for (let g = 0; g < 120; g++) {
      let state = C.createGame({ boardId: board.id, specials: true });
      while (state.winner === null && state.totalRolls < 4000) {
        state = C.applyRoll(state, C.rollDie(rnd)).state;
        state.players.forEach((p) => assert.ok(p.pos >= 0 && p.pos <= 100));
      }
      assert.notEqual(state.winner, null, `${board.name} game ${g} never ended`);
      assert.equal(state.players[state.winner].pos, 100);
    }
  }
});

test("neither player has an edge worth mentioning", () => {
  /* The first player keeps the tiny advantage every turn-based game
   * gives away, and that's the whole story. This is the test behind
   * the fair-die statement on the page. */
  const rnd = C.seededRandom(20261217);
  let firstWins = 0;
  const games = 4000;
  for (let g = 0; g < games; g++) {
    let state = C.createGame({ boardId: "sigiriya" });
    while (state.winner === null) state = C.applyRoll(state, C.rollDie(rnd)).state;
    if (state.winner === 0) firstWins++;
  }
  const rate = firstWins / games;
  assert.ok(rate > 0.47 && rate < 0.55, `first player won ${(rate * 100).toFixed(1)}% of ${games} games`);
});
