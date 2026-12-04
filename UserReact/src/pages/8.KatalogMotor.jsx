import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import './8.KatalogMotor.css';

const DAFTAR_MEREK = [
  { id: 'beat', label: 'BeAT', logo: '/assets/B.Beat Logo.png' },
  { id: 'vario', label: 'Vario', logo: '/assets/B.Vario Logo.png' },
  { id: 'scoopy', label: 'Scoopy', logo: '/assets/B.Scoopy Logo.png' },
  { id: 'crf', label: 'CRF', logo: '/assets/B.CRF Logo.png' },
];

const DAFTAR_UNIT_KATALOG = [
  // ================= MEREK BEAT (8 UNIT) =================
  {
    id: 1,
    merek: 'beat',
    cc: '110cc',
    nama: 'Honda BeAT Street',
    varianNama: 'Honda BeAT Street Hitam',
    specs: 'Tahun 2024 • Naked Handlebar',
    harga: 'Rp 85.000',
    gambar: '/assets/3.BeAT Street Hitam.png',
    link: '/motor/beat-street-hitam',
  },
  {
    id: 2,
    merek: 'beat',
    cc: '110cc',
    nama: 'Honda BeAT Street',
    varianNama: 'Honda BeAT Street Cokelat',
    specs: 'Tahun 2024 • Naked Handlebar',
    harga: 'Rp 85.000',
    gambar: '/assets/3.BeAT Street Cokelat.png',
    link: '/motor/beat-street-cokelat',
  },
  {
    id: 3,
    merek: 'beat',
    cc: '110cc',
    nama: 'Honda BeAT Deluxe',
    varianNama: 'Honda BeAT Deluxe Hitam',
    specs: 'Tahun 2024 • Matic Irit BBM',
    harga: 'Rp 83.000',
    gambar: '/assets/3.BeAT Deluxe Hitam.png',
    link: '/motor/beat-deluxe-hitam',
  },
  {
    id: 4,
    merek: 'beat',
    cc: '110cc',
    nama: 'Honda BeAT Deluxe',
    varianNama: 'Honda BeAT Deluxe Hitam',
    specs: 'Tahun 2024 • Matic Irit BBM',
    harga: 'Rp 83.000',
    gambar: '/assets/3.BeAT Deluxe Hitam.png',
    link: '/motor/beat-deluxe-hitam',
  },
  {
    id: 5,
    merek: 'beat',
    cc: '110cc',
    nama: 'Honda BeAT Deluxe',
    varianNama: 'Honda BeAT Deluxe Hitam',
    specs: 'Tahun 2024 • Matic Irit BBM',
    harga: 'Rp 83.000',
    gambar: '/assets/3.BeAT Deluxe Hitam.png',
    link: '/motor/beat-deluxe-hitam',
  },
  {
    id: 6,
    merek: 'beat',
    cc: '110cc',
    nama: 'Honda BeAT Deluxe',
    varianNama: 'Honda BeAT Deluxe Hijau',
    specs: 'Tahun 2024 • Matic Irit BBM',
    harga: 'Rp 83.000',
    gambar: '/assets/3.BeAT Deluxe Hijau.png',
    link: '/motor/beat-deluxe-hijau',
  },
  {
    id: 7,
    merek: 'beat',
    cc: '110cc',
    nama: 'Honda BeAT Deluxe',
    varianNama: 'Honda BeAT Deluxe Hijau',
    specs: 'Tahun 2024 • Matic Irit BBM',
    harga: 'Rp 83.000',
    gambar: '/assets/3.BeAT Deluxe Hijau.png',
    link: '/motor/beat-deluxe-hijau',
  },
  {
    id: 8,
    merek: 'beat',
    cc: '110cc',
    nama: 'Honda BeAT Deluxe',
    varianNama: 'Honda BeAT Deluxe Hijau',
    specs: 'Tahun 2024 • Matic Irit BBM',
    harga: 'Rp 83.000',
    gambar: '/assets/3.BeAT Deluxe Hijau.png',
    link: '/motor/beat-deluxe-hijau',
  },

  // ================= MEREK VARIO (2 UNIT) =================
  {
    id: 9,
    merek: 'vario',
    cc: '160cc',
    nama: 'Honda Vario 160',
    varianNama: 'Honda Vario 160 Putih',
    specs: 'Tahun 2024 • Matic Premium',
    harga: 'Rp 135.000',
    gambar: '/assets/4.Vario 160 Putih.png',
    link: '/motor/vario-160-putih',
  },
  {
    id: 10,
    merek: 'vario',
    cc: '125cc',
    nama: 'Honda Vario 125',
    varianNama: 'Honda Vario 125 Putih',
    specs: 'Tahun 2024 • Sporty & Bertenaga',
    harga: 'Rp 115.000',
    gambar: '/assets/4.Vario 125 Putih.png',
    link: '/motor/vario-125-putih',
  },

  // ================= MEREK SCOOPY (1 UNIT) =================
  {
    id: 11,
    merek: 'scoopy',
    cc: '110cc',
    nama: 'Honda Scoopy Prestige Remote',
    varianNama: 'Honda Scoopy Prestige Remote',
    specs: 'Tahun 2023 • Smart Keyless',
    harga: 'Rp 100.000',
    gambar: '/assets/5.Scoopy Prestige.png',
    link: '/motor/scoopy-prestige',
  },

  // ================= MEREK CRF (1 UNIT) =================
  {
    id: 12,
    merek: 'crf',
    cc: '150cc',
    nama: 'Honda CRF 150L',
    varianNama: 'Honda CRF 150L',
    specs: 'Tahun 2017 • Kopling Bertenaga',
    harga: 'Rp 215.000',
    gambar: '/assets/6.CRF 150L.png',
    link: '/motor/crf-150l',
  },
];

