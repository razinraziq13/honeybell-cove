# Honeybell Cove 3D — Godot 4 Project

Projek permulaan **Godot 4 (Forward+)** untuk membina **Honeybell Cove** sebagai game 3D sebenar dari asas!

## Apa yang Sudah Dibina dalam `godot-3d/`
- **Rupa Bumi 3D Berbukit Organik** (`scripts/world.gd`): Dijana dengan `SurfaceTool` + perlanggaran `create_trimesh_shape()`, sungai barat, kolam, dan pantai selatan.
- **Shader Air 3D Beralun** (`shaders/water.gdshader`): Ombak animasi masa nyata dengan pantulan spekular.
- **550+ Rumput 3D (`MultiMeshInstance3D`)** dan **Pencahayaan Siang/Malam (`WorldEnvironment` + `AgX` + `DirectionalLight3D`)**.
- **Pengawal Pemain 360° & Kamera Orbit (`scripts/player.gd`)**: Pergerakan `CharacterBody3D` lancar mengikut arah kamera, `SpringArm3D` anti-tembus dinding, putar kamera dengan **Klik Kanan Seret** (atau `Q`/`R`), dan zum dengan **Scroll**.
- **Pertanian Organik & Pertumbuhan Semula (`scripts/resource_node.gd`)**:
  - 44 petak ladang membulat (cangkul, tanam, siram, tuai; *Corn* & *Berry* tumbuh semula).
  - Pokok Oak, Pine, dan Cendawan 3D yang melalui fasa **tunggul → anak pokok → pokok muda → dewasa** secara automatik atau apabila tidur di *Cottage*.

## Cara Buka & Main dalam Godot 4
1. Muat turun **Godot Engine 4.4+** (Standard Edition) daripada https://godotengine.org/download atau jalankan di PowerShell:
   ```powershell
   winget install GodotEngine.GodotEngine
   ```
2. Buka **Godot 4** → klik **Import** → pilih fail `godot-3d/project.godot`.
3. Tekan **F5** (Play) untuk terus bermain!

## Kawalan
- **WASD / Anak Panah**: Jalan 360°
- **Klik Kanan Seret** atau **Q / R**: Putar kamera
- **Scroll Wheel**: Zum kamera
- **E / Space / Klik Kiri**: Cangkul, Tanam, Siram, Tebang pokok, Kutip cendawan, Tidur (*Cottage*), Beli benih (*Market*), Jual hasil (*Shipping Bin*)
- **1–5 / Tab**: Tukar alat (`Hoe`, `Seeds`, `Water`, `Axe`, `Harvest`)

## Cara Naik Taraf ke Grafik AAA / Indie (Langkah Seterusnya)
Untuk menukar bentuk ringkas kepada model 3D terperinci:
1. Muat turun pek model `.glb` percuma (*CC0*) daripada **Kenney.nl**, **Quaternius**, atau **Poly Pizza** (atau reka dalam **Blender**).
2. Letakkan fail `.glb` ke dalam `godot-3d/assets/` dan seret masuk ke `scenes/player.tscn` atau `scripts/resource_node.gd` / `scripts/world.gd`.
3. Tambah `AnimationTree` pada `Player` untuk animasi *Idle / Walk / Chop / Water*.
