# Puncak Nusantara

Kuis Indonesia 15 persinggahan, dari Titik Nol Sabang sampai Puncak Jaya. Ada latihan ujian (Wawasan, Nalar, Sikap), rapor per kategori, dan gambar hasil untuk dibagikan. Bisa dipasang di HP dan dimainkan tanpa sinyal.

Main: https://pujaputralksna.github.io/puncak-nusantara/

## Struktur

- `src/` sumber: halaman, gaya, skrip, bank soal (`bank.json`, `sikap.json`, `ffbank.json`), ikon latar, fon
- `build.sh` menyusun `index.html`, `manifest.webmanifest`, dan `sw.js` di akar repo (yang disajikan GitHub Pages)
- `icons/` ikon aplikasi dan gambar pratinjau tautan

Setelah mengubah apa pun di `src/`, jalankan `sh build.sh` lalu commit hasilnya.
