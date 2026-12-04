import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './12.Pengaturan.css';

const DEFAULT_PREFERENSI = {
  notifTransaksi: true,
  pengingatWaktuSewa: true,
  infoPromo: false,
};

const DAFTAR_FAQ = [
  {
    tanya: 'Dokumen apa saja yang wajib dibawa saat pengambilan motor?',
    jawab:
      'Penyewa wajib membawa e-KTP asli (ditahan sementara sebagai jaminan selama masa sewa), SIM C asli yang masih berlaku, serta 1 identitas pendukung (KTM/NPWP/Paspor).',
  },
  {
    tanya: 'Bagaimana cara memperpanjang durasi sewa motor?',
    jawab:
      'Buka menu Info Penyewaan, klik tombol "Perpanjang" pada unit yang sedang aktif disewa, lalu pilih jumlah tambahan hari (maksimal 30 hari).',
  },
  {
    tanya: 'Bagaimana jika saya memilih metode "Bayar Nanti"?',
    jawab:
      'Pesanan akan tersimpan dengan status Pending di halaman Info Penyewaan. Kamu bisa melanjutkan pembayaran atau membatalkan pesanan kapan saja sebelum pengambilan unit.',
  },
  {
    tanya: 'Apakah harga sewa sudah termasuk helm dan jas hujan?',
    jawab:
      'Ya, setiap penyewaan unit di Ryokou sudah termasuk fasilitas 1 helm standar bersih dan 1 set jas hujan.',
  },
];

function cekStatusLogin() {
  return Boolean(
    localStorage.getItem('namaPengguna') || localStorage.getItem('username')
  );
}

function getPreferensiFromStorage() {
  try {
    const raw = JSON.parse(localStorage.getItem('ryokou_preferensi_pengaturan'));
    return raw ? { ...DEFAULT_PREFERENSI, ...raw } : DEFAULT_PREFERENSI;
  } catch {
    return DEFAULT_PREFERENSI;
  }
}

