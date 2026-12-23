# 💰 Catatan Transaksi

Aplikasi web sederhana untuk mencatat transaksi keuangan pribadi. Dibuat dengan **HTML, CSS, dan JavaScript murni** — tanpa framework, tanpa proses build. Cocok untuk pemula yang ingin belajar cara kerja aplikasi web.

## ✨ Fitur

- **Tambah transaksi** — isi jenis (pemasukan/pengeluaran), nominal, kategori, tanggal, dan catatan opsional.
- **Ringkasan otomatis** — kartu yang menampilkan total pemasukan, total pengeluaran, dan saldo.
- **Grafik pengeluaran per kategori** — batang sederhana berbasis CSS murni (tanpa library), diurutkan dari kategori yang paling banyak mengeluarkan uang.
- **Riwayat transaksi** — tabel yang diurutkan dari tanggal terbaru, lengkap dengan tombol edit dan hapus per baris.
- **Edit transaksi** — klik tombol **Edit** di riwayat untuk mengubah transaksi lama langsung lewat form.
- **Ekspor CSV** — tombol untuk mengunduh semua transaksi sebagai file CSV, siap dibuka di Excel atau Google Sheets.
- **Konfirmasi sebelum hapus** — menghapus satu transaksi maupun semua data selalu diminta konfirmasi dulu, jadi tidak ada data yang hilang karena salah klik.
- **Filter sederhana** — cari berdasarkan kategori atau saring hanya pemasukan/pengeluaran.
- **Data tersimpan lokal** — semua data disimpan di browser (localStorage), tidak dikirim ke mana pun.

## 🚀 Cara Menjalankan

Tidak perlu install apa pun. Ada dua cara:

**Cara termudah (tanpa server):**

1. Unduh atau clone repo ini:
   ```bash
   git clone https://github.com/quyrazaramdani-arch/catatan-transaksi.git
   ```
2. Buka file `index.html` di browser (klik dua kali saja). Selesai!

**Cara alternatif (jika sudah punya Python):**

```bash
cd catatan-transaksi
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.

## 🌐 Cara Deploy (Gratis)

Mau aplikasinya bisa diakses online? Pilih salah satu cara di bawah — semuanya gratis.

### Opsi 1: GitHub Pages (direkomendasikan, langsung dari repo ini)

1. Buka repo ini di GitHub.
2. Klik tab **Settings** di bagian atas repo.
3. Di menu sidebar kiri, klik **Pages**.
4. Pada bagian **Build and deployment**, di dropdown **Source** pilih **Deploy from a branch**.
5. Di dropdown **Branch** pilih **main** dan **/ (root)**, lalu klik **Save**.
6. Tunggu 1–2 menit, lalu muat ulang halaman **Pages**. Akan muncul tautan seperti:
   ```
   https://quyrazaramdani-arch.github.io/catatan-transaksi/
   ```
7. Buka tautan itu — aplikasi kamu sudah online! 🎉

> **Catatan:** setiap kali kamu update kode di branch `main`, GitHub Pages akan otomatis memperbarui situsnya.

### Opsi 2: Netlify Drop (paling cepat, drag & drop)

1. Unduh repo ini sebagai ZIP (tombol **Code** → **Download ZIP**), lalu ekstrak.
2. Buka [app.netlify.com/drop](https://app.netlify.com/drop).
3. Seret folder hasil ekstrak ke halaman tersebut.
4. Netlify langsung memberi alamat web gratis untuk aplikasimu.

### Opsi 3: Vercel (cocok jika sudah terbiasa dengan GitHub)

1. Daftar atau masuk di [vercel.com](https://vercel.com) menggunakan akun GitHub.
2. Klik **Add New → Project**, lalu pilih repo `catatan-transaksi`.
3. Klik **Deploy** — tidak perlu konfigurasi apa pun karena proyek ini tidak butuh proses build.

## 📁 Struktur File

| File         | Isi                                                          |
| ------------ | ------------------------------------------------------------ |
| `index.html` | Struktur halaman: form, kartu ringkasan, grafik, dan tabel transaksi |
| `style.css`  | Tampilan: warna, tata letak, kartu, tombol, grafik, tabel    |
| `script.js`  | Logika: menyimpan data, ringkasan, grafik kategori, edit, ekspor CSV, filter, hapus |
| `README.md`  | Dokumen ini                                                  |

## 📚 Catatan untuk Pemula

- Semua kode diberi komentar dalam Bahasa Indonesia agar mudah dipelajari.
- Data disimpan di **localStorage** browser — praktis untuk belajar, tetapi hanya berlaku di browser & perangkat yang sama. Menghapus data browser akan menghapus catatanmu.
- Tidak ada proses instalasi atau build; cukup buka `index.html`.
- Data di localStorage bersifat per-browser: kalau aplikasi di-deploy dan dibuka orang lain, mereka hanya melihat data di browser mereka sendiri, bukan datamu.
- Mau mengubah tema warna? Cukup edit variabel warna di bagian atas `style.css`.

## 🛠️ Teknologi

- HTML5
- CSS3 (grid & flexbox)
- JavaScript (vanilla, tanpa library)
