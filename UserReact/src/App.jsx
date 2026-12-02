import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import UserLayout from './layouts/UserLayout';
import Masuk from './pages/1.Masuk';
import Daftar from './pages/2.Daftar';
import MasukkanOTP from './pages/3.MasukkanOTP';
import Profil from './pages/5.Profil';
import Notifikasi from './pages/6.Notifikasi';
import Dashboard from './pages/7.Dashboard';
import KatalogMotor from './pages/8.KatalogMotor';
import DetailProduk from './pages/13.DetailProduk';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Layar Penuh (Tanpa Sidebar) */}
        <Route path="/login" element={<Masuk />} />
        <Route path="/daftar" element={<Daftar />} />
        <Route path="/otp" element={<MasukkanOTP />} />

        {/* Halaman Utama (Dengan Sidebar & Topbar) */}
        <Route path="/" element={<UserLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="katalog" element={<KatalogMotor />} />
          <Route path="profil" element={<Profil />} />
          <Route path="notifikasi" element={<Notifikasi />} />
          <Route path="motor/:id" element={<DetailProduk />} />
          <Route path="*" element={<div className="p-3">Halaman belum dibuat</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}