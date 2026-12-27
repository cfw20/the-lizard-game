export const SHOP_ITEMS = [
  {
    id: "hint",
    name: "Forest hint",
    detail: "Points you toward the nearest missing lizard and says if it is on the floor or up high.",
    price: 8,
    kind: "consumable",
  },
  {
    id: "bait",
    name: "Lizard bait",
    detail: "Nearby lizards slow down and hide less for a short while.",
    price: 10,
    kind: "consumable",
  },
  {
    id: "net-wide",
    name: "Wide net",
    detail: "A broader net. Easier to scoop a lizard that is starting to flee.",
    price: 22,
    kind: "net",
    tier: 2,
  },
  {
    id: "net-long",
    name: "Long-handled net",
    detail: "Reaches farther, including lizards on low branches and high rocks.",
    price: 36,
    kind: "net",
    tier: 3,
  },
  {
    id: "shooter-swift",
    name: "Swift capture shooter",
    detail: "Fires a faster soft net ball, so fleeing lizards are easier to wrap.",
    price: 28,
    kind: "shooter",
    tier: 2,
  },
  {
    id: "shooter-far",
    name: "Far capture shooter",
    detail: "The gentle net ball flies farther and catches tree lizards more reliably.",
    price: 44,
    kind: "shooter",
    tier: 3,
  },
  {
    id: "flashlight-bright",
    name: "Bright flashlight",
    detail: "Cuts farther through the dark forest so lizards are easier to spot.",
    price: 18,
    kind: "flashlight",
    tier: 2,
  },
  {
    id: "nest-box",
    name: "Zoo nest box",
    detail: "A cozy nest for the lizard house. Care stays higher and the house grows a little more.",
    price: 16,
    kind: "nest",
  },
  {
    id: "trail-markers",
    name: "Trail markers",
    detail: "Soft glowing markers show the path back to the lizard zoo and lizard house.",
    price: 12,
    kind: "trail",
  },
];

export const GEAR = {
  net: {
    1: { name: "Soft net", range: 3.1, radius: 0.85, catchBonus: 0 },
    2: { name: "Wide net", range: 3.4, radius: 1.25, catchBonus: 0.12 },
    3: { name: "Long-handled net", range: 4.8, radius: 1.35, catchBonus: 0.18 },
  },
  shooter: {
    1: { name: "Capture shooter", range: 14, speed: 22, radius: 0.55, catchBonus: 0 },
    2: { name: "Swift capture shooter", range: 16, speed: 32, radius: 0.7, catchBonus: 0.1 },
    3: { name: "Far capture shooter", range: 24, speed: 34, radius: 0.85, catchBonus: 0.16 },
  },
  flashlight: {
    1: { name: "Flashlight", distance: 22, intensity: 10 },
    2: { name: "Bright flashlight", distance: 32, intensity: 16 },
  },
};

export function netStats(tier) {
  return GEAR.net[tier] || GEAR.net[1];
}

export function shooterStats(tier) {
  return GEAR.shooter[tier] || GEAR.shooter[1];
}

export function flashlightStats(tier) {
  return GEAR.flashlight[tier] || GEAR.flashlight[1];
}

export function itemOwned(game, item) {
  if (item.kind === "net") return game.gear.net >= item.tier;
  if (item.kind === "shooter") return game.gear.shooter >= item.tier;
  if (item.kind === "flashlight") return game.gear.flashlight >= item.tier;
  if (item.kind === "trail") return Boolean(game.gear.trail);
  return false;
}

export function canBuy(game, item) {
  if (game.coins < item.price) return false;
  if (item.kind === "net" && game.gear.net >= item.tier) return false;
  if (item.kind === "shooter" && game.gear.shooter >= item.tier) return false;
  if (item.kind === "flashlight" && game.gear.flashlight >= item.tier) return false;
  if (item.kind === "trail" && game.gear.trail) return false;
  if (item.kind === "net" && item.tier > game.gear.net + 1) return false;
  if (item.kind === "shooter" && item.tier > game.gear.shooter + 1) return false;
  return true;
}
