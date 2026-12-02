import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const menuItems = [
  {
    path: '/dashboard',
    label: 'Dashboard',
    icon: '/assets/icon-dashboard.svg',
    fallback: 'https://api.iconify.design/lucide/layout-grid.svg?color=white',
  },
  {
    path: '/katalog',
    label: 'Katalog Motor',
    icon: '/assets/icon-katalog-motor.svg',
    fallback: 'https://api.iconify.design/lucide/bike.svg?color=white',
  },
  {
    path: '/info-penyewaan',
    label: 'Info Penyewaan',
    icon: '/assets/icon-kalender.svg',
    fallback: 'https://api.iconify.design/lucide/calendar-check.svg?color=white',
  },
  {
    path: '/riwayat',
    label: 'Riwayat Aktivitas',
    icon: '/assets/icon-riwayat-aktivitas.svg',
    fallback: 'https://api.iconify.design/lucide/history.svg?color=white',
  },
  {
    path: '/pengaturan',
    label: 'Pengaturan',
    icon: '/assets/icon-pengaturan.svg',
    fallback: 'https://api.iconify.design/lucide/settings.svg?color=white',
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('ryokou_user_sidebar_collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('ryokou_user_sidebar_collapsed', collapsed);
  }, [collapsed]);

  const handleImgError = (e, fallbackUrl) => {
    if (e.currentTarget.src !== fallbackUrl) {
      e.currentTarget.src = fallbackUrl;
    }
  };

  return (
    <>
      {/* Navbar Mobile */}
      <nav
        className="navbar navbar-dark bg-sidebar-mobile d-md-none w-100 px-3 py-2 sticky-top shadow-sm"
        style={{ zIndex: 1030 }}
      >
        <div className="container-fluid d-flex justify-content-between align-items-center px-0">
          <button
            className="navbar-toggler border-0 shadow-none p-1"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#sidebarMobile"
            aria-controls="sidebarMobile"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="d-flex align-items-center">
            <img src="/assets/1.logo-Ryokou.png" width="30" alt="Logo" className="me-2" />
            <div className="lh-1">
              <span className="fw-bold fs-6" style={{ color: '#F6D057' }}>RYOKOU</span>
              <span className="fw-bold text-white fs-6 ms-1">RENTAL</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Offcanvas Sidebar Mobile */}
      <div
        className="offcanvas offcanvas-start bg-sidebar-mobile text-white"
        tabIndex="-1"
        id="sidebarMobile"
        aria-labelledby="sidebarMobileLabel"
      >
        <div className="offcanvas-header border-bottom border-light border-opacity-10 py-3">
          <div className="d-flex align-items-center">
            <img src="/assets/1.logo-Ryokou.png" width="34" alt="Logo" className="me-2" />
            <div>
              <h6 className="offcanvas-title fw-bold mb-0" style={{ color: '#F6D057' }} id="sidebarMobileLabel">
                RYOKOU
              </h6>
              <small className="text-white-50" style={{ fontSize: '0.68rem' }}>RENTAL MOTOR</small>
            </div>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white shadow-none"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>

        <div className="offcanvas-body d-flex flex-column justify-content-between p-3">
          <div>
            <div className="sidebar-menu-label mt-1">Menu Utama</div>
            <ul className="nav nav-pills flex-column">
              {menuItems.map((item) => (
                <li className="nav-item" key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `nav-link d-flex align-items-center ${isActive ? 'active' : ''}`
                    }
                  >
                    <img
                      src={item.icon}
                      width="18"
                      className="me-3"
                      alt={item.label}
                      onError={(e) => handleImgError(e, item.fallback)}
                    />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-top border-light border-opacity-10">
            <NavLink to="/login" className="nav-link d-flex align-items-center">
              <img src="/assets/icon-log-out.svg" width="18" className="me-3" alt="Keluar" />
              Keluar
            </NavLink>
          </div>
        </div>
      </div>

      {/* Sidebar Desktop */}
      <aside
        className={`sidebar p-3 d-none d-md-flex flex-column justify-content-between ${
          collapsed ? 'collapsed' : ''
        }`}
      >
        <div>
          <div className="sidebar-brand-box d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center">
              <img
                src="/assets/1.logo-Ryokou.png"
                width={collapsed ? '34' : '40'}
                alt="Logo"
                className={collapsed ? '' : 'me-3'}
              />
              {!collapsed && (
                <div>
                  <h6 className="fw-bold mb-0" style={{ color: '#F6D057', letterSpacing: '0.5px' }}>
                    RYOKOU
                  </h6>
                  <small className="text-white-50" style={{ fontSize: '0.68rem', letterSpacing: '1px' }}>
                    RENTAL MOTOR
                  </small>
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn btn-sm text-white border-0 shadow-none"
              onClick={() => setCollapsed(!collapsed)}
              title="Perkecil / Perbesar Sidebar"
            >
              ☰
            </button>
          </div>

          {!collapsed && <div className="sidebar-menu-label">Navigasi</div>}
          <ul className="nav nav-pills flex-column">
            {menuItems.map((item) => (
              <li className="nav-item" key={item.path}>
                <NavLink
                  to={item.path}
                  title={collapsed ? item.label : ''}
                  className={({ isActive }) =>
                    `nav-link d-flex align-items-center ${isActive ? 'active' : ''}`
                  }
                >
                  <img
                    src={item.icon}
                    width="18"
                    className={collapsed ? '' : 'me-3'}
                    alt={item.label}
                    onError={(e) => handleImgError(e, item.fallback)}
                  />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-top border-light border-opacity-10">
          <NavLink
            to="/login"
            title={collapsed ? 'Keluar' : ''}
            className="nav-link d-flex align-items-center"
          >
            <img
              src="/assets/icon-log-out.svg"
              width="18"
              className={collapsed ? '' : 'me-3'}
              alt="Keluar"
            />
            {!collapsed && <span>Keluar</span>}
          </NavLink>
        </div>
      </aside>
    </>
  );
}