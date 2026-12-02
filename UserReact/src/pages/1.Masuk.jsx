import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './1.Masuk.css';

export default function Masuk() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    const inputEmail = email.trim();
    const daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
    const akunDitemukan = daftarAkun.find((akun) => akun.email === inputEmail);

    if (!akunDitemukan) {
      alert('Email belum terdaftar! Silakan buat akun terlebih dahulu.');
      navigate('/daftar');
      return;
    }

    if (akunDitemukan.password !== password) {
      alert('Password salah! Silakan coba lagi.');
      return;
    }

    // Simpan sesi pengguna & tujuan setelah verifikasi OTP
    localStorage.setItem('namaPengguna', akunDitemukan.username);
    localStorage.setItem('tujuanSetelahOtp', '/dashboard');

    navigate('/otp');
  };

  return (
    <div className="auth-wrapper">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card auth-card">
              <div className="row g-0">
                {/* Kolom Form Login */}
                <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-center order-2 order-md-1">
                  <h3 className="fw-bold mb-1">Masuk</h3>
                  <p className="text-muted small mb-4">Gunakan akun Rental anda.</p>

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
                          type={showPassword ? 'text' : 'password'}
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
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          <img
                            src={
                              showPassword
                                ? '/assets/icon-mata-tertutup.svg'
                                : '/assets/icon-mata-terbuka.svg'
                            }
                            width="20"
                            height="20"
                            alt="Toggle Password"
                          />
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
                  <h1 className="display-6 display-md-5 fw-bold text-body-primary">Ryokou</h1>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}