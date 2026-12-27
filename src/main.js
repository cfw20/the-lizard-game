import * as THREE from "three";
import { createWorld } from "./world.js";
import { createPlayer } from "./player.js";
import { createLizardField } from "./lizards.js";
import {
  addPlayerSpecies,
  averageCare,
  bagLizards,
  buyItem,
  careFor,
  catchSpecies,
  caughtLizards,
  createNewGame,
  difficultyOf,
  houseMeters,
  lizardStrength,
  loadGame,
  missingInLevel,
  missingWild,
  putInBag,
  rankedCaught,
  saveGame,
  specialStatus,
  consumeSpecial,
  takeFromBag,
  tickCare,
  useBait,
  useHint,
  wildCaughtCount,
  wildTotal,
  zooMeters,
} from "./state.js";
import { buyBlockReason, canBuy, flashlightStats, itemOwned, netStats, SHOP_ITEMS, shooterStats } from "./shop.js";
import { countByOrigin } from "./species.js";
import { LEVELS, levelById } from "./levels.js";

const canvas = document.getElementById("game-canvas");
const startScreen = document.getElementById("start-screen");
const hud = document.getElementById("hud");
const toastEl = document.getElementById("toast");
const hintBanner = document.getElementById("hint-banner");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.08, 180);

let game = createNewGame("normal");
let world = null;
let player = null;
let field = null;
let flashlight = null;
let lightOn = true;
let tool = "net";
let baitTime = 0;
let hintTime = 0;
let playing = false;
let toastTimer = 0;
let projectiles = [];
let weaponHand = null;
let lastZoo = 0;
let lastHouse = 0;
let clock = new THREE.Clock();

