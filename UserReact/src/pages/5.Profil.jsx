import { useState, useRef, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tambahNotifikasi } from '../utils/notifikasiHelper';
import './5.Profil.css';

function ambilDataAwalPengguna() {
  let registered = {};
  try {
    registered = JSON.parse(localStorage.getItem('ryokou_registered_user')) || {};
  } catch {
    registered = {};
  }

  let daftarAkun = [];
  try {
    daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
  } catch {
    daftarAkun = [];
  }

  const emailAktif =
    localStorage.getItem('emailPengguna') || registered.email || 'rikyuu123@gmail.com';
  const akunDb =
    daftarAkun.find((a) => a.email?.toLowerCase() === emailAktif.toLowerCase()) || {};

  return {
    nama:
      localStorage.getItem('namaPengguna') ||
      localStorage.getItem('username') ||
      akunDb.nama ||
      registered.nama ||
      'Pengguna Ryokou',
    email: emailAktif,
    telepon:
      localStorage.getItem('teleponPengguna') ||
      akunDb.telepon ||
      registered.telepon ||
      '081234567890',
    alamat:
      localStorage.getItem('alamatPengguna') ||
      akunDb.alamat ||
      registered.alamat ||
      '',
    fotoProfil:
      localStorage.getItem('fotoProfilPengguna') ||
      akunDb.fotoProfil ||
      registered.fotoProfil ||
      '',
    fotoIdentitas:
      localStorage.getItem('dokumenIdentitasPengguna') ||
      akunDb.fotoIdentitas ||
      registered.fotoIdentitas ||
      '',
  };
}

