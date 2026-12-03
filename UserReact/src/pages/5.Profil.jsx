import { useState } from 'react';
import './5.Profil.css';

export default function Profil() {
  const initialNama =
    localStorage.getItem('namaPengguna') ||
    localStorage.getItem('username') ||
    'RikyuuGanteng';
  const initialEmail =
    localStorage.getItem('emailPengguna') || 'rikyuu123@gmail.com';
  const initialTelepon =
    localStorage.getItem('teleponPengguna') || '081234567890';

  const [nama, setNama] = useState(initialNama);
  const [email, setEmail] = useState(initialEmail);
  const [telepon, setTelepon] = useState(initialTelepon);
  const [passwordBaru, setPasswordBaru] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pesanSukses, setPesanSukses] = useState('');

  const unitDisewa = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];

  const handleSimpan = (e) => {
    e.preventDefault();
    const namaBersih = nama.trim() || 'RikyuuGanteng';
    const emailBersih = email.trim() || 'rikyuu123@gmail.com';
    const teleponBersih = telepon.trim() || '081234567890';

    localStorage.setItem('namaPengguna', namaBersih);
    localStorage.setItem('username', namaBersih);
    localStorage.setItem('emailPengguna', emailBersih);
    localStorage.setItem('teleponPengguna', teleponBersih);

    if (passwordBaru.trim()) {
      localStorage.setItem('passwordPengguna', passwordBaru.trim());
      setPasswordBaru('');
    }

    setNama(namaBersih);
    setEmail(emailBersih);
    setTelepon(teleponBersih);
    setPesanSukses('Perubahan profil berhasil disimpan!');
    setTimeout(() => setPesanSukses(''), 3500);
  };

  return (
    <div className="profil-page">
      <h4 className="fw-bold mb-3 mb-md-4 text-dark" style={{ fontSize: '1.25rem' }}>
        Pengaturan Profil Pengguna
      </h4>

      {pesanSukses && (
        <div
          className="alert alert-success border-0 rounded-4 shadow-sm d-flex align-items-center justify-content-between py-2 px-3 mb-3"
          role="alert"
        >
          <span className="small fw-semibold">✓ {pesanSukses}</span>
          <button
            type="button"
            className="btn-close btn-sm shadow-none"
            aria-label="Close"
            onClick={() => setPesanSukses('')}
          />
        </div>
      )}

      <div className="row g-3 g-md-4 align-items-start">
        {/* Kartu Kiri: Ringkasan Akun Pengguna */}
        <div className="col-lg-4">
          <div className="profil-card text-center">
            <div className="profil-avatar-circle">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="#0F172A">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
            </div>

            <h5 className="fw-bold text-dark mb-1" style={{ fontSize: '1.08rem' }}>
              {nama || 'RikyuuGanteng'}
            </h5>
            <p className="text-muted mb-3" style={{ fontSize: '0.8rem' }}>
              {email || 'rikyuu123@gmail.com'}
            </p>

            <div className="badge-verified-pill">✓ Akun Terverifikasi</div>

            <div className="profil-meta-list d-flex flex-column gap-2">
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-semibold text-dark">Nomor Telepon:</span>
                <span>{telepon || '081234567890'}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-semibold text-dark">Status Anggota:</span>
                <span className="text-success fw-semibold">Member Aktif</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-semibold text-dark">Sewa Berjalan:</span>
                <span className="fw-semibold" style={{ color: '#104652' }}>
                  {unitDisewa.length} Unit
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Kartu Kanan: Formulir Edit Informasi & Keamanan Akun */}
        <div className="col-lg-8">
          <form className="profil-card" onSubmit={handleSimpan}>
            <h6 className="fw-bold text-dark mb-3" style={{ fontSize: '0.98rem' }}>
              Informasi Akun
            </h6>

            <div className="mb-3">
              <label className="form-label fw-semibold text-dark" style={{ fontSize: '0.82rem' }}>
                Nama Lengkap
              </label>
              <input
                type="text"
                className="form-control profil-input"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold text-dark" style={{ fontSize: '0.82rem' }}>
                Email
              </label>
              <input
                type="email"
                className="form-control profil-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold text-dark" style={{ fontSize: '0.82rem' }}>
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="tel"
                className="form-control profil-input"
                value={telepon}
                onChange={(e) => setTelepon(e.target.value)}
                required
              />
            </div>

            <h6 className="fw-bold text-dark mb-3 pt-1" style={{ fontSize: '0.98rem' }}>
              Keamanan Akun (Ganti Kata Sandi)
            </h6>

            <div className="mb-4">
              <label className="form-label fw-semibold text-dark" style={{ fontSize: '0.82rem' }}>
                Kata Sandi Baru
              </label>
              <div className="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control profil-input"
                  placeholder="Kosongkan jika tidak ingin mengubah sandi"
                  value={passwordBaru}
                  onChange={(e) => setPasswordBaru(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary border"
                  style={{
                    borderColor: '#E2E8F0',
                    backgroundColor: '#F8FAFC',
                    fontSize: '0.78rem',
                    borderRadius: '0 10px 10px 0',
                  }}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Sembunyikan' : 'Lihat'}
                </button>
              </div>
            </div>

            <div className="d-flex justify-content-end">
              <button type="submit" className="btn btn-simpan-profil">
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}