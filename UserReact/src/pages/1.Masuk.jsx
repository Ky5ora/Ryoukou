import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { tambahNotifikasi } from '../utils/notifikasiHelper';
import './1.Masuk.css';

export default function Masuk() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showSandi, setShowSandi] = useState(false);
  const [imgEyeError, setImgEyeError] = useState(false);
  const [pesanError, setPesanError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setPesanError('');

    const inputEmail = email.trim();
    const daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
    const akunDitemukan = daftarAkun.find(
      (akun) => akun.email?.toLowerCase() === inputEmail.toLowerCase()
    );

    if (!akunDitemukan) {
      setPesanError('Email belum terdaftar! Silakan buat akun terlebih dahulu.');
      return;
    }

    if (akunDitemukan.password !== password) {
      setPesanError('Password salah! Silakan coba lagi.');
      return;
    }

    // Simpan sementara untuk verifikasi OTP login
    sessionStorage.setItem('pendingLoginUser', JSON.stringify(akunDitemukan));
    sessionStorage.setItem('otpFlow', 'login');
    localStorage.setItem('emailPengguna', akunDitemukan.email);
    localStorage.setItem('tujuanSetelahOtp', '/dashboard');

    // Catat notifikasi aktivitas login
    tambahNotifikasi({
      judul: 'Login Akun Berhasil',
      pesan: `Halo ${akunDitemukan.nama || akunDitemukan.email}, aktivitas masuk ke akun RYOKOU Rental Motor berhasil diverifikasi.`,
      kategori: 'akun',
      badgeText: 'Keamanan Akun',
      badgeType: 'info',
      iconType: 'neutral',
      actionLabel: 'Lihat Profil →',
      actionLink: '/profil',
    });

    navigate('/otp');
  };

  return (
    <div className="auth-page-wrapper d-flex align-items-center justify-content-center py-4">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card auth-card">
              <div className="row g-0">
                {/* Kolom Form Login */}
                <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-center order-2 order-md-1">
                  <h3 className="fw-bold mb-1">Masuk</h3>
                  <p className="text-muted small mb-4">Gunakan akun Rental anda.</p>

                  {pesanError && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
                      {pesanError}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold small">Email</label>
                      <input
                        type="email"
                        className="form-control form-control-custom"
                        placeholder="contoh123@gmail.com"
                        maxLength={50}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-semibold small">Password</label>
                      <div className="password-container">
                        <input
                          type={showSandi ? 'text' : 'password'}
                          className="form-control form-control-custom"
                          placeholder="•••••"
                          minLength={6}
                          maxLength={30}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="toggle-password"
                          onClick={() => setShowSandi(!showSandi)}
                          aria-label="Toggle Password"
                        >
                          {!imgEyeError ? (
                            <img
                              src={
                                showSandi
                                  ? '/assets/icon-mata-tertutup.svg'
                                  : '/assets/icon-mata-terbuka.svg'
                              }
                              width="20"
                              height="20"
                              alt="Toggle Password"
                              onError={() => setImgEyeError(true)}
                            />
                          ) : showSandi ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2">
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                            </svg>
                          ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="#111827">
                              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    <button type="submit" className="btn btn-dark-custom w-100 mb-3">
                      LOGIN SEKARANG
                    </button>

                    <div className="text-center small">
                      <p className="mb-1">
                        Lupa password?{' '}
                        <Link to="/verifikasi-email" className="link-blue">
                          klik disini
                        </Link>
                      </p>
                      <p className="mb-0">
                        Belum punya akun?{' '}
                        <Link to="/daftar" className="link-blue">
                          klik disini
                        </Link>
                      </p>
                    </div>
                  </form>
                </div>

                {/* Kolom Banner Samping */}
                <div className="col-md-6 hero-section order-1 order-md-2">
                  <div className="hero-shape-1"></div>
                  <div className="hero-shape-2"></div>
                  <h4 className="fw-bold text-white mb-2 mb-md-4">Selamat Datang!</h4>
                  <h1 className="display-6 display-md-5 fw-bold text-white">Rental Motor</h1>
                  <h1 className="display-6 display-md-5 fw-bold" style={{ color: '#F6D057' }}>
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