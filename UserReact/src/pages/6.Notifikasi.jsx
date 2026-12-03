import { useState, useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import './6.Notifikasi.css';

const NOTIFIKASI_AWAL = [
  {
    id: 'notif-1',
    judul: 'Perpanjangan Sewa Berhasil Dikonfirmasi',
    pesan:
      'Unit Honda BeAT Deluxe (#RYK-2026-0891) telah berhasil diperpanjang masa sewanya hingga 24 Nov 2026. Silakan selesaikan pembayaran.',
    waktu: 'Baru saja',
    kategori: 'pembayaran',
    badgeText: 'Menunggu Pembayaran',
    badgeType: 'pending',
    iconType: 'warning',
    unread: true,
    actionLabel: 'Selesaikan Pembayaran →',
    actionLink: '/info-penyewaan',
  },
  {
    id: 'notif-2',
    judul: 'Penyewaan Motor Dimulai',
    pesan:
      'Sewa aktif untuk unit Honda BeAT Deluxe dan Honda Vario 125 CBS sudah berjalan. Nikmati perjalanan aman bersama RYOKOU!',
    waktu: '11 Nov 2026, 09:30',
    kategori: 'sewa',
    badgeText: 'Sewa Aktif',
    badgeType: 'aktif',
    iconType: 'success',
    unread: false,
    actionLabel: 'Lihat Detail Sewa →',
    actionLink: '/info-penyewaan',
  },
  {
    id: 'notif-3',
    judul: 'Selamat Datang di RYOKOU!',
    pesan:
      'Akun Anda berhasil didaftarkan. Terima kasih telah memilih layanan penyewaan motor terpercaya kami.',
    waktu: '10 Nov 2026',
    kategori: 'akun',
    badgeText: 'Info Akun',
    badgeType: 'info',
    iconType: 'neutral',
    unread: false,
    actionLabel: 'Jelajahi Katalog →',
    actionLink: '/katalog',
  },
];

export default function Notifikasi() {
  const outletContext = useOutletContext() || {};
  const keyword = outletContext.searchQuery || '';

  const [daftarNotif, setDaftarNotif] = useState(() => {
    const saved = localStorage.getItem('ryokou_notifications');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return NOTIFIKASI_AWAL;
      }
    }
    return NOTIFIKASI_AWAL;
  });

  const [filterAktif, setFilterAktif] = useState('semua');

  const simpanKeStorage = (updatedList) => {
    setDaftarNotif(updatedList);
    localStorage.setItem('ryokou_notifications', JSON.stringify(updatedList));
    const masihAdaUnread = updatedList.some((item) => item.unread);
    localStorage.setItem('adaNotifikasiBaru', masihAdaUnread ? 'true' : 'false');
    window.dispatchEvent(new Event('notifUpdated'));
  };

  const handleTandaiSatuDibaca = (id) => {
    const updated = daftarNotif.map((item) =>
      item.id === id ? { ...item, unread: false } : item
    );
    simpanKeStorage(updated);
  };

  const handleTandaiSemuaDibaca = () => {
    const updated = daftarNotif.map((item) => ({ ...item, unread: false }));
    simpanKeStorage(updated);
  };

  const jumlahUnread = useMemo(
    () => daftarNotif.filter((item) => item.unread).length,
    [daftarNotif]
  );

  const notifTampil = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return daftarNotif.filter((item) => {
      const cocokFilter =
        filterAktif === 'semua'
          ? true
          : filterAktif === 'unread'
          ? item.unread
          : item.kategori === 'pembayaran' || item.kategori === 'sewa';

      const cocokSearch =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        item.pesan.toLowerCase().includes(q) ||
        item.badgeText.toLowerCase().includes(q);

      return cocokFilter && cocokSearch;
    });
  }, [daftarNotif, filterAktif, keyword]);

  const renderIcon = (type) => {
    if (type === 'warning') {
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    }
    if (type === 'success') {
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="5.5" cy="17.5" r="3.5" />
          <circle cx="18.5" cy="17.5" r="3.5" />
          <path d="M15 6h-5l-2 6h7l3 5.5" />
          <path d="M14 6l2 3h3" />
        </svg>
      );
    }
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
      </svg>
    );
  };

  return (
    <div className="notifikasi-page">
      {/* Header Judul & Tombol Tandai Semua Dibaca */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <h4 className="fw-bold mb-0 text-dark" style={{ fontSize: '1.25rem' }}>
            Notifikasi Terbaru
          </h4>
          {jumlahUnread > 0 && (
            <span
              className="badge rounded-pill"
              style={{ backgroundColor: '#104652', fontSize: '0.72rem' }}
            >
              {jumlahUnread} Baru
            </span>
          )}
        </div>

        <button
          type="button"
          className="btn btn-tandai-dibaca"
          onClick={handleTandaiSemuaDibaca}
          disabled={jumlahUnread === 0}
        >
          Tandai Semua Dibaca
        </button>
      </div>

      {/* Filter Tab Ringkas */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          className={`notif-filter-pill ${filterAktif === 'semua' ? 'active' : ''}`}
          onClick={() => setFilterAktif('semua')}
        >
          Semua ({daftarNotif.length})
        </button>
        <button
          type="button"
          className={`notif-filter-pill ${filterAktif === 'unread' ? 'active' : ''}`}
          onClick={() => setFilterAktif('unread')}
        >
          Belum Dibaca ({jumlahUnread})
        </button>
        <button
          type="button"
          className={`notif-filter-pill ${filterAktif === 'transaksi' ? 'active' : ''}`}
          onClick={() => setFilterAktif('transaksi')}
        >
          Sewa &amp; Pembayaran
        </button>
      </div>

      {/* Daftar Kartu Notifikasi */}
      <div className="d-flex flex-column gap-3">
        {notifTampil.length > 0 ? (
          notifTampil.map((item) => (
            <div
              key={item.id}
              className={`notif-card ${item.unread ? 'unread' : ''}`}
              onClick={() => handleTandaiSatuDibaca(item.id)}
            >
              <div className="d-flex align-items-start gap-3">
                <div className={`notif-icon-box ${item.iconType}`}>
                  {renderIcon(item.iconType)}
                </div>

                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-1 mb-1">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <h6 className="fw-bold mb-0 text-dark" style={{ fontSize: '0.94rem' }}>
                        {item.judul}
                      </h6>
                      {item.unread && (
                        <span
                          className="rounded-circle d-inline-block"
                          style={{ width: '8px', height: '8px', backgroundColor: '#104652' }}
                          title="Belum dibaca"
                        />
                      )}
                    </div>
                    <small className="text-muted flex-shrink-0" style={{ fontSize: '0.74rem' }}>
                      {item.waktu}
                    </small>
                  </div>

                  <p className="text-muted mb-2" style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
                    {item.pesan}
                  </p>

                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-1">
                    <span className={`notif-status-badge ${item.badgeType}`}>
                      {item.badgeText}
                    </span>

                    {item.actionLink && (
                      <Link
                        to={item.actionLink}
                        className="notif-action-link"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTandaiSatuDibaca(item.id);
                        }}
                      >
                        {item.actionLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white border rounded-4 p-5 text-center text-muted">
            <div className="fw-semibold text-dark mb-1">Tidak ada notifikasi ditemukan</div>
            <small>Belum ada pembaruan pada kategori atau pencarian ini.</small>
          </div>
        )}
      </div>
    </div>
  );
}