# Puncak Nusantara

Kuis Indonesia 15 persinggahan, dari Titik Nol Sabang sampai Puncak Jaya, dengan 1.259 soal dari 17 kategori, termasuk ekonomi, politik, teknologi, lingkungan, sosial, dan olahraga. Ada Tantangan Harian (lima soal yang sama untuk semua pemain, dengan runtunan), Ulang Soal Salah, Duel dua pemain di satu HP, peta lencana kota, latihan ujian (Wawasan, Nalar, Sikap), rapor per kategori dengan grafik nilai, pengaturan ukuran teks, tema, waktu, animasi, dan suara, serta gambar hasil untuk dibagikan. Tiap persinggahan memakai foto asli kotanya dari Wikimedia Commons (kredit ada di dalam game, di `src/credits.json`). Fon: Gabarito dan Onest (SIL OFL). Bisa dipasang di HP dan dimainkan tanpa sinyal.

Main: https://pujaputralksna.github.io/puncak-nusantara/

## Struktur

- `src/` sumber: halaman, gaya, skrip (`app.js`, lalu `extra.js` dan `more.js` yang disisipkan di `/*EXTRA*/`), bank soal (`bank.json`, `sikap.json`, `ffbank.json`), foto kota (`img/`), kredit foto, ikon latar, fon
- `build.sh` menyusun `index.html`, `manifest.webmanifest`, dan `sw.js` di akar repo (yang disajikan GitHub Pages)
- `icons/` ikon aplikasi dan gambar pratinjau tautan

Setelah mengubah apa pun di `src/`, jalankan `sh build.sh` lalu commit hasilnya.
