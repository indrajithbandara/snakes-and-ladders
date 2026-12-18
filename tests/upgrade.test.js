"use strict";
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const C=require("../core.js"), L=require("../links.js"), P=require("../personality.js");

test("classic ten are untouched and new boards are valid in their bands",()=>{
  assert.equal(C.BOARDS.length,10);
  assert.deepEqual(C.BOARDS[0].snakes,{17:6,34:12,54:24,68:38,76:46,89:58,97:78});
  assert.equal(C.BOARDS[9].snakes[99],48);
  const expected={"first-race":[9,13],"ladder-festival":[20,27],"snake-garden":[42,55],"packet-trace":[35,45],"upcountry-line":[33,43],"horton-mist":[27,37],"avurudu":[30,41],"poya-moon":[24,33]};
  for(const b of [...C.NEW_BOARDS,...C.SEASONAL_BOARDS]){
    assert.deepEqual(C.validateBoard(b),[],b.id);
    const s=C.simulateBoard(b,{games:2500,seed:20261218,specials:true});
    assert.ok(s.mean>=expected[b.id][0]&&s.mean<=expected[b.id][1],`${b.id} mean ${s.mean}`);
    assert.equal(s.unfinished,0);
  }
});
test("board objects, rolls, clone shape and migration",()=>{
  const custom={id:"x",name:"X",nameSi:"X",themeId:"galle",snakes:{20:5},ladders:{3:22},specials:{}};
  let s=C.createGame({board:custom});
  assert.equal(s.version,2); assert.equal(s.board.id,"x");
  s=C.applyRoll(s,3).state; assert.equal(s.players[0].pos,22); assert.deepEqual(s.rolls,[3]);
  assert.deepEqual(Object.keys(s).sort(),Object.keys(C.createGame()).sort());
  assert.ok(Object.isFrozen(s.board));
  const old=C.migrateState({version:1,boardId:"yala",players:[{pos:4,skip:0}],current:0,totalRolls:1});
  assert.equal(old.rolls,null); assert.equal(old.board.id,"yala");
  assert.equal(C.migrateState({boardId:"nope"}),null);
  assert.equal(C.findBoard("nope"),null);
  assert.throws(()=>C.createGame({boardId:"nope"}),/unknown board/);
});
test("size, camps, routers, fog and currents obey their data",()=>{
  let f=C.createGame({boardId:"first-race"}); f.players[0].pos=34;
  assert.equal(C.applyRoll(f,5).state.winner,0,"any roll home wins for children");
  let u=C.createGame({boardId:"upcountry-line"}); u.players[0].pos=75;
  const ue=C.applyRoll(u,3).events.find(e=>e.type==="snake");
  assert.deepEqual([ue.to,ue.drawnTail,ue.caught],[58,42,true]);
  let g=C.createGame({boardId:"packet-trace"}); g.players[0].pos=22;
  const gr=C.applyRoll(g,4);
  assert.deepEqual(gr.events.find(e=>e.type==="move").path,[23,24],"router met by passing");
  assert.equal(gr.events.find(e=>e.type==="router").to,37);
  let h=C.createGame({boardId:"horton-mist"}); h.players[0].pos=14;
  assert.ok(C.applyRoll(h,3).state.revealed.includes("snake:17"));
  const river={id:"r",name:"R",snakes:{},ladders:{},specials:{},currents:{22:{calm:38,flood:9}},currentPeriodRounds:8};
  let r=C.createGame({board:river,playerCount:1}); r.players[0].pos=20;
  assert.equal(C.applyRoll(r,2).state.players[0].pos,38);
  r.completedTurns=8; assert.equal(C.applyRoll(r,2).state.players[0].pos,9);
  assert.deepEqual(C.squareToRowCol(36,6),{row:5,col:0});
  assert.deepEqual(C.squareToRowCol(121,11),{row:10,col:10});
});
test("daily matches the boards pass and par is solved",()=>{
  const d=C.dailyForDate("2027-04-14");
  assert.equal(d.seedString,"snakes-daily-v1-2027-04-14");
  assert.deepEqual(d.board.snakes,{20:5,27:14,45:23,53:37,70:47,79:50,88:76,96:78});
  assert.equal(d.pairs.length,48); assert.ok(d.par>=11&&d.par<=18);
  assert.ok(d.greedy===null||d.greedy>d.par);
  assert.deepEqual(C.dailyForDate("2027-04-14").pairs,d.pairs);
  assert.equal(d.starsFor(d.par),3); assert.equal(d.starsFor(d.par+8),0);
  for(const date of ["2026-12-18","2027-01-01","2027-06-15","2027-12-31"]){
    const x=C.dailyForDate(date); assert.deepEqual(C.validateBoard(x.board),[]); assert.ok(x.par>=11&&x.par<=18);
  }
  let s=C.createGame({board:d.board,playerCount:1,rules:"daily",specials:false});
  s.players[0].pos=10; const r=C.applyRoll(s,6);
  assert.ok(!r.events.some(e=>e.type==="extra"),"the pair is the roll");
});
test("choice is separate and greedy agent has no future dice",()=>{
  let s=C.createGame({boardId:"sinharaja",rules:"choice"}); s.players[0].pos=14;
  const o=C.choiceOptions(s,[3,6]); assert.equal(o[0].snake,true);
  assert.equal(C.bestChoice(s,[3,6]),6);
  assert.equal(C.createGame().rules,"classic");
});
test("editor validation codes and mathematics warnings",()=>{
  const b={id:"e",name:"E",snakes:{99:44,90:30},ladders:{3:22},specials:{44:"swap"}};
  assert.ok(C.validateBoardCodes(b).some(e=>e.code==="tailOnSpecial"));
  const stats=C.simulateBoard(C.BOARDS[9],{games:800,seed:1,specials:true});
  const w=C.editorWarnings(C.BOARDS[9],stats);
  assert.ok(w.some(x=>x.code==="topSnake"));
  assert.ok(stats.usage.length>0&&stats.shortest>0);
});
test("link codec round-trips boards and replays, rejects tampering",()=>{
  const board={...C.BOARDS[0],id:"custom-1",name:"My board",nameSi:"මගේ පුවරුව"};
  const e=L.encodeBoard(board); assert.ok(e.length<220);
  assert.equal(L.decode("#"+e).board.nameSi,"මගේ පුවරුව");
  const r=L.encodeReplay({board:C.findBoard("upcountry-line"),rolls:[6,2,3,4],names:["A","B"],startAt:2});
  assert.deepEqual(L.decode(r).rolls,[6,2,3,4]); assert.equal(L.decode(r).board.size,121);
  assert.throws(()=>L.decode(e.slice(0,-3)),/cut off|changed/);
  assert.throws(()=>L.decode("#b=!!!"),/no game link/);
  assert.equal(L.sha256Text("abc"),"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
test("link play commit-reveal, turn boundaries and rollback",()=>{
  const hs="11".repeat(16),gs="22".repeat(16);
  const d={gameId:"g1",board:C.BOARDS[0],specials:true,hostName:"Indrajith",hostToken:"elephant",
    commitment:L.commitmentFor(hs),guestName:"Nimal",guestToken:"cat",guestSecret:gs,hostSecret:hs,rollsPlayed:0};
  assert.equal(L.decode(L.encodeInvite(d)).type,"invite");
  assert.equal(L.decode(L.encodeAccept(d)).guestName,"Nimal");
  const seed=L.seedFor(hs,gs),dice=C.diceSequence(seed,50);
  let st=C.createGame({board:d.board}),boundary=null,nonBoundary=null;
  for(let i=0;i<50;i++){const x=C.applyRoll(st,dice[i]);st=x.state;
    if(x.events.some(e=>e.type==="turn"||e.type==="win")){if(boundary===null)boundary=i+1;}
    else if(nonBoundary===null)nonBoundary=i+1;
    if(boundary&&nonBoundary)break;}
  d.rollsPlayed=boundary;
  const decoded=L.decode(L.encodeGame(d));
  assert.equal(decoded.rollsPlayed,boundary);
  assert.deepEqual(L.gameState(decoded).state.players.map(p=>p.pos),C.replayStates(d.board,dice.slice(0,boundary),{specials:true}).final.players.map(p=>p.pos));
  if(nonBoundary)assert.throws(()=>L.decode(L.encodeGame({...d,rollsPlayed:nonBoundary})),/end of a turn/);
  assert.throws(()=>L.decode(L.encodeGame({...d,hostSecret:"33".repeat(16)})),/doesn't match/);
  assert.equal(L.checkProgress({...d,seenRolls:boundary+5},d).reason,"old-link");
  /* Positions are not in the payload by construction. */
  assert.ok(!("players" in decoded)&&!("positions" in decoded));
});
test("replay, highlights and tournaments",()=>{
  const r=C.replayStates(C.BOARDS[0],[3,2,6,1],{specials:true});
  assert.equal(r.states.length,5);
  assert.ok(Array.isArray(C.replayHighlights(r.events)));
  let climb=C.createTournament("climb");
  for(let i=0;i<10;i++)climb=C.recordTournament(climb,0,{rolls:30});
  assert.equal(climb.champion,"Human");
  let five=C.createTournament("bestOfFive",{names:["A","B"]});
  [0,1,0,0].forEach(w=>five=C.recordTournament(five,w,{}));
  assert.equal(five.champion,"A");
  let ko=C.createTournament("knockout",{names:["A","B","C","D"]});
  assert.deepEqual(C.tournamentMatch(ko).names,["A","B"]);
  [0,1,1].forEach(w=>ko=C.recordTournament(ko,w,{}));
  assert.equal(ko.champion,"D");
  assert.throws(()=>C.createTournament("knockout",{names:["A","B"]}),/4 or 8/);
});
test("seasonal gazette table degrades gracefully",()=>{
  assert.equal(C.seasonForDate("2027-05-19").name,"Vesak");
  assert.equal(C.seasonForDate("2027-04-14").kind,"avurudu");
  assert.equal(C.seasonForDate("2026-12-23").name,"Unduvap");
  assert.equal(C.seasonForDate("2035-05-19"),null,"never guess an observance");
  assert.ok(C.SEASONAL_DATES.otherFestivals["2027-01-15"]);
});
test("agent memory notices repeats and cannot reach dice",()=>{
  const m=P.createMemory({});
  const meta=()=>({name:"Nilmini",nameSi:"නිල්මිණි",temperament:"patient"});
  P.choose(m,[{type:"snake",player:0,from:87,to:50}],[84,20],[50,20],meta);
  m.rolls+=10;
  const c=P.choose(m,[{type:"snake",player:0,from:87,to:50}],[84,20],[50,20],meta);
  assert.equal(c.kind,"sameSnakeHuman");
  assert.match(P.render(c,"si",()=>"ඉවසිලිවන්ත"),/නිල්මිණි/);
  const src=fs.readFileSync(path.join(__dirname,"..","personality.js"),"utf8");
  assert.ok(!/rollDie|diceStream|diceSequence|seedFor|Math\.random\(\)\s*\*\s*6/.test(src.replace(/\/\*[\s\S]*?\*\//g,"")));
});
test("English and Sinhala string tables have the same keys",()=>{
  const modes=fs.readFileSync(path.join(__dirname,"..","modes.js"),"utf8");
  const en=modes.slice(modes.indexOf("en: {"),modes.indexOf("si: {"));
  const si=modes.slice(modes.indexOf("si: {"),modes.indexOf("function tt"));
  const keys=x=>[...x.matchAll(/^\s{6}([A-Za-z0-9_]+):/gm)].map(m=>m[1]).sort();
  assert.deepEqual(keys(si),keys(en));
  const game=fs.readFileSync(path.join(__dirname,"..","game.js"),"utf8");
  const gen=game.slice(game.indexOf("    en: {"),game.indexOf("    si: {"));
  const gsi=game.slice(game.indexOf("    si: {"),game.indexOf("var RULES"));
  const gk=x=>[...x.matchAll(/^\s{6}([A-Za-z0-9_]+):/gm)].map(m=>m[1]).sort();
  assert.deepEqual(gk(gsi),gk(gen));
});
test("seeded dice are deterministic and rejection sampled",()=>{
  assert.deepEqual(C.diceSequence("x",20),C.diceSequence("x",20));
  let calls=0; const rnd=()=>{calls++;return calls===1?0.9999999999:0;};
  assert.equal(C.rollDie(rnd),1); assert.equal(calls,2);
});
