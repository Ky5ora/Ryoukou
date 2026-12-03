import { useState, useEffect, useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { getDaftarNotifikasi, simpanDaftarNotifikasi } from '../utils/notifikasiHelper';
import './6.Notifikasi.css';

function buatNotifikasiDefaultDariSesi() {
  const namaUser =
    localStorage.getItem('namaPengguna') ||
    localStorage.getItem('username') ||
    'Pelanggan Ryokou';

  let activeRentals = [];
  try {
    activeRentals = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];
  } catch {
    activeRentals = [];
  }

  const listAwal = [];

  // Buat notifikasi otomatis dari penyewaan aktif / pending yang sudah ada di akun
  activeRentals.forEach((sewa, idx) => {
    const isPending = (sewa.status || '').toLowerCase().includes('pending');
    const kode = sewa.noTransaksi || sewa.id || `RYK-${idx + 1}`;
    const namaMotor = sewa.nama || sewa.namaMotor || 'Unit Motor Ryokou';

    listAwal.push({
      id: `notif-sewa-${kode}-${idx}`,
      judul: isPending
        ? 'Menunggu Penyelesaian Pembayaran'
        : 'Penyewaan Motor Sedang Aktif',
      pesan: isPending
        ? `Pesanan ${namaMotor} (${kode}) berstatus Bayar Nanti / Pending. Segera selesaikan pembayaran sebelum waktu pengambilan.`
        : `Unit ${namaMotor} (${kode}) sedang aktif disewa hingga ${
            sewa.tanggalSelesai || 'jadwal pengembalian'
          }. Selamat berkendara!`,
      waktu: sewa.tanggalMulai || 'Hari ini',
      kategori: isPending ? 'pembayaran' : 'sewa',
      badgeText: isPending ? 'Menunggu Pembayaran' : 'Sewa Aktif',
      badgeType: isPending ? 'pending' : 'aktif',
      iconType: isPending ? 'warning' : 'success',
      unread: isPending,
      actionLabel: isPending ? 'Selesaikan Pembayaran →' : 'Lihat Detail Sewa →',
      actionLink: '/info-penyewaan',
    });
  });

  // Notifikasi sambutan akun
  listAwal.push({
    id: 'notif-welcome-akun',
    judul: `Selamat Datang, ${namaUser}!`,
    pesan:
      'Akun RYOKOU Anda siap digunakan. Jelajahi berbagai pilihan motor matic maupun trail dengan tarif harian hemat.',
    waktu: 'Info Akun',
    kategori: 'akun',
    badgeText: 'Info Akun',
    badgeType: 'info',
    iconType: 'neutral',
    unread: listAwal.length === 0,
    actionLabel: 'Jelajahi Katalog →',
    actionLink: '/katalog',
  });

  return listAwal;
}

export default function Notifikasi() {
  const outletContext = useOutletContext() || {};
  const keyword = outletContext.searchQuery || '';

  const [daftarNotif, setDaftarNotif] = useState(() => {
    const saved = getDaftarNotifikasi();
    if (saved !== null) return saved;
    const generated = buatNotifikasiDefaultDariSesi();
    simpanDaftarNotifikasi(generated);
    return generated;
  });

  const [filterAktif, setFilterAktif] = useState('semua');

  // Sinkronisasi real-time jika ada notifikasi baru masuk dari halaman lain
  useEffect(() => {
    const syncNotifikasi = () => {
      const latest = getDaftarNotifikasi();
      if (latest !== null) {
        setDaftarNotif(latest);
      }
    };

    window.addEventListener('notifUpdated', syncNotifikasi);
    window.addEventListener('storage', syncNotifikasi);
    return () => {
      window.removeEventListener('notifUpdated', syncNotifikasi);
      window.removeEventListener('storage', syncNotifikasi);
    };
  }, []);

  const updateNotifikasi = (updatedList) => {
    setDaftarNotif(updatedList);
    simpanDaftarNotifikasi(updatedList);
  };

  const handleTandaiSatuDibaca = (id) => {
    const updated = daftarNotif.map((item) =>
      item.id === id ? { ...item, unread: false } : item
    );
    updateNotifikasi(updated);
  };

  const handleTandaiSemuaDibaca = () => {
    const updated = daftarNotif.map((item) => ({ ...item, unread: false }));
    updateNotifikasi(updated);
  };

  const handleHapusSatu = (e, id) => {
    e.stopPropagation();
    const updated = daftarNotif.filter((item) => item.id !== id);
    updateNotifikasi(updated);
  };

  const handleHapusSudahDibaca = () => {
    const updated = daftarNotif.filter((item) => item.unread);
    updateNotifikasi(updated);
  };

  const jumlahUnread = useMemo(
    () => daftarNotif.filter((item) => item.unread).length,
    [daftarNotif]
  );

  const jumlahSudahDibaca = useMemo(
    () => daftarNotif.filter((item) => !item.unread).length,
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
          : filterAktif === 'transaksi'
          ? item.kategori === 'pembayaran' ||
            item.kategori === 'sewa' ||
            item.kategori === 'pengingat'
          : item.kategori === 'akun' || item.kategori === 'promo';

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
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
      </svg>
    );
  };

  return (
    <div className="notifikasi-page pb-4">
      {/* Header Judul & Aksi */}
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

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {jumlahSudahDibaca > 0 && (
            <button
              type="button"
              className="btn btn-hapus-dibaca"
              onClick={handleHapusSudahDibaca}
            >
              Bersihkan Dibaca
            </button>
          )}
          <button
            type="button"
            className="btn btn-tandai-dibaca"
            onClick={handleTandaiSemuaDibaca}
            disabled={jumlahUnread === 0}
          >
            Tandai Semua Dibaca
          </button>
        </div>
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
        <button
          type="button"
          className={`notif-filter-pill ${filterAktif === 'akun' ? 'active' : ''}`}
          onClick={() => setFilterAktif('akun')}
        >
          Akun &amp; Info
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
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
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

                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      <small className="text-muted" style={{ fontSize: '0.74rem' }}>
                        {item.waktu}
                      </small>
                      <button
                        type="button"
                        className="btn-hapus-item"
                        onClick={(e) => handleHapusSatu(e, item.id)}
                        title="Hapus notifikasi"
                      >
                        ×
                      </button>
                    </div>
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