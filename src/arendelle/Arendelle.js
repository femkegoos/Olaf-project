import * as THREE from 'three';

export class Arendelle {
  constructor(scene, groundY = 0) {
    this.scene = scene;
    this.groundY = groundY;

    // Main group containing the complete Arendelle village
    this.group = new THREE.Group();
    this.group.name = 'Arendelle';

    // Add Arendelle to the existing Three.js scene
    this.scene.add(this.group);
  }
}