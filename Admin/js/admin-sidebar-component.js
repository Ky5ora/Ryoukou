/**
 * RYOKOU Admin Sidebar Component
 * Satu-satunya sumber markup sidebar admin. Tidak bergantung pada Tailwind.
 *
 * Usage in HTML:
 *   <div id="admin-sidebar-root"></div>
 *   <script src="../js/admin-sidebar-component.js"></script>
 *   <script src="../js/admin-sidebar.js"></script>
 */
(() => {
  const root = document.getElementById('admin-sidebar-root');
  if (!root || root.dataset.loaded === '1') return;
  root.dataset.loaded = '1';

  // Data halaman lama (data-page) tetap didukung supaya menu aktif tidak hilang.
  const pageAliases = {
    'pengembalian': '10.pengembalian.html',
    'riwayat': '11.riwayat_penyewaan.html',
    'laporan-motor': '12.laporan_data_motor.html',
    'pembayaran': '9.pembayaran.html',
    'pengaturan': 'pengaturan.html',
    'pegawai': '14.kelola_data_pegawai.html',
    'customer': '15.Pengelolaan_akun_customer.html',
  };
  const rawPage = (
    document.body.dataset.activePage ||
    document.body.dataset.page ||
    location.pathname.split('/').pop() ||
    ''
  ).split('?')[0].split('#')[0].toLowerCase();
  const activePage = pageAliases[rawPage] || rawPage;

  // Semua ikon memakai sistem yang sama: inline SVG, stroke 1.9, ukuran 18px (di CSS).
  const icon = (paths) => `
    <svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      ${paths}
    </svg>
  `;

  const menu = [
    {
      href: '5.dashboard.html',
      label: 'Dashboard',
      glyph: icon(`
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      `),
    },
    {
      href: '6.Kelola_data_motor.html',
      label: 'Kelola Data Motor',
      glyph: icon(`
        <circle cx="5.5" cy="17.5" r="3" />
        <circle cx="18.5" cy="17.5" r="3" />
        <path d="M8.5 17.5h5l2.5-6h-5l-2 3.5H5.5M14 11.5l-1.5-3.5H10m6 3.5l2.5 6" />
      `),
    },
    {
      href: '7.Kelola_transaksi.html',
      label: 'Kelola Transaksi',
      glyph: icon(`
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      `),
    },
    {
      href: '8.Info_penyewaan.html',
      label: 'Info Penyewaan',
      glyph: icon(`
        <rect x="3" y="4" width="18" height="18" rx="2.5" />
        <path d="M16 2v4M8 2v4M3 10h18M9 15h.01M12 15h.01M15 15h.01" />
      `),
    },
    {
      href: '9.Pembayaran.html',
      label: 'Pembayaran',
      glyph: icon(`
        <rect x="2" y="6" width="20" height="12" rx="2.5" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6 12h.01M18 12h.01" />
      `),
    },
    {
      href: '10.Pengembalian.html',
      label: 'Pengembalian',
      glyph: icon(`
        <path d="M9 14L4 9l5-5" />
        <path d="M4 9h10.5a5.5 5.5 0 010 11H11" />
      `),
    },
    {
      href: '11.Riwayat_penyewaan.html',
      label: 'Riwayat Penyewaan',
      glyph: icon(`
        <path d="M3 12a9 9 0 109-9 9 9 0 00-6.36 2.64L3 8" />
        <path d="M3 3v5h5M12 7v5l3 2" />
      `),
    },
    {
      href: '12.Laporan_data_motor.html',
      label: 'Laporan Data Motor',
      glyph: icon(`
        <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
        <path d="M14 3v5h5M9 13h6M9 17h6" />
      `),
    },
    {
      href: '13.invoice.html',
      label: 'Invoice',
      glyph: icon(`
        <path d="M7 3h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
        <path d="M9 8h6M9 12h6M9 16h3" />
      `),
    },
    {
      href: '14.Kelola_data_pegawai.html',
      label: 'Kelola Data Pegawai',
      glyph: icon(`
        <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      `),
    },
    {
      href: '15.Pengelolaan_akun_customer.html',
      label: 'Pengelolaan Akun Customer',
      glyph: icon(`
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
        <path d="M16 11l5 5m0-5l-5 5" />
      `),
    },
  ];

  const navItems = menu.map((item) => {
    const isActive = activePage === item.href.toLowerCase();
    return `
      <a href="${item.href}" data-tooltip="${item.label}" class="nav-item${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>
        ${item.glyph}
        <span class="sidebar-label">${item.label}</span>
      </a>
    `;
  }).join('');

  root.outerHTML = `
    <!-- Backdrop drawer mobile: styling ada di admin-sidebar.css (tanpa Tailwind) -->
    <div id="mobileBackdrop" class="ryokou-sidebar-overlay" aria-hidden="true"></div>

    <!-- ==================== SIDEBAR ==================== -->
    <aside id="sidebar" class="sidebar-expanded">
      <div class="sidebar-top">
        <div id="brandHeader" class="brand">
          <span class="brand-mark">
            <img src="../assets/ryokou-logo.png" alt="Logo RYOKOU" class="sidebar-logo-img">
          </span>
          <span class="sidebar-label brand-text">RYOKOU</span>
        </div>

        <button id="closeMobileSidebarBtn" class="sidebar-close-btn" type="button" aria-label="Tutup Menu">
          ${icon('<path d="M6 18L18 6M6 6l12 12" />')}
        </button>
      </div>

      <div class="sidebar-section">
        <p class="sidebar-section-title">MENU UTAMA</p>
        <nav id="mainNav">
          ${navItems}
        </nav>
      </div>

      <div class="sidebar-bottom">
        <button id="sidebarLogoutBtn" class="logout-btn" type="button" data-tooltip="Keluar">
          ${icon('<path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />')}
          <span class="sidebar-label">Keluar</span>
        </button>
      </div>
    </aside>
  `;
})();
