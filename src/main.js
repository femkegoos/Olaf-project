import * as THREE from 'three';
import { SceneManager } from './scene/SceneManager.js';
import { Snowgie } from './snowgie/Snowgie.js';
import { createSnowgiePopulation } from './snowgie/SnowgiePopulation.js';
import './style.css';

const canvas = document.querySelector('#scene');
const sceneManager = new SceneManager(canvas);
const snowgies = [
  new Snowgie(sceneManager.scene, sceneManager.ground.position.y, {
    camera: sceneManager.camera,
  }),
  ...createSnowgiePopulation(
    sceneManager.scene,
    sceneManager.ground.position.y,
    sceneManager.camera,
    35,
  ),
];
snowgies.forEach((snowgie) => snowgie.setNeighbors(snowgies));
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const pressedKeys = new Set();
const movementInput = new THREE.Vector3();
let selectedSnowgie = null;

canvas.addEventListener('pointerdown', (event) => {
  const bounds = canvas.getBoundingClientRect();
  pointer.set(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
  );
  raycaster.setFromCamera(pointer, sceneManager.camera);

  const snowgieGroups = snowgies
    .map((snowgie) => snowgie.group)
    .filter(Boolean);
  const intersections = raycaster.intersectObjects(snowgieGroups, true);
  if (intersections.length > 0) {
    let clickedObject = intersections[0].object;
    while (clickedObject && !snowgies.some((snowgie) => snowgie.group === clickedObject)) {
      clickedObject = clickedObject.parent;
    }
    selectedSnowgie = snowgies.find((snowgie) => snowgie.group === clickedObject) || null;
  } else {
    let nearestSnowgie = null;
    let nearestDistance = Infinity;
    snowgies.forEach((snowgie) => {
      if (!snowgie.group) {
        return;
      }

      const screenPosition = snowgie.group.position
        .clone()
        .add(new THREE.Vector3(0, snowgie.modelHeight / 2, 0))
        .project(sceneManager.camera);
      const distanceX = (screenPosition.x - pointer.x) * bounds.width / 2;
      const distanceY = (screenPosition.y - pointer.y) * bounds.height / 2;
      const distance = Math.hypot(distanceX, distanceY);
      const hitRadius = Math.max(
        12,
        (snowgie.modelHeight * bounds.height * sceneManager.camera.zoom)
          / (sceneManager.camera.top - sceneManager.camera.bottom)
          * 0.7,
      );
      if (distance <= hitRadius && distance < nearestDistance) {
        nearestSnowgie = snowgie;
        nearestDistance = distance;
      }
    });
    selectedSnowgie = nearestSnowgie;
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    selectedSnowgie = null;
    pressedKeys.clear();
    return;
  }

  if (selectedSnowgie && event.key.startsWith('Arrow')) {
    event.preventDefault();
    pressedKeys.add(event.key);
  }
});

window.addEventListener('keyup', (event) => {
  pressedKeys.delete(event.key);
});

window.addEventListener('blur', () => {
  pressedKeys.clear();
});

const clock = new THREE.Clock();
function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);
  movementInput.set(
    Number(pressedKeys.has('ArrowRight')) - Number(pressedKeys.has('ArrowLeft')),
    0,
    Number(pressedKeys.has('ArrowDown')) - Number(pressedKeys.has('ArrowUp')),
  );
  snowgies.forEach((snowgie) => {
    snowgie.update(delta, snowgie === selectedSnowgie ? movementInput : null);
  });
  sceneManager.updateCamera(delta, snowgies, selectedSnowgie);
  sceneManager.render();
}

sceneManager.renderer.setAnimationLoop(animate);
