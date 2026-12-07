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
    this.createLeftArm();
    this.createRightArm();
    this.createButtons();
    this.createNose();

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

createLeftArm() {
  const armMaterial = new THREE.MeshStandardMaterial({
    color: 0x684027,
    roughness: 1,
  });

  // Create a smooth, rounded twig between several points
  const createTwig = (points, radius) => {
    const curve = new THREE.CatmullRomCurve3(
      points.map(point => new THREE.Vector3(...point))
    );

    const geometry = new THREE.TubeGeometry(
      curve,
      16,
      radius,
      8,
      false
    );

    const twig = new THREE.Mesh(geometry, armMaterial);
    this.group.add(twig);
  };

  // Main arm: a natural bend from the shoulder to the hand
  createTwig([
    [-0.48, 2.45, 0],
    [-0.75, 2.48, 0],
    [-1.05, 2.62, 0],
    [-1.30, 2.82, 0],
  ], 0.075);

  // Three small branches at the very end of the arm
  createTwig([
    [-1.30, 2.82, 0],
    [-1.48, 2.84, 0],
    [-1.75, 2.84, 0],
  ], 0.045);

  createTwig([
    [-1.30, 2.82, 0],
    [-1.36, 2.98, 0],
    [-1.35, 3.13, 0],
  ], 0.045);

  createTwig([
    [-1.30, 2.82, 0],
    [-1.18, 2.96, 0],
    [-1.08, 3.05, 0],
  ], 0.045);
}

createRightArm() {
  const armMaterial = new THREE.MeshStandardMaterial({
    color: 0x684027,
    roughness: 1,
  });

  // Create a smooth, rounded twig
  const createTwig = (points, radius) => {
    const curve = new THREE.CatmullRomCurve3(
      points.map(point => new THREE.Vector3(...point))
    );

    const geometry = new THREE.TubeGeometry(
      curve,
      16,
      radius,
      8,
      false
    );

    const twig = new THREE.Mesh(geometry, armMaterial);
    this.group.add(twig);
  };

  // Main arm: a natural bend from the shoulder to the hand
  createTwig([
    [0.48, 2.45, 0],
    [0.75, 2.48, 0],
    [1.05, 2.62, 0],
    [1.30, 2.82, 0],
  ], 0.075);

  // Three small branches at the end of the arm
  createTwig([
    [1.30, 2.82, 0],
    [1.48, 2.84, 0],
    [1.75, 2.84, 0],
  ], 0.045);

  createTwig([
    [1.30, 2.82, 0],
    [1.36, 2.98, 0],
    [1.35, 3.13, 0],
  ], 0.045);

  createTwig([
    [1.30, 2.82, 0],
    [1.18, 2.96, 0],
    [1.08, 3.05, 0],
  ], 0.045);
}

createButtons() {
  const buttonMaterial = new THREE.MeshStandardMaterial({
    color: 0x202020,
    roughness: 1,
  });

  this.buttons = [];

  const createButton = (body, bodyRadius, x, y, radius) => {
    const geometry = new THREE.SphereGeometry(
      radius,
      32,
      24
    );

    // Give the coal a slightly irregular shape
    const position = geometry.attributes.position;

    for (let i = 0; i < position.count; i++) {
      const px = position.getX(i);
      const py = position.getY(i);
      const pz = position.getZ(i);

      const nx = px / radius;
      const ny = py / radius;
      const nz = pz / radius;

      const irregularity =
        1 + 0.045 * Math.sin(nx * 4 + ny * 3)
        * Math.cos(nz * 4 - ny * 2);

      position.setXYZ(
        i,
        px * irregularity,
        py * irregularity,
        pz * irregularity
      );
    }

    geometry.computeVertexNormals();

    const button = new THREE.Mesh(
      geometry,
      buttonMaterial
    );

    // Flatten the coal against Olaf's body
    button.scale.set(1.05, 0.95, 0.55);

    // Calculate the exact front surface of the snowball
    const verticalRadius = bodyRadius * body.scale.y;
    const horizontalRadius = bodyRadius * body.scale.x;
    const depthRadius = bodyRadius * body.scale.z;

    const offsetX = (x - body.position.x) / horizontalRadius;
    const offsetY = (y - body.position.y) / verticalRadius;

    const surfaceZ = depthRadius * Math.sqrt(
      Math.max(0, 1 - offsetX ** 2 - offsetY ** 2)
    );

    button.position.set(
      x,
      y,
      body.position.z + surfaceZ + 0.025
    );

    this.group.add(button);
    this.buttons.push(button);
  };

  // One coal button on Olaf's middle snowball
  createButton(this.upperBody, 0.65, 0, 2.25, 0.14);

  // Two larger coal buttons on Olaf's lower snowball
  createButton(this.lowerBody, 0.85, -0.02, 1.35, 0.17);
  createButton(this.lowerBody, 0.85, 0.02, 0.68, 0.16);
}

createNose() {
  const noseMaterial = new THREE.MeshStandardMaterial({
    color: 0xff7518,
    roughness: 0.85,
  });

  // Tapered carrot shape
  const noseGeometry = new THREE.CylinderGeometry(
    0.015, // Narrow tip
    0.14,  // Wider base
    0.72,  // Length
    16,
    4
  );

  this.nose = new THREE.Mesh(
    noseGeometry,
    noseMaterial
  );

  // Point the carrot forward
  this.nose.rotation.x = Math.PI / 2;

  // Position it on the front of Olaf's head
  this.nose.position.set(0, 3.42, 0.94);

  this.group.add(this.nose);
}

}

