/* ============================================================
   SCRIPT.JS — Logika aplikasi Catatan Transaksi
   Alur singkat:
   1. Buka data lama dari localStorage
   2. Tampilkan ringkasan & daftar transaksi
   3. Kalau form dikirim, simpan transaksi baru
   ============================================================ */

/* ---- Kunci penyimpanan di localStorage ----
   Semua transaksi disimpan sebagai SATU daftar (array)
   di bawah kunci ini, dalam bentuk teks JSON. */
const KUNCI_DATA = "catatanTransaksi.v1";

/* ---- Ambil daftar transaksi dari localStorage ----
   Kalau belum ada data, kembalikan daftar kosong. */
function ambilTransaksi() {
  const teks = localStorage.getItem(KUNCI_DATA);
  if (!teks) return [];                       // belum ada data sama sekali
  try {
    const data = JSON.parse(teks);
    return Array.isArray(data) ? data : [];   // jagain data rusak
  } catch {
    return [];                                // JSON-nya rusak, mulai kosong
  }
}

/* ---- Simpan daftar transaksi ke localStorage ---- */
function simpanTransaksi(daftar) {
  localStorage.setItem(KUNCI_DATA, JSON.stringify(daftar));
}

/* ---- Format angka jadi rupiah, contoh: 50000 -> Rp50.000 ---- */
function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

/* ---- Format tanggal jadi bentuk mudah dibaca: 14/12/2026 ---- */
function formatTanggal(tanggalISO) {
  const t = new Date(tanggalISO + "T00:00:00"); // hindari pergeseran zona waktu
  return t.toLocaleDateString("id-ID");
}

/* ============================================================
   BAGIAN 1: RINGKASAN (total pemasukan, pengeluaran, saldo)
   ============================================================ */
function perbaruiRingkasan(daftar) {
  let totalPemasukan = 0;
  let totalPengeluaran = 0;

  // Jumlahkan nominal sesuai jenisnya
  for (const t of daftar) {
    if (t.jenis === "pemasukan") {
      totalPemasukan += t.nominal;
    } else {
      totalPengeluaran += t.nominal;
    }
  }

  // Tampilkan ke tiga kartu ringkasan
  document.getElementById("total-pemasukan").textContent = formatRupiah(totalPemasukan);
  document.getElementById("total-pengeluaran").textContent = formatRupiah(totalPengeluaran);
  document.getElementById("saldo").textContent = formatRupiah(totalPemasukan - totalPengeluaran);
}

/* ============================================================
   BAGIAN 2: DAFTAR TRANSAKSI (dalam bentuk tabel)
   ============================================================ */
