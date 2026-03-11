/**
 * app.js — App UIModule (Namespace 2)
 * ===============================================================
 * Bertanggung jawab atas semua logika antarmuka pengguna:
 * navigasi halaman, render tabel, operasi CRUD, chart, dan ekspor.
 *
 * Kriteria yang dipenuhi:
 *  c. Interface input & output ke pengguna
 *  d. Tipe data, percabangan, pengulangan (for...of, map, filter)
 *  e. Prosedur, fungsi, dan method
 *  f. Array (filter, map, reduce, sort, find)
 *  g. Export CSV (baca & simpan data ke file)
 *  i. Namespace/Package : App
 *  j. External library  : Chart.js
 * ===============================================================
 * @namespace App
 * @requires  DB       (db.js)
 * @requires  Siswa    (models.js)
 * @requires  Nilai    (models.js)
 * @requires  Validasi (models.js)
 * @requires  Chart    (Chart.js CDN)
 * @version   1.0.0
 */

const App = (() => {

  /** State: NIS siswa yang sedang di-edit (null = mode tambah) */
  let _editNIS = null;

  /* ═══════════════════════════════════════════
     NAVIGASI
  ═══════════════════════════════════════════ */

  /**
   * Berpindah ke halaman yang dipilih dan me-refresh kontennya.
   * @param {string} id  ID halaman: 'dashboard' | 'siswa' | 'nilai' | 'laporan'
   */
  const goto = (id) => {
    // d. for...of — iterasi semua halaman & tab
    for (const p of document.querySelectorAll('.page')) p.classList.remove('active');
    for (const t of document.querySelectorAll('.tab'))  t.classList.remove('active');

    document.getElementById(`page-${id}`).classList.add('active');
    document.querySelector(`.tab[onclick*="${id}"]`).classList.add('active');

    // d. Percabangan — jalankan fungsi sesuai halaman
    if (id === 'dashboard') _renderDash();
    if (id === 'siswa')     renderSiswa();
    if (id === 'nilai')     { _fillDropSiswa(); renderNilai(); }
    if (id === 'laporan')   _renderRank();
  };

  /* ═══════════════════════════════════════════
     TOAST & MODAL
  ═══════════════════════════════════════════ */

  /**
   * Tampilkan notifikasi singkat di pojok layar.
   * @param {string}  msg   Pesan yang ditampilkan
   * @param {boolean} [err=false]  Bila true, tandai sebagai error
   */
  const _toast = (msg, err = false) => {
    const el = document.getElementById('toast');
    el.textContent = (err ? '❌ ' : '✅ ') + msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2800);
  };

  /** Tutup modal konfirmasi. */
  const closeModal = () =>
    document.getElementById('modal').classList.remove('open');

  /**
   * Buka modal konfirmasi dengan pesan dan callback.
   * @param {string}   msg  Pesan konfirmasi
   * @param {Function} cb   Callback saat dikonfirmasi
   */
  const _openModal = (msg, cb) => {
    document.getElementById('modal-msg').textContent = msg;
    document.getElementById('modal-ok').onclick = () => { cb(); closeModal(); };
    document.getElementById('modal').classList.add('open');
  };

  /* ═══════════════════════════════════════════
     DASHBOARD
  ═══════════════════════════════════════════ */

  /**
   * Render statistik ringkas dan grafik pada halaman Dashboard.
   * j. Menggunakan Chart.js (external library)
   * f. Array.reduce, Array.filter
   */
  const _renderDash = () => {
    const siswa = DB.getSiswa();
    const nilai = DB.getNilai();

    // f. Array.reduce — hitung total nilai & grade A
    const avg  = nilai.length
      ? (nilai.reduce((s, n) => s + n.angka, 0) / nilai.length).toFixed(1)
      : '—';
    const jmlA = nilai.filter(n => Nilai.from(n).getGrade() === 'A').length;

    document.getElementById('stats').innerHTML = `
      <div class="stat"><div class="stat-num blue">${siswa.length}</div><div class="stat-lbl">Total Siswa</div></div>
      <div class="stat"><div class="stat-num green">${nilai.length}</div><div class="stat-lbl">Total Nilai</div></div>
      <div class="stat"><div class="stat-num amber">${avg}</div><div class="stat-lbl">Rata-rata</div></div>
      <div class="stat"><div class="stat-num rose">${jmlA}</div><div class="stat-lbl">Grade A</div></div>
    `;

    // j. Chart.js — bar chart distribusi grade
    const gradeCnt = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    for (const n of nilai) gradeCnt[Nilai.from(n).getGrade()]++;  // d. for...of

    if (window._cGrade) window._cGrade.destroy();
    window._cGrade = new Chart(document.getElementById('cGrade'), {
      type: 'bar',
      data: {
        labels: ['A', 'B', 'C', 'D', 'E'],
        datasets: [{
          data: Object.values(gradeCnt),
          backgroundColor: ['#16a34a', '#2563eb', '#d97706', '#dc2626', '#9f1239'],
          borderRadius: 5
        }]
      },
      options: {
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });

    // j. Chart.js — doughnut chart siswa per kelas
    // f. Array.reduce
    const kelasCnt = siswa.reduce((a, s) => {
      a[s.kelas] = (a[s.kelas] || 0) + 1;
      return a;
    }, {});

    if (window._cKelas) window._cKelas.destroy();
    window._cKelas = new Chart(document.getElementById('cKelas'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(kelasCnt),
        datasets: [{
          data: Object.values(kelasCnt),
          backgroundColor: ['#2563eb', '#16a34a', '#d97706', '#e11d48', '#7c3aed', '#0891b2'],
          borderWidth: 0
        }]
      },
      options: {
        plugins: { legend: { position: 'bottom', labels: { font: { size: 11 } } } }
      }
    });
  };

  /* ═══════════════════════════════════════════
     SISWA — Form CRUD
  ═══════════════════════════════════════════ */

  /**
   * Membaca nilai dari semua field form siswa.
   * @returns {object}
   */
  const _bacaFormSiswa = () => ({
    nis:    document.getElementById('f-nis').value.trim(),
    nama:   document.getElementById('f-nama').value.trim(),
    kelas:  document.getElementById('f-kelas').value,
    jk:     document.getElementById('f-jk').value,
    tgl:    document.getElementById('f-tgl').value,
    alamat: document.getElementById('f-alamat').value.trim()
  });

  /**
   * Menyimpan data siswa baru atau memperbarui yang sudah ada.
   * e. Method utama pengelolaan siswa.
   */
  const simpanSiswa = () => {
    const d   = _bacaFormSiswa();
    const cek = Validasi.siswa(d);
    if (!cek.ok) { _toast(cek.msg, true); return; }

    // d. Percabangan — cek duplikat NIS hanya saat mode tambah baru
    if (!_editNIS) {
      const ada = DB.getSiswa().find(s => s.nis === d.nis);
      if (ada) { _toast('NIS sudah terdaftar!', true); return; }
    }

    const siswa = new Siswa(d.nis, d.nama, d.kelas, d.jk, d.tgl, d.alamat);
    DB.upsertSiswa(siswa.toJSON());
    _toast(_editNIS ? 'Data siswa diperbarui.' : 'Siswa berhasil ditambahkan!');
    resetSiswa();
    renderSiswa();
  };

  /**
   * Mereset semua field form siswa ke kondisi awal.
   */
  const resetSiswa = () => {
    // d. Array.forEach — pengulangan untuk reset field
    ['f-nis', 'f-nama', 'f-kelas', 'f-jk', 'f-tgl', 'f-alamat']
      .forEach(id => { document.getElementById(id).value = ''; });
    document.getElementById('f-nis').disabled = false;
    document.getElementById('form-siswa-title').textContent = '➕ Tambah Siswa';
    _editNIS = null;
  };

  /**
   * Mengisi form dengan data siswa yang akan diedit.
   * @param {string} nis
   */
  const editSiswa = (nis) => {
    const s = DB.getSiswa().find(x => x.nis === nis);
    if (!s) return;
    document.getElementById('f-nis').value    = s.nis;
    document.getElementById('f-nis').disabled = true;
    document.getElementById('f-nama').value   = s.nama;
    document.getElementById('f-kelas').value  = s.kelas;
    document.getElementById('f-jk').value     = s.jk;
    document.getElementById('f-tgl').value    = s.tgl || '';
    document.getElementById('f-alamat').value = s.alamat || '';
    document.getElementById('form-siswa-title').textContent = '✏ Edit Siswa';
    _editNIS = nis;
    scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Konfirmasi & hapus siswa beserta seluruh nilainya.
   * @param {string} nis
   * @param {string} nama
   */
  const konfirmHapusSiswa = (nis, nama) => {
    _openModal(`Hapus siswa "${nama}"?`, () => {
      DB.delSiswa(nis);
      renderSiswa();
      _toast(`Siswa "${nama}" dihapus.`);
    });
  };

  /**
   * Render tabel daftar siswa dengan dukungan pencarian & filter.
   * f. Array.filter + Array.map
   */
  const renderSiswa = () => {
    const q  = document.getElementById('s-siswa')?.value.toLowerCase() || '';
    const kl = document.getElementById('s-kelas')?.value || '';

    // f. Array.filter — saring berdasarkan query & kelas
    const data = DB.getSiswa().filter(s => {
      const mq = !q  || s.nama.toLowerCase().includes(q) || s.nis.includes(q);
      const mk = !kl || s.kelas === kl;
      return mq && mk;
    });

    const tb = document.getElementById('tb-siswa');

    // d. Percabangan — tampilkan pesan jika tidak ada data
    if (!data.length) {
      tb.innerHTML = `<tr><td colspan="6" class="empty">Tidak ada data siswa ditemukan.</td></tr>`;
      return;
    }

    // f. Array.map — render setiap baris tabel
    tb.innerHTML = data.map(s => `
      <tr>
        <td><span class="badge bg-blue">${s.nis}</span></td>
        <td><strong>${s.nama}</strong></td>
        <td>${s.kelas}</td>
        <td>${s.jk === 'L' ? '♂ L' : '♀ P'}</td>
        <td>${s.tgl || '—'}</td>
        <td style="display:flex;gap:6px">
          <button class="btn btn-green btn-sm" onclick="App.editSiswa('${s.nis}')">✏</button>
          <button class="btn btn-red btn-sm"   onclick="App.konfirmHapusSiswa('${s.nis}','${s.nama}')">🗑</button>
        </td>
      </tr>`).join('');
  };

  /**
   * g. Ekspor seluruh data siswa ke file CSV.
   *    Membaca data dari DB lalu menghasilkan file download.
   */
  const exportCSV = () => {
    const data = DB.getSiswa();
    if (!data.length) { _toast('Tidak ada data untuk diekspor.', true); return; }

    const header = 'NIS,Nama,Kelas,Jenis Kelamin,Tgl Lahir,Alamat';

    // f. Array.map — buat setiap baris CSV
    const rows = data.map(s =>
      [s.nis, s.nama, s.kelas,
       s.jk === 'L' ? 'Laki-laki' : 'Perempuan',
       s.tgl || '', s.alamat || '']
        .map(v => `"${v}"`).join(',')
    );

    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    const a    = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: 'data_siswa.csv'
    });
    a.click();
    URL.revokeObjectURL(a.href);
    _toast('Data diekspor ke data_siswa.csv');
  };

  /* ═══════════════════════════════════════════
     NILAI — Form CRUD
  ═══════════════════════════════════════════ */

  /**
   * Mengisi dropdown pilih siswa di halaman Nilai.
   * f. Array.map untuk membuat option element
   */
  const _fillDropSiswa = () => {
    const list = DB.getSiswa();
    document.getElementById('v-nis').innerHTML = list.length
      ? list.map(s => `<option value="${s.nis}">${s.nama} (${s.kelas})</option>`).join('')
      : '<option value="">— Belum ada siswa —</option>';
  };

  /**
   * Menyimpan entri nilai baru ke DB.
   * e. Method CRUD untuk data nilai.
   */
  const simpanNilai = () => {
    const d = {
      nis:   document.getElementById('v-nis').value,
      mapel: document.getElementById('v-mapel').value,
      angka: document.getElementById('v-angka').value,
      smt:   document.getElementById('v-smt').value
    };

    const cek = Validasi.nilai(d);
    if (!cek.ok) { _toast(cek.msg, true); return; }

    DB.upsertNilai(new Nilai(d.nis, d.mapel, d.angka, d.smt));
    document.getElementById('v-angka').value = '';
    _toast('Nilai berhasil disimpan!');
    renderNilai();
  };

  /**
   * Render tabel rekap nilai dengan filter pencarian & mata pelajaran.
   * f. Array.filter + Array.find + Array.map
   */
  const renderNilai = () => {
    const q   = document.getElementById('s-nilai')?.value.toLowerCase() || '';
    const mp  = document.getElementById('s-mapel')?.value || '';
    const siswa = DB.getSiswa();

    const data = DB.getNilai().filter(n => {
      const s  = siswa.find(x => x.nis === n.nis);
      const mq = !q  || (s && s.nama.toLowerCase().includes(q));
      const mm = !mp || n.mapel === mp;
      return mq && mm;
    });

    const tb = document.getElementById('tb-nilai');
    if (!data.length) {
      tb.innerHTML = `<tr><td colspan="7" class="empty">Belum ada data nilai.</td></tr>`;
      return;
    }

    tb.innerHTML = data.map(raw => {
      const n = Nilai.from(raw);
      const s = siswa.find(x => x.nis === n.nis);
      return `
        <tr>
          <td><strong>${s ? s.nama : n.nis}</strong></td>
          <td>${s ? s.kelas : '—'}</td>
          <td>${n.mapel}</td>
          <td>${n.smt}</td>
          <td><strong>${n.angka}</strong></td>
          <td><span class="badge ${n.getBadge()}">${n.getGrade()}</span></td>
          <td><button class="btn btn-red btn-sm" onclick="App.hapusNilai('${n.id}')">🗑</button></td>
        </tr>`;
    }).join('');
  };

  /**
   * Konfirmasi & hapus satu entri nilai.
   * @param {string} id
   */
  const hapusNilai = (id) => {
    _openModal('Hapus entri nilai ini?', () => {
      DB.delNilai(id);
      renderNilai();
      _toast('Nilai dihapus.');
    });
  };

  /* ═══════════════════════════════════════════
     LAPORAN / RANKING
  ═══════════════════════════════════════════ */

  /**
   * Render tabel peringkat siswa berdasarkan rata-rata nilai.
   * f. Array.reduce + Array.filter + Array.sort
   */
  const _renderRank = () => {
    const siswa = DB.getSiswa();
    const nilai = DB.getNilai();

    // f. Array.reduce — agregasi nilai per siswa
    const rataMap = nilai.reduce((acc, n) => {
      if (!acc[n.nis]) acc[n.nis] = { total: 0, cnt: 0 };
      acc[n.nis].total += n.angka;
      acc[n.nis].cnt++;
      return acc;
    }, {});

    // d. Array.filter + map + sort
    const ranking = siswa
      .filter(s => rataMap[s.nis])
      .map(s => ({
        ...s,
        rata: (rataMap[s.nis].total / rataMap[s.nis].cnt).toFixed(1)
      }))
      .sort((a, b) => b.rata - a.rata);

    const tb = document.getElementById('tb-rank');
    if (!ranking.length) {
      tb.innerHTML = `<tr><td colspan="5" class="empty">Belum ada data nilai.</td></tr>`;
      return;
    }

    tb.innerHTML = ranking.map((s, i) => {
      const g = new Nilai(s.nis, '-', s.rata, '-');
      return `
        <tr>
          <td><strong style="color:#d97706">${i + 1}</strong></td>
          <td><strong>${s.nama}</strong></td>
          <td>${s.kelas}</td>
          <td><strong>${s.rata}</strong></td>
          <td><span class="badge ${g.getBadge()}">${g.getGrade()}</span></td>
        </tr>`;
    }).join('');
  };

  /* ═══════════════════════════════════════════
     SEED DATA CONTOH
  ═══════════════════════════════════════════ */

  /**
   * Mengisi data contoh awal jika localStorage masih kosong.
   * f. Array literal untuk inisialisasi data awal
   */
  const _seed = () => {
    if (DB.getSiswa().length) return;

    // f. Array data siswa awal
    const siswaList = [
      ['2024001', 'Budi Santoso',   'XII-A', 'L', '2006-03-15', 'Jl. Merdeka 1'],
      ['2024002', 'Siti Rahayu',    'XII-A', 'P', '2006-07-22', 'Jl. Sudirman 5'],
      ['2024003', 'Andi Wijaya',    'XI-B',  'L', '2007-01-10', 'Jl. Gatot Subroto 8'],
      ['2024004', 'Dewi Lestari',   'XI-A',  'P', '2007-05-18', 'Jl. Diponegoro 12'],
      ['2024005', 'Rizky Pratama',  'X-A',   'L', '2008-09-30', 'Jl. Ahmad Yani 3'],
    ];

    // d. for...of — iterasi data awal
    for (const [nis, nama, kelas, jk, tgl, alamat] of siswaList) {
      DB.upsertSiswa(new Siswa(nis, nama, kelas, jk, tgl, alamat).toJSON());
    }

    const nilaiList = [
      ['2024001', 'Matematika',       88, 'Ganjil'],
      ['2024001', 'Pemrograman',      95, 'Ganjil'],
      ['2024002', 'Bahasa Indonesia', 82, 'Ganjil'],
      ['2024003', 'Matematika',       70, 'Ganjil'],
      ['2024004', 'Bahasa Inggris',   91, 'Ganjil'],
      ['2024005', 'IPA',              55, 'Ganjil'],
    ];

    for (const [nis, mapel, angka, smt] of nilaiList) {
      DB.upsertNilai(new Nilai(nis, mapel, angka, smt));
    }
  };

  /* ── Jalankan inisialisasi saat script dimuat ── */
  _seed();
  _renderDash();

  /* ── Public API ── */
  return {
    goto,
    simpanSiswa, resetSiswa, editSiswa, konfirmHapusSiswa, renderSiswa, exportCSV,
    simpanNilai, renderNilai, hapusNilai,
    closeModal
  };

})();
