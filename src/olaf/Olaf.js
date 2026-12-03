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
    this.createLowerBody();
    this.createUpperBody();
    this.createHead();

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

  createLowerBody() {
    // Geometry for Olaf's lower snowball
    const bodyGeometry = new THREE.SphereGeometry(
      0.85,
      32,
      32
    );

    this.lowerBody = new THREE.Mesh(
      bodyGeometry,
      this.snowMaterial
    );

    // Shape and position the lower body above the feet
    this.lowerBody.scale.set(1, 0.95, 0.9);
    this.lowerBody.position.set(0, 1.05, 0);

    // Add the lower body to Olaf's main group
    this.group.add(this.lowerBody);
  }

  createUpperBody() {
  // Geometry for Olaf's upper snowball
  const bodyGeometry = new THREE.SphereGeometry(
    0.65,
    32,
    32
  );

  this.upperBody = new THREE.Mesh(
    bodyGeometry,
    this.snowMaterial
  );

  // Shape and position the upper body above the lower body
  this.upperBody.scale.set(1, 0.95, 0.9);
  this.upperBody.position.set(0, 2.25, 0);

  // Add the upper body to Olaf's main group
  this.group.add(this.upperBody);
}
createHead() {
  // Base geometry for Olaf's characteristic head
  const headGeometry = new THREE.SphereGeometry(
    0.65,
    48,
    48
  );

  // Modify the vertices to create Olaf's head shape
  const position = headGeometry.attributes.position;

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);

    // Normalized vertical position
    const normalizedY = y / 0.65;

    // Wider cheeks and a narrower top and bottom
    const cheekShape =
         1 + 0.25 * Math.exp(-Math.pow((normalizedY - 0.05) / 0.5, 2));

    const topShape = 1 - 0.05 * Math.max(0, normalizedY);
    const bottomShape = 1 - 0.35 * Math.max(0, -normalizedY);

    const width = cheekShape * topShape * bottomShape;

    // Flatten the back of Olaf's head
    const flattenedZ = z < 0
    ? z * 0.15
    : z;

    position.setXYZ(
    i,
    x * width,
    y,
    flattenedZ * width
    );
  }

  headGeometry.computeVertexNormals();

  this.head = new THREE.Mesh(
    headGeometry,
    this.snowMaterial
  );

  // Give Olaf's head its elongated proportions
  this.head.scale.set(1.00, 1.2, 0.9);

  // Position the head above the upper body
  this.head.position.set(0, 3.35, 0);

  // Add the head to Olaf's main group
  this.group.add(this.head);
}
}