function selectedDifficulty() {
  return document.querySelector('input[name="difficulty"]:checked')?.value || "normal";
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showToast(text) {
  toastEl.hidden = false;
  toastEl.textContent = text;
  toastTimer = 2.6;
}

function panelOpen() {
  return [...document.querySelectorAll(".panel")].some((panel) => !panel.hidden);
}

function closePanels() {
  document.querySelectorAll(".panel").forEach((panel) => {
    panel.hidden = true;
  });
  syncTouchControls();
}

function openPanel(id) {
  closePanels();
  const panel = document.getElementById(id);
  if (panel) panel.hidden = false;
  if (document.pointerLockElement) document.exitPointerLock();
  toastEl.hidden = true;
  syncTouchControls();
}

function setShopStatus(text) {
  const status = document.getElementById("shop-status");
  if (!status) return;
  status.hidden = !text;
  status.textContent = text || "";
}

function announceShop(text) {
  setShopStatus(text);
  if (document.getElementById("shop-panel").hidden) showToast(text);
}

function updateHud() {
  document.getElementById("hud-species").textContent = `Wild species ${wildCaughtCount(game)} / ${wildTotal(game)}`;
  document.getElementById("hud-coins").textContent = `Coins ${game.coins}`;
  document.getElementById("hud-zoo").textContent = `Zoo ${zooMeters(game)} m`;
  document.getElementById("hud-house").textContent = `House ${houseMeters(game)} m`;
  document.getElementById("hud-diff").textContent = difficultyOf(game).label;
  document.getElementById("hud-level").textContent = levelById(game.level || 1).name;
  const special = specialStatus(game);
  const specialLabel = special.ready ? "Star net ready" : `Star net ${special.charge} / ${special.needed}`;
  document.getElementById("hud-special").textContent = specialLabel;
  document.getElementById("hud-special").classList.toggle("ready", special.ready);
  document.getElementById("tool-net").textContent = `1 · ${netStats(game.gear.net).name}`;
  document.getElementById("tool-shooter").textContent = `2 · ${shooterStats(game.gear.shooter).name}`;
  document.getElementById("tool-special").textContent = special.ready ? "3 · Star net ready" : `3 · Star net ${special.charge}/${special.needed}`;
  document.getElementById("tool-light").textContent = `L · ${lightOn ? "Flashlight on" : "Flashlight off"}`;
  document.getElementById("tool-net").classList.toggle("active", tool === "net");
  document.getElementById("tool-shooter").classList.toggle("active", tool === "shooter");
  document.getElementById("tool-special").classList.toggle("active", tool === "special");
  document.getElementById("tool-special").classList.toggle("ready", special.ready);
  const touchSpecial = document.getElementById("touch-special");
  if (touchSpecial) {
    touchSpecial.textContent = special.ready ? "Star net ready" : `Star ${special.charge}/10`;
    touchSpecial.classList.toggle("ready", special.ready);
  }
}

function renderAreas() {
  const list = document.getElementById("areas-list");
  list.innerHTML = "";
  LEVELS.forEach((level) => {
    const row = document.createElement("div");
    row.className = `area-row${(game.level || 1) === level.id ? " current" : ""}`;
    const left = missingInLevel(game, level.id).length;
    row.innerHTML = `
      <div>
        <strong>${level.name}</strong>
        <p>${level.blurb} ${left} lizard${left === 1 ? "" : "s"} still to find here.</p>
      </div>
      <button type="button" data-level="${level.id}">${(game.level || 1) === level.id ? "Here" : "Go"}</button>
    `;
    list.appendChild(row);
  });
}

function travelTo(levelId) {
  const next = levelById(levelId);
  game.level = next.id;
  startWorld();
  updateHud();
  saveGame(game);
  closePanels();
  showToast(`${next.name}. ${next.blurb}`);
}

function goHome() {
  if (!playing) return;
  saveGame(game);
  playing = false;
  closePanels();
  hud.hidden = true;
  document.getElementById("touch-controls").hidden = true;
  startScreen.hidden = false;
  document.getElementById("continue-btn").hidden = false;
  if (document.pointerLockElement) document.exitPointerLock();
}

function refreshZoo() {
  if (!world) return;
  const zoo = zooMeters(game);
  const house = houseMeters(game);
  if (zoo !== lastZoo || house !== lastHouse) {
    world.rebuildZoo(zoo, house, game.gear.nests);
    lastZoo = zoo;
    lastHouse = house;
  }
  world.setTrailVisible(game.gear.trail);
}

function renderCollection() {
  const search = document.getElementById("collection-search").value.trim().toLowerCase();
  const filter = document.getElementById("collection-filter").value;
  const counts = countByOrigin(game.catalog);
  document.getElementById("collection-summary").textContent =
    `${wildCaughtCount(game)} of ${wildTotal(game)} wild species caught · ${counts.real} real · ${counts.madeup} made-up · ${counts.player} made by you · set ${game.wave}`;
  const grid = document.getElementById("collection-grid");
  grid.innerHTML = "";
  const rows = game.catalog.filter((species) => {
    const caught = Boolean(game.caught[species.id]);
    if (filter === "caught" && !caught) return false;
    if (filter === "missing" && caught) return false;
    if (filter === "real" && species.origin !== "real") return false;
    if (filter === "madeup" && species.origin !== "madeup") return false;
    if (filter === "player" && species.origin !== "player") return false;
    if (search && !`${species.name} ${species.latin}`.toLowerCase().includes(search)) return false;
    return true;
  });
  rows.forEach((species) => {
    const caught = Boolean(game.caught[species.id]);
    const card = document.createElement("article");
    card.className = `species-card${caught ? "" : " missing"}`;
    card.innerHTML = `
      <div class="swatch" style="background: linear-gradient(90deg, ${species.body}, ${species.belly})"></div>
      <h3>${caught ? escapeHtml(species.name) : "Unknown lizard"}</h3>
      <p>${caught ? escapeHtml(species.latin) : "Still missing"} · ${species.origin === "player" ? "made by you" : species.origin === "madeup" ? "made-up" : "real"}</p>
      <p>${caught ? `${escapeHtml(species.size)} · ${escapeHtml(species.feature)} · strength ${lizardStrength(game, species)}` : "Search the forest"}</p>
    `;
    grid.appendChild(card);
  });
}

function renderCare() {
  const list = document.getElementById("care-list");
  const lizards = caughtLizards(game);
  document.getElementById("care-summary").textContent = lizards.length
    ? `${lizards.length} lizards in your care · average happiness ${Math.round(averageCare(game))}`
    : "Catch a lizard first, then feed it, give it water, and play.";
  list.innerHTML = "";
  lizards.forEach((species) => {
    const care = game.care[species.id];
    const row = document.createElement("div");
    row.className = "care-row";
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(species.name)}</strong>
        <p class="care-meters">Food ${Math.round(care.hunger)} · Water ${Math.round(care.thirst)} · Happy ${Math.round(care.happiness)}</p>
      </div>
      <div class="care-actions">
        <button type="button" data-care="feed" data-id="${escapeHtml(species.id)}">Feed</button>
        <button type="button" data-care="water" data-id="${escapeHtml(species.id)}">Water</button>
        <button type="button" data-care="play" data-id="${escapeHtml(species.id)}">Play</button>
      </div>
    `;
    list.appendChild(row);
  });
}

function strengthBar(strength, maxStrength) {
  const width = Math.max(8, Math.round((strength / Math.max(maxStrength, 1)) * 100));
  return `<div class="strength-line"><span>Strength ${strength}</span><div class="strength-bar"><span style="width:${width}%"></span></div></div>`;
}

function renderBag() {
  if (!Array.isArray(game.bag)) game.bag = [];
  const ranked = rankedCaught(game);
  const inBag = bagLizards(game);
  const maxStrength = ranked[0]?.strength || 1;
  const strongestIds = new Set(ranked.slice(0, 3).map((entry) => entry.species.id));
  document.getElementById("bag-summary").textContent = ranked.length
    ? `${inBag.length} lizard${inBag.length === 1 ? "" : "s"} in the bag. Strongest caught: ${ranked[0].species.name} (${ranked[0].strength}).`
    : "Catch a lizard first, then put your strongest ones in the bag.";

  const bagList = document.getElementById("bag-list");
  bagList.innerHTML = "";
  if (!inBag.length) {
    bagList.innerHTML = `<p class="panel-summary">The bag is empty.</p>`;
  }
  inBag.forEach((entry, index) => {
    const row = document.createElement("div");
    row.className = `bag-row${strongestIds.has(entry.species.id) ? " strongest" : ""}`;
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(entry.species.name)}</strong>
        ${index === 0 ? '<span class="rank-badge">Strongest in bag</span>' : ""}
        <p>${escapeHtml(entry.species.size)} · ${escapeHtml(entry.species.feature)}</p>
        ${strengthBar(entry.strength, maxStrength)}
      </div>
      <button type="button" data-bag-out="${escapeHtml(entry.species.id)}">Take out</button>
    `;
    bagList.appendChild(row);
  });

  const candidates = document.getElementById("bag-candidates");
  candidates.innerHTML = "";
  if (!ranked.length) {
    candidates.innerHTML = `<p class="panel-summary">No caught lizards yet.</p>`;
  }
  ranked.forEach((entry, index) => {
    const packed = game.bag.includes(entry.species.id);
    const row = document.createElement("div");
    row.className = `bag-row${index < 3 ? " strongest" : ""}`;
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(entry.species.name)}</strong>
        ${index === 0 ? '<span class="rank-badge">Strongest</span>' : index < 3 ? '<span class="rank-badge">Very strong</span>' : ""}
        <p>${packed ? "In the bag" : "Not in the bag"} · ${escapeHtml(entry.species.size)}</p>
        ${strengthBar(entry.strength, maxStrength)}
      </div>
      <button type="button" data-bag-in="${escapeHtml(entry.species.id)}" ${packed ? "disabled" : ""}>
        ${packed ? "In bag" : "Put in bag"}
      </button>
    `;
    candidates.appendChild(row);
  });
}

function renderShop() {
  document.getElementById("shop-summary").textContent =
    `You have ${game.coins} coins. Hints left: ${game.gear.hints}. Bait left: ${game.gear.bait}. Nest boxes: ${game.gear.nests}.`;
  const list = document.getElementById("shop-list");
  list.innerHTML = "";
  SHOP_ITEMS.forEach((item) => {
    const owned = itemOwned(game, item);
    const reason = buyBlockReason(game, item);
    const row = document.createElement("div");
    row.className = "shop-row";
    const useButton = item.id === "hint" && game.gear.hints > 0
      ? `<button type="button" data-use="hint">Use hint</button>`
      : item.id === "bait" && game.gear.bait > 0
        ? `<button type="button" data-use="bait">Use bait</button>`
        : "";
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <p>${item.detail}</p>
      </div>
      <div class="buy">
        <span>${item.price} coins</span>
        ${useButton}
        <button type="button" data-buy="${item.id}" class="${!owned && reason ? "unavailable" : ""}" ${owned ? "disabled" : ""}>
          ${owned ? "Owned" : reason || "Buy"}
        </button>
      </div>
    `;
    list.appendChild(row);
  });
}

