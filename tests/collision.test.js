import test from "node:test";
import assert from "node:assert/strict";
import { hitsJumpObstacle, jumpObstacleExit } from "../src/collision.js";

const pathLog = {
  x: 0,
  z: 8.3,
  yaw: 0,
  halfLength: 2.6,
  halfThick: 0.4,
};

test("a fallen log blocks a walker and a jump clears it", () => {
  assert.equal(hitsJumpObstacle(0, 9.0, 0.45, pathLog), true);
  assert.equal(hitsJumpObstacle(0, 11.4, 0.45, pathLog), false);
  assert.equal(hitsJumpObstacle(0, 7.2, 0.45, pathLog), false);
});

test("a diagonal log still blocks the player", () => {
  const diagonal = { ...pathLog, yaw: Math.PI / 4, halfLength: 2.2 };
  assert.equal(hitsJumpObstacle(0, 8.3, 0.45, diagonal), true);
  const exit = jumpObstacleExit(0, 8.3, 0.45, diagonal);
  assert.ok(exit);
  assert.equal(hitsJumpObstacle(exit.x, exit.z, 0.45, diagonal), false);
});
