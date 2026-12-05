import * as THREE from 'three';

function markSelectable(group, label, owner = 'Gilang (5520122046)') {
  group.userData.isSelectableRoot = true;
  group.userData.label = label;
  group.userData.owner = owner;
  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return group;
}

// Tekstur kanvas untuk tampilan kode pada layar monitor
function createCodeScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 32);
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(20 + i * 18, 16, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('studio3d.js — Three.js Scene', 82, 21);

  const lines = [
    ['#38bdf8', 'import * as THREE from "three";'],
    ['#a78bfa', 'const scene = new THREE.Scene();'],
    ['#34d399', 'const meja = new THREE.Group();'],
    ['#fbbf24', 'const light = new THREE.DirectionalLight();'],
    ['#f472b6', 'mesh.rotation.y = Math.PI / 4;'],
    ['#38bdf8', 'renderer.render(scene, camera);']
  ];
  ctx.font = '15px monospace';
  lines.forEach(([color, text], idx) => {
    ctx.fillStyle = '#475569';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 14, 68 + idx * 34);
    ctx.fillStyle = color;
    ctx.fillText(text, 48, 68 + idx * 34);
  });

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(390, 210, 90, 75);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '12px sans-serif';
  ctx.fillText('WebGL OK', 404, 252);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 5 objek 3D utama studio (Bagian Gilang)
