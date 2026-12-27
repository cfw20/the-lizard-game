import test from "node:test";
import assert from "node:assert/strict";
import {
  createNewGame,
  buyItem,
  catchSpecies,
  houseMeters,
  zooMeters,
  lizardStrength,
  putInBag,
  takeFromBag,
  bagLizards,
  rankedCaught,
  specialStatus,
  consumeSpecial,
  missingInLevel,
} from "../src/state.js";
import { LEVELS } from "../src/levels.js";
import { currentSet } from "../src/species.js";
import { buyBlockReason, SHOP_ITEMS } from "../src/shop.js";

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

test("shop explains why a purchase is blocked and keeps a bought hint", () => {
  const game = createNewGame("easy");
  const wide = SHOP_ITEMS.find((item) => item.id === "net-wide");
  const hint = SHOP_ITEMS.find((item) => item.id === "hint");
  assert.equal(buyBlockReason(game, wide), "Need 2 more coins");
  assert.equal(buyItem(game, "net-wide").ok, false);
  assert.equal(game.coins, 20);
  assert.equal(buyItem(game, "hint").ok, true);
  assert.equal(game.gear.hints, 1);
  assert.equal(buyBlockReason(game, hint), "");
  game.coins = 22;
  assert.equal(buyBlockReason(game, wide), "");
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

test("caught lizards have strength and can go in and out of the bag", () => {
  const game = createNewGame("easy");
  const set = currentSet(game.catalog, 1);
  catchSpecies(game, set[0].id);
  catchSpecies(game, set[1].id);
  const first = game.catalog.find((s) => s.id === set[0].id);
  const second = game.catalog.find((s) => s.id === set[1].id);
  assert.ok(lizardStrength(game, first) > 0);
  assert.equal(putInBag(game, first.id).ok, true);
  assert.equal(putInBag(game, second.id).ok, true);
  assert.equal(bagLizards(game).length, 2);
  assert.equal(takeFromBag(game, first.id).ok, true);
  assert.equal(game.bag.includes(first.id), false);
  assert.equal(bagLizards(game).length, 1);
  const ranked = rankedCaught(game);
  assert.ok(ranked[0].strength >= ranked[1].strength);
});

test("star net charges after ten catches and resets when used", () => {
  const game = createNewGame("easy");
  const set = currentSet(game.catalog, 1);
  for (let i = 0; i < 9; i += 1) catchSpecies(game, set[i].id);
  assert.equal(specialStatus(game).ready, false);
  assert.equal(specialStatus(game).charge, 9);
  catchSpecies(game, set[9].id);
  assert.equal(specialStatus(game).ready, true);
  assert.equal(consumeSpecial(game), true);
  assert.equal(specialStatus(game).charge, 0);
  assert.equal(consumeSpecial(game), false);
});

test("each forest area has lizards to find", () => {
  const game = createNewGame("normal");
  assert.equal(LEVELS.length, 5);
  LEVELS.forEach((level) => {
    assert.ok(missingInLevel(game, level.id).length > 0);
  });
  assert.equal(game.catalog.filter((s) => s.origin !== "player").length, 100);
});
