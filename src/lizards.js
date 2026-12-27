import * as THREE from "three";
import { difficultyOf, missingInLevel } from "./state.js";

function sizeScale(size) {
  if (size === "small") return 0.62;
  if (size === "large") return 1.2;
  return 0.88;
}

export function canFly(species) {
  const name = `${species?.name || ""}`;
  const latin = `${species?.latin || ""}`;
  return /flying dragon|flying gecko/i.test(name) || /\bdraco\b/i.test(latin) || /ptychozoon/i.test(latin);
}

function setGlidePose(mesh, spread) {
  const wingL = mesh.userData.wingL;
  const wingR = mesh.userData.wingR;
  if (!wingL || !wingR) return;
  mesh.rotation.order = "YXZ";
  const sideL = wingL.userData.side || 1;
  const sideR = wingR.userData.side || -1;
  if (spread) {
    wingL.scale.set(1, 1, sideL);
    wingR.scale.set(1, 1, sideR);
    wingL.rotation.z = 0.08;
    wingR.rotation.z = -0.08;
    mesh.rotation.x = 0.28;
  } else {
    wingL.scale.set(0.34, 0.22, sideL);
    wingR.scale.set(0.34, 0.22, sideR);
    wingL.rotation.z = 1.15;
    wingR.rotation.z = -1.15;
    mesh.rotation.x = 0;
  }
}

function patagiumTexture(gecko, belly) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = gecko ? belly : "#e39a32";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = gecko ? "rgba(70, 58, 36, 0.35)" : "rgba(120, 52, 12, 0.38)";
  for (let i = 0; i < 18; i += 1) {
    ctx.beginPath();
    ctx.ellipse(12 + (i * 29) % 110, 10 + (i * 47) % 110, 5, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addPatagia(group, species, glow) {
  const gecko = /gecko/i.test(species.name);
  const membrane = new THREE.MeshStandardMaterial({
    map: patagiumTexture(gecko, species.belly),
    color: "#ffffff",
    roughness: 0.62,
    emissive: gecko ? species.belly : "#a35c12",
    emissiveIntensity: 0.08 + glow * 0.1,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.96,
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: gecko ? species.body : "#c9842c",
    roughness: 0.7,
    emissive: species.body,
    emissiveIntensity: glow * 0.1,
  });

  function makeWing(side) {
    const wing = new THREE.Group();
    const span = gecko ? 0.48 : 0.82;
    const membraneMesh = new THREE.Mesh(
      new THREE.CircleGeometry(span, 18, gecko ? -0.35 : -0.85, gecko ? 1.5 : 2.15),
      membrane,
    );
    membraneMesh.rotation.x = -Math.PI / 2;
    membraneMesh.position.set(-0.02, 0, span * 0.42);
    wing.add(membraneMesh);
    const ribs = gecko ? 4 : 6;
    for (let i = 0; i < ribs; i += 1) {
      const t = ribs === 1 ? 0.5 : i / (ribs - 1);
      const angle = (gecko ? -0.25 : -0.7) + t * (gecko ? 0.9 : 1.7);
      const len = span * (0.78 + 0.18 * Math.sin(t * Math.PI));
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.01, len, 4), ribMat);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = angle;
      rib.position.set(Math.sin(angle) * len * 0.15, 0.012, Math.cos(angle) * len * 0.48);
      wing.add(rib);
    }
    wing.scale.z = side;
    wing.userData.side = side;
    wing.position.set(0.0, 0.04, side * 0.06);
    return wing;
  }

  const wingL = makeWing(1);
  const wingR = makeWing(-1);
  group.add(wingL, wingR);
  group.userData.wingL = wingL;
  group.userData.wingR = wingR;
  setGlidePose(group, false);
}

function lizardKind(species) {
  const text = `${species.name} ${species.latin}`.toLowerCase();
  if (text.includes("chameleon")) return "chameleon";
  if (text.includes("gecko")) return "gecko";
  if (text.includes("skink") || text.includes("blue-tongue") || text.includes("blue tongue")) return "skink";
  if (text.includes("monitor") || text.includes("tegu")) return "monitor";
  if (text.includes("horned") || text.includes("thorny")) return "horned";
  if (text.includes("anole")) return "anole";
  if (text.includes("iguana") || text.includes("dragon") || text.includes("basilisk") || text.includes("sailfin")) return "iguana";
  return "lizard";
}

