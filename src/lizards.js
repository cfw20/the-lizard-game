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
    const span = gecko ? 0.4 : 0.62;
    const membraneMesh = new THREE.Mesh(
      new THREE.CircleGeometry(span, 18, gecko ? -0.35 : -0.85, gecko ? 1.5 : 2.15),
      membrane,
    );
    membraneMesh.rotation.x = -Math.PI / 2;
    membraneMesh.position.set(0.02, 0, span * 0.28);
    wing.add(membraneMesh);
    const ribs = gecko ? 4 : 6;
    for (let i = 0; i < ribs; i += 1) {
      const t = ribs === 1 ? 0.5 : i / (ribs - 1);
      const angle = (gecko ? -0.25 : -0.7) + t * (gecko ? 0.9 : 1.7);
      const len = span * (0.52 + 0.12 * Math.sin(t * Math.PI));
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.009, len, 4), ribMat);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = angle * 0.7;
      rib.position.set(Math.sin(angle) * len * 0.08, 0.012, span * 0.28 + Math.cos(angle) * len * 0.28);
      wing.add(rib);
    }
    wing.scale.z = side;
    wing.userData.side = side;
    wing.position.set(0.04, 0.14, side * 0.13);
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
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 6; i += 1) ctx.fillRect(i * 22, 0, 5, 128);
  } else if (species.pattern === "bands") {
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 6; i += 1) ctx.fillRect(i * 22, 0, 8, 128);
  } else {
    ctx.globalAlpha = 0.28;
    for (let i = 0; i < 10; i += 1) {
      ctx.beginPath();
      ctx.arc((i * 41) % 128, (i * 23) % 128, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(1.3, 1.1);
  return texture;
}

function limbBetween(material, from, to, radius) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const dir = end.clone().sub(start);
  const len = Math.max(0.02, dir.length());
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.82, radius, len, 7), material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function addSplayedLeg(group, material, side, kind, front, hang = false) {
  const leg = new THREE.Group();
  const thick = kind === "skink" ? 0.85 : kind === "gecko" ? 0.95 : 1;
  const reach = kind === "horned" ? 1.12 : 1;
  const hip = front
    ? [0.18, 0.14, side * 0.15]
    : [-0.2, 0.14, side * 0.15];
  const knee = front
    ? [0.2, hang ? 0.03 : 0.055, side * (hang ? 0.26 : 0.27) * reach]
    : [-0.28, hang ? 0.03 : 0.05, side * (hang ? 0.26 : 0.27) * reach];
  const ankle = front
    ? [0.25, hang ? -0.07 : 0.028, side * (hang ? 0.34 : 0.36) * reach]
    : [-0.18, hang ? -0.07 : 0.026, side * (hang ? 0.34 : 0.36) * reach];
  const footAt = front
    ? [0.3, hang ? -0.11 : 0.016, side * (hang ? 0.4 : 0.4) * reach]
    : [-0.12, hang ? -0.11 : 0.016, side * (hang ? 0.4 : 0.4) * reach];

  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.05 * thick, 8, 6), material);
  shoulder.position.set(...hip);
  leg.add(shoulder);
  leg.add(limbBetween(material, hip, knee, 0.04 * thick));
  const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.032 * thick, 7, 6), material);
  kneeBall.position.set(...knee);
  leg.add(kneeBall);
  leg.add(limbBetween(material, knee, ankle, 0.028 * thick));
  const ankleBall = new THREE.Mesh(new THREE.SphereGeometry(0.024 * thick, 7, 6), material);
  ankleBall.position.set(...ankle);
  leg.add(ankleBall);
  leg.add(limbBetween(material, ankle, footAt, 0.022 * thick));

  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), material);
  foot.scale.set(1.9, 0.42, 1.05);
  foot.position.set(footAt[0] + 0.02, footAt[1], footAt[2]);
  leg.add(foot);

  const toeCount = kind === "horned" ? 4 : 5;
  const toeLen = kind === "gecko" ? 0.1 : 0.125;
  for (let i = 0; i < toeCount; i += 1) {
    const spread = i - (toeCount - 1) / 2;
    const angle = spread * 0.2;
    const toeRoot = [footAt[0] + 0.03, footAt[1], footAt[2] + spread * 0.008];
    const toeEnd = [
      footAt[0] + 0.03 + Math.cos(angle) * toeLen,
      footAt[1] - (hang ? 0.012 : 0.002),
      footAt[2] + Math.sin(angle) * toeLen,
    ];
    leg.add(limbBetween(material, toeRoot, toeEnd, 0.013));
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.03, 4), material);
    claw.position.set(toeEnd[0] + 0.016, toeEnd[1], toeEnd[2]);
    claw.rotation.z = -Math.PI / 2;
    leg.add(claw);
  }

  group.add(leg);
}

