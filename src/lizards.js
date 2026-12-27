import * as THREE from "three";
import { difficultyOf, missingWild } from "./state.js";

function sizeScale(size) {
  if (size === "small") return 0.62;
  if (size === "large") return 1.2;
  return 0.88;
}

function addSplayedLeg(group, material, x, side) {
  const leg = new THREE.Group();
  leg.position.set(x, 0.0, side * 0.08);

  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.26, 6), material);
  upper.rotation.x = side * (Math.PI / 2.05);
  upper.position.set(0, -0.015, side * 0.14);
  leg.add(upper);

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.18, 6), material);
  lower.position.set(0.03, -0.07, side * 0.28);
  lower.rotation.x = side * 0.7;
  lower.rotation.z = -0.15;
  leg.add(lower);

  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.034, 6, 5), material);
  foot.scale.set(1.6, 0.28, 0.75);
  foot.position.set(0.05, -0.13, side * 0.36);
  leg.add(foot);

  for (let i = -1; i <= 1; i += 1) {
    const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.09, 4), material);
    toe.rotation.x = side * (Math.PI / 2);
    toe.rotation.z = i * 0.32;
    toe.position.set(0.07 + i * 0.022, -0.135, side * 0.43);
    leg.add(toe);
  }

  group.add(leg);
}

export function createLizardMesh(species, glow) {
  const group = new THREE.Group();
  const scale = sizeScale(species.size);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: species.body,
    roughness: 0.62,
    emissive: species.body,
    emissiveIntensity: glow * 0.28,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: species.belly,
    roughness: 0.7,
    emissive: species.belly,
    emissiveIntensity: glow * 0.18,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#1a1812",
    roughness: 0.55,
  });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.92, 4, 10), bodyMat);
  body.rotation.z = Math.PI / 2;
  body.scale.set(0.92, 1.55, 0.95);
  body.position.set(0.0, 0.02, 0);
  group.add(body);

  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.78, 3, 8), bellyMat);
  belly.rotation.z = Math.PI / 2;
  belly.scale.set(0.9, 1.35, 0.72);
  belly.position.set(0.0, -0.04, 0);
  group.add(belly);

  const neck = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), bodyMat);
  neck.scale.set(1.5, 0.55, 0.72);
  neck.position.set(0.58, 0.03, 0);
  group.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bodyMat);
  head.scale.set(1.7, 0.52, 0.78);
  head.position.set(0.76, 0.045, 0);
  group.add(head);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 7), bodyMat);
  snout.rotation.z = -Math.PI / 2;
  snout.scale.set(1, 0.55, 0.7);
  snout.position.set(1.02, 0.03, 0);
  group.add(snout);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), bellyMat);
  jaw.scale.set(2.1, 0.28, 0.62);
  jaw.position.set(0.88, -0.015, 0);
  group.add(jaw);

  const eyeMat = new THREE.MeshStandardMaterial({
    color: "#14120c",
    emissive: "#c8b45a",
    emissiveIntensity: 0.25 + glow * 0.4,
  });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), eyeMat);
  const eyeR = eyeL.clone();
  eyeL.position.set(0.8, 0.085, 0.085);
  eyeR.position.set(0.8, 0.085, -0.085);
  group.add(eyeL, eyeR);

  const browL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5), bodyMat);
  const browR = browL.clone();
  browL.scale.set(1.5, 0.4, 0.7);
  browR.scale.set(1.5, 0.4, 0.7);
  browL.position.set(0.79, 0.11, 0.085);
  browR.position.set(0.79, 0.11, -0.085);
  group.add(browL, browR);

  const nostrilL = new THREE.Mesh(new THREE.SphereGeometry(0.011, 5, 4), darkMat);
  const nostrilR = nostrilL.clone();
  nostrilL.position.set(1.14, 0.035, 0.02);
  nostrilR.position.set(1.14, 0.035, -0.02);
  group.add(nostrilL, nostrilR);

  const tailParts = [
    { x: -0.68, r: 0.055, len: 0.42 },
    { x: -1.08, r: 0.038, len: 0.42 },
    { x: -1.48, r: 0.024, len: 0.4 },
    { x: -1.86, r: 0.014, len: 0.36 },
  ];
  tailParts.forEach((part, index) => {
    const segment = new THREE.Mesh(new THREE.CylinderGeometry(part.r * 0.65, part.r, part.len, 7), bodyMat);
    segment.rotation.z = Math.PI / 2;
    segment.position.set(part.x, 0.012 - index * 0.006, index * 0.012);
    group.add(segment);
  });
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.22, 6), bodyMat);
  tailTip.rotation.z = Math.PI / 2;
  tailTip.position.set(-2.12, 0.0, 0.05);
  group.add(tailTip);

  addSplayedLeg(group, bodyMat, 0.28, 1);
  addSplayedLeg(group, bodyMat, 0.28, -1);
  addSplayedLeg(group, bodyMat, -0.28, 1);
  addSplayedLeg(group, bodyMat, -0.28, -1);

  if (species.feature === "crest" || species.feature === "sail") {
    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(species.feature === "sail" ? 0.7 : 0.42, species.feature === "sail" ? 0.26 : 0.12, 0.025),
      bellyMat,
    );
    crest.position.set(0.08, 0.16, 0);
    group.add(crest);
  }
  if (species.feature === "frill") {
    const frill = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), bellyMat);
    frill.position.set(0.58, 0.05, 0);
    frill.rotation.y = Math.PI / 2;
    group.add(frill);
  }
  if (species.feature === "horns") {
    const hornGeo = new THREE.ConeGeometry(0.022, 0.14, 5);
    const hornL = new THREE.Mesh(hornGeo, bellyMat);
    const hornR = hornL.clone();
    hornL.position.set(0.72, 0.16, 0.07);
    hornR.position.set(0.72, 0.16, -0.07);
    group.add(hornL, hornR);
  }
  if (species.feature === "dewlap") {
    const dewlap = new THREE.Mesh(new THREE.CircleGeometry(0.09, 8), bellyMat);
    dewlap.position.set(0.78, -0.04, 0);
    dewlap.rotation.y = Math.PI / 2;
    group.add(dewlap);
  }

  const markMat = new THREE.MeshStandardMaterial({
    color: species.belly,
    roughness: 0.75,
    emissive: species.belly,
    emissiveIntensity: glow * 0.12,
  });
  if (species.pattern === "spots") {
    for (let i = 0; i < 7; i += 1) {
      const mark = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), markMat);
      mark.scale.set(1.1, 0.35, 1);
      mark.position.set(-0.35 + i * 0.14, 0.1, i % 2 === 0 ? 0.1 : -0.1);
      group.add(mark);
    }
  } else if (species.pattern === "stripes") {
    for (let i = 0; i < 3; i += 1) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.035), markMat);
      stripe.position.set(0.0, 0.1, -0.08 + i * 0.08);
      group.add(stripe);
    }
  } else if (species.pattern === "bands") {
    for (let i = 0; i < 5; i += 1) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 5, 10), markMat);
      band.rotation.y = Math.PI / 2;
      band.scale.set(1, 0.55, 1.15);
      band.position.set(-0.4 + i * 0.2, 0.02, 0);
      group.add(band);
    }
  } else {
    const dorsal = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.025, 0.06), markMat);
    dorsal.position.set(0.02, 0.12, 0);
    group.add(dorsal);
    for (let i = 0; i < 6; i += 1) {
      const fleck = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5), markMat);
      fleck.scale.set(1.2, 0.35, 1);
      fleck.position.set(-0.32 + i * 0.14, 0.1, i % 2 === 0 ? 0.09 : -0.09);
      group.add(fleck);
    }
  }

  group.scale.setScalar(scale);
  group.userData.speciesId = species.id;
  group.userData.baseScale = scale;
  return group;
}