function skinTexture(species) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = species.body;
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 6) {
    for (let x = 0; x < 128; x += 6) {
      const ox = (y / 6) % 2 === 0 ? 0 : 3;
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.ellipse(x + ox + 2, y + 2, 2.2, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.18)";
      ctx.stroke();
    }
  }
  ctx.fillStyle = species.belly;
  if (species.pattern === "spots") {
    for (let i = 0; i < 18; i += 1) {
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc((i * 37) % 128, (i * 53) % 128, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === "stripes") {
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 5; i += 1) ctx.fillRect(0, 12 + i * 24, 128, 4);
  } else if (species.pattern === "bands") {
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 6; i += 1) ctx.fillRect(i * 22, 0, 8, 128);
  } else {
    ctx.globalAlpha = 0.35;
    ctx.fillRect(58, 0, 10, 128);
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(2.4, 1.4);
  return texture;
}

function addSplayedLeg(group, material, x, side, kind) {
  const leg = new THREE.Group();
  leg.position.set(x, 0.0, side * 0.08);
  const thick = kind === "skink" ? 0.85 : kind === "gecko" ? 0.9 : 1;
  const reach = kind === "horned" ? 1.15 : 1;

  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * thick, 0.04 * thick, 0.26, 7), material);
  upper.rotation.x = side * (Math.PI / 2.05);
  upper.position.set(0, -0.015, side * 0.14 * reach);
  leg.add(upper);

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * thick, 0.026 * thick, 0.18, 7), material);
  lower.position.set(0.03, -0.07, side * 0.28 * reach);
  lower.rotation.x = side * 0.7;
  lower.rotation.z = -0.15;
  leg.add(lower);

  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.034, 7, 6), material);
  foot.scale.set(1.6, 0.28, 0.75);
  foot.position.set(0.05, -0.13, side * 0.36 * reach);
  leg.add(foot);

  const toeCount = kind === "horned" ? 4 : 5;
  for (let i = 0; i < toeCount; i += 1) {
    const spread = i - (toeCount - 1) / 2;
    const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.012, kind === "gecko" ? 0.08 : 0.1, 5), material);
    toe.rotation.x = side * (Math.PI / 2);
    toe.rotation.z = spread * 0.28;
    toe.position.set(0.07 + spread * 0.012, -0.135, side * 0.44 * reach);
    leg.add(toe);
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.03, 4), material);
    claw.rotation.x = side * (Math.PI / 2);
    claw.position.set(0.08 + spread * 0.012, -0.135, side * 0.5 * reach);
    leg.add(claw);
    if (kind === "gecko") {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 5), material);
      pad.scale.set(1.2, 0.4, 0.8);
      pad.position.set(0.075 + spread * 0.012, -0.145, side * 0.47 * reach);
      leg.add(pad);
    }
  }

  group.add(leg);
}

function addEye(group, kind, x, y, z, glow) {
  const eye = new THREE.Group();
  const size = kind === "gecko" || kind === "chameleon" ? 0.048 : 0.036;
  const white = new THREE.Mesh(
    new THREE.SphereGeometry(size, 10, 8),
    new THREE.MeshStandardMaterial({ color: "#f2efe4", roughness: 0.35 }),
  );
  const iris = new THREE.Mesh(
    new THREE.SphereGeometry(size * 0.62, 8, 6),
    new THREE.MeshStandardMaterial({
      color: kind === "gecko" ? "#d8b24a" : "#c8a24a",
      emissive: "#c8b45a",
      emissiveIntensity: 0.2 + glow * 0.35,
      roughness: 0.3,
    }),
  );
  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(size * 0.28, 8, 6),
    new THREE.MeshStandardMaterial({ color: "#120e0a", roughness: 0.4 }),
  );
  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(size * 1.05, 8, 6),
    new THREE.MeshStandardMaterial({ color: "#2a2418", roughness: 0.6 }),
  );
  lid.scale.set(1, 0.35, 1);
  lid.position.y = size * 0.55;
  iris.position.z = Math.sign(z) * size * 0.45;
  pupil.position.z = Math.sign(z) * size * 0.7;
  eye.add(white, iris, pupil, lid);
  eye.position.set(x, y, z);
  group.add(eye);
}

