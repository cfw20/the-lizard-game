import * as THREE from "three";
import { difficultyOf, missingWild } from "./state.js";

function sizeScale(size) {
  if (size === "small") return 0.55;
  if (size === "large") return 1.15;
  return 0.82;
}

export function createLizardMesh(species, glow) {
  const group = new THREE.Group();
  const scale = sizeScale(species.size);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: species.body,
    roughness: 0.7,
    emissive: species.body,
    emissiveIntensity: glow * 0.35,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: species.belly,
    roughness: 0.75,
    emissive: species.belly,
    emissiveIntensity: glow * 0.22,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bodyMat);
  body.scale.set(1.7, 0.7, 0.85);
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), bellyMat);
  belly.scale.set(1.4, 0.4, 0.7);
  belly.position.y = -0.08;
  group.add(belly);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), bodyMat);
  head.position.set(0.48, 0.06, 0);
  group.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), bodyMat);
  snout.scale.set(1.3, 0.7, 0.8);
  snout.position.set(0.62, 0.02, 0);
  group.add(snout);

  const eyeMat = new THREE.MeshStandardMaterial({ color: "#11110e", emissive: "#d8c070", emissiveIntensity: 0.35 + glow });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), eyeMat);
  const eyeR = eyeL.clone();
  eyeL.position.set(0.54, 0.12, 0.1);
  eyeR.position.set(0.54, 0.12, -0.1);
  group.add(eyeL, eyeR);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.7, 6), bodyMat);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-0.62, 0.02, 0);
  group.add(tail);

  const legMat = bodyMat;
  const legGeo = new THREE.CylinderGeometry(0.035, 0.04, 0.18, 5);
  [[0.18, 0.16], [0.18, -0.16], [-0.16, 0.16], [-0.16, -0.16]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, -0.16, z);
    group.add(leg);
  });

  if (species.feature === "crest" || species.feature === "sail") {
    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(species.feature === "sail" ? 0.5 : 0.28, species.feature === "sail" ? 0.28 : 0.16, 0.04),
      bellyMat,
    );
    crest.position.set(0.05, 0.24, 0);
    group.add(crest);
  }
  if (species.feature === "frill") {
    const frill = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), bellyMat);
    frill.position.set(0.34, 0.08, 0);
    frill.rotation.y = Math.PI / 2;
    group.add(frill);
  }
  if (species.feature === "horns") {
    const hornGeo = new THREE.ConeGeometry(0.03, 0.16, 5);
    const hornL = new THREE.Mesh(hornGeo, bellyMat);
    const hornR = hornL.clone();
    hornL.position.set(0.5, 0.2, 0.08);
    hornR.position.set(0.5, 0.2, -0.08);
    group.add(hornL, hornR);
  }
  if (species.feature === "dewlap") {
    const dewlap = new THREE.Mesh(new THREE.CircleGeometry(0.1, 8), bellyMat);
    dewlap.position.set(0.5, -0.06, 0);
    dewlap.rotation.y = Math.PI / 2;
    group.add(dewlap);
  }

  if (species.pattern === "spots" || species.pattern === "bands" || species.pattern === "stripes") {
    const markMat = new THREE.MeshStandardMaterial({ color: species.belly, roughness: 0.8 });
    for (let i = 0; i < 4; i += 1) {
      const mark = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), markMat);
      mark.position.set(-0.2 + i * 0.14, 0.12, species.pattern === "stripes" ? 0 : (i % 2 === 0 ? 0.12 : -0.12));
      if (species.pattern === "stripes") mark.scale.set(0.5, 0.4, 2.2);
      group.add(mark);
    }
  }

  group.scale.setScalar(scale * 1.35);
  group.userData.speciesId = species.id;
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
    mesh.position.set(spot.x, spot.y, spot.z);
    scene.add(mesh);
    const lizard = {
      species,
      mesh,
      high,
      home: { ...spot },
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
        lizard.mesh.scale.setScalar(sizeScale(lizard.species.size) * 1.35);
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
        lizard.mesh.rotation.y = away;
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
        lizard.mesh.rotation.y = lizard.dir;
      } else if (lizard.state === "hide") {
        lizard.hidden = true;
        lizard.mesh.scale.setScalar(sizeScale(lizard.species.size) * 1.2);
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
