import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motors, lokasiPertemuan } from '../data/motors';
import './13.DetailProduk.css';

function formatTanggalLokal(dateObj) {
  const tahun = dateObj.getFullYear();
  const bulan = String(dateObj.getMonth() + 1).padStart(2, '0');
  const tanggal = String(dateObj.getDate()).padStart(2, '0');
  return `${tahun}-${bulan}-${tanggal}`;
}

function getBatasTanggalBulanIni(sekarang = new Date()) {
  const besok = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate() + 1);
  let akhirBulan = new Date(sekarang.getFullYear(), sekarang.getMonth() + 1, 0);

  // Jika hari ini adalah tanggal terakhir bulan ini, geser batas ke akhir bulan berikutnya
  if (besok > akhirBulan) {
    akhirBulan = new Date(besok.getFullYear(), besok.getMonth() + 1, 0);
  }

  return {
    min: formatTanggalLokal(besok),
    max: formatTanggalLokal(akhirBulan),
  };
}

function tambahHariKeTanggal(tglStr, jumlahHari) {
  if (!tglStr) return '';
  const [y, m, d] = tglStr.split('-').map(Number);
  const hasil = new Date(y, m - 1, d + jumlahHari);
  return formatTanggalLokal(hasil);
}

function getUrlPinGoogleMaps(lokasi) {
  if (lokasi?.lat && lokasi?.lng) {
    return `https://www.google.com/maps/search/?api=1&query=${lokasi.lat},${lokasi.lng}`;
  }
  if (lokasi?.mapsUrl && lokasi.mapsUrl.includes('query=')) {
    return lokasi.mapsUrl;
  }
  const kataKunci = [lokasi?.nama, lokasi?.alamat, lokasi?.kota].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(kataKunci)}`;
}

export default function DetailProduk() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Cari data motor berdasarkan ID di URL & pastikan harga BeAT Deluxe Hitam = 83.000
  const rawMotor = motors.find((item) => item.id === id) || motors[0];
  const motor =
    rawMotor?.id === 'beat-deluxe-hitam' ||
    `${rawMotor?.nama || ''} ${rawMotor?.varian || ''}`
      .toLowerCase()
      .includes('beat deluxe hitam')
      ? { ...rawMotor, harga: 83000 }
      : rawMotor;

  // State tab Deskripsi / Spesifikasi
  const [activeTab, setActiveTab] = useState('deskripsi');

  // Batas tanggal pengambilan otomatis terupdate saat hari/bulan berganti
  const [batasTanggal, setBatasTanggal] = useState(() => getBatasTanggalBulanIni(new Date()));

  // State form pemesanan (wajib isi dari kiri ke kanan)
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [jamMulai, setJamMulai] = useState('');
  const [jamSelesai, setJamSelesai] = useState('');
  const [jumlahHari, setJumlahHari] = useState('1');
  const [lokasi, setLokasi] = useState(lokasiPertemuan[0]);
  const [pesanError, setPesanError] = useState('');

  const durasiValid = Math.min(30, Math.max(1, parseInt(jumlahHari, 10) || 1));

  // Pantau pergantian hari & bulan secara otomatis
  useEffect(() => {
    const cekPembaruanTanggal = () => {
      const batasTerbaru = getBatasTanggalBulanIni(new Date());
      setBatasTanggal((prev) =>
        prev.min !== batasTerbaru.min || prev.max !== batasTerbaru.max ? batasTerbaru : prev
      );
    };

    const interval = setInterval(cekPembaruanTanggal, 30000);
    window.addEventListener('focus', cekPembaruanTanggal);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', cekPembaruanTanggal);
    };
  }, []);

  // Reset tanggal pilihan jika melewati batas saat hari/bulan berganti
  useEffect(() => {
    if (tanggalMulai && (tanggalMulai < batasTanggal.min || tanggalMulai > batasTanggal.max)) {
      setTanggalMulai('');
      setTanggalSelesai('');
    }
  }, [batasTanggal, tanggalMulai]);

  // Handler Tanggal Pengambilan Kiri
  const handleTanggalMulaiChange = (e) => {
    let nilai = e.target.value;
    setPesanError('');

    if (!nilai) {
      setTanggalMulai('');
      setTanggalSelesai('');
      return;
    }

    if (nilai < batasTanggal.min) nilai = batasTanggal.min;
    if (nilai > batasTanggal.max) nilai = batasTanggal.max;

    setTanggalMulai(nilai);
    setTanggalSelesai(tambahHariKeTanggal(nilai, durasiValid));
  };

  // Handler Tanggal Pengembalian Kanan (hanya aktif setelah kiri terisi)
  const handleTanggalSelesaiChange = (e) => {
    if (!tanggalMulai) return;
    let nilai = e.target.value;
    setPesanError('');

    if (!nilai) {
      setTanggalSelesai('');
      return;
    }

    const batasMaxSelesai = tambahHariKeTanggal(tanggalMulai, 30);
    if (nilai < tanggalMulai) nilai = tanggalMulai;
    if (nilai > batasMaxSelesai) nilai = batasMaxSelesai;

    setTanggalSelesai(nilai);

    const [y1, m1, d1] = tanggalMulai.split('-').map(Number);
    const [y2, m2, d2] = nilai.split('-').map(Number);
    const selisihHari = Math.round(
      (new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000
    );
    const hariTerhitung = Math.min(30, Math.max(1, selisihHari || 1));
    setJumlahHari(String(hariTerhitung));
  };

  // Handler Jam Pertemuan Kiri
  const handleJamMulaiChange = (e) => {
    const nilai = e.target.value;
    setPesanError('');

    if (!nilai) {
      setJamMulai('');
      setJamSelesai('');
      return;
    }

    setJamMulai(nilai);
    if (jamSelesai && tanggalMulai && tanggalSelesai === tanggalMulai && jamSelesai < nilai) {
      setJamSelesai(nilai);
    }
  };

  // Handler Jam Pertemuan Kanan (hanya aktif setelah kiri terisi)
  const handleJamSelesaiChange = (e) => {
    if (!jamMulai) return;
    let nilai = e.target.value;
    setPesanError('');

    if (nilai && tanggalMulai && tanggalSelesai === tanggalMulai && nilai < jamMulai) {
      nilai = jamMulai;
    }
    setJamSelesai(nilai);
  };

  // Kontrol Tekan & Tahan (Press & Hold) untuk tombol − dan +
  const holdTimeoutRef = useRef(null);
  const holdIntervalRef = useRef(null);

  const ubahJumlahHari = (delta) => {
    setJumlahHari((prev) => {
      const saatIni = Math.min(30, Math.max(1, parseInt(prev, 10) || 1));
      const hasilBaru = Math.min(30, Math.max(1, saatIni + delta));
      if (tanggalMulai) {
        setTanggalSelesai(tambahHariKeTanggal(tanggalMulai, hasilBaru));
      }
      return String(hasilBaru);
    });
  };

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

  const startHold = (delta) => {
    stopHold();
    ubahJumlahHari(delta);
    holdTimeoutRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(() => {
        ubahJumlahHari(delta);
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
  }, [tanggalMulai]);

  // Handler Ketik Manual Jumlah Hari (Hanya Angka & Auto-Lock Maksimal 30)
  const handleInputHariChange = (e) => {
    const hanyaAngka = e.target.value.replace(/[^0-9]/g, '');

    if (hanyaAngka === '') {
      setJumlahHari('');
      return;
    }

    const angka = parseInt(hanyaAngka, 10);
    if (angka > 30) {
      setJumlahHari('30');
      if (tanggalMulai) setTanggalSelesai(tambahHariKeTanggal(tanggalMulai, 30));
    } else if (angka === 0) {
      setJumlahHari('1');
      if (tanggalMulai) setTanggalSelesai(tambahHariKeTanggal(tanggalMulai, 1));
    } else {
      setJumlahHari(String(angka));
      if (tanggalMulai) setTanggalSelesai(tambahHariKeTanggal(tanggalMulai, angka));
    }
  };

  const handleInputHariBlur = () => {
    const nilaiFinal = durasiValid;
    setJumlahHari(String(nilaiFinal));
    if (tanggalMulai) {
      setTanggalSelesai(tambahHariKeTanggal(tanggalMulai, nilaiFinal));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPesanError('');

    if (!tanggalMulai || !tanggalSelesai) {
      setPesanError('Silakan isi Tanggal Pengambilan dari kolom sebelah kiri terlebih dahulu.');
      return;
    }

    if (!jamMulai || !jamSelesai) {
      setPesanError('Silakan isi Jam Pertemuan dari kolom sebelah kiri terlebih dahulu.');
      return;
    }

    navigate('/pembayaran', {
      state: {
        motor,
        tanggalMulai,
        tanggalSelesai,
        jamMulai,
        jamSelesai,
        jumlahHari: durasiValid,
        lokasi,
        totalHarga: motor.harga * durasiValid,
      },
    });
  };

  return (
    <>
      <div className="row g-4">
        {/* Kolom Kiri: Gambar, Deskripsi, & Spesifikasi */}
        <div className="col-lg-7 ps-md-0">
          <div className="box-gambar-motor shadow-sm mb-3">
            <img
              src={motor.gambar}
              className="gambar-motor-lebar img-fluid"
              alt={`${motor.nama} ${motor.varian}`}
            />
          </div>

          <h4 className="fw-bold mb-0 mt-3">{motor.nama}</h4>
          <small className="text-muted d-block mb-3">{motor.subtitle}</small>

          {/* Tab Navigasi */}
          <div className="d-flex gap-4 border-bottom mb-3">
            <span
              className={`tab-deskripsi pb-2 ${activeTab === 'deskripsi' ? 'active' : ''}`}
              onClick={() => setActiveTab('deskripsi')}
              style={{ cursor: 'pointer' }}
            >
              Deskripsi
            </span>
            <span
              className={`tab-deskripsi pb-2 ${activeTab === 'spesifikasi' ? 'active' : ''}`}
              onClick={() => setActiveTab('spesifikasi')}
              style={{ cursor: 'pointer' }}
            >
              Spesifikasi
            </span>
          </div>

          {/* Konten Tab 1: Deskripsi */}
          {activeTab === 'deskripsi' && (
            <div>
              <p className="text-secondary small mb-3">{motor.deskripsi}</p>
              <ul className="list-unstyled d-flex flex-column gap-2 text-secondary small">
                {motor.keunggulan.map((item, index) => (
                  <li key={index} className="d-flex align-items-center gap-2">
                    <img src={item.icon} width="18" alt="icon" />
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Konten Tab 2: Spesifikasi */}
          {activeTab === 'spesifikasi' && (
            <div className="row g-3 text-secondary small">
              {motor.spesifikasi.map((spec, index) => (
                <div key={index} className="col-6 d-flex align-items-start gap-2">
                  <img src={spec.icon} width="20" className="mt-1 flex-shrink-0" alt={spec.label} />
                  <div>
                    <small className="d-block text-muted">{spec.label}</small>
                    <strong>{spec.value}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kolom Kanan: Form Pemesanan */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <small className="text-muted">Mulai dari</small>
            <h3 className="fw-bold text-dark mb-4">
              Rp {motor.harga.toLocaleString('id-ID')}{' '}
              <span className="fs-6 text-muted fw-normal">/ Hari</span>
            </h3>

            {pesanError && (
              <div className="alert alert-warning py-2 px-3 small rounded-3 mb-3" role="alert">
                {pesanError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Tanggal Pengambilan (Wajib Kiri dulu, min Besok s/d Akhir Bulan Ini) */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Tanggal Pengambilan</label>
                <div className="d-flex gap-2 align-items-center">
                  <input
                    type="date"
                    className="form-control bg-light border-0 small"
                    min={batasTanggal.min}
                    max={batasTanggal.max}
                    value={tanggalMulai}
                    onChange={handleTanggalMulaiChange}
                    required
                  />
                  <span className="text-muted">s/d</span>
                  <input
                    type="date"
                    className="form-control bg-light border-0 small"
                    min={tanggalMulai || batasTanggal.min}
                    max={tanggalMulai ? tambahHariKeTanggal(tanggalMulai, 30) : batasTanggal.max}
                    value={tanggalSelesai}
                    disabled={!tanggalMulai}
                    onChange={handleTanggalSelesaiChange}
                    required
                  />
                </div>
              </div>

              {/* Jam Pertemuan (Wajib Kiri dulu, baru Kanan terbuka) */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Jam Pertemuan</label>
                <div className="d-flex gap-2 align-items-center">
                  <input
                    type="time"
                    className="form-control bg-light border-0 small"
                    value={jamMulai}
                    onChange={handleJamMulaiChange}
                    required
                  />
                  <span className="text-muted">s/d</span>
                  <input
                    type="time"
                    className="form-control bg-light border-0 small"
                    min={tanggalMulai && tanggalSelesai === tanggalMulai ? jamMulai : undefined}
                    value={jamSelesai}
                    disabled={!jamMulai}
                    onChange={handleJamSelesaiChange}
                    required
                  />
                </div>
              </div>

              {/* Jumlah Hari Peminjaman (1 - 30, Press & Hold, Ketik Angka Saja, Auto-Lock 30) */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Jumlah Hari Peminjaman</label>
                <div className="input-group">
                  <button
                    className="btn btn-outline-secondary border-0 bg-light"
                    type="button"
                    disabled={durasiValid <= 1}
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
                    className="form-control text-center bg-light border-0 fw-bold"
                    value={jumlahHari}
                    onChange={handleInputHariChange}
                    onBlur={handleInputHariBlur}
                  />
                  <button
                    className="btn btn-outline-secondary border-0 bg-light"
                    type="button"
                    disabled={durasiValid >= 30}
                    onPointerDown={(e) => {
                      if (e.button === 0 || e.pointerType === 'touch') startHold(1);
                    }}
                    onPointerLeave={stopHold}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Lokasi Pertemuan */}
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label small fw-semibold mb-0">Lokasi Pertemuan</label>
                  <a
                    href={getUrlPinGoogleMaps(lokasi)}
                    target="_blank"
                    rel="noreferrer"
                    className="small text-decoration-none"
                  >
                    Lihat di Peta
                  </a>
                </div>
                <div
                  className="d-flex align-items-center justify-content-between gap-2 bg-light p-2 rounded-3 border"
                  data-bs-toggle="modal"
                  data-bs-target="#modalPilihLokasi"
                  style={{ cursor: 'pointer' }}
                >
                  <div className="lh-1">
                    <strong className="d-block small text-dark">{lokasi.kota}</strong>
                    <small className="text-muted">{lokasi.nama}</small>
                  </div>
                  <span className="badge bg-white text-dark border shadow-sm px-2 py-1" style={{ fontSize: '0.7rem' }}>
                    Pilih
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-sewa w-100 py-2 text-white fw-semibold rounded-3 shadow-sm"
              >
                Sewa Sekarang
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Modal Pilih Lokasi */}
      <div
        className="modal fade"
        id="modalPilihLokasi"
        tabIndex="-1"
        aria-labelledby="modalPilihLokasiLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-sm">
          <div className="modal-content border-0 shadow-lg rounded-4 p-2">
            <div className="modal-header border-bottom-0 pb-1">
              <h6 className="modal-title fw-bold fs-6 mb-0" id="modalPilihLokasiLabel" style={{ color: '#104652' }}>
                Pilih Titik Pertemuan
              </h6>
              <button type="button" className="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body pt-1">
              <div className="list-group list-group-flush gap-1">
                {lokasiPertemuan.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    data-bs-dismiss="modal"
                    className="list-group-item list-group-item-action border rounded-3 p-2 text-start small"
                    onClick={() => setLokasi(item)}
                  >
                    <strong>{item.nama}</strong>
                    <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>
                      {item.alamat}
                    </small>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}