export function createLizardMesh(species, glow) {
  const group = new THREE.Group();
  const scale = sizeScale(species.size);
  const kind = lizardKind(species);
  const texture = skinTexture(species);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: species.body,
    map: texture,
    roughness: kind === "skink" ? 0.42 : 0.68,
    emissive: species.body,
    emissiveIntensity: glow * 0.22,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: species.belly,
    roughness: 0.7,
    emissive: species.belly,
    emissiveIntensity: glow * 0.16,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#1a1812",
    roughness: 0.55,
  });

  const bodyLen = kind === "monitor" ? 1.12 : kind === "skink" ? 0.82 : 0.96;
  const bodyWide = kind === "horned" ? 1.25 : kind === "skink" ? 0.88 : 1;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, bodyLen, 5, 12), bodyMat);
  body.rotation.z = Math.PI / 2;
  body.scale.set(0.92, 1.55, 0.95 * bodyWide);
  body.position.set(0.0, 0.02, 0);
  group.add(body);

  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, bodyLen * 0.82, 4, 10), bellyMat);
  belly.rotation.z = Math.PI / 2;
  belly.scale.set(0.9, 1.35, 0.72 * bodyWide);
  belly.position.set(0.0, -0.04, 0);
  group.add(belly);

  const neckLen = kind === "monitor" ? 1.8 : 1.45;
  const neck = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), bodyMat);
  neck.scale.set(neckLen, 0.55, 0.72);
  neck.position.set(0.58, 0.03, 0);
  group.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bodyMat);
  if (kind === "chameleon") head.scale.set(1.35, 0.95, 0.72);
  else if (kind === "horned") head.scale.set(1.35, 0.48, 1.15);
  else if (kind === "gecko") head.scale.set(1.45, 0.62, 0.95);
  else if (kind === "monitor") head.scale.set(1.9, 0.5, 0.7);
  else if (kind === "skink") head.scale.set(1.35, 0.5, 0.8);
  else head.scale.set(1.7, 0.52, 0.78);
  head.position.set(0.76, kind === "chameleon" ? 0.08 : 0.045, 0);
  group.add(head);

  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 6), bodyMat);
  const cheekR = cheekL.clone();
  cheekL.position.set(0.74, 0.02, 0.07);
  cheekR.position.set(0.74, 0.02, -0.07);
  group.add(cheekL, cheekR);

  const snoutLen = kind === "monitor" ? 0.38 : kind === "skink" ? 0.2 : 0.28;
  const snout = new THREE.Mesh(new THREE.ConeGeometry(kind === "horned" ? 0.07 : 0.055, snoutLen, 8), bodyMat);
  snout.rotation.z = -Math.PI / 2;
  snout.scale.set(1, 0.55, 0.7);
  snout.position.set(0.9 + snoutLen * 0.35, 0.03, 0);
  group.add(snout);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), bellyMat);
  jaw.scale.set(2.1, 0.28, 0.62);
  jaw.position.set(0.88, -0.015, 0);
  group.add(jaw);

  const eyeX = kind === "chameleon" ? 0.74 : 0.8;
  const eyeY = kind === "chameleon" ? 0.12 : 0.085;
  const eyeZ = kind === "chameleon" ? 0.11 : 0.085;
  addEye(group, kind, eyeX, eyeY, eyeZ, glow);
  addEye(group, kind, eyeX, eyeY, -eyeZ, glow);

  const nostrilX = 0.98 + snoutLen * 0.4;
  const nostrilL = new THREE.Mesh(new THREE.SphereGeometry(0.011, 5, 4), darkMat);
  const nostrilR = nostrilL.clone();
  nostrilL.position.set(nostrilX, 0.035, 0.02);
  nostrilR.position.set(nostrilX, 0.035, -0.02);
  group.add(nostrilL, nostrilR);

  if (kind === "chameleon") {
    const casque = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), bodyMat);
    casque.position.set(0.7, 0.18, 0);
    group.add(casque);
  }

  const tailScale = kind === "skink" ? 0.85 : kind === "monitor" ? 1.15 : 1;
  const tailParts = [
    { x: -0.68, r: 0.055, len: 0.42 },
    { x: -1.08, r: 0.038, len: 0.42 },
    { x: -1.48, r: 0.024, len: 0.4 },
    { x: -1.86, r: 0.014, len: 0.36 },
  ];
  tailParts.forEach((part, index) => {
    const segment = new THREE.Mesh(
      new THREE.CylinderGeometry(part.r * 0.65 * tailScale, part.r * tailScale, part.len, 8),
      bodyMat,
    );
    segment.rotation.z = Math.PI / 2;
    segment.position.set(part.x * tailScale, 0.012 - index * 0.006, index * 0.012);
    group.add(segment);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(part.r * 0.85 * tailScale, 0.008, 5, 10),
      bellyMat,
    );
    ring.rotation.y = Math.PI / 2;
    ring.position.copy(segment.position);
    group.add(ring);
  });
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.22, 6), bodyMat);
  tailTip.rotation.z = Math.PI / 2;
  tailTip.position.set(-2.12 * tailScale, 0.0, 0.05);
  group.add(tailTip);

  const legX = kind === "skink" ? 0.22 : 0.28;
  addSplayedLeg(group, bodyMat, legX, 1, kind);
  addSplayedLeg(group, bodyMat, legX, -1, kind);
  addSplayedLeg(group, bodyMat, -legX, 1, kind);
  addSplayedLeg(group, bodyMat, -legX, -1, kind);

  if (species.feature === "crest" || species.feature === "sail" || kind === "iguana") {
    const tall = species.feature === "sail" ? 0.28 : 0.13;
    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(species.feature === "sail" ? 0.7 : 0.46, tall, 0.025),
      bellyMat,
    );
    crest.position.set(0.08, 0.16, 0);
    group.add(crest);
    for (let i = 0; i < 5; i += 1) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.018, tall * 0.7, 4), bellyMat);
      spike.position.set(-0.12 + i * 0.08, 0.16 + tall * 0.45, 0);
      group.add(spike);
    }
  }
  if (species.feature === "frill") {
    const frill = new THREE.Mesh(new THREE.CircleGeometry(0.22, 14), bellyMat);
    frill.position.set(0.58, 0.05, 0);
    frill.rotation.y = Math.PI / 2;
    group.add(frill);
  }
  if (species.feature === "horns" || kind === "horned") {
    const hornGeo = new THREE.ConeGeometry(0.022, 0.14, 5);
    const hornL = new THREE.Mesh(hornGeo, bellyMat);
    const hornR = hornL.clone();
    hornL.position.set(0.72, 0.16, 0.07);
    hornR.position.set(0.72, 0.16, -0.07);
    group.add(hornL, hornR);
    if (kind === "horned") {
      for (let i = 0; i < 6; i += 1) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.07, 4), bellyMat);
        spike.position.set(-0.2 + i * 0.1, 0.12, i % 2 === 0 ? 0.12 : -0.12);
        group.add(spike);
      }
    }
  }
  if (species.feature === "dewlap" || kind === "anole") {
    const dewlap = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), bellyMat);
    dewlap.position.set(0.78, -0.05, 0);
    dewlap.rotation.y = Math.PI / 2;
    group.add(dewlap);
  }

  if (canFly(species)) addPatagia(group, species, glow);

  group.scale.setScalar(scale);
  group.userData.speciesId = species.id;
  group.userData.baseScale = scale;
  group.userData.kind = kind;
  group.userData.flying = canFly(species);
  return group;
}

