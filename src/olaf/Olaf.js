import * as THREE from 'three';

export class Olaf {
  constructor(scene, groundY = 0) {
    this.scene = scene;
    this.groundY = groundY;

    // Main group containing Olaf's complete body
    this.group = new THREE.Group();

    // Olaf should be bigger than the Snowgies
    this.scale = 2.5;
    this.group.scale.setScalar(this.scale);

    // Shared snow material
    this.snowMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
    });

    // Build Olaf
    this.createFeet();

    // Position Olaf on the snow ground
    this.group.position.set(0, this.groundY, 0);

    // Add Olaf to the existing Three.js scene
    this.scene.add(this.group);
  }

  createFeet() {
    const footGeometry = new THREE.SphereGeometry(
      0.35,
      32,
      24
    );

    // Left foot
    this.leftFoot = new THREE.Mesh(
      footGeometry,
      this.snowMaterial
    );

    this.leftFoot.scale.set(0.85, 0.55, 1.1);
    this.leftFoot.position.set(-0.3, 0.2, 0);

    // Right foot
    this.rightFoot = new THREE.Mesh(
      footGeometry,
      this.snowMaterial
    );

    this.rightFoot.scale.set(0.85, 0.55, 1.1);
    this.rightFoot.position.set(0.3, 0.2, 0);

    // Add both feet to Olaf's main group
    this.group.add(this.leftFoot);
    this.group.add(this.rightFoot);
  }
}