function afterCatch(result) {
  if (!result.ok) {
    if (result.reason === "already") showToast(`${result.species.name} is already in your collection.`);
    return;
  }
  field.refresh();
  refreshZoo();
  updateHud();
  saveGame(game);
  const special = specialStatus(game);
  showToast(
    special.ready
      ? `Caught ${result.species.name}! The star net is charged.`
      : `Caught ${result.species.name}! Star net ${special.charge} / ${special.needed}.`,
  );
  if (result.unlocked) {
    document.getElementById("wave-message").textContent =
      `You finished this set. ${result.unlocked} new lizard species have arrived in the forest. The collection now holds ${wildTotal(game)} wild species.`;
    openPanel("wave-panel");
  }
}

function tryCatch(lizard, chanceBonus = 0) {
  if (!lizard) {
    showToast("No lizard in range. Get closer, aim, and try again.");
    return false;
  }
  const diff = difficultyOf(game);
  const moving = lizard.state === "flee" ? 0.16 : 0;
  const hidden = lizard.hidden ? 0.1 : 0;
  const chance = Math.min(0.96, diff.catchWindow + chanceBonus - moving - hidden);
  if (Math.random() > chance) {
    lizard.state = "flee";
    showToast(`${lizard.species.name} slipped away. Follow it and try again.`);
    return false;
  }
  afterCatch(catchSpecies(game, lizard.species.id));
  return true;
}

function shotMaterial(kind) {
  const color = kind === "special" ? "#ffd56a" : kind === "shooter" ? "#d9ffb0" : "#f4ffe8";
  return new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
}

function ensureWeaponHand() {
  if (weaponHand) return weaponHand;
  weaponHand = new THREE.Group();
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 0.28, 6),
    new THREE.MeshBasicMaterial({ color: "#c4a574" }),
  );
  grip.rotation.x = Math.PI / 2.4;
  const hoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.012, 6, 14),
    new THREE.MeshBasicMaterial({ color: "#e7f3dc" }),
  );
  hoop.position.set(0, 0.02, -0.16);
  weaponHand.add(grip, hoop);
  weaponHand.position.set(0.34, -0.28, -0.62);
  camera.add(weaponHand);
  return weaponHand;
}

function makeShotMesh(kind) {
  const group = new THREE.Group();
  const mat = shotMaterial(kind);
  if (kind === "shooter") {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), mat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 6, 16), mat);
    group.add(ball, ring);
    return group;
  }
  const radius = kind === "special" ? 0.56 : 0.42;
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.035, 6, 18), mat);
  group.add(hoop);
  for (let i = 0; i < 4; i += 1) {
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, radius * 1.9, 5), mat);
    strand.rotation.z = (i * Math.PI) / 4;
    group.add(strand);
  }
  if (kind === "special") {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), mat);
    group.add(star);
  }
  return group;
}

function placeRope(rope, from, to) {
  const dir = to.clone().sub(from);
  const len = Math.max(0.05, dir.length());
  rope.position.copy(from).add(to).multiplyScalar(0.5);
  rope.scale.set(1, len, 1);
  rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
}

function launchShot(kind, stats) {
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const hand = ensureWeaponHand();
  const from = new THREE.Vector3();
  hand.getWorldPosition(from);
  const mesh = makeShotMesh(kind);
  mesh.position.copy(from).addScaledVector(dir, 0.55);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
  scene.add(mesh);
  let rope = null;
  if (kind !== "shooter") {
    rope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 1, 5),
      shotMaterial(kind),
    );
    scene.add(rope);
    placeRope(rope, from, mesh.position);
  }
  projectiles.push({
    kind,
    mesh,
    rope,
    vel: dir.clone().multiplyScalar(stats.speed),
    life: stats.range / stats.speed,
    stats,
    missed: kind === "net" ? "No lizard in range. Get closer, aim, and try again." : "",
  });
}

function clearProjectiles() {
  for (const shot of projectiles) {
    scene.remove(shot.mesh);
    if (shot.rope) scene.remove(shot.rope);
  }
  projectiles = [];
}

function fireNet() {
  const stats = netStats(game.gear.net);
  launchShot("net", {
    ...stats,
    speed: 8,
    range: stats.range + 0.8,
  });
}