function ambilDaftarSewaAktif() {
  try {
    const activeRentals = JSON.parse(localStorage.getItem('ryokou_active_rentals'));
    if (Array.isArray(activeRentals) && activeRentals.length > 0) return activeRentals;

    const penyewaanAktif = JSON.parse(localStorage.getItem('ryokou_penyewaan_aktif'));
    if (Array.isArray(penyewaanAktif) && penyewaanAktif.length > 0) return penyewaanAktif;
  } catch {
    // Abaikan jika JSON rusak
  }
  return [];
}

export default function KatalogMotor() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const keyword = outletContext.searchQuery || '';
  const setKeyword = outletContext.setSearchQuery || (() => {});

  const [activeMerek, setActiveMerek] = useState('beat');
  const [showModalLogin, setShowModalLogin] = useState(false);
  const [syncVersion, setSyncVersion] = useState(0);

  const isLoggedIn = Boolean(
    localStorage.getItem('namaPengguna') || localStorage.getItem('username')
  );

  // Dengarkan perubahan status sewa secara real-time (saat sewa baru, batal, atau dikembalikan)
  useEffect(() => {
    const refreshStatusUnit = () => setSyncVersion((v) => v + 1);

    window.addEventListener('rentalUpdated', refreshStatusUnit);
    window.addEventListener('storage', refreshStatusUnit);
    window.addEventListener('focus', refreshStatusUnit);
    window.addEventListener('visibilitychange', refreshStatusUnit);

    return () => {
      window.removeEventListener('rentalUpdated', refreshStatusUnit);
      window.removeEventListener('storage', refreshStatusUnit);
      window.removeEventListener('focus', refreshStatusUnit);
      window.removeEventListener('visibilitychange', refreshStatusUnit);
    };
  }, []);

  // 1. Sinkronisasi Status Motor 2 Tahap (Cocokkan varian spesifik dulu, lalu nama umum)
  const unitDenganStatus = useMemo(() => {
    const unitDisewa = ambilDaftarSewaAktif();
    const kuotaDisewa = unitDisewa.reduce((acc, u) => {
      const key = (u.nama || u.varianNama || u.namaMotor || u.motor || '')
        .trim()
        .toLowerCase();
      if (key) acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    // Tahap 1: Cocokkan varianNama spesifik (misal: "Honda BeAT Deluxe Hitam")
    const hasilTahap1 = DAFTAR_UNIT_KATALOG.map((unit) => {
      const keyVarian = unit.varianNama.trim().toLowerCase();
      if (kuotaDisewa[keyVarian] > 0) {
        kuotaDisewa[keyVarian]--;
        return { ...unit, isDisewa: true };
      }
      return { ...unit, isDisewa: false };
    });

    // Tahap 2: Cocokkan nama umum jika masih ada sisa kuota sewa (misal: "Honda BeAT Deluxe")
    return hasilTahap1.map((unit) => {
      if (unit.isDisewa) return unit;
      const keyNama = unit.nama.trim().toLowerCase();
      if (kuotaDisewa[keyNama] > 0) {
        kuotaDisewa[keyNama]--;
        return { ...unit, isDisewa: true };
      }
      return unit;
    });
  }, [syncVersion]);

  // Statistik ringkas unit Tersedia vs Disewa
  const ringkasanStok = useMemo(() => {
    const total = unitDenganStatus.length;
    const disewa = unitDenganStatus.filter((u) => u.isDisewa).length;
    return {
      total,
      disewa,
      tersedia: total - disewa,
    };
  }, [unitDenganStatus]);

  // 2. Pencarian Dinamis & Filter Merek Motor
  const unitTampil = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (q) {
      return unitDenganStatus.filter(
        (unit) =>
          unit.nama.toLowerCase().includes(q) || unit.varianNama.toLowerCase().includes(q)
      );
    }
    return unitDenganStatus.filter((unit) => unit.merek === activeMerek);
  }, [unitDenganStatus, keyword, activeMerek]);

  const handlePilihMerek = (merekId) => {
    setActiveMerek(merekId);
    setKeyword('');
  };

  const handleSewaClick = (e, targetLink) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setShowModalLogin(true);
      return;
    }
    navigate(targetLink);
  };

  return (
    <div className="katalog-page">
      {/* Hero Header Katalog */}
      <div className="banner-promo p-4 p-md-5 mb-4 rounded-4 text-white position-relative overflow-hidden shadow-sm">
        <div className="row align-items-center">
          <div className="col-md-8 position-relative z-2">
            <div className="badge-promo-gold mb-2">
              <span>⭐ KOLEKSI ARMADA TERBARU</span>
            </div>
            <h2 className="fw-bold mb-2 lh-sm">
              Katalog Pilihan <span style={{ color: '#F6D057' }}>RYOKOU</span> Rental Motor
            </h2>
            <p className="small text-white-50 mb-0" style={{ maxWidth: '480px' }}>
              Semua unit dalam kondisi prima, siap pakai, lengkap dengan helm &amp; jas hujan bersih
              untuk kenyamanan perjalanan harianmu.
            </p>
          </div>
        </div>
      </div>

      {/* Section Filter Merek Motor */}
      <div className="mb-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <h5 className="fw-bold mb-0 text-dark">Pilihan Merek Motor</h5>
          <div className="d-flex align-items-center gap-2">
            <span
              className="badge rounded-pill px-3 py-2 fw-semibold"
              style={{ backgroundColor: '#DCFCE7', color: '#166534', fontSize: '0.75rem' }}
            >
              ● {ringkasanStok.tersedia} Tersedia
            </span>
            <span
              className="badge rounded-pill px-3 py-2 fw-semibold"
              style={{ backgroundColor: '#FEE2E2', color: '#991B1B', fontSize: '0.75rem' }}
            >
              ● {ringkasanStok.disewa} Disewa
            </span>
          </div>
        </div>

        <div className="row g-2 g-md-3">
          {DAFTAR_MEREK.map((brand) => (
            <div key={brand.id} className="col-6 col-md-3">
              <div
                className={`brand-card p-3 text-center ${
                  !keyword.trim() && activeMerek === brand.id ? 'active' : ''
                }`}
                onClick={() => handlePilihMerek(brand.id)}
              >
                <img src={brand.logo} alt={brand.label} className="img-fluid brand-logo-img" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid Kartu Unit Motor (Total 12 Unit) */}
      <div className="row g-3" id="containerMotor">
        {unitTampil.length > 0 ? (
          unitTampil.map((unit) => (
            <div key={unit.id} className="col-6 col-md-3 item-motor">
              <div className="card card-unit p-3 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span
                      className={`${
                        unit.isDisewa ? 'badge-disewa' : 'badge-tersedia'
                      } status-badge`}
                    >
                      {unit.isDisewa ? 'Disewa' : 'Tersedia'}
                    </span>
                    <span className="spec-chip">{unit.cc}</span>
                  </div>
                  <div className="motor-stage-box">
                    <img
                      src={unit.gambar}
                      className={`card-img-motor img-fluid ${unit.isDisewa ? 'opacity-75' : ''}`}
                      alt={unit.varianNama}
                    />
                  </div>
                  <h6 className="fw-bold mb-1 nama-motor">{unit.nama}</h6>
                  <small className="text-muted card-specs d-block">{unit.specs}</small>
                </div>

                <div className="pt-2 border-top border-light-subtle d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                  <div>
                    <small className="text-muted d-block price-label">Harga Sewa</small>
                    <span className="fw-bold text-dark price-value">{unit.harga}</span>
                    <small className="text-muted price-unit">/hari</small>
                  </div>

                  {unit.isDisewa ? (
                    <button
                      type="button"
                      className="btn btn-disewa-disabled btn-sm action-btn"
                      disabled
                    >
                      Disewa
                    </button>
                  ) : (
                    <a
                      href={unit.link}
                      onClick={(e) => handleSewaClick(e, unit.link)}
                      className="btn btn-sewa btn-sm text-center action-btn"
                    >
                      Sewa Unit
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-12">
            <div className="card card-unit p-4 text-center text-muted small">
              Tidak ada unit motor yang sesuai dengan pencarian &ldquo;{keyword}&rdquo;.
            </div>
          </div>
        )}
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
              <div className="modal-content border-0 shadow-lg rounded-4 p-3 text-center">
                <div className="modal-header border-0 pb-0 justify-content-end">
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    aria-label="Close"
                    onClick={() => setShowModalLogin(false)}
                  ></button>
                </div>
                <div className="modal-body pt-0 px-4 pb-4">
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
                    Untuk melihat info penyewaan atau riwayat aktivitas, silakan{' '}
                    <strong>Masuk</strong> atau <strong>Daftar</strong> akun terlebih dahulu.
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