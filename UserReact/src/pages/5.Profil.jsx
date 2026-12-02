import { useState } from 'react';
import './5.Profil.css';

export default function Profil() {
  // Ambil data awal dari localStorage
  const initialNama =
    localStorage.getItem('namaPengguna') ||
    localStorage.getItem('username') ||
    'Pengguna Ryokou';
  const initialEmail = localStorage.getItem('emailPengguna') || 'pembeli@ryokou.com';
  const initialTelp = localStorage.getItem('telpPengguna') || '081234567890';

  // State untuk input form
  const [namaLengkap, setNamaLengkap] = useState(initialNama);
  const [email, setEmail] = useState(initialEmail);
  const [telepon, setTelepon] = useState(initialTelp);
  const [passwordBaru, setPasswordBaru] = useState('');

  // State untuk tampilan kartu profil di sebelah kiri (terupdate saat disimpan)
  const [displayProfil, setDisplayProfil] = useState({
    nama: initialNama,
    email: initialEmail,
    telp: initialTelp,
  });

  // State untuk Floating Modal Sukses
  const [showModalSukses, setShowModalSukses] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Simpan ke localStorage agar tersinkron ke halaman lain
    localStorage.setItem('namaPengguna', namaLengkap);
    localStorage.setItem('emailPengguna', email);
    localStorage.setItem('telpPengguna', telepon);

    // Jika kata sandi baru diisi, perbarui juga di databaseAkun lokal (jika ada)
    if (passwordBaru.trim() !== '') {
      const daftarAkun = JSON.parse(localStorage.getItem('databaseAkun')) || [];
      const akunIndex = daftarAkun.findIndex(
        (akun) => akun.email === displayProfil.email || akun.username === displayProfil.nama
      );
      if (akunIndex !== -1) {
        daftarAkun[akunIndex].username = namaLengkap;
        daftarAkun[akunIndex].email = email;
        daftarAkun[akunIndex].password = passwordBaru;
        localStorage.setItem('databaseAkun', JSON.stringify(daftarAkun));
      }
      setPasswordBaru('');
    }

    // Update tampilan kartu profil secara langsung
    setDisplayProfil({
      nama: namaLengkap,
      email: email,
      telp: telepon,
    });

    // Tampilkan Floating Modal Sukses
    setShowModalSukses(true);
  };

  return (
    <div className="px-2">
      <h5 className="fw-bold mb-4">Pengaturan Profil Pengguna</h5>

      <div className="row g-4">
        {/* Kartu Informasi & Foto Profil */}
        <div className="col-xl-4">
          <div className="card card-profile p-4 text-center h-100">
            <div className="d-flex justify-content-center mb-3">
              <div className="position-relative">
                <img
                  src="/assets/icon-profil-user.svg"
                  width="90"
                  height="90"
                  className="rounded-circle border p-2 bg-light object-fit-cover shadow-sm"
                  alt="Avatar"
                />
              </div>
            </div>
            <h5 className="fw-bold text-dark mb-1">{displayProfil.nama}</h5>
            <p className="text-muted small mb-3">{displayProfil.email}</p>
            <div>
              <span
                className="badge text-white py-2 px-3 rounded-pill fw-semibold mb-3"
                style={{ backgroundColor: '#104652', fontSize: '0.75rem' }}
              >
                Akun Terverifikasi
              </span>
            </div>

            <hr className="text-muted opacity-25 my-3" />

            <div className="text-start small text-muted">
              <div className="mb-2">
                <strong>Nomor Telepon:</strong> <span>{displayProfil.telp}</span>
              </div>
              <div className="mb-0">
                <strong>Status Anggota:</strong> Member Aktif
              </div>
            </div>
          </div>
        </div>

        {/* Formulir Ubah Profil & Sandi */}
        <div className="col-xl-8">
          <div className="card card-profile p-4 h-100">
            <h6 className="fw-bold text-dark mb-3">Informasi Akun</h6>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-dark">Nama Lengkap</label>
                <input
                  type="text"
                  className="form-control shadow-none"
                  value={namaLengkap}
                  onChange={(e) => setNamaLengkap(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-dark">Email</label>
                <input
                  type="email"
                  className="form-control shadow-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-dark">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="text"
                  className="form-control shadow-none"
                  value={telepon}
                  onChange={(e) => setTelepon(e.target.value)}
                  required
                />
              </div>

              <hr className="text-muted opacity-25 my-4" />

              <h6 className="fw-bold text-dark mb-3">Keamanan Akun (Ganti Kata Sandi)</h6>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-dark">Kata Sandi Baru</label>
                <input
                  type="password"
                  className="form-control shadow-none"
                  placeholder="Kosongkan jika tidak ingin mengubah sandi"
                  value={passwordBaru}
                  onChange={(e) => setPasswordBaru(e.target.value)}
                />
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  type="submit"
                  className="btn btn-teal rounded-pill px-4 fw-semibold py-2"
                  style={{ fontSize: '0.85rem' }}
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* MODAL FLOATING: SUKSES SIMPAN PROFIL */}
      {showModalSukses && (
        <>
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowModalSukses(false)}
          >
            <div
              className="modal-dialog modal-dialog-centered"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content border-0 shadow-lg rounded-4 p-4 text-center">
                <div className="modal-header border-0 pb-0 justify-content-end">
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    aria-label="Close"
                    onClick={() => setShowModalSukses(false)}
                  ></button>
                </div>
                <div className="modal-body pt-0 px-3 pb-3">
                  <div className="mb-3">
                    <div
                      className="rounded-circle bg-success bg-opacity-10 d-inline-flex p-3 text-success mb-2"
                      style={{ fontSize: '1.8rem' }}
                    >
                      ✅
                    </div>
                  </div>
                  <h5 className="fw-bold text-dark mb-2">Perubahan Disimpan!</h5>
                  <p className="text-muted small mb-4">
                    Informasi profil dan pengaturan akun Anda berhasil diperbarui secara otomatis ke
                    dalam sistem.
                  </p>
                  <div className="d-grid">
                    <button
                      type="button"
                      className="btn btn-teal rounded-pill fw-semibold py-2"
                      onClick={() => setShowModalSukses(false)}
                    >
                      Mengerti
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}