function fireShooter() {
  launchShot("shooter", shooterStats(game.gear.shooter));
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i -= 1) {
    const shot = projectiles[i];
    shot.life -= dt;
    shot.mesh.position.addScaledVector(shot.vel, dt);
    shot.mesh.rotateZ(dt * 4);
    if (shot.rope) {
      const from = new THREE.Vector3();
      ensureWeaponHand().getWorldPosition(from);
      placeRope(shot.rope, from, shot.mesh.position);
    }
    let hit = null;
    for (const lizard of field.lizards) {
      if (shot.mesh.position.distanceTo(lizard.mesh.position) < shot.stats.radius + 0.45) {
        hit = lizard;
        break;
      }
    }
    if (hit || shot.life <= 0) {
      scene.remove(shot.mesh);
      if (shot.rope) scene.remove(shot.rope);
      projectiles.splice(i, 1);
      if (hit) tryCatch(hit, shot.stats.catchBonus);
      else if (shot.missed) showToast(shot.missed);
    }
  }
}

function fireSpecial() {
  const special = specialStatus(game);
  if (!special.ready) {
    showToast(`Star net needs ${special.left} more catch${special.left === 1 ? "" : "es"}.`);
    return;
  }
  consumeSpecial(game);
  launchShot("special", {
    range: 180,
    speed: 28,
    radius: 1.4,
    catchBonus: 0.4,
  });
  projectiles[projectiles.length - 1].missed = "The star net flew past. Aim at a lizard and try again after 10 catches.";
  updateHud();
  saveGame(game);
}

function useCatch() {
  if (!playing || panelOpen()) return;
  if (tool === "net") fireNet();
  else if (tool === "special") fireSpecial();
  else fireShooter();
}

function giveHint() {
  if (!useHint(game)) {
    if (game.coins >= 8) {
      buyItem(game, "hint");
      useHint(game);
    } else {
      showToast("Buy a hint in the shop first.");
      return;
    }
  }
  const near = field.nearest(camera.position);
  if (!near) {
    showToast("No missing lizards are in this area. Try another forest area.");
    return;
  }
  const place = near.lizard.flying
    ? near.lizard.state === "glide"
      ? "gliding between the trees"
      : "perched on a tree, and it can glide"
    : near.lizard.high
      ? "up high in a tree or on a rock"
      : "on the forest floor";
  hintBanner.hidden = false;
  hintBanner.textContent = `Hint: ${near.lizard.species.name} is ${place}, about ${Math.round(near.dist)} m away.`;
  hintTime = 8;
  if (!document.getElementById("shop-panel").hidden) {
    announceShop(hintBanner.textContent);
    renderShop();
  }
  saveGame(game);
  updateHud();
}

function useOwnedBait() {
  if (!useBait(game)) {
    announceShop("Buy lizard bait in the shop first.");
    return false;
  }
  baitTime = 12;
  saveGame(game);
  updateHud();
  announceShop("Bait is down. Nearby lizards slow down.");
  if (!document.getElementById("shop-panel").hidden) renderShop();
  return true;
}

function setupFlashlight() {
  if (flashlight) camera.remove(flashlight);
  const stats = flashlightStats(game.gear.flashlight);
  flashlight = new THREE.SpotLight("#ffe9b8", lightOn ? stats.intensity * 6 : 0, stats.distance + 8, 0.62, 0.35, 1.1);
  flashlight.position.set(0, 0, 0);
  flashlight.target.position.set(0, 0, -1);
  camera.add(flashlight);
  camera.add(flashlight.target);
  ensureWeaponHand();
}

function startWorld() {
  while (scene.children.length) scene.remove(scene.children[0]);
  scene.add(camera);
  const diff = difficultyOf(game);
  if (!game.level) game.level = 1;
  world = createWorld(scene, diff, game.level);
  if (!player) player = createPlayer(camera, canvas, world);
  else {
    player.setWorld(world);
    player.resetPosition();
  }
  field = createLizardField(scene, world, game);
  setupFlashlight();
  lastZoo = 0;
  lastHouse = 0;
  refreshZoo();
  clearProjectiles();
}

function wantsTouchControls() {
  return window.matchMedia("(pointer: coarse)").matches
    || navigator.maxTouchPoints > 0
    || window.innerWidth <= 1100;
}

function syncTouchControls() {
  const touch = document.getElementById("touch-controls");
  touch.hidden = !(playing && wantsTouchControls() && !panelOpen());
}

function beginPlay(fromSave) {
  if (!fromSave) game = createNewGame(selectedDifficulty());
  if (!Array.isArray(game.bag)) game.bag = [];
  if (!game.level) game.level = 1;
  if (typeof game.specialCharge !== "number") game.specialCharge = 0;
  playing = true;
  startScreen.hidden = true;
  hud.hidden = false;
  startWorld();
  updateHud();
  syncTouchControls();
  saveGame(game);
  showToast(`${levelById(game.level).name} is dark. Jump the logs, and look for lizards on the floor and in the trees.`);
}

function updateTargetText() {
  const stats = tool === "net" ? netStats(game.gear.net) : tool === "special" ? { range: 180 } : shooterStats(game.gear.shooter);
  const lizard = field.aimed(camera, stats.range, tool === "special" ? 0.86 : 0.9);
  const target = document.getElementById("hud-target");
  if (!lizard) {
    const near = field.nearest(camera.position);
    target.textContent = near && near.dist < 10
      ? `Something rustles nearby (${Math.round(near.dist)} m). Look around, including up.`
      : "No lizard in your sights.";
    return;
  }
  const where = lizard.flying ? (lizard.state === "glide" ? "gliding" : "on a tree") : lizard.high ? "up high" : "on the floor";
  target.textContent = `${lizard.species.name} · ${where}${lizard.hidden ? " · partly hidden" : ""}${lizard.state === "flee" ? " · fleeing" : ""}`;
}

