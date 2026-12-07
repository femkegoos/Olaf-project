import * as THREE from 'three';

// Boundaries of the central snowy area
export const WANDER_BOUNDS = {
  minX: -36,
  maxX: 36,
  minZ: -36,
  maxZ: 36,
};

// Keep Snowgies inside the snowy area
export function clampToWanderArea(position) {
  position.x = THREE.MathUtils.clamp(
    position.x,
    WANDER_BOUNDS.minX,
    WANDER_BOUNDS.maxX,
  );

  position.z = THREE.MathUtils.clamp(
    position.z,
    WANDER_BOUNDS.minZ,
    WANDER_BOUNDS.maxZ,
  );

  return position;
}

export function groundPositionFromScreenPoint(camera, ndcX, ndcY) {
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  const screenX = ndcX * (camera.right - camera.left) / 2;
  const screenY = ndcY * (camera.top - camera.bottom) / 2;
  const determinant = right.x * up.z - right.z * up.x;

  return new THREE.Vector3(
    (screenX * up.z - right.z * screenY) / determinant,
    0,
    (right.x * screenY - screenX * up.x) / determinant,
  );
}

export function createWanderTarget(camera) {
  let target;

  if (camera && Math.random() < 0.8) {
    target = groundPositionFromScreenPoint(
      camera,
      THREE.MathUtils.randFloatSpread(1.8),
      THREE.MathUtils.randFloatSpread(1.8),
    );
  } else {
    target = new THREE.Vector3(
      THREE.MathUtils.randFloat(
        WANDER_BOUNDS.minX,
        WANDER_BOUNDS.maxX,
      ),
      0,
      THREE.MathUtils.randFloat(
        WANDER_BOUNDS.minZ,
        WANDER_BOUNDS.maxZ,
      ),
    );
  }

  return clampToWanderArea(target);
}

export function getWanderRestBreakDuration(minSeconds = 2, maxSeconds = 8) {
  if (Math.random() >= 0.2) return 0;
  return THREE.MathUtils.randFloat(minSeconds, maxSeconds);
}
