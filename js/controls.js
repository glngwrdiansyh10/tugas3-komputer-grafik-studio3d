import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

// Kontrol kamera (Orbit + preset), gizmo mouse, seleksi klik, dan transformasi UI
export function setupControls(scene, camera, renderer, selectableObjects) {
  const orbitControls = new OrbitControls(camera, renderer.domElement);
  orbitControls.enableDamping = true;
  orbitControls.dampingFactor = 0.07;
  orbitControls.target.set(0, 1.3, 0);
  orbitControls.minDistance = 2.5;
  orbitControls.maxDistance = 22;
  orbitControls.maxPolarAngle = Math.PI / 2 - 0.02; // jaga kamera di atas lantai

  const transformControls = new TransformControls(camera, renderer.domElement);
  const gizmoHelper =
    typeof transformControls.getHelper === 'function'
      ? transformControls.getHelper()
      : transformControls;
  gizmoHelper.visible = false;
  scene.add(gizmoHelper);

  // Matikan orbit sementara saat gizmo digeser
  transformControls.addEventListener('dragging-changed', (event) => {
    orbitControls.enabled = !event.value;
  });

  // Sudut pandang kamera tetap
  const CAMERA_PRESETS = {
    front: {
      pos: new THREE.Vector3(0, 2.2, 10.5),
      target: new THREE.Vector3(0, 1.5, 0)
    },
    top: {
      pos: new THREE.Vector3(0, 12.2, 0.01),
      target: new THREE.Vector3(0, 1.0, 0)
    },
    initial: {
      pos: new THREE.Vector3(6.8, 5.2, 7.8),
      target: new THREE.Vector3(0, 1.3, 0)
    }
  };

  let camAnim = null;
  function moveCameraTo(presetKey) {
    const preset = CAMERA_PRESETS[presetKey];
    if (!preset) return;

    camAnim = {
      startPos: camera.position.clone(),
      endPos: preset.pos.clone(),
      startTarget: orbitControls.target.clone(),
      endTarget: preset.target.clone(),
      progress: 0
    };

    document.querySelectorAll('.toolbar-group .tool-btn').forEach((b) => b.classList.remove('active'));
    if (presetKey === 'front') document.getElementById('btn-cam-front').classList.add('active');
    if (presetKey === 'top') document.getElementById('btn-cam-top').classList.add('active');
    if (presetKey === 'initial') document.getElementById('btn-cam-reset').classList.add('active');
  }

  document.getElementById('btn-cam-front').addEventListener('click', () => moveCameraTo('front'));
  document.getElementById('btn-cam-top').addEventListener('click', () => moveCameraTo('top'));
  document.getElementById('btn-cam-reset').addEventListener('click', () => moveCameraTo('initial'));

  const controlPanel = document.getElementById('control-panel');
  document.getElementById('btn-toggle-panel').addEventListener('click', () => {
    controlPanel.classList.toggle('collapsed');
  });

  const objectSelect = document.getElementById('object-select');
  const ownerInfo = document.getElementById('object-owner-info');
  const selectionLabel = document.getElementById('selection-label');
  const objectCountBadge = document.getElementById('object-count-badge');

  const posInputs = {
    x: document.getElementById('pos-x'),
    y: document.getElementById('pos-y'),
    z: document.getElementById('pos-z')
  };
  const posVals = {
    x: document.getElementById('val-pos-x'),
    y: document.getElementById('val-pos-y'),
    z: document.getElementById('val-pos-z')
  };
  const rotInputs = {
    x: document.getElementById('rot-x'),
    y: document.getElementById('rot-y'),
    z: document.getElementById('rot-z')
  };
  const rotVals = {
    x: document.getElementById('val-rot-x'),
    y: document.getElementById('val-rot-y'),
    z: document.getElementById('val-rot-z')
  };
  const scaleUniformInput = document.getElementById('scale-uniform');
  const scaleUniformVal = document.getElementById('val-scale-uniform');
  const scaleVals = {
    x: document.getElementById('val-scale-x'),
    y: document.getElementById('val-scale-y'),
    z: document.getElementById('val-scale-z')
  };

  let selectedObj = null;
  let currentGizmoMode = 'orbit';

  // Garis tepi seleksi objek aktif
  const selectionBox = new THREE.BoxHelper(new THREE.Object3D(), 0x38bdf8);
  selectionBox.visible = false;
  scene.add(selectionBox);

  const initialStates = new Map();
  function populateObjectList() {
    objectSelect.innerHTML = '';
    selectableObjects.forEach((obj, idx) => {
      if (!initialStates.has(obj)) {
        initialStates.set(obj, {
          position: obj.position.clone(),
          rotation: obj.rotation.clone(),
          scale: obj.scale.clone()
        });
      }
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = obj.userData.label || obj.name || `Objek ${idx + 1}`;
      objectSelect.appendChild(opt);
    });

    objectCountBadge.textContent = `${selectableObjects.length} Benda`;
    if (selectableObjects.length > 0 && !selectedObj) {
      selectObject(selectableObjects[0]);
    }
  }

  function syncUIFromObject() {
    if (!selectedObj) return;

    ['x', 'y', 'z'].forEach((axis) => {
      const v = selectedObj.position[axis];
      posInputs[axis].value = v.toFixed(2);
      posVals[axis].textContent = v.toFixed(2);
    });

    ['x', 'y', 'z'].forEach((axis) => {
      const deg = Math.round(THREE.MathUtils.radToDeg(selectedObj.rotation[axis]));
      rotInputs[axis].value = String(deg);
      rotVals[axis].textContent = `${deg}°`;
    });

    const avgScale = (selectedObj.scale.x + selectedObj.scale.y + selectedObj.scale.z) / 3;
    scaleUniformInput.value = avgScale.toFixed(2);
    scaleUniformVal.textContent = avgScale.toFixed(2);
    scaleVals.x.textContent = selectedObj.scale.x.toFixed(1);
    scaleVals.y.textContent = selectedObj.scale.y.toFixed(1);
    scaleVals.z.textContent = selectedObj.scale.z.toFixed(1);
  }

  function applyGizmoMode(mode) {
    currentGizmoMode = mode;
    document.querySelectorAll('.gizmo-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    if (mode === 'orbit' || !selectedObj) {
      transformControls.detach();
      gizmoHelper.visible = false;
    } else {
      transformControls.setMode(mode);
      transformControls.attach(selectedObj);
      gizmoHelper.visible = true;
    }
  }

  function selectObject(obj) {
    selectedObj = obj;
    const idx = selectableObjects.indexOf(obj);
    if (idx >= 0) objectSelect.value = String(idx);

    const label = obj.userData.label || obj.name || 'Objek';
    const owner = obj.userData.owner || 'Kelompok';
    ownerInfo.textContent = `Pembuat: ${owner}`;
    selectionLabel.textContent = `Terpilih: ${label} (${owner})`;

    selectionBox.setFromObject(obj);
    selectionBox.visible = true;

    syncUIFromObject();
    applyGizmoMode(currentGizmoMode);
  }

  transformControls.addEventListener('objectChange', () => {
    syncUIFromObject();
  });

  objectSelect.addEventListener('change', (e) => {
    const idx = parseInt(e.target.value, 10);
    if (selectableObjects[idx]) selectObject(selectableObjects[idx]);
  });

  document.querySelectorAll('.gizmo-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyGizmoMode(btn.dataset.mode);
    });
  });

  ['x', 'y', 'z'].forEach((axis) => {
    posInputs[axis].addEventListener('input', (e) => {
      if (!selectedObj) return;
      selectedObj.position[axis] = parseFloat(e.target.value);
      syncUIFromObject();
    });

    rotInputs[axis].addEventListener('input', (e) => {
      if (!selectedObj) return;
      selectedObj.rotation[axis] = THREE.MathUtils.degToRad(parseFloat(e.target.value));
      syncUIFromObject();
    });
  });

  scaleUniformInput.addEventListener('input', (e) => {
    if (!selectedObj) return;
    const s = parseFloat(e.target.value);
    selectedObj.scale.set(s, s, s);
    syncUIFromObject();
  });

  document.querySelectorAll('.step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!selectedObj) return;
      const { prop, axis, delta } = btn.dataset;
      const d = parseFloat(delta);

      if (prop === 'position') {
        selectedObj.position[axis] = THREE.MathUtils.clamp(selectedObj.position[axis] + d, -4.5, 4.5);
      } else if (prop === 'rotation') {
        const curDeg = THREE.MathUtils.radToDeg(selectedObj.rotation[axis]);
        let nextDeg = curDeg + d;
        if (nextDeg > 180) nextDeg -= 360;
        if (nextDeg < -180) nextDeg += 360;
        selectedObj.rotation[axis] = THREE.MathUtils.degToRad(nextDeg);
      } else if (prop === 'scaleUniform') {
        const nextS = THREE.MathUtils.clamp(selectedObj.scale.x + d, 0.3, 2.5);
        selectedObj.scale.set(nextS, nextS, nextS);
      } else if (prop === 'scale') {
        selectedObj.scale[axis] = THREE.MathUtils.clamp(selectedObj.scale[axis] + d, 0.3, 2.5);
      }
      syncUIFromObject();
    });
  });

  document.getElementById('btn-reset-transform').addEventListener('click', () => {
    if (!selectedObj) return;
    const init = initialStates.get(selectedObj);
    if (!init) return;
    selectedObj.position.copy(init.position);
    selectedObj.rotation.copy(init.rotation);
    selectedObj.scale.copy(init.scale);
    syncUIFromObject();
  });

  // Seleksi objek via klik mouse (Raycaster)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 5 || transformControls.dragging) return;

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(selectableObjects, true);
    if (hits.length > 0) {
      let curr = hits[0].object;
      while (curr && !curr.userData.isSelectableRoot) {
        curr = curr.parent;
      }
      if (curr && curr.userData.isSelectableRoot) {
        selectObject(curr);
      }
    }
  });

  populateObjectList();

  function update() {
    if (selectedObj && selectionBox.visible) {
      selectionBox.update();
    }
    if (camAnim) {
      camAnim.progress = Math.min(1, camAnim.progress + 0.06);
      const t = 1 - Math.pow(1 - camAnim.progress, 3);
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
      orbitControls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
      if (camAnim.progress >= 1) camAnim = null;
    }
    orbitControls.update();
  }

  return {
    orbitControls,
    transformControls,
    selectObject,
    populateObjectList,
    update
  };
}
