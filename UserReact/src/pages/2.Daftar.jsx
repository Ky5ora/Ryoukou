import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './2.Daftar.css';

export default function Daftar() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    const inputUsername = username.trim();
    const inputEmail = email.trim();

    // Validasi kecocokan password
    if (password !== confirmPassword) {
      alert('Konfirmasi password tidak cocok!');
      return;
    }

    // Ambil database akun dari localStorage
    const daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];

    // Cek apakah email sudah pernah didaftarkan
    const akunSudahAda = daftarAkun.find((akun) => akun.email === inputEmail);
    if (akunSudahAda) {
      alert('Email ini sudah terdaftar! Silakan langsung login.');
      navigate('/login');
      return;
    }

    // Simpan akun baru ke database lokal
    daftarAkun.push({
      username: inputUsername,
      email: inputEmail,
      password: password,
    });

    localStorage.setItem('databaseAkun', JSON.stringify(daftarAkun));
    localStorage.setItem('namaPengguna', inputUsername);

    alert('Pendaftaran Berhasil! Silakan login.');
    navigate('/login');
  };

  return (
    <div className="auth-wrapper">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card auth-card">
              <div className="row g-0">
                {/* Kolom Form Daftar */}
                <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-center order-2 order-md-1">
                  <h3 className="fw-bold mb-1">Daftar</h3>
                  <p className="text-muted small mb-4">Silahkan Buat Akun</p>

                  <form onSubmit={handleSubmit}>
                    {/* Username */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold small">Username</label>
                      <input
                        type="text"
                        className="form-control form-control-custom"
                        placeholder="@contoh123"
                        minLength={3}
                        maxLength={25}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                      />
                    </div>

                    {/* Email */}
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

                    {/* Password */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold small">Password</label>
                      <div className="password-container">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="form-control form-control-custom"
                          placeholder="••••••••"
                          minLength={8}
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

                    {/* Confirm Password */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold small">Confirm Password</label>
                      <div className="password-container">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          className="form-control form-control-custom"
                          placeholder="••••••••"
                          minLength={8}
                          maxLength={30}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="toggle-password"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          <img
                            src={
                              showConfirmPassword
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
                      Daftar Sekarang
                    </button>

                    <div className="text-center small">
                      <p className="mb-0">
                        Klik kembali ke halaman{' '}
                        <Link to="/login" className="link-blue">
                          login
                        </Link>
                      </p>
                    </div>
                  </form>
                </div>

                {/* Kolom Banner Selamat Datang */}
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