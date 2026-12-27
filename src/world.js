import * as THREE from "three";

function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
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

export function createWorld(scene, difficulty) {
  const rand = mulberry32(42);
  const colliders = [];
  const hideSpots = [];
  const floorSpawns = [];
  const highSpawns = [];
  const trailMarkers = [];

  scene.background = new THREE.Color("#0b1410");
  scene.fog = new THREE.FogExp2("#101a14", difficulty.fogDensity);

  const hemi = new THREE.HemisphereLight("#8aa090", "#1a2418", Math.max(0.55, difficulty.ambient * 3.2));
  scene.add(hemi);
  const moon = new THREE.DirectionalLight("#c5d4e4", 0.85);
  moon.position.set(-20, 30, 10);
  scene.add(moon);
  const fill = new THREE.AmbientLight("#6d7d68", 0.28);
  scene.add(fill);
  const zooLamp = new THREE.PointLight("#f0d9a0", 18, 22, 1.6);
  zooLamp.position.set(-16, 4.2, 10);
  scene.add(zooLamp);

  const groundTex = canvasTexture((ctx, size) => {
    ctx.fillStyle = "#1a2418";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i += 1) {
      ctx.fillStyle = `rgba(${20 + Math.random() * 30}, ${40 + Math.random() * 40}, ${18 + Math.random() * 20}, 0.35)`;
      ctx.fillRect(Math.random() * size, Math.random() * size, 3, 3);
    }
  });
  groundTex.repeat.set(28, 28);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1, color: "#c5d4b0" }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 70),
    new THREE.MeshStandardMaterial({ color: "#3a3024", roughness: 1 }),
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.02, -8);
  scene.add(path);

  const water = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 28),
    new THREE.MeshStandardMaterial({ color: "#16343a", roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.9 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(16, 0.04, -18);
  scene.add(water);
  colliders.push({ x: 16, z: -18, r: 7.2 });
  colliders.push({ x: -16, z: 10, r: 2.1 });

  const trunkMat = new THREE.MeshStandardMaterial({ color: "#2a2118", roughness: 1 });
  const leafMats = ["#16301c", "#1c3a22", "#122818"].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.95 }),
  );

  function addTree(x, z, scale = 1) {
    const tree = new THREE.Group();
    const trunkH = 5.2 * scale;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.42 * scale, trunkH, 7), trunkMat);
    trunk.position.y = trunkH / 2;
    tree.add(trunk);
    for (let i = 0; i < 3; i += 1) {
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry((1.6 + rand() * 0.7) * scale, 8, 6),
        leafMats[i % leafMats.length],
      );
      canopy.position.set((rand() - 0.5) * 0.8, trunkH - 0.4 + i * 0.55, (rand() - 0.5) * 0.8);
      tree.add(canopy);
    }
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.8 * scale, 5), trunkMat);
    branch.rotation.z = Math.PI / 2.4;
    branch.position.set(0.8 * scale, 2.4 * scale, 0);
    tree.add(branch);
    tree.position.set(x, 0, z);
    scene.add(tree);
    colliders.push({ x, z, r: 0.7 * scale });
    hideSpots.push({ x: x + 0.9, z: z + 0.4, y: 0 });
    highSpawns.push({ x: x + 0.85 * scale, y: 2.55 * scale, z, tree: true });
    if (scale > 1.05) highSpawns.push({ x: x - 0.4, y: 3.4 * scale, z: z + 0.3, tree: true });
  }

  for (let i = 0; i < 78; i += 1) {
    const x = (rand() - 0.5) * 120;
    const z = (rand() - 0.5) * 120;
    if (Math.hypot(x, z - 12) < 8) continue;
    if (Math.hypot(x + 16, z - 10) < 12) continue;
    if (Math.abs(x) < 3.2 && z < 16 && z > -40) continue;
    if (Math.hypot(x - 16, z + 18) < 9) continue;
    addTree(x, z, 0.85 + rand() * 0.55);
  }

  const fernMat = new THREE.MeshStandardMaterial({ color: "#1d3a22", roughness: 1 });
  for (let i = 0; i < 90; i += 1) {
    const x = (rand() - 0.5) * 110;
    const z = (rand() - 0.5) * 110;
    if (Math.hypot(x + 16, z - 10) < 11) continue;
    const fern = new THREE.Mesh(new THREE.ConeGeometry(0.45 + rand() * 0.3, 0.8 + rand() * 0.5, 5), fernMat);
    fern.position.set(x, 0.4, z);
    scene.add(fern);
    hideSpots.push({ x, z, y: 0 });
    floorSpawns.push({ x, y: 0.12, z });
  }

  const rockMat = new THREE.MeshStandardMaterial({ color: "#3a3d38", roughness: 1 });
  for (let i = 0; i < 28; i += 1) {
    const x = (rand() - 0.5) * 100;
    const z = (rand() - 0.5) * 100;
    if (Math.hypot(x + 16, z - 10) < 11) continue;
    const h = 0.5 + rand() * 1.1;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(h, 0), rockMat);
    rock.position.set(x, h * 0.45, z);
    rock.rotation.set(rand(), rand(), rand());
    scene.add(rock);
    colliders.push({ x, z, r: h * 0.8 });
    floorSpawns.push({ x: x + 1.1, y: 0.12, z });
    if (h > 0.9) highSpawns.push({ x, y: h * 0.95, z, tree: false });
  }

  const logMat = new THREE.MeshStandardMaterial({ color: "#3a2a1c", roughness: 1 });
  for (let i = 0; i < 16; i += 1) {
    const x = (rand() - 0.5) * 90;
    const z = (rand() - 0.5) * 90;
    if (Math.hypot(x + 16, z - 10) < 11) continue;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.4, 7), logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = rand() * Math.PI;
    log.position.set(x, 0.3, z);
    scene.add(log);
    hideSpots.push({ x, z, y: 0 });
    floorSpawns.push({ x, y: 0.18, z: z + 0.8 });
    highSpawns.push({ x, y: 0.62, z, tree: false });
  }

  for (let i = 0; i < 40; i += 1) {
    floorSpawns.push({
      x: (rand() - 0.5) * 70,
      y: 0.12,
      z: (rand() - 0.5) * 70,
    });
  }

  // A readable starter lizard spot on the path ahead of the player.
  floorSpawns.unshift({ x: 0.6, y: 0.12, z: 7.2 });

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
    const zooScale = Math.min(3.4, Math.max(1, meters / 8));
    const houseScale = Math.min(3.2, Math.max(1, houseSize / 4));

    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(5.5 * zooScale, 24),
      new THREE.MeshStandardMaterial({ color: "#2a3324", roughness: 1 }),
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.03;
    zoo.add(pad);

    const fenceMat = new THREE.MeshStandardMaterial({ color: "#6a5438", roughness: 1 });
    const posts = Math.round(10 + zooScale * 6);
    for (let i = 0; i < posts; i += 1) {
      const a = (i / posts) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1 + zooScale * 0.15, 0.16), fenceMat);
      post.position.set(Math.cos(a) * 5.2 * zooScale, 0.55, Math.sin(a) * 5.2 * zooScale);
      zoo.add(post);
    }

    const enclosureCount = Math.min(10, 1 + Math.floor(meters / 6));
    for (let i = 0; i < enclosureCount; i += 1) {
      const a = (i / enclosureCount) * Math.PI * 2;
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.35, 1.3),
        new THREE.MeshStandardMaterial({ color: "#3d4a32", roughness: 1 }),
      );
      box.position.set(Math.cos(a) * 2.6 * zooScale, 0.2, Math.sin(a) * 2.6 * zooScale);
      zoo.add(box);
    }

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.45, 0.1),
      new THREE.MeshStandardMaterial({ color: "#8a7348", roughness: 0.9 }),
    );
    sign.position.set(0, 1.15, 5.4 * zooScale);
    zoo.add(sign);

    const hutW = 2.4 * houseScale;
    const hutH = 1.8 * houseScale;
    const hut = new THREE.Mesh(
      new THREE.BoxGeometry(hutW, hutH, hutW),
      new THREE.MeshStandardMaterial({ color: "#5a4632", roughness: 1 }),
    );
    hut.position.set(0, hutH / 2, 0);
    house.add(hut);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(hutW * 0.85, 1.1 * houseScale, 4),
      new THREE.MeshStandardMaterial({ color: "#3a2a1c", roughness: 1 }),
    );
    roof.position.set(0, hutH + 0.45 * houseScale, 0);
    roof.rotation.y = Math.PI / 4;
    house.add(roof);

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
      marker.visible = on;
    });
  }

  function blocked(x, z, radius = 0.45) {
    if (Math.abs(x) > 74 || Math.abs(z) > 74) return true;
    for (const c of colliders) {
      if (c.house) continue;
      if (Math.hypot(x - c.x, z - c.z) < c.r + radius) return true;
    }
    return false;
  }

  return {
    colliders,
    hideSpots,
    floorSpawns,
    highSpawns,
    rebuildZoo,
    setTrailVisible,
    blocked,
    water,
    zooCenter: { x: -16, z: 10 },
  };
}
