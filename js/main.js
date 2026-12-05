import { createSceneSetup } from './sceneSetup.js';
import { setupLighting } from './lighting.js';
import { createObjectsGilang } from './objectsGilang.js';
import { createObjectsAnggota2 } from './objectsAnggota2.js';
import { setupControls } from './controls.js';

// Inisialisasi adegan 3D utama
const container = document.getElementById('canvas-container');
const { scene, camera, renderer, environmentRefs } = createSceneSetup(container);

// Inisialisasi pencahayaan (Ambient + Directional + PointLight + Siang/Malam)
const lighting = setupLighting(scene, environmentRefs);

// Muat benda 3D bagian Gilang (5 objek utama)
const gilangResult = createObjectsGilang(scene);
lighting.registerEmissiveRefs(gilangResult.emissiveRefs);

// Muat benda 3D bagian Anggota 2
const anggota2Objects = createObjectsAnggota2(scene);

// Gabungkan semua objek yang bisa dipilih & ditransformasikan
const selectableObjects = [...gilangResult.objects];
if (Array.isArray(anggota2Objects)) {
  selectableObjects.push(...anggota2Objects);
}

// Inisialisasi kamera OrbitControls, Tampak Depan/Atas, Raycaster & Transformasi
const controls = setupControls(scene, camera, renderer, selectableObjects);

// Render loop (60 FPS)
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();
