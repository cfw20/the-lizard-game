import * as THREE from "three";

export function createPlayer(camera, canvas, world) {
  const keys = new Set();
  const state = {
    yaw: 0,
    pitch: 0,
    velocity: new THREE.Vector3(),
    locked: false,
    dragging: false,
    touchMoveX: 0,
    touchMoveZ: 0,
    holdHeight: true,
    vy: 0,
    grounded: true,
    jumpQueued: false,
  };

  let currentWorld = world;
  camera.position.set(0, 1.65, 12);
  camera.rotation.order = "YXZ";

  function applyLook() {
    camera.rotation.y = state.yaw;
    camera.rotation.x = state.pitch;
  }
  applyLook();

  function onKey(e, down) {
    const key = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "spacebar"].includes(key) || ["w", "a", "s", "d"].includes(key)) {
      e.preventDefault();
    }
    if (down) keys.add(key === " " ? "space" : key);
    else keys.delete(key === " " ? "space" : key);
    if (down && (key === " " || key === "spacebar")) state.jumpQueued = true;
  }

  window.addEventListener("keydown", (e) => onKey(e, true));
  window.addEventListener("keyup", (e) => onKey(e, false));

  const coarse = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;

  canvas.addEventListener("click", () => {
    if (!coarse && document.pointerLockElement !== canvas) canvas.requestPointerLock?.();
  });
  document.addEventListener("pointerlockchange", () => {
    state.locked = document.pointerLockElement === canvas;
  });
  canvas.addEventListener("mousedown", () => {
    state.dragging = true;
  });
  window.addEventListener("mouseup", () => {
    state.dragging = false;
  });
  window.addEventListener("mousemove", (e) => {
    if (!state.locked && !state.dragging) return;
    state.yaw -= e.movementX * 0.0022;
    state.pitch -= e.movementY * 0.0022;
    state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch));
    applyLook();
  });

  function setTouchMove(strafe, forward) {
    state.touchMoveX = strafe;
    state.touchMoveZ = forward;
  }

  function addLook(dx, dy) {
    state.yaw -= dx * 0.005;
    state.pitch -= dy * 0.005;
    state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch));
    applyLook();
  }

  function jump() {
    if (!state.grounded) return false;
    state.vy = 6.8;
    state.grounded = false;
    state.jumpQueued = false;
    return true;
  }

  function setWorld(nextWorld) {
    currentWorld = nextWorld;
  }

  function resetPosition() {
    camera.position.set(0, 1.65, 12);
    state.yaw = 0;
    state.pitch = 0;
    state.vy = 0;
    state.grounded = true;
    state.holdHeight = true;
    applyLook();
  }

  function update(dt) {
    const forward = new THREE.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
    const right = new THREE.Vector3(Math.cos(state.yaw), 0, -Math.sin(state.yaw));
    const wish = new THREE.Vector3();
    if (keys.has("w")) wish.add(forward);
    if (keys.has("s")) wish.sub(forward);
    if (keys.has("d")) wish.add(right);
    if (keys.has("a")) wish.sub(right);
    if (state.touchMoveZ) wish.addScaledVector(forward, state.touchMoveZ);
    if (state.touchMoveX) wish.addScaledVector(right, state.touchMoveX);
    if (keys.has("arrowup")) state.pitch = Math.min(1.2, state.pitch + 1.4 * dt);
    if (keys.has("arrowdown")) state.pitch = Math.max(-1.2, state.pitch - 1.4 * dt);
    if (keys.has("arrowleft")) state.yaw += 1.6 * dt;
    if (keys.has("arrowright")) state.yaw -= 1.6 * dt;
    applyLook();

    if (state.jumpQueued || keys.has("space")) jump();

    const speed = keys.has("shift") ? 7.2 : 4.4;
    if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(speed);
    const feet = Math.max(0, camera.position.y - 1.65);
    const travel = Math.hypot(wish.x, wish.z) * dt;
    const steps = Math.max(1, Math.ceil(travel / 0.16));
    for (let i = 0; i < steps; i += 1) {
      const nextX = camera.position.x + (wish.x * dt) / steps;
      const nextZ = camera.position.z + (wish.z * dt) / steps;
      if (!currentWorld.blocked(nextX, camera.position.z, 0.45, feet)) camera.position.x = nextX;
      if (!currentWorld.blocked(camera.position.x, nextZ, 0.45, feet)) camera.position.z = nextZ;
    }

    if (state.holdHeight) {
      state.vy -= 13 * dt;
      camera.position.y += state.vy * dt;
      if (camera.position.y <= 1.65) {
        camera.position.y = 1.65;
        state.vy = 0;
        state.grounded = true;
      }
    }

    if (state.grounded && currentWorld.eject) {
      const freed = currentWorld.eject(camera.position.x, camera.position.z, 0.45);
      if (freed && !currentWorld.blocked(freed.x, freed.z, 0.45, 0)) {
        camera.position.x = freed.x;
        camera.position.z = freed.z;
      }
    }
  }

  return { state, keys, update, camera, setTouchMove, addLook, jump, setWorld, resetPosition };
}