function loftBody(sections, material) {
  const radial = 14;
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  sections.forEach((section, si) => {
    for (let i = 0; i <= radial; i += 1) {
      const angle = (i / radial) * Math.PI * 2;
      const ny = Math.cos(angle);
      const nz = Math.sin(angle);
      positions.push(section.x, section.y + ny * section.ry, (section.z || 0) + nz * section.rz);
      normals.push(0, ny, nz);
      uvs.push(si / Math.max(1, sections.length - 1), i / radial);
    }
  });
  for (let s = 0; s < sections.length - 1; s += 1) {
    for (let i = 0; i < radial; i += 1) {
      const a = s * (radial + 1) + i;
      const b = a + radial + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const start = sections[0];
  const startCenter = positions.length / 3;
  positions.push(start.x, start.y, start.z || 0);
  normals.push(-1, 0, 0);
  uvs.push(0, 0.5);
  for (let i = 0; i < radial; i += 1) indices.push(startCenter, i + 1, i);
  const last = sections.length - 1;
  const end = sections[last];
  const endCenter = positions.length / 3;
  const base = last * (radial + 1);
  positions.push(end.x, end.y, end.z || 0);
  normals.push(1, 0, 0);
  uvs.push(1, 0.5);
  for (let i = 0; i < radial; i += 1) indices.push(endCenter, base + i, base + i + 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function animalSections(kind, flying, wide, tall) {
  const tail = kind === "skink" ? 0.86 : kind === "monitor" ? 1.14 : flying ? 1.06 : 1;
  const snout = kind === "monitor" ? 0.12 : kind === "skink" ? 0.03 : 0.07;
  const skullY = kind === "chameleon" ? 0.215 : 0.188;
  const skullH = kind === "chameleon" ? 0.105 : kind === "horned" ? 0.07 : 0.09;
  const skullW = kind === "horned" ? 0.135 : kind === "gecko" || kind === "chameleon" ? 0.12 : 0.112;
  return [
    { x: -1.24 * tail, y: 0.066, z: 0.05 * tail, ry: 0.007, rz: 0.008 },
    { x: -1.02 * tail, y: 0.076, z: 0.04 * tail, ry: 0.016 * tall, rz: 0.018 * wide },
    { x: -0.8 * tail, y: 0.088, z: 0.026 * tail, ry: 0.03 * tall, rz: 0.034 * wide },
    { x: -0.58 * tail, y: 0.104, z: 0.012 * tail, ry: 0.046 * tall, rz: 0.054 * wide },
    { x: -0.4, y: 0.122, ry: 0.064 * tall, rz: 0.076 * wide },
    { x: -0.24, y: 0.155, ry: 0.112 * tall, rz: 0.168 * wide },
    { x: -0.08, y: 0.175, ry: 0.136 * tall, rz: 0.108 * wide },
    { x: 0.08, y: 0.188, ry: 0.148 * tall, rz: 0.178 * wide },
    { x: 0.22, y: 0.166, ry: 0.118 * tall, rz: 0.16 * wide },
    { x: 0.33, y: 0.15, ry: 0.042 * tall, rz: 0.046 * wide },
    { x: 0.43, y: skullY, ry: skullH * tall, rz: skullW * wide },
    { x: 0.55, y: 0.168, ry: 0.05 * tall, rz: 0.066 * wide },
    { x: 0.66 + snout, y: 0.152, ry: 0.022 * tall, rz: 0.026 * wide },
  ];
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

  const flying = canFly(species);
  const wide = kind === "horned" ? 1.22 : kind === "skink" ? 0.94 : flying ? 1.02 : 1;
  const tall = kind === "skink" ? 0.9 : flying ? 0.96 : 1;
  const snoutLen = kind === "monitor" ? 0.2 : kind === "skink" ? 0.12 : 0.16;
  const sections = animalSections(kind, flying, wide, tall);
  const snoutTip = sections[sections.length - 1];

  group.add(loftBody(sections, bodyMat));

  const belly = loftBody([
    { x: -0.18, y: 0.078, ry: 0.032, rz: 0.078 * wide },
    { x: 0.02, y: 0.072, ry: 0.038, rz: 0.088 * wide },
    { x: 0.18, y: 0.082, ry: 0.03, rz: 0.08 * wide },
  ], bellyMat);
  group.add(belly);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), bellyMat);
  jaw.scale.set(snoutLen * 0.55, 0.022, 0.04);
  jaw.position.set(0.58, 0.128, 0);
  group.add(jaw);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(snoutLen * 0.8, 0.008, 0.055), darkMat);
  mouth.position.set(snoutTip.x - 0.04, 0.142, 0);
  group.add(mouth);

  const eyeX = 0.44;
  const eyeY = kind === "chameleon" ? 0.25 : 0.215;
  const eyeZ = (kind === "horned" ? 0.12 : 0.1) * wide;
  addEye(group, kind, eyeX, eyeY, eyeZ, glow);
  addEye(group, kind, eyeX, eyeY, -eyeZ, glow);

  const nostrilL = new THREE.Mesh(new THREE.SphereGeometry(0.011, 5, 4), darkMat);
  const nostrilR = nostrilL.clone();
  nostrilL.position.set(snoutTip.x - 0.02, snoutTip.y + 0.012, 0.016);
  nostrilR.position.set(snoutTip.x - 0.02, snoutTip.y + 0.012, -0.016);
  group.add(nostrilL, nostrilR);

  if (kind === "chameleon") {
    const casque = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 6), bodyMat);
    casque.position.set(0.42, 0.3, 0);
    group.add(casque);
  }

  const hang = flying;
  addSplayedLeg(group, bodyMat, 1, kind, true, hang);
  addSplayedLeg(group, bodyMat, -1, kind, true, hang);
  addSplayedLeg(group, bodyMat, 1, kind, false, hang);
  addSplayedLeg(group, bodyMat, -1, kind, false, hang);

  if (species.feature === "crest" || species.feature === "sail" || (kind === "iguana" && !flying)) {
    const crestH = species.feature === "sail" ? 0.22 : 0.09;
    for (let i = 0; i < 7; i += 1) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.016, crestH, 4), bellyMat);
      spike.position.set(-0.16 + i * 0.055, 0.3 + crestH * 0.15, 0);
      group.add(spike);
    }
  }
  if (species.feature === "frill") {
    const frill = new THREE.Mesh(new THREE.CircleGeometry(0.2, 14), bellyMat);
    frill.position.set(0.36, 0.18, 0);
    frill.rotation.y = Math.PI / 2;
    group.add(frill);
  }
  if (species.feature === "horns" || kind === "horned") {
    const hornGeo = new THREE.ConeGeometry(0.02, 0.12, 5);
    const hornL = new THREE.Mesh(hornGeo, bellyMat);
    const hornR = hornL.clone();
    hornL.position.set(0.58, 0.18, 0.06);
    hornR.position.set(0.58, 0.18, -0.06);
    group.add(hornL, hornR);
    if (kind === "horned") {
      for (let i = 0; i < 6; i += 1) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.07, 4), bellyMat);
        spike.position.set(-0.16 + i * 0.08, 0.2, i % 2 === 0 ? 0.13 : -0.13);
        group.add(spike);
      }
    }
  }
  if (species.feature === "dewlap" || kind === "anole") {
    const dewlap = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), bellyMat);
    dewlap.position.set(0.58, 0.08, 0);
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
    const restY = flying ? spot.y : high ? Math.max(0.22, spot.y - 0.12) : 0;
    mesh.position.set(spot.x, restY, spot.z);
    scene.add(mesh);
    const lizard = {
      species,
      mesh,
      high,
      flying,
      home: { x: spot.x, y: restY, z: spot.z },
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
