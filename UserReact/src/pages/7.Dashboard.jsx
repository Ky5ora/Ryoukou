import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './7.Dashboard.css';

const STOK_ARMADA = {
  'Honda BeAT Deluxe Hitam': 3,
  'Honda BeAT Deluxe Hijau': 3,
  'Honda BeAT Street Hitam': 1,
  'Honda BeAT Street Cokelat': 1,
  'Honda Vario 160 Putih': 1,
  'Honda Vario 125 Putih': 1,
  'Honda Scoopy Prestige Remote': 1,
  'Honda CRF 150L': 1,
};

const DATA_LEADERBOARD = [
  {
    rank: 1,
    rankClass: 'rank-1',
    isTop1: true,
    nama: 'Honda BeAT Deluxe Hitam',
    tag: 'Terfavorit',
    cc: '110cc',
    disewaCount: '142x',
    harga: 'Rp 83.000',
    persen: 96,
    barClass: 'bar-gold',
    gambar: '/assets/3.BeAT Deluxe Hitam.png',
    link: '/motor/beat-deluxe-hitam',
  },
  {
    rank: 2,
    rankClass: 'rank-2',
    isTop1: false,
    nama: 'Honda Vario 160 Putih',
    tag: null,
    cc: '160cc',
    disewaCount: '118x',
    harga: 'Rp 135.000',
    persen: 82,
    barClass: 'bar-teal',
    gambar: '/assets/4.Vario 160 Putih.png',
    link: '/motor/vario-160-putih',
  },
  {
    rank: 3,
    rankClass: 'rank-3',
    isTop1: false,
    nama: 'Honda Scoopy Prestige Remote',
    tag: null,
    cc: '110cc',
    disewaCount: '96x',
    harga: 'Rp 100.000',
    persen: 68,
    barClass: 'bar-teal',
    gambar: '/assets/5.Scoopy Prestige.png',
    link: '/motor/scoopy-prestige',
  },
  {
    rank: 4,
    rankClass: 'rank-default',
    isTop1: false,
    nama: 'Honda BeAT Street Hitam',
    tag: null,
    cc: '110cc',
    disewaCount: '84x',
    harga: 'Rp 85.000',
    persen: 58,
    barClass: 'bar-teal',
    gambar: '/assets/3.BeAT Street Hitam.png',
    link: '/motor/beat-street-hitam',
  },
  {
    rank: 5,
    rankClass: 'rank-default',
    isTop1: false,
    nama: 'Honda BeAT Deluxe Hijau',
    tag: null,
    cc: '110cc',
    disewaCount: '79x',
    harga: 'Rp 83.000',
    persen: 54,
    barClass: 'bar-teal',
    gambar: '/assets/3.BeAT Deluxe Hijau.png',
    link: '/motor/beat-deluxe-hijau',
  },
  {
    rank: 6,
    rankClass: 'rank-default',
    isTop1: false,
    nama: 'Honda CRF 150L',
    tag: null,
    cc: '150cc',
    disewaCount: '61x',
    harga: 'Rp 215.000',
    persen: 44,
    barClass: 'bar-teal',
    gambar: '/assets/6.CRF 150L.png',
    link: '/motor/crf-150l',
  },
];

