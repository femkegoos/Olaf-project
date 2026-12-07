
import * as THREE from 'three';

export class Arendelle {
  constructor(scene, groundY = 0) {
    this.scene = scene;
    this.groundY = groundY;

    this.group = new THREE.Group();
    this.group.name = 'Arendelle';
    this.group.position.y = groundY;

    this.scene.add(this.group);

    this.createMaterials();
    this.createStreetNetwork();
    this.createMarketSquare();
    this.createVillageHouses();
    this.createStreetLamps();
    this.createVillageEntranceSign();
  }

  // Create a procedural wooden plank texture
  createWoodTexture(baseColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;

    const context = canvas.getContext('2d');

    context.fillStyle = baseColor;
    context.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 24) {
      context.fillStyle =
        y % 48 === 0
          ? 'rgba(255,255,255,0.10)'
          : 'rgba(0,0,0,0.09)';

      context.fillRect(0, y, 256, 23);

      context.strokeStyle = 'rgba(43,27,19,0.4)';
      context.lineWidth = 2;

      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(256, y);
      context.stroke();

      const offset = (Math.floor(y / 24) % 2) * 35;

      for (let x = offset + 60; x < 256; x += 105) {
        context.fillStyle = 'rgba(35,24,17,0.25)';
        context.fillRect(x, y + 3, 2, 17);
      }
    }

