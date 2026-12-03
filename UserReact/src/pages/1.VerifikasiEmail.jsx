import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './1.VerifikasiEmail.css';

export default function VerifikasiEmail() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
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
      setPesanError('Email belum terdaftar! Silakan periksa kembali email Anda.');
      return;
    }

    // Simpan email yang akan di-reset dan set alur OTP lupa password
    localStorage.setItem('emailReset', akunDitemukan.email);
    localStorage.setItem('emailPengguna', akunDitemukan.email);
    sessionStorage.setItem('otpFlow', 'lupa-password');
    localStorage.setItem('tujuanSetelahOtp', '/verifikasi-password');

    navigate('/otp');
  };

  return (
    <div className="verifikasi-email-wrapper d-flex align-items-center justify-content-center py-4">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card auth-card">
              <div className="row g-0">
                {/* Kolom Form Verifikasi (Di HP turun ke bawah, di Laptop di kiri) */}
                <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-center order-2 order-md-1">
                  <h4 className="fw-bold mb-2">Verifikasi Email Anda</h4>
                  <p className="text-muted small mb-4">
                    Masukkan email terdaftar untuk reset password.
                  </p>

                  {pesanError && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
                      {pesanError}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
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

                    <button type="submit" className="btn btn-dark-custom w-100 mb-3">
                      Konfirmasi
                    </button>

                    <div className="text-center small">
                      <p className="mb-0">
                        Kalau tidak jadi, silahkan kembali ke halaman{' '}
                        <Link to="/login" className="link-blue">
                          login
                        </Link>
                      </p>
                    </div>
                  </form>
                </div>

                {/* Kolom Banner Selamat Datang (Di HP naik ke ATAS, di Laptop di kanan) */}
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