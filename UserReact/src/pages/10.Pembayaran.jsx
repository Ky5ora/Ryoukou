import { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { tambahNotifikasi } from '../utils/notifikasiHelper';
import './10.Pembayaran.css';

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

function getListPenyewaan() {
  try {
    const raw = JSON.parse(localStorage.getItem('ryokou_penyewaan_aktif'));
    if (!raw) return [];
    return Array.isArray(raw) ? raw : [raw];
  } catch {
    return [];
  }
}

function generateVaNumbers() {
  const randomVa = () => Math.floor(10000000 + Math.random() * 90000000).toString();
  const bcaNum = randomVa();
  const mandiriNum = randomVa();
  return {
    bca: `8800-${bcaNum.substring(0, 4)}-${bcaNum.substring(4, 8)}`,
    mandiri: `1440-${mandiriNum.substring(0, 4)}-${mandiriNum.substring(4, 8)}`,
  };
}

export default function Pembayaran() {
  const location = useLocation();
  const navigate = useNavigate();

  // Ambil data pesanan dari navigasi DetailProduk (location.state) atau dari draft pending (localStorage)
  const dataPesanan = useMemo(() => {
    const stateData = location.state;
    if (stateData?.motor) {
      const m = stateData.motor;
      const fallback = getInfoMotor(m.nama);
      return {
        motor: m.nama,
        durasi: Number(stateData.jumlahHari) || 1,
        hargaPerHari: Number(m.harga) || fallback.harga,
        foto: m.gambar || fallback.img,
        logo: m.logo || fallback.logo,
        tanggalMulai: stateData.tanggalMulai || '',
        tanggalSelesai: stateData.tanggalSelesai || '',
        jamMulai: stateData.jamMulai || '',
        jamSelesai: stateData.jamSelesai || '',
        lokasi: stateData.lokasi || null,
        dariPending: false,
      };
    }

    try {
      const draft = JSON.parse(localStorage.getItem('ryokou_draft_pesanan'));
      if (draft) {
        const fallback = getInfoMotor(draft.motor);
        return {
          motor: draft.motor || fallback.nama,
          durasi: Number(draft.durasi) || 1,
          hargaPerHari: Number(draft.hargaPerHari) || fallback.harga,
          foto: draft.foto || fallback.img,
          logo: draft.logo || fallback.logo,
          idTransaksi: draft.idTransaksi,
          platNomor: draft.platNomor,
          tanggalMulai: draft.tanggalMulai || draft.tglMulai || '',
          tanggalSelesai: draft.tanggalSelesai || draft.tglSelesai || '',
          jamMulai: draft.jamMulai || '',
          jamSelesai: draft.jamSelesai || '',
          lokasi: draft.lokasi || null,
          dariPending: Boolean(draft.dariPending),
        };
      }
    } catch {
      // Abaikan error parsing
    }

    const defaultMotor = KATALOG_MOTOR[5];
    return {
      motor: defaultMotor.nama,
      durasi: 1,
      hargaPerHari: defaultMotor.harga,
      foto: defaultMotor.img,
      logo: defaultMotor.logo,
      dariPending: false,
    };
  }, [location.state]);

  // State Metode Pembayaran ('qris' | 'transfer')
  const [metodeBayar, setMetodeBayar] = useState('qris');

  // Generate Virtual Account acak sekali saat halaman dimuat
  const [vaNumbers] = useState(() => generateVaNumbers());

  // State status salin VA
  const [copiedBank, setCopiedBank] = useState(null);

  const totalBayar = dataPesanan.hargaPerHari * dataPesanan.durasi;
  const totalFormatted = `Rp ${totalBayar.toLocaleString('id-ID')}`;

  const handleSalinTeks = (teks, bankKey) => {
    if (!teks) return;
    navigator.clipboard
      .writeText(teks)
      .then(() => {
        setCopiedBank(bankKey);
        setTimeout(() => setCopiedBank(null), 1500);
      })
      .catch((err) => console.error('Gagal menyalin:', err));
  };

  // Simpan Transaksi (Aktif atau Pending) lalu arahkan ke 9.InfoPenyewaan (/info-penyewaan)
  const prosesTransaksi = (statusPesanan) => {
    const info = getInfoMotor(dataPesanan.motor);
    const platList = ['AB', 'XY', 'JK', 'F'];
    const isAktif = statusPesanan === 'Aktif';
    const idTransaksi =
      dataPesanan.idTransaksi || `RYK-${Math.floor(100000 + Math.random() * 900000)}`;

    const transaksiBaru = {
      motor: dataPesanan.motor,
      durasi: dataPesanan.durasi,
      hargaPerHari: dataPesanan.hargaPerHari,
      foto: dataPesanan.foto || info.img,
      logo: dataPesanan.logo || info.logo,
      idTransaksi,
      platNomor:
        dataPesanan.platNomor ||
        `N ${Math.floor(1000 + Math.random() * 9000)} ${
          platList[Math.floor(Math.random() * platList.length)]
        }`,
      tanggalMulai: dataPesanan.tanggalMulai,
      tanggalSelesai: dataPesanan.tanggalSelesai,
      jamMulai: dataPesanan.jamMulai,
      jamSelesai: dataPesanan.jamSelesai,
      lokasi: dataPesanan.lokasi,
      status: statusPesanan,
      sedangVerifikasi: isAktif,
      waktuSewa: new Date().toISOString(),
    };

    const listSewa = getListPenyewaan();
    const idxExist = listSewa.findIndex((item) => item.idTransaksi === idTransaksi);
    if (idxExist !== -1) {
      listSewa[idxExist] = transaksiBaru;
    } else {
      listSewa.unshift(transaksiBaru);
    }
    localStorage.setItem('ryokou_penyewaan_aktif', JSON.stringify(listSewa));

    // Tandai 1 unit sebagai "Disewa" di Dashboard & Katalog
    if (!dataPesanan.dariPending) {
      const unitDisewa = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];
      unitDisewa.push({
        nama: dataPesanan.motor,
        foto: dataPesanan.foto || info.img,
      });
      localStorage.setItem('ryokou_active_rentals', JSON.stringify(unitDisewa));
      window.dispatchEvent(new Event('rentalUpdated'));
    }

    // Kirim notifikasi sesuai status pembayaran
    if (isAktif) {
      tambahNotifikasi({
        judul: 'Pembayaran Sewa Berhasil',
        pesan: `Pembayaran ${totalFormatted} untuk ${dataPesanan.motor} (${idTransaksi}) telah diterima. Unit sedang diverifikasi.`,
        kategori: 'pembayaran',
        badgeText: 'Sewa Aktif',
        badgeType: 'aktif',
        iconType: 'success',
        actionLabel: 'Lihat Info Penyewaan →',
        actionLink: '/info-penyewaan',
      });
    } else {
      tambahNotifikasi({
        judul: 'Pesanan Dibuat (Menunggu Pembayaran)',
        pesan: `Pesanan ${dataPesanan.motor} (${idTransaksi}) sebesar ${totalFormatted} menunggu penyelesaian pembayaran.`,
        kategori: 'pembayaran',
        badgeText: 'Menunggu Pembayaran',
        badgeType: 'pending',
        iconType: 'warning',
        actionLabel: 'Selesaikan Pembayaran →',
        actionLink: '/info-penyewaan',
      });
    }

    localStorage.removeItem('ryokou_draft_pesanan');
    navigate('/info-penyewaan');
  };

  // Batalkan Pesanan -> Hapus Card Spesifik & Pulihkan Status Unit
  const handleBatalkanPesanan = () => {
    const listSewa = getListPenyewaan();
    const adaPending = Boolean(dataPesanan.dariPending || listSewa.length > 0);

    if (dataPesanan.idTransaksi) {
      const sisaSewa = listSewa.filter((item) => item.idTransaksi !== dataPesanan.idTransaksi);
      if (sisaSewa.length > 0) {
        localStorage.setItem('ryokou_penyewaan_aktif', JSON.stringify(sisaSewa));
      } else {
        localStorage.removeItem('ryokou_penyewaan_aktif');
      }
    }

    if (dataPesanan.motor) {
      const unitDisewa = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];
      const idx = unitDisewa.findIndex((u) => u.nama === dataPesanan.motor);
      if (idx !== -1) {
        unitDisewa.splice(idx, 1);
        localStorage.setItem('ryokou_active_rentals', JSON.stringify(unitDisewa));
        window.dispatchEvent(new Event('rentalUpdated'));
      }

      tambahNotifikasi({
        judul: 'Pesanan Sewa Dibatalkan',
        pesan: `Pesanan sewa untuk unit ${dataPesanan.motor}${
          dataPesanan.idTransaksi ? ` (${dataPesanan.idTransaksi})` : ''
        } telah dibatalkan.`,
        kategori: 'pembayaran',
        badgeText: 'Dibatalkan',
        badgeType: 'info',
        iconType: 'warning',
        actionLabel: 'Cari Unit Lain →',
        actionLink: '/katalog',
      });
    }

    localStorage.removeItem('ryokou_draft_pesanan');
    navigate(adaPending ? '/info-penyewaan' : '/katalog');
  };

  return (
    <div className="pembayaran-wrapper">
      {/* Bar Atas Halaman Pembayaran: Judul & Tombol Tunda Pembayaran */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h5 className="fw-bold mb-0" style={{ color: '#104652' }}>
          Pembayaran Rental Motor
        </h5>
        <button
          type="button"
          onClick={() => prosesTransaksi('Pending (Belum Dibayar)')}
          className="btn btn-white bg-white border rounded-pill px-3 py-1 shadow-sm d-flex align-items-center gap-2 small fw-semibold"
          title="Tunda Pesanan (Pending)"
        >
          <img src="/assets/icon-tunda-pembayaran.svg" width="16" alt="Tunda Pesanan" />
          <span className="text-dark">Bayar Nanti</span>
        </button>
      </div>

      <div className="row g-4">
        {/* Kolom Kiri: Syarat & Dokumen Jaminan */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <h5 className="fw-bold mb-3" style={{ color: '#104652' }}>
              Syarat & Dokumen Jaminan
            </h5>
            <p className="text-muted small mb-4">
              Mohon siapkan dokumen fisik berikut saat pengambilan motor di titik pertemuan.
            </p>

            <div className="d-flex flex-column gap-3">
              <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 border">
                <div
                  className="bg-white p-2 rounded-2 border shadow-sm text-center"
                  style={{ minWidth: '60px' }}
                >
                  <span className="fw-bold fs-5" style={{ color: '#104652' }}>
                    1
                  </span>
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-dark">Kartu Identitas (KTP Asli)</h6>
                  <small className="text-secondary">
                    Wajib KTP asli milik penyewa untuk validasi dan jaminan selama masa rental.
                  </small>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 border">
                <div
                  className="bg-white p-2 rounded-2 border shadow-sm text-center"
                  style={{ minWidth: '60px' }}
                >
                  <span className="fw-bold fs-5" style={{ color: '#104652' }}>
                    2
                  </span>
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-dark">Surat Izin Mengemudi (SIM C Asli)</h6>
                  <small className="text-secondary">
                    Wajib menunjukkan SIM C aktif yang sah untuk kelayakan berkendara.
                  </small>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 border">
                <div
                  className="bg-white p-2 rounded-2 border shadow-sm text-center"
                  style={{ minWidth: '60px' }}
                >
                  <span className="fw-bold fs-5" style={{ color: '#104652' }}>
                    3
                  </span>
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-dark">Identitas Pendukung Lainnya</h6>
                  <small className="text-secondary">
                    Pilih salah satu: KTM (Kartu Mahasiswa), Paspor, atau NPWP asli.
                  </small>
                </div>
              </div>
            </div>

            <div
              className="alert alert-warning mt-4 mb-0 py-2 px-3 small border-0 rounded-3"
              style={{ backgroundColor: '#fff9e6', color: '#856404' }}
            >
              ⚠️ <strong>Catatan:</strong> Dokumen identitas (KTP/KTM) akan ditahan sementara oleh
              admin rental selama masa penyewaan berlangsung.
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Review Pesanan & Pembayaran */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h5 className="fw-bold mb-3" style={{ color: '#104652' }}>
              Review Pesanan & Bayar
            </h5>

            {/* Ringkasan Motor */}
            <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 mb-4 border">
              <img
                src={dataPesanan.foto}
                width="60"
                className="rounded-2 bg-white p-1 border object-fit-contain"
                alt={dataPesanan.motor}
              />
              <div>
                <strong className="d-block text-dark small">{dataPesanan.motor}</strong>
                <span className="text-muted d-block" style={{ fontSize: '0.75rem' }}>
                  Durasi: {dataPesanan.durasi} Hari
                </span>
                {dataPesanan.tanggalMulai && (
                  <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                    Jadwal: {dataPesanan.tanggalMulai}
                    {dataPesanan.jamMulai ? ` (${dataPesanan.jamMulai})` : ''}
                  </span>
                )}
                <strong className="d-block text-dark mt-1" style={{ fontSize: '0.9rem' }}>
                  {totalFormatted}
                </strong>
              </div>
            </div>

            {/* Pilihan Metode Pembayaran */}
            <label className="form-label small fw-semibold text-dark">
              Pilih Metode Pembayaran
            </label>
            <div className="row g-2 mb-3">
              <div className="col-6">
                <div
                  className={`card border rounded-3 p-3 text-center payment-card ${
                    metodeBayar === 'qris' ? 'active-pay' : ''
                  }`}
                  onClick={() => setMetodeBayar('qris')}
                  style={{ cursor: 'pointer' }}
                >
                  <strong className="small d-block text-dark mb-1">QRIS</strong>
                  <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                    Scan e-Wallet / m-Banking
                  </small>
                </div>
              </div>
              <div className="col-6">
                <div
                  className={`card border rounded-3 p-3 text-center payment-card ${
                    metodeBayar === 'transfer' ? 'active-pay' : ''
                  }`}
                  onClick={() => setMetodeBayar('transfer')}
                  style={{ cursor: 'pointer' }}
                >
                  <strong className="small d-block text-dark mb-1">Transfer Bank</strong>
                  <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                    BCA / Mandiri
                  </small>
                </div>
              </div>
            </div>

            {/* Instruksi QRIS */}
            {metodeBayar === 'qris' ? (
              <div className="bg-light p-3 rounded-3 text-center mb-4 border">
                <p className="small text-muted mb-2">Scan QR Code di bawah ini:</p>
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=RyokouQrisPaymentDummy"
                  width="110"
                  className="rounded-2 bg-white p-1 border shadow-sm mb-2"
                  alt="QRIS"
                />
                <small className="d-block text-muted" style={{ fontSize: '0.7rem' }}>
                  Mendukung GoPay, OVO, Dana, ShopeePay
                </small>
              </div>
            ) : (
              /* Instruksi Transfer Bank */
              <div className="bg-light p-3 rounded-3 mb-4 border">
                <p className="small text-muted mb-2">Nomor Virtual Account:</p>

                <div className="bg-white p-2 rounded-2 border d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-bold">
                    BCA: <span>{vaNumbers.bca}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-light border p-1 rounded-2 shadow-sm d-flex align-items-center justify-content-center"
                    onClick={() => handleSalinTeks(vaNumbers.bca, 'bca')}
                    title="Salin Kode"
                    style={{ width: '28px', height: '28px' }}
                  >
                    <img
                      src={
                        copiedBank === 'bca'
                          ? '/assets/icon-centang-salin.svg'
                          : '/assets/icon-klip-salin.svg'
                      }
                      width="14"
                      alt="Salin"
                    />
                  </button>
                </div>

                <div className="bg-white p-2 rounded-2 border d-flex justify-content-between align-items-center">
                  <span className="small fw-bold">
                    Mandiri: <span>{vaNumbers.mandiri}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-light border p-1 rounded-2 shadow-sm d-flex align-items-center justify-content-center"
                    onClick={() => handleSalinTeks(vaNumbers.mandiri, 'mandiri')}
                    title="Salin Kode"
                    style={{ width: '28px', height: '28px' }}
                  >
                    <img
                      src={
                        copiedBank === 'mandiri'
                          ? '/assets/icon-centang-salin.svg'
                          : '/assets/icon-klip-salin.svg'
                      }
                      width="14"
                      alt="Salin"
                    />
                  </button>
                </div>
              </div>
            )}

            {/* Total Pembayaran */}
            <div className="d-flex justify-content-between align-items-center mb-3 p-3 bg-light rounded-3 border">
              <span className="small text-secondary fw-semibold">Total Pembayaran:</span>
              <h5 className="fw-bold text-dark mb-0">{totalFormatted}</h5>
            </div>

            {/* Tombol Aksi */}
            <div className="d-flex flex-column gap-2">
              <button
                type="button"
                onClick={() => prosesTransaksi('Aktif')}
                className="btn btn-selesaikan-bayar w-100 py-2 text-white fw-semibold rounded-3 shadow-sm"
              >
                Konfirmasi & Selesaikan Pembayaran
              </button>
              <button
                type="button"
                onClick={handleBatalkanPesanan}
                className="btn btn-outline-danger w-100 py-2 fw-semibold rounded-3 shadow-sm"
                style={{ fontSize: '0.9rem' }}
              >
                Batalkan Pesanan
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}