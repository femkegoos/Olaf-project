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
    this.createLeftArm();
    this.createRightArm();
    this.createButtons();
   
    this.createHead();
    this.createEyes();
    this.createEyebrows();
    this.createNose();
    this.createHair();
    this.createMouth();
    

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
         1 + 0.25 * Math.exp(-Math.pow((normalizedY + 0.12) / 0.45, 2));

    const topShape = 1 - 0.18 * Math.max(0, normalizedY);
    const bottomShape = 1 - 0.2 * Math.max(0, -normalizedY);

    const width = cheekShape * topShape * bottomShape;
    const flattenedZ = z < 0 ? z * 0.45 : z;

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
  this.head.scale.set(0.95, 1.24, 0.92);

  // Position the head above the upper body
  this.head.position.set(0, 3.38, 0);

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
    color: 0xf46a14,
    roughness: 0.85,
  });

  // Tapered carrot shape
  const noseGeometry = new THREE.CylinderGeometry(
    0.045, // Narrow tip
    0.135,  // Wider base
    0.38,  // Length
    20,
    6
  );

  const pos = noseGeometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const bump = 1 + 0.06 * Math.sin(vy * 14 + vx * 10);
      pos.setXYZ(i, vx * bump, vy, vz * bump);
    }
    noseGeometry.computeVertexNormals();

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

createEyes() {
  const whiteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.3,
  });

  const socketMaterial = new THREE.MeshStandardMaterial({
    color: 0xaabdc7,
    roughness: 0.8,
  });

  const pupilMaterial = new THREE.MeshStandardMaterial({
    color: 0x080808,
    roughness: 0.15,
  });

  const highlightMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
  });

  this.eyes = [];

  const eyePositions = [
    { x: -0.19, y: 3.66, size: 0.205, pupilX: 0.025 },
    { x: 0.17, y: 3.63, size: 0.18, pupilX: -0.025 },
  ];

  eyePositions.forEach((position) => {
    const eye = new THREE.Group();

    // Blue-grey eye socket
    const socket = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 32),
      socketMaterial
    );

    socket.scale.set(
      position.size * 1.16,
      position.size * 1.22,
      position.size * 0.52
    );

    eye.add(socket);

    // Large white eyeball
    const eyeball = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 32),
      whiteMaterial
    );

    eyeball.position.z = 0.035;

    eyeball.scale.set(
      position.size * 0.88,
      position.size,
      position.size * 0.68
    );

    eye.add(eyeball);

    // Large black pupil
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 32),
      pupilMaterial
    );

    pupil.position.set(
      position.pupilX,
      0.01,
      0.145
    );

    pupil.scale.set(0.085, 0.095, 0.045);

    eye.add(pupil);

    // Small reflection in the pupil
    const highlight = new THREE.Mesh(
      new THREE.SphereGeometry(1, 16, 16),
      highlightMaterial
    );

    highlight.position.set(
      position.pupilX - 0.025,
      0.045,
      0.181
    );

    highlight.scale.set(0.018, 0.018, 0.012);

    eye.add(highlight);

    // Calculate the actual front surface of Olaf's shaped head
    const headRadius = 0.65;

    const normalizedY =
      (position.y - this.head.position.y) /
      (headRadius * this.head.scale.y);

    const cheekShape =
      1 + 0.25 * Math.exp(-Math.pow(
        (normalizedY - 0.05) / 0.5,
        2
      ));

    const topShape =
      1 - 0.05 * Math.max(0, normalizedY);

    const bottomShape =
      1 - 0.35 * Math.max(0, -normalizedY);

    const width = cheekShape * topShape * bottomShape;

    const normalizedX =
      (position.x - this.head.position.x) /
      (headRadius * this.head.scale.x * width);

    const surfaceZ =
      this.head.position.z +
      headRadius * this.head.scale.z * width *
      Math.sqrt(Math.max(
        0,
        1 - normalizedX ** 2 - normalizedY ** 2
      ));

    eye.position.set(
      position.x,
      position.y,
      surfaceZ - 0.045
    );

    this.group.add(eye);
    this.eyes.push(eye);
  });
}

  // Get the front surface of Olaf's head
  getHeadSurface(x, y) {
    const radius = 0.65;

    const normalizedY =
      (y - this.head.position.y) / (radius * this.head.scale.y);

    const cheekShape =
      1 + 0.25 * Math.exp(-Math.pow((normalizedY + 0.12) / 0.45, 2));

    const topShape = 1 - 0.18 * Math.max(0, normalizedY);
    const bottomShape = 1 - 0.2 * Math.max(0, -normalizedY);

    const width = cheekShape * topShape * bottomShape;

    const normalizedX =
      (x - this.head.position.x) / (radius * this.head.scale.x * width);

    return (
      this.head.position.z +
      radius *
        this.head.scale.z *
        width *
        Math.sqrt(Math.max(0, 1 - normalizedX ** 2 - normalizedY ** 2))
    );
  }

