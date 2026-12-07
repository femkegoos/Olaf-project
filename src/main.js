
import * as THREE from 'three';
import { GUI } from 'dat.gui';
import 'dat.gui/build/dat.gui.css';
import { SceneManager } from './scene/SceneManager.js';
import { Snowgie } from './snowgie/Snowgie.js';
import { createSnowgiePopulation } from './snowgie/SnowgiePopulation.js';
import { Olaf } from './olaf/Olaf.js';
import { Arendelle } from './arendelle/Arendelle.js';
import './style.css';

const canvas = document.querySelector('#scene');
const sceneManager = new SceneManager(canvas);

// Create Arendelle in the existing scene
const arendelle = new Arendelle(
  sceneManager.scene,
  sceneManager.ground.position.y,
);

// Environment settings
const environmentSettings = { darkness: 0 };
const gui = new GUI();

gui.add(environmentSettings, 'darkness', 0, 1, 0.01)
  .name('Donkerte')
  .onChange((darkness) => sceneManager.setEnvironmentDarkness(darkness));

// Camera settings
const cameraSettings = { rotationSpeed: 0 };

gui.add(cameraSettings, 'rotationSpeed', 0, 5, 0.1)
  .name('Camerasnelheid')
  .onChange((speed) => sceneManager.setCameraRotationSpeed(speed));

// Create Olaf in the existing scene
const olaf = new Olaf(
  sceneManager.scene,
  sceneManager.ground.position.y,
);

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

// Snowgie movement settings
const movementSettings = { speed: snowgies[0].movementSpeed };

gui.add(movementSettings, 'speed', 0, 5, 0.1)
  .name('Wandelsnelheid')
  .onChange((speed) => {
    snowgies.forEach((snowgie) => {
      snowgie.movementSpeed = speed;
    });
  });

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

  selectedSnowgie = null;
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
      24,
      (snowgie.modelHeight * bounds.height * sceneManager.camera.zoom)
        / (sceneManager.camera.top - sceneManager.camera.bottom)
        * 0.7,
    );

    if (distance <= hitRadius && distance < nearestDistance) {
      selectedSnowgie = snowgie;
      nearestDistance = distance;
    }
  });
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
    snowgie.update(
      delta,
      snowgie === selectedSnowgie ? movementInput : null,
    );
  });

  sceneManager.updateCamera(delta);
  sceneManager.render();
}

sceneManager.renderer.setAnimationLoop(animate);
