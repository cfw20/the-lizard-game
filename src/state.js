import {
  addNextWave,
  createPlayerSpecies,
  createStartingCatalog,
  currentSet,
  isSetComplete,
  wildSpecies,
} from "./species.js";
import { canBuy, SHOP_ITEMS } from "./shop.js";
import { LEVELS, levelForSpecies } from "./levels.js";

export const SAVE_KEY = "the-lizard-game-save-v1";

export const DIFFICULTY = {
  easy: {
    id: "easy",
    label: "Easy",
    detectRange: 5.5,
    fleeSpeed: 2.1,
    hideChance: 0.25,
    catchWindow: 0.92,
    lizardGlow: 0.45,
    ambient: 0.34,
    fogDensity: 0.018,
    spawnCount: 22,
    highShare: 0.22,
  },
  normal: {
    id: "normal",
    label: "Normal",
    detectRange: 7.2,
    fleeSpeed: 2.8,
    hideChance: 0.42,
    catchWindow: 0.78,
    lizardGlow: 0.28,
    ambient: 0.2,
    fogDensity: 0.026,
    spawnCount: 20,
    highShare: 0.28,
  },
  hard: {
    id: "hard",
    label: "Hard",
    detectRange: 9.0,
    fleeSpeed: 3.5,
    hideChance: 0.58,
    catchWindow: 0.64,
    lizardGlow: 0.16,
    ambient: 0.12,
    fogDensity: 0.034,
    spawnCount: 18,
    highShare: 0.34,
  },
};

export function difficultyOf(game) {
  return DIFFICULTY[game.difficulty] || DIFFICULTY.normal;
}

function defaultCare() {
  return { hunger: 62, thirst: 62, happiness: 62 };
}

export function createNewGame(difficulty = "normal") {
  const start = createStartingCatalog();
  return {
    difficulty: DIFFICULTY[difficulty] ? difficulty : "normal",
    wave: start.wave,
    catalog: start.catalog,
    usedNames: start.usedNames,
    realCursor: start.realCursor,
    caught: {},
    care: {},
    coins: 20,
    gear: {
      net: 1,
      shooter: 1,
      flashlight: 1,
      bait: 0,
      nests: 0,
      hints: 0,
      trail: false,
    },
    lastWaveAdded: 0,
    lastCatchId: null,
    bag: [],
    level: 1,
    specialCharge: 0,
    catchesTotal: 0,
  };
}

export const SPECIAL_NEEDED = 10;

export function specialStatus(game) {
  const charge = Math.max(0, Math.min(SPECIAL_NEEDED, game.specialCharge || 0));
  return {
    charge,
    needed: SPECIAL_NEEDED,
    ready: charge >= SPECIAL_NEEDED,
    left: Math.max(0, SPECIAL_NEEDED - charge),
  };
}

export function consumeSpecial(game) {
  if (!specialStatus(game).ready) return false;
  game.specialCharge = 0;
  return true;
}

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function lizardStrength(game, species) {
  const sizeBase = species.size === "large" ? 72 : species.size === "small" ? 24 : 46;
  const featureBonus = { none: 0, dewlap: 3, crest: 5, sail: 7, frill: 8, horns: 10 }[species.feature] || 0;
  const care = game.care?.[species.id];
  const careBonus = care ? Math.round((care.hunger + care.thirst + care.happiness) / 18) : 0;
  const trait = hashString(species.id || species.name) % 13;
  return sizeBase + featureBonus + careBonus + trait;
}

export function rankedCaught(game) {
  return caughtLizards(game)
    .map((species) => ({ species, strength: lizardStrength(game, species) }))
    .sort((a, b) => b.strength - a.strength || a.species.name.localeCompare(b.species.name));
}

export function bagLizards(game) {
  const ids = new Set(game.bag || []);
  return rankedCaught(game).filter((entry) => ids.has(entry.species.id));
}

export function putInBag(game, speciesId) {
  if (!game.caught[speciesId]) return { ok: false, reason: "missing" };
  if (!Array.isArray(game.bag)) game.bag = [];
  if (game.bag.includes(speciesId)) return { ok: false, reason: "already" };
  game.bag.push(speciesId);
  return { ok: true };
}

export function takeFromBag(game, speciesId) {
  if (!Array.isArray(game.bag)) game.bag = [];
  const index = game.bag.indexOf(speciesId);
  if (index < 0) return { ok: false, reason: "missing" };
  game.bag.splice(index, 1);
  return { ok: true };
}

export function wildCaughtCount(game) {
  return wildSpecies(game.catalog).filter((s) => game.caught[s.id]).length;
}

export function wildTotal(game) {
  return wildSpecies(game.catalog).length;
}

export function caughtLizards(game) {
  return game.catalog.filter((s) => game.caught[s.id]);
}

