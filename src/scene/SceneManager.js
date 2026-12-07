import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSnowTexture } from '../textures/snowTexture.js';

export class SceneManager {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2),
    );

    this.renderer.setSize(
      window.innerWidth,
      window.innerHeight,
    );

    // Enable shadows
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();

    this.environmentColors = {
      light: new THREE.Color('#dceefa'),
      midnight: new THREE.Color('#191970'),
    };

    this.environmentColor = this.environmentColors.light.clone();
    this.scene.background = this.environmentColor;
    this.scene.fog = new THREE.Fog(this.environmentColor, 100, 200);

    this.cameraViewSize = 60;
    this.cameraTarget = new THREE.Vector3();
    this.cameraOffset = new THREE.Vector3(0, 38, 55);

    const aspect = window.innerWidth / window.innerHeight;
    const viewHeight = this.cameraViewSize * Math.max(1, 1 / aspect);
    const viewWidth = viewHeight * aspect;

    this.camera = new THREE.OrthographicCamera(
      -viewWidth / 2,
      viewWidth / 2,
      viewHeight / 2,
      -viewHeight / 2,
      0.1,
      200,
    );

    this.camera.position.copy(this.cameraOffset);
    this.camera.lookAt(this.cameraTarget);

    this.controls = new OrbitControls(
      this.camera,
      this.renderer.domElement,
    );

    this.controls.target.copy(this.cameraTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minZoom = 0.55;
    this.controls.maxZoom = 8;

    this.controls.maxPolarAngle = Math.acos(
      THREE.MathUtils.clamp(
        (20 - 0.75) / this.cameraOffset.length(),
        -1,
        1,
      ),
    );

    // Ambient lighting
    this.ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    this.scene.add(this.ambientLight);

    // Directional light with shadows
    this.directionalLight = new THREE.DirectionalLight(
      0xffffff,
      3,
    );

    this.directionalLight.position.set(-30, 60, 30);
    this.directionalLight.castShadow = true;

    this.directionalLight.shadow.mapSize.set(2048, 2048);
    this.directionalLight.shadow.camera.left = -80;
    this.directionalLight.shadow.camera.right = 80;
    this.directionalLight.shadow.camera.top = 80;
    this.directionalLight.shadow.camera.bottom = -80;
    this.directionalLight.shadow.camera.near = 0.1;
    this.directionalLight.shadow.camera.far = 200;

    this.directionalLight.shadow.bias = -0.0001;
    this.directionalLight.shadow.normalBias = 0.03;

    this.directionalLight.shadow.camera.updateProjectionMatrix();

    this.scene.add(this.directionalLight);

    // Snow ground
    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({
        color: '#f2f8ff',
        map: createSnowTexture(),
        roughness: 0.95,
      }),
    );

    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.8;
    this.ground.receiveShadow = true;

    this.scene.add(this.ground);

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
  }

  setEnvironmentDarkness(darkness) {
    const amount = THREE.MathUtils.clamp(darkness, 0, 1);

    this.environmentColor
      .copy(this.environmentColors.light)
      .lerp(this.environmentColors.midnight, amount);

    this.scene.background = this.environmentColor;
    this.scene.fog.color.copy(this.environmentColor);

    this.ambientLight.color
      .set(0xffffff)
      .lerp(this.environmentColors.midnight, amount);
  }

  setCameraRotationSpeed(speed) {
    const rotationSpeed = THREE.MathUtils.clamp(speed, 0, 5);
    this.controls.autoRotateSpeed = rotationSpeed;
    this.controls.autoRotate = rotationSpeed > 0;
  }

  handleResize() {
    const aspect = window.innerWidth / window.innerHeight;
    const viewHeight = this.cameraViewSize * Math.max(1, 1 / aspect);
    const viewWidth = viewHeight * aspect;

    this.camera.left = -viewWidth / 2;
    this.camera.right = viewWidth / 2;
    this.camera.top = viewHeight / 2;
    this.camera.bottom = -viewHeight / 2;

    this.camera.updateProjectionMatrix();

    this.renderer.setSize(
      window.innerWidth,
      window.innerHeight,
    );
  }

  updateCamera(delta) {
    this.controls.update(delta);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}