import test from "node:test";
import assert from "node:assert/strict";
import { createNewGame, buyItem, catchSpecies, houseMeters, zooMeters } from "../src/state.js";
import { currentSet } from "../src/species.js";

test("shop sells hints, better nets, better shooters, and nest boxes", () => {
  const game = createNewGame("normal");
  game.coins = 200;
  assert.equal(buyItem(game, "hint").ok, true);
  assert.equal(game.gear.hints, 1);
  assert.equal(buyItem(game, "net-wide").ok, true);
  assert.equal(game.gear.net, 2);
  assert.equal(buyItem(game, "shooter-swift").ok, true);
  assert.equal(game.gear.shooter, 2);
  assert.equal(buyItem(game, "nest-box").ok, true);
  assert.equal(game.gear.nests, 1);
  assert.equal(buyItem(game, "net-long").ok, true);
  assert.equal(game.gear.net, 3);
});

test("zoo and house grow after a catch and care upgrades", () => {
  const game = createNewGame("easy");
  const startZoo = zooMeters(game);
  const startHouse = houseMeters(game);
  const first = currentSet(game.catalog, 1)[0];
  catchSpecies(game, first.id);
  assert.ok(zooMeters(game) > startZoo);
  assert.ok(houseMeters(game) > startHouse);
});

test("difficulty is stored on a new game", () => {
  assert.equal(createNewGame("hard").difficulty, "hard");
  assert.equal(createNewGame("nope").difficulty, "normal");
});