export function averageCare(game) {
  const lizards = caughtLizards(game);
  if (!lizards.length) return 0;
  const total = lizards.reduce((sum, lizard) => {
    const care = game.care[lizard.id] || defaultCare();
    return sum + (care.hunger + care.thirst + care.happiness) / 3;
  }, 0);
  return total / lizards.length;
}

export function zooMeters(game) {
  const species = caughtLizards(game).length;
  return Math.round((8 + species * 1.35 + (game.wave - 1) * 8) * 10) / 10;
}

export function houseMeters(game) {
  const species = caughtLizards(game).length;
  const care = averageCare(game);
  const nests = game.gear.nests * 1.4;
  return Math.round((4 + species * 0.7 + care * 0.04 + nests) * 10) / 10;
}

export function catchSpecies(game, speciesId) {
  const species = game.catalog.find((s) => s.id === speciesId);
  if (!species) return { ok: false, reason: "missing" };
  if (game.caught[speciesId]) return { ok: false, reason: "already", species };
  game.caught[speciesId] = true;
  game.care[speciesId] = defaultCare();
  game.coins += 12;
  game.lastCatchId = speciesId;
  game.lastWaveAdded = 0;
  game.catchesTotal = (game.catchesTotal || 0) + 1;
  game.specialCharge = Math.min(SPECIAL_NEEDED, (game.specialCharge || 0) + 1);
  let unlocked = null;
  if (species.origin !== "player" && isSetComplete(game.catalog, game.wave, game.caught)) {
    const next = addNextWave(game);
    game.wave = next.wave;
    game.catalog = next.catalog;
    game.usedNames = next.usedNames;
    game.realCursor = next.realCursor;
    game.lastWaveAdded = next.added.length;
    unlocked = next.added.length;
  }
  return { ok: true, species, unlocked, coins: 12 };
}

export function addPlayerSpecies(game, spec) {
  const species = createPlayerSpecies(spec);
  game.catalog.push(species);
  game.caught[species.id] = true;
  game.care[species.id] = defaultCare();
  game.coins += 4;
  return species;
}

export function careFor(game, speciesId, action) {
  if (!game.caught[speciesId]) return { ok: false };
  const care = game.care[speciesId] || defaultCare();
  if (action === "feed") care.hunger = Math.min(100, care.hunger + 22);
  if (action === "water") care.thirst = Math.min(100, care.thirst + 22);
  if (action === "play") care.happiness = Math.min(100, care.happiness + 20);
  game.care[speciesId] = care;
  game.coins += 1;
  return { ok: true, care };
}

export function tickCare(game, dt) {
  const nestSlow = Math.max(0.45, 1 - game.gear.nests * 0.08);
  for (const id of Object.keys(game.care)) {
    const care = game.care[id];
    care.hunger = Math.max(8, care.hunger - dt * 0.35 * nestSlow);
    care.thirst = Math.max(8, care.thirst - dt * 0.4 * nestSlow);
    care.happiness = Math.max(8, care.happiness - dt * 0.22 * nestSlow);
  }
}

export function buyItem(game, itemId) {
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, reason: "unknown" };
  if (!canBuy(game, item)) return { ok: false, reason: "cannot", item };
  game.coins -= item.price;
  if (item.kind === "consumable" && item.id === "hint") game.gear.hints += 1;
  if (item.kind === "consumable" && item.id === "bait") game.gear.bait += 1;
  if (item.kind === "net") game.gear.net = item.tier;
  if (item.kind === "shooter") game.gear.shooter = item.tier;
  if (item.kind === "flashlight") game.gear.flashlight = item.tier;
  if (item.kind === "nest") game.gear.nests += 1;
  if (item.kind === "trail") game.gear.trail = true;
  return { ok: true, item };
}

export function useHint(game) {
  if (game.gear.hints <= 0) return false;
  game.gear.hints -= 1;
  return true;
}

export function useBait(game) {
  if (game.gear.bait <= 0) return false;
  game.gear.bait -= 1;
  return true;
}

export function missingWild(game) {
  return currentSet(game.catalog, game.wave).filter((s) => !game.caught[s.id]);
}

export function missingInLevel(game, level = game.level || 1) {
  return missingWild(game).filter((species) => levelForSpecies(species, game.catalog, game.wave) === level);
}

export function serializeGame(game) {
  return JSON.stringify(game);
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.catalog) || data.catalog.length < 100) return null;
    if (!Array.isArray(data.bag)) data.bag = [];
    if (!LEVELS.some((level) => level.id === data.level)) data.level = 1;
    if (typeof data.specialCharge !== "number") data.specialCharge = 0;
    if (typeof data.catchesTotal !== "number") data.catchesTotal = 0;
    return data;
  } catch {
    return null;
  }
}

export function saveGame(game) {
  try {
    localStorage.setItem(SAVE_KEY, serializeGame(game));
  } catch {
    // Ignore quota or private-mode failures; the session still plays.
  }
}
