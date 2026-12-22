# Nihongo Desu — Belajar Hiragana, Katakana & Persiapan LPK Jepang

Aplikasi web mandiri (100% gratis, tanpa paywall, responsif, offline-ready) untuk menguasai **Hiragana & Katakana** (lengkap 231 karakter, animasi urutan goresan asli KanjiVG, pelafalan audio Jepang, 9 tahap kuis, statistik & heatmap aktivitas) serta kurikulum otodidak **Persiapan LPK Jepang / Minna no Nihongo N5**.

## Fitur Utama

- **Tabel Kana Interaktif (231 Karakter)**: Hiragana & Katakana berdampingan (Dasar, Dakuten/Handakuten, Yōon, Katakana Ekstensi, dan Karakter Khusus `ー`, `っ`, `ッ`).
- **Animasi Menulis Asli (KanjiVG 60fps)**: Klik huruf mana saja untuk melihat animasi goresan stroke-by-stroke, tombol ulangi, kecepatan `0.5×` / `1×`, mode coba tulis langsung, audio pelafalan otomatis + tombol putar ulang + tombol nonaktifkan suara.
- **9 Tahap Kuis Kana Lengkap (Semua Gratis)**:
  1. Pilihan Ganda (Kana → Romaji)
  2. Pilihan Ganda Terbalik (Romaji → Kana)
  3. Temukan Pasangan (5 pasang)
  4. Tulis Jawaban (Romaji)
  5. Tulis Kata (kata Jepang nyata + `っ`/`ー`)
  6. Tulis Teks / Frasa
  7. Mendengarkan (Audio → Kana)
  8. Urutan Guratan (kanvas panduan + panah merah arah goresan)
  9. Gambar Kana (kanvas bebas + intip goresan)
- **Statistik & Lencana**: Heatmap aktivitas 52 minggu, grafik/batang kemajuan, koleksi 4 status penguasaan, daftar karakter paling sering salah + tombol *Berlatih dengan karakter ini*, dan sistem lencana.
- **Kurikulum Persiapan LPK Jepang (Minna no Nihongo N5)**:
  - **Jalur LPK**: Skor kesiapan 4 fondasi otodidak.
  - **Kosakata per Bab (Bab 0–10)**: Daftar audio, Flashcard 3D flip, dan Kuis Bab.
  - **Pola Kalimat Dasar N5 (Bab 1–10)**: Rumus partikel, tips LPK, contoh audio, dan latihan partikel interaktif.
  - **Susun Kalimat, Percakapan (Kaiwa Roleplay) & Nikki**: Latihan merangkai kalimat, simulasi dialog dengan audio, dan catatan harian Jepang (*Nikki*) dengan konverter Romaji → Hiragana/Katakana otomatis.

## Pengembangan Lokal

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
```

Hasil build statis berada di folder `dist/` dan siap dideploy otomatis ke **GitHub Pages** (workflow `.github/workflows/deploy.yml` sudah tersedia), **Vercel**, **Netlify**, atau **Cloudflare Pages**.
