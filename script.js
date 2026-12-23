/* ============================================================
   SCRIPT.JS — Logika aplikasi Catatan Transaksi
   Alur singkat:
   1. Buka data lama dari localStorage
   2. Tampilkan ringkasan, grafik kategori & daftar transaksi
   3. Kalau form dikirim, simpan transaksi baru ATAU perbarui
      transaksi yang sedang diedit
   ============================================================ */

/* ---- Kunci penyimpanan di localStorage ----
   Semua transaksi disimpan sebagai SATU daftar (array)
   di bawah kunci ini, dalam bentuk teks JSON. */
const KUNCI_DATA = "catatanTransaksi.v1";

/* ---- Penanda transaksi yang sedang diedit ----
   Kalau nilainya null, form sedang dalam mode "tambah baru".
   Kalau berisi id transaksi, form sedang mode "edit". */
let idSedangEdit = null;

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
   BAGIAN 2: GRAFIK PENGELUARAN PER KATEGORI
   Grafik batang sederhana murni pakai CSS — tiap kategori
   punya satu batang, panjangnya dibanding kategori terbesar.
   ============================================================ */
function perbaruiGrafik(daftar) {
  const bagian = document.getElementById("grafik-section");
  const wadah = document.getElementById("grafik-kategori");

  // Kumpulkan total pengeluaran per kategori
  const perKategori = {};
  for (const t of daftar) {
    if (t.jenis !== "pengeluaran") continue;    // grafik khusus pengeluaran
    perKategori[t.kategori] = (perKategori[t.kategori] || 0) + t.nominal;
  }

  // Ubah jadi daftar [kategori, total], urut dari yang paling besar
  const entri = Object.entries(perKategori).sort((a, b) => b[1] - a[1]);

  // Kalau belum ada pengeluaran, sembunyikan grafiknya saja
  if (entri.length === 0) {
    bagian.hidden = true;
    return;
  }
  bagian.hidden = false;

  // Kategori dengan total terbesar jadi patokan lebar batang (100%)
  const maks = entri[0][1];

  // Susun baris grafik: label + batang + nominal
  wadah.innerHTML = entri.map(([kategori, total]) => {
    const persen = Math.round((total / maks) * 100);
    return `
      <div class="grafik-baris">
        <span class="grafik-label">${escapeHTML(kategori)}</span>
        <div class="grafik-track"><div class="grafik-bar" style="width:${persen}%"></div></div>
        <span class="grafik-nilai">${formatRupiah(total)}</span>
      </div>
    `;
  }).join("");
}

/* ============================================================
   BAGIAN 3: DAFTAR TRANSAKSI (dalam bentuk tabel)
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

  // Susun baris tabel satu per satu (tiap baris ada tombol Edit & Hapus)
  const baris = terurut.map((t) => {
    const kelasNilai = t.jenis === "pemasukan" ? "nilai-pemasukan" : "nilai-pengeluaran";
    const tandanilai = t.jenis === "pemasukan" ? "+" : "-";
    return `
      <tr>
        <td>${formatTanggal(t.tanggal)}</td>
        <td>${escapeHTML(t.kategori)}</td>
        <td>${escapeHTML(t.catatan || "-")}</td>
        <td class="${kelasNilai}">${tandanilai}${formatRupiah(t.nominal)}</td>
        <td class="aksi">
          <button class="btn-edit" data-id="${t.id}">Edit</button>
          <button class="btn-hapus" data-id="${t.id}">Hapus</button>
        </td>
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
          <th>Aksi</th>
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
   BAGIAN 4: TAMBAH / EDIT TRANSAKSI (dari form)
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

  const daftar = ambilTransaksi();

  if (idSedangEdit !== null) {
    // MODE EDIT: cari transaksi lama, lalu perbarui datanya
    // (id-nya tetap sama supaya tidak "pindah orang")
    const transaksi = daftar.find((t) => t.id === idSedangEdit);
    if (transaksi) {
      transaksi.jenis = jenis;
      transaksi.nominal = nominal;
      transaksi.kategori = kategori;
      transaksi.tanggal = tanggal;
      transaksi.catatan = catatan;
    }
    keluarModeEdit(); // kembali ke mode tambah lagi
  } else {
    // MODE TAMBAH: bentuk objek transaksi baru lalu tambahkan
    const transaksiBaru = {
      id: Date.now(),       // angka unik sebagai penanda
      jenis: jenis,
      nominal: nominal,
      kategori: kategori,
      tanggal: tanggal,
      catatan: catatan,
    };
    daftar.push(transaksiBaru);
  }

  // Simpan ke localStorage, tampilkan ulang, kosongkan form
  simpanTransaksi(daftar);
  perbaruiSemua(daftar);
  event.target.reset(); // kosongkan form supaya siap diisi lagi
});

/* ---- Masuk mode edit: isi form dengan data transaksi lama ---- */
function mulaiEdit(id) {
  const t = ambilTransaksi().find((x) => x.id === id);
  if (!t) return; // transaksi tidak ketemu, abaikan

  idSedangEdit = id;

  // Isi tiap kolom form dengan nilai transaksi lama
  document.getElementById("jenis").value = t.jenis;
  document.getElementById("nominal").value = t.nominal;
  document.getElementById("kategori").value = t.kategori;
  document.getElementById("tanggal").value = t.tanggal;
  document.getElementById("catatan").value = t.catatan || "";

  // Ubah tampilan form jadi mode edit
  document.getElementById("judul-form").textContent = "Edit Transaksi";
  document.getElementById("btn-submit").textContent = "✓ Simpan Perubahan";
  document.getElementById("btn-batal").hidden = false;

  // Gulir halaman ke form biar kelihatan
  document.getElementById("form-transaksi").scrollIntoView({ behavior: "smooth" });
}

