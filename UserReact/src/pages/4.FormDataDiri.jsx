import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { tambahNotifikasi } from '../utils/notifikasiHelper';
import './4.FormDataDiri.css';

export default function FormDataDiri() {
  const navigate = useNavigate();

  const pendingUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('ryokou_pending_user')) || {};
    } catch {
      return {};
    }
  })();

  const [namaLengkap, setNamaLengkap] = useState(pendingUser.nama || '');
  const [noTelepon, setNoTelepon] = useState('');
  const [alamat, setAlamat] = useState('');
  const [namaFileIdentitas, setNamaFileIdentitas] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    const dataLengkapUser = {
      ...pendingUser,
      nama: namaLengkap.trim(),
      telepon: noTelepon.trim(),
      alamat: alamat.trim(),
      fotoIdentitas: namaFileIdentitas,
    };

    // Simpan profil lengkap ke databaseAkun & localStorage
    const daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
    const updatedAkun = daftarAkun.map((akun) =>
      akun.email?.toLowerCase() === pendingUser.email?.toLowerCase()
        ? { ...akun, ...dataLengkapUser }
        : akun
    );

    localStorage.setItem('databaseAkun', JSON.stringify(updatedAkun));
    localStorage.setItem('ryokou_registered_user', JSON.stringify(dataLengkapUser));
    localStorage.setItem('teleponPengguna', noTelepon.trim());
    localStorage.setItem('alamatPengguna', alamat.trim());

    // Catat notifikasi sambutan pendaftaran akun baru
    tambahNotifikasi({
      judul: 'Pendaftaran Akun Berhasil!',
      pesan: `Selamat bergabung, ${namaLengkap.trim()}! Data diri Anda telah tersimpan dan akun siap digunakan untuk menyewa motor.`,
      kategori: 'akun',
      badgeText: 'Akun Baru',
      badgeType: 'aktif',
      iconType: 'success',
      actionLabel: 'Jelajahi Katalog →',
      actionLink: '/katalog',
    });

    // Pastikan tetap belum login agar kembali ke halaman Login -> OTP dulu
    localStorage.removeItem('namaPengguna');
    localStorage.removeItem('username');
    sessionStorage.removeItem('otpFlow');

    navigate('/login');
  };

  return (
    <div className="datadiri-page-wrapper d-flex align-items-center justify-content-center py-4">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card auth-card">
              <div className="row g-0">
                {/* Kolom Form Data Diri (Di HP turun ke bawah, di Laptop tetap di kiri) */}
                <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-center order-2 order-md-1">
                  <h3 className="fw-bold mb-1">Data Diri</h3>
                  <p className="text-muted small mb-4">Silahkan Lengkapi Data Penyewa</p>

                  <form onSubmit={handleSubmit}>
                    {/* 1. Nama Lengkap */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold small">Nama Lengkap</label>
                      <input
                        type="text"
                        className="form-control form-control-custom"
                        placeholder="Nama sesuai KTP / KTM"
                        minLength={3}
                        maxLength={60}
                        value={namaLengkap}
                        onChange={(e) => setNamaLengkap(e.target.value)}
                        required
                      />
                    </div>

                    {/* 2. No. Telepon (Lebar penuh mengisi ruang kosong) */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold small">No. Telepon</label>
                      <input
                        type="tel"
                        className="form-control form-control-custom w-100"
                        placeholder="08123456789"
                        minLength={9}
                        maxLength={15}
                        value={noTelepon}
                        onChange={(e) => setNoTelepon(e.target.value)}
                        required
                      />
                    </div>

                    {/* 3. Alamat Lengkap */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold small">Alamat Lengkap</label>
                      <input
                        type="text"
                        className="form-control form-control-custom"
                        placeholder="Jalan, nomor rumah, kelurahan, kota"
                        maxLength={120}
                        value={alamat}
                        onChange={(e) => setAlamat(e.target.value)}
                        required
                      />
                    </div>

                    {/* 4. Foto Identitas (Opsional) */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold small">
                        Foto Identitas (Opsional)
                      </label>
                      <label className="datadiri-file-upload mb-0">
                        <span className="text-truncate pe-2">
                          {namaFileIdentitas || 'Pilih foto KTP / KTM / SIM C'}
                        </span>
                        <span className="link-blue flex-shrink-0">Pilih File</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="d-none"
                          onChange={(e) => setNamaFileIdentitas(e.target.files?.[0]?.name || '')}
                        />
                      </label>
                    </div>

                    <button type="submit" className="btn btn-dark-custom w-100 mb-3">
                      Simpan Data Diri
                    </button>

                    <div className="text-center small">
                      <p className="mb-0">
                        Sudah selesai? Kembali ke halaman{' '}
                        <Link to="/login" className="link-blue">
                          login
                        </Link>
                      </p>
                    </div>
                  </form>
                </div>

                {/* Kolom Banner Selamat Datang (Di HP naik ke ATAS, di Laptop tetap di kanan) */}
                <div className="col-md-6 hero-section order-1 order-md-2">
                  <div className="hero-shape-1"></div>
                  <div className="hero-shape-2"></div>
                  <h4 className="fw-bold text-white mb-2 mb-md-4">Selamat Datang!</h4>
                  <h1 className="display-6 display-md-5 fw-bold text-white">Rental Motor</h1>
                  <h1
                    className="display-6 display-md-5 fw-bold"
                    style={{ color: '#F6D057' }}
                  >
                    Ryokou
                  </h1>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}