function getInisialNama(nama = '') {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function Pengaturan() {
  const navigate = useNavigate();

  // Status Login (Member vs Guest)
  const [isLoggedIn, setIsLoggedIn] = useState(() => cekStatusLogin());

  // Data Akun Pengguna
  const [namaAkun, setNamaAkun] = useState(
    () =>
      localStorage.getItem('namaPengguna') ||
      localStorage.getItem('username') ||
      'Pengguna Ryokou'
  );
  const [emailAkun, setEmailAkun] = useState(
    () => localStorage.getItem('emailPengguna') || 'pembeli@ryokou.com'
  );
  const [telpAkun, setTelpAkun] = useState(
    () =>
      localStorage.getItem('teleponPengguna') ||
      localStorage.getItem('telpPengguna') ||
      ''
  );

  // State Preferensi Switch
  const [preferensi, setPreferensi] = useState(() => getPreferensiFromStorage());
  const [pesanTersimpan, setPesanTersimpan] = useState('');

  // State Modal
  const [showModalPassword, setShowModalPassword] = useState(false);
  const [showModalBantuan, setShowModalBantuan] = useState(false);
  const [showModalSyarat, setShowModalSyarat] = useState(false);
  const [showModalTentang, setShowModalTentang] = useState(false);
  const [showModalLogout, setShowModalLogout] = useState(false);
  const [showModalPerluLogin, setShowModalPerluLogin] = useState(false);

  // State Form Ubah Kata Sandi
  const [passLama, setPassLama] = useState('');
  const [passBaru, setPassBaru] = useState('');
  const [passKonfirmasi, setPassKonfirmasi] = useState('');
  const [errorPassword, setErrorPassword] = useState('');

  // State Accordion FAQ
  const [faqTerbuka, setFaqTerbuka] = useState(0);

  // Sinkronisasi status login & data akun
  useEffect(() => {
    const syncDataAkun = () => {
      const logged = cekStatusLogin();
      setIsLoggedIn(logged);
      setNamaAkun(
        localStorage.getItem('namaPengguna') ||
          localStorage.getItem('username') ||
          'Pengguna Ryokou'
      );
      setEmailAkun(localStorage.getItem('emailPengguna') || 'pembeli@ryokou.com');
      setTelpAkun(
        localStorage.getItem('teleponPengguna') ||
          localStorage.getItem('telpPengguna') ||
          ''
      );
    };

    syncDataAkun();
    window.addEventListener('storage', syncDataAkun);
    window.addEventListener('focus', syncDataAkun);
    window.addEventListener('authUpdated', syncDataAkun);
    window.addEventListener('profilUpdated', syncDataAkun);
    return () => {
      window.removeEventListener('storage', syncDataAkun);
      window.removeEventListener('focus', syncDataAkun);
      window.removeEventListener('authUpdated', syncDataAkun);
      window.removeEventListener('profilUpdated', syncDataAkun);
    };
  }, []);

  const tampilkanToast = (teks) => {
    setPesanTersimpan(teks);
    setTimeout(() => {
      setPesanTersimpan('');
    }, 2500);
  };

  // Ubah Toggle Preferensi
  const handleTogglePreferensi = (key) => {
    setPreferensi((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem('ryokou_preferensi_pengaturan', JSON.stringify(updated));
      return updated;
    });
    tampilkanToast('Preferensi pengaturan berhasil diperbarui.');
  };

  // Simpan Kata Sandi Baru
  const handleSimpanPassword = (e) => {
    e.preventDefault();
    setErrorPassword('');

    if (!passLama || !passBaru || !passKonfirmasi) {
      setErrorPassword('Semua kolom kata sandi wajib diisi.');
      return;
    }
    if (passBaru.length < 6) {
      setErrorPassword('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (passBaru !== passKonfirmasi) {
      setErrorPassword('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    localStorage.setItem('passwordPengguna', passBaru);
    setPassLama('');
    setPassBaru('');
    setPassKonfirmasi('');
    setShowModalPassword(false);
    tampilkanToast('Kata sandi akun berhasil diperbarui.');
  };

  // Log Out Akun
  const handleEksekusiLogout = () => {
    [
      'namaPengguna',
      'username',
      'emailPengguna',
      'telpPengguna',
      'teleponPengguna',
      'adaNotifikasiBaru',
    ].forEach((k) => localStorage.removeItem(k));

    setIsLoggedIn(false);
    setShowModalLogout(false);
    window.dispatchEvent(new Event('authUpdated'));
    navigate('/login', { replace: true });
  };

  return (
    <div className="pengaturan-wrapper px-2 pb-4">
      {/* Header Halaman */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
        <div>
          <h5 className="fw-bold mb-1">
            {isLoggedIn ? 'Pengaturan Akun & Sistem' : 'Pengaturan & Akses Tamu'}
          </h5>
          <p className="text-muted small mb-0">
            {isLoggedIn
              ? 'Kelola profil, keamanan kata sandi, preferensi notifikasi, dan informasi layanan.'
              : 'Sesuaikan preferensi notifikasi, baca informasi layanan, atau masuk ke akun RYOKOU Anda.'}
          </p>
        </div>

        {pesanTersimpan && (
          <div className="toast-simpan px-3 py-2 rounded-pill shadow-sm">
            ✓ {pesanTersimpan}
          </div>
        )}
      </div>

      {/* 1. Ringkasan Profil Pengguna (Member vs Guest) */}
      <div className="profile-hero-card p-4 mb-4">
        {isLoggedIn ? (
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-circle border shadow-sm flex-shrink-0"
                style={{
                  width: '64px',
                  height: '64px',
                  background: 'linear-gradient(145deg, #F8FAFC 0%, #E2E8F0 100%)',
                  borderColor: 'rgba(16, 70, 82, 0.25)',
                }}
              >
                <span
                  className="user-select-none"
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: '#104652',
                    letterSpacing: '0.5px',
                  }}
                >
                  {getInisialNama(namaAkun)}
                </span>
              </div>
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                  <h6 className="fw-bold text-dark mb-0">{namaAkun}</h6>
                  <span className="badge-member">Member Aktif</span>
                </div>
                <p className="text-muted small mb-0">
                  {emailAkun}
                  {telpAkun ? ` • ${telpAkun}` : ''}
                </p>
              </div>
            </div>

            <Link
              to="/profil"
              className="btn btn-sm text-white rounded-pill px-4 fw-semibold py-2 shadow-sm"
              style={{ backgroundColor: '#104652', fontSize: '0.84rem' }}
            >
              Edit Profil
            </Link>
          </div>
        ) : (
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <img
                src="/assets/icon-profil-user.svg"
                width="64"
                height="64"
                className="rounded-circle border p-2 bg-white object-fit-cover shadow-sm"
                alt="Guest Profil"
              />
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                  <h6 className="fw-bold text-dark mb-0">Pengguna Tamu (Guest)</h6>
                  <span
                    className="badge rounded-pill px-2 py-1 fw-semibold"
                    style={{
                      backgroundColor: '#FEF3C7',
                      color: '#92400E',
                      fontSize: '0.72rem',
                    }}
                  >
                    Mode Tamu
                  </span>
                </div>
                <p className="text-muted small mb-0">
                  Masuk atau daftar akun untuk menyewa unit motor dan mengelola profil Anda.
                </p>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Link
                to="/login"
                className="btn btn-sm text-white rounded-pill px-4 fw-semibold py-2 shadow-sm"
                style={{ backgroundColor: '#104652', fontSize: '0.84rem' }}
              >
                Masuk Akun
              </Link>
              <Link
                to="/daftar"
                className="btn btn-sm rounded-pill px-3 fw-semibold py-2"
                style={{
                  color: '#104652',
                  borderColor: '#104652',
                  backgroundColor: '#ffffff',
                  fontSize: '0.84rem',
                }}
              >
                Daftar
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* 2. Grup: Akun & Keamanan */}
      <div className="mb-4">
        <div className="section-label">Akun & Keamanan</div>
        <div className="card-setting">
          {isLoggedIn ? (
            <>
              <Link to="/profil" className="setting-item setting-item-clickable">
                <div className="d-flex align-items-center gap-3">
                  <div className="setting-icon-box">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <div>
                    <h6 className="setting-title fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                      Informasi Pribadi & Kontak
                    </h6>
                    <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                      Atur nama lengkap, alamat email, nomor telepon, dan dokumen penyewa
                    </small>
                  </div>
                </div>
                <span className="text-muted fw-bold fs-5">›</span>
              </Link>

              <button
                type="button"
                className="setting-item setting-item-clickable"
                onClick={() => {
                  setErrorPassword('');
                  setShowModalPassword(true);
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="setting-icon-box">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <div>
                    <h6 className="setting-title fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                      Ubah Kata Sandi
                    </h6>
                    <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                      Perbarui kata sandi secara berkala untuk menjaga keamanan akun
                    </small>
                  </div>
                </div>
                <span className="text-muted fw-bold fs-5">›</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="setting-item setting-item-clickable"
                onClick={() => setShowModalPerluLogin(true)}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="setting-icon-box">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <h6 className="setting-title fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                        Informasi Pribadi & Kontak
                      </h6>
                      <span
                        className="badge rounded-pill"
                        style={{
                          backgroundColor: '#E2E8F0',
                          color: '#475569',
                          fontSize: '0.68rem',
                        }}
                      >
                        Perlu Login
                      </span>
                    </div>
                    <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                      Masuk ke akun untuk mengatur data diri, alamat domisili, dan dokumen penyewa
                    </small>
                  </div>
                </div>
                <span className="text-muted fw-bold fs-5">›</span>
              </button>

              <button
                type="button"
                className="setting-item setting-item-clickable"
                onClick={() => setShowModalPerluLogin(true)}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="setting-icon-box">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <h6 className="setting-title fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                        Keamanan & Kata Sandi
                      </h6>
                      <span
                        className="badge rounded-pill"
                        style={{
                          backgroundColor: '#E2E8F0',
                          color: '#475569',
                          fontSize: '0.68rem',
                        }}
                      >
                        Perlu Login
                      </span>
                    </div>
                    <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                      Tersedia setelah Anda masuk ke akun member Ryokou
                    </small>
                  </div>
                </div>
                <span className="text-muted fw-bold fs-5">›</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 3. Grup: Preferensi Notifikasi */}
      <div className="mb-4">
        <div className="section-label">Preferensi & Notifikasi</div>
        <div className="card-setting">
          <div className="setting-item">
            <div className="d-flex align-items-center gap-3">
              <div className="setting-icon-box">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </div>
              <div>
                <h6 className="fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                  Notifikasi Transaksi & Status Sewa
                </h6>
                <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Pemberitahuan otomatis saat pembayaran berhasil, perpanjangan, atau pengembalian unit
                </small>
              </div>
            </div>
            <div className="form-check form-switch m-0">
              <input
                className="form-check-input"
                type="checkbox"
                checked={preferensi.notifTransaksi}
                onChange={() => handleTogglePreferensi('notifTransaksi')}
              />
            </div>
          </div>

          <div className="setting-item">
            <div className="d-flex align-items-center gap-3">
              <div className="setting-icon-box">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div>
                <h6 className="fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                  Pengingat Batas Waktu Pengembalian
                </h6>
                <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Tampilkan peringatan sebelum masa sewa unit berakhir
                </small>
              </div>
            </div>
            <div className="form-check form-switch m-0">
              <input
                className="form-check-input"
                type="checkbox"
                checked={preferensi.pengingatWaktuSewa}
                onChange={() => handleTogglePreferensi('pengingatWaktuSewa')}
              />
            </div>
          </div>

          <div className="setting-item">
            <div className="d-flex align-items-center gap-3">
              <div className="setting-icon-box">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div>
                <h6 className="fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                  Kabar Promo & Unit Motor Baru
                </h6>
                <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Info tarif spesial dan ketersediaan armada terbaru di Ryokou
                </small>
              </div>
            </div>
            <div className="form-check form-switch m-0">
              <input
                className="form-check-input"
                type="checkbox"
                checked={preferensi.infoPromo}
                onChange={() => handleTogglePreferensi('infoPromo')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Grup: Bantuan & Informasi */}
      <div className="mb-4">
        <div className="section-label">Bantuan & Informasi</div>
        <div className="card-setting">
          <button
            type="button"
            className="setting-item setting-item-clickable"
            onClick={() => setShowModalBantuan(true)}
          >
            <div className="d-flex align-items-center gap-3">
              <div className="setting-icon-box">
                <span className="fw-bold" style={{ fontSize: '1.05rem' }}>
                  ?
                </span>
              </div>
              <div>
                <h6 className="setting-title fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                  Pusat Bantuan & FAQ
                </h6>
                <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Jawaban pertanyaan umum seputar penyewaan dan kontak layanan pelanggan
                </small>
              </div>
            </div>
            <span className="text-muted fw-bold fs-5">›</span>
          </button>

          <button
            type="button"
            className="setting-item setting-item-clickable"
            onClick={() => setShowModalSyarat(true)}
          >
            <div className="d-flex align-items-center gap-3">
              <div className="setting-icon-box">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <div>
                <h6 className="setting-title fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                  Syarat & Ketentuan Penyewaan
                </h6>
                <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Aturan jaminan identitas, keterlambatan, dan penggunaan kendaraan
                </small>
              </div>
            </div>
            <span className="text-muted fw-bold fs-5">›</span>
          </button>

          <button
            type="button"
            className="setting-item setting-item-clickable"
            onClick={() => setShowModalTentang(true)}
          >
            <div className="d-flex align-items-center gap-3">
              <div className="setting-icon-box">
                <img src="/assets/1.logo-Ryokou.png" width="22" alt="Ryokou" />
              </div>
              <div>
                <h6 className="setting-title fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                  Tentang Aplikasi Ryokou
                </h6>
                <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Versi aplikasi 2.6.0 dan informasi sistem platform
                </small>
              </div>
            </div>
            <span className="text-muted fw-bold fs-5">›</span>
          </button>
        </div>
      </div>

      {/* 5. Grup: Sesi Akun (Log Out saat Login / Masuk Akun saat Guest) */}
      <div>
        <div className="section-label">Sesi Akun</div>
        <div className="card-setting">
          {isLoggedIn ? (
            <button
              type="button"
              className="setting-item setting-item-clickable text-danger"
              onClick={() => setShowModalLogout(true)}
            >
              <div className="d-flex align-items-center gap-3">
                <div
                  className="setting-icon-box"
                  style={{ backgroundColor: 'rgba(220, 53, 69, 0.1)' }}
                >
                  <img
                    src="/assets/icon-log-out.svg"
                    width="18"
                    style={{
                      filter:
                        'invert(24%) sepia(85%) saturate(7432%) hue-rotate(345deg) brightness(95%) contrast(102%)',
                    }}
                    alt="Log Out"
                  />
                </div>
                <div>
                  <h6 className="fw-semibold mb-0 text-danger" style={{ fontSize: '0.92rem' }}>
                    Log Out Akun
                  </h6>
                  <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                    Keluar dari sesi akun saat ini di perangkat ini
                  </small>
                </div>
              </div>
              <span className="text-danger fw-bold fs-5">›</span>
            </button>
          ) : (
            <Link to="/login" className="setting-item setting-item-clickable">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="setting-icon-box"
                  style={{ backgroundColor: 'rgba(16, 70, 82, 0.12)', color: '#104652' }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                    <polyline points="10 17 15 12 10 7" />
                    <line x1="15" y1="12" x2="3" y2="12" />
                  </svg>
                </div>
                <div>
                  <h6
                    className="fw-semibold mb-0"
                    style={{ fontSize: '0.92rem', color: '#104652' }}
                  >
                    Masuk ke Akun Ryokou
                  </h6>
                  <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                    Beralih dari mode tamu ke akun member untuk mulai menyewa unit motor
                  </small>
                </div>
              </div>
              <span className="fw-bold fs-5" style={{ color: '#104652' }}>
                ›
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* MODAL: PERLU LOGIN (KHUSUS GUEST) */}
      {showModalPerluLogin && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowModalPerluLogin(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-4 text-center">
              <div className="modal-header border-0 pb-0 justify-content-end">
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setShowModalPerluLogin(false)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-0 px-3 pb-3">
                <img
                  src="/assets/1.logo-Ryokou.png"
                  width="60"
                  className="mb-3"
                  alt="Logo Ryokou"
                />
                <h5 className="fw-bold text-dark mb-2">Fitur Khusus Akun Member</h5>
                <p className="text-muted small mb-4">
                  Anda sedang menggunakan <strong>Mode Tamu (Guest)</strong>. Silakan masuk atau
                  daftar akun terlebih dahulu untuk mengelola informasi pribadi dan keamanan kata
                  sandi.
                </p>
                <div className="d-grid gap-2">
                  <Link
                    to="/login"
                    onClick={() => setShowModalPerluLogin(false)}
                    className="btn text-white rounded-pill fw-semibold py-2 shadow-sm"
                    style={{ backgroundColor: '#104652' }}
                  >
                    Masuk Sekarang
                  </Link>
                  <Link
                    to="/daftar"
                    onClick={() => setShowModalPerluLogin(false)}
                    className="btn rounded-pill fw-semibold py-2"
                    style={{ color: '#104652', borderColor: '#104652' }}
                  >
                    Daftar Akun Baru
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: UBAH KATA SANDI */}
      {showModalPassword && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowModalPassword(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-4">
              <div className="modal-header border-0 pb-1">
                <h5 className="fw-bold text-dark mb-0">Ubah Kata Sandi</h5>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setShowModalPassword(false)}
                  aria-label="Close"
                />
              </div>
              <form onSubmit={handleSimpanPassword} className="modal-body pt-2">
                <p className="text-muted small mb-3">
                  Masukkan kata sandi lama dan kata sandi baru untuk akun{' '}
                  <strong className="text-dark">{emailAkun}</strong>.
                </p>

                {errorPassword && (
                  <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">
                    {errorPassword}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Kata Sandi Saat Ini</label>
                  <input
                    type="password"
                    className="form-control bg-light border-0 py-2"
                    placeholder="Masukkan kata sandi lama"
                    value={passLama}
                    onChange={(e) => setPassLama(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Kata Sandi Baru</label>
                  <input
                    type="password"
                    className="form-control bg-light border-0 py-2"
                    placeholder="Minimal 6 karakter"
                    value={passBaru}
                    onChange={(e) => setPassBaru(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">Konfirmasi Kata Sandi Baru</label>
                  <input
                    type="password"
                    className="form-control bg-light border-0 py-2"
                    placeholder="Ulangi kata sandi baru"
                    value={passKonfirmasi}
                    onChange={(e) => setPassKonfirmasi(e.target.value)}
                  />
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill flex-grow-1 fw-semibold py-2 border"
                    onClick={() => setShowModalPassword(false)}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="btn text-white rounded-pill flex-grow-1 fw-semibold py-2"
                    style={{ backgroundColor: '#104652' }}
                  >
                    Simpan Kata Sandi
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PUSAT BANTUAN & FAQ */}
      {showModalBantuan && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowModalBantuan(false)}
        >
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-4">
              <div className="modal-header border-0 pb-1">
                <h5 className="fw-bold text-dark mb-0">Pusat Bantuan & FAQ</h5>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setShowModalBantuan(false)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-2">
                <p className="text-muted small mb-3">
                  Pertanyaan yang paling sering ditanyakan pengguna Ryokou:
                </p>

                <div className="d-flex flex-column gap-2 mb-4">
                  {DAFTAR_FAQ.map((item, idx) => {
                    const isOpen = faqTerbuka === idx;
                    return (
                      <div key={idx} className="faq-box">
                        <button
                          type="button"
                          className="faq-question"
                          onClick={() => setFaqTerbuka(isOpen ? -1 : idx)}
                        >
                          <span>{item.tanya}</span>
                          <span className="ms-2 fw-bold" style={{ color: '#104652' }}>
                            {isOpen ? '−' : '+'}
                          </span>
                        </button>
                        {isOpen && <div className="faq-answer">{item.jawab}</div>}
                      </div>
                    );
                  })}
                </div>

                <div className="bg-light p-3 rounded-4 mb-3 small border">
                  <div className="fw-bold text-dark mb-1">Butuh Bantuan Langsung?</div>
                  <div className="text-muted mb-1">
                    <strong>WhatsApp CS:</strong> +62 812-3456-7890 (08.00 – 21.00 WIB)
                  </div>
                  <div className="text-muted mb-0">
                    <strong>Email Dukungan:</strong> support@ryokou.com
                  </div>
                </div>

                <div className="d-grid">
                  <button
                    type="button"
                    className="btn text-white rounded-pill fw-semibold py-2"
                    onClick={() => setShowModalBantuan(false)}
                    style={{ backgroundColor: '#104652' }}
                  >
                    Mengerti
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SYARAT & KETENTUAN */}
      {showModalSyarat && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowModalSyarat(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-4">
              <div className="modal-header border-0 pb-1">
                <h5 className="fw-bold text-dark mb-0">Syarat & Ketentuan Sewa</h5>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setShowModalSyarat(false)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-2 small text-secondary">
                <ol className="ps-3 d-flex flex-column gap-2 mb-4">
                  <li>
                    Penyewa wajib menunjukkan <strong>e-KTP asli</strong>, <strong>SIM C aktif</strong>, dan satu identitas pendukung saat serah terima unit.
                  </li>
                  <li>
                    Durasi penyewaan dihitung per 24 jam sejak waktu serah terima unit yang disepakati.
                  </li>
                  <li>
                    Perpanjangan masa sewa wajib diajukan melalui menu <strong>Info Penyewaan</strong> sebelum batas waktu sewa berakhir.
                  </li>
                  <li>
                    Unit kendaraan wajib dikembalikan dalam kondisi baik beserta kelengkapan helm dan jas hujan.
                  </li>
                </ol>
                <div className="d-grid">
                  <button
                    type="button"
                    className="btn text-white rounded-pill fw-semibold py-2"
                    onClick={() => setShowModalSyarat(false)}
                    style={{ backgroundColor: '#104652' }}
                  >
                    Saya Mengerti
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TENTANG APLIKASI */}
      {showModalTentang && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowModalTentang(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-4 text-center">
              <div className="modal-header border-0 pb-0 justify-content-end">
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setShowModalTentang(false)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-0 px-3 pb-3">
                <img src="/assets/1.logo-Ryokou.png" width="60" className="mb-3" alt="Logo" />
                <h5 className="fw-bold text-dark mb-1">RYOKOU RENTAL MOTOR</h5>
                <p className="text-muted small mb-3">Versi 2.6.0 (Build 2026)</p>
                <p className="text-muted small mb-4">
                  Platform penyewaan motor terintegrasi yang menghadirkan kemudahan pemesanan unit,
                  pemantauan masa sewa aktif secara real-time, manajemen profil, serta riwayat
                  aktivitas penyewaan secara aman dan cepat.
                </p>
                <div className="d-grid">
                  <button
                    type="button"
                    className="btn text-white rounded-pill fw-semibold py-2"
                    onClick={() => setShowModalTentang(false)}
                    style={{ backgroundColor: '#104652' }}
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI LOG OUT */}
      {showModalLogout && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowModalLogout(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-4 text-center">
              <div className="modal-header border-0 pb-0 justify-content-end">
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setShowModalLogout(false)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-0 px-4 pb-4">
                <div className="mb-3 d-flex justify-content-center">
                  <div
                    className="rounded-circle p-3 d-flex align-items-center justify-content-center shadow-sm"
                    style={{
                      backgroundColor: 'rgba(246, 208, 87, 0.15)',
                      width: '64px',
                      height: '64px',
                    }}
                  >
                    <img src="/assets/icon-peringatan.svg" width="32" alt="Peringatan" />
                  </div>
                </div>
                <h5 className="fw-bold text-dark mb-2">Konfirmasi Log Out</h5>
                <p className="text-muted small mb-4 px-2">
                  Apakah Anda yakin ingin keluar dari akun ini?
                </p>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill flex-grow-1 fw-semibold py-2 border shadow-sm"
                    onClick={() => setShowModalLogout(false)}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleEksekusiLogout}
                    className="btn btn-danger rounded-pill flex-grow-1 fw-semibold py-2 shadow-sm"
                  >
                    Ya, Log Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}