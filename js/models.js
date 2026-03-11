/**
 * models.js — Kelas Entitas OOP
 * ===============================================================
 * Mendefinisikan semua kelas model data yang digunakan aplikasi.
 *
 * Kriteria yang dipenuhi:
 *  d. Tipe data, struktur kontrol percabangan (if-else)
 *  h. Hak akses (private #field), properties (getter/setter),
 *     inheritance, polymorphism, overloading, interface
 * ===============================================================
 * @version 1.0.0
 */

/* ═══════════════════════════════════════════════════
   KELAS DASAR — Person
   h. Encapsulation via private fields
═══════════════════════════════════════════════════ */

/**
 * Kelas dasar yang merepresentasikan seseorang dalam sistem.
 * Digunakan sebagai parent class (h. inheritance).
 */
class Person {
  /** @type {string} */ #nama;

  /**
   * @param {string} nama
   */
  constructor(nama) {
    this.#nama = nama;
  }

  /** @returns {string} */
  get nama() { return this.#nama; }

  /** @param {string} v */
  set nama(v) {
    if (v && v.trim().length > 0) this.#nama = v.trim();
  }

  /**
   * Representasi string — di-override subkelas (h. polymorphism).
   * @returns {string}
   */
  info() { return `Person: ${this.#nama}`; }

  /**
   * Serialisasi ke plain object untuk localStorage.
   * @returns {object}
   */
  baseJSON() { return { nama: this.#nama }; }
}


/* ═══════════════════════════════════════════════════
   KELAS TURUNAN — Siswa
   h. Inheritance dari Person
═══════════════════════════════════════════════════ */

/**
 * Merepresentasikan seorang siswa.
 * Mewarisi Person dan menambah properti akademik.
 * @extends Person
 */
class Siswa extends Person {
  /** @type {string} */ #nis;
  /** @type {string} */ #kelas;
  /** @type {string} */ #jk;
  /** @type {string} */ #tgl;
  /** @type {string} */ #alamat;

  /**
   * @param {string} nis          Nomor Induk Siswa
   * @param {string} nama         Nama lengkap
   * @param {string} kelas        Kelas (cth. X-A)
   * @param {string} jk           Jenis kelamin: 'L' | 'P'
   * @param {string} tgl          Tanggal lahir (YYYY-MM-DD)
   * @param {string} alamat       Alamat tinggal
   */
  constructor(nis, nama, kelas, jk, tgl, alamat) {
    super(nama);
    this.#nis   = nis;
    this.#kelas = kelas;
    this.#jk    = jk;
    this.#tgl   = tgl;
    this.#alamat = alamat;
  }

  get nis()    { return this.#nis; }
  get kelas()  { return this.#kelas; }
  get jk()     { return this.#jk; }
  get tgl()    { return this.#tgl; }
  get alamat() { return this.#alamat; }

  /** h. Override info() → polymorphism */
  info() { return `Siswa[${this.#nis}] ${this.nama} / Kelas ${this.#kelas}`; }

  /**
   * Serialisasi ke plain object untuk disimpan ke DB.
   * @returns {object}
   */
  toJSON() {
    return {
      ...this.baseJSON(),
      nis: this.#nis, kelas: this.#kelas,
      jk: this.#jk, tgl: this.#tgl, alamat: this.#alamat
    };
  }

  /**
   * Factory method — buat instance Siswa dari plain object (JSON).
   * @param {object} o
   * @returns {Siswa}
   */
  static from(o) {
    return new Siswa(o.nis, o.nama, o.kelas, o.jk, o.tgl, o.alamat);
  }
}


/* ═══════════════════════════════════════════════════
   KELAS — Nilai
   Merepresentasikan satu entri nilai ujian siswa.
═══════════════════════════════════════════════════ */

/**
 * Entri nilai untuk satu mata pelajaran dalam satu semester.
 */
class Nilai {
  /** @type {string} Identifier unik */    id;
  /** @type {string} NIS pemilik nilai */  nis;
  /** @type {string} Nama mata pelajaran*/ mapel;
  /** @type {number} Nilai angka 0–100 */ angka;
  /** @type {string} Semester            */ smt;

  /**
   * @param {string} nis
   * @param {string} mapel
   * @param {number|string} angka
   * @param {string} smt  'Ganjil' | 'Genap'
   */
  constructor(nis, mapel, angka, smt) {
    this.id    = `${nis}${mapel}${smt}${Date.now()}`.replace(/\s/g, '');
    this.nis   = nis;
    this.mapel = mapel;
    this.angka = Number(angka);
    this.smt   = smt;
  }

  /**
   * Konversi nilai angka ke grade huruf.
   * d. Struktur kontrol percabangan if-else.
   * @returns {'A'|'B'|'C'|'D'|'E'}
   */
  getGrade() {
    const n = this.angka;
    if      (n >= 90) return 'A';
    else if (n >= 80) return 'B';
    else if (n >= 70) return 'C';
    else if (n >= 60) return 'D';
    else              return 'E';
  }

  /**
   * CSS class badge sesuai grade.
   * @returns {string}
   */
  getBadge() {
    const map = { A: 'bg-green', B: 'bg-blue', C: 'bg-amber', D: 'bg-red', E: 'bg-red' };
    return map[this.getGrade()] || 'bg-gray';
  }

  /**
   * Factory method — buat instance dari plain object.
   * @param {object} o
   * @returns {Nilai}
   */
  static from(o) {
    const n = new Nilai(o.nis, o.mapel, o.angka, o.smt);
    n.id = o.id;
    return n;
  }
}


/* ═══════════════════════════════════════════════════
   INTERFACE — Validasi
   h. Diimplementasikan sebagai "kontrak" validasi input
═══════════════════════════════════════════════════ */

/**
 * Namespace validasi — berfungsi sebagai interface validasi data.
 * Setiap method mengembalikan {ok: boolean, msg: string}.
 * @namespace Validasi
 */
const Validasi = {
  /**
   * Memvalidasi data siswa sebelum disimpan.
   * @param  {object} d  Data dari form
   * @returns {{ok: boolean, msg: string}}
   */
  siswa(d) {
    if (!d.nis  || d.nis.length  < 3) return { ok: false, msg: 'NIS minimal 3 karakter.' };
    if (!d.nama || d.nama.length < 2) return { ok: false, msg: 'Nama minimal 2 karakter.' };
    if (!d.kelas)                     return { ok: false, msg: 'Kelas wajib dipilih.' };
    if (!d.jk)                        return { ok: false, msg: 'Jenis kelamin wajib dipilih.' };
    return { ok: true, msg: '' };
  },

  /**
   * Memvalidasi entri nilai sebelum disimpan.
   * @param  {object} d
   * @returns {{ok: boolean, msg: string}}
   */
  nilai(d) {
    if (!d.nis)                         return { ok: false, msg: 'Pilih siswa terlebih dahulu.' };
    const n = Number(d.angka);
    if (isNaN(n) || n < 0 || n > 100)  return { ok: false, msg: 'Nilai harus antara 0 hingga 100.' };
    return { ok: true, msg: '' };
  }
};