function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playing && world && player && field) {
    if (!panelOpen()) player.update(dt);
    world.update?.(dt);
    if (!panelOpen() && world.nearGate?.(camera.position.x, camera.position.z)) {
      const nextId = (game.level || 1) >= LEVELS.length ? 1 : (game.level || 1) + 1;
      travelTo(nextId);
    }
    field.update(dt, camera.position, baitTime);
    updateProjectiles(dt);
    tickCare(game, dt);
    baitTime = Math.max(0, baitTime - dt);
    hintTime = Math.max(0, hintTime - dt);
    if (hintTime <= 0) hintBanner.hidden = true;
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.hidden = true;
    }
    updateTargetText();
    refreshZoo();
    if (Math.floor(performance.now() / 1000) !== Math.floor((performance.now() - dt * 1000) / 1000)) {
      updateHud();
      saveGame(game);
    }
  }
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  syncTouchControls();
});

document.getElementById("play-btn").addEventListener("click", () => beginPlay(false));
document.getElementById("continue-btn").addEventListener("click", () => {
  const saved = loadGame();
  if (!saved) return;
  game = saved;
  beginPlay(true);
});
document.getElementById("howto-start-btn").addEventListener("click", () => openPanel("howto-panel"));
document.getElementById("open-howto").addEventListener("click", () => openPanel("howto-panel"));
document.getElementById("open-collection").addEventListener("click", () => {
  renderCollection();
  openPanel("collection-panel");
});
document.getElementById("open-care").addEventListener("click", () => {
  renderCare();
  openPanel("care-panel");
});
document.getElementById("open-shop").addEventListener("click", () => {
  renderShop();
  openPanel("shop-panel");
});
document.getElementById("open-bag").addEventListener("click", () => {
  renderBag();
  openPanel("bag-panel");
});
document.getElementById("open-areas").addEventListener("click", () => {
  renderAreas();
  openPanel("areas-panel");
});
document.getElementById("open-home").addEventListener("click", goHome);
document.getElementById("open-home-bar").addEventListener("click", goHome);
document.getElementById("areas-list").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-level]");
  if (!btn) return;
  travelTo(Number(btn.dataset.level));
});
document.getElementById("open-create").addEventListener("click", () => openPanel("create-panel"));
document.getElementById("tool-net").addEventListener("click", () => {
  tool = "net";
  updateHud();
});
document.getElementById("tool-shooter").addEventListener("click", () => {
  tool = "shooter";
  updateHud();
});
document.getElementById("tool-special").addEventListener("click", () => {
  tool = "special";
  updateHud();
  fireSpecial();
});
document.getElementById("tool-light").addEventListener("click", () => {
  lightOn = !lightOn;
  setupFlashlight();
  updateHud();
});

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.close).hidden = true;
    syncTouchControls();
  });
});

document.getElementById("collection-search").addEventListener("input", renderCollection);
document.getElementById("collection-filter").addEventListener("change", renderCollection);

document.getElementById("care-list").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-care]");
  if (!btn) return;
  careFor(game, btn.dataset.id, btn.dataset.care);
  renderCare();
  refreshZoo();
  updateHud();
  saveGame(game);
});

document.getElementById("bag-panel").addEventListener("click", (e) => {
  const put = e.target.closest("button[data-bag-in]");
  const take = e.target.closest("button[data-bag-out]");
  if (put) putInBag(game, put.dataset.bagIn);
  if (take) takeFromBag(game, take.dataset.bagOut);
  if (put || take) {
    renderBag();
    saveGame(game);
  }
});

function bindTouchControls() {
  const stick = document.getElementById("move-stick");
  const knob = document.getElementById("move-knob");
  const lookPad = document.getElementById("look-pad");
  let stickId = null;
  let lookId = null;
  let lookLast = null;

  function stickVector(event) {
    const rect = stick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = event.clientX - cx;
    let dy = event.clientY - cy;
    const max = rect.width * 0.36;
    const len = Math.hypot(dx, dy) || 1;
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (player) player.setTouchMove(dx / max, -dy / max);
  }

  function resetStick() {
    stickId = null;
    knob.style.transform = "translate(0, 0)";
    if (player) player.setTouchMove(0, 0);
  }

  stick.addEventListener("pointerdown", (event) => {
    stickId = event.pointerId;
    stick.setPointerCapture(event.pointerId);
    stickVector(event);
  });
  stick.addEventListener("pointermove", (event) => {
    if (event.pointerId === stickId) stickVector(event);
  });
  stick.addEventListener("pointerup", resetStick);
  stick.addEventListener("pointercancel", resetStick);

  lookPad.addEventListener("pointerdown", (event) => {
    lookId = event.pointerId;
    lookLast = { x: event.clientX, y: event.clientY };
    lookPad.setPointerCapture(event.pointerId);
  });
  lookPad.addEventListener("pointermove", (event) => {
    if (event.pointerId !== lookId || !lookLast || !player) return;
    player.addLook(event.clientX - lookLast.x, event.clientY - lookLast.y);
    lookLast = { x: event.clientX, y: event.clientY };
  });
  const endLook = (event) => {
    if (event.pointerId === lookId) {
      lookId = null;
      lookLast = null;
    }
  };
  lookPad.addEventListener("pointerup", endLook);
  lookPad.addEventListener("pointercancel", endLook);

  document.getElementById("touch-catch").addEventListener("click", () => useCatch());
  document.getElementById("touch-net").addEventListener("click", () => {
    tool = "net";
    updateHud();
  });
  document.getElementById("touch-shooter").addEventListener("click", () => {
    tool = "shooter";
    updateHud();
  });
  document.getElementById("touch-special").addEventListener("click", () => {
    tool = "special";
    updateHud();
    fireSpecial();
  });
  const jumpNow = () => player?.jump();
  document.getElementById("touch-jump").addEventListener("click", jumpNow);
  document.getElementById("touch-jump-grid").addEventListener("click", jumpNow);
  document.getElementById("touch-areas").addEventListener("click", () => {
    renderAreas();
    openPanel("areas-panel");
  });
  document.getElementById("touch-home").addEventListener("click", goHome);
  document.getElementById("touch-collection").addEventListener("click", () => {
    renderCollection();
    openPanel("collection-panel");
  });
  document.getElementById("touch-care").addEventListener("click", () => {
    renderCare();
    openPanel("care-panel");
  });
  document.getElementById("touch-shop").addEventListener("click", () => {
    renderShop();
    openPanel("shop-panel");
  });
  document.getElementById("touch-bag").addEventListener("click", () => {
    renderBag();
    openPanel("bag-panel");
  });
}

