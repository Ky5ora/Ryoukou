import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import UserLayout from './layouts/UserLayout';
import Masuk from './pages/1.Masuk';
import VerifikasiEmail from './pages/1.VerifikasiEmail';
import VerifikasiPassword from './pages/1.VerifikasiPassword';
import Daftar from './pages/2.Daftar';
import MasukkanOTP from './pages/3.MasukkanOTP';
import FormDataDiri from './pages/4.FormDataDiri';
import Profil from './pages/5.Profil';
import Notifikasi from './pages/6.Notifikasi';
import Dashboard from './pages/7.Dashboard';
import KatalogMotor from './pages/8.KatalogMotor';
import InfoPenyewaan from './pages/9.InfoPenyewaan';
import Pembayaran from './pages/10.Pembayaran';
import RiwayatAktivitas from './pages/11.RiwayatAktivitas';
import Pengaturan from './pages/12.Pengaturan';
import DetailProduk from './pages/13.DetailProduk';

function ProtectedRoute({ children }) {
  const isLoggedIn = Boolean(
    localStorage.getItem('namaPengguna') || localStorage.getItem('username')
  );

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Layar Penuh (Tanpa Sidebar) */}
        <Route path="/login" element={<Masuk />} />
        <Route path="/verifikasi-email" element={<VerifikasiEmail />} />
        <Route path="/verifikasi-password" element={<VerifikasiPassword />} />
        <Route path="/daftar" element={<Daftar />} />
        <Route path="/otp" element={<MasukkanOTP />} />
        <Route path="/form-data-diri" element={<FormDataDiri />} />

        {/* Halaman Utama (Dengan Sidebar & Topbar) */}
        <Route path="/" element={<UserLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          
          {/* Bebas Diakses Guest & Member */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="katalog" element={<KatalogMotor />} />

          {/* Wajib Login (Otomatis ke /login jika Guest) */}
          <Route
            path="profil"
            element={
              <ProtectedRoute>
                <Profil />
              </ProtectedRoute>
            }
          />
          <Route
            path="notifikasi"
            element={
              <ProtectedRoute>
                <Notifikasi />
              </ProtectedRoute>
            }
          />
          <Route
            path="info-penyewaan"
            element={
              <ProtectedRoute>
                <InfoPenyewaan />
              </ProtectedRoute>
            }
          />
          <Route
            path="pembayaran"
            element={
              <ProtectedRoute>
                <Pembayaran />
              </ProtectedRoute>
            }
          />
          <Route
            path="riwayat-aktivitas"
            element={
              <ProtectedRoute>
                <RiwayatAktivitas />
              </ProtectedRoute>
            }
          />
          <Route
            path="riwayat"
            element={
              <ProtectedRoute>
                <RiwayatAktivitas />
              </ProtectedRoute>
            }
          />
          <Route
            path="riwayat-sewa"
            element={
              <ProtectedRoute>
                <RiwayatAktivitas />
              </ProtectedRoute>
            }
          />
          <Route
            path="pengaturan"
            element={
              <ProtectedRoute>
                <Pengaturan />
              </ProtectedRoute>
            }
          />
          <Route
            path="motor/:id"
            element={
              <ProtectedRoute>
                <DetailProduk />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<div className="p-3">Halaman belum dibuat</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}