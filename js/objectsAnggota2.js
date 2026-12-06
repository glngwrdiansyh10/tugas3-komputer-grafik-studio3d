import * as THREE from 'three';

function markSelectable(group, label, owner = 'Wildan Mochammad Fauzan (5520123165)') {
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

// Tekstur kanvas papan tulis studio
function createWhiteboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Checklist Tugas 3 - Komgraf', 28, 48);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, 62);
  ctx.lineTo(360, 62);
  ctx.stroke();

  const items = [
    '[v] Objek 3D & Transformasi',
    '[v] OrbitControls + Depan/Atas',
    '[v] Lighting Siang / Malam',
    '[v] Tekstur Foto Kelompok'
  ];
  ctx.fillStyle = '#334155';
  ctx.font = '18px monospace';
  items.forEach((text, i) => {
    ctx.fillText(text, 32, 108 + i * 38);
  });

  // Sketsa diagram sumbu XYZ kecil di pojok kanan
  ctx.strokeStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(410, 250);
  ctx.lineTo(470, 250);
  ctx.stroke();
  ctx.strokeStyle = '#22c55e';
  ctx.beginPath();
  ctx.moveTo(410, 250);
  ctx.lineTo(410, 190);
  ctx.stroke();
  ctx.strokeStyle = '#3b82f6';
  ctx.beginPath();
  ctx.moveTo(410, 250);
  ctx.lineTo(375, 280);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 3 objek pelengkap studio (Bagian Anggota 2)
export function createObjectsAnggota2(scene) {
  const objects = [];

  // 6. Rak Buku + Buku Berwarna
  const rakGroup = new THREE.Group();
  const shelfWoodMat = new THREE.MeshPhongMaterial({ color: 0x9a6b3b, shininess: 28 });
  const backBoardMat = new THREE.MeshLambertMaterial({ color: 0x785028 });

  // Sisi kiri, kanan, belakang, atas, bawah, dan 2 sekat tengah
  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 0.62), shelfWoodMat);
  sideLeft.position.set(-0.76, 1.05, 0);
  const sideRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 0.62), shelfWoodMat);
  sideRight.position.set(0.76, 1.05, 0);
  const backBoard = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.06, 0.04), backBoardMat);
  backBoard.position.set(0, 1.05, -0.29);
  rakGroup.add(sideLeft, sideRight, backBoard);

  [0.08, 0.72, 1.38, 2.06].forEach((py) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.6), shelfWoodMat);
    plank.position.set(0, py, 0);
    rakGroup.add(plank);
  });

  // Deretan buku pada rak tingkat bawah dan tengah
  const bookColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899];
  for (let i = 0; i < 6; i++) {
    const h = 0.34 + (i % 3) * 0.05;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, h, 0.38),
      new THREE.MeshLambertMaterial({ color: bookColors[i] })
    );
    book.position.set(-0.52 + i * 0.14, 0.75 + h / 2, 0.04);
    rakGroup.add(book);
  }

  for (let i = 0; i < 5; i++) {
    const h = 0.32 + ((i + 1) % 2) * 0.06;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, h, 0.36),
      new THREE.MeshPhongMaterial({ color: bookColors[(i + 2) % bookColors.length], shininess: 25 })
    );
    book.position.set(-0.4 + i * 0.16, 1.41 + h / 2, 0.04);
    rakGroup.add(book);
  }

  rakGroup.position.set(3.35, 0, -4.45);
  markSelectable(rakGroup, '6. Rak Buku');
  scene.add(rakGroup);
  objects.push(rakGroup);

  // 7. Tanaman Hias dalam Pot
  const plantGroup = new THREE.Group();
  const potMat = new THREE.MeshPhongMaterial({ color: 0xb45309, shininess: 20 });
  const soilMat = new THREE.MeshLambertMaterial({ color: 0x3f2e21 });
  const stemMat = new THREE.MeshLambertMaterial({ color: 0x713f12 });
  const leafMat = new THREE.MeshPhongMaterial({ color: 0x16a34a, shininess: 35 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.45, 20), potMat);
  pot.position.y = 0.225;
  const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.34, 0.07, 20), potMat);
  potRim.position.y = 0.45;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), soilMat);
  soil.position.y = 0.44;
  plantGroup.add(pot, potRim, soil);

  // Batang & cabang
  const mainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.72, 12), stemMat);
  mainStem.position.y = 0.8;
  const branchA = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.36, 10), stemMat);
  branchA.position.set(0.12, 0.96, 0.06);
  branchA.rotation.z = -0.55;
  const branchB = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.34, 10), stemMat);
  branchB.position.set(-0.12, 0.92, -0.05);
  branchB.rotation.z = 0.55;
  plantGroup.add(mainStem, branchA, branchB);

  // Tajuk daun berlapis
  [
    [0, 1.28, 0, 0.34],
    [0.24, 1.12, 0.12, 0.24],
    [-0.24, 1.08, -0.1, 0.24],
    [0.08, 1.16, -0.22, 0.21],
    [-0.1, 1.18, 0.2, 0.21]
  ].forEach(([lx, ly, lz, r]) => {
    const foliage = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), leafMat);
    foliage.position.set(lx, ly, lz);
    plantGroup.add(foliage);
  });

  plantGroup.position.set(-3.75, 0, -3.85);
  markSelectable(plantGroup, '7. Tanaman Hias');
  scene.add(plantGroup);
  objects.push(plantGroup);

  // 8. Papan Tulis Studio
  const boardGroup = new THREE.Group();
  const aluFrameMat = new THREE.MeshPhongMaterial({ color: 0x64748b, shininess: 90 });
  const boardTex = createWhiteboardTexture();
  const boardSurfaceMat = new THREE.MeshPhongMaterial({ map: boardTex, shininess: 35 });

  const backing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.22, 0.06), aluFrameMat);
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.1), boardSurfaceMat);
  surface.position.z = 0.032;
  const markerTray = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.04, 0.12), aluFrameMat);
  markerTray.position.set(0, -0.61, 0.06);
  boardGroup.add(backing, surface, markerTray);

  boardGroup.position.set(-3.1, 2.95, -4.85);
  markSelectable(boardGroup, '8. Papan Tulis Studio');
  scene.add(boardGroup);
  objects.push(boardGroup);

  return objects;
}