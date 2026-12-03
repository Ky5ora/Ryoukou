import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './3.MasukkanOTP.css';

function generateRandomOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function MasukkanOTP() {
  const navigate = useNavigate();

  const [currentOtp, setCurrentOtp] = useState(() => generateRandomOtp());
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [pesanError, setPesanError] = useState('');
  const [toastAnimKey, setToastAnimKey] = useState(0);
  const inputRefs = useRef([]);

  const otpFlow = sessionStorage.getItem('otpFlow') || 'login';
  const targetKembali =
    otpFlow === 'daftar'
      ? '/daftar'
      : otpFlow === 'lupa-password'
      ? '/verifikasi-email'
      : '/login';

  const filledCount = otpValues.filter((val) => val.length === 1).length;

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleResend = (e) => {
    e.preventDefault();
    setCurrentOtp(generateRandomOtp());
    setOtpValues(['', '', '', '', '', '']);
    setPesanError('');
    setToastAnimKey((prev) => prev + 1);
    setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 0);
  };

  const handleKembaliClick = () => {
    if (otpFlow === 'daftar') {
      try {
        const pendingUser = JSON.parse(localStorage.getItem('ryokou_pending_user'));
        const emailPending = localStorage.getItem('emailPengguna') || pendingUser?.email;

        if (emailPending) {
          let daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
          daftarAkun = daftarAkun.filter(
            (akun) => akun.email?.toLowerCase() !== emailPending.toLowerCase()
          );
          localStorage.setItem('databaseAkun', JSON.stringify(daftarAkun));
        }
      } catch (err) {
        console.error(err);
      }
      localStorage.removeItem('ryokou_pending_user');
      localStorage.removeItem('emailPengguna');
      sessionStorage.removeItem('otpFlow');
    } else if (otpFlow === 'lupa-password') {
      localStorage.removeItem('emailReset');
      localStorage.removeItem('emailPengguna');
      localStorage.removeItem('tujuanSetelahOtp');
      sessionStorage.removeItem('otpFlow');
    }
  };

  const handleChange = (index, rawValue) => {
    const cleanDigit = rawValue.replace(/[^0-9]/g, '').slice(-1);
    const updated = [...otpValues];
    updated[index] = cleanDigit;
    setOtpValues(updated);
    setPesanError('');

    if (cleanDigit && index < 5) {
      setTimeout(() => {
        inputRefs.current[index + 1]?.focus();
      }, 0);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const updated = [...otpValues];

      if (updated[index] !== '') {
        updated[index] = '';
        setOtpValues(updated);
      } else if (index > 0) {
        updated[index - 1] = '';
        setOtpValues(updated);
        setTimeout(() => {
          inputRefs.current[index - 1]?.focus();
        }, 0);
      }
    }
  };

  const handleBoxClick = (index) => {
    for (let i = 0; i <= index; i++) {
      if (otpValues[i] === '' && i < index) {
        inputRefs.current[i]?.focus();
        break;
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasteData)) {
      setOtpValues(pasteData.split(''));
      setPesanError('');
      setTimeout(() => {
        inputRefs.current[5]?.focus();
      }, 0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const enteredOtp = otpValues.join('');

    if (enteredOtp !== currentOtp) {
      setPesanError('Kode OTP salah! Silakan cek kembali kode di pojok kanan atas.');
      setOtpValues(['', '', '', '', '', '']);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 0);
      return;
    }

    const tujuan = localStorage.getItem('tujuanSetelahOtp');
    localStorage.removeItem('tujuanSetelahOtp');

    if (otpFlow === 'daftar' || tujuan === '/form-data-diri') {
      navigate('/form-data-diri');
    } else if (otpFlow === 'lupa-password' || tujuan === '/verifikasi-password') {
      sessionStorage.removeItem('otpFlow');
      navigate('/verifikasi-password');
    } else {
      let pendingUser = {};
      let registeredUser = {};
      try {
        pendingUser = JSON.parse(sessionStorage.getItem('pendingLoginUser')) || {};
        registeredUser = JSON.parse(localStorage.getItem('ryokou_registered_user')) || {};
      } catch {
        pendingUser = {};
        registeredUser = {};
      }

      const finalName =
        registeredUser.nama ||
        pendingUser.nama ||
        pendingUser.username ||
        localStorage.getItem('pendingLoginName') ||
        'Rikyuu';

      localStorage.setItem('namaPengguna', finalName);
      localStorage.setItem('username', pendingUser.username || registeredUser.username || finalName);
      if (registeredUser.telepon) localStorage.setItem('teleponPengguna', registeredUser.telepon);
      if (registeredUser.alamat) localStorage.setItem('alamatPengguna', registeredUser.alamat);

      sessionStorage.removeItem('otpFlow');
      sessionStorage.removeItem('pendingLoginUser');
      localStorage.removeItem('pendingLoginName');
      window.dispatchEvent(new Event('authUpdated'));

      navigate('/dashboard');
    }
  };

  return (
    <div className="otp-page-wrapper d-flex align-items-center justify-content-center min-vh-100 py-4">
      <div
        key={toastAnimKey}
        className={`otp-toast-card shadow ${toastAnimKey > 0 ? 'toast-animate-down' : ''}`}
      >
        <div className="d-flex align-items-center justify-content-between mb-1">
          <span className="badge bg-info text-dark small fw-bold">Kode OTP (Demo)</span>
          <small className="text-muted" style={{ fontSize: '0.7rem' }}>
            Baru saja
          </small>
        </div>
        <p className="mb-1 small text-secondary">Kode OTP Anda:</p>
        <h3 className="fw-bold text-primary mb-0 tracking-widest">{currentOtp}</h3>
      </div>

      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card auth-card">
              <div className="row g-0">
                <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-center order-2 order-md-1">
                  <h4 className="fw-bold mb-2">Verifikasi OTP</h4>
                  <p className="text-muted small mb-4">
                    Masukkan 6 digit kode verifikasi yang terkirim ke akun Anda.
                  </p>

                  {pesanError && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
                      {pesanError}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label className="form-label fw-semibold small d-block mb-3">
                        Kode OTP (6 Digit)
                      </label>

                      <div className="otp-inputs-container d-flex justify-content-between gap-2 mb-2">
                        {otpValues.map((val, idx) => (
                          <input
                            key={idx}
                            ref={(el) => (inputRefs.current[idx] = el)}
                            type="text"
                            className="form-control form-control-custom otp-box text-center fw-bold fs-4"
                            maxLength={1}
                            pattern="[0-9]"
                            inputMode="numeric"
                            autoComplete="off"
                            required
                            disabled={idx > filledCount}
                            value={val}
                            onChange={(e) => handleChange(idx, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            onClick={() => handleBoxClick(idx)}
                            onPaste={handlePaste}
                          />
                        ))}
                      </div>
                    </div>

                    <button type="submit" className="btn btn-dark-custom w-100 mb-3">
                      Verifikasi Sekarang
                    </button>

                    <div className="text-center small">
                      <p className="mb-1">
                        Tidak menerima kode?{' '}
                        <a href="#resend" onClick={handleResend} className="link-blue">
                          Kirim Ulang
                        </a>
                      </p>
                      <p className="mb-0">
                        Kembali ke halaman{' '}
                        <Link to={targetKembali} onClick={handleKembaliClick} className="link-blue">
                          sebelumnya
                        </Link>
                      </p>
                    </div>
                  </form>
                </div>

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