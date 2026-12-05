import * as THREE from 'three';

// Inisialisasi scene, kamera, renderer, serta struktur ruangan (lantai, dinding, jendela)
export function createSceneSetup(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeafe);
  scene.fog = new THREE.Fog(0xdbeafe, 18, 42);

  const camera = new THREE.PerspectiveCamera(
    50,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(6.8, 5.2, 7.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Lantai ubin dengan pengulangan tekstur
  const textureLoader = new THREE.TextureLoader();
  const floorTex = textureLoader.load('assets/ubin-lantai.png');
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(8, 8);
  floorTex.colorSpace = THREE.SRGBColorSpace;

  const floorGeo = new THREE.PlaneGeometry(10, 10);
  const floorMat = new THREE.MeshPhongMaterial({
    map: floorTex,
    shininess: 18,
    side: THREE.DoubleSide
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'LantaiStudio';
  scene.add(floor);

  // Karpet tengah ruangan
  const rugGeo = new THREE.BoxGeometry(4.4, 0.03, 3.2);
  const rugMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const rug = new THREE.Mesh(rugGeo, rugMat);
  rug.position.set(0, 0.015, 0.35);
  rug.receiveShadow = true;
  scene.add(rug);

  // Dinding belakang & dinding kiri
  const wallMatBack = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
  const wallMatSide = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.2, 4.6, 0.2), wallMatBack);
  backWall.position.set(0, 2.3, -5.0);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 10.0), wallMatSide);
  leftWall.position.set(-5.0, 2.3, 0);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  scene.add(leftWall);

  // List pembatas lantai sisi depan & kanan
  const trimMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const trimRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 10.0), trimMat);
  trimRight.position.set(4.94, 0.07, 0);
  trimRight.receiveShadow = true;
  scene.add(trimRight);

  const trimFront = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.14, 0.12), trimMat);
  trimFront.position.set(0, 0.07, 4.94);
  trimFront.receiveShadow = true;
  scene.add(trimFront);

  // List bawah dinding
  const baseboardMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.18, 0.06), baseboardMat);
  baseBack.position.set(0, 0.09, -4.87);
  scene.add(baseBack);

  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 10.0), baseboardMat);
  baseLeft.position.set(-4.87, 0.09, 0);
  scene.add(baseLeft);

  // Jendela dinding kiri + langit siang/malam
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-4.88, 2.55, -0.4);

  const frameMat = new THREE.MeshPhongMaterial({ color: 0x475569, shininess: 30 });
  const winW = 2.6;
  const winH = 1.7;

  const skyPanelMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    side: THREE.DoubleSide
  });
  const skyPanel = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.12, winH - 0.12), skyPanelMat);
  skyPanel.rotation.y = Math.PI / 2;
  skyPanel.position.x = 0.01;
  windowGroup.add(skyPanel);

  const glassMat = new THREE.MeshPhongMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.28,
    shininess: 120,
    side: THREE.DoubleSide
  });
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.12, winH - 0.12), glassMat);
  glassPane.rotation.y = Math.PI / 2;
  glassPane.position.x = 0.04;
  windowGroup.add(glassPane);

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, winW), frameMat);
  topBar.position.y = winH / 2;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, winW + 0.12), frameMat);
  botBar.position.y = -winH / 2;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, winH, 0.1), frameMat);
  leftBar.position.z = -winW / 2;
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, winH, 0.1), frameMat);
  rightBar.position.z = winW / 2;
  const midV = new THREE.Mesh(new THREE.BoxGeometry(0.08, winH, 0.06), frameMat);
  const midH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, winW), frameMat);
  windowGroup.add(topBar, botBar, leftBar, rightBar, midV, midH);

  // Bintang malam di luar jendela
  const starGroup = new THREE.Group();
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const starPositions = [
    [0.02, 0.45, -0.7],
    [0.02, 0.55, 0.3],
    [0.02, 0.25, 0.85],
    [0.02, -0.25, -0.5],
    [0.02, 0.15, -0.2]
  ];
  for (const [sx, sy, sz] of starPositions) {
    const star = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), starMat);
    star.position.set(sx, sy, sz);
    starGroup.add(star);
  }
  starGroup.visible = false;
  windowGroup.add(starGroup);

  scene.add(windowGroup);

  function handleResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener('resize', handleResize);

  return {
    scene,
    camera,
    renderer,
    environmentRefs: {
      skyPanelMat,
      starGroup
    }
  };
}