    // Subtle wood grain
    for (let i = 0; i < 55; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;

      context.strokeStyle = 'rgba(40,25,15,0.14)';
      context.lineWidth = 1;

      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 25 + Math.random() * 35, y);
      context.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);

    return texture;
  }

  // Create a handmade-looking roof shingle texture
  createRoofTexture(baseColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;

    const context = canvas.getContext('2d');

    context.fillStyle = baseColor;
    context.fillRect(0, 0, 256, 256);

    const shades = [
      baseColor,
      '#526276',
      '#34465a',
      '#607184',
    ];

    for (let row = 0; row < 9; row++) {
      for (let column = -1; column < 8; column++) {
        const x = column * 36 + (row % 2) * 18;
        const y = row * 29;

        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + 37, y);
        context.lineTo(x + 37, y + 22);
        context.quadraticCurveTo(
          x + 18,
          y + 31,
          x,
          y + 22,
        );
        context.closePath();

        context.fillStyle = shades[
          (row + column + 9) % shades.length
        ];

        context.fill();

        context.strokeStyle = 'rgba(20,30,43,0.55)';
        context.lineWidth = 2;
        context.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 3);

    return texture;
  }

  // Create an irregular cobblestone texture
  createStoneTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;

    const context = canvas.getContext('2d');
    context.fillStyle = '#626d71';
    context.fillRect(0, 0, 256, 256);

    const colors = [
      '#929a97',
      '#778387',
      '#a2a39b',
      '#6d797e',
      '#858d8b',
      '#68757a',
    ];

    for (let row = 0; row < 9; row++) {
      for (let column = -1; column < 8; column++) {
        const x = column * 38 + (row % 2) * 19;
        const y = row * 29;

        context.beginPath();
        context.moveTo(x + 3, y + 3);
        context.lineTo(x + 34, y + 1);
        context.lineTo(x + 37, y + 22);
        context.lineTo(x + 29, y + 27);
        context.lineTo(x + 4, y + 25);
        context.closePath();

        context.fillStyle =
          colors[Math.floor(Math.random() * colors.length)];

        context.fill();

        context.strokeStyle = '#4d585d';
        context.lineWidth = 2;
        context.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    return texture;
  }

  // Create all shared village materials
  createMaterials() {
    const wallColors = [
      '#779c98',
      '#bd806b',
      '#c5a06e',
      '#71869f',
      '#a995b8',
      '#d0aa83',
      '#8caaa0',
      '#b87d78',
    ];

    const roofColors = [
      '#35465b',
      '#3b5365',
      '#493f50',
      '#465a62',
    ];

    this.wallMaterials = wallColors.map((color) => (
      new THREE.MeshStandardMaterial({
        map: this.createWoodTexture(color),
        roughness: 0.9,
      })
    ));

    this.roofMaterials = roofColors.map((color) => (
      new THREE.MeshStandardMaterial({
        map: this.createRoofTexture(color),
        roughness: 0.95,
      })
    ));

    this.timberMaterial = new THREE.MeshStandardMaterial({
      color: '#49352e',
      roughness: 0.95,
    });

    this.doorMaterials = [
      '#76513d',
      '#604535',
      '#805744',
      '#59463d',
    ].map((color) => (
      new THREE.MeshStandardMaterial({
        map: this.createWoodTexture(color),
        roughness: 0.95,
      })
    ));

    this.glassMaterial = new THREE.MeshStandardMaterial({
      color: '#8eb8ce',
      metalness: 0.1,
      roughness: 0.25,
    });

    this.stoneMaterial = new THREE.MeshStandardMaterial({
      color: '#777c80',
      roughness: 1,
    });

    // Grey roof details
    this.roofTrimMaterial = new THREE.MeshStandardMaterial({
    color: '#92999e',
    roughness: 0.95,
    });

    this.chimneyMaterial = new THREE.MeshStandardMaterial({
      color: '#805e50',
      roughness: 1,
    });

    this.metalMaterial = new THREE.MeshStandardMaterial({
      color: '#c4a66a',
      metalness: 0.55,
      roughness: 0.4,
    });

    this.lanternGlassMaterial = new THREE.MeshStandardMaterial({
      color: '#ffe2a0',
      emissive: '#ffb84d',
      emissiveIntensity: 0.7,
      roughness: 0.35,
    });

    this.stoneTexture = this.createStoneTexture();
  }

  // Create one cobblestone street segment
  createStreetSegment(width, depth, x, z, repeatX, repeatY) {
    const texture = this.stoneTexture.clone();
    texture.repeat.set(repeatX, repeatY);
    texture.needsUpdate = true;

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 1,
    });

    const street = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      material,
    );

    street.rotation.x = -Math.PI / 2;
    street.position.set(x, 0.035, z);
    street.receiveShadow = true;

    this.group.add(street);
  }

  // Create a complete square street loop
  createStreetLoop(radius, roadWidth) {
    const length = radius * 2 + roadWidth;

    // North and south streets
    this.createStreetSegment(
      length,
      roadWidth,
      0,
      -radius,
      length / 10,
      roadWidth / 3,
    );

    this.createStreetSegment(
      length,
      roadWidth,
      0,
      radius,
      length / 10,
      roadWidth / 3,
    );

    // East and west streets
    this.createStreetSegment(
      roadWidth,
      length,
      radius,
      0,
      roadWidth / 3,
      length / 10,
    );

    this.createStreetSegment(
      roadWidth,
      length,
      -radius,
      0,
      roadWidth / 3,
      length / 10,
    );
  }

  // Connect two street loops
  createStreetConnections(innerEdge, outerEdge) {
    const length = outerEdge - innerEdge;
    const middle = (innerEdge + outerEdge) / 2;

    for (const side of [-1, 1]) {
      // North and south connections
      this.createStreetSegment(
        6,
        length,
        0,
        side * middle,
        1.2,
        length / 3,
      );

      // East and west connections
      this.createStreetSegment(
        length,
        6,
        side * middle,
        0,
        length / 3,
        1.2,
      );
    }
  }

  // Complete road network around the snowy centre
  createStreetNetwork() {
    const innerRadius = 41.5;
    const innerWidth = 4.5;

    const mainRadius = 62.5;
    const mainWidth = 8;

    const outerRadius = 85;
    const outerWidth = 5;

    // Inner pedestrian street
    this.createStreetLoop(innerRadius, innerWidth);

    // Main village street
    this.createStreetLoop(mainRadius, mainWidth);

    // Outer village street
    this.createStreetLoop(outerRadius, outerWidth);

    // Connect the inner street to the main street
    this.createStreetConnections(
      innerRadius + innerWidth / 2,
      mainRadius - mainWidth / 2,
    );

    // Connect the main street to the outer street
    this.createStreetConnections(
      mainRadius + mainWidth / 2,
      outerRadius - outerWidth / 2,
    );
  }

  // Small marketplace with a stone well
  createMarketSquare() {
    const texture = this.stoneTexture.clone();
    texture.repeat.set(2, 2);
    texture.needsUpdate = true;

    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 9),
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 1,
      }),
    );

    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(62.5, 0.055, 0);
    plaza.receiveShadow = true;

    this.group.add(plaza);

    this.createWell(62.5, 0);
  }

  // Build a little covered stone well
  createWell(x, z) {
    const well = new THREE.Group();

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.3, 0.85, 24),
      this.stoneMaterial,
    );

    base.position.y = 0.425;
    base.castShadow = true;
    base.receiveShadow = true;
    well.add(base);

    const water = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 32),
      new THREE.MeshBasicMaterial({
        color: '#719caa',
      }),
    );

    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.86;
    well.add(water);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.13, 10, 32),
      this.stoneMaterial,
    );

    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.9;
    well.add(rim);

    // Four wooden support posts
    for (const px of [-0.9, 0.9]) {
      for (const pz of [-0.9, 0.9]) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.17, 2.3, 0.17),
          this.timberMaterial,
        );

        post.position.set(px, 1.6, pz);
        well.add(post);
      }
    }

    // Small roof above the well
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.8, 1, 4),
      this.roofMaterials[0],
    );

    canopy.position.y = 3;
    canopy.rotation.y = Math.PI / 4;
    canopy.castShadow = true;
    well.add(canopy);

    well.position.set(x, 0, z);
    this.group.add(well);
  }

  // Arrange attached houses around the village
  createVillageHouses() {
    const positions = [-30, -20, -10, 10, 20, 30];

    const rows = [
     // Inner row: north, east, south and west
     { axis: 'z', fixed: -52.5, rotation: 0, side: 0, row: 0 },
     { axis: 'x', fixed: 52.5, rotation: -Math.PI / 2, side: 1, row: 0 },
     { axis: 'z', fixed: 52.5, rotation: Math.PI, side: 2, row: 0 },
     { axis: 'x', fixed: -52.5, rotation: Math.PI / 2, side: 3, row: 0 },

     // Outer row: entrances face towards the village centre
     { axis: 'z', fixed: -72.5, rotation: 0, side: 0, row: 1 },
     { axis: 'x', fixed: 72.5, rotation: -Math.PI / 2, side: 1, row: 1 },
     { axis: 'z', fixed: 72.5, rotation: Math.PI, side: 2, row: 1 },
     { axis: 'x', fixed: -72.5, rotation: Math.PI / 2, side: 3, row: 1 },
    ];

    const heights = [4.8, 5.5, 4.6, 5.2, 6, 4.9];
    const roofHeights = [3.1, 3.6, 2.9, 3.4, 3.8, 3.2];

    let houseIndex = 0;

    rows.forEach((row) => {
      positions.forEach((position, index) => {
        const style = (
          index + row.side * 2 + row.row * 3
        ) % heights.length;

        const x = row.axis === 'z' ? position : row.fixed;
        const z = row.axis === 'z' ? row.fixed : position;

        const labels = [
          'BAKERY',
          'THE INN',
          'MARKET',
          'GOODS',
          'FISH SHOP',
          'CRAFTS',
        ];

        const showSign = houseIndex % 11 === 2;

        this.createHouse({
          x,
          z,
          rotation: row.rotation,
          wallIndex: (houseIndex * 3) % this.wallMaterials.length,
          roofIndex: (houseIndex + row.side + row.row) % this.roofMaterials.length,
          doorIndex: houseIndex % this.doorMaterials.length,
          wallHeight: heights[style],
          roofHeight: roofHeights[style],
          label: showSign ? labels[Math.floor(houseIndex / 11) % labels.length] : null,
          sideWindows: houseIndex % 2 === 0,
          hasAtticWindow: houseIndex % 3 !== 0,
        });

        houseIndex++;
      });
    });
  }

  // Build one detailed Arendelle house
  createHouse(config) {
    const house = new THREE.Group();
    house.name = 'ArendelleHouse';

    const width = 10;
    const depth = 9;
    const baseHeight = 0.4;
    const wallHeight = config.wallHeight;
    const roofHeight = config.roofHeight;

    const wallMaterial = this.wallMaterials[config.wallIndex];
    const roofMaterial = this.roofMaterials[config.roofIndex];
    const doorMaterial = this.doorMaterials[config.doorIndex];

    // Stone foundation
    const foundation = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.35, baseHeight, depth + 0.35),
      this.stoneMaterial,
    );

    foundation.position.y = baseHeight / 2;
    foundation.castShadow = true;
    foundation.receiveShadow = true;
    house.add(foundation);

    // Main wooden walls
    const walls = new THREE.Mesh(
      new THREE.BoxGeometry(width, wallHeight, depth),
      wallMaterial,
    );

    walls.position.y = baseHeight + wallHeight / 2;
    walls.castShadow = true;
    walls.receiveShadow = true;
    house.add(walls);

    // Front and back triangular gables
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

    frontGable.position.set(
      0,
      baseHeight + wallHeight,
      depth / 2 + 0.015,
    );

    frontGable.castShadow = true;
    house.add(frontGable);

    const backGable = new THREE.Mesh(
      gableGeometry,
      wallMaterial,
    );

    backGable.position.set(
      0,
      baseHeight + wallHeight,
      -depth / 2 - 0.015,
    );

    backGable.rotation.y = Math.PI;
    house.add(backGable);

    // Steep Nordic roof
    const halfRun = width / 2 + 0.75;

    const roofLength = Math.sqrt(
      halfRun ** 2 + roofHeight ** 2,
    );

    const roofAngle = Math.atan2(roofHeight, halfRun);

    const roofGeometry = new THREE.BoxGeometry(
      roofLength,
      0.3,
      depth + 1.1,
    );

    const leftRoof = new THREE.Mesh(
      roofGeometry,
      roofMaterial,
    );

    leftRoof.position.set(
      -halfRun / 2,
      baseHeight + wallHeight + roofHeight / 2,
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
      halfRun / 2,
      baseHeight + wallHeight + roofHeight / 2,
      0,
    );

    rightRoof.rotation.z = -roofAngle;
    rightRoof.castShadow = true;
    house.add(rightRoof);

    // Decorative roof ridge
    const ridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.23, depth + 1.2),
      this.timberMaterial,
    );

    ridge.position.y = baseHeight + wallHeight + roofHeight;
    house.add(ridge);

    // Snow covering the roof ridge
    const snowRidge = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.12, depth + 1.25),
      this.roofTrimMaterial,
    );

    snowRidge.position.y = baseHeight + wallHeight + roofHeight + 0.12;
    house.add(snowRidge);

    // Snow along both roof edges
    for (const side of [-1, 1]) {
      const eaveSnow = new THREE.Mesh(
        new THREE.BoxGeometry(0.19, 0.12, depth + 1.15),
        this.roofTrimMaterial,
      );

      eaveSnow.position.set(
        side * halfRun,
        baseHeight + wallHeight + 0.06,
        0,
      );

      house.add(eaveSnow);
    }

    // Wooden front corner beams
    for (const x of [-width / 2 + 0.12, width / 2 - 0.12]) {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, wallHeight, 0.22),
        this.timberMaterial,
      );

      beam.position.set(
        x,
        baseHeight + wallHeight / 2,
        depth / 2 + 0.08,
      );

      house.add(beam);
    }

    // Decorative horizontal timber beams
    for (const y of [0.65, baseHeight + wallHeight - 0.15]) {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.16, 0.2),
        this.timberMaterial,
      );

      beam.position.set(0, y, depth / 2 + 0.08);
      house.add(beam);
    }

    // Front door
    this.createDoor(house, depth, doorMaterial);

    // Front windows
    this.createWindow(
      house,
      -2.7,
      baseHeight + wallHeight * 0.62,
      depth / 2 + 0.1,
    );

    this.createWindow(
      house,
      2.7,
      baseHeight + wallHeight * 0.62,
      depth / 2 + 0.1,
    );

    // Side windows
    if (config.sideWindows) {
      this.createWindow(
        house,
        width / 2 + 0.08,
        baseHeight + wallHeight * 0.62,
        0,
        Math.PI / 2,
      );

      this.createWindow(
        house,
        -width / 2 - 0.08,
        baseHeight + wallHeight * 0.62,
        0,
        -Math.PI / 2,
      );
    }

    // Small round attic window
    if (config.hasAtticWindow) {
      this.createAtticWindow(
        house,
        depth,
        baseHeight + wallHeight + roofHeight * 0.43,
      );
    }

    // Front porch canopy
    const porchRoof = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.18, 1.15),
      roofMaterial,
    );

    porchRoof.position.set(
      0,
      baseHeight + 3.15,
      depth / 2 + 0.55,
    );

    porchRoof.castShadow = true;
    house.add(porchRoof);

    for (const x of [-1.1, 1.1]) {
      const support = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.85, 0.12),
        this.timberMaterial,
      );

      support.position.set(
        x,
        baseHeight + 2.65,
        depth / 2 + 0.95,
      );

      house.add(support);
    }

    // Chimney positioned on the right roof slope
    const chimneyX = 2.8;

    const chimneyBaseY =
      baseHeight +
      wallHeight +
      roofHeight * (1 - chimneyX / halfRun);

    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.8, 0.85),
      this.chimneyMaterial,
    );

    chimney.position.set(
      chimneyX,
      chimneyBaseY + 0.9,
      -1.3,
    );

    chimney.castShadow = true;
    house.add(chimney);

    // Chimney cap
    const chimneyCap = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.18, 1.05),
      this.timberMaterial,
    );

    chimneyCap.position.set(
      chimneyX,
      chimneyBaseY + 1.85,
      -1.3,
    );

    house.add(chimneyCap);

  // Cobblestone walkway connecting the house to the village street