export function createObjectsGilang(scene) {
  const objects = [];

  // 1. Meja Belajar + Laci
  const mejaGroup = new THREE.Group();
  const woodMat = new THREE.MeshPhongMaterial({ color: 0x8b5a2b, shininess: 35 });
  const metalMat = new THREE.MeshPhongMaterial({ color: 0x1e293b, shininess: 90 });
  const drawerMat = new THREE.MeshLambertMaterial({ color: 0x6b4226 });

  const topBoard = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 1.5), woodMat);
  topBoard.position.y = 0.95;
  mejaGroup.add(topBoard);

  const legGeo = new THREE.BoxGeometry(0.1, 0.9, 0.1);
  [
    [-1.55, 0.45, -0.62],
    [1.55, 0.45, -0.62],
    [-1.55, 0.45, 0.62],
    [1.55, 0.45, 0.62]
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, metalMat);
    leg.position.set(lx, ly, lz);
    mejaGroup.add(leg);
  });

  const drawerBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.46, 1.25), drawerMat);
  drawerBox.position.set(1.05, 0.67, 0);
  mejaGroup.add(drawerBox);

  const handleMat = new THREE.MeshPhongMaterial({ color: 0xe2e8f0, shininess: 140 });
  [0.77, 0.56].forEach((hy) => {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.05), handleMat);
    handle.position.set(1.05, hy, 0.65);
    mejaGroup.add(handle);
  });

  mejaGroup.position.set(0, 0, -3.1);
  markSelectable(mejaGroup, '1. Meja Belajar');
  scene.add(mejaGroup);
  objects.push(mejaGroup);

  // 2. Kursi Kerja
  const kursiGroup = new THREE.Group();
  const cushionMat = new THREE.MeshPhongMaterial({ color: 0x1d4ed8, shininess: 22 });
  const frameDarkMat = new THREE.MeshPhongMaterial({ color: 0x0f172a, shininess: 80 });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 16), metalMat);
  stem.position.y = 0.27;
  kursiGroup.add(stem);

  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.06), frameDarkMat);
    arm.position.set(Math.cos(angle) * 0.22, 0.07, Math.sin(angle) * 0.22);
    arm.rotation.y = -angle;
    kursiGroup.add(arm);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 12), frameDarkMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.cos(angle) * 0.42, 0.04, Math.sin(angle) * 0.42);
    kursiGroup.add(wheel);
  }

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.72), cushionMat);
  seat.position.y = 0.54;
  kursiGroup.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.85, 0.1), cushionMat);
  backrest.position.set(0, 0.98, 0.34);
  backrest.rotation.x = 0.08;
  kursiGroup.add(backrest);

  [-0.4, 0.4].forEach((ax) => {
    const support = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.05), metalMat);
    support.position.set(ax, 0.66, 0.02);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.42), frameDarkMat);
    pad.position.set(ax, 0.78, 0.02);
    kursiGroup.add(support, pad);
  });

  kursiGroup.position.set(0, 0, -1.65);
  markSelectable(kursiGroup, '2. Kursi Kerja');
  scene.add(kursiGroup);
  objects.push(kursiGroup);

  // 3. Setup Komputer & Mug Kopi
  const pcGroup = new THREE.Group();
  const bodyMat = new THREE.MeshPhongMaterial({ color: 0x1e293b, shininess: 65 });

  const monBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.32), bodyMat);
  monBase.position.set(0, 0.015, -0.1);
  const monNeck = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.06), bodyMat);
  monNeck.position.set(0, 0.2, -0.18);
  pcGroup.add(monBase, monNeck);

  const monFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.86, 0.06), bodyMat);
  monFrame.position.set(0, 0.58, -0.12);
  pcGroup.add(monFrame);

  const screenTex = createCodeScreenTexture();
  const monitorScreenMaterial = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: 0xffffff,
    emissiveMap: screenTex,
    emissiveIntensity: 0.45,
    roughness: 0.35
  });
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.77), monitorScreenMaterial);
  monScreen.position.set(0, 0.58, -0.088);
  pcGroup.add(monScreen);

  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.24), bodyMat);
  keyboard.position.set(-0.08, 0.015, 0.28);
  const keyAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.012, 0.18),
    new THREE.MeshLambertMaterial({ color: 0x38bdf8 })
  );
  keyAccent.position.set(-0.08, 0.032, 0.28);

  const mousePad = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.01, 0.26),
    new THREE.MeshLambertMaterial({ color: 0x334155 })
  );
  mousePad.position.set(0.5, 0.005, 0.28);

  const mouseBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.035, 0.14),
    new THREE.MeshPhongMaterial({ color: 0xf8fafc, shininess: 90 })
  );
  mouseBody.position.set(0.5, 0.025, 0.28);
  pcGroup.add(keyboard, keyAccent, mousePad, mouseBody);

  const mugMat = new THREE.MeshPhongMaterial({ color: 0xf59e0b, shininess: 100 });
  const mugCup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.18, 20), mugMat);
  mugCup.position.set(0.88, 0.09, 0.18);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 10, 20, Math.PI), mugMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.955, 0.09, 0.18);
  pcGroup.add(mugCup, mugHandle);

  pcGroup.position.set(0.15, 1.0, -3.15);
  markSelectable(pcGroup, '3. Setup Komputer & Mug');
  scene.add(pcGroup);
  objects.push(pcGroup);

  // 4. Lampu Belajar (flat shading pada kap lampu)
  const lampuGroup = new THREE.Group();
  const lampMetal = new THREE.MeshPhongMaterial({ color: 0x334155, shininess: 95 });
  const lampShadeMat = new THREE.MeshPhongMaterial({
    color: 0xfbbf24,
    shininess: 50,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.05, 24), lampMetal);
  lampBase.position.y = 0.025;
  lampuGroup.add(lampBase);

  const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.52, 0.04), lampMetal);
  lowerArm.position.set(-0.04, 0.28, 0);
  lowerArm.rotation.z = 0.18;
  lampuGroup.add(lowerArm);

  const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.45, 0.04), lampMetal);
  upperArm.position.set(0.05, 0.68, 0.06);
  upperArm.rotation.z = -0.58;
  upperArm.rotation.x = 0.25;
  lampuGroup.add(upperArm);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.24, 12, 1, true), lampShadeMat);
  shade.position.set(0.22, 0.8, 0.14);
  shade.rotation.z = -0.45;
  shade.rotation.x = 0.2;
  lampuGroup.add(shade);

  const bulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xffd28a,
    emissiveIntensity: 0.25
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), bulbMaterial);
  bulb.position.set(0.24, 0.73, 0.16);
  lampuGroup.add(bulb);

  lampuGroup.position.set(-1.32, 1.0, -3.2);
  markSelectable(lampuGroup, '4. Lampu Belajar');
  bulb.castShadow = false;
  scene.add(lampuGroup);
  objects.push(lampuGroup);

  // 5. Bingkai Foto Anggota Kelompok
  const frameGroup = new THREE.Group();
  const outerFrameMat = new THREE.MeshPhongMaterial({ color: 0x3f2e21, shininess: 45 });
  const matBoardMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });

  const frameBox = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.55, 0.08), outerFrameMat);
  const innerMat = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.34, 0.02), matBoardMat);
  innerMat.position.z = 0.045;
  frameGroup.add(frameBox, innerMat);

  const photoLoader = new THREE.TextureLoader();
  const groupPhotoTex = photoLoader.load('assets/foto-kelompok.png');
  groupPhotoTex.colorSpace = THREE.SRGBColorSpace;

  const photoMat = new THREE.MeshPhongMaterial({
    map: groupPhotoTex,
    shininess: 15
  });
  const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.22), photoMat);
  photoPlane.position.z = 0.058;
  frameGroup.add(photoPlane);

  frameGroup.position.set(0, 2.75, -4.85);
  markSelectable(frameGroup, '5. Bingkai Foto Kelompok');
  scene.add(frameGroup);
  objects.push(frameGroup);

  return {
    objects,
    emissiveRefs: {
      bulbMaterial,
      monitorScreenMaterial,
      lampGroup: lampuGroup
    }
  };
}
