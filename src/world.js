import * as THREE from "three";
import { levelById } from "./levels.js";
import { hitsJumpObstacle, jumpObstacleExit } from "./collision.js";

function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function grassTuftGeometry() {
  const positions = [];
  const normals = [];
  const uvs = [];
  const blades = 5;
  for (let i = 0; i < blades; i += 1) {
    const angle = (i / blades) * Math.PI;
    const lean = (i - 2) * 0.05;
    const width = 0.035;
    const height = 0.34 + (i % 3) * 0.05;
    const cx = Math.cos(angle);
    const cz = Math.sin(angle);
    const corners = [
      [-width, 0, 0],
      [width, 0, 0],
      [width * 0.35 + lean, height, 0],
      [-width * 0.35 + lean, height, 0],
    ].map(([x, y]) => [x * cx, y, x * cz]);
    const order = [0, 1, 2, 0, 2, 3];
    for (const idx of order) {
      positions.push(...corners[idx]);
      normals.push(cz, 0.15, -cx);
      uvs.push(idx === 0 || idx === 3 ? 0 : 1, idx < 2 ? 0 : 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function canvasTexture(draw, size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWorld(scene, difficulty, levelId = 1) {
  const level = levelById(levelId);
  const rand = mulberry32(level.seed);
  const colliders = [];
  const jumpObstacles = [];
  const hideSpots = [];
  const floorSpawns = [];
  const highSpawns = [];
  const trailMarkers = [];
  const animated = [];

  scene.background = new THREE.Color(level.sky);
  scene.fog = new THREE.FogExp2(level.fog, difficulty.fogDensity);

  const hemi = new THREE.HemisphereLight(level.hemiSky, level.hemiGround, Math.max(0.62, difficulty.ambient * 3.4));
  scene.add(hemi);
  const moon = new THREE.DirectionalLight(level.moon, 0.95);
  moon.position.set(-20, 30, 10);
  scene.add(moon);
  const fill = new THREE.AmbientLight("#6d7d68", 0.32);
  scene.add(fill);
  const rim = new THREE.DirectionalLight("#8fb4c8", 0.28);
  rim.position.set(16, 12, -18);
  scene.add(rim);

  if (level.zoo) {
    const zooLamp = new THREE.PointLight("#f0d9a0", 22, 26, 1.5);
    zooLamp.position.set(-16, 4.6, 10);
    scene.add(zooLamp);
  }

  const groundTex = canvasTexture((ctx, size) => {
    ctx.fillStyle = "#243820";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1800; i += 1) {
      ctx.fillStyle = `rgba(${28 + rand() * 36}, ${70 + rand() * 70}, ${24 + rand() * 28}, 0.45)`;
      ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 5, 2 + rand() * 4);
    }
    for (let i = 0; i < 900; i += 1) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.strokeStyle = `rgba(${70 + rand() * 50}, ${120 + rand() * 70}, ${40 + rand() * 30}, ${0.35 + rand() * 0.4})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 3, y - 4 - rand() * 7);
      ctx.stroke();
    }
  });
  groundTex.repeat.set(36, 36);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1, color: "#cfe0b4" }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 74),
    new THREE.MeshStandardMaterial({ color: level.path, roughness: 0.95 }),
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.02, -8);
  scene.add(path);

  const water = new THREE.Mesh(
    new THREE.CircleGeometry(level.waterAt.r, 32),
    new THREE.MeshStandardMaterial({
      color: level.water,
      roughness: 0.18,
      metalness: 0.22,
      transparent: true,
      opacity: 0.88,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(level.waterAt.x, 0.04, level.waterAt.z);
  scene.add(water);
  colliders.push({ x: level.waterAt.x, z: level.waterAt.z, r: level.waterAt.r - 0.3 });
  if (level.zoo) colliders.push({ x: -16, z: 10, r: 2.1, house: true });

  const trunkMat = new THREE.MeshStandardMaterial({ color: level.trunk, roughness: 0.95 });
  const leafMats = level.leaf.map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.92 }));

  function addTree(x, z, scale = 1) {
    const tree = new THREE.Group();
    const trunkH = (level.id === 4 ? 6.4 : 5.2) * scale;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.44 * scale, trunkH, 8), trunkMat);
    trunk.position.y = trunkH / 2;
    tree.add(trunk);
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.5 * scale, 0.62 * scale, 0.28, 7), trunkMat);
    root.position.y = 0.12;
    tree.add(root);
    for (let i = 0; i < 5; i += 1) {
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry((1.35 + rand() * 0.85) * scale, 8, 6),
        leafMats[i % leafMats.length],
      );
      canopy.position.set((rand() - 0.5) * 1.1, trunkH - 0.5 + i * 0.42, (rand() - 0.5) * 1.1);
      canopy.scale.y = 0.72;
      tree.add(canopy);
    }
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.9 * scale, 6), trunkMat);
    branch.rotation.z = Math.PI / 2.4;
    branch.position.set(0.85 * scale, 2.4 * scale, 0);
    tree.add(branch);
    tree.position.set(x, 0, z);
    scene.add(tree);
    colliders.push({ x, z, r: 0.72 * scale });
    hideSpots.push({ x: x + 0.9, z: z + 0.4, y: 0 });
    highSpawns.push({ x: x + 0.85 * scale, y: 2.55 * scale, z, tree: true });
    if (scale > 1.05) highSpawns.push({ x: x - 0.4, y: 3.4 * scale, z: z + 0.3, tree: true });
  }

  for (let i = 0; i < level.trees; i += 1) {
    const x = (rand() - 0.5) * 120;
    const z = (rand() - 0.5) * 120;
    if (Math.hypot(x, z - 12) < 8) continue;
    if (level.zoo && Math.hypot(x + 16, z - 10) < 12) continue;
    if (Math.abs(x) < 3.2 && z < 16 && z > -40) continue;
    if (Math.hypot(x - level.waterAt.x, z - level.waterAt.z) < level.waterAt.r + 1.5) continue;
    addTree(x, z, 0.85 + rand() * 0.55);
  }

  const fernMat = new THREE.MeshStandardMaterial({ color: level.fern, roughness: 1 });
  for (let i = 0; i < level.ferns; i += 1) {
    const x = (rand() - 0.5) * 110;
    const z = (rand() - 0.5) * 110;
    if (level.zoo && Math.hypot(x + 16, z - 10) < 11) continue;
    if (Math.hypot(x, z - 12) < 7) continue;
    if (Math.abs(x) < 3.4 && z < 14 && z > -34) continue;
    const fern = new THREE.Group();
    for (let f = 0; f < 4; f += 1) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.18 + rand() * 0.16, 0.85 + rand() * 0.45, 5), fernMat);
      blade.position.set((rand() - 0.5) * 0.3, 0.4, (rand() - 0.5) * 0.3);
      blade.rotation.z = (rand() - 0.5) * 0.5;
      fern.add(blade);
    }
    fern.position.set(x, 0, z);
    scene.add(fern);
    hideSpots.push({ x, z, y: 0 });
    floorSpawns.push({ x, y: 0.12, z });
  }

  const rockMat = new THREE.MeshStandardMaterial({ color: level.rock, roughness: 0.92 });
  for (let i = 0; i < level.rocks; i += 1) {
    const x = (rand() - 0.5) * 100;
    const z = (rand() - 0.5) * 100;
    if (level.zoo && Math.hypot(x + 16, z - 10) < 11) continue;
    if (Math.abs(x) < 2.4 && z < 14 && z > -30) continue;
    const h = 0.5 + rand() * 1.1;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(h, 0), rockMat);
    rock.position.set(x, h * 0.45, z);
    rock.rotation.set(rand(), rand(), rand());
    scene.add(rock);
    colliders.push({ x, z, r: h * 0.8 });
    floorSpawns.push({ x: x + 1.1, y: 0.12, z });
    if (h > 0.9) highSpawns.push({ x, y: h * 0.95, z, tree: false });
  }

  const logMat = new THREE.MeshStandardMaterial({ color: "#6b4a2c", roughness: 0.92 });
  const mossMat = new THREE.MeshStandardMaterial({ color: "#2f5a32", roughness: 1 });

  function addJumpLog(x, z, yaw, length = 3.6) {
    const log = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, length, 8), logMat);
    body.rotation.z = Math.PI / 2;
    log.add(body);
    const moss = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, length * 0.7, 7), mossMat);
    moss.rotation.z = Math.PI / 2;
    moss.position.y = 0.16;
    log.add(moss);
    log.rotation.y = yaw;
    log.position.set(x, 0.34, z);
    scene.add(log);
    jumpObstacles.push({
      x,
      z,
      yaw,
      length,
      halfLength: length * 0.5,
      halfThick: 0.4,
      height: 0.72,
    });
    hideSpots.push({ x, z, y: 0 });
    floorSpawns.push({ x, y: 0.18, z: z + 1.1 });
    highSpawns.push({ x, y: 0.7, z, tree: false });
  }

  // A fallen log across the path, just ahead of the start.
  addJumpLog(0, 8.3, 0, 5.2);

  for (let i = 0; i < level.logs; i += 1) {
    const x = (rand() - 0.5) * 90;
    const z = (rand() - 0.5) * 90;
    if (level.zoo && Math.hypot(x + 16, z - 10) < 11) continue;
    if (Math.hypot(x, z - 12) < 8) continue;
    if (Math.abs(x) < 4 && z < 14 && z > -34) continue;
    addJumpLog(x, z, rand() * Math.PI, 3.2 + rand());
  }

  const mushStem = new THREE.MeshStandardMaterial({ color: "#d8d0b8", roughness: 0.8 });
  const mushCap = new THREE.MeshStandardMaterial({ color: "#b85a3a", roughness: 0.7, emissive: "#5a2010", emissiveIntensity: 0.15 });
  for (let i = 0; i < level.mushrooms; i += 1) {
    const x = (rand() - 0.5) * 80;
    const z = (rand() - 0.5) * 80;
    if (Math.hypot(x, z - 12) < 7) continue;
    if (Math.abs(x) < 3.4 && z < 14 && z > -34) continue;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 6), mushStem);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mushCap);
    cap.scale.y = 0.55;
    stem.position.set(x, 0.11, z);
    cap.position.set(x, 0.24, z);
    scene.add(stem, cap);
  }

  const grassCount = level.id === 3 ? 24000 : level.id === 5 ? 46000 : 40000;
  const blade = grassTuftGeometry();
  const grassMats = [
    new THREE.MeshStandardMaterial({ color: level.id === 3 ? "#3f5a2c" : "#2f6428", roughness: 1, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: level.id === 4 ? "#2a5a48" : "#3f742c", roughness: 1, side: THREE.DoubleSide }),
  ];
  const grassMeshes = grassMats.map((mat) => new THREE.InstancedMesh(blade, mat, Math.ceil(grassCount / 2)));
  const grassDummy = new THREE.Object3D();
  const grassPlaced = [0, 0];
  let grassGuard = 0;
  while (grassPlaced[0] + grassPlaced[1] < grassCount && grassGuard < grassCount * 4) {
    grassGuard += 1;
    const x = (rand() - 0.5) * 108;
    const z = (rand() - 0.5) * 108;
    if (Math.abs(x) < 1.7 && z < 16 && z > -36) continue;
    if (level.zoo && Math.hypot(x + 16, z - 10) < 6.2) continue;
    if (Math.hypot(x - level.waterAt.x, z - level.waterAt.z) < level.waterAt.r + 0.4) continue;
    const slot = grassPlaced[0] <= grassPlaced[1] ? 0 : 1;
    grassDummy.position.set(x, 0, z);
    grassDummy.rotation.set((rand() - 0.5) * 0.18, rand() * Math.PI, (rand() - 0.5) * 0.28);
    const tall = 0.85 + rand() * (level.id === 5 ? 0.9 : 0.75);
    grassDummy.scale.set(1.05 + rand() * 0.6, tall, 1.05 + rand() * 0.6);
    grassDummy.updateMatrix();
    grassMeshes[slot].setMatrixAt(grassPlaced[slot], grassDummy.matrix);
    grassPlaced[slot] += 1;
  }
  grassMeshes.forEach((mesh, slot) => {
    mesh.count = grassPlaced[slot];
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  });

  for (let i = 0; i < 40; i += 1) {
    floorSpawns.push({
      x: (rand() - 0.5) * 70,
      y: 0.12,
      z: (rand() - 0.5) * 70,
    });
  }

  floorSpawns.unshift({ x: 0.6, y: 0.12, z: 10.2 });

  const fireflyGeo = new THREE.BufferGeometry();
  const fireflyCount = 70;
  const fireflyPos = new Float32Array(fireflyCount * 3);
  for (let i = 0; i < fireflyCount; i += 1) {
    fireflyPos[i * 3] = (rand() - 0.5) * 50;
    fireflyPos[i * 3 + 1] = 0.6 + rand() * 2.4;
    fireflyPos[i * 3 + 2] = (rand() - 0.5) * 50;
  }
  fireflyGeo.setAttribute("position", new THREE.BufferAttribute(fireflyPos, 3));
  const fireflies = new THREE.Points(
    fireflyGeo,
    new THREE.PointsMaterial({ color: "#e8f0a0", size: 0.08, transparent: true, opacity: 0.85 }),
  );
  scene.add(fireflies);
  animated.push({ fireflies, fireflyPos });

  const gate = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: "#6a5438", roughness: 0.9 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: "#d7b15a",
    emissive: "#d7b15a",
    emissiveIntensity: 0.8,
    roughness: 0.4,
  });
  const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), postMat);
  const rightPost = leftPost.clone();
  leftPost.position.set(-1.3, 1.3, 0);
  rightPost.position.set(1.3, 1.3, 0);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.22, 0.22), glowMat);
  lintel.position.set(0, 2.55, 0);
  gate.add(leftPost, rightPost, lintel);
  gate.position.set(0, 0, -32);
  scene.add(gate);
  const gateLight = new THREE.PointLight("#d7b15a", 8, 10, 1.6);
  gateLight.position.set(0, 2.2, -32);
  scene.add(gateLight);

  const zoo = new THREE.Group();
  zoo.position.set(-16, 0, 10);
  scene.add(zoo);

  const house = new THREE.Group();
  house.position.set(-16, 0, 10);
  scene.add(house);

  const trailGroup = new THREE.Group();
  scene.add(trailGroup);
  for (let i = 0; i < 8; i += 1) {
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshStandardMaterial({ color: "#d7b15a", emissive: "#8a6a20", emissiveIntensity: 0.8 }),
    );
    marker.position.set(-2 - i * 1.6, 0.25, 11);
    marker.visible = false;
    trailGroup.add(marker);
    trailMarkers.push(marker);
  }

  const zooState = { group: zoo, house, level: 0 };

  function rebuildZoo(meters, houseSize, nestCount) {
    zoo.clear();
    house.clear();
    if (!level.zoo) return;
    const zooScale = Math.min(3.4, Math.max(1, meters / 8));
    const houseScale = Math.min(3.2, Math.max(1, houseSize / 4));

    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(5.8 * zooScale, 28),
      new THREE.MeshStandardMaterial({ color: "#31402c", roughness: 1 }),
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.03;
    zoo.add(pad);

    const pathRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4 * zooScale, 4.1 * zooScale, 28),
      new THREE.MeshStandardMaterial({ color: "#6a5a40", roughness: 1 }),
    );
    pathRing.rotation.x = -Math.PI / 2;
    pathRing.position.y = 0.04;
    zoo.add(pathRing);

    const fenceMat = new THREE.MeshStandardMaterial({ color: "#6a5438", roughness: 1 });
    const railMat = new THREE.MeshStandardMaterial({ color: "#8a7048", roughness: 0.9 });
    const posts = Math.round(12 + zooScale * 6);
    for (let i = 0; i < posts; i += 1) {
      const a = (i / posts) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25 + zooScale * 0.15, 0.16), fenceMat);
      post.position.set(Math.cos(a) * 5.3 * zooScale, 0.62, Math.sin(a) * 5.3 * zooScale);
      zoo.add(post);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 6),
        new THREE.MeshStandardMaterial({ color: "#f0d9a0", emissive: "#d7b15a", emissiveIntensity: 0.7 }),
      );
      lamp.position.set(Math.cos(a) * 5.3 * zooScale, 1.35 + zooScale * 0.1, Math.sin(a) * 5.3 * zooScale);
      zoo.add(lamp);
    }
    const rail = new THREE.Mesh(new THREE.TorusGeometry(5.3 * zooScale, 0.04, 6, 32), railMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 0.95;
    zoo.add(rail);

    const enclosureCount = Math.min(10, 1 + Math.floor(meters / 6));
    for (let i = 0; i < enclosureCount; i += 1) {
      const a = (i / enclosureCount) * Math.PI * 2;
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.28, 1.4),
        new THREE.MeshStandardMaterial({ color: "#3d4a32", roughness: 1 }),
      );
      box.position.set(Math.cos(a) * 2.6 * zooScale, 0.16, Math.sin(a) * 2.6 * zooScale);
      zoo.add(box);
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.7, 1.35),
        new THREE.MeshStandardMaterial({ color: "#9ec8b0", transparent: true, opacity: 0.22, roughness: 0.1 }),
      );
      glass.position.set(box.position.x, 0.6, box.position.z);
      zoo.add(glass);
      const plant = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 5), fernMat);
      plant.position.set(box.position.x, 0.48, box.position.z);
      zoo.add(plant);
    }

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.5, 0.1),
      new THREE.MeshStandardMaterial({ color: "#8a7348", roughness: 0.9 }),
    );
    sign.position.set(0, 1.25, 5.5 * zooScale);
    zoo.add(sign);

    const hutW = 2.6 * houseScale;
    const hutH = 1.9 * houseScale;
    const hut = new THREE.Mesh(
      new THREE.BoxGeometry(hutW, hutH, hutW),
      new THREE.MeshStandardMaterial({ color: "#6a5238", roughness: 0.92 }),
    );
    hut.position.set(0, hutH / 2, 0);
    house.add(hut);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(hutW * 0.9, 1.2 * houseScale, 4),
      new THREE.MeshStandardMaterial({ color: "#3a2a1c", roughness: 0.9 }),
    );
    roof.position.set(0, hutH + 0.5 * houseScale, 0);
    roof.rotation.y = Math.PI / 4;
    house.add(roof);
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.7, 0.28),
      new THREE.MeshStandardMaterial({ color: "#4a4038", roughness: 1 }),
    );
    chimney.position.set(hutW * 0.28, hutH + 0.7, -hutW * 0.18);
    house.add(chimney);
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.95, 0.08),
      new THREE.MeshStandardMaterial({ color: "#3a2818", roughness: 0.85 }),
    );
    door.position.set(0, 0.48, hutW / 2 + 0.02);
    house.add(door);
    const windowMat = new THREE.MeshStandardMaterial({
      color: "#f0d9a0",
      emissive: "#d7a84a",
      emissiveIntensity: 0.85,
      roughness: 0.3,
    });
    [-0.7, 0.7].forEach((x) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.06), windowMat);
      win.position.set(x * houseScale, hutH * 0.62, hutW / 2 + 0.03);
      house.add(win);
    });
    const porch = new THREE.Mesh(
      new THREE.BoxGeometry(hutW * 0.8, 0.1, 0.7),
      new THREE.MeshStandardMaterial({ color: "#5a4632", roughness: 1 }),
    );
    porch.position.set(0, 0.06, hutW / 2 + 0.4);
    house.add(porch);

    for (let i = 0; i < nestCount; i += 1) {
      const nest = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.08, 6, 10),
        new THREE.MeshStandardMaterial({ color: "#8a7040", roughness: 1 }),
      );
      nest.rotation.x = Math.PI / 2;
      nest.position.set(-1.4 + (i % 4) * 0.7, 0.12, 1.8 + Math.floor(i / 4) * 0.6);
      house.add(nest);
    }

    zooState.level = meters;
  }

  rebuildZoo(8, 4, 0);

  function setTrailVisible(on) {
    trailMarkers.forEach((marker) => {
      marker.visible = on && level.zoo;
    });
  }

  function blocked(x, z, radius = 0.45, feetY = 0) {
    if (Math.abs(x) > 74 || Math.abs(z) > 74) return true;
    for (const c of colliders) {
      if (c.house) continue;
      if (Math.hypot(x - c.x, z - c.z) < c.r + radius) return true;
    }
    for (const obstacle of jumpObstacles) {
      if (feetY >= obstacle.height) continue;
      if (hitsJumpObstacle(x, z, radius, obstacle)) return true;
    }
    return false;
  }

  function eject(x, z, radius = 0.45) {
    let px = x;
    let pz = z;
    let moved = false;
    for (let pass = 0; pass < 4; pass += 1) {
      let hit = false;
      for (const obstacle of jumpObstacles) {
        const exit = jumpObstacleExit(px, pz, radius, obstacle);
        if (!exit) continue;
        px = exit.x;
        pz = exit.z;
        hit = true;
        moved = true;
      }
      if (!hit) break;
    }
    return moved ? { x: px, z: pz } : null;
  }

  function nearGate(x, z) {
    return Math.hypot(x - 0, z + 32) < 2.4;
  }

  function update(dt) {
    const pos = fireflies.geometry.attributes.position;
    for (let i = 0; i < fireflyCount; i += 1) {
      pos.array[i * 3 + 1] += Math.sin(performance.now() * 0.002 + i) * 0.004;
    }
    pos.needsUpdate = true;
    lintel.material.emissiveIntensity = 0.65 + Math.sin(performance.now() * 0.003) * 0.25;
    void dt;
  }

  return {
    colliders,
    jumpObstacles,
    hideSpots,
    floorSpawns,
    highSpawns,
    rebuildZoo,
    setTrailVisible,
    blocked,
    eject,
    nearGate,
    update,
    water,
    zooCenter: { x: -16, z: 10 },
    levelId: level.id,
    level,
    pathObstacle: { x: 0, z: 8.3 },
    grassBlades: grassPlaced[0] + grassPlaced[1],
  };
}
