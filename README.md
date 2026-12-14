# 💰 Catatan Transaksi

Aplikasi web sederhana untuk mencatat transaksi keuangan pribadi. Dibuat dengan **HTML, CSS, dan JavaScript murni** — tanpa framework, tanpa proses build. Cocok untuk pemula yang ingin belajar cara kerja aplikasi web.

## ✨ Fitur

- **Tambah transaksi** — isi jenis (pemasukan/pengeluaran), nominal, kategori, tanggal, dan catatan opsional.
- **Ringkasan otomatis** — kartu yang menampilkan total pemasukan, total pengeluaran, dan saldo.
- **Riwayat transaksi** — tabel yang diurutkan dari tanggal terbaru, lengkap dengan tombol hapus per baris.
- **Filter sederhana** — cari berdasarkan kategori atau saring hanya pemasukan/pengeluaran.
- **Data tersimpan lokal** — semua data disimpan di browser (localStorage), tidak dikirim ke mana pun.

## 🚀 Cara Menjalankan

**Cara termudah (tanpa install apa pun):**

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

## 📁 Struktur File

| File        | Isi                                                          |
| ----------- | ------------------------------------------------------------ |
| `index.html` | Struktur halaman: form, kartu ringkasan, dan tabel transaksi |
| `style.css`  | Tampilan: warna, tata letak, kartu, tombol, tabel            |
| `script.js`  | Logika: menyimpan data, menghitung ringkasan, filter, hapus  |
| `README.md`  | Dokumen ini                                                  |

## 📚 Catatan untuk Pemula

- Semua kode diberi komentar dalam Bahasa Indonesia agar mudah dipelajari.
- Data disimpan di **localStorage** browser — praktis untuk belajar, tetapi hanya berlaku di browser & perangkat yang sama. Menghapus data browser akan menghapus catatanmu.
- Tidak ada proses instalasi atau build; cukup buka `index.html`.
- Mau mengubah tema warna? Cukup edit variabel warna di bagian atas `style.css`.

## 🛠️ Teknologi

- HTML5
- CSS3 (grid & flexbox)
- JavaScript (vanilla, tanpa library)