bindTouchControls();

document.getElementById("shop-list").addEventListener("click", (e) => {
  const useBtn = e.target.closest("button[data-use]");
  if (useBtn) {
    if (useBtn.dataset.use === "hint") giveHint();
    if (useBtn.dataset.use === "bait") useOwnedBait();
    return;
  }
  const btn = e.target.closest("button[data-buy]");
  if (!btn || btn.disabled) return;
  const item = SHOP_ITEMS.find((entry) => entry.id === btn.dataset.buy);
  const blocked = item ? buyBlockReason(game, item) : "That shop item is missing.";
  if (blocked) {
    announceShop(blocked === "Owned" ? `${item.name} is already owned.` : `${item.name}: ${blocked}.`);
    return;
  }
  const result = buyItem(game, btn.dataset.buy);
  if (!result.ok) {
    const reason = item ? buyBlockReason(game, item) : "You cannot buy that yet.";
    announceShop(reason || "You cannot buy that yet.");
    return;
  }
  if (result.item.kind === "flashlight") setupFlashlight();
  renderShop();
  refreshZoo();
  updateHud();
  saveGame(game);
  const ready = result.item.id === "hint"
    ? "Bought Forest hint. Use it from the shop, or press N."
    : result.item.id === "bait"
      ? "Bought Lizard bait. Use it from the shop when you want lizards to slow down."
      : `Bought ${result.item.name}.`;
  announceShop(ready);
});

document.getElementById("create-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const species = addPlayerSpecies(game, {
    name: document.getElementById("create-name").value,
    body: document.getElementById("create-body").value,
    belly: document.getElementById("create-belly").value,
    pattern: document.getElementById("create-pattern").value,
    feature: document.getElementById("create-feature").value,
    size: document.getElementById("create-size").value,
  });
  refreshZoo();
  updateHud();
  saveGame(game);
  closePanels();
  showToast(`${species.name} joined your collection and zoo.`);
});

function updatePreview() {
  const body = document.getElementById("create-body").value;
  const belly = document.getElementById("create-belly").value;
  document.getElementById("create-preview").style.background = `linear-gradient(90deg, ${body}, ${belly})`;
}
["create-body", "create-belly"].forEach((id) => {
  document.getElementById(id).addEventListener("input", updatePreview);
});
updatePreview();

canvas.addEventListener("mousedown", (e) => {
  if (e.button === 0 && playing && !panelOpen() && document.pointerLockElement === canvas) useCatch();
});

window.addEventListener("keydown", (e) => {
  if (!playing) return;
  const key = e.key.toLowerCase();
  if (key === "1") {
    tool = "net";
    updateHud();
  }
  if (key === "2") {
    tool = "shooter";
    updateHud();
  }
  if (key === "3") {
    tool = "special";
    updateHud();
    fireSpecial();
  }
  if (key === "l") {
    lightOn = !lightOn;
    setupFlashlight();
    updateHud();
  }
  if (key === "e") useCatch();
  if (key === "c") {
    renderCollection();
    openPanel("collection-panel");
  }
  if (key === "k") {
    renderCare();
    openPanel("care-panel");
  }
  if (key === "b") {
    renderShop();
    openPanel("shop-panel");
  }
  if (key === "g") {
    renderBag();
    openPanel("bag-panel");
  }
  if (key === "p") {
    renderAreas();
    openPanel("areas-panel");
  }
  if (key === "m") openPanel("create-panel");
  if (key === "h") openPanel("howto-panel");
  if (key === "n") giveHint();
});

const saved = loadGame();
if (saved) document.getElementById("continue-btn").hidden = false;