function tampilkanDaftar(daftar) {
  const wadah = document.getElementById("daftar-transaksi");

  // Tampilkan pesan ramah kalau masih kosong
  if (daftar.length === 0) {
    wadah.innerHTML = '<p class="kosong">Belum ada transaksi. Yuk catat yang pertama! 🎉</p>';
    return;
  }

  // Urutkan dari tanggal terbaru ke terlama
  const terurut = [...daftar].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  // Susun baris tabel satu per satu
  const baris = terurut.map((t) => {
    const kelasNilai = t.jenis === "pemasukan" ? "nilai-pemasukan" : "nilai-pengeluaran";
    const tandanilai = t.jenis === "pemasukan" ? "+" : "-";
    return `
      <tr>
        <td>${formatTanggal(t.tanggal)}</td>
        <td>${escapeHTML(t.kategori)}</td>
        <td>${escapeHTML(t.catatan || "-")}</td>
        <td class="${kelasNilai}">${tandanilai}${formatRupiah(t.nominal)}</td>
        <td><button class="btn-hapus" data-id="${t.id}">Hapus</button></td>
      </tr>
    `;
  }).join("");

  wadah.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Tanggal</th>
          <th>Kategori</th>
          <th>Catatan</th>
          <th>Nominal</th>
          <th></th>
        </tr>
      </thead>
      <tbody>${baris}</tbody>
    </table>
  `;
}

/* ---- Pengaman kecil: ubah teks jadi aman untuk ditampilkan ----
   Mencegah teks isian merusak halaman (XSS sederhana). */
function escapeHTML(teks) {
  return teks
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* ============================================================
   BAGIAN 3: TAMBAH TRANSAKSI BARU (dari form)
   ============================================================ */
document.getElementById("form-transaksi").addEventListener("submit", function (event) {
  event.preventDefault(); // cegah halaman ikut ter-refresh

  // Ambil nilai dari tiap kolom form
  const jenis = document.getElementById("jenis").value;
  const nominal = Number(document.getElementById("nominal").value);
  const kategori = document.getElementById("kategori").value.trim();
  const tanggal = document.getElementById("tanggal").value;
  const catatan = document.getElementById("catatan").value.trim();

  // Validasi sederhana: nominal harus lebih dari nol
  if (!nominal || nominal <= 0) {
    alert("Nominal harus angka lebih dari 0.");
    return;
  }

  // Bentuk objek transaksi baru
  const transaksiBaru = {
    id: Date.now(),       // angka unik sebagai penanda
    jenis: jenis,
    nominal: nominal,
    kategori: kategori,
    tanggal: tanggal,
    catatan: catatan,
  };

  // Tambahkan ke daftar lama, lalu simpan & tampilkan ulang
  const daftar = ambilTransaksi();
  daftar.push(transaksiBaru);
  simpanTransaksi(daftar);

  perbaruiSemua(daftar);
  event.target.reset(); // kosongkan form supaya siap diisi lagi
});

/* ============================================================
   BAGIAN 4: HAPUS SATU TRANSAKSI & HAPUS SEMUA
   ============================================================ */

// Klik tombol "Hapus" di baris tabel
document.getElementById("daftar-transaksi").addEventListener("click", function (event) {
  const tombol = event.target.closest(".btn-hapus");
  if (!tombol) return; // bukan tombol hapus, abaikan

  const id = Number(tombol.dataset.id);
  const daftar = ambilTransaksi().filter((t) => t.id !== id); // sisakan selain yang dihapus
  simpanTransaksi(daftar);
  perbaruiSemua(daftar);
});

// Tombol "Hapus Semua Data" — minta konfirmasi dulu
document.getElementById("btn-hapus-semua").addEventListener("click", function () {
  if (!confirm("Yakin hapus SEMUA transaksi? Tindakan ini tidak bisa dibatalkan.")) return;
  simpanTransaksi([]);
  perbaruiSemua([]);
});

/* ============================================================
   BAGIAN 5: FILTER DAFTAR (cari kategori / saring jenis)
   ============================================================ */
function terapkanFilter() {
  const kata = document.getElementById("filter-kategori").value.toLowerCase();
  const jenis = document.getElementById("filter-jenis").value;

  let daftar = ambilTransaksi();
  if (jenis !== "semua") {
    daftar = daftar.filter((t) => t.jenis === jenis);     // saring jenis
  }
  if (kata) {
    daftar = daftar.filter((t) => t.kategori.toLowerCase().includes(kata)); // saring kategori
  }
  tampilkanDaftar(daftar);
}

// Filter dijalankan setiap kali kolom pencarian atau pilihan berubah
document.getElementById("filter-kategori").addEventListener("input", terapkanFilter);
document.getElementById("filter-jenis").addEventListener("change", terapkanFilter);

/* ============================================================
   BAGIAN 6: JALANKAN SAAT HALAMAN DIBUKA
   ============================================================ */
function perbaruiSemua(daftar) {
  perbaruiRingkasan(daftar);
  terapkanFilter(); // pakai filter aktif saat menampilkan daftar
}

// Isi kolom tanggal dengan hari ini (format YYYY-MM-DD)
(function isiTanggalHariIni() {
  const sekarang = new Date();
  const tanggalISO = sekarang.toISOString().slice(0, 10);
  document.getElementById("tanggal").value = tanggalISO;
})();

// Tampilkan data lama saat halaman pertama kali dibuka
perbaruiSemua(ambilTransaksi());
