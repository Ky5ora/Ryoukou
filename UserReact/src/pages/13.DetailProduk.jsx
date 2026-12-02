import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motors, lokasiPertemuan } from '../data/motors';
import './13.DetailProduk.css';

export default function DetailProduk() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Cari data motor berdasarkan ID di URL (default ke motor pertama jika tidak ketemu)
  const motor = motors.find((item) => item.id === id) || motors[0];

  // State tab Deskripsi / Spesifikasi
  const [activeTab, setActiveTab] = useState('deskripsi');

  // State form pemesanan
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [jamMulai, setJamMulai] = useState('09:00');
  const [jamSelesai, setJamSelesai] = useState('10:00');
  const [jumlahHari, setJumlahHari] = useState(1);
  const [lokasi, setLokasi] = useState(lokasiPertemuan[0]);

  const handleKurangHari = () => {
    setJumlahHari((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleTambahHari = () => {
    setJumlahHari((prev) => prev + 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/pembayaran', {
      state: {
        motor,
        tanggalMulai,
        tanggalSelesai,
        jamMulai,
        jamSelesai,
        jumlahHari,
        lokasi,
        totalHarga: motor.harga * jumlahHari,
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

            <form onSubmit={handleSubmit}>
              {/* Tanggal Pengambilan */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Tanggal Pengambilan</label>
                <div className="d-flex gap-2 align-items-center">
                  <input
                    type="date"
                    className="form-control bg-light border-0 small"
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                    required
                  />
                  <span className="text-muted">s/d</span>
                  <input
                    type="date"
                    className="form-control bg-light border-0 small"
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Jam Pertemuan */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Jam Pertemuan</label>
                <div className="d-flex gap-2 align-items-center">
                  <input
                    type="time"
                    className="form-control bg-light border-0 small"
                    value={jamMulai}
                    onChange={(e) => setJamMulai(e.target.value)}
                    required
                  />
                  <span className="text-muted">s/d</span>
                  <input
                    type="time"
                    className="form-control bg-light border-0 small"
                    value={jamSelesai}
                    onChange={(e) => setJamSelesai(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Jumlah Hari Peminjaman */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Jumlah Hari Peminjaman</label>
                <div className="input-group">
                  <button
                    className="btn btn-outline-secondary border-0 bg-light"
                    type="button"
                    onClick={handleKurangHari}
                  >
                    −
                  </button>
                  <input
                    type="text"
                    className="form-control text-center bg-light border-0 fw-bold"
                    value={jumlahHari}
                    readOnly
                  />
                  <button
                    className="btn btn-outline-secondary border-0 bg-light"
                    type="button"
                    onClick={handleTambahHari}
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
                    href={lokasi.mapsUrl}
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