/* ---- Keluar mode edit: form kembali jadi mode tambah ---- */
function keluarModeEdit() {
  idSedangEdit = null;
  document.getElementById("judul-form").textContent = "Tambah Transaksi";
  document.getElementById("btn-submit").textContent = "+ Simpan Transaksi";
  document.getElementById("btn-batal").hidden = true;
}

// Tombol "Batal" di form — batalkan edit & rapikan form
document.getElementById("btn-batal").addEventListener("click", function () {
  keluarModeEdit();
  document.getElementById("form-transaksi").reset();
});

/* ============================================================
   BAGIAN 5: HAPUS SATU TRANSAKSI & HAPUS SEMUA
   ============================================================ */

// Klik tombol "Edit" atau "Hapus" di baris tabel
document.getElementById("daftar-transaksi").addEventListener("click", function (event) {
  const tombolEdit = event.target.closest(".btn-edit");
  if (tombolEdit) {
    mulaiEdit(Number(tombolEdit.dataset.id)); // buka transaksi lama di form
    return;
  }

  const tombolHapus = event.target.closest(".btn-hapus");
  if (!tombolHapus) return; // bukan tombol yang kita dengar, abaikan

  // Konfirmasi dulu sebelum menghapus SATU transaksi
  const id = Number(tombolHapus.dataset.id);
  const transaksi = ambilTransaksi().find((t) => t.id === id);
  if (!transaksi) return;
  const yakin = confirm(
    "Yakin hapus transaksi \"" + transaksi.kategori + "\" sebesar " + formatRupiah(transaksi.nominal) + "?"
  );
  if (!yakin) return; // user menekan Batal, jangan hapus apa-apa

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
   BAGIAN 6: EKSPOR CSV
   Mengunduh semua transaksi sebagai file CSV yang bisa dibuka
   di Excel / Google Sheets. Ada tanda \uFEFF (BOM) di awal supaya
   Excel langsung mengenali hurufnya.
   ============================================================ */

// Pengaman nilai CSV: kalau ada titik-koma/kutip/baris baru, bungkus dengan kutip
function amankanCSV(nilai) {
  const teks = String(nilai);
  if (teks.includes(";") || teks.includes("\"") || teks.includes("\n")) {
    return "\"" + teks.replaceAll("\"", "\"\"") + "\"";
  }
  return teks;
}

document.getElementById("btn-ekspor").addEventListener("click", function () {
  const daftar = ambilTransaksi();

  // Kalau belum ada data, kasih tahu saja jangan buat file kosong
  if (daftar.length === 0) {
    alert("Belum ada transaksi untuk diekspor.");
    return;
  }

  // Urutkan dari tanggal terlama supaya rapi dibaca di Excel
  const terurut = [...daftar].sort((a, b) => a.tanggal.localeCompare(b.tanggal));

  // Susun isi CSV: baris judul + satu baris per transaksi (pemisah titik-koma)
  const judul = ["Tanggal", "Jenis", "Kategori", "Nominal", "Catatan"];
  const barisData = terurut.map((t) =>
    [t.tanggal, t.jenis, t.kategori, t.nominal, t.catatan || ""]
      .map(amankanCSV)
      .join(";")
  );
  const isiCSV = "\uFEFF" + judul.join(";") + "\n" + barisData.join("\n");

  // Buat file sementara di browser lalu "klik" tautan unduhnya
  const blob = new Blob([isiCSV], { type: "text/csv;charset=utf-8" });
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(blob);
  tautan.download = "catatan-transaksi.csv"; // nama file yang diunduh
  tautan.click();
  URL.revokeObjectURL(tautan.href); // bersihkan file sementara
});

/* ============================================================
   BAGIAN 7: FILTER DAFTAR (cari kategori / saring jenis)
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
   BAGIAN 8: JALANKAN SAAT HALAMAN DIBUKA
   ============================================================ */
function perbaruiSemua(daftar) {
  perbaruiRingkasan(daftar);
  perbaruiGrafik(daftar); // perbarui grafik kategori juga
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