const REKOMENDASI_RUTE = [
  {
    judul: 'Hemat Harian & Dalam Kota',
    sub: 'BeAT Deluxe Hijau • Rp 83.000/hari',
    gambar: '/assets/3.BeAT Deluxe Hijau.png',
    alt: 'BeAT Deluxe Hijau',
    link: '/motor/beat-deluxe-hijau',
  },
  {
    judul: 'Boncengan & Bagasi Luas',
    sub: 'Vario 125 Putih • Rp 115.000/hari',
    gambar: '/assets/4.Vario 125 Putih.png',
    alt: 'Vario 125 Putih',
    link: '/motor/vario-125-putih',
  },
  {
    judul: 'Tanjakan & Wisata Alam',
    sub: 'Honda CRF 150L • Rp 215.000/hari',
    gambar: '/assets/6.CRF 150L.png',
    alt: 'CRF 150L',
    link: '/motor/crf-150l',
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const leaderboardSectionRef = useRef(null);

  const [keyword, setKeyword] = useState('');
  const [showModalLogin, setShowModalLogin] = useState(false);

  // Cek sesi login & stok aktif dari localStorage
  const isLoggedIn = Boolean(
    localStorage.getItem('namaPengguna') || localStorage.getItem('username')
  );
  const unitDisewa = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];

  const totalArmada = Object.values(STOK_ARMADA).reduce((sum, jumlah) => sum + jumlah, 0);
  const unitReadyCount = Math.max(0, totalArmada - unitDisewa.length);

  // Hitung kuota unit yang sedang disewa per nama motor
  const kuotaDisewa = unitDisewa.reduce((acc, u) => {
    if (u.nama) acc[u.nama] = (acc[u.nama] || 0) + 1;
    return acc;
  }, {});

  // Filter pencarian cepat pada Leaderboard
  const filteredLeaderboard = DATA_LEADERBOARD.filter((item) =>
    item.nama.toLowerCase().includes(keyword.toLowerCase().trim())
  );

  // Scroll halus dari Hero CTA ke header leaderboard
  const handleScrollToLeaderboard = (e) => {
    e.preventDefault();
    leaderboardSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Proteksi tombol Sewa & Rekomendasi jika dalam mode Guest (belum login)
  const handleProtectedAction = (e, targetPath) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setShowModalLogin(true);
      return;
    }
    navigate(targetPath);
  };

  return (
    <div>
      {/* Banner Promo */}
      <div className="banner-promo mb-3 mb-md-4">
        <div className="row align-items-center">
          <div className="col-md-7 position-relative z-2">
            <div className="badge-promo-gold mb-2 mb-md-3">
              <span>★ PROMO SPESIAL HARI INI</span>
            </div>
            <p className="mb-1 fw-medium text-white-50 small">
              Butuh Motor Harian atau Mingguan?
            </p>
            <h2 className="fw-bold mb-2 lh-sm">
              Rental Motor di <span style={{ color: '#F6D057' }}>RYOKOU</span> Solusinya
            </h2>
            <p className="small text-white-50 mb-3 mb-md-4" style={{ maxWidth: '480px' }}>
              Unit motor tahun terbaru, mesin prima, helm &amp; jas hujan bersih. Proses cepat,
              amanah, dan terpercaya 100%!
            </p>
            <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-2">
              <a
                href="#headerUnitPopuler"
                onClick={handleScrollToLeaderboard}
                className="btn btn-hero-cta"
              >
                Lihat Peringkat Armada ↓
              </a>
              <Link
                to="/katalog"
                className="btn btn-outline-light btn-sm rounded-pill px-3 py-2 fw-semibold"
              >
                Buka Katalog (12 Unit)
              </Link>
            </div>
          </div>
          <div className="col-md-5 text-end d-none d-md-block hero-motor-stage">
            <img
              src="/assets/2.gambar-tiga-motor.png"
              className="img-fluid hero-motor-img"
              alt="Tiga Motor"
            />
          </div>
        </div>
      </div>

      {/* Statistik Singkat */}
      <div className="row g-2 g-md-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="stat-mini-card">
            <div className="stat-icon-box">{unitReadyCount}</div>
            <div className="min-w-0">
              <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.84rem' }}>
                Unit Ready
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.68rem' }}>
                Siap jalan hari ini
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-mini-card">
            <div className="stat-icon-box gold">Rp</div>
            <div className="min-w-0">
              <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.84rem' }}>
                Mulai 83rb
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.68rem' }}>
                Tarif hemat /24 jam
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-mini-card">
            <div className="stat-icon-box">4</div>
            <div className="min-w-0">
              <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.84rem' }}>
                Seri Honda
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.68rem' }}>
                BeAT, Vario, Scoopy, CRF
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-mini-card">
            <div className="stat-icon-box gold">✓</div>
            <div className="min-w-0">
              <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.84rem' }}>
                Free Helm
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.68rem' }}>
                + Jas hujan bersih
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Header Leaderboard & Laporan Armada */}
      <div id="headerUnitPopuler" ref={leaderboardSectionRef} className="pt-1 mb-3">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
          <div>
            <h5 className="fw-bold mb-1" style={{ fontSize: '1.05rem' }}>
              Leaderboard &amp; Laporan Armada
            </h5>
            <p className="text-muted small mb-0" style={{ fontSize: '0.78rem' }}>
              Peringkat motor paling sering dipilih penyewa beserta laporan stok aktif
            </p>
          </div>
          <Link
            to="/katalog"
            className="btn btn-outline-teal btn-sm rounded-pill fw-semibold px-3 align-self-start align-self-sm-auto"
          >
            Semua 12 Unit →
          </Link>
        </div>
      </div>

      {/* Konten Utama: Kiri Leaderboard Top 6, Kanan Laporan Stok & Rekomendasi */}
      <div className="row g-3 g-md-4 align-items-stretch">
        <div className="col-lg-8">
          <div className="dashboard-panel h-100 d-flex flex-column">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="badge-promo-gold">🏆 TOP 6 TERLARIS</span>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                  Berdasarkan riwayat penyewaan pelanggan
                </span>
              </div>

              {/* Input Pencarian Cepat Motor Terlaris */}
              <div
                className="input-group style-search rounded-pill px-3 py-1 bg-white border"
                style={{ maxWidth: '230px' }}
              >
                <span className="input-group-text bg-transparent border-0 ps-0 py-0">
                  <img src="/assets/icon-pencarian.svg" width="14" alt="icon" />
                </span>
                <input
                  type="text"
                  className="form-control border-0 bg-transparent shadow-none py-0 px-1"
                  style={{ fontSize: '0.78rem' }}
                  placeholder="Cari motor terlaris..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
            </div>

            <div className="d-flex flex-column gap-2 flex-grow-1 justify-content-between">
              {filteredLeaderboard.length > 0 ? (
                filteredLeaderboard.map((motor) => {
                  const stokAwal = STOK_ARMADA[motor.nama] ?? 1;
                  const sedangDisewa = kuotaDisewa[motor.nama] || 0;
                  const sisaUnit = stokAwal - sedangDisewa;
                  const isHabis = sisaUnit <= 0;

                  return (
                    <div
                      key={motor.rank}
                      className={`leaderboard-item ${motor.isTop1 ? 'top-1' : ''}`}
                    >
                      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-sm-3">
                        <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                          <div className={`rank-badge ${motor.rankClass}`}>#{motor.rank}</div>
                          <div className="leaderboard-thumb">
                            <img
                              src={motor.gambar}
                              alt={motor.nama}
                              className={isHabis ? 'opacity-50' : ''}
                            />
                          </div>
                          <div className="flex-grow-1 min-w-0">
                            <div className="d-flex align-items-center gap-1 gap-sm-2 flex-wrap mb-1">
                              <h6 className="fw-bold mb-0 nama-motor" style={{ fontSize: '0.9rem' }}>
                                {motor.nama}
                              </h6>
                              {motor.tag && <span className="tag-terlaris">{motor.tag}</span>}
                              <span className="spec-chip">{motor.cc}</span>
                            </div>
                            <div className="d-none d-sm-block">
                              <div className="d-flex align-items-center gap-3 mb-1">
                                <small className="text-muted" style={{ fontSize: '0.74rem' }}>
                                  <strong>{motor.disewaCount}</strong> disewa
                                </small>
                                <small
                                  className="fw-semibold text-dark"
                                  style={{ fontSize: '0.76rem' }}
                                >
                                  {motor.harga}
                                  <span className="text-muted fw-normal">/hari</span>
                                </small>
                              </div>
                              <div
                                className="progress progress-popularity"
                                style={{ maxWidth: '240px' }}
                              >
                                <div
                                  className={`progress-bar ${motor.barClass}`}
                                  style={{ width: `${motor.persen}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-2 leaderboard-footer-mobile">
                          <div className="d-sm-none flex-grow-1 me-2">
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                                <strong>{motor.disewaCount}</strong> disewa
                              </small>
                              <span className="text-muted">•</span>
                              <small className="fw-bold text-dark" style={{ fontSize: '0.75rem' }}>
                                {motor.harga}
                                <span className="text-muted fw-normal">/hari</span>
                              </small>
                            </div>
                            <div
                              className="progress progress-popularity"
                              style={{ maxWidth: '160px' }}
                            >
                              <div
                                className={`progress-bar ${motor.barClass}`}
                                style={{ width: `${motor.persen}%` }}
                              ></div>
                            </div>
                          </div>

                          {isHabis ? (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm disabled"
                              aria-disabled="true"
                            >
                              Disewa
                            </button>
                          ) : (
                            <a
                              href={motor.link}
                              onClick={(e) => handleProtectedAction(e, motor.link)}
                              className="btn btn-sewa"
                            >
                              Sewa
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-muted small py-4">
                  Tidak ada motor terlaris dengan kata kunci &ldquo;{keyword}&rdquo;.
                </div>
              )}
            </div>

            <div className="leaderboard-bottom-note d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mt-3">
              <div style={{ fontSize: '0.75rem' }} className="text-muted">
                Mencari <strong className="text-dark">Vario 125 Putih</strong> atau{' '}
                <strong className="text-dark">BeAT Street Cokelat</strong>? Cek ketersediaan lengkap
                di katalog.
              </div>
              <Link
                to="/katalog"
                className="btn btn-outline-teal btn-sm rounded-pill fw-semibold px-3 flex-shrink-0"
                style={{ fontSize: '0.75rem' }}
              >
                Buka Katalog →
              </Link>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Laporan Distribusi Unit & Rekomendasi Perjalanan */}
        <div className="col-lg-4 d-flex flex-column gap-3 gap-md-4">
          <div className="dashboard-panel">
            <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
              <h6 className="fw-bold mb-0" style={{ fontSize: '0.92rem' }}>
                Laporan Ketersediaan Unit
              </h6>
              <span
                className="badge rounded-pill flex-shrink-0"
                style={{ backgroundColor: '#d1e7dd', color: '#0f5132', fontSize: '0.7rem' }}
              >
                {unitReadyCount}/{totalArmada} Ready
              </span>
            </div>
            <div className="d-flex flex-column gap-2">
              <div className="fleet-row">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Honda BeAT Series</span>
                  <span className="text-muted fw-semibold">8 Unit</span>
                </div>
                <div className="progress progress-popularity">
                  <div className="progress-bar bar-teal" style={{ width: '67%' }}></div>
                </div>
                <small className="text-muted d-block mt-1" style={{ fontSize: '0.68rem' }}>
                  6 Deluxe (Hitam/Hijau) • 2 Street (Hitam/Cokelat)
                </small>
              </div>
              <div className="fleet-row">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Honda Vario Series</span>
                  <span className="text-muted fw-semibold">2 Unit</span>
                </div>
                <div className="progress progress-popularity">
                  <div className="progress-bar bar-teal" style={{ width: '17%' }}></div>
                </div>
                <small className="text-muted d-block mt-1" style={{ fontSize: '0.68rem' }}>
                  1 Vario 160 Putih • 1 Vario 125 Putih
                </small>
              </div>
              <div className="fleet-row">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Honda Scoopy Prestige</span>
                  <span className="text-muted fw-semibold">1 Unit</span>
                </div>
                <div className="progress progress-popularity">
                  <div className="progress-bar bar-gold" style={{ width: '8%' }}></div>
                </div>
              </div>
              <div className="fleet-row">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Honda CRF 150L</span>
                  <span className="text-muted fw-semibold">1 Unit</span>
                </div>
                <div className="progress progress-popularity">
                  <div className="progress-bar bar-gold" style={{ width: '8%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="dashboard-panel flex-grow-1 d-flex flex-column">
            <h6 className="fw-bold mb-1" style={{ fontSize: '0.92rem' }}>
              Rekomendasi Sesuai Rute
            </h6>
            <p className="text-muted mb-3" style={{ fontSize: '0.72rem' }}>
              Bingung pilih unit? Sesuaikan dengan tujuanmu:
            </p>
            <div className="d-flex flex-column gap-2 flex-grow-1 justify-content-between">
              {REKOMENDASI_RUTE.map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  onClick={(e) => handleProtectedAction(e, item.link)}
                  className="trip-rec-card"
                >
                  <div className="trip-rec-thumb">
                    <img src={item.gambar} alt={item.alt} />
                  </div>
                  <div className="flex-grow-1 min-w-0">
                    <div
                      className="fw-bold text-dark text-truncate"
                      style={{ fontSize: '0.78rem' }}
                    >
                      {item.judul}
                    </div>
                    <div className="text-muted text-truncate" style={{ fontSize: '0.7rem' }}>
                      {item.sub}
                    </div>
                  </div>
                  <span className="text-muted fw-bold">›</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Wajib Login (Mode Guest) */}
      {showModalLogin && (
        <>
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowModalLogin(false)}
          >
            <div
              className="modal-dialog modal-dialog-centered"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content border-0 shadow-lg rounded-4 p-2 p-sm-3 text-center">
                <div className="modal-header border-0 pb-0 justify-content-end">
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    aria-label="Close"
                    onClick={() => setShowModalLogin(false)}
                  ></button>
                </div>
                <div className="modal-body pt-0 px-3 px-sm-4 pb-4">
                  <div className="mb-3">
                    <img
                      src="/assets/1.logo-Ryokou.png"
                      width="60"
                      alt="Logo RYOKOU"
                      className="mb-2"
                    />
                  </div>
                  <h5 className="fw-bold text-dark mb-2">Akses Terbatas!</h5>
                  <p className="text-muted small mb-4">
                    Untuk melihat katalog lengkap, menyewa unit motor, atau mengakses menu lainnya,
                    silakan <strong>Masuk</strong> atau <strong>Daftar</strong> akun terlebih
                    dahulu.
                  </p>
                  <div className="d-grid gap-2">
                    <Link
                      to="/daftar"
                      className="btn btn-teal text-white rounded-pill fw-semibold py-2"
                    >
                      Daftar Sekarang
                    </Link>
                    <Link
                      to="/login"
                      className="btn btn-outline-teal rounded-pill fw-semibold py-2"
                    >
                      Sudah Punya Akun? Masuk
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}