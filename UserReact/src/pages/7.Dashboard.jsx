import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import './7.Dashboard.css';

const MASTER_ARMADA = [
  {
    nama: 'Honda BeAT Deluxe Hitam',
    stok: 3,
    baseDisewa: 142,
    cc: '110cc',
    harga: 'Rp 83.000',
    gambar: '/assets/3.BeAT Deluxe Hitam.png',
    link: '/motor/beat-deluxe-hitam',
  },
  {
    nama: 'Honda Vario 160 Putih',
    stok: 1,
    baseDisewa: 118,
    cc: '160cc',
    harga: 'Rp 135.000',
    gambar: '/assets/4.Vario 160 Putih.png',
    link: '/motor/vario-160-putih',
  },
  {
    nama: 'Honda Scoopy Prestige Remote',
    stok: 1,
    baseDisewa: 96,
    cc: '110cc',
    harga: 'Rp 100.000',
    gambar: '/assets/5.Scoopy Prestige.png',
    link: '/motor/scoopy-prestige',
  },
  {
    nama: 'Honda BeAT Street Hitam',
    stok: 1,
    baseDisewa: 84,
    cc: '110cc',
    harga: 'Rp 85.000',
    gambar: '/assets/3.BeAT Street Hitam.png',
    link: '/motor/beat-street-hitam',
  },
  {
    nama: 'Honda BeAT Deluxe Hijau',
    stok: 3,
    baseDisewa: 79,
    cc: '110cc',
    harga: 'Rp 83.000',
    gambar: '/assets/3.BeAT Deluxe Hijau.png',
    link: '/motor/beat-deluxe-hijau',
  },
  {
    nama: 'Honda CRF 150L',
    stok: 1,
    baseDisewa: 61,
    cc: '150cc',
    harga: 'Rp 215.000',
    gambar: '/assets/6.CRF 150L.png',
    link: '/motor/crf-150l',
  },
  {
    nama: 'Honda Vario 125 Putih',
    stok: 1,
    baseDisewa: 55,
    cc: '125cc',
    harga: 'Rp 115.000',
    gambar: '/assets/4.Vario 125 Putih.png',
    link: '/motor/vario-125-putih',
  },
  {
    nama: 'Honda BeAT Street Cokelat',
    stok: 1,
    baseDisewa: 48,
    cc: '110cc',
    harga: 'Rp 85.000',
    gambar: '/assets/3.BeAT Street Cokelat.png',
    link: '/motor/beat-street-cokelat',
  },
];

const REKOMENDASI_RUTE = [
  {
    namaMotor: 'Honda BeAT Deluxe Hijau',
    judul: 'Hemat Harian & Dalam Kota',
    sub: 'BeAT Deluxe Hijau • Rp 83.000/hari',
    gambar: '/assets/3.BeAT Deluxe Hijau.png',
    alt: 'BeAT Deluxe Hijau',
    link: '/motor/beat-deluxe-hijau',
  },
  {
    namaMotor: 'Honda Vario 125 Putih',
    judul: 'Boncengan & Bagasi Luas',
    sub: 'Vario 125 Putih • Rp 115.000/hari',
    gambar: '/assets/4.Vario 125 Putih.png',
    alt: 'Vario 125 Putih',
    link: '/motor/vario-125-putih',
  },
  {
    namaMotor: 'Honda CRF 150L',
    judul: 'Tanjakan & Wisata Alam',
    sub: 'Honda CRF 150L • Rp 215.000/hari',
    gambar: '/assets/6.CRF 150L.png',
    alt: 'CRF 150L',
    link: '/motor/crf-150l',
  },
];

// Normalisasi nama motor agar variasi penulisan tetap cocok dengan master armada
function normalizeMotorName(rawName = '') {
  const lower = rawName.toLowerCase().trim();
  if (!lower) return '';
  if (lower.includes('beat deluxe hijau')) return 'Honda BeAT Deluxe Hijau';
  if (lower.includes('beat deluxe')) return 'Honda BeAT Deluxe Hitam';
  if (lower.includes('beat street cokelat') || lower.includes('beat street coklat')) {
    return 'Honda BeAT Street Cokelat';
  }
  if (lower.includes('beat street')) return 'Honda BeAT Street Hitam';
  if (lower.includes('vario 160')) return 'Honda Vario 160 Putih';
  if (lower.includes('vario 125')) return 'Honda Vario 125 Putih';
  if (lower.includes('scoopy')) return 'Honda Scoopy Prestige Remote';
  if (lower.includes('crf')) return 'Honda CRF 150L';
  return rawName;
}

function readJsonArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    if (!parsed) return [];
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [];
  }
}

function readAllHistoryRentals() {
  const hAktivitas = readJsonArray('ryokou_riwayat_aktivitas');
  if (hAktivitas.length > 0) return hAktivitas;

  const hLegacy1 = readJsonArray('ryokou_rental_history');
  if (hLegacy1.length > 0) return hLegacy1;

  return readJsonArray('ryokou_riwayat');
}

export default function Dashboard() {
  const navigate = useNavigate();
  const leaderboardSectionRef = useRef(null);
  const outletContext = useOutletContext() || {};
  const keyword = outletContext.searchQuery || '';

  const [showModalLogin, setShowModalLogin] = useState(false);
  const [activeRentals, setActiveRentals] = useState(() =>
    readJsonArray('ryokou_active_rentals')
  );
  const [penyewaanAktifList, setPenyewaanAktifList] = useState(() =>
    readJsonArray('ryokou_penyewaan_aktif')
  );
  const [historyRentals, setHistoryRentals] = useState(() => readAllHistoryRentals());

  const isLoggedIn = Boolean(
    localStorage.getItem('namaPengguna') || localStorage.getItem('username')
  );

  // Sinkronisasi real-time setiap ada transaksi sewa, pelunasan pending, atau pengembalian
  useEffect(() => {
    const syncArmadaData = () => {
      setActiveRentals(readJsonArray('ryokou_active_rentals'));
      setPenyewaanAktifList(readJsonArray('ryokou_penyewaan_aktif'));
      setHistoryRentals(readAllHistoryRentals());
    };

    syncArmadaData();
    const intervalSync = setInterval(syncArmadaData, 1000);

    window.addEventListener('storage', syncArmadaData);
    window.addEventListener('focus', syncArmadaData);
    window.addEventListener('visibilitychange', syncArmadaData);
    window.addEventListener('rentalUpdated', syncArmadaData);
    return () => {
      clearInterval(intervalSync);
      window.removeEventListener('storage', syncArmadaData);
      window.removeEventListener('focus', syncArmadaData);
      window.removeEventListener('visibilitychange', syncArmadaData);
      window.removeEventListener('rentalUpdated', syncArmadaData);
    };
  }, []);

  // Kalkulasi real-time stok aktif, total sewa historis, laporan seri, dan leaderboard
  const {
    totalArmada,
    unitReadyCount,
    sisaPerMotor,
    leaderboardTop6,
    laporanSeri,
  } = useMemo(() => {
    // 1. Hitung unit yang sedang dibooking/disewa saat ini (mengurangi stok ready)
    const sedangDisewaMap = {};
    activeRentals.forEach((item) => {
      const nama = normalizeMotorName(item.nama || item.namaMotor || item.motor);
      if (nama) {
        sedangDisewaMap[nama] = (sedangDisewaMap[nama] || 0) + 1;
      }
    });

    // 2. Hitung jumlah penyewaan aktif yang sudah dibayar (bukan status pending)
    const sewaAktifTerbayarMap = {};
    const transaksiSudahDihitung = new Set();

    penyewaanAktifList.forEach((item) => {
      const statusLower = (item.status || '').toLowerCase();
      if (statusLower.includes('pending')) return;

      const nama = normalizeMotorName(item.motor || item.nama || item.namaMotor);
      if (!nama) return;

      if (item.idTransaksi) {
        transaksiSudahDihitung.add(item.idTransaksi);
      }
      sewaAktifTerbayarMap[nama] = (sewaAktifTerbayarMap[nama] || 0) + 1;
    });

    // Fallback jika ryokou_active_rentals terisi tanpa ryokou_penyewaan_aktif
    if (penyewaanAktifList.length === 0 && activeRentals.length > 0) {
      Object.entries(sedangDisewaMap).forEach(([nama, count]) => {
        sewaAktifTerbayarMap[nama] = count;
      });
    }

    // 3. Gabungkan dengan seluruh riwayat penyewaan yang sudah selesai
    const tambahanSewaMap = { ...sewaAktifTerbayarMap };
    historyRentals.forEach((item) => {
      const noTrx = item.noTransaksi || item.idTransaksi;
      if (noTrx && transaksiSudahDihitung.has(noTrx)) return;

      const nama = normalizeMotorName(item.nama || item.namaMotor || item.motor);
      if (nama) {
        tambahanSewaMap[nama] = (tambahanSewaMap[nama] || 0) + 1;
      }
    });

    const sisaMap = {};
    let totalAll = 0;
    let totalReady = 0;

    const semuaMotorTerhitung = MASTER_ARMADA.map((m) => {
      const disewaSekarang = sedangDisewaMap[m.nama] || 0;
      const sisa = Math.max(0, m.stok - disewaSekarang);
      const totalDisewa = m.baseDisewa + (tambahanSewaMap[m.nama] || 0);

      sisaMap[m.nama] = sisa;
      totalAll += m.stok;
      totalReady += sisa;

      return {
        ...m,
        sisaUnit: sisa,
        isHabis: sisa <= 0,
        totalDisewa,
      };
    });

    // Urutkan peringkat dari total penyewaan terbanyak dan ambil Top 6
    const urutTerlaris = [...semuaMotorTerhitung].sort(
      (a, b) => b.totalDisewa - a.totalDisewa
    );
    const maxDisewa = urutTerlaris[0]?.totalDisewa || 1;

    const top6 = urutTerlaris.slice(0, 6).map((item, idx) => {
      const rank = idx + 1;
      let rankClass = 'rank-default';
      if (rank === 1) rankClass = 'rank-1';
      else if (rank === 2) rankClass = 'rank-2';
      else if (rank === 3) rankClass = 'rank-3';

      const persen =
        rank === 1
          ? 96
          : Math.max(22, Math.min(92, Math.round((item.totalDisewa / maxDisewa) * 96)));

      return {
        ...item,
        rank,
        rankClass,
        isTop1: rank === 1,
        tag: rank === 1 ? 'Terfavorit' : null,
        barClass: rank === 1 ? 'bar-gold' : 'bar-teal',
        persen,
      };
    });

    // Laporan ketersediaan per seri secara dinamis
    const readyBeatDeluxe =
      (sisaMap['Honda BeAT Deluxe Hitam'] || 0) +
      (sisaMap['Honda BeAT Deluxe Hijau'] || 0);
    const readyBeatStreet =
      (sisaMap['Honda BeAT Street Hitam'] || 0) +
      (sisaMap['Honda BeAT Street Cokelat'] || 0);
    const readyBeatTotal = readyBeatDeluxe + readyBeatStreet;

    const readyVario160 = sisaMap['Honda Vario 160 Putih'] || 0;
    const readyVario125 = sisaMap['Honda Vario 125 Putih'] || 0;
    const readyVarioTotal = readyVario160 + readyVario125;

    const readyScoopy = sisaMap['Honda Scoopy Prestige Remote'] || 0;
    const readyCrf = sisaMap['Honda CRF 150L'] || 0;

    return {
      totalArmada: totalAll,
      unitReadyCount: totalReady,
      sisaPerMotor: sisaMap,
      leaderboardTop6: top6,
      laporanSeri: {
        beat: {
          ready: readyBeatTotal,
          total: 8,
          persen: Math.round((readyBeatTotal / 8) * 100),
          detail: `${readyBeatDeluxe} Deluxe (Hitam/Hijau) • ${readyBeatStreet} Street (Hitam/Cokelat)`,
        },
        vario: {
          ready: readyVarioTotal,
          total: 2,
          persen: Math.round((readyVarioTotal / 2) * 100),
          detail: `${readyVario160} Vario 160 Putih • ${readyVario125} Vario 125 Putih`,
        },
        scoopy: {
          ready: readyScoopy,
          total: 1,
          persen: Math.round((readyScoopy / 1) * 100),
        },
        crf: {
          ready: readyCrf,
          total: 1,
          persen: Math.round((readyCrf / 1) * 100),
        },
      },
    };
  }, [activeRentals, penyewaanAktifList, historyRentals]);

  // Filter pencarian cepat pada daftar Leaderboard
  const filteredLeaderboard = leaderboardTop6.filter((item) =>
    item.nama.toLowerCase().includes(keyword.toLowerCase().trim())
  );

  // Scroll Halus Hero Button
  const handleScrollToLeaderboard = (e) => {
    e.preventDefault();
    leaderboardSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Cek Sesi Login & Guest Mode saat klik Sewa atau Rekomendasi Rute
  const handleProtectedAction = (e, targetPath) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setShowModalLogin(true);
      return;
    }
    navigate(targetPath);
  };

  return (
    <div className="dashboard-page">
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
                Buka Katalog ({unitReadyCount} Ready)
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
            <div className="stat-icon-box" id="statUnitReady">
              {unitReadyCount}
            </div>
            <div className="min-w-0">
              <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.84rem' }}>
                Unit Ready
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.68rem' }}>
                Dari {totalArmada} total armada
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
            Semua {totalArmada} Unit →
          </Link>
        </div>
      </div>

      {/* Konten Utama: Kiri Leaderboard Top 6, Kanan Laporan Stok & Rekomendasi */}
      <div className="row g-3 g-md-4 align-items-stretch" id="gridMotor">
        <div className="col-lg-8">
          <div className="dashboard-panel h-100 d-flex flex-column">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="badge-promo-gold">🏆 TOP 6 TERLARIS</span>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                  Berdasarkan riwayat penyewaan pelanggan
                </span>
              </div>
            </div>

            <div
              className="d-flex flex-column gap-2 flex-grow-1 justify-content-between"
              id="leaderboardList"
            >
              {filteredLeaderboard.length > 0 ? (
                filteredLeaderboard.map((motor) => (
                  <div
                    key={motor.nama}
                    className={`leaderboard-item ${motor.isTop1 ? 'top-1' : ''} item-motor`}
                    data-status={motor.isHabis ? 'disewa' : 'tersedia'}
                    data-cc={motor.cc}
                  >
                    <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-sm-3">
                      <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                        <div className={`rank-badge ${motor.rankClass}`}>#{motor.rank}</div>
                        <div className="leaderboard-thumb">
                          <img
                            src={motor.gambar}
                            alt={motor.nama}
                            className={motor.isHabis ? 'opacity-50' : ''}
                          />
                        </div>
                        <div className="flex-grow-1 min-w-0">
                          <div className="d-flex align-items-center gap-1 gap-sm-2 flex-wrap mb-1">
                            <h6 className="fw-bold mb-0 nama-motor" style={{ fontSize: '0.9rem' }}>
                              {motor.nama}
                            </h6>
                            {motor.tag && <span className="tag-terlaris">{motor.tag}</span>}
                            <span className="spec-chip">{motor.cc}</span>
                            {motor.isHabis ? (
                              <span className="stok-chip-habis">Disewa</span>
                            ) : (
                              <span className="stok-chip-ready">
                                Sisa {motor.sisaUnit}/{motor.stok}
                              </span>
                            )}
                          </div>

                          {/* Info Desktop */}
                          <div className="d-none d-sm-block">
                            <div className="d-flex align-items-center gap-3 mb-1">
                              <small className="text-muted" style={{ fontSize: '0.74rem' }}>
                                <strong>{motor.totalDisewa}x</strong> disewa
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

                      {/* Footer Mobile + Tombol Sewa */}
                      <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-2 leaderboard-footer-mobile">
                        <div className="d-sm-none flex-grow-1 me-2">
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                              <strong>{motor.totalDisewa}x</strong> disewa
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

                        {motor.isHabis ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm action-btn disabled"
                            aria-disabled="true"
                          >
                            Disewa
                          </button>
                        ) : (
                          <a
                            href={motor.link}
                            onClick={(e) => handleProtectedAction(e, motor.link)}
                            className="btn btn-sewa action-btn"
                          >
                            Sewa
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))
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
                style={{
                  backgroundColor: unitReadyCount > 0 ? '#d1e7dd' : '#f8d7da',
                  color: unitReadyCount > 0 ? '#0f5132' : '#842029',
                  fontSize: '0.7rem',
                }}
              >
                {unitReadyCount}/{totalArmada} Ready
              </span>
            </div>
            <div className="d-flex flex-column gap-2">
              <div className="fleet-row">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Honda BeAT Series</span>
                  <span className="text-muted fw-semibold">
                    {laporanSeri.beat.ready}/{laporanSeri.beat.total} Unit
                  </span>
                </div>
                <div className="progress progress-popularity">
                  <div
                    className="progress-bar bar-teal"
                    style={{ width: `${laporanSeri.beat.persen}%` }}
                  ></div>
                </div>
                <small className="text-muted d-block mt-1" style={{ fontSize: '0.68rem' }}>
                  {laporanSeri.beat.detail}
                </small>
              </div>

              <div className="fleet-row">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Honda Vario Series</span>
                  <span className="text-muted fw-semibold">
                    {laporanSeri.vario.ready}/{laporanSeri.vario.total} Unit
                  </span>
                </div>
                <div className="progress progress-popularity">
                  <div
                    className="progress-bar bar-teal"
                    style={{ width: `${laporanSeri.vario.persen}%` }}
                  ></div>
                </div>
                <small className="text-muted d-block mt-1" style={{ fontSize: '0.68rem' }}>
                  {laporanSeri.vario.detail}
                </small>
              </div>

              <div className="fleet-row">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Honda Scoopy Prestige</span>
                  <span className="text-muted fw-semibold">
                    {laporanSeri.scoopy.ready}/{laporanSeri.scoopy.total} Unit
                  </span>
                </div>
                <div className="progress progress-popularity">
                  <div
                    className="progress-bar bar-gold"
                    style={{ width: `${laporanSeri.scoopy.persen}%` }}
                  ></div>
                </div>
                <small className="text-muted d-block mt-1" style={{ fontSize: '0.68rem' }}>
                  {laporanSeri.scoopy.ready > 0 ? 'Tersedia • Siap jalan' : 'Sedang disewa'}
                </small>
              </div>

              <div className="fleet-row">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Honda CRF 150L</span>
                  <span className="text-muted fw-semibold">
                    {laporanSeri.crf.ready}/{laporanSeri.crf.total} Unit
                  </span>
                </div>
                <div className="progress progress-popularity">
                  <div
                    className="progress-bar bar-gold"
                    style={{ width: `${laporanSeri.crf.persen}%` }}
                  ></div>
                </div>
                <small className="text-muted d-block mt-1" style={{ fontSize: '0.68rem' }}>
                  {laporanSeri.crf.ready > 0 ? 'Tersedia • Siap jalan' : 'Sedang disewa'}
                </small>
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
              {REKOMENDASI_RUTE.map((item, idx) => {
                const sisa = sisaPerMotor[item.namaMotor] ?? 0;
                const isReady = sisa > 0;

                return (
                  <a
                    key={idx}
                    href={item.link}
                    onClick={(e) => {
                      if (!isReady) {
                        e.preventDefault();
                        return;
                      }
                      handleProtectedAction(e, item.link);
                    }}
                    className={`trip-rec-card ${!isReady ? 'opacity-75' : ''}`}
                    style={{ cursor: isReady ? 'pointer' : 'not-allowed' }}
                  >
                    <div className="trip-rec-thumb">
                      <img src={item.gambar} alt={item.alt} />
                    </div>
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex align-items-center gap-1 mb-0">
                        <div
                          className="fw-bold text-dark text-truncate"
                          style={{ fontSize: '0.78rem' }}
                        >
                          {item.judul}
                        </div>
                      </div>
                      <div className="text-muted text-truncate" style={{ fontSize: '0.7rem' }}>
                        {item.sub}
                      </div>
                      <div className="mt-1">
                        {isReady ? (
                          <span className="stok-chip-ready">Ready ({sisa} unit)</span>
                        ) : (
                          <span className="stok-chip-habis">Sedang Disewa</span>
                        )}
                      </div>
                    </div>
                    <span className="text-muted fw-bold">{isReady ? '›' : ''}</span>
                  </a>
                );
              })}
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