createEyebrows() {
  const eyebrowMaterial = new THREE.MeshStandardMaterial({
    color: 0x382519,
    roughness: 1,
    side: THREE.DoubleSide,
  });

  const createEyebrow = (points) => {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, y]) =>
        new THREE.Vector3(x, y, 0)
      )
    );

    const vertices = [];
    const indices = [];
    const segments = 24;
    const maxWidth = 0.038;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();

      // Direction across the eyebrow
      const perpendicular = new THREE.Vector3(
        -tangent.y,
        tangent.x,
        0
      ).normalize();

      // Taper both ends, keeping the middle thicker
      const taper = Math.pow(
        Math.sin(Math.PI * t),
        0.65
      );

      const width = maxWidth * taper;

      for (const side of [-1, 1]) {
        const x = point.x + perpendicular.x * width * side;
        const y = point.y + perpendicular.y * width * side;
        const z = this.getHeadSurface(x, y) + 0.045;

        vertices.push(x, y, z);
      }

      if (i < segments) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;

        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(vertices, 3)
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const eyebrow = new THREE.Mesh(
      geometry,
      eyebrowMaterial
    );

    this.group.add(eyebrow);
  };

  // Olaf's left eyebrow
  createEyebrow([
    [-0.34, 3.91],
    [-0.26, 3.97],
    [-0.17, 3.99],
    [-0.09, 3.95],
  ]);

  // Olaf's right eyebrow
  createEyebrow([
    [0.09, 3.95],
    [0.17, 3.99],
    [0.26, 3.97],
    [0.34, 3.91],
  ]);
}

createHair() {
  const hairMaterial = new THREE.MeshStandardMaterial({
    color: 0x493020,
    roughness: 1,
  });

  // Position the hair roots on top of Olaf's head
  const getCrownRoot = (xOffset) => {
    const radius = 0.65;

    const normalizedX =
      xOffset / (radius * this.head.scale.x);

    const y =
      this.head.position.y +
      radius * this.head.scale.y *
      Math.sqrt(Math.max(0, 1 - normalizedX ** 2));

    return new THREE.Vector3(
      this.head.position.x + xOffset,
      y - 0.015,
      this.head.position.z
    );
  };

  // Create a thin, curved twig with a pointed end
  const createTwig = (points, thickness = 0.014) => {
    const curve = new THREE.CatmullRomCurve3(points);

    const geometry = new THREE.TubeGeometry(
      curve,
      24,
      thickness,
      6,
      false
    );

    const twig = new THREE.Mesh(
      geometry,
      hairMaterial
    );

    this.group.add(twig);

    // Add a small pointed tip
    const tip = curve.getPointAt(1);
    const direction = curve.getTangentAt(1).normalize();
    const tipLength = thickness * 3;

    const tipGeometry = new THREE.ConeGeometry(
      thickness,
      tipLength,
      6
    );

    const pointedTip = new THREE.Mesh(
      tipGeometry,
      hairMaterial
    );

    pointedTip.position.copy(tip).addScaledVector(
      direction,
      tipLength / 2
    );

    pointedTip.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction
    );

    this.group.add(pointedTip);
  };

  // Three roots close together on the crown
  const leftRoot = getCrownRoot(-0.045);
  const middleRoot = getCrownRoot(0);
  const rightRoot = getCrownRoot(0.045);

  // Left twig: bends outward to the left
  createTwig([
    leftRoot,
    new THREE.Vector3(-0.10, 4.23, 0.015),
    new THREE.Vector3(-0.20, 4.34, 0.025),
    new THREE.Vector3(-0.29, 4.39, 0.025),
  ]);

  // Middle twig: tallest and slightly curved
  createTwig([
    middleRoot,
    new THREE.Vector3(-0.01, 4.28, 0.015),
    new THREE.Vector3(0.015, 4.43, 0.02),
    new THREE.Vector3(0.08, 4.50, 0.015),
  ]);

  // Right twig: bends outward to the right
  createTwig([
    rightRoot,
    new THREE.Vector3(0.10, 4.23, -0.005),
    new THREE.Vector3(0.20, 4.34, -0.015),
    new THREE.Vector3(0.28, 4.40, -0.02),
  ]);
}

createMouth() {
  const mouthMaterial = new THREE.MeshBasicMaterial({
    color: 0x142b3b,
    side: THREE.DoubleSide,
  });

  // Create Olaf's wide, open smile
  const mouthShape = new THREE.Shape();

  mouthShape.moveTo(-0.32, 3.30);

  // Upper edge of the mouth
  mouthShape.quadraticCurveTo(
    -0.16, 3.39,
    0, 3.36
  );

  mouthShape.quadraticCurveTo(
    0.18, 3.39,
    0.32, 3.30
  );

  // Right side
  mouthShape.quadraticCurveTo(
    0.38, 3.22,
    0.34, 3.11
  );

  // Rounded bottom
  mouthShape.quadraticCurveTo(
    0.25, 2.94,
    0.08, 2.88
  );

  mouthShape.quadraticCurveTo(
    -0.10, 2.86,
    -0.24, 2.97
  );

  // Left side
  mouthShape.quadraticCurveTo(
    -0.37, 3.10,
    -0.32, 3.30
  );

  const geometry = new THREE.ShapeGeometry(
    mouthShape,
    32
  );

  // Project the mouth onto the curved surface of Olaf's head
  const positions = geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);

    const radius = 0.65;

    const normalizedY =
      (y - this.head.position.y) /
      (radius * this.head.scale.y);

    const cheekShape =
      1 + 0.25 * Math.exp(
        -Math.pow((normalizedY - 0.05) / 0.5, 2)
      );

    const topShape =
      1 - 0.05 * Math.max(0, normalizedY);

    const bottomShape =
      1 - 0.35 * Math.max(0, -normalizedY);

    const width =
      cheekShape * topShape * bottomShape;

    const normalizedX =
      (x - this.head.position.x) /
      (radius * this.head.scale.x * width);

    const surfaceZ =
      this.head.position.z +
      radius * this.head.scale.z * width *
      Math.sqrt(Math.max(
        0,
        1 - normalizedX ** 2 - normalizedY ** 2
      ));

    positions.setZ(i, surfaceZ + 0.035);
  }

  geometry.computeVertexNormals();

  this.mouth = new THREE.Mesh(
    geometry,
    mouthMaterial
  );

  this.mouth.renderOrder = 2;

  this.group.add(this.mouth);
}


}

