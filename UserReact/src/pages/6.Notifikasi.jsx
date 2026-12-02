import { useState, useEffect } from 'react';
import './6.Notifikasi.css';

const DATA_NOTIFIKASI_AWAL = [
  {
    id: 1,
    icon: '/assets/icon-kalender.svg',
    judul: 'Perpanjangan Sewa Berhasil Dikonfirmasi',
    waktu: 'Baru saja',
    isiTeks:
      'Unit Honda BeAT Deluxe (#RYK-2026-0891) telah berhasil diperpanjang masa sewanya hingga 24 Nov 2026. Silakan selesaikan pembayaran.',
    isiRender: (
      <>
        Unit <strong>Honda BeAT Deluxe</strong> (#RYK-2026-0891) telah berhasil diperpanjang masa
        sewanya hingga 24 Nov 2026. Silakan selesaikan pembayaran.
      </>
    ),
    badgeText: 'Menunggu Pembayaran',
    badgeClass: 'badge bg-warning bg-opacity-15 text-dark fw-semibold',
    unread: true,
  },
  {
    id: 2,
    icon: '/assets/icon-motor.svg',
    judul: 'Penyewaan Motor Dimulai',
    waktu: '11 Nov 2026, 09:30',
    isiTeks:
      'Sewa aktif untuk unit Honda BeAT Deluxe dan Honda Vario 125 CBS sudah berjalan. Nikmati perjalanan aman bersama RYOKOU!',
    isiRender: (
      <>
        Sewa aktif untuk unit <strong>Honda BeAT Deluxe</strong> dan{' '}
        <strong>Honda Vario 125 CBS</strong> sudah berjalan. Nikmati perjalanan aman bersama RYOKOU!
      </>
    ),
    badgeText: 'Sewa Aktif',
    badgeClass: 'badge bg-success bg-opacity-15 text-success fw-semibold',
    unread: false,
  },
  {
    id: 3,
    icon: '/assets/icon-profil-user.svg',
    judul: 'Selamat Datang di RYOKOU!',
    waktu: '10 Nov 2026',
    isiTeks:
      'Akun Anda berhasil didaftarkan. Terima kasih telah memilih layanan penyewaan motor terpercaya kami.',
    isiRender: (
      <>
        Akun Anda berhasil didaftarkan. Terima kasih telah memilih layanan penyewaan motor
        terpercaya kami.
      </>
    ),
    badgeText: 'Informasi Akun',
    badgeClass: 'badge bg-secondary bg-opacity-15 text-secondary fw-semibold',
    unread: false,
  },
];

export default function Notifikasi() {
  const [daftarNotif, setDaftarNotif] = useState(DATA_NOTIFIKASI_AWAL);
  const [keyword, setKeyword] = useState('');

  // Sinkronisasi status default notifikasi baru di localStorage
  useEffect(() => {
    if (localStorage.getItem('adaNotifikasiBaru') === null) {
      localStorage.setItem('adaNotifikasiBaru', 'true');
      window.dispatchEvent(new Event('storage'));
    }
  }, []);

  // Filter pencarian notifikasi dinamis
  const notifTersaring = daftarNotif.filter((item) => {
    const q = keyword.toLowerCase();
    return item.judul.toLowerCase().includes(q) || item.isiTeks.toLowerCase().includes(q);
  });

  // Tandai semua notifikasi dibaca
  const handleTandaiSemua = () => {
    const updated = daftarNotif.map((item) => ({ ...item, unread: false }));
    setDaftarNotif(updated);
    localStorage.setItem('adaNotifikasiBaru', 'false');
    window.dispatchEvent(new Event('storage'));
  };

  // Klik kartu individual untuk mengubah status unread menjadi read
  const handleBacaNotif = (id) => {
    const updated = daftarNotif.map((item) =>
      item.id === id ? { ...item, unread: false } : item
    );
    setDaftarNotif(updated);

    const sisaUnread = updated.filter((item) => item.unread).length;
    if (sisaUnread === 0) {
      localStorage.setItem('adaNotifikasiBaru', 'false');
      window.dispatchEvent(new Event('storage'));
    }
  };

  return (
    <div className="px-2">
      {/* Header & Aksi */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 className="fw-bold mb-0">Notifikasi Terbaru</h5>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold"
          onClick={handleTandaiSemua}
        >
          Tandai Semua Dibaca
        </button>
      </div>

      {/* Pencarian Notifikasi */}
      <div className="mb-4" style={{ maxWidth: '420px' }}>
        <div className="input-group rounded-pill px-3 py-1 bg-white border shadow-sm">
          <span className="input-group-text bg-transparent border-0 ps-0">
            <img src="/assets/icon-pencarian.svg" width="16" alt="icon" />
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none px-1"
            style={{ fontSize: '0.85rem' }}
            placeholder="Cari Notifikasi..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
      </div>

      {/* Daftar Notifikasi */}
      <div className="d-flex flex-column gap-3">
        {notifTersaring.length > 0 ? (
          notifTersaring.map((item) => (
            <div
              key={item.id}
              onClick={() => handleBacaNotif(item.id)}
              className={`card card-notif rounded-4 p-3 shadow-sm ${item.unread ? 'unread' : ''}`}
            >
              <div className="d-flex align-items-start gap-3">
                <div
                  className="rounded-circle p-2 d-flex align-items-center justify-content-center mt-1"
                  style={{
                    backgroundColor: 'rgba(16, 70, 82, 0.1)',
                    width: '42px',
                    height: '42px',
                    minWidth: '42px',
                  }}
                >
                  <img src={item.icon} width="20" alt="icon" />
                </div>
                <div className="flex-grow-1">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
                    <h6 className="fw-bold text-dark mb-0">{item.judul}</h6>
                    <small className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {item.waktu}
                    </small>
                  </div>
                  <p className="text-muted small mb-2">{item.isiRender}</p>
                  <span className={item.badgeClass} style={{ fontSize: '0.7rem' }}>
                    {item.badgeText}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card card-notif rounded-4 p-4 text-center text-muted small">
            Tidak ada notifikasi yang sesuai dengan pencarian &ldquo;{keyword}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );
}