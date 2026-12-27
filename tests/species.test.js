import test from "node:test";
import assert from "node:assert/strict";
import {
  createStartingCatalog,
  addNextWave,
  countByOrigin,
  isSetComplete,
  createPlayerSpecies,
  currentSet,
  REAL_SPECIES_ROWS,
} from "../src/species.js";
import { createNewGame, catchSpecies, addPlayerSpecies, wildCaughtCount } from "../src/state.js";
import { canFly } from "../src/lizards.js";

test("real species pool is large enough for later waves", () => {
  assert.ok(REAL_SPECIES_ROWS.length >= 150, `only ${REAL_SPECIES_ROWS.length} real species`);
});

test("only flying dragons and flying geckos are marked as flyers", () => {
  assert.equal(canFly({ name: "Common Flying Dragon", latin: "Draco volans" }), true);
  assert.equal(canFly({ name: "Kuhl's Flying Gecko", latin: "Gekko kuhli" }), true);
  assert.equal(canFly({ name: "Green Iguana", latin: "Iguana iguana" }), false);
  assert.equal(canFly({ name: "Leopard Gecko", latin: "Eublepharis macularius" }), false);
  const start = createStartingCatalog();
  const flyers = start.catalog.filter((species) => canFly(species));
  assert.ok(flyers.length >= 2, "some starting species can fly");
  assert.ok(flyers.length <= 4, "flying stays rare");
  assert.ok(flyers.length < start.catalog.length / 10, "most starting species do not fly");
  assert.equal(canFly({ name: "Bearded Dragon", latin: "Pogona vitticeps" }), false);
});

test("starting catalog has at least 100 species, mostly real, some made up", () => {
  const start = createStartingCatalog();
  const counts = countByOrigin(start.catalog);
  assert.ok(counts.total >= 100, `starting count ${counts.total}`);
  assert.equal(counts.total, 100);
  assert.ok(counts.real > counts.madeup, "mostly real species");
  assert.ok(counts.madeup >= 10, "some made-up species");
  assert.equal(start.wave, 1);
  const names = new Set(start.catalog.map((s) => s.name));
  assert.equal(names.size, start.catalog.length);
});

test("finishing a set adds 100 more species, and the next finish adds 100 again", () => {
  const game = createNewGame();
  assert.equal(game.catalog.length, 100);

  for (const species of currentSet(game.catalog, game.wave)) {
    catchSpecies(game, species.id);
  }

  assert.equal(game.wave, 2);
  assert.equal(game.catalog.length, 200);
  assert.equal(currentSet(game.catalog, 2).length, 100);
  assert.equal(game.lastWaveAdded, 100);

  for (const species of currentSet(game.catalog, game.wave)) {
    catchSpecies(game, species.id);
  }

  assert.equal(game.wave, 3);
  assert.equal(game.catalog.length, 300);
  assert.equal(game.lastWaveAdded, 100);
});

test("player-made species join the collection without replacing the wild set", () => {
  const game = createNewGame();
  const custom = addPlayerSpecies(game, {
    name: "Mossglow Skink",
    body: "#3f8f4a",
    belly: "#d7e38a",
    pattern: "spots",
    feature: "crest",
    size: "small",
  });
  assert.equal(custom.origin, "player");
  assert.ok(game.caught[custom.id]);
  assert.equal(game.catalog.length, 101);
  assert.equal(currentSet(game.catalog, 1).length, 100);
  assert.equal(isSetComplete(game.catalog, 1, game.caught), false);
  assert.equal(wildCaughtCount(game), 0);
});

test("createPlayerSpecies requires a name", () => {
  assert.throws(() => createPlayerSpecies({ name: "  " }));
});
