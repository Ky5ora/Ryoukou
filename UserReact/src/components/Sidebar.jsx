import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';

function SidebarIcon({ src, fallback }) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return fallback;
  }

  return (
    <img
      src={src}
      width="18"
      height="18"
      alt=""
      onError={() => setImgError(true)}
    />
  );
}

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(() =>
    Boolean(localStorage.getItem('namaPengguna') || localStorage.getItem('username'))
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(
    () => localStorage.getItem('ryokou_sidebar_collapsed') === 'true'
  );
  const [showModalLogin, setShowModalLogin] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      setIsLoggedIn(
        Boolean(localStorage.getItem('namaPengguna') || localStorage.getItem('username'))
      );
    };
    syncAuth();
    window.addEventListener('storage', syncAuth);
    window.addEventListener('authUpdated', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('authUpdated', syncAuth);
    };
  }, [location.pathname]);

  useEffect(() => {
    localStorage.setItem('ryokou_sidebar_collapsed', String(desktopCollapsed));
    document.body.classList.toggle('sidebar-collapsed', desktopCollapsed);
    window.dispatchEvent(
      new CustomEvent('sidebarToggle', { detail: { collapsed: desktopCollapsed } })
    );
  }, [desktopCollapsed]);

  const handleRestrictedMenuClick = (e) => {
    if (!isLoggedIn) {
      e.preventDefault();
      setMobileMenuOpen(false);
      setShowModalLogin(true);
    } else {
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = (e) => {
    e.preventDefault();
    ['namaPengguna', 'username', 'adaNotifikasiBaru'].forEach((k) =>
      localStorage.removeItem(k)
    );
    setIsLoggedIn(false);
    setMobileMenuOpen(false);
    window.dispatchEvent(new Event('authUpdated'));
    navigate('/dashboard');
    window.location.reload();
  };

  const renderMenuLinks = (isCollapsed = false) => (
    <ul className="nav flex-column">
      {/* 1. Dashboard (Selalu Tampil) */}
      <li className="nav-item">
        <NavLink
          to="/dashboard"
          title={isCollapsed ? 'Dashboard' : undefined}
          onClick={() => setMobileMenuOpen(false)}
          className={({ isActive }) =>
            `nav-link d-flex align-items-center ${
              isCollapsed ? 'justify-content-center px-0' : 'gap-3'
            } ${isActive || location.pathname === '/' ? 'active' : ''}`
          }
        >
          <SidebarIcon
            src="/assets/icon-dashboard.svg"
            fallback={
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5z" />
              </svg>
            }
          />
          {!isCollapsed && <span>Dashboard</span>}
        </NavLink>
      </li>

      {/* 2. Katalog Motor (Selalu Tampil) */}
      <li className="nav-item">
        <NavLink
          to="/katalog"
          title={isCollapsed ? 'Katalog Motor' : undefined}
          onClick={() => setMobileMenuOpen(false)}
          className={({ isActive }) =>
            `nav-link d-flex align-items-center ${
              isCollapsed ? 'justify-content-center px-0' : 'gap-3'
            } ${isActive ? 'active' : ''}`
          }
        >
          <SidebarIcon
            src="/assets/icon-motor.svg"
            fallback={
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="5.5" cy="17.5" r="2.5" />
                <circle cx="18.5" cy="17.5" r="2.5" />
                <path d="M6 5h2.5L7.5 8.5l1.5 7h5l1.2-4.5h5.3c1.4 0 2.5 1.1 2.5 2.5v2h-2" />
                <path d="M3.5 15.5c.8-1.4 2.4-2 4-1.5" />
              </svg>
            }
          />
          {!isCollapsed && <span>Katalog Motor</span>}
        </NavLink>
      </li>

      {/* 3. Info Penyewaan (Hanya Tampil Jika Sudah Login) */}
      {isLoggedIn && (
        <li className="nav-item">
          <NavLink
            to="/info-penyewaan"
            title={isCollapsed ? 'Info Penyewaan' : undefined}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `nav-link d-flex align-items-center ${
                isCollapsed ? 'justify-content-center px-0' : 'gap-3'
              } ${isActive ? 'active' : ''}`
            }
          >
            <SidebarIcon
              src="/assets/icon-info-sewa.svg"
              fallback={
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M1.92.506a.5.5 0 0 1 .434.14L3 1.293l.646-.647a.5.5 0 0 1 .708 0L5 1.293l.646-.647a.5.5 0 0 1 .708 0L7 1.293l.646-.647a.5.5 0 0 1 .708 0L9 1.293l.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .801.13l.5 1A.5.5 0 0 1 15 2v12a.5.5 0 0 1-.053.224l-.5 1a.5.5 0 0 1-.8.13L13 14.707l-.646.647a.5.5 0 0 1-.708 0L11 14.707l-.646.647a.5.5 0 0 1-.708 0L9 14.707l-.646.647a.5.5 0 0 1-.708 0L7 14.707l-.646.647a.5.5 0 0 1-.708 0L5 14.707l-.646.647a.5.5 0 0 1-.708 0L3 14.707l-.646.647a.5.5 0 0 1-.801-.13l-.5-1A.5.5 0 0 1 1 14V2a.5.5 0 0 1 .053-.224l.5-1a.5.5 0 0 1 .367-.27m.217 1.338L2 2.118v11.764l.137.274.51-.51a.5.5 0 0 1 .707 0l.646.647.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.509.509.137-.274V2.118l-.137-.274-.51.51a.5.5 0 0 1-.707 0L12 1.707l-.646.647a.5.5 0 0 1-.708 0L10 1.707l-.646.647a.5.5 0 0 1-.708 0L8 1.707l-.646.647a.5.5 0 0 1-.708 0L6 1.707l-.646.647a.5.5 0 0 1-.708 0L4 1.707l-.646.647a.5.5 0 0 1-.708 0z" />
                  <path d="M3 4.5a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m8-6a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5" />
                </svg>
              }
            />
            {!isCollapsed && <span>Info Penyewaan</span>}
          </NavLink>
        </li>
      )}

      {/* 4. Riwayat Aktivitas (Hanya Tampil Jika Sudah Login) */}
      {isLoggedIn && (
        <li className="nav-item">
          <NavLink
            to="/riwayat"
            title={isCollapsed ? 'Riwayat Aktivitas' : undefined}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `nav-link d-flex align-items-center ${
                isCollapsed ? 'justify-content-center px-0' : 'gap-3'
              } ${isActive ? 'active' : ''}`
            }
          >
            <SidebarIcon
              src="/assets/icon-riwayat.svg"
              fallback={
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8.515 1.019A7 7 0 0 0 8 1V0a8 8 0 0 1 .589.022zm2.004.45a7 7 0 0 0-.985-.299l.219-.976q.576.129 1.126.342zm1.37.71a7 7 0 0 0-.439-.27l.493-.87a8 8 0 0 1 .979.654l-.615.789a7 7 0 0 0-.418-.302zm1.834 1.79a7 7 0 0 0-.653-.796l.724-.69q.406.429.747.91zm.744 1.352a7 7 0 0 0-.214-.468l.893-.45a8 8 0 0 1 .45 1.088l-.95.313a7 7 0 0 0-.179-.483m.53 2.507a7 7 0 0 0-.1-1.025l.985-.17q.1.58.116 1.17zm-.131 1.538q.05-.254.081-.51l.993.123a8 8 0 0 1-.23 1.155l-.964-.267q.069-.247.12-.501m-.952 2.379q.276-.436.486-.908l.914.405q-.24.54-.555 1.038zm-.964 1.205q.183-.183.35-.378l.758.653a8 8 0 0 1-.401.432z" />
                  <path d="M8 1a7 7 0 1 0 4.95 11.95l.707.707A8.001 8.001 0 1 1 8 0z" />
                  <path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5" />
                </svg>
              }
            />
            {!isCollapsed && <span>Riwayat Aktivitas</span>}
          </NavLink>
        </li>
      )}

      {/* 5. Pengaturan (Selalu Tampil, Wajib Login jika Mode Guest) */}
      <li className="nav-item">
        <NavLink
          to="/pengaturan"
          title={isCollapsed ? 'Pengaturan' : undefined}
          onClick={handleRestrictedMenuClick}
          className={({ isActive }) =>
            `nav-link d-flex align-items-center ${
              isCollapsed ? 'justify-content-center px-0' : 'gap-3'
            } ${isActive && isLoggedIn ? 'active' : ''}`
          }
        >
          <SidebarIcon
            src="/assets/icon-pengaturan.svg"
            fallback={
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
                <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
              </svg>
            }
          />
          {!isCollapsed && <span>Pengaturan</span>}
        </NavLink>
      </li>
    </ul>
  );

  return (
    <>
      {/* ================= NAVBAR MOBILE (HP) ================= */}
      <nav
        className="navbar navbar-dark bg-sidebar-mobile d-md-none sticky-top px-3 py-2 shadow-sm"
        style={{ backgroundColor: '#104652' }}
      >
        <div className="d-flex align-items-center justify-content-between w-100">
          <Link
            to="/dashboard"
            className="d-flex align-items-center gap-2 text-decoration-none"
          >
            <img src="/assets/1.logo-Ryokou.png" width="34" alt="Logo RYOKOU" />
            <div>
              <div
                className="fw-bold lh-1"
                style={{ color: '#F6D057', fontSize: '0.95rem', letterSpacing: '0.5px' }}
              >
                RYOKOU
              </div>
              <div
                className="text-white-50"
                style={{ fontSize: '0.6rem', letterSpacing: '1px' }}
              >
                RENTAL MOTOR
              </div>
            </div>
          </Link>

          <button
            type="button"
            className="btn btn-sm text-white border border-white border-opacity-25 rounded-3 px-2 py-1"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Buka Menu Navigasi"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </nav>

      {/* ================= OFFCANVAS MENU MOBILE ================= */}
      {mobileMenuOpen && (
        <>
          <div
            className="offcanvas offcanvas-start show text-white d-md-none"
            tabIndex="-1"
            style={{ backgroundColor: '#104652', width: '265px', visibility: 'visible' }}
          >
            <div className="offcanvas-header border-bottom border-white border-opacity-10">
              <div className="d-flex align-items-center gap-2">
                <img src="/assets/1.logo-Ryokou.png" width="34" alt="Logo RYOKOU" />
                <div>
                  <div className="fw-bold lh-1" style={{ color: '#F6D057', fontSize: '0.95rem' }}>
                    RYOKOU
                  </div>
                  <div className="text-white-50" style={{ fontSize: '0.6rem', letterSpacing: '1px' }}>
                    RENTAL MOTOR
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white shadow-none"
                aria-label="Close"
                onClick={() => setMobileMenuOpen(false)}
              />
            </div>

            <div className="offcanvas-body d-flex flex-column justify-content-between p-3">
              <div>
                <div className="sidebar-menu-label">NAVIGASI</div>
                {renderMenuLinks(false)}
              </div>

              {isLoggedIn && (
                <div className="pt-3 border-top border-white border-opacity-10">
                  <a
                    href="#keluar"
                    onClick={handleLogout}
                    className="nav-link d-flex align-items-center gap-3 text-white-50"
                  >
                    <SidebarIcon
                      src="/assets/icon-keluar.svg"
                      fallback={
                        <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                          <path
                            fillRule="evenodd"
                            d="M6 12.5a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-8a.5.5 0 0 0-.5.5v2a.5.5 0 0 1-1 0v-2A1.5 1.5 0 0 1 6.5 2h8A1.5 1.5 0 0 1 16 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 5 12.5v-2a.5.5 0 0 1 1 0z"
                          />
                          <path
                            fillRule="evenodd"
                            d="M.146 8.354a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L1.707 7.5H10.5a.5.5 0 0 1 0 1H1.707l2.147 2.146a.5.5 0 0 1-.708.708z"
                          />
                        </svg>
                      }
                    />
                    <span>Keluar</span>
                  </a>
                </div>
              )}
            </div>
          </div>
          <div
            className="offcanvas-backdrop fade show d-md-none"
            onClick={() => setMobileMenuOpen(false)}
          />
        </>
      )}

      {/* ================= SIDEBAR DESKTOP ================= */}
      <aside
        className={`sidebar d-none d-md-flex flex-column justify-content-between ${
          desktopCollapsed ? 'p-2 collapsed' : 'p-3'
        }`}
        style={{
          width: desktopCollapsed ? '82px' : undefined,
          minWidth: desktopCollapsed ? '82px' : undefined,
          transition: 'width 0.25s ease, min-width 0.25s ease, padding 0.25s ease',
        }}
      >
        <div>
          {/* Kotak Brand RYOKOU */}
          <div
            className={`sidebar-brand-box d-flex align-items-center mb-4 ${
              desktopCollapsed
                ? 'flex-column justify-content-center gap-2 py-2 px-1'
                : 'justify-content-between'
            }`}
          >
            <Link
              to="/dashboard"
              title="Dashboard RYOKOU"
              className="d-flex align-items-center gap-2 text-decoration-none"
            >
              <img
                src="/assets/1.logo-Ryokou.png"
                width={desktopCollapsed ? '34' : '38'}
                alt="Logo RYOKOU"
              />
              {!desktopCollapsed && (
                <div>
                  <div
                    className="fw-bold lh-1"
                    style={{ color: '#F6D057', fontSize: '1rem', letterSpacing: '0.5px' }}
                  >
                    RYOKOU
                  </div>
                  <div
                    className="text-white-50 mt-1"
                    style={{ fontSize: '0.62rem', letterSpacing: '1.1px' }}
                  >
                    RENTAL MOTOR
                  </div>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setDesktopCollapsed((prev) => !prev)}
              title={desktopCollapsed ? 'Perlebar Sidebar' : 'Perkecil Sidebar'}
              aria-label={desktopCollapsed ? 'Perlebar Sidebar' : 'Perkecil Sidebar'}
              aria-expanded={!desktopCollapsed}
              className="btn p-0 d-inline-flex align-items-center justify-content-center rounded-3 border border-white border-opacity-10 text-white-50"
              style={{
                width: '30px',
                height: '30px',
                backgroundColor: 'rgba(255,255,255,0.08)',
                cursor: 'pointer',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          </div>

          {/* Label & Daftar Menu Navigasi */}
          <div
            className={`sidebar-menu-label ${
              desktopCollapsed ? 'text-center px-0' : ''
            }`}
          >
            {desktopCollapsed ? '•••' : 'NAVIGASI'}
          </div>
          {renderMenuLinks(desktopCollapsed)}
        </div>

        {/* Tombol Keluar (Hanya Tampil Jika Sudah Login) */}
        {isLoggedIn && (
          <div className="pt-3 border-top border-white border-opacity-10">
            <a
              href="#keluar"
              onClick={handleLogout}
              title={desktopCollapsed ? 'Keluar' : undefined}
              className={`nav-link d-flex align-items-center text-white-50 ${
                desktopCollapsed ? 'justify-content-center px-0' : 'gap-3'
              }`}
            >
              <SidebarIcon
                src="/assets/icon-keluar.svg"
                fallback={
                  <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M6 12.5a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-8a.5.5 0 0 0-.5.5v2a.5.5 0 0 1-1 0v-2A1.5 1.5 0 0 1 6.5 2h8A1.5 1.5 0 0 1 16 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 5 12.5v-2a.5.5 0 0 1 1 0z"
                    />
                    <path
                      fillRule="evenodd"
                      d="M.146 8.354a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L1.707 7.5H10.5a.5.5 0 0 1 0 1H1.707l2.147 2.146a.5.5 0 0 1-.708.708z"
                    />
                  </svg>
                }
              />
              {!desktopCollapsed && <span>Keluar</span>}
            </a>
          </div>
        )}
      </aside>

      {/* ================= MODAL WAJIB LOGIN (MODE GUEST) ================= */}
      {showModalLogin && (
        <>
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowModalLogin(false)}
          >
            <div
              className="modal-dialog modal-dialog-centered"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content border-0 shadow-lg rounded-4 p-2 p-sm-3 text-center">
                <div className="modal-header border-0 pb-0 justify-content-end">
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    aria-label="Close"
                    onClick={() => setShowModalLogin(false)}
                  />
                </div>
                <div className="modal-body pt-0 px-3 px-sm-4 pb-4">
                  <div className="mb-3">
                    <img
                      src="/assets/1.logo-Ryokou.png"
                      width="60"
                      alt="Logo RYOKOU"
                      className="mb-2"
                    />
                  </div>
                  <h5 className="fw-bold text-dark mb-2">Akses Terbatas!</h5>
                  <p className="text-muted small mb-4">
                    Untuk melihat katalog lengkap, menyewa unit motor, atau mengakses menu lainnya,
                    silakan <strong>Masuk</strong> atau <strong>Daftar</strong> akun terlebih
                    dahulu.
                  </p>
                  <div className="d-grid gap-2">
                    <Link
                      to="/daftar"
                      onClick={() => setShowModalLogin(false)}
                      className="btn btn-teal text-white rounded-pill fw-semibold py-2"
                      style={{ backgroundColor: '#104652' }}
                    >
                      Daftar Sekarang
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setShowModalLogin(false)}
                      className="btn btn-outline-teal rounded-pill fw-semibold py-2"
                      style={{ color: '#104652', borderColor: '#104652' }}
                    >
                      Sudah Punya Akun? Masuk
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" />
        </>
      )}
    </>
  );
}