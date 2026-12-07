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

    this.createPrototypeHouse();

   
  }

createPrototypeHouse() {
  const house = new THREE.Group();
  house.name = 'ArendelleFirstHouse';

  const width = 8;
  const depth = 7;
  const wallHeight = 5;
  const roofHeight = 3;

  // Create a procedural wooden plank texture
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 256;
  woodCanvas.height = 256;

  const woodContext = woodCanvas.getContext('2d');

  woodContext.fillStyle = '#789b94';
  woodContext.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    woodContext.fillStyle =
      y % 64 === 0 ? '#83a69d' : '#688c85';

    woodContext.fillRect(0, y, 256, 30);

    woodContext.strokeStyle = '#496b66';
    woodContext.lineWidth = 2;
    woodContext.strokeRect(0, y, 256, 30);
  }

  const woodTexture = new THREE.CanvasTexture(woodCanvas);
  woodTexture.colorSpace = THREE.SRGBColorSpace;
  woodTexture.wrapS = THREE.RepeatWrapping;
  woodTexture.wrapT = THREE.RepeatWrapping;
  woodTexture.repeat.set(2, 2);

  const wallMaterial = new THREE.MeshStandardMaterial({
    map: woodTexture,
    roughness: 0.9,
  });

  // Roof shingle texture
  const roofCanvas = document.createElement('canvas');
  roofCanvas.width = 256;
  roofCanvas.height = 256;

  const roofContext = roofCanvas.getContext('2d');
  roofContext.fillStyle = '#35465b';
  roofContext.fillRect(0, 0, 256, 256);

  const roofColors = ['#40546a', '#35465b', '#293b50', '#4b5c70'];

  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 7; column++) {
      const x = column * 40 + (row % 2) * 20 - 20;
      const y = row * 32;

      roofContext.fillStyle =
        roofColors[(row + column) % roofColors.length];

      roofContext.fillRect(x, y, 38, 29);

      roofContext.strokeStyle = '#253447';
      roofContext.lineWidth = 2;
      roofContext.strokeRect(x, y, 38, 29);
    }
  }

  const roofTexture = new THREE.CanvasTexture(roofCanvas);
  roofTexture.colorSpace = THREE.SRGBColorSpace;
  roofTexture.wrapS = THREE.RepeatWrapping;
  roofTexture.wrapT = THREE.RepeatWrapping;
  roofTexture.repeat.set(3, 3);

  const roofMaterial = new THREE.MeshStandardMaterial({
    map: roofTexture,
    roughness: 0.95,
  });

  // Dark wooden structural details
  const timberMaterial = new THREE.MeshStandardMaterial({
    color: '#49362d',
    roughness: 0.95,
  });

  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: '#777c80',
    roughness: 1,
  });

  const glassMaterial = new THREE.MeshStandardMaterial({
    color: '#8eb8ce',
    roughness: 0.25,
  });

  // Stone foundation
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.4, 0.4, depth + 0.4),
    stoneMaterial,
  );

  foundation.position.y = 0.2;
  house.add(foundation);

  // Wooden house walls
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(width, wallHeight, depth),
    wallMaterial,
  );

  walls.position.y = 0.4 + wallHeight / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  house.add(walls);

  // Front triangular gable
  const gableShape = new THREE.Shape();

  gableShape.moveTo(-width / 2, 0);
  gableShape.lineTo(0, roofHeight);
  gableShape.lineTo(width / 2, 0);
  gableShape.closePath();

  const gableGeometry = new THREE.ShapeGeometry(gableShape);

  const frontGable = new THREE.Mesh(
    gableGeometry,
    wallMaterial,
  );

  frontGable.position.set(0, wallHeight + 0.4, depth / 2 + 0.01);
  frontGable.castShadow = true;
  house.add(frontGable);

  // Back triangular gable
  const backGable = new THREE.Mesh(
    gableGeometry,
    wallMaterial,
  );

  backGable.position.set(0, wallHeight + 0.4, -depth / 2 - 0.01);
  backGable.rotation.y = Math.PI;
  house.add(backGable);

  // Steep Nordic roof
  const halfRoofWidth = width / 2 + 0.6;

  const roofLength = Math.sqrt(
    halfRoofWidth ** 2 + roofHeight ** 2,
  );

  const roofAngle = Math.atan2(roofHeight, halfRoofWidth);

  const roofGeometry = new THREE.BoxGeometry(
    roofLength,
    0.3,
    depth + 1,
  );

  const leftRoof = new THREE.Mesh(
    roofGeometry,
    roofMaterial,
  );

  leftRoof.position.set(
    -halfRoofWidth / 2,
    wallHeight + 0.4 + roofHeight / 2,
    0,
  );

  leftRoof.rotation.z = roofAngle;
  leftRoof.castShadow = true;
  house.add(leftRoof);

  const rightRoof = new THREE.Mesh(
    roofGeometry,
    roofMaterial,
  );

  rightRoof.position.set(
    halfRoofWidth / 2,
    wallHeight + 0.4 + roofHeight / 2,
    0,
  );

  rightRoof.rotation.z = -roofAngle;
  rightRoof.castShadow = true;
  house.add(rightRoof);

  // Wooden roof ridge
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.25, depth + 1),
    timberMaterial,
  );

  ridge.position.y = wallHeight + 0.4 + roofHeight;
  house.add(ridge);

  // Wooden beams on the front facade
  for (const x of [-3.8, 3.8]) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, wallHeight, 0.18),
      timberMaterial,
    );

    beam.position.set(x, 0.4 + wallHeight / 2, depth / 2 + 0.08);
    house.add(beam);
  }

  // Front door
  const door = new THREE.Group();

  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 2.6, 0.18),
    timberMaterial,
  );

  door.add(doorFrame);

  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 2.35, 0.09),
    new THREE.MeshStandardMaterial({
      color: '#76513d',
      roughness: 0.95,
    }),
  );

  doorPanel.position.z = 0.12;
  door.add(doorPanel);

  const doorHandle = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 16, 16),
    new THREE.MeshStandardMaterial({
      color: '#d6ae64',
      metalness: 0.5,
      roughness: 0.4,
    }),
  );

  doorHandle.position.set(0.45, 0, 0.2);
  door.add(doorHandle);

  door.position.set(0, 1.7, depth / 2 + 0.12);
  house.add(door);

  // Create two detailed front windows
  const createWindow = (x, y, z) => {
    const windowGroup = new THREE.Group();

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 1.45, 0.08),
      glassMaterial,
    );

    windowGroup.add(glass);

    // Wooden window frame
    const framePieces = [
      [0, 0.76, 1.4, 0.12],
      [0, -0.76, 1.4, 0.12],
      [-0.65, 0, 0.12, 1.6],
      [0.65, 0, 0.12, 1.6],
      [0, 0, 0.1, 1.4],
      [0, 0, 1.2, 0.1],
    ];

    framePieces.forEach(([px, py, w, h]) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, 0.13),
        timberMaterial,
      );

      bar.position.set(px, py, 0.06);
      windowGroup.add(bar);
    });

    windowGroup.position.set(x, y, z);
    house.add(windowGroup);
  };

  createWindow(-2.3, 2.9, depth / 2 + 0.12);
  createWindow(2.3, 2.9, depth / 2 + 0.12);

  // Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 2, 0.8),
    new THREE.MeshStandardMaterial({
      color: '#805e50',
      roughness: 1,
    }),
  );

  chimney.position.set(
    2.3,
    wallHeight + roofHeight - 0.4,
    -1,
  );

  chimney.castShadow = true;
  house.add(chimney);

  // Position the house outside the Snowgie area
  house.position.set(0, this.groundY, 43);

  // Face the entrance towards the snowy village centre
  house.rotation.y = Math.PI;

  this.group.add(house);

  this.house = house;
}


  
}