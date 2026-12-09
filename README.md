# Puncak Nusantara

Kuis Indonesia 15 persinggahan, dari Titik Nol Sabang sampai Puncak Jaya, dengan 1.015 soal. Ada Tantangan Harian (lima soal yang sama untuk semua pemain, dengan runtunan), Ulang Soal Salah, Duel dua pemain di satu HP, peta lencana kota, latihan ujian (Wawasan, Nalar, Sikap), rapor per kategori dengan grafik nilai, pengaturan ukuran teks, tema, waktu, animasi, dan suara, serta gambar hasil untuk dibagikan. Bisa dipasang di HP dan dimainkan tanpa sinyal.

Main: https://pujaputralksna.github.io/puncak-nusantara/

## Struktur

- `src/` sumber: halaman, gaya, skrip (`app.js`, lalu `extra.js` dan `more.js` yang disisipkan di `/*EXTRA*/`), bank soal (`bank.json`, `sikap.json`, `ffbank.json`), ikon latar, fon
- `build.sh` menyusun `index.html`, `manifest.webmanifest`, dan `sw.js` di akar repo (yang disajikan GitHub Pages)
- `icons/` ikon aplikasi dan gambar pratinjau tautan

Setelah mengubah apa pun di `src/`, jalankan `sh build.sh` lalu commit hasilnya.
