# SisSmart Lite v1.0.0
**Sistem Informasi Manajemen Siswa Sederhana**

---

## 📁 Struktur Folder

```
sissmart/
├── index.html          ← Entry point utama aplikasi
├── README.md           ← Dokumentasi ini
├── css/
│   └── style.css       ← Semua styling & layout
├── js/
│   ├── db.js           ← Namespace DB (penyimpanan localStorage)
│   ├── models.js       ← Kelas entitas OOP (Person, Siswa, Nilai, Validasi)
│   └── app.js          ← Namespace App (UI, navigasi, CRUD, chart)
└── docs/
    ├── usecase.html    ← Use Case Diagram
    └── konteks.html    ← Diagram Konteks (DFD Level 0)
```

---

## 🚀 Cara Menjalankan

1. Buka file `index.html` di browser (Chrome / Firefox / Edge)
2. Tidak memerlukan server — berjalan langsung di browser
3. Data tersimpan di `localStorage` browser secara otomatis

---

## 📋 Fitur Aplikasi

| Halaman     | Fitur                                                              |
|-------------|--------------------------------------------------------------------|
| Dashboard   | Statistik total siswa/nilai, grafik distribusi grade & kelas      |
| Data Siswa  | Tambah, edit, hapus, cari, filter, export CSV                     |
| Nilai       | Input nilai per mapel & semester, rekap nilai, hapus              |
| Laporan     | Peringkat siswa berdasarkan rata-rata nilai                        |

---

## 🧱 Arsitektur & Kriteria Program

### a. Rancangan (Use Case / Diagram Konteks)
Lihat `docs/usecase.html` dan `docs/konteks.html`

### b. Coding Guidelines
- Penamaan: `camelCase` untuk variabel/fungsi, `PascalCase` untuk kelas
- Komentar JSDoc pada setiap fungsi (`@param`, `@returns`)
- Komentar section menggunakan `/* ═══ */`
- Konstanta menggunakan `UPPER_SNAKE_CASE`

### c. Interface Input & Output
- Form input lengkap untuk siswa dan nilai
- Tabel output yang dapat difilter dan dicari
- Toast notification dan modal konfirmasi

### d. Tipe Data, Percabangan, Pengulangan
- Percabangan: `if-else` di `getGrade()`, validasi form, cek duplikat NIS
- Pengulangan: `for...of`, `Array.map`, `Array.filter`, `Array.reduce`, `Array.sort`

### e. Prosedur / Fungsi / Method
- `simpanSiswa()`, `editSiswa()`, `renderSiswa()`, `exportCSV()`
- `simpanNilai()`, `renderNilai()`, `hapusNilai()`
- `goto()`, `_toast()`, `_openModal()`, `_renderDash()`, `_renderRank()`

### f. Array
- `Array.filter`  — pencarian & penyaringan data
- `Array.map`     — render baris tabel & transformasi data
- `Array.reduce`  — agregasi nilai per siswa, hitung per kelas
- `Array.find`    — lookup data berdasarkan kunci
- `Array.sort`    — pengurutan peringkat

### g. Simpan & Baca Data
- `localStorage.setItem()` / `getItem()` — basis data lokal
- Export ke file `.csv` via Blob & URL.createObjectURL

### h. OOP: Hak Akses, Properties, Inheritance, Polymorphism
```
Person (base)
  └── Siswa   ← inheritance, override info()
Nilai         ← class mandiri, getGrade(), getBadge()
Validasi      ← interface (kontrak validasi)
```
- Private fields: `#nama`, `#nis`, `#kelas`, `#jk`, dll.
- Getter / Setter untuk encapsulation
- `info()` di-override di Siswa (polymorphism)

### i. Namespace / Package
- `DB`  — namespace penyimpanan data
- `App` — namespace UI & logika aplikasi

### j. External Library
- **Chart.js 4.4.1** — grafik bar & doughnut di Dashboard
- **Google Fonts (Inter)** — tipografi

### k. Basis Data
- `localStorage` dengan 2 "tabel": `sl_siswa` dan `sl_nilai`

### l. Dokumentasi
- JSDoc di semua fungsi & kelas
- Komentar inline di setiap blok logika
- README ini sebagai dokumentasi proyek

---

## 🔗 Dependensi Eksternal

| Library     | Versi  | CDN                                              |
|-------------|--------|--------------------------------------------------|
| Chart.js    | 4.4.1  | cdnjs.cloudflare.com                             |
| Google Fonts| —      | fonts.googleapis.com (Inter)                     |

---

## 👩‍💻 Alur Data

```
Pengguna → [Form Input] → Validasi → DB (localStorage)
                                          ↓
Pengguna ← [Tabel / Chart] ← App.render ← DB.get
```

---

*SisSmart Lite — dibuat sebagai proyek pembelajaran pemrograman web*
