# Kajian Quantum Banking

Proyek React dan Vite yang memecah prototipe HTML menjadi halaman, komponen, aset, dan modul data. Homepage memuat hero, Evident AI, carousel Eksplorasi, peta, timeline, serta grafik perkembangan riset. Halaman pengantar kuantum menggunakan navigasi hash agar dapat dibuka pada hosting statis.

## Menjalankan di VS Code

Ekstrak ZIP, buka folder `quantum-banking`, lalu jalankan dari terminal folder itu. Gunakan Node.js 20.19+ atau 22.12+.

```bash
npm ci
npm run dev
```

Buka URL localhost yang dicetak Vite. Untuk memeriksa rilis produksi, gunakan `npm run build` lalu `npm run preview`. Untuk hosting statis, unggah isi `dist/`. Base path relatif membantu saat aplikasi berada di subfolder.

## Memperbarui grafik riset

Unduh tab `quantum_research.csv` dari [Google Sheets](https://docs.google.com/spreadsheets/d/1ckjHfODoTBVKfPLztBj_5JDOHlSsLeuhD6HVYihJHNk/edit) sebagai CSV, lalu jalankan dari direktori proyek.

```bash
python3 scripts/build_research_summary.py /path/to/quantum_research.csv
npm test
npm run build
```

Grafik membaca `src/data/researchSummary.json` yang dihasilkan oleh skrip. Repositori hanya menyimpan agregat. Setelah data sumber berubah, jalankan skrip kembali sebelum menerbitkan situs.

- Tren tahunan menghitung ID OpenAlex unik untuk setiap kombinasi tahun dan kategori.
- Distribusi kategori menghitung ID OpenAlex unik per kategori di seluruh tahun. Publikasi dapat muncul di beberapa kategori.
- Grafik kata kunci menampilkan 15 istilah dengan frekuensi kemunculan tertinggi di seluruh dataset.

## Struktur

| Lokasi | Tanggung jawab |
|---|---|
| `src/App.jsx`, `src/pages/` | Navigasi dan komposisi halaman |
| `src/components/` | Bagian homepage dan kontrol interaktif |
| `src/features/research/` | Grafik dan tabel riset |
| `src/data/homeContent.json` | Konten hero, carousel, dan timeline |
| `src/data/googleLinks.json` | Tautan referensi Docs, Sheets, Slides, dan Colab |
| `src/assets/`, `src/styles/` | Foto, peta, dan CSS per bagian |
| `scripts/build_research_summary.py` | Agregasi CSV untuk ketiga grafik |
| `test/` | Uji agregasi CSV dan data grafik |

```bash
npm test
```

## Publikasi ke GitHub Pages

Pada **Settings → Pages → Build and deployment**, pilih **GitHub Actions**.
Workflow **Publish Quantum Banking** menjalankan tes, membangun Vite, dan menerbitkan folder `dist` saat ada push ke `main`. Workflow juga bisa dijalankan dari tab **Actions**.