window.__lizardGame = {
  get ready() {
    return playing;
  },
  snapshot() {
    return {
      playing,
      difficulty: game.difficulty,
      wave: game.wave,
      catalog: game.catalog.length,
      wildTotal: wildTotal(game),
      wildCaught: wildCaughtCount(game),
      coins: game.coins,
      zoo: zooMeters(game),
      house: houseMeters(game),
      lizards: field ? field.lizards.length : 0,
      highLizards: field ? field.lizards.filter((l) => l.high && !l.flying).length : 0,
      floorLizards: field ? field.lizards.filter((l) => !l.high && !l.flying).length : 0,
      flyingLizards: field ? field.lizards.filter((l) => l.flying).length : 0,
      glidingLizards: field ? field.lizards.filter((l) => l.flying && l.state === "glide").length : 0,
      groundedLizards: field ? field.lizards.filter((l) => !l.flying).length : 0,
      grassBlades: world ? world.grassBlades || 0 : 0,
      gear: { ...game.gear },
      lastWaveAdded: game.lastWaveAdded,
      level: game.level || 1,
      levelName: levelById(game.level || 1).name,
      special: specialStatus(game),
      homeVisible: !startScreen.hidden,
    };
  },
  start(difficulty = "easy") {
    const input = document.querySelector(`input[name="difficulty"][value="${difficulty}"]`);
    if (input) input.checked = true;
    beginPlay(false);
  },
  lookAtNearest() {
    if (!field) return null;
    const near = field.nearest(camera.position);
    if (!near) return null;
    const pos = near.lizard.mesh.position;
    const dx = pos.x - camera.position.x;
    const dy = pos.y - camera.position.y;
    const dz = pos.z - camera.position.z;
    player.state.yaw = Math.atan2(-dx, -dz);
    player.state.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    camera.rotation.y = player.state.yaw;
    camera.rotation.x = player.state.pitch;
    return near.lizard.species.name;
  },
  walkTowardNearest() {
    if (!field) return;
    const near = field.nearest(camera.position);
    if (!near) return;
    const pos = near.lizard.mesh.position;
    camera.position.x = pos.x + 1.6;
    camera.position.z = pos.z + 1.8;
    this.lookAtNearest();
  },
  goToZoo() {
    camera.position.set(-16, 1.65, 27);
    player.state.yaw = 0;
    player.state.pitch = -0.08;
    camera.rotation.y = 0;
    camera.rotation.x = -0.08;
  },
  catchAimed() {
    this.lookAtNearest();
    const near = field.nearest(camera.position);
    if (!near) return false;
    return tryCatch(near.lizard, 0.4);
  },
  catchAllCurrentSet() {
    const missing = missingWild(game);
    missing.forEach((species) => catchSpecies(game, species.id));
    field.refresh();
    refreshZoo();
    updateHud();
    saveGame(game);
    return this.snapshot();
  },
  careFirst() {
    const first = caughtLizards(game)[0];
    if (!first) return null;
    careFor(game, first.id, "feed");
    careFor(game, first.id, "water");
    careFor(game, first.id, "play");
    refreshZoo();
    updateHud();
    return game.care[first.id];
  },
  buy(id) {
    const result = buyItem(game, id);
    refreshZoo();
    updateHud();
    return result;
  },
  open(id) {
    if (id === "collection-panel") renderCollection();
    if (id === "care-panel") renderCare();
    if (id === "shop-panel") renderShop();
    if (id === "bag-panel") renderBag();
    openPanel(id);
  },
  flyerShot() {
    if (!field) return null;
    const flyer = field.lizards.find((lizard) => lizard.flying);
    if (!flyer) return null;
    field.lizards.forEach((lizard) => {
      lizard.frozen = false;
    });
    flyer.mesh.position.set(0.1, 2.9, 7.5);
    flyer.home = { x: 0.1, y: 2.9, z: 7.5 };
    flyer.mesh.scale.setScalar(flyer.mesh.userData.baseScale * 1.7);
    flyer.mesh.rotation.order = "YXZ";
    flyer.mesh.rotation.y = 0.15;
    flyer.mesh.rotation.x = 0.18;
    flyer.mesh.rotation.z = 0;
    flyer.state = "glide";
    flyer.frozen = true;
    flyer.hidden = false;
    if (flyer.mesh.userData.wingL) {
      flyer.mesh.userData.wingL.scale.set(1, 1, flyer.mesh.userData.wingL.userData.side || 1);
      flyer.mesh.userData.wingL.rotation.z = 0.08;
    }
    if (flyer.mesh.userData.wingR) {
      flyer.mesh.userData.wingR.scale.set(1, 1, flyer.mesh.userData.wingR.userData.side || -1);
      flyer.mesh.userData.wingR.rotation.z = -0.08;
    }
    player.state.holdHeight = false;
    player.state.vy = 0;
    camera.position.set(0.35, 4.15, 9.55);
    const pos = flyer.mesh.position;
    const dx = pos.x - camera.position.x;
    const dy = pos.y - camera.position.y;
    const dz = pos.z - camera.position.z;
    player.state.yaw = Math.atan2(-dx, -dz);
    player.state.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    camera.rotation.y = player.state.yaw;
    camera.rotation.x = player.state.pitch;
    if (flashlight) flashlight.intensity = 9;
    return {
      name: flyer.species.name,
      y: flyer.mesh.position.y,
      flying: flyer.flying,
      gliding: flyer.state === "glide",
      wingsSpread: (flyer.mesh.userData.wingL?.scale.x || 0) > 0.8,
    };
  },
  poseOrdinary(view = "side") {
    if (!field) return null;
    const lizard = field.lizards.find((entry) => !entry.flying && !entry.high && entry.species.size !== "small" && !/chameleon/i.test(entry.species.name))
      || field.lizards.find((entry) => !entry.flying && !/chameleon/i.test(entry.species.name))
      || field.lizards.find((entry) => !entry.flying);
    if (!lizard) return null;
    field.lizards.forEach((entry) => {
      entry.frozen = false;
    });
    lizard.mesh.position.set(0.15, 0, 10.6);
    lizard.home = { x: 0.15, y: 0, z: 10.6 };
    lizard.mesh.rotation.set(0, 0, 0);
    lizard.mesh.scale.setScalar(lizard.mesh.userData.baseScale * 1.45);
    lizard.state = "bask";
    lizard.hidden = false;
    lizard.frozen = true;
    player.state.holdHeight = false;
    player.state.vy = 0;
    if (view === "above") camera.position.set(0.15, 3.15, 10.6);
    else if (view === "first") camera.position.set(1.85, 1.4, 12.2);
    else camera.position.set(0.15, 0.62, 13.7);
    const pos = lizard.mesh.position;
    const dx = pos.x - camera.position.x;
    const dy = pos.y + 0.04 - camera.position.y;
    const dz = pos.z - camera.position.z;
    player.state.yaw = Math.atan2(-dx, -dz);
    player.state.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    camera.rotation.y = player.state.yaw;
    camera.rotation.x = player.state.pitch;
    if (flashlight) flashlight.intensity = 12;
    return { name: lizard.species.name, view, flying: false };
  },
  poseFlyer(view = "above") {
    const shot = this.flyerShot();
    if (!shot || !field) return shot;
    const flyer = field.lizards.find((lizard) => lizard.flying);
    flyer.mesh.rotation.y = 0;
    player.state.holdHeight = false;
    if (view === "side") {
      camera.position.set(0.2, 2.7, 9.15);
    } else if (view === "first") {
      camera.position.set(1.8, 1.65, 9.5);
    } else {
      camera.position.set(0.1, 4.7, 7.55);
    }
    const pos = flyer.mesh.position;
    const dx = pos.x - camera.position.x;
    const dy = pos.y - camera.position.y;
    const dz = pos.z - camera.position.z;
    player.state.yaw = Math.atan2(-dx, -dz);
    player.state.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    camera.rotation.y = player.state.yaw;
    camera.rotation.x = player.state.pitch;
    if (flashlight) flashlight.intensity = 8;
    return { ...shot, view };
  },
  closeUp() {
    if (!field) return null;
    const floorLizard = field.lizards.find((lizard) => !lizard.high) || field.nearest(camera.position)?.lizard;
    if (!floorLizard) return null;
    field.lizards.forEach((lizard) => {
      lizard.frozen = false;
    });
    floorLizard.mesh.position.set(0.2, 0.2, 10.8);
    floorLizard.home = { x: 0.2, y: 0.2, z: 10.8 };
    const pos = floorLizard.mesh.position;
    floorLizard.mesh.rotation.y = 0;
    floorLizard.state = "bask";
    floorLizard.hidden = false;
    floorLizard.frozen = true;
    floorLizard.mesh.scale.setScalar(floorLizard.mesh.userData.baseScale * 1.35);
    player.state.holdHeight = false;
    const reach = 2.15 * Math.max(floorLizard.mesh.userData.baseScale, 0.95);
    camera.position.set(pos.x + 1.2, pos.y + 0.5, pos.z + reach);
    const dx = pos.x - 0.15 - camera.position.x;
    const dy = pos.y + 0.02 - camera.position.y;
    const dz = pos.z - camera.position.z;
    player.state.yaw = Math.atan2(-dx, -dz);
    player.state.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    camera.rotation.y = player.state.yaw;
    camera.rotation.x = player.state.pitch;
    if (flashlight) flashlight.intensity = Math.min(flashlight.intensity, 8);
    return floorLizard.species.name;
  },
  putInBag(id) {
    const result = putInBag(game, id);
    saveGame(game);
    return result;
  },
  pose() {
    return {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
      yaw: player?.state.yaw ?? 0,
      pitch: player?.state.pitch ?? 0,
      grounded: player?.state.grounded ?? true,
    };
  },
  goHome() {
    goHome();
    return this.snapshot();
  },
  jump() {
    return player ? player.jump() : false;
  },
  faceObstacle() {
    camera.position.set(0, 1.65, 11.4);
    player.state.yaw = 0;
    player.state.pitch = -0.28;
    player.state.vy = 0;
    player.state.grounded = true;
    camera.rotation.y = 0;
    camera.rotation.x = -0.28;
    player.state.holdHeight = true;
    return world?.pathObstacle || null;
  },
  walkForward(seconds = 1) {
    if (!player) return null;
    const steps = Math.max(1, Math.round(seconds / 0.05));
    player.keys.add("w");
    for (let i = 0; i < steps; i += 1) player.update(0.05);
    player.keys.delete("w");
    return this.pose();
  },
  grassShot() {
    camera.position.set(7.2, 1.55, 3.4);
    player.state.yaw = 0.9;
    player.state.pitch = -0.28;
    player.state.holdHeight = false;
    camera.rotation.y = 0.9;
    camera.rotation.x = -0.28;
    if (flashlight) flashlight.intensity = Math.max(flashlight.intensity, 18);
    return { grassBlades: world?.grassBlades || 0 };
  },
  obstacleShot() {
    camera.position.set(0, 1.62, 10.15);
    player.state.yaw = 0;
    player.state.pitch = -0.58;
    player.state.holdHeight = false;
    camera.rotation.y = 0;
    camera.rotation.x = -0.58;
    if (flashlight) flashlight.intensity = Math.max(flashlight.intensity, 18);
    return this.pose();
  },
  travelTo(levelId) {
    travelTo(levelId);
    return this.snapshot();
  },
  viewLevel() {
    camera.position.set(3.2, 1.7, 2.4);
    player.state.yaw = 0.35;
    player.state.pitch = -0.08;
    camera.rotation.y = 0.35;
    camera.rotation.x = -0.08;
    return this.snapshot();
  },
  chargeSpecial(amount = 10) {
    game.specialCharge = Math.min(10, amount);
    updateHud();
    saveGame(game);
    return specialStatus(game);
  },
  fireSpecial() {
    tool = "special";
    this.lookAtNearest();
    fireSpecial();
    return specialStatus(game);
  },
  fireCurrent() {
    useCatch();
    return this.shotsInFlight();
  },
  shotsInFlight() {
    return projectiles.map((shot) => ({
      kind: shot.kind,
      x: shot.mesh.position.x,
      y: shot.mesh.position.y,
      z: shot.mesh.position.z,
      life: shot.life,
    }));
  },
  bagState() {
    return {
      bag: [...(game.bag || [])],
      ranked: rankedCaught(game).map((entry) => ({
        id: entry.species.id,
        name: entry.species.name,
        strength: entry.strength,
      })),
    };
  },
  createSpecies(spec) {
    return addPlayerSpecies(game, spec);
  },
};

tick();
