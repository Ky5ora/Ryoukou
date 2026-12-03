import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import './11.RiwayatAktivitas.css';

// Master Data Motor untuk fallback gambar & logo brand sesuai jenis unit
const KATALOG_MOTOR = [
  {
    nama: 'Honda Vario 125 Street',
    keys: ['vario 125 street', 'vario street'],
    harga: 105000,
    img: '/assets/4.Vario 125 Street.png',
    logo: '/assets/B.Vario Logo.png',
  },
  {
    nama: 'Honda BeAT Deluxe Street',
    keys: ['beat deluxe street', 'beat street'],
    harga: 85000,
    img: '/assets/3.BeAT Deluxe Street.png',
    logo: '/assets/B.Beat Logo.png',
  },
  {
    nama: 'Honda Vario 125',
    keys: ['vario 125', 'vario'],
    harga: 100000,
    img: '/assets/4.Vario 125.png',
    logo: '/assets/B.Vario Logo.png',
  },
  {
    nama: 'Honda Scoopy Prestige',
    keys: ['scoopy prestige', 'scoopy'],
    harga: 95000,
    img: '/assets/5.Scoopy Prestige.png',
    logo: '/assets/B.Scoopy Logo.png',
  },
  {
    nama: 'Honda CRF 150L',
    keys: ['crf 150l', 'crf'],
    harga: 150000,
    img: '/assets/6.CRF 150L.png',
    logo: '/assets/B.CRF Logo.png',
  },
  {
    nama: 'Honda BeAT Deluxe',
    keys: ['beat deluxe', 'beat'],
    harga: 83000,
    img: '/assets/3.BeAT Deluxe.png',
    logo: '/assets/B.Beat Logo.png',
  },
];

function getInfoMotor(nama = '') {
  const n = nama.toLowerCase();
  return KATALOG_MOTOR.find((m) => m.keys.some((k) => n.includes(k))) || KATALOG_MOTOR[5];
}

function getRiwayatFromStorage() {
  try {
    const raw = JSON.parse(localStorage.getItem('ryokou_riwayat_aktivitas'));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export default function RiwayatAktivitas() {
  const outletContext = useOutletContext() || {};
  const keywordPencarian = (outletContext.searchQuery || '').toLowerCase().trim();

  const [riwayatList, setRiwayatList] = useState(() => getRiwayatFromStorage());

  // Sinkronisasi otomatis jika ada perubahan data riwayat di storage
  useEffect(() => {
    const syncRiwayat = () => {
      setRiwayatList(getRiwayatFromStorage());
    };
    window.addEventListener('storage', syncRiwayat);
    window.addEventListener('focus', syncRiwayat);
    return () => {
      window.removeEventListener('storage', syncRiwayat);
      window.removeEventListener('focus', syncRiwayat);
    };
  }, []);

  // Filter Pencarian Dinamis berdasarkan nama motor
  const riwayatTampil = riwayatList.filter((item) => {
    if (!keywordPencarian) return true;
    const namaMotor = (item.nama || 'Honda BeAT Deluxe').toLowerCase();
    return namaMotor.includes(keywordPencarian);
  });

  return (
    <div className="riwayat-aktivitas-wrapper px-2">
      <h5 className="fw-bold mb-4">Riwayat Aktivitas Pengguna</h5>

      {riwayatList.length === 0 ? (
        <div className="card card-content-empty p-4 d-flex align-items-center justify-content-center text-center">
          <div>
            <div className="text-muted mb-2" style={{ fontSize: '2.5rem' }}>
              📂
            </div>
            <h6 className="fw-bold text-dark">Belum Ada Riwayat Aktivitas</h6>
            <p className="text-muted small mb-0">
              Riwayat penyewaan dan pengembalian motor akan otomatis muncul di sini setelah kamu
              menyelesaikan masa sewa.
            </p>
          </div>
        </div>
      ) : riwayatTampil.length === 0 ? (
        <div className="card card-content-empty p-4 d-flex align-items-center justify-content-center text-center">
          <div>
            <div className="text-muted mb-2" style={{ fontSize: '2.5rem' }}>
              🔍
            </div>
            <h6 className="fw-bold text-dark">Riwayat Tidak Ditemukan</h6>
            <p className="text-muted small mb-0">
              Tidak ada riwayat motor yang cocok dengan kata kunci pencarianmu.
            </p>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {riwayatTampil.map((item, index) => {
            const info = getInfoMotor(item.nama);
            const durasi = Number(item.durasiHari) || 1;
            const hargaHarian = Number(item.hargaPerHari) || info.harga;
            const totalBiaya = durasi * hargaHarian;

            return (
              <div key={item.noTransaksi || index} className="col-xl-6 item-riwayat">
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                  <div
                    className="badge text-white py-2 rounded-3 mb-3 fw-semibold w-100 text-center"
                    style={{ fontSize: '0.8rem', backgroundColor: '#64748B' }}
                  >
                    {item.statusRiwayat || 'Selesai (Dikembalikan)'}
                  </div>

                  <div className="row align-items-center">
                    <div className="col-md-5 text-center position-relative mb-3 mb-md-0 border-end-md pe-md-3">
                      <img
                        src={item.logo || info.logo}
                        alt="Logo"
                        height="20"
                        className="position-absolute top-0 start-0 d-none d-md-block"
                      />
                      <img
                        src={item.img || info.img}
                        className="img-fluid my-3"
                        style={{ maxHeight: '120px' }}
                        alt={item.nama || 'Motor'}
                      />
                      <h6 className="fw-bold text-dark mb-0 nama-motor">
                        {item.nama || 'Honda BeAT Deluxe'}
                      </h6>
                    </div>

                    <div className="col-md-7 ps-md-3 small">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">No. Transaksi:</span>
                        <strong className="text-dark">
                          {item.noTransaksi || '#RYK-2026-0000'}
                        </strong>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Plat Nomor:</span>
                        <strong className="text-dark">{item.plat || 'AB 1234 XY'}</strong>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Durasi Sewa:</span>
                        <strong className="text-dark">{durasi} Hari</strong>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Tanggal Selesai:</span>
                        <strong className="text-dark">
                          {item.tanggalSelesaiSewa || 'Hari Ini'}
                        </strong>
                      </div>
                      <div className="d-flex justify-content-between border-top pt-2 mt-2">
                        <span className="text-muted">Total Pembayaran:</span>
                        <strong style={{ color: '#104652' }}>
                          Rp {totalBiaya.toLocaleString('id-ID')}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}