// Kompresi & auto-crop persegi foto agar ringan disimpan di localStorage
function prosesGambarProfil(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Gagal memproses file gambar.'));
      img.src = event.target?.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

function getInisialNama(nama = '') {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function hitungKekuatanSandi(sandi) {
  if (!sandi) return { skor: 0, label: '', warna: '#CBD5E1', persen: 0 };
  let skor = 0;
  if (sandi.length >= 6) skor += 1;
  if (sandi.length >= 9) skor += 1;
  if (/[A-Z]/.test(sandi) && /[a-z]/.test(sandi)) skor += 1;
  if (/[0-9]/.test(sandi) || /[^A-Za-z0-9]/.test(sandi)) skor += 1;

  if (skor <= 1) return { skor, label: 'Lemah', warna: '#EF4444', persen: 30 };
  if (skor <= 3) return { skor, label: 'Sedang', warna: '#F59E0B', persen: 68 };
  return { skor, label: 'Kuat', warna: '#16A34A', persen: 100 };
}

export default function Profil() {
  const dataAwal = useMemo(() => ambilDataAwalPengguna(), []);
  const fileInputRef = useRef(null);
  const dokumenInputRef = useRef(null);

  const [tabAktif, setTabAktif] = useState('info'); // 'info' | 'keamanan' | 'kelengkapan'
  const [nama, setNama] = useState(dataAwal.nama);
  const [email, setEmail] = useState(dataAwal.email);
  const [telepon, setTelepon] = useState(dataAwal.telepon);
  const [alamat, setAlamat] = useState(dataAwal.alamat);
  const [fotoProfil, setFotoProfil] = useState(dataAwal.fotoProfil);
  const [dokumenIdentitas, setDokumenIdentitas] = useState(dataAwal.fotoIdentitas);

  const [passwordBaru, setPasswordBaru] = useState('');
  const [konfirmasiPassword, setKonfirmasiPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [pesanSukses, setPesanSukses] = useState('');
  const [pesanError, setPesanError] = useState('');

  // Kembalikan preview nama di Topbar ke data tersimpan saat keluar dari halaman Profil
  useEffect(() => {
    return () => {
      window.dispatchEvent(new Event('profilUpdated'));
    };
  }, []);

  // Statistik penyewaan dari localStorage
  const jumlahSewaAktif = useMemo(() => {
    try {
      const aktif = JSON.parse(localStorage.getItem('ryokou_penyewaan_aktif'));
      if (Array.isArray(aktif)) return aktif.length;
      const rentals = JSON.parse(localStorage.getItem('ryokou_active_rentals'));
      return Array.isArray(rentals) ? rentals.length : 0;
    } catch {
      return 0;
    }
  }, []);

  const jumlahRiwayatSelesai = useMemo(() => {
    try {
      const riwayat = JSON.parse(localStorage.getItem('ryokou_riwayat_aktivitas'));
      return Array.isArray(riwayat) ? riwayat.length : 0;
    } catch {
      return 0;
    }
  }, []);

  // Checklist kelengkapan profil (Dokumen Penyewa menggantikan Foto Profil)
  const checklistProfil = useMemo(() => {
    const items = [
      {
        id: 'identitas-dasar',
        judul: 'Nama Lengkap & Email Aktif',
        keterangan: `${nama || '-'} • ${email || '-'}`,
        selesai: Boolean(nama.trim() && email.trim()),
        tabTarget: 'info',
      },
      {
        id: 'kontak-wa',
        judul: 'Nomor Telepon / WhatsApp',
        keterangan: telepon ? telepon : 'Belum diisi',
        selesai: telepon.trim().length >= 9,
        tabTarget: 'info',
      },
      {
        id: 'alamat-domisili',
        judul: 'Alamat Domisili Lengkap',
        keterangan: alamat.trim() ? alamat : 'Lengkapi alamat untuk mempermudah pengantaran unit',
        selesai: alamat.trim().length >= 6,
        tabTarget: 'info',
      },
      {
        id: 'dokumen-penyewa',
        judul: 'Dokumen Penyewa (KTP / KTM / SIM C)',
        keterangan: dokumenIdentitas.trim()
          ? `File terlampir: ${dokumenIdentitas}`
          : 'Belum diunggah saat pendaftaran — unggah file identitas Anda',
        selesai: Boolean(dokumenIdentitas.trim()),
        tabTarget: 'dokumen',
      },
    ];

    const selesaiCount = items.filter((i) => i.selesai).length;
    const persen = Math.round((selesaiCount / items.length) * 100);
    return { items, selesaiCount, total: items.length, persen };
  }, [nama, email, telepon, alamat, dokumenIdentitas]);

  const kekuatanSandi = useMemo(() => hitungKekuatanSandi(passwordBaru), [passwordBaru]);

  // Sinkronisasi field akun ke databaseAkun & ryokou_registered_user
  const sinkronkanKeDatabaseAkun = (patchData) => {
    const emailLama = localStorage.getItem('emailPengguna') || dataAwal.email;
    const daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
    const updatedAkun = daftarAkun.map((akun) => {
      if (
        akun.email?.toLowerCase() === emailLama.toLowerCase() ||
        akun.email?.toLowerCase() === email.toLowerCase()
      ) {
        return { ...akun, ...patchData };
      }
      return akun;
    });
    localStorage.setItem('databaseAkun', JSON.stringify(updatedAkun));

    try {
      const reg = JSON.parse(localStorage.getItem('ryokou_registered_user'));
      if (reg && typeof reg === 'object') {
        localStorage.setItem('ryokou_registered_user', JSON.stringify({ ...reg, ...patchData }));
      }
    } catch {
      // Abaikan jika kosong
    }
  };

  // Handler Perubahan Nama Lengkap + Live Preview ke Topbar
  const handleUbahNama = (e) => {
    const nilaiBaru = e.target.value;
    setNama(nilaiBaru);
    window.dispatchEvent(
      new CustomEvent('profilPreviewUpdated', {
        detail: { nama: nilaiBaru },
      })
    );
  };

  // Handler Unggah Foto Profil
  const handlePilihFoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPesanError('');
    if (!file.type.startsWith('image/')) {
      setPesanError('Format file foto profil harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPesanError('Ukuran gambar maksimal 5 MB.');
      return;
    }

    try {
      const dataUrl = await prosesGambarProfil(file);
      setFotoProfil(dataUrl);
      localStorage.setItem('fotoProfilPengguna', dataUrl);
      sinkronkanKeDatabaseAkun({ fotoProfil: dataUrl });
      window.dispatchEvent(new Event('profilUpdated'));

      setPesanSukses('Foto profil berhasil diperbarui!');
      setTimeout(() => setPesanSukses(''), 3500);
    } catch {
      setPesanError('Gagal memproses foto profil. Silakan coba gambar lain.');
    } finally {
      e.target.value = '';
    }
  };

  // Handler Hapus Foto Profil
  const handleHapusFoto = () => {
    setFotoProfil('');
    localStorage.removeItem('fotoProfilPengguna');
    sinkronkanKeDatabaseAkun({ fotoProfil: '' });
    window.dispatchEvent(new Event('profilUpdated'));

    setPesanSukses('Foto profil dikembalikan ke avatar default.');
    setTimeout(() => setPesanSukses(''), 3000);
  };

  // Handler Unggah File Dokumen Penyewa (KTP / KTM / SIM C / PDF)
  const handlePilihDokumen = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPesanError('');
    if (file.size > 8 * 1024 * 1024) {
      setPesanError('Ukuran file dokumen penyewa maksimal 8 MB.');
      e.target.value = '';
      return;
    }

    const namaFile = file.name;
    setDokumenIdentitas(namaFile);
    localStorage.setItem('dokumenIdentitasPengguna', namaFile);
    sinkronkanKeDatabaseAkun({ fotoIdentitas: namaFile });

    tambahNotifikasi({
      judul: 'Dokumen Penyewa Diunggah',
      pesan: `File identitas (${namaFile}) berhasil dilampirkan pada profil Anda.`,
      kategori: 'akun',
      badgeText: 'Dokumen Lengkap',
      badgeType: 'aktif',
      iconType: 'success',
      actionLabel: 'Lihat Profil →',
      actionLink: '/profil',
    });

    setPesanSukses(`Dokumen penyewa "${namaFile}" berhasil diunggah!`);
    setTimeout(() => setPesanSukses(''), 3500);
    e.target.value = '';
  };

  // Handler Hapus File Dokumen Penyewa
  const handleHapusDokumen = () => {
    setDokumenIdentitas('');
    localStorage.removeItem('dokumenIdentitasPengguna');
    sinkronkanKeDatabaseAkun({ fotoIdentitas: '' });

    setPesanSukses('File dokumen penyewa dihapus.');
    setTimeout(() => setPesanSukses(''), 3000);
  };

  // Handler Reset Form
  const handleResetForm = () => {
    const fresh = ambilDataAwalPengguna();
    setNama(fresh.nama);
    setEmail(fresh.email);
    setTelepon(fresh.telepon);
    setAlamat(fresh.alamat);
    setPasswordBaru('');
    setKonfirmasiPassword('');
    setPesanError('');
    setPesanSukses('');
    window.dispatchEvent(new Event('profilUpdated'));
  };

  // Handler Simpan Perubahan Profil & Kata Sandi
  const handleSimpan = (e) => {
    e.preventDefault();
    setPesanError('');
    setPesanSukses('');

    const namaBersih = nama.trim() || 'Pengguna Ryokou';
    const emailBersih = email.trim() || 'rikyuu123@gmail.com';
    const teleponBersih = telepon.trim() || '081234567890';
    const alamatBersih = alamat.trim();

    if (passwordBaru.trim()) {
      if (passwordBaru.trim().length < 6) {
        setPesanError('Kata sandi baru minimal harus 6 karakter.');
        return;
      }
      if (passwordBaru !== konfirmasiPassword) {
        setPesanError('Konfirmasi kata sandi baru tidak cocok!');
        return;
      }
    }

    localStorage.setItem('namaPengguna', namaBersih);
    localStorage.setItem('username', namaBersih);
    localStorage.setItem('emailPengguna', emailBersih);
    localStorage.setItem('teleponPengguna', teleponBersih);
    localStorage.setItem('alamatPengguna', alamatBersih);

    if (passwordBaru.trim()) {
      localStorage.setItem('passwordPengguna', passwordBaru.trim());
    }

    sinkronkanKeDatabaseAkun({
      nama: namaBersih,
      email: emailBersih,
      telepon: teleponBersih,
      alamat: alamatBersih,
      fotoProfil,
      fotoIdentitas: dokumenIdentitas,
      ...(passwordBaru.trim() ? { password: passwordBaru.trim() } : {}),
    });

    const sandiDiubah = Boolean(passwordBaru.trim());
    setNama(namaBersih);
    setEmail(emailBersih);
    setTelepon(teleponBersih);
    setAlamat(alamatBersih);
    setPasswordBaru('');
    setKonfirmasiPassword('');

    window.dispatchEvent(new Event('profilUpdated'));

    tambahNotifikasi({
      judul: sandiDiubah ? 'Profil & Kata Sandi Diperbarui' : 'Profil Akun Diperbarui',
      pesan: sandiDiubah
        ? 'Perubahan data profil dan kata sandi baru Anda telah berhasil disimpan.'
        : `Informasi profil atas nama ${namaBersih} berhasil diperbarui.`,
      kategori: 'akun',
      badgeText: 'Update Profil',
      badgeType: 'aktif',
      iconType: 'success',
      actionLabel: 'Lihat Profil →',
      actionLink: '/profil',
    });

    setPesanSukses(
      sandiDiubah
        ? 'Informasi profil dan kata sandi baru berhasil disimpan!'
        : 'Perubahan informasi profil berhasil disimpan!'
    );
    setTimeout(() => setPesanSukses(''), 4000);
  };

  return (
    <div className="profil-page pb-4">
      {/* Header Halaman */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 mb-md-4">
        <div>
          <h4 className="fw-bold mb-1 text-dark" style={{ fontSize: '1.28rem' }}>
            Profil Pengguna
          </h4>
          <p className="text-muted mb-0" style={{ fontSize: '0.8rem' }}>
            Kelola foto profil, informasi kontak, alamat domisili, dan keamanan akun RYOKOU Anda
          </p>
        </div>

        <Link
          to="/pengaturan"
          className="btn btn-outline-secondary btn-sm rounded-pill px-3 fw-semibold"
          style={{ fontSize: '0.78rem' }}
        >
          Pengaturan Aplikasi →
        </Link>
      </div>

      {/* Alert Sukses / Error */}
      {pesanSukses && (
        <div
          className="alert alert-success border-0 rounded-4 shadow-sm d-flex align-items-center justify-content-between py-2 px-3 mb-3"
          role="alert"
        >
          <span className="small fw-semibold">✓ {pesanSukses}</span>
          <button
            type="button"
            className="btn-close btn-sm shadow-none"
            aria-label="Close"
            onClick={() => setPesanSukses('')}
          />
        </div>
      )}

      {pesanError && (
        <div
          className="alert alert-danger border-0 rounded-4 shadow-sm d-flex align-items-center justify-content-between py-2 px-3 mb-3"
          role="alert"
        >
          <span className="small fw-semibold">! {pesanError}</span>
          <button
            type="button"
            className="btn-close btn-sm shadow-none"
            aria-label="Close"
            onClick={() => setPesanError('')}
          />
        </div>
      )}

      {/* Input File Dokumen Penyewa Tersembunyi (Bisa dipicu dari Tab Info maupun Tab Kelengkapan) */}
      <input
        ref={dokumenInputRef}
        type="file"
        accept="image/*,.pdf"
        className="d-none"
        onChange={handlePilihDokumen}
      />

      <div className="row g-3 g-md-4 align-items-stretch">
        {/* ================= KOLOM KIRI: KARTU SHOWCASE PROFIL ================= */}
        <div className="col-lg-4">
          <div className="profil-showcase-card">
            <div className="profil-cover-banner">
              <span className="profil-cover-tag">MEMBER RYOKOU</span>
            </div>

            <div className="profil-showcase-body">
              {/* Input File Foto Profil Tersembunyi */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                className="d-none"
                onChange={handlePilihFoto}
              />

              {/* Lingkaran Avatar + Tombol Kamera */}
              <div className="profil-avatar-wrapper">
                <div
                  className="profil-avatar-circle"
                  onClick={() => fileInputRef.current?.click()}
                  title="Klik untuk mengganti foto profil"
                >
                  {fotoProfil ? (
                    <img src={fotoProfil} alt={nama} className="profil-avatar-img" />
                  ) : (
                    <span className="profil-avatar-initials">{getInisialNama(nama)}</span>
                  )}

                  <div className="profil-avatar-hover-mask">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                    <span>Ganti Foto</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-avatar-camera"
                  onClick={() => fileInputRef.current?.click()}
                  title="Unggah foto profil baru"
                  aria-label="Unggah foto profil"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </button>
              </div>

              {/* Aksi cepat foto profil */}
              <div className="d-flex justify-content-center align-items-center gap-2 mb-2">
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none fw-semibold"
                  style={{ fontSize: '0.73rem', color: '#104652' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {fotoProfil ? 'Ubah Foto Profil' : '+ Unggah Foto Profil'}
                </button>
                {fotoProfil && (
                  <>
                    <span className="text-muted">•</span>
                    <button
                      type="button"
                      className="btn-hapus-foto"
                      onClick={handleHapusFoto}
                    >
                      Hapus
                    </button>
                  </>
                )}
              </div>

              <h5 className="fw-bold text-dark mb-1" style={{ fontSize: '1.1rem' }}>
                {nama || 'Pengguna Ryokou'}
              </h5>
              <p className="text-muted mb-3" style={{ fontSize: '0.8rem' }}>
                {email || 'rikyuu123@gmail.com'}
              </p>

              <div>
                <span className="badge-verified-pill">✓ Akun Terverifikasi</span>
              </div>

              {/* Mini Stats Grid */}
              <div className="profil-stats-grid">
                <div className="profil-stat-box">
                  <div className="profil-stat-value">{jumlahSewaAktif}</div>
                  <div className="profil-stat-label">Sewa Aktif</div>
                </div>
                <div className="profil-stat-box">
                  <div className="profil-stat-value">{jumlahRiwayatSelesai}</div>
                  <div className="profil-stat-label">Selesai</div>
                </div>
                <div className="profil-stat-box">
                  <div className="profil-stat-value">{checklistProfil.persen}%</div>
                  <div className="profil-stat-label">Lengkap</div>
                </div>
              </div>

              {/* Detail Ringkas */}
              <div className="profil-meta-list d-flex flex-column gap-2">
                <div className="d-flex justify-content-between align-items-center gap-2">
                  <span className="fw-semibold text-dark">WhatsApp:</span>
                  <span className="text-truncate">{telepon || '-'}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center gap-2">
                  <span className="fw-semibold text-dark">Domisili:</span>
                  <span className="text-truncate" style={{ maxWidth: '170px' }}>
                    {alamat.trim() || 'Belum diatur'}
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-center gap-2">
                  <span className="fw-semibold text-dark">Dokumen:</span>
                  <span
                    className={`fw-semibold text-truncate ${
                      dokumenIdentitas.trim() ? 'text-success' : 'text-warning'
                    }`}
                    style={{ maxWidth: '170px' }}
                  >
                    {dokumenIdentitas.trim() ? 'Terlampir' : 'Belum diunggah'}
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-center gap-2">
                  <span className="fw-semibold text-dark">Status Akun:</span>
                  <span className="text-success fw-semibold">Aktif &amp; Siap Sewa</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= KOLOM KANAN: TAB & FORMULIR PENGATURAN ================= */}
        <div className="col-lg-8">
          <div className="profil-card">
            {/* Bar Tab Interaktif */}
            <div className="profil-tabs-bar" role="tablist">
              <button
                type="button"
                className={`profil-tab-btn ${tabAktif === 'info' ? 'active' : ''}`}
                onClick={() => setTabAktif('info')}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                Informasi Pribadi
              </button>

              <button
                type="button"
                className={`profil-tab-btn ${tabAktif === 'keamanan' ? 'active' : ''}`}
                onClick={() => setTabAktif('keamanan')}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Keamanan &amp; Sandi
              </button>

              <button
                type="button"
                className={`profil-tab-btn ${tabAktif === 'kelengkapan' ? 'active' : ''}`}
                onClick={() => setTabAktif('kelengkapan')}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 11 12 14 22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
                Kelengkapan ({checklistProfil.persen}%)
              </button>
            </div>

            {/* TAB 1 & TAB 2: FORMULIR INFORMASI & KEAMANAN */}
            {(tabAktif === 'info' || tabAktif === 'keamanan') && (
              <form onSubmit={handleSimpan} className="flex-grow-1 d-flex flex-column">
                {tabAktif === 'info' && (
                  <>
                    <div className="mb-3">
                      <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '0.98rem' }}>
                        Detail Identitas &amp; Kontak
                      </h6>
                      <p className="text-muted mb-3" style={{ fontSize: '0.76rem' }}>
                        Pastikan data sesuai dengan KTP/SIM yang digunakan saat serah terima unit.
                      </p>
                    </div>

                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label
                          className="form-label fw-semibold text-dark"
                          style={{ fontSize: '0.82rem' }}
                        >
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          className="form-control profil-input"
                          placeholder="Nama sesuai KTP / KTM"
                          value={nama}
                          onChange={handleUbahNama}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label
                          className="form-label fw-semibold text-dark"
                          style={{ fontSize: '0.82rem' }}
                        >
                          Nomor Telepon / WhatsApp
                        </label>
                        <input
                          type="tel"
                          className="form-control profil-input"
                          placeholder="081234567890"
                          value={telepon}
                          onChange={(e) => setTelepon(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label
                        className="form-label fw-semibold text-dark"
                        style={{ fontSize: '0.82rem' }}
                      >
                        Alamat Email
                      </label>
                      <input
                        type="email"
                        className="form-control profil-input"
                        placeholder="email@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label
                        className="form-label fw-semibold text-dark"
                        style={{ fontSize: '0.82rem' }}
                      >
                        Alamat Domisili Lengkap
                      </label>
                      <textarea
                        rows="2"
                        className="form-control profil-input"
                        placeholder="Contoh: Jl. Soekarno Hatta No. 12, Lowokwaru, Kota Malang"
                        value={alamat}
                        onChange={(e) => setAlamat(e.target.value)}
                      />
                    </div>

                    {/* Kotak Upload Dokumen Penyewa (KTP / KTM / SIM C) */}
                    <div
                      className={`dokumen-upload-box d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4 ${
                        dokumenIdentitas.trim() ? 'uploaded' : ''
                      }`}
                    >
                      <div className="d-flex align-items-center gap-2 min-w-0">
                        <span
                          className="badge rounded-pill flex-shrink-0"
                          style={{
                            backgroundColor: dokumenIdentitas.trim() ? '#DCFCE7' : '#FEF3C7',
                            color: dokumenIdentitas.trim() ? '#166534' : '#92400E',
                          }}
                        >
                          Dokumen Penyewa
                        </span>
                        <span
                          className="text-muted text-truncate"
                          style={{ fontSize: '0.76rem', maxWidth: '280px' }}
                        >
                          {dokumenIdentitas.trim()
                            ? `Terlampir: ${dokumenIdentitas}`
                            : 'Belum ada file KTP / KTM / SIM C diunggah'}
                        </span>
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <button
                          type="button"
                          className="btn btn-upload-dokumen"
                          onClick={() => dokumenInputRef.current?.click()}
                        >
                          {dokumenIdentitas.trim() ? 'Ganti File' : '+ Unggah File'}
                        </button>
                        {dokumenIdentitas.trim() && (
                          <button
                            type="button"
                            className="btn-hapus-foto"
                            onClick={handleHapusDokumen}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {tabAktif === 'keamanan' && (
                  <>
                    <div className="mb-3">
                      <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '0.98rem' }}>
                        Ubah Kata Sandi Akun
                      </h6>
                      <p className="text-muted mb-3" style={{ fontSize: '0.76rem' }}>
                        Gunakan minimal 6 karakter kombinasi huruf dan angka agar akun tetap aman.
                      </p>
                    </div>

                    <div className="mb-3">
                      <label
                        className="form-label fw-semibold text-dark"
                        style={{ fontSize: '0.82rem' }}
                      >
                        Kata Sandi Baru
                      </label>
                      <div className="input-group">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="form-control profil-input"
                          placeholder="Masukkan kata sandi baru (minimal 6 karakter)"
                          minLength={6}
                          value={passwordBaru}
                          onChange={(e) => setPasswordBaru(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-toggle-sandi"
                          onClick={() => setShowPassword((prev) => !prev)}
                        >
                          {showPassword ? 'Sembunyikan' : 'Lihat'}
                        </button>
                      </div>

                      {/* Indikator Kekuatan Kata Sandi */}
                      {passwordBaru && (
                        <div className="mt-2">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                              Kekuatan Kata Sandi:
                            </small>
                            <small
                              className="fw-bold"
                              style={{ fontSize: '0.72rem', color: kekuatanSandi.warna }}
                            >
                              {kekuatanSandi.label}
                            </small>
                          </div>
                          <div className="strength-bar-track">
                            <div
                              className="strength-bar-fill"
                              style={{
                                width: `${kekuatanSandi.persen}%`,
                                backgroundColor: kekuatanSandi.warna,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mb-4">
                      <label
                        className="form-label fw-semibold text-dark"
                        style={{ fontSize: '0.82rem' }}
                      >
                        Konfirmasi Kata Sandi Baru
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="form-control profil-input"
                        placeholder="Ulangi kata sandi baru"
                        value={konfirmasiPassword}
                        onChange={(e) => setKonfirmasiPassword(e.target.value)}
                      />
                      {konfirmasiPassword && passwordBaru !== konfirmasiPassword && (
                        <small className="text-danger d-block mt-1" style={{ fontSize: '0.74rem' }}>
                          Konfirmasi kata sandi belum sama.
                        </small>
                      )}
                    </div>
                  </>
                )}

                {/* Tombol Simpan & Reset (Selalu rata bawah) */}
                <div className="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2 pt-3 mt-auto border-top">
                  <button
                    type="button"
                    className="btn btn-reset-profil"
                    onClick={handleResetForm}
                  >
                    Reset
                  </button>
                  <button type="submit" className="btn btn-simpan-profil">
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: CHECKLIST KELENGKAPAN PROFIL */}
            {tabAktif === 'kelengkapan' && (
              <div className="flex-grow-1 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <h6 className="fw-bold text-dark mb-0" style={{ fontSize: '0.98rem' }}>
                      Status Kelengkapan Akun
                    </h6>
                    <small className="text-muted" style={{ fontSize: '0.76rem' }}>
                      {checklistProfil.selesaiCount} dari {checklistProfil.total} bagian profil
                      sudah dilengkapi
                    </small>
                  </div>
                  <span
                    className="badge rounded-pill px-3 py-2 fw-bold"
                    style={{ backgroundColor: '#104652', color: '#F6D057', fontSize: '0.78rem' }}
                  >
                    {checklistProfil.persen}%
                  </span>
                </div>

                <div className="strength-bar-track mb-4" style={{ height: '8px' }}>
                  <div
                    className="strength-bar-fill"
                    style={{
                      width: `${checklistProfil.persen}%`,
                      backgroundColor:
                        checklistProfil.persen === 100 ? '#16A34A' : '#104652',
                    }}
                  />
                </div>

                <div className="d-flex flex-column gap-2 flex-grow-1 justify-content-between">
                  {checklistProfil.items.map((item) => (
                    <div key={item.id} className="checklist-item-box">
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        <div
                          className={`checklist-status-dot ${
                            item.selesai ? 'done' : 'pending'
                          }`}
                        >
                          {item.selesai ? '✓' : '!'}
                        </div>
                        <div className="min-w-0">
                          <div
                            className="fw-bold text-dark text-truncate"
                            style={{ fontSize: '0.84rem' }}
                          >
                            {item.judul}
                          </div>
                          <div
                            className="text-muted text-truncate"
                            style={{ fontSize: '0.74rem' }}
                          >
                            {item.keterangan}
                          </div>
                        </div>
                      </div>

                      {!item.selesai ? (
                        <button
                          type="button"
                          className="btn btn-sm rounded-pill fw-semibold px-3 flex-shrink-0 text-white"
                          style={{ backgroundColor: '#104652', fontSize: '0.74rem' }}
                          onClick={() => {
                            if (item.tabTarget === 'dokumen') {
                              dokumenInputRef.current?.click();
                            } else {
                              setTabAktif('info');
                            }
                          }}
                        >
                          {item.tabTarget === 'dokumen' ? 'Unggah File' : 'Lengkapi'}
                        </button>
                      ) : (
                        <span
                          className="badge rounded-pill flex-shrink-0"
                          style={{
                            backgroundColor: '#DCFCE7',
                            color: '#166534',
                            fontSize: '0.7rem',
                          }}
                        >
                          Lengkap
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}