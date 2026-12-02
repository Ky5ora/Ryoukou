import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './3.MasukkanOTP.css';

function generateRandomOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function MasukkanOTP() {
  const navigate = useNavigate();
  const [currentOtp, setCurrentOtp] = useState(() => generateRandomOtp());
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [toastKey, setToastKey] = useState(0);
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Hitung jumlah kotak terisi berurutan untuk mengunci kotak berikutnya
  const filledCount = otpValues.filter((val) => val.length === 1).length;

  const handleChange = (index, e) => {
    const val = e.target.value.replace(/[^0-9]/g, '').slice(-1);
    const updated = [...otpValues];
    updated[index] = val;
    setOtpValues(updated);

    if (val && index < 5) {
      requestAnimationFrame(() => {
        inputRefs.current[index + 1]?.focus();
      });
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
        requestAnimationFrame(() => {
          inputRefs.current[index - 1]?.focus();
        });
      }
    }
  };

  const handleClick = (index) => {
    const firstEmpty = otpValues.findIndex((val) => val === '');
    if (firstEmpty !== -1 && firstEmpty < index) {
      inputRefs.current[firstEmpty]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasteData)) {
      setOtpValues(pasteData.split(''));
      requestAnimationFrame(() => {
        inputRefs.current[5]?.focus();
      });
    }
  };

  const handleResend = (e) => {
    e.preventDefault();
    setCurrentOtp(generateRandomOtp());
    setOtpValues(['', '', '', '', '', '']);
    setToastKey((prev) => prev + 1);
    requestAnimationFrame(() => {
      inputRefs.current[0]?.focus();
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const enteredOtp = otpValues.join('');

    if (enteredOtp === currentOtp) {
      const tujuan = localStorage.getItem('tujuanSetelahOtp') || '/dashboard';
      localStorage.removeItem('tujuanSetelahOtp');
      navigate(tujuan);
    } else {
      alert('Kode OTP salah! Silakan cek kembali kode di pojok kanan atas.');
      setOtpValues(['', '', '', '', '', '']);
      requestAnimationFrame(() => {
        inputRefs.current[0]?.focus();
      });
    }
  };

  return (
    <div className="otp-auth-wrapper">
      {/* Floating OTP Toast di pojok kanan atas */}
      <div
        key={toastKey}
        className={`otp-toast-card shadow ${toastKey > 0 ? 'toast-animate-down' : ''}`}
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
                {/* Kolom Form OTP Universal */}
                <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-center order-2 order-md-1">
                  <h4 className="fw-bold mb-2">Verifikasi OTP</h4>
                  <p className="text-muted small mb-4">
                    Masukkan 6 digit kode verifikasi yang terkirim ke akun Anda.
                  </p>

                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label className="form-label fw-semibold small d-block mb-3">
                        Kode OTP (6 Digit)
                      </label>

                      <div className="otp-inputs-container d-flex justify-content-between gap-2 mb-2">
                        {otpValues.map((digit, index) => (
                          <input
                            key={index}
                            ref={(el) => (inputRefs.current[index] = el)}
                            type="text"
                            className="form-control form-control-custom otp-box text-center fw-bold fs-4"
                            maxLength={1}
                            pattern="[0-9]"
                            inputMode="numeric"
                            value={digit}
                            disabled={index > filledCount}
                            onChange={(e) => handleChange(index, e)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            onClick={() => handleClick(index)}
                            onPaste={handlePaste}
                            required
                            autoComplete="off"
                          />
                        ))}
                      </div>
                    </div>

                    <button type="submit" className="btn btn-dark-custom w-100 mb-3">
                      Verifikasi Sekarang
                    </button>

                    <div className="text-center small">
                      <p className="mb-0">
                        Tidak menerima kode?{' '}
                        <a href="#resend" onClick={handleResend} className="link-blue">
                          Kirim Ulang
                        </a>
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