import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './1.VerifikasiPassword.css';

export default function VerifikasiPassword() {
  const navigate = useNavigate();

  const [passwordBaru, setPasswordBaru] = useState('');
  const [konfirmasiPassword, setKonfirmasiPassword] = useState('');
  const [showSandi1, setShowSandi1] = useState(false);
  const [showSandi2, setShowSandi2] = useState(false);
  const [imgEye1Error, setImgEye1Error] = useState(false);
  const [imgEye2Error, setImgEye2Error] = useState(false);
  const [pesanError, setPesanError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setPesanError('');

    if (passwordBaru !== konfirmasiPassword) {
      setPesanError('Konfirmasi password tidak cocok! Silakan periksa kembali.');
      return;
    }

    const emailReset = localStorage.getItem('emailReset');
    if (!emailReset) {
      setPesanError('Sesi reset password tidak ditemukan. Silakan ulangi verifikasi email.');
      return;
    }

    const daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
    let akunDitemukan = false;

    const databaseTerbaru = daftarAkun.map((akun) => {
      if (akun.email?.toLowerCase() === emailReset.toLowerCase()) {
        akunDitemukan = true;
        return { ...akun, password: passwordBaru };
      }
      return akun;
    });

    if (!akunDitemukan) {
      setPesanError('Akun tidak ditemukan di database! Silakan ulangi verifikasi email.');
      return;
    }

    localStorage.setItem('databaseAkun', JSON.stringify(databaseTerbaru));

    // Bersihkan session reset password
    localStorage.removeItem('emailReset');
    localStorage.removeItem('emailPengguna');
    localStorage.removeItem('tujuanSetelahOtp');
    sessionStorage.removeItem('otpFlow');

    navigate('/login');
  };

  const handleBatal = () => {
    localStorage.removeItem('emailReset');
    localStorage.removeItem('emailPengguna');
    localStorage.removeItem('tujuanSetelahOtp');
    sessionStorage.removeItem('otpFlow');
  };

  const renderEyeIcon = (isVisible, isImgError, onImgError) => {
    if (!isImgError) {
      return (
        <img
          src={isVisible ? '/assets/icon-mata-tertutup.svg' : '/assets/icon-mata-terbuka.svg'}
          width="20"
          height="20"
          alt="Toggle Password"
          onError={onImgError}
        />
      );
    }

    return isVisible ? (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    ) : (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#111827">
        <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
      </svg>
    );
  };

  return (
    <div className="verifikasi-password-wrapper d-flex align-items-center justify-content-center py-4">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card auth-card">
              <div className="row g-0">
                {/* Kolom Form (Di HP turun ke bawah, di Laptop di kiri) */}
                <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-center order-2 order-md-1">
                  <h4 className="fw-bold mb-4">
                    Silahkan Membuat
                    <br />
                    Password Baru Anda
                  </h4>

                  {pesanError && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
                      {pesanError}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold small">Buat Password:</label>
                      <div className="password-container">
                        <input
                          type={showSandi1 ? 'text' : 'password'}
                          className="form-control form-control-custom"
                          placeholder="••••••••"
                          minLength={8}
                          maxLength={30}
                          value={passwordBaru}
                          onChange={(e) => setPasswordBaru(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="toggle-password"
                          onClick={() => setShowSandi1(!showSandi1)}
                          aria-label="Toggle Password"
                        >
                          {renderEyeIcon(showSandi1, imgEye1Error, () => setImgEye1Error(true))}
                        </button>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-semibold small">Konfirmasi Password:</label>
                      <div className="password-container">
                        <input
                          type={showSandi2 ? 'text' : 'password'}
                          className="form-control form-control-custom"
                          placeholder="••••••••"
                          minLength={8}
                          maxLength={30}
                          value={konfirmasiPassword}
                          onChange={(e) => setKonfirmasiPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="toggle-password"
                          onClick={() => setShowSandi2(!showSandi2)}
                          aria-label="Toggle Confirm Password"
                        >
                          {renderEyeIcon(showSandi2, imgEye2Error, () => setImgEye2Error(true))}
                        </button>
                      </div>
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <button type="submit" className="btn btn-dark-custom w-100">
                          Simpan
                        </button>
                      </div>
                      <div className="col-6">
                        <Link
                          to="/verifikasi-email"
                          onClick={handleBatal}
                          className="btn btn-dark-custom w-100 text-center text-decoration-none"
                        >
                          Batal
                        </Link>
                      </div>
                    </div>
                  </form>
                </div>

                {/* Kolom Banner (Di HP naik ke atas, di Laptop di kanan) */}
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