const pathTexture = this.stoneTexture.clone();
pathTexture.repeat.set(1.5, 3);
pathTexture.needsUpdate = true;

const path = new THREE.Mesh(
  new THREE.PlaneGeometry(3, 3.6),
  new THREE.MeshStandardMaterial({
    map: pathTexture,
    roughness: 1,
  }),
);

path.rotation.x = -Math.PI / 2;

// The walkway follows the front door's direction
path.position.set(
  0,
  0.045,
  depth / 2 + 2.3,
);

path.receiveShadow = true;
house.add(path);

    // Shop signs on selected buildings
    if (config.label) {
      this.createShopSign(
        house,
        depth,
        config.label,
        config.doorIndex,
      );
    }

    // Position and orient the complete house
    house.position.set(config.x, 0, config.z);
    house.rotation.y = config.rotation;

    this.group.add(house);

    return house;
  }

  // Create a detailed wooden door and front steps
  createDoor(house, depth, doorMaterial) {
    const door = new THREE.Group();

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 2.65, 0.2),
      this.timberMaterial,
    );

    door.add(frame);

    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.35, 0.1),
      doorMaterial,
    );

    panel.position.z = 0.13;
    door.add(panel);

    // Vertical wooden planks
    for (const x of [-0.42, 0, 0.42]) {
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 2.2, 0.035),
        this.timberMaterial,
      );

      plank.position.set(x, 0, 0.19);
      door.add(plank);
    }

    // Decorative crossbeam
    const crossbeam = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.12, 0.12),
      this.timberMaterial,
    );

    crossbeam.position.set(0, 0.45, 0.2);
    door.add(crossbeam);

    // Golden door handle
    const handle = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 16, 16),
      this.metalMaterial,
    );

    handle.position.set(0.45, -0.05, 0.23);
    door.add(handle);

    door.position.set(0, 1.65, depth / 2 + 0.13);
    house.add(door);

    // Small stone steps
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.22, 0.85),
      this.stoneMaterial,
    );

    step.position.set(0, 0.11, depth / 2 + 0.48);
    house.add(step);
  }

  // Create detailed windows with wooden frames and shutters
  createWindow(house, x, y, z, rotation = 0) {
    const windowGroup = new THREE.Group();

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 1.45, 0.07),
      this.glassMaterial,
    );

    windowGroup.add(glass);

    // Wooden frame pieces
    const framePieces = [
      [0, 0.79, 1.55, 0.12],
      [0, -0.79, 1.55, 0.12],
      [-0.71, 0, 0.12, 1.65],
      [0.71, 0, 0.12, 1.65],
      [0, 0, 0.09, 1.45],
      [0, 0, 1.3, 0.09],
    ];

    framePieces.forEach(([px, py, w, h]) => {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, 0.12),
        this.timberMaterial,
      );

      frame.position.set(px, py, 0.065);
      windowGroup.add(frame);
    });

    // Wooden shutters on both sides
    for (const side of [-1, 1]) {
      const shutter = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 1.3, 0.12),
        this.doorMaterials[0],
      );

      shutter.position.set(side * 1.02, 0, 0.03);
      windowGroup.add(shutter);

      for (let i = 0; i < 3; i++) {
        const detail = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.035, 0.13),
          this.timberMaterial,
        );

        detail.position.set(
          side * 1.02,
          -0.35 + i * 0.35,
          0.1,
        );

        windowGroup.add(detail);
      }
    }

    // Window sill
    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.15, 0.28),
      this.timberMaterial,
    );

    sill.position.set(0, -0.86, 0.08);
    windowGroup.add(sill);

    windowGroup.position.set(x, y, z);
    windowGroup.rotation.y = rotation;

    house.add(windowGroup);
  }

  // Create a round attic window
  createAtticWindow(house, depth, y) {
    const attic = new THREE.Group();

    const glass = new THREE.Mesh(
      new THREE.CircleGeometry(0.43, 32),
      this.glassMaterial,
    );

    attic.add(glass);

    const frame = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.075, 8, 32),
      this.timberMaterial,
    );

    attic.add(frame);

    const crossbar = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.8, 0.08),
      this.timberMaterial,
    );

    crossbar.position.z = 0.07;
    attic.add(crossbar);

    attic.position.set(
      0,
      y,
      depth / 2 + 0.08,
    );

    house.add(attic);
  }

  // Create a sign for shops and village buildings
  createShopSign(house, depth, label, doorIndex) {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 96;

    const context = canvas.getContext('2d');

    context.fillStyle = '#684b36';
    context.fillRect(0, 0, 320, 96);

    context.strokeStyle = '#d5ba83';
    context.lineWidth = 7;
    context.strokeRect(7, 7, 306, 82);

    context.fillStyle = '#f1dfb8';
    context.font = 'bold 34px Georgia';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(label, 160, 49);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.95, 0.18),
      this.timberMaterial,
    );

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.65, 0.72),
      new THREE.MeshBasicMaterial({
        map: texture,
      }),
    );

    sign.position.z = 0.1;
    backing.add(sign);

    backing.position.set(
      0,
      3.85,
      depth / 2 + 0.16,
    );

    house.add(backing);
  }

  // Create the street lamps around the village
  createStreetLamps() {
    const positions = [
      [-45, -45],
      [-45, 45],
      [45, -45],
      [45, 45],
      [-68, -68],
      [-68, 68],
      [68, -68],
      [68, 68],
      [62.5, -8],
      [62.5, 8],
    ];

    positions.forEach(([x, z]) => {
      this.createStreetLamp(x, z);
    });
  }

  // Build one decorative Nordic street lamp
  createStreetLamp(x, z) {
    const lamp = new THREE.Group();

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.36, 0.35, 8),
      this.stoneMaterial,
    );

    base.position.y = 0.175;
    lamp.add(base);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.13, 3.4, 8),
      this.timberMaterial,
    );

    pole.position.y = 1.95;
    lamp.add(pole);

    const lantern = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.78, 0.62),
      this.lanternGlassMaterial,
    );

    lantern.position.y = 3.85;
    lamp.add(lantern);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.52, 0.5, 4),
      this.timberMaterial,
    );

    cap.position.y = 4.5;
    cap.rotation.y = Math.PI / 4;
    lamp.add(cap);

    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 10),
      this.metalMaterial,
    );

    tip.position.y = 4.78;
    lamp.add(tip);

    lamp.position.set(x, 0, z);
    this.group.add(lamp);
  }

  // Create an entrance sign for the village
  createVillageEntranceSign() {
    const sign = new THREE.Group();

    const postGeometry = new THREE.BoxGeometry(
      0.3,
      3.8,
      0.3,
    );

    for (const x of [-3.6, 3.6]) {
      const post = new THREE.Mesh(
        postGeometry,
        this.timberMaterial,
      );

      post.position.set(x, 1.9, 0);
      sign.add(post);
    }

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(8, 1.5, 0.25),
      this.timberMaterial,
    );

    board.position.y = 3.25;
    sign.add(board);

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;

    const context = canvas.getContext('2d');
    context.fillStyle = '#604633';
    context.fillRect(0, 0, 512, 128);

    context.strokeStyle = '#d6bd8b';
    context.lineWidth = 8;
    context.strokeRect(7, 7, 498, 114);

    context.fillStyle = '#f3e8c8';
    context.font = 'bold 58px Georgia';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('ARENDELLE', 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 1.1),
      new THREE.MeshBasicMaterial({
        map: texture,
      }),
    );

    signFace.position.set(0, 3.25, 0.14);
    sign.add(signFace);

    sign.position.set(0, 0, -93);
    this.group.add(sign);
  }
}
