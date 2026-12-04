# RYOKOU Admin React

Admin React (`AdminReact/`) sekarang terhubung sebagai shell React untuk halaman Admin.

## Jalankan di localhost

```bash
cd AdminReact
npm install
npm run dev
```

Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`).

Build produksi:

```bash
npm run build
npm run preview
```

## Route React

- `/dashboard` - Dashboard Admin (halaman Admin terhubung)
- `/motor` - Kelola Data Motor
- `/transaksi` - Kelola Transaksi (native React)
- `/info` - Info Penyewaan
- `/pembayaran` - Pembayaran
- `/pengembalian` - Pengembalian (native React)
- `/riwayat` - Riwayat Penyewaan (native React)
- `/laporan-motor` - Laporan Data Motor (native React)
- `/invoice` - Invoice
- `/pegawai` - Kelola Data Pegawai
- `/akun-customer` - Pengelolaan Akun Customer
- `/pengaturan` - Pengaturan

## Catatan integrasi

- Halaman Admin HTML/CSS/JS dari folder `Admin/` dilayani pada path `/admin/...` oleh konfigurasi Vite dan ditampilkan lewat wrapper React `AdminFrame`.
- Layout shell React memiliki stylesheet sendiri (`src/styles/react-shell.css`); stylesheet halaman Admin lama hanya dipakai di dalam iframe.
- Halaman native React yang sudah ada tetap dipakai untuk Transaksi, Pengembalian, Riwayat, dan Laporan Data Motor.
- Data kanonik Admin tetap berasal dari script Admin yang ada (`ryokou-store.js`) pada halaman yang di-frame.
- Untuk migrasi penuh native React, pindahkan logic/data tiap halaman dari `Admin/html|js` ke komponen React dan sambungkan ke store/API bersama.