function treeSpots(world) {
  return world.highSpawns.filter((spot) => spot.tree && spot.y >= 2.2);
}

function pickTreeSpot(world, from, fleeFrom) {
  const trees = treeSpots(world);
  if (!trees.length) return { x: 4, y: 2.6, z: -6 };
  let pool = trees;
  if (from) {
    const far = trees.filter((spot) => Math.hypot(spot.x - from.x, spot.z - from.z) > 5);
    if (far.length) pool = far;
  }
  if (fleeFrom) {
    pool = [...pool].sort(
      (a, b) => Math.hypot(b.x - fleeFrom.x, b.z - fleeFrom.z) - Math.hypot(a.x - fleeFrom.x, a.z - fleeFrom.z),
    );
    pool = pool.slice(0, Math.max(1, Math.min(5, pool.length)));
  }
  const spot = pool[Math.floor(Math.random() * pool.length)];
  return { x: spot.x, y: Math.max(2.15, spot.y), z: spot.z };
}

function beginGlide(lizard, target) {
  const from = {
    x: lizard.mesh.position.x,
    y: Math.max(2.35, lizard.mesh.position.y + 0.15),
    z: lizard.mesh.position.z,
  };
  const to = {
    x: target.x,
    y: Math.max(1.85, target.y - 0.25),
    z: target.z,
  };
  const dist = Math.hypot(to.x - from.x, to.z - from.z);
  lizard.glideFrom = from;
  lizard.glideTo = to;
  lizard.glideT = 0;
  lizard.glideDuration = Math.max(1.5, dist / 2.3);
  lizard.state = "glide";
  lizard.target = to;
  setGlidePose(lizard.mesh, true);
}

