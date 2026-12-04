import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const menu = [
  { to: '/dashboard', icon: 'bi-grid', label: 'Dashboard' },
  { to: '/motor', icon: 'bi-bicycle', label: 'Kelola Data Motor' },
  { to: '/transaksi', icon: 'bi-clipboard-check', label: 'Kelola Transaksi' },
  { to: '/info', icon: 'bi-calendar2-week', label: 'Info Penyewaan' },
  { to: '/pembayaran', icon: 'bi-cash-stack', label: 'Pembayaran' },
  { to: '/pengembalian', icon: 'bi-arrow-return-left', label: 'Pengembalian' },
  { to: '/riwayat', icon: 'bi-clock-history', label: 'Riwayat Penyewaan' },
  { to: '/laporan-motor', icon: 'bi-file-earmark-text', label: 'Laporan Data Motor' },
  { to: '/invoice', icon: 'bi-receipt', label: 'Invoice' },
  { to: '/pegawai', icon: 'bi-people', label: 'Data Pegawai' },
  { to: '/akun-customer', icon: 'bi-person-badge', label: 'Akun Customer' },
];

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`} id="sidebar">
      <div>
        <a className="brand" href="/dashboard" onClick={(e) => { e.preventDefault(); navigate('/dashboard'); onClose?.(); }}>
          <img src="/assets/ryokou-logo.png" alt="RYOKOU" className="sidebar-logo-img" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          <span className="brand-text">RYOKOU</span>
        </a>
        <div className="side-caption">MENU UTAMA</div>
        <nav>
          {menu.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={onClose}>
              <i className={`bi ${item.icon}`} /><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
