import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import KelolaDataMotor from './pages/KelolaDataMotor';
import KelolaTransaksi from './pages/KelolaTransaksi';
import InfoPenyewaan from './pages/InfoPenyewaan';
import Pembayaran from './pages/Pembayaran';
import Pengembalian from './pages/Pengembalian';
import RiwayatPenyewaan from './pages/RiwayatPenyewaan';
import LaporanDataMotor from './pages/LaporanDataMotor';
import Invoice from './pages/Invoice';
import KelolaDataPegawai from './pages/KelolaDataPegawai';
import PengelolaanAkunCustomer from './pages/PengelolaanAkunCustomer';
import Pengaturan from './pages/Pengaturan';
import Login from './pages/Login';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/motor" element={<KelolaDataMotor />} />
        <Route path="/transaksi" element={<KelolaTransaksi />} />
        <Route path="/info" element={<InfoPenyewaan />} />
        <Route path="/pembayaran" element={<Pembayaran />} />
        <Route path="/pengembalian" element={<Pengembalian />} />
        <Route path="/riwayat" element={<RiwayatPenyewaan />} />
        <Route path="/laporan-motor" element={<LaporanDataMotor />} />
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/pegawai" element={<KelolaDataPegawai />} />
        <Route path="/akun-customer" element={<PengelolaanAkunCustomer />} />
        <Route path="/pengaturan" element={<Pengaturan />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
