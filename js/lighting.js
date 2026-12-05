import * as THREE from 'three';

// Pengaturan pencahayaan (Ambient, Directional, PointLight) & toggle mode siang/malam
export function setupLighting(scene, environmentRefs) {
  let isNight = false;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambientLight);

  // Cahaya utama (matahari siang / cahaya malam)
  const mainLight = new THREE.DirectionalLight(0xfff7e6, 1.5);
  mainLight.position.set(6, 9, 5);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.width = 2048;
  mainLight.shadow.mapSize.height = 2048;
  mainLight.shadow.camera.near = 1;
  mainLight.shadow.camera.far = 28;
  mainLight.shadow.camera.left = -7;
  mainLight.shadow.camera.right = 7;
  mainLight.shadow.camera.top = 7;
  mainLight.shadow.camera.bottom = -7;
  mainLight.shadow.bias = -0.0005;
  scene.add(mainLight);

  // Cahaya lampu belajar (ditempelkan ke grup lampu saat inisialisasi objek)
  const deskLampLight = new THREE.PointLight(0xffcf87, 0.25, 11, 1.5);
  deskLampLight.position.set(0.24, 0.62, 0.16);
  deskLampLight.castShadow = false;
  scene.add(deskLampLight);

  let lampBulbMat = null;
  let screenMat = null;

  function registerEmissiveRefs({ bulbMaterial, monitorScreenMaterial, lampGroup }) {
    lampBulbMat = bulbMaterial || null;
    screenMat = monitorScreenMaterial || null;
    if (lampGroup) {
      lampGroup.add(deskLampLight);
      deskLampLight.position.set(0.24, 0.62, 0.16);
    }
    applyDayNightState();
  }

  const sliderMain = document.getElementById('light-intensity');
  const valMain = document.getElementById('val-light-intensity');
  const sliderAmbient = document.getElementById('ambient-intensity');
  const valAmbient = document.getElementById('val-ambient-intensity');
  const colorPicker = document.getElementById('light-color');
  const btnDayNight = document.getElementById('btn-day-night');

  function applyDayNightState() {
    if (isNight) {
      scene.background.setHex(0x0b1120);
      scene.fog.color.setHex(0x0b1120);
      environmentRefs.skyPanelMat.color.setHex(0x0f172a);
      environmentRefs.starGroup.visible = true;

      mainLight.intensity = 0.35;
      mainLight.color.setHex(0x93c5fd);
      ambientLight.intensity = 0.22;
      deskLampLight.intensity = 2.4;

      if (lampBulbMat) {
        lampBulbMat.emissive.setHex(0xffc966);
        lampBulbMat.emissiveIntensity = 1.6;
      }
      if (screenMat) {
        screenMat.emissiveIntensity = 0.95;
      }

      btnDayNight.textContent = '🌙 Mode Malam';
      btnDayNight.classList.add('night');
      colorPicker.value = '#93c5fd';
    } else {
      scene.background.setHex(0xdbeafe);
      scene.fog.color.setHex(0xdbeafe);
      environmentRefs.skyPanelMat.color.setHex(0x7dd3fc);
      environmentRefs.starGroup.visible = false;

      mainLight.intensity = 1.5;
      mainLight.color.setHex(0xfff7e6);
      ambientLight.intensity = 0.65;
      deskLampLight.intensity = 0.25;

      if (lampBulbMat) {
        lampBulbMat.emissive.setHex(0xffd28a);
        lampBulbMat.emissiveIntensity = 0.25;
      }
      if (screenMat) {
        screenMat.emissiveIntensity = 0.45;
      }

      btnDayNight.textContent = '☀️ Mode Siang';
      btnDayNight.classList.remove('night');
      colorPicker.value = '#fff7e6';
    }

    sliderMain.value = mainLight.intensity.toFixed(2);
    valMain.textContent = mainLight.intensity.toFixed(2);
    sliderAmbient.value = ambientLight.intensity.toFixed(2);
    valAmbient.textContent = ambientLight.intensity.toFixed(2);
  }

  sliderMain.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    mainLight.intensity = val;
    valMain.textContent = val.toFixed(2);
  });

  sliderAmbient.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    ambientLight.intensity = val;
    valAmbient.textContent = val.toFixed(2);
  });

  colorPicker.addEventListener('input', (e) => {
    mainLight.color.set(e.target.value);
  });

  document.querySelectorAll('.swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = btn.dataset.color;
      mainLight.color.set(hex);
      colorPicker.value = hex;
    });
  });

  btnDayNight.addEventListener('click', () => {
    isNight = !isNight;
    applyDayNightState();
  });

  return {
    ambientLight,
    mainLight,
    deskLampLight,
    registerEmissiveRefs
  };
}