function pickSpawn(world, high) {
  const list = high ? world.highSpawns : world.floorSpawns;
  return list[Math.floor(Math.random() * list.length)] || { x: 4, y: high ? 2.4 : 0.12, z: -6 };
}

export function createLizardField(scene, world, game) {
  const lizards = [];
  const difficulty = difficultyOf(game);

  function spawnOne(species, forceFloor = false) {
    const flying = canFly(species);
    const highShare = world.levelId === 4 ? Math.min(0.55, difficulty.highShare + 0.18) : difficulty.highShare;
    const high = flying || (!forceFloor && Math.random() < highShare);
    const spot = flying ? pickTreeSpot(world) : pickSpawn(world, high);
    const mesh = createLizardMesh(species, difficulty.lizardGlow);
    mesh.position.set(spot.x, flying ? spot.y : spot.y + 0.08, spot.z);
    scene.add(mesh);
    const lizard = {
      species,
      mesh,
      high,
      flying,
      home: { x: spot.x, y: flying ? spot.y : spot.y + 0.08, z: spot.z },
      target: null,
      state: flying ? "perch" : !forceFloor && Math.random() < difficulty.hideChance ? "hide" : "wander",
      timer: flying ? 1.2 + Math.random() * 2.4 : 1 + Math.random() * 2,
      dir: Math.random() * Math.PI * 2,
      hidden: false,
      glideT: 0,
      glideDuration: 1,
      glideFrom: null,
      glideTo: null,
    };
    if (lizard.state === "hide") {
      mesh.position.x += 0.35;
      mesh.scale.multiplyScalar(0.92);
      lizard.hidden = true;
    }
    lizards.push(lizard);
    return lizard;
  }

  function refresh() {
    const missing = missingInLevel(game, game.level || 1);
    const wanted = Math.min(difficulty.spawnCount, Math.max(missing.length, Math.min(difficulty.spawnCount, missing.length + 4)));
    for (let i = lizards.length - 1; i >= 0; i -= 1) {
      if (game.caught[lizards[i].species.id] || !missing.find((s) => s.id === lizards[i].species.id)) {
        scene.remove(lizards[i].mesh);
        lizards.splice(i, 1);
      }
    }
    const liveIds = new Set(lizards.map((l) => l.species.id));
    const pool = missing.filter((s) => !liveIds.has(s.id));
    const flyer = pool.find((species) => canFly(species));
    if (flyer && !lizards.some((lizard) => lizard.flying)) {
      pool.splice(pool.indexOf(flyer), 1);
      spawnOne(flyer, false);
    }
    while (lizards.length < wanted && pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      const species = pool.splice(idx, 1)[0];
      if (canFly(species) && lizards.some((lizard) => lizard.flying)) continue;
      spawnOne(species, lizards.length === 0 && !canFly(species));
    }
    while (lizards.length < wanted && missing.length) {
      const open = missing.filter((species) => !canFly(species) || !lizards.some((lizard) => lizard.flying));
      if (!open.length) break;
      spawnOne(open[Math.floor(Math.random() * open.length)], false);
    }
  }

  function update(dt, playerPos, baitTime) {
    const diff = difficultyOf(game);
    for (const lizard of lizards) {
      const pos = lizard.mesh.position;
      const dist = Math.hypot(playerPos.x - pos.x, playerPos.z - pos.z);
      const slow = baitTime > 0 ? 0.45 : 1;
      lizard.timer -= dt;

      if (lizard.frozen) {
        lizard.mesh.position.y = lizard.home.y;
        if (lizard.flying) setGlidePose(lizard.mesh, lizard.state === "glide");
        continue;
      }

      if (lizard.flying) {
        if (lizard.state === "perch") {
          setGlidePose(lizard.mesh, false);
          lizard.mesh.position.set(lizard.home.x, lizard.home.y, lizard.home.z);
          lizard.mesh.rotation.z = 0;
          if (dist < diff.detectRange && baitTime <= 0) {
            beginGlide(lizard, pickTreeSpot(world, lizard.mesh.position, playerPos));
          } else if (lizard.timer <= 0) {
            beginGlide(lizard, pickTreeSpot(world, lizard.mesh.position, null));
          }
          continue;
        }

        setGlidePose(lizard.mesh, true);
        lizard.glideT += (dt * slow) / lizard.glideDuration;
        const t = Math.min(1, lizard.glideT);
        const from = lizard.glideFrom;
        const to = lizard.glideTo;
        pos.x = from.x + (to.x - from.x) * t;
        pos.z = from.z + (to.z - from.z) * t;
        pos.y = from.y + (to.y - from.y) * t + Math.sin(t * Math.PI) * 0.22;
        const dx = to.x - from.x;
        const dz = to.z - from.z;
        lizard.mesh.rotation.y = Math.atan2(dx, dz) - Math.PI / 2;
        lizard.mesh.rotation.z = Math.sin(t * Math.PI) * 0.08;
        if (t >= 1) {
          lizard.state = "perch";
          lizard.home = { x: to.x, y: to.y, z: to.z };
          lizard.mesh.position.set(to.x, to.y, to.z);
          lizard.timer = 2.2 + Math.random() * 3.4;
          setGlidePose(lizard.mesh, false);
        }
        continue;
      }

      if (dist < diff.detectRange && baitTime <= 0) {
        if (Math.random() < diff.hideChance * dt * 2 && !lizard.high) {
          lizard.state = "hide";
        } else {
          lizard.state = "flee";
        }
      } else if (lizard.timer <= 0) {
        lizard.state = Math.random() < 0.35 ? "bask" : "wander";
        lizard.timer = 1.4 + Math.random() * 2.4;
        lizard.dir = Math.random() * Math.PI * 2;
        lizard.hidden = false;
        lizard.mesh.scale.setScalar(lizard.mesh.userData.baseScale);
      }

      if (lizard.state === "flee") {
        const away = Math.atan2(pos.x - playerPos.x, pos.z - playerPos.z);
        const speed = diff.fleeSpeed * slow;
        const nx = pos.x + Math.sin(away) * speed * dt;
        const nz = pos.z + Math.cos(away) * speed * dt;
        if (!lizard.high && !world.blocked(nx, nz, 0.3, 2)) {
          pos.x = nx;
          pos.z = nz;
        } else if (lizard.high) {
          pos.x += Math.sin(away) * speed * 0.35 * dt;
          pos.z += Math.cos(away) * speed * 0.35 * dt;
        }
        lizard.mesh.rotation.y = away - Math.PI / 2;
      } else if (lizard.state === "wander" && !lizard.high) {
        const speed = 0.7 * slow;
        const nx = pos.x + Math.sin(lizard.dir) * speed * dt;
        const nz = pos.z + Math.cos(lizard.dir) * speed * dt;
        if (!world.blocked(nx, nz, 0.25, 2)) {
          pos.x = nx;
          pos.z = nz;
        } else {
          lizard.dir += 1.2;
        }
        lizard.mesh.rotation.y = lizard.dir - Math.PI / 2;
      } else if (lizard.state === "hide") {
        lizard.hidden = true;
        lizard.mesh.scale.setScalar(lizard.mesh.userData.baseScale * 0.9);
      }

      lizard.mesh.position.y = lizard.home.y + Math.sin(performance.now() * 0.004 + pos.x) * (lizard.high ? 0.03 : 0.015);
      lizard.mesh.rotation.z = Math.sin(performance.now() * 0.003 + pos.z) * 0.03;
    }
  }

  function nearest(playerPos) {
    let best = null;
    let bestDist = Infinity;
    for (const lizard of lizards) {
      const d = lizard.mesh.position.distanceTo(playerPos);
      if (d < bestDist) {
        best = lizard;
        bestDist = d;
      }
    }
    return best ? { lizard: best, dist: bestDist } : null;
  }

  function aimed(camera, maxDist, minAlign = 0.9) {
    const origin = camera.position;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    let best = null;
    let bestScore = Infinity;
    for (const lizard of lizards) {
      const to = lizard.mesh.position.clone().sub(origin);
      const dist = to.length();
      if (dist > maxDist) continue;
      const align = to.normalize().dot(dir);
      if (align < minAlign) continue;
      const score = dist * (1.2 - align);
      if (score < bestScore) {
        best = lizard;
        bestScore = score;
      }
    }
    return best;
  }

  refresh();
  return { lizards, refresh, update, nearest, aimed, spawnOne };
}