function pickSpawn(world, high) {
  const list = high ? world.highSpawns : world.floorSpawns;
  return list[Math.floor(Math.random() * list.length)] || { x: 4, y: high ? 2.4 : 0.12, z: -6 };
}

export function createLizardField(scene, world, game) {
  const lizards = [];
  const difficulty = difficultyOf(game);

  function spawnOne(species, forceFloor = false) {
    const high = !forceFloor && Math.random() < difficulty.highShare;
    const spot = pickSpawn(world, high);
    const mesh = createLizardMesh(species, difficulty.lizardGlow);
    mesh.position.set(spot.x, spot.y + 0.08, spot.z);
    scene.add(mesh);
    const lizard = {
      species,
      mesh,
      high,
      home: { x: spot.x, y: spot.y + 0.08, z: spot.z },
      state: !forceFloor && Math.random() < difficulty.hideChance ? "hide" : "wander",
      timer: 1 + Math.random() * 2,
      dir: Math.random() * Math.PI * 2,
      hidden: false,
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
    const missing = missingWild(game);
    const wanted = Math.min(difficulty.spawnCount, missing.length);
    const liveIds = new Set(lizards.map((l) => l.species.id));
    for (let i = lizards.length - 1; i >= 0; i -= 1) {
      if (game.caught[lizards[i].species.id] || !missing.find((s) => s.id === lizards[i].species.id)) {
        scene.remove(lizards[i].mesh);
        lizards.splice(i, 1);
      }
    }
    const pool = missing.filter((s) => !liveIds.has(s.id) && !lizards.find((l) => l.species.id === s.id));
    while (lizards.length < wanted && pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      const species = pool.splice(idx, 1)[0];
      spawnOne(species, lizards.length === 0);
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
        if (!lizard.high && !world.blocked(nx, nz, 0.3)) {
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
        if (!world.blocked(nx, nz, 0.25)) {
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

  function aimed(camera, maxDist) {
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
      if (align < 0.9) continue;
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
