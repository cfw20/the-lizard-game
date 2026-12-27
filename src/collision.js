export function hitsJumpObstacle(x, z, radius, obstacle) {
  const dx = x - obstacle.x;
  const dz = z - obstacle.z;
  const cos = Math.cos(obstacle.yaw);
  const sin = Math.sin(obstacle.yaw);
  const localX = dx * cos - dz * sin;
  const localZ = dx * sin + dz * cos;
  return Math.abs(localX) < obstacle.halfLength + radius && Math.abs(localZ) < obstacle.halfThick + radius;
}

export function jumpObstacleExit(x, z, radius, obstacle) {
  if (!hitsJumpObstacle(x, z, radius, obstacle)) return null;
  const dx = x - obstacle.x;
  const dz = z - obstacle.z;
  const cos = Math.cos(obstacle.yaw);
  const sin = Math.sin(obstacle.yaw);
  let localX = dx * cos - dz * sin;
  let localZ = dx * sin + dz * cos;
  const limitX = obstacle.halfLength + radius + 0.02;
  const limitZ = obstacle.halfThick + radius + 0.02;
  const pushX = limitX - Math.abs(localX);
  const pushZ = limitZ - Math.abs(localZ);
  if (pushZ <= pushX) localZ = (localZ < 0 ? -1 : 1) * limitZ;
  else localX = (localX < 0 ? -1 : 1) * limitX;
  return {
    x: obstacle.x + localX * cos + localZ * sin,
    z: obstacle.z - localX * sin + localZ * cos,
  };
}
