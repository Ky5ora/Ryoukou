import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

function ambilDataProfilTopbar() {
  let daftarAkun = [];
  try {
    daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
  } catch {
    daftarAkun = [];
  }

  const emailAktif = localStorage.getItem('emailPengguna') || '';
  const akunDb =
    daftarAkun.find((a) => a.email?.toLowerCase() === emailAktif.toLowerCase()) || {};

  const nama =
    localStorage.getItem('namaPengguna') ||
    localStorage.getItem('username') ||
    akunDb.nama ||
    '';

  const fotoProfil =
    localStorage.getItem('fotoProfilPengguna') || akunDb.fotoProfil || '';

  return { nama, fotoProfil };
}

function getInisialNama(nama = '') {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function Topbar({ searchQuery = '', setSearchQuery = () => {} }) {
  const location = useLocation();
  const [adaNotifBaru, setAdaNotifBaru] = useState(
    localStorage.getItem('adaNotifikasiBaru') === 'true'
  );
  const [profilAktif, setProfilAktif] = useState(() => ambilDataProfilTopbar());
  const [errFotoProfil, setErrFotoProfil] = useState(false);
  const [errIconSearch, setErrIconSearch] = useState(false);
  const [errIconTunda, setErrIconTunda] = useState(false);

  const isLoggedIn = Boolean(
    localStorage.getItem('namaPengguna') ||
      localStorage.getItem('username') ||
      profilAktif.nama
  );

  const isDashboard = location.pathname === '/dashboard' || location.pathname === '/';
  const isProfil = location.pathname.includes('/profil');
  const isPengaturan = location.pathname.includes('/pengaturan');
  const isInfoPenyewaan = location.pathname.includes('/info-penyewaan');

  const showWelcome = isDashboard || isProfil;
  const showSearch = !isProfil && !isPengaturan && !isInfoPenyewaan;

  useEffect(() => {
    const syncNotif = () => {
      setAdaNotifBaru(localStorage.getItem('adaNotifikasiBaru') === 'true');
    };
    window.addEventListener('storage', syncNotif);
    window.addEventListener('notifUpdated', syncNotif);
    return () => {
      window.removeEventListener('storage', syncNotif);
      window.removeEventListener('notifUpdated', syncNotif);
    };
  }, []);

  useEffect(() => {
    const syncProfil = () => {
      setErrFotoProfil(false);
      setProfilAktif(ambilDataProfilTopbar());
    };

    const syncPreviewNama = (e) => {
      const namaPreview = e?.detail?.nama;
      if (typeof namaPreview === 'string') {
        setProfilAktif((prev) => ({
          ...prev,
          nama: namaPreview,
        }));
      }
    };

    window.addEventListener('storage', syncProfil);
    window.addEventListener('profilUpdated', syncProfil);
    window.addEventListener('profilPreviewUpdated', syncPreviewNama);
    return () => {
      window.removeEventListener('storage', syncProfil);
      window.removeEventListener('profilUpdated', syncProfil);
      window.removeEventListener('profilPreviewUpdated', syncPreviewNama);
    };
  }, []);

  // Pastikan data kembali sinkron dengan localStorage saat berpindah halaman
  useEffect(() => {
    setProfilAktif(ambilDataProfilTopbar());
  }, [location.pathname]);

  let placeholderText = 'Cari motor terlaris...';
  if (location.pathname.includes('/katalog')) {
    placeholderText = 'Pencarian Motor...';
  } else if (location.pathname.includes('/notifikasi')) {
    placeholderText = 'Cari Notifikasi...';
  } else if (location.pathname.includes('/riwayat')) {
    placeholderText = 'Cari Riwayat Sewa...';
  }

  const punyaFoto = Boolean(profilAktif.fotoProfil && !errFotoProfil);

  return (
    <div className="topbar-wrapper mb-3 mb-md-4">
      <div className="row align-items-center justify-content-between g-2">
        {/* Sapaan Selamat Datang (Dashboard & Profil) */}
        {showWelcome && (
          <div
            className={
              isDashboard
                ? 'col-6 col-sm-auto d-md-none d-lg-block col-lg-3 order-1'
                : 'col-7 col-sm-auto order-1'
            }
          >
            <div className="fw-bold text-dark" style={{ fontSize: '0.9rem' }}>
              Selamat Datang 👋
            </div>
            <div className="text-muted d-none d-sm-block" style={{ fontSize: '0.72rem' }}>
              Temukan armada terbaik untuk perjalananmu
            </div>
          </div>
        )}

        {/* Kanan: Tombol Guest atau 3 Ikon Profil */}
        <div
          className={`${
            isDashboard
              ? 'col-6 col-sm-auto col-md-5 col-lg-4 order-2 order-sm-3'
              : isProfil
              ? 'col-5 col-sm-auto order-2'
              : !showSearch
              ? 'col-12 order-2'
              : 'col-5 col-md-5 col-lg-6 order-2'
          } d-flex justify-content-end align-items-center gap-2`}
        >
          {!isLoggedIn ? (
            <div id="guestButtons" className="d-flex align-items-center gap-1 gap-sm-2">
              <Link
                to="/login"
                className="btn btn-outline-teal btn-sm rounded-pill fw-semibold px-3"
              >
                Masuk
              </Link>
              <Link
                to="/daftar"
                className="btn btn-teal btn-sm rounded-pill fw-semibold px-3 text-white"
              >
                Daftar
              </Link>
            </div>
          ) : (
            <div id="loggedInProfile" className="d-flex align-items-center gap-2">
              <Link
                to="/info-penyewaan"
                className="btn btn-white rounded-circle p-2 border d-flex align-items-center justify-content-center shadow-sm bg-white"
                style={{ width: '38px', height: '38px', minWidth: '38px' }}
                title="Tunda Pesanan (Pending)"
              >
                {!errIconTunda ? (
                  <img
                    src="/assets/icon-tunda-pembayaran.svg"
                    width="18"
                    alt="Tunda Pesanan"
                    onError={() => setErrIconTunda(true)}
                  />
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <polyline points="12 7 12 12 15 14" />
                  </svg>
                )}
              </Link>

              <Link
                to="/notifikasi"
                className="btn btn-white rounded-circle p-2 border d-flex align-items-center justify-content-center shadow-sm bg-white position-relative"
                style={{ width: '38px', height: '38px', minWidth: '38px' }}
                title="Notifikasi"
              >
                <img
                  src={adaNotifBaru ? '/assets/icon-notif-merah.svg' : '/assets/icon-notif.svg'}
                  width="18"
                  alt="Notifikasi"
                />
              </Link>

              <Link
                to="/profil"
                className="d-flex align-items-center justify-content-center rounded-circle border shadow-sm text-decoration-none overflow-hidden p-0"
                style={{
                  width: '40px',
                  height: '40px',
                  minWidth: '40px',
                  background: punyaFoto
                    ? '#ffffff'
                    : 'linear-gradient(145deg, #F8FAFC 0%, #E2E8F0 100%)',
                  borderColor: punyaFoto ? '#104652' : 'rgba(16, 70, 82, 0.25)',
                }}
                title={profilAktif.nama ? `Profil (${profilAktif.nama})` : 'Profil Pengguna'}
              >
                {punyaFoto ? (
                  <img
                    src={profilAktif.fotoProfil}
                    alt={profilAktif.nama || 'Foto Profil'}
                    className="w-100 h-100 rounded-circle object-fit-cover"
                    onError={() => setErrFotoProfil(true)}
                  />
                ) : (
                  <span
                    className="user-select-none"
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 800,
                      color: '#104652',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {getInisialNama(profilAktif.nama)}
                  </span>
                )}
              </Link>
            </div>
          )}
        </div>

        {/* Kolom Pencarian */}
        {showSearch && (
          <div
            className={
              isDashboard
                ? 'col-12 col-sm col-md-7 col-lg-5 order-3 order-sm-2'
                : 'col-7 col-md-7 col-lg-6 order-1'
            }
          >
            <div className="input-group style-search rounded-pill px-3 py-1 bg-white border">
              <span className="input-group-text bg-transparent border-0 ps-0">
                {!errIconSearch ? (
                  <img
                    src="/assets/icon-pencarian.svg"
                    width="16"
                    alt="Cari"
                    onError={() => setErrIconSearch(true)}
                  />
                ) : (
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                )}
              </span>
              <input
                type="text"
                className="form-control border-0 bg-transparent shadow-none px-1"
                style={{ fontSize: '0.85rem' }}
                placeholder={placeholderText}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}