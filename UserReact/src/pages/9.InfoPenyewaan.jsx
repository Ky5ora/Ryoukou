import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { tambahNotifikasi } from '../utils/notifikasiHelper';
import './9.InfoPenyewaan.css';

// Master Data 6 Produk Motor (Nama file gambar & logo asli dipertahankan)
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

function getListPenyewaanFromStorage() {
  try {
    const raw = JSON.parse(localStorage.getItem('ryokou_penyewaan_aktif'));
    if (!raw) return [];
    const list = Array.isArray(raw) ? raw : [raw];
    let adaPerubahan = false;

    const normalized = list.map((item) => {
      if (!item.status?.toLowerCase().includes('pending') && !item.sedangVerifikasi && !item.waktuAkhirSewa) {
        const durasi = Number(item.durasi) || 1;
        adaPerubahan = true;
        return {
          ...item,
          waktuAktifMulai: item.waktuAktifMulai || Date.now(),
          waktuAkhirSewa: Date.now() + durasi * 86400000,
        };
      }
      return item;
    });

    if (adaPerubahan) {
      localStorage.setItem('ryokou_penyewaan_aktif', JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    return [];
  }
}

function simpanListPenyewaanKeStorage(list) {
  if (list.length > 0) {
    localStorage.setItem('ryokou_penyewaan_aktif', JSON.stringify(list));
  } else {
    localStorage.removeItem('ryokou_penyewaan_aktif');
  }
}

function bebaskanUnitKatalog(namaMotor) {
  try {
    const unitDisewa = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];
    const idx = unitDisewa.findIndex((u) => u.nama === namaMotor);
    if (idx !== -1) {
      unitDisewa.splice(idx, 1);
      localStorage.setItem('ryokou_active_rentals', JSON.stringify(unitDisewa));
      window.dispatchEvent(new Event('rentalUpdated'));
    }
  } catch (err) {
    console.error(err);
  }
}

export default function InfoPenyewaan() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const keywordPencarian = (outletContext.searchQuery || '').toLowerCase().trim();

  const [listSewa, setListSewa] = useState(() => getListPenyewaanFromStorage());
  const [nowTimestamp, setNowTimestamp] = useState(() => Date.now());
  const [sisaVerifikasi, setSisaVerifikasi] = useState({});
  const notifiedVerifRef = useRef(new Set());

  // State Modal Rincian
  const [modalRincianItem, setModalRincianItem] = useState(null);

  // State Modal Perpanjang & Konfirmasi Perpanjang
  const [indexPerpanjangAktif, setIndexPerpanjangAktif] = useState(null);
  const [inputHariPerpanjang, setInputHariPerpanjang] = useState('1');
  const [loadingKalkulasi, setLoadingKalkulasi] = useState(false);
  const [showModalKonfirmasiPerpanjang, setShowModalKonfirmasiPerpanjang] = useState(false);

  // State Modal & Proses Pengembalian Motor
  const [indexKonfirmasiKembali, setIndexKonfirmasiKembali] = useState(null);
  const [motorSedangDikembalikan, setMotorSedangDikembalikan] = useState(null);

  const hariPerpanjangValid = Math.min(30, Math.max(1, parseInt(inputHariPerpanjang, 10) || 1));

  // Timer Real-Time 1 Detik untuk Countdown Sisa Waktu Sewa
  useEffect(() => {
    const interval = setInterval(() => {
      setNowTimestamp(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Inisialisasi & Countdown Verifikasi Pembayaran 10 Detik
  useEffect(() => {
    const adaVerifikasi = listSewa.some((item) => item.sedangVerifikasi);
    if (!adaVerifikasi) return;

    setSisaVerifikasi((prev) => {
      const updated = { ...prev };
      listSewa.forEach((item, idx) => {
        if (item.sedangVerifikasi && updated[idx] === undefined) {
          updated[idx] = 10;
        }
      });
      return updated;
    });

    const timerVerif = setInterval(() => {
      setSisaVerifikasi((prev) => {
        const next = { ...prev };
        let adaYangSelesai = false;

        Object.keys(next).forEach((key) => {
          if (next[key] > 1) {
            next[key] -= 1;
          } else {
            delete next[key];
            adaYangSelesai = true;
          }
        });

        if (adaYangSelesai) {
          setListSewa((currentList) => {
            const updatedList = currentList.map((item, idx) => {
              if (item.sedangVerifikasi) {
                const durasi = Number(item.durasi) || 1;
                const unikKey = `${item.idTransaksi || idx}-${item.motor}`;
                if (!notifiedVerifRef.current.has(unikKey)) {
                  notifiedVerifRef.current.add(unikKey);
                  tambahNotifikasi({
                    judul: 'Penyewaan Motor Aktif',
                    pesan: `Verifikasi selesai! Unit ${item.motor} (${item.idTransaksi || 'RYK-AKTIF'}) kini aktif disewa selama ${durasi} hari.`,
                    kategori: 'sewa',
                    badgeText: 'Sewa Aktif',
                    badgeType: 'aktif',
                    iconType: 'success',
                    actionLabel: 'Lihat Unit Aktif →',
                    actionLink: '/info-penyewaan',
                  });
                }
                return {
                  ...item,
                  sedangVerifikasi: false,
                  waktuAktifMulai: Date.now(),
                  waktuAkhirSewa: Date.now() + durasi * 86400000,
                };
              }
              return item;
            });
            simpanListPenyewaanKeStorage(updatedList);
            return updatedList;
          });
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(timerVerif);
  }, [listSewa]);

  // Format Sisa Waktu Real-Time
  const formatSisaWaktu = (waktuAkhir) => {
    const akhir = Number(waktuAkhir) || nowTimestamp;
    const totalDetik = Math.floor(Math.max(0, akhir - nowTimestamp) / 1000);
    const hari = Math.floor(totalDetik / 86400);
    const jam = Math.floor((totalDetik % 86400) / 3600);
    const menit = Math.floor((totalDetik % 3600) / 60);
    const detik = totalDetik % 60;
    return `${hari} Hari, ${jam} Jam, ${menit} Menit, ${detik} Detik`;
  };

  // Cek Detail Pembayaran (Status Pending)
  const handleCekDetailPembayaran = (item) => {
    localStorage.setItem('ryokou_draft_pesanan', JSON.stringify({ ...item, dariPending: true }));
    navigate('/pembayaran');
  };

  // Buka Modal Perpanjang
  const bukaModalPerpanjang = (idx) => {
    setIndexPerpanjangAktif(idx);
    setInputHariPerpanjang('1');
    setLoadingKalkulasi(true);
    setTimeout(() => setLoadingKalkulasi(false), 200);
  };

  // Efek loading singkat saat angka hari perpanjang berubah
  const picuLoadingKalkulasi = () => {
    setLoadingKalkulasi(true);
    setTimeout(() => setLoadingKalkulasi(false), 180);
  };

  // Tekan & Tahan (Press & Hold) tombol - dan + di Modal Perpanjang
  const holdTimeoutRef = useRef(null);
  const holdIntervalRef = useRef(null);

  const stopHold = () => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  const ubahHariPerpanjang = (delta) => {
    setInputHariPerpanjang((prev) => {
      const saatIni = Math.min(30, Math.max(1, parseInt(prev, 10) || 1));
      const hasil = Math.min(30, Math.max(1, saatIni + delta));
      return String(hasil);
    });
    picuLoadingKalkulasi();
  };

  const startHold = (delta) => {
    stopHold();
    ubahHariPerpanjang(delta);
    holdTimeoutRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(() => {
        ubahHariPerpanjang(delta);
      }, 95);
    }, 350);
  };

  useEffect(() => {
    window.addEventListener('pointerup', stopHold);
    window.addEventListener('pointercancel', stopHold);
    return () => {
      stopHold();
      window.removeEventListener('pointerup', stopHold);
      window.removeEventListener('pointercancel', stopHold);
    };
  }, []);

  const handleInputHariPerpanjangChange = (e) => {
    const hanyaAngka = e.target.value.replace(/[^0-9]/g, '');
    if (hanyaAngka === '') {
      setInputHariPerpanjang('');
      return;
    }
    const angka = parseInt(hanyaAngka, 10);
    if (angka > 30) {
      setInputHariPerpanjang('30');
    } else if (angka === 0) {
      setInputHariPerpanjang('1');
    } else {
      setInputHariPerpanjang(String(angka));
    }
    picuLoadingKalkulasi();
  };

  const handleInputHariPerpanjangBlur = () => {
    setInputHariPerpanjang(String(hariPerpanjangValid));
  };

  // Arahkan Perpanjang Sewa ke Halaman 10.Pembayaran
  const handleEksekusiPerpanjang = () => {
    if (indexPerpanjangAktif === null) return;

    const targetMotor = listSewa[indexPerpanjangAktif];
    if (!targetMotor) return;

    const info = getInfoMotor(targetMotor.motor);
    const hargaPerHari = Number(targetMotor.hargaPerHari) || info.harga;
    const biayaTambahan = hariPerpanjangValid * hargaPerHari;
    const batasLama = Number(targetMotor.waktuAkhirSewa) || Date.now();
    const batasBaru = batasLama + hariPerpanjangValid * 86400000;

    const draftPerpanjangan = {
      ...targetMotor,
      isPerpanjangan: true,
      dariPerpanjang: true,
      dariPending: false,
      tipeTransaksi: 'perpanjangan',
      indexSewaAktif: indexPerpanjangAktif,
      idTransaksiAsal: targetMotor.idTransaksi || '',
      idTransaksi: `RYK-EXT-${Date.now().toString().slice(-6)}`,
      motor: targetMotor.motor,
      foto: targetMotor.foto || info.img,
      logo: targetMotor.logo || info.logo,
      platNomor: targetMotor.platNomor || 'N 4521 AB',
      durasi: hariPerpanjangValid,
      tambahanHari: hariPerpanjangValid,
      durasiSebelumnya: Number(targetMotor.durasi) || 1,
      hargaPerHari,
      totalBiaya: biayaTambahan,
      waktuAkhirSewaLama: batasLama,
      waktuAkhirSewaBaru: batasBaru,
      status: 'Menunggu Pembayaran Perpanjangan',
    };

    localStorage.setItem('ryokou_draft_pesanan', JSON.stringify(draftPerpanjangan));
    setShowModalKonfirmasiPerpanjang(false);
    setIndexPerpanjangAktif(null);
    navigate('/pembayaran');
  };

  // Eksekusi Kembalikan Motor (10 Detik Verifikasi -> Pindah ke Riwayat)
  const handleEksekusiKembalikan = () => {
    if (indexKonfirmasiKembali === null) return;
    const idx = indexKonfirmasiKembali;
    const item = listSewa[idx];
    setIndexKonfirmasiKembali(null);

    if (!item) return;
    setMotorSedangDikembalikan(item.motor);

    setTimeout(() => {
      const info = getInfoMotor(item.motor);
      const riwayat = JSON.parse(localStorage.getItem('ryokou_riwayat_aktivitas')) || [];
      riwayat.unshift({
        nama: item.motor,
        img: item.foto || info.img,
        plat: item.platNomor || 'N 4521 AB',
        noTransaksi: item.idTransaksi || 'RYK-SELESAI',
        durasiHari: item.durasi || 1,
        hargaPerHari: item.hargaPerHari || info.harga,
        statusRiwayat: 'Selesai (Dikembalikan)',
        tanggalSelesaiSewa: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      });

      localStorage.setItem('ryokou_riwayat_aktivitas', JSON.stringify(riwayat));
      bebaskanUnitKatalog(item.motor);

      tambahNotifikasi({
        judul: 'Pengembalian Unit Selesai',
        pesan: `Terima kasih! Unit ${item.motor} (${item.idTransaksi || 'RYK-SELESAI'}) telah dikembalikan dan tercatat di Riwayat Aktivitas.`,
        kategori: 'sewa',
        badgeText: 'Selesai',
        badgeType: 'info',
        iconType: 'success',
        actionLabel: 'Lihat Riwayat Aktivitas →',
        actionLink: '/riwayat-aktivitas',
      });

      const sisaList = listSewa.filter((_, i) => i !== idx);
      setListSewa(sisaList);
      simpanListPenyewaanKeStorage(sisaList);
      setMotorSedangDikembalikan(null);

      navigate('/riwayat-aktivitas');
    }, 10000);
  };

  // Data untuk Modal Perpanjang
  const itemPerpanjang = indexPerpanjangAktif !== null ? listSewa[indexPerpanjangAktif] : null;
  const infoPerpanjang = itemPerpanjang ? getInfoMotor(itemPerpanjang.motor) : null;
  const biayaTambahanPerpanjang = itemPerpanjang
    ? hariPerpanjangValid * (Number(itemPerpanjang.hargaPerHari) || infoPerpanjang.harga)
    : 0;
  const batasLamaDate = itemPerpanjang
    ? new Date(itemPerpanjang.waktuAkhirSewa || Date.now())
    : new Date();
  const batasBaruDate = new Date(batasLamaDate.getTime() + hariPerpanjangValid * 86400000);
  const formatTanggalWaktu = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };

  // Data untuk Modal Rincian
  const infoRincian = modalRincianItem ? getInfoMotor(modalRincianItem.motor) : null;
  const durasiRincian = modalRincianItem ? Number(modalRincianItem.durasi) || 1 : 1;
  const totalRincian = modalRincianItem
    ? durasiRincian * (Number(modalRincianItem.hargaPerHari) || infoRincian.harga)
    : 0;

  // Filter Pencarian Dinamis
  const listTampil = listSewa
    .map((item, originalIdx) => ({ item, originalIdx }))
    .filter(({ item }) =>
      !keywordPencarian ? true : (item.motor || '').toLowerCase().includes(keywordPencarian)
    );

  return (
    <div className="info-penyewaan-wrapper px-2">
      <h5 className="fw-bold mb-4">Unit yang Disewa</h5>

      <div className="row g-4">
        {motorSedangDikembalikan ? (
          <div className="col-12">
            <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
              <div
                className="spinner-border mx-auto mb-3"
                role="status"
                style={{ color: '#104652', width: '3rem', height: '3rem' }}
              ></div>
              <h5 className="fw-bold text-dark">Memproses Pengembalian Unit...</h5>
              <p className="text-muted small mb-0">
                Tim Ryokou sedang memverifikasi kondisi <strong>{motorSedangDikembalikan}</strong>.
                Mohon tunggu sebentar...
              </p>
            </div>
          </div>
        ) : listTampil.length === 0 ? (
          <div className="col-12">
            <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
              <div className="mb-3">
                <img src="/assets/icon-kalender.svg" width="50" className="opacity-25" alt="Kosong" />
              </div>
              <h6 className="fw-bold text-dark mb-1">Belum Ada Unit yang Disewa</h6>
              <p className="text-muted small mb-3">
                Kamu belum memiliki penyewaan motor aktif atau tertunda saat ini. Yuk pilih motor
                impianmu di katalog!
              </p>
              <div>
                <Link
                  to="/katalog"
                  className="btn btn-sm text-white rounded-pill fw-semibold px-4 py-2"
                  style={{ backgroundColor: '#104652' }}
                >
                  Lihat Katalog Motor
                </Link>
              </div>
            </div>
          </div>
        ) : (
          listTampil.map(({ item, originalIdx }) => {
            const info = getInfoMotor(item.motor);
            const durasi = Number(item.durasi) || 1;
            const hargaPerHari = Number(item.hargaPerHari) || info.harga;
            const totalBiaya = durasi * hargaPerHari;
            const imgMotor = item.foto || info.img;
            const logoMotor = item.logo || info.logo;

            // KONDISI A: BELUM DIBAYAR (PENDING)
            if (item.status && item.status.toLowerCase().includes('pending')) {
              return (
                <div key={originalIdx} className="col-xl-6 item-motor">
                  <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white h-100">
                    <div
                      className="badge bg-warning text-dark py-2 rounded-3 mb-3 fw-semibold w-100 text-center"
                      style={{ fontSize: '0.8rem' }}
                    >
                      Belum Dibayar (Menunggu Pembayaran)
                    </div>
                    <div className="row align-items-center">
                      <div className="col-md-5 text-center position-relative mb-3 mb-md-0 border-end-md pe-md-3">
                        <img
                          src={logoMotor}
                          alt="Logo"
                          height="20"
                          className="position-absolute top-0 start-0 d-none d-md-block"
                        />
                        <img
                          src={imgMotor}
                          className="img-fluid my-3"
                          style={{ maxHeight: '130px' }}
                          alt="Motor"
                        />
                        <h6 className="fw-bold text-dark mb-0 nama-motor">{item.motor}</h6>
                      </div>
                      <div className="col-md-7 ps-md-3">
                        <div
                          className="row g-2 text-center small mb-3 border-top border-bottom py-2"
                          style={{ fontSize: '0.75rem' }}
                        >
                          <div className="col-6">
                            <span className="text-muted d-block">No. Transaksi</span>
                            <strong className="text-dark">
                              {item.idTransaksi || 'RYK-PENDING'}
                            </strong>
                            <span className="text-muted d-block mt-1">Total Tagihan</span>
                            <strong style={{ color: '#104652' }}>
                              Rp {totalBiaya.toLocaleString('id-ID')}
                            </strong>
                          </div>
                          <div className="col-6">
                            <span className="text-muted d-block">Durasi Sewa</span>
                            <strong className="text-dark">{durasi} Hari</strong>
                            <span className="text-muted d-block mt-1">Status</span>
                            <strong className="text-warning">Belum Dibayar</strong>
                          </div>
                        </div>
                        <p className="text-muted text-center mb-3" style={{ fontSize: '0.74rem' }}>
                          Selesaikan pembayaran atau batalkan pesanan melalui halaman detail
                          pembayaran.
                        </p>
                        <div className="d-grid">
                          <button
                            type="button"
                            onClick={() => handleCekDetailPembayaran(item)}
                            className="btn btn-sm text-white rounded-pill fw-semibold py-2"
                            style={{ backgroundColor: '#104652' }}
                          >
                            Cek Detail Pembayaran →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            // KONDISI B: PROSES VERIFIKASI 10 DETIK
            if (item.sedangVerifikasi) {
              const detikTersisa = sisaVerifikasi[originalIdx] ?? 10;
              return (
                <div key={originalIdx} className="col-xl-6 item-motor">
                  <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 text-center bg-white h-100 d-flex flex-column justify-content-center">
                    <div
                      className="spinner-border mx-auto mb-3"
                      role="status"
                      style={{ color: '#104652', width: '2.8rem', height: '2.8rem' }}
                    ></div>
                    <h6 className="fw-bold text-dark">Memverifikasi Pembayaran...</h6>
                    <p className="text-muted small mb-2">
                      Menyiapkan unit <strong>{item.motor}</strong> dan mengaktifkan timer sewa.
                    </p>
                    <div className="badge bg-warning text-dark mx-auto px-3 py-2 rounded-pill fw-semibold">
                      Aktif dalam {detikTersisa} detik...
                    </div>
                  </div>
                </div>
              );
            }

            // KONDISI C: SEWA AKTIF DENGAN TIMER REAL-TIME
            const jamMulaiStr =
              new Date(item.waktuAktifMulai || Date.now()).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }) + ' WIB';

            return (
              <div key={originalIdx} className="col-xl-6 item-motor">
                <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white h-100">
                  <div
                    className="badge text-white py-2 rounded-3 mb-3 fw-semibold w-100 text-center"
                    style={{ fontSize: '0.8rem', backgroundColor: '#0E8388' }}
                  >
                    Sewa Aktif (Sedang Berjalan)
                  </div>
                  <div className="row align-items-center">
                    <div className="col-md-5 text-center position-relative mb-3 mb-md-0 border-end-md pe-md-3">
                      <img
                        src={logoMotor}
                        alt="Logo"
                        height="20"
                        className="position-absolute top-0 start-0 d-none d-md-block"
                      />
                      <img
                        src={imgMotor}
                        className="img-fluid my-3"
                        style={{ maxHeight: '130px' }}
                        alt="Motor"
                      />
                      <h6 className="fw-bold text-dark mb-1 nama-motor">{item.motor}</h6>
                      <span className="badge bg-light text-dark border">
                        {item.platNomor || 'N 4521 AB'}
                      </span>
                    </div>
                    <div className="col-md-7 ps-md-3">
                      <div
                        className="row g-2 text-center small mb-3 border-top border-bottom py-2"
                        style={{ fontSize: '0.75rem' }}
                      >
                        <div className="col-6">
                          <span className="text-muted d-block">Mulai Sewa</span>
                          <strong className="text-dark">Hari Ini</strong>
                          <span className="text-muted d-block mt-1">Jam Mulai</span>
                          <strong className="text-dark">{jamMulaiStr}</strong>
                        </div>
                        <div className="col-6">
                          <span className="text-muted d-block">Durasi Sewa</span>
                          <strong className="text-dark">{durasi} Hari</strong>
                          <span className="text-muted d-block mt-1">Status</span>
                          <strong className="text-success">Aktif</strong>
                        </div>
                      </div>
                      <div className="text-center fw-bold small text-dark mb-3">
                        Sisa Waktu:{' '}
                        <span className="text-danger">{formatSisaWaktu(item.waktuAkhirSewa)}</span>
                      </div>
                      <div className="d-flex gap-2 mb-2">
                        <button
                          type="button"
                          onClick={() => setModalRincianItem(item)}
                          className="btn btn-sm text-white w-50 rounded-pill fw-semibold"
                          style={{ backgroundColor: '#104652' }}
                        >
                          Rincian
                        </button>
                        <button
                          type="button"
                          onClick={() => bukaModalPerpanjang(originalIdx)}
                          className="btn btn-sm btn-outline-secondary w-50 rounded-pill fw-semibold"
                        >
                          Perpanjang
                        </button>
                      </div>
                      <div className="d-grid">
                        <button
                          type="button"
                          onClick={() => setIndexKonfirmasiKembali(originalIdx)}
                          className="btn btn-sm btn-outline-danger rounded-pill fw-semibold py-1"
                        >
                          Kembalikan Motor
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: RINCIAN SEWA */}
      {modalRincianItem && infoRincian && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setModalRincianItem(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-3">
              <div className="modal-header border-0 pb-0">
                <h5 className="fw-bold text-dark">Rincian Sewa Unit</h5>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setModalRincianItem(null)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-2 pb-3">
                <div className="text-center mb-3">
                  <img
                    src={modalRincianItem.foto || infoRincian.img}
                    className="img-fluid"
                    style={{ maxHeight: '100px' }}
                    alt="Motor"
                  />
                  <h6 className="fw-bold text-dark mt-2 mb-0">{modalRincianItem.motor}</h6>
                  <small className="text-muted">Sewa Aktif (Sedang Berjalan)</small>
                </div>
                <div className="bg-light p-3 rounded-3 small mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Nomor Transaksi:</span>
                    <strong className="text-dark">
                      {modalRincianItem.idTransaksi || '#RYK-000000'}
                    </strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Plat Nomor:</span>
                    <strong className="text-dark">
                      {modalRincianItem.platNomor || 'N 4521 AB'}
                    </strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Tanggal Mulai:</span>
                    <strong className="text-dark">Hari Ini</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Durasi Sewa:</span>
                    <strong className="text-dark">{durasiRincian} Hari</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Fasilitas Termasuk:</span>
                    <strong className="text-dark">1 Helm Bersih + 1 Set Jas Hujan</strong>
                  </div>
                  <div className="d-flex justify-content-between border-top pt-2 mt-2">
                    <span className="text-muted">Total Biaya:</span>
                    <strong style={{ color: '#104652' }}>
                      Rp {totalRincian.toLocaleString('id-ID')}
                    </strong>
                  </div>
                </div>
                <div className="d-grid">
                  <button
                    type="button"
                    className="btn text-white rounded-pill fw-semibold py-2"
                    onClick={() => setModalRincianItem(null)}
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

      {/* MODAL: PERPANJANG SEWA */}
      {itemPerpanjang && !showModalKonfirmasiPerpanjang && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setIndexPerpanjangAktif(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-3">
              <div className="modal-header border-0 pb-0">
                <h5 className="fw-bold text-dark">Perpanjang Durasi Sewa</h5>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIndexPerpanjangAktif(null)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-2 pb-3">
                <p className="text-muted small mb-3">
                  Atur tambahan durasi waktu untuk unit{' '}
                  <strong className="text-dark">{itemPerpanjang.motor}</strong> (Maks. 30 Hari):
                </p>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">
                    Jumlah Tambahan Hari
                  </label>
                  <div className="input-group">
                    <button
                      className="btn btn-outline-secondary px-3"
                      type="button"
                      disabled={hariPerpanjangValid <= 1}
                      onPointerDown={(e) => {
                        if (e.button === 0 || e.pointerType === 'touch') startHold(-1);
                      }}
                      onPointerLeave={stopHold}
                    >
                      −
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="form-control text-center fw-bold shadow-none no-spinner"
                      value={inputHariPerpanjang}
                      onChange={handleInputHariPerpanjangChange}
                      onBlur={handleInputHariPerpanjangBlur}
                    />
                    <button
                      className="btn btn-outline-secondary px-3"
                      type="button"
                      disabled={hariPerpanjangValid >= 30}
                      onPointerDown={(e) => {
                        if (e.button === 0 || e.pointerType === 'touch') startHold(1);
                      }}
                      onPointerLeave={stopHold}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="bg-light p-3 rounded-3 small mb-4 position-relative">
                  {loadingKalkulasi && (
                    <div
                      className="position-absolute top-0 start-0 w-100 h-100 bg-white bg-opacity-75 rounded-3 d-flex align-items-center justify-content-center"
                      style={{ zIndex: 5 }}
                    >
                      <div
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        style={{ color: '#104652' }}
                      ></div>
                      <span className="fw-semibold text-dark" style={{ fontSize: '0.8rem' }}>
                        Menghitung ulang...
                      </span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Batas Sewa Saat Ini:</span>
                    <span className="fw-semibold text-dark">
                      {batasLamaDate.toLocaleDateString('id-ID', formatTanggalWaktu)}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Estimasi Batas Baru:</span>
                    <span className="fw-semibold text-success">
                      {batasBaruDate.toLocaleDateString('id-ID', formatTanggalWaktu)}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between border-top pt-2 mt-2">
                    <span className="text-muted">Total Biaya Tambahan:</span>
                    <strong style={{ color: '#104652' }}>
                      Rp {biayaTambahanPerpanjang.toLocaleString('id-ID')}
                    </strong>
                  </div>
                </div>
                <div className="d-grid gap-2">
                  <button
                    type="button"
                    onClick={() => setShowModalKonfirmasiPerpanjang(true)}
                    className="btn text-white rounded-pill fw-semibold py-2"
                    style={{ backgroundColor: '#104652' }}
                  >
                    Konfirmasi Perpanjang
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill fw-semibold py-2"
                    onClick={() => setIndexPerpanjangAktif(null)}
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI PERPANJANG -> ARAHKAN KE PEMBAYARAN */}
      {itemPerpanjang && showModalKonfirmasiPerpanjang && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowModalKonfirmasiPerpanjang(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-4 text-center">
              <div className="modal-header border-0 pb-0 justify-content-end">
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setShowModalKonfirmasiPerpanjang(false)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-0 px-3 pb-3">
                <div className="mb-3">
                  <img
                    src="/assets/icon-peringatan.svg"
                    width="55"
                    alt="Peringatan"
                    className="mb-2"
                  />
                </div>
                <h5 className="fw-bold text-dark mb-2">Lanjut ke Pembayaran Perpanjangan?</h5>
                <p className="text-muted small mb-4">
                  Anda akan memperpanjang sewa{' '}
                  <strong className="text-dark">{itemPerpanjang.motor}</strong> selama{' '}
                  <span className="text-dark fw-bold">{hariPerpanjangValid} Hari</span> dengan biaya
                  tambahan{' '}
                  <span className="fw-bold" style={{ color: '#104652' }}>
                    Rp {biayaTambahanPerpanjang.toLocaleString('id-ID')}
                  </span>
                  . Silakan selesaikan pembayaran di halaman berikutnya.
                </p>
                <div className="d-grid gap-2">
                  <button
                    type="button"
                    onClick={handleEksekusiPerpanjang}
                    className="btn text-white rounded-pill fw-semibold py-2"
                    style={{ backgroundColor: '#104652' }}
                  >
                    Ya, Lanjut ke Pembayaran
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModalKonfirmasiPerpanjang(false)}
                    className="btn btn-outline-secondary rounded-pill fw-semibold py-2"
                  >
                    Kembali Ubah
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI KEMBALIKAN MOTOR */}
      {indexKonfirmasiKembali !== null && listSewa[indexKonfirmasiKembali] && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setIndexKonfirmasiKembali(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 p-4 text-center">
              <div className="modal-header border-0 pb-0 justify-content-end">
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIndexKonfirmasiKembali(null)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body pt-0 px-3 pb-3">
                <div className="mb-3">
                  <img
                    src="/assets/icon-peringatan.svg"
                    width="55"
                    alt="Peringatan"
                    className="mb-2"
                  />
                </div>
                <h5 className="fw-bold text-dark mb-2">Kembalikan Unit Motor?</h5>
                <p className="text-muted small mb-4">
                  Yakin ingin mengembalikan unit{' '}
                  <strong className="text-dark">{listSewa[indexKonfirmasiKembali].motor}</strong>{' '}
                  sekarang? Tim Ryokou akan memverifikasi unit selama 10 detik.
                </p>
                <div className="d-grid gap-2">
                  <button
                    type="button"
                    onClick={handleEksekusiKembalikan}
                    className="btn btn-danger rounded-pill fw-semibold py-2"
                  >
                    Ya, Kembalikan Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndexKonfirmasiKembali(null)}
                    className="btn btn-outline-secondary rounded-pill fw-semibold py-2"
                  >
                    Batal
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