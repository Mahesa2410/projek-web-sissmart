/**
 * db.js — DatabaseModule (Namespace 1)
 * ===============================================================
 * Bertanggung jawab atas semua operasi penyimpanan dan pembacaan
 * data ke/dari localStorage (basis data lokal).
 *
 * Kriteria yang dipenuhi:
 *  g. Menyimpan & membaca data di media penyimpanan
 *  i. Namespace/Package : DatabaseModule
 *  k. Penggunaan basis data (localStorage)
 * ===============================================================
 * @namespace DB
 * @version   1.0.0
 */

const DB = (() => {
  /** @const {string} Kunci penyimpanan data siswa */
  const K_SISWA = 'sl_siswa';

  /** @const {string} Kunci penyimpanan data nilai */
  const K_NILAI = 'sl_nilai';

  /* ─────────────────────────────────────────────
   * SISWA
   * ───────────────────────────────────────────── */

  /**
   * Membaca seluruh data siswa dari localStorage.
   * @returns {object[]} Array plain-object siswa
   */
  const getSiswa = () =>
    JSON.parse(localStorage.getItem(K_SISWA) || '[]');

  /**
   * Menulis array siswa ke localStorage.
   * @param {object[]} data
   */
  const setSiswa = (data) =>
    localStorage.setItem(K_SISWA, JSON.stringify(data));

  /**
   * Menambahkan atau memperbarui satu siswa berdasarkan NIS.
   * Jika NIS sudah ada → update; jika belum → push.
   * @param {object} siswa Plain-object hasil toJSON()
   */
  const upsertSiswa = (siswa) => {
    const list = getSiswa();
    const idx  = list.findIndex(x => x.nis === siswa.nis);
    if (idx >= 0) list[idx] = siswa;
    else          list.push(siswa);
    setSiswa(list);
  };

  /**
   * Menghapus siswa berdasarkan NIS,
   * sekaligus menghapus seluruh nilai milik siswa tersebut.
   * @param {string} nis
   */
  const delSiswa = (nis) => {
    setSiswa(getSiswa().filter(s => s.nis !== nis));
    setNilai(getNilai().filter(n => n.nis !== nis));
  };

  /* ─────────────────────────────────────────────
   * NILAI
   * ───────────────────────────────────────────── */

  /**
   * Membaca seluruh data nilai dari localStorage.
   * @returns {object[]} Array plain-object nilai
   */
  const getNilai = () =>
    JSON.parse(localStorage.getItem(K_NILAI) || '[]');

  /**
   * Menulis array nilai ke localStorage.
   * @param {object[]} data
   */
  const setNilai = (data) =>
    localStorage.setItem(K_NILAI, JSON.stringify(data));

  /**
   * Menambahkan atau memperbarui nilai.
   * Kunci unik: kombinasi nis + mapel + semester.
   * @param {object} nilai
   */
  const upsertNilai = (nilai) => {
    const list = getNilai();
    const idx  = list.findIndex(
      n => n.nis === nilai.nis && n.mapel === nilai.mapel && n.smt === nilai.smt
    );
    if (idx >= 0) list[idx] = nilai;
    else          list.push(nilai);
    setNilai(list);
  };

  /**
   * Menghapus satu entri nilai berdasarkan ID unik.
   * @param {string} id
   */
  const delNilai = (id) =>
    setNilai(getNilai().filter(n => n.id !== id));

  /* ─────────────────────────────────────────────
   * PUBLIC API
   * ───────────────────────────────────────────── */
  return {
    getSiswa, upsertSiswa, delSiswa,
    getNilai, upsertNilai, delNilai
  };
})();
