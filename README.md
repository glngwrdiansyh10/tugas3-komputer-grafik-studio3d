# Studio Belajar & Ngoding 3D — Tugas 3 Komputer Grafik (IF38022)

Aplikasi web interaktif berbasis **Three.js** untuk Tugas 3 mata kuliah Komputer Grafik (Program Studi Teknik Informatika, Universitas Suryakancana).

## Tema Adegan
**Studio Belajar & Ngoding Mahasiswa** — ruang kerja belajar yang memuat meja komputer, kursi kerja, setup monitor/keyboard/mug, lampu belajar, jendela siang/malam, bingkai foto kelompok, serta objek pelengkap ruangan.

## Pembagian Tugas Kelompok
1. **Gilang (`5520122046`)**
   - Layout antarmuka & kontrol (`index.html`, `css/style.css`)
   - Setup scene, kamera, lantai ubin, dinding & jendela (`js/sceneSetup.js`)
   - Pencahayaan & Mode Siang/Malam (`js/lighting.js`)
   - OrbitControls, kamera Tampak Depan & Tampak Atas, Raycaster, Gizmo & Transformasi (`js/controls.js`)
   - Objek utama: Meja Belajar, Kursi Kerja, Setup Komputer & Mug, Lampu Belajar, dan Bingkai Foto Kelompok (`js/objectsGilang.js`)
   - Render loop utama (`js/main.js`)
2. **Wildan Mochammad Fauzan (`5520123165`)**
   - Objek pelengkap ruangan: Rak Buku, Tanaman Hias, dan Papan Tulis (`js/objectsAnggota2.js`)
   - Pembaruan foto asli kelompok (`assets/foto-kelompok.png`) & kelengkapan data anggota

## Cara Menjalankan di Lokal
Gunakan web server lokal (misalnya ekstensi *Live Server* di VS Code atau perintah `npx serve .` / `python -m http.server 8000`) lalu buka di browser.
