import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSnowTexture } from '../textures/snowTexture.js';

export class SceneManager {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.scene = new THREE.Scene();
    const fogColor = new THREE.Color('#dceefa');
    this.scene.background = fogColor;
    this.scene.fog = new THREE.Fog(fogColor, 100, 200);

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
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.cameraTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minZoom = 0.55;
    this.controls.maxZoom = 8;
    this.hasOverviewZoomLimit = false;
    this.controls.maxPolarAngle = Math.acos(
      THREE.MathUtils.clamp(
        (20 - 0.75) / this.cameraOffset.length(),
        -1,
        1,
      ),
    );
    this.lastSelectedSnowgie = undefined;
    this.manualCameraControl = false;
    this.controls.addEventListener('start', () => {
      this.manualCameraControl = true;
    });
    this.renderer.domElement.addEventListener('wheel', () => {
      this.manualCameraControl = true;
    }, { passive: true });

    this.scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(3, 4, 5);
    this.scene.add(light);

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
    this.scene.add(this.ground);

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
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
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  updateCamera(delta, snowgies, selectedSnowgie) {
    const positionedSnowgies = snowgies.filter((snowgie) => snowgie.group);
    if (positionedSnowgies.length === 0) {
      return;
    }

    if (this.lastSelectedSnowgie !== selectedSnowgie) {
      this.lastSelectedSnowgie = selectedSnowgie;
      this.manualCameraControl = false;
    }

    let targetPosition;
    let targetZoom;
    if (selectedSnowgie && selectedSnowgie.group) {
      targetPosition = selectedSnowgie.group.position.clone();
      targetPosition.y += 0.75;
      targetZoom = 3;
    } else {
      const bounds = new THREE.Box3();
      positionedSnowgies.forEach((snowgie) => bounds.expandByPoint(snowgie.group.position));
      targetPosition = bounds.getCenter(new THREE.Vector3());
      targetPosition.y += 0.75;
      targetZoom = this.getOverviewZoom(positionedSnowgies, targetPosition);
      if (!this.hasOverviewZoomLimit) {
        this.controls.minZoom = targetZoom;
        this.hasOverviewZoomLimit = true;
      }
      targetZoom = Math.max(targetZoom, this.controls.minZoom);
    }

    const smoothing = 1 - Math.exp(-4 * delta);
    this.cameraTarget.lerp(targetPosition, smoothing);
    const targetOffset = this.cameraTarget.clone().sub(this.controls.target);
    this.controls.target.add(targetOffset);
    this.camera.position.add(targetOffset);
    if (!this.manualCameraControl) {
      this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, targetZoom, 4, delta);
      this.camera.updateProjectionMatrix();
    }
    this.controls.update();
  }

  resetCameraDirection() {
    const zoom = this.camera.zoom;
    this.controls.reset();
    this.controls.target.copy(this.cameraTarget);
    this.camera.position.copy(this.cameraTarget).add(this.cameraOffset);
    this.camera.zoom = zoom;
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.controls.saveState();
  }

  getOverviewZoom(snowgies, targetPosition) {
    const inverseCameraRotation = this.camera.quaternion.clone().invert();
    let maxScreenX = 0;
    let maxScreenY = 0;

    snowgies.forEach((snowgie) => {
      const localPosition = snowgie.group.position
        .clone()
        .sub(targetPosition)
        .applyQuaternion(inverseCameraRotation);
      maxScreenX = Math.max(maxScreenX, Math.abs(localPosition.x));
      maxScreenY = Math.max(maxScreenY, Math.abs(localPosition.y));
    });

    const aspect = window.innerWidth / window.innerHeight;
    const requiredViewSize = Math.max(
      (maxScreenX * 2.5) / Math.max(1, aspect),
      (maxScreenY * 2.5) / Math.max(1, 1 / aspect),
      this.cameraViewSize,
    );
    return Math.max(0.55, Math.min(1, this.cameraViewSize / requiredViewSize));
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
