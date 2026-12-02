(() => {
      'use strict';

      const PAGES = {
        1:  { title: 'Login', subtitle: 'Halaman 01 — masuk ke panel admin RYOKOU.' },
        2:  { title: 'Verifikasi Email', subtitle: 'Halaman 02 — konfirmasi alamat email admin.' },
        3:  { title: 'OTP Universal', subtitle: 'Halaman 03 — kode verifikasi satu kali.' },
        4:  { title: 'Password Baru', subtitle: 'Halaman 04 — buat kata sandi baru.' },
        5:  { title: 'Dashboard', subtitle: 'Halaman 05 — ringkasan unit, transaksi, dan pendapatan.' },
        6:  { title: 'Kelola Data Motor', subtitle: 'Halaman 06 — armada motor, filter, dan tambah unit.' },
        7:  { title: 'Kelola Transaksi', subtitle: 'Halaman 07 — transaksi, verifikasi, dan walk-in.' },
        8:  { title: 'Info Penyewaan', subtitle: 'Halaman 08 — detail pesanan dan dokumen pendukung.' },
        9:  { title: 'Pembayaran', subtitle: 'Halaman 09 — validasi bukti pembayaran.' },
        10: { title: 'Pengembalian', subtitle: 'Halaman 10 — antrean dan pemeriksaan pengembalian.' },
        11: { title: 'Riwayat Penyewaan', subtitle: 'Halaman 11 — riwayat transaksi dan ekspor data.' },
        12: { title: 'Laporan Data Motor', subtitle: 'Halaman 12 — laporan status dan pendapatan unit.' },
        13: { title: 'Invoice', subtitle: 'Halaman 13 — invoice pelanggan dan pembagian WhatsApp.' },
        14: { title: 'Pengaturan Akun', subtitle: 'Halaman 14 — profil dan preferensi akun admin.' },
        15: { title: 'Daftar Motor', subtitle: 'Halaman 15 — tabel ringkas seluruh motor.' }
      };

      const FILE_TO_PAGE = {
        '1.login.html': 1, 'login.html': 1,
        '2.verify-email.html': 2, 'verify-email.html': 2,
        '3.otp.html': 3, 'otp.html': 3,
        '4.reset-password.html': 4, 'reset-password.html': 4,
        '5.dashboard.html': 5, 'dashboard.html': 5,
        '6.kelola_data_motor.html': 6, 'kelola_data_motor.html': 6,
        '7.kelola_transaksi.html': 7, 'kelola_transaksi.html': 7,
        '8.info_penyewaan.html': 8, 'info_penyewaan.html': 8,
        '9.pembayaran.html': 9, 'pembayaran.html': 9,
        '10.pengembalian.html': 10, 'pengembalian.html': 10,
        '11.riwayat_penyewaan.html': 11, 'riwayat_penyewaan.html': 11,
        '12.laporan_data_motor.html': 12, 'laporan_data_motor.html': 12,
        '13.invoice.html': 13, 'invoice.html': 13,
        'pengaturan.html': 14, 'motor-list.html': 15,
        'register.html': 1
      };

      const EMBED_STYLE = `<style id="ryokouEmbedStyle">
        html, body { margin:0 !important; padding:0 !important; height:auto !important; min-height:100% !important; overflow-x:hidden !important; background:#f1f5f8 !important; }
        #sidebar, .sidebar, .side-bar, #mobileBackdrop, .mobile-backdrop,
        .ryokou-sidebar-overlay, #overlay, .overlay, .workflow-topbar, .topbar,
        aside#sidebar ~ header, .add-mobile-menu, .menu-toggle,
        .ryokou-mobile-menu, .ryokou-sidebar-collapse,
        #closeMobileSidebarBtn, #toggleSidebarBtn,
        #profilePopover, .profile-popover, .workflow-profile-popover,
        .profile-dropdown, .profile-dropdown-menu { display:none !important; }
        .workflow-layout, .app-shell, .layout, .flex.min-h-screen { display:block !important; min-height:0 !important; }
        .workflow-main, .main-area, .main-content, .main-content-wrapper { width:100% !important; max-width:none !important; min-width:0 !important; margin:0 !important; }
        .workflow-content, .page-content, .content { padding:22px 24px 28px !important; max-width:none !important; }
        .app-shell > main, .layout > main, body > main { width:100% !important; }
        *, *::before, *::after { box-sizing:border-box; }
      </style>`;

      const NAV_BRIDGE = `<script>
        (function () {
          document.addEventListener('click', function (event) {
            var link = event.target.closest('[data-ryokou-nav],[data-nav]');
            if (!link) return;
            var raw = link.getAttribute('data-ryokou-nav') || link.getAttribute('data-nav');
            var page = parseInt(raw, 10);
            if (!page) return;
            event.preventDefault();
            parent.postMessage({ ryokouNavigate: page }, '*');
          });
        })();
      <\/script>`;

      const sources = {};
      document.querySelectorAll('.page-source').forEach((node) => {
        const raw = node.textContent.split('<\\/script').join('</' + 'script');
        sources[node.dataset.page] = raw;
      });

      function pageFromUrl(value) {
        const file = String(value).split('?')[0].split('#')[0].split('/').pop().toLowerCase();
        return FILE_TO_PAGE[file] || null;
      }

      function patchSource(raw) {
        let out = raw;
        out = out.replace(/href="([^"]+\.html)([^"]*)"/gi, (match, file) => {
          const page = pageFromUrl(file);
          return page ? 'href="#" data-ryokou-nav="' + page + '"' : match;
        });
        out = out.replace(/(window\.)?location\.href\s*=\s*(['"])([^'"]+)\2\s*;/gi, (match, _window, _quote, url) => {
          const page = pageFromUrl(url);
          return page ? "parent.postMessage({ ryokouNavigate: " + page + " }, '*');" : match;
        });
        out = out.replace(/<head([^>]*)>/i, (match) => match + EMBED_STYLE);
        out = out.replace(/<\/body>/i, NAV_BRIDGE + '</body>');
        return out;
      }

      const frame = document.getElementById('pageFrame');
      const cache = {};
      let current = null;

      function closeDrawer() { document.body.classList.remove('drawer-open'); }

      function navigate(page, updateHash) {
        page = Number(page);
        if (!PAGES[page]) return;
        if (updateHash !== false && location.hash !== '#page-' + page) {
          try { history.replaceState(null, '', '#page-' + page); }
          catch (_) { location.hash = '#page-' + page; }
        }
        document.querySelectorAll('.nav-item').forEach((btn) => {
          const active = Number(btn.dataset.page) === page;
          btn.classList.toggle('active', active);
          if (active) btn.setAttribute('aria-current', 'page');
          else btn.removeAttribute('aria-current');
        });
        document.getElementById('pageTitle').textContent = PAGES[page].title;
        document.getElementById('pageSubtitle').textContent = PAGES[page].subtitle;
        document.getElementById('pageCounter').textContent = String(page).padStart(2, '0') + ' / 15';
        closeDrawer();
        document.getElementById('profileDropdown').classList.remove('is-open');
        if (current === page) return;
        current = page;
        if (!cache[page]) cache[page] = patchSource(sources[page] || '<p>Halaman tidak tersedia.</p>');
        frame.srcdoc = cache[page];
      }

      document.getElementById('sidebarNav').addEventListener('click', (event) => {
        const button = event.target.closest('[data-page]');
        if (button) navigate(button.dataset.page, true);
      });
      document.querySelector('.logout-btn').addEventListener('click', () => navigate(1, true));
      document.getElementById('profileDropdown').addEventListener('click', (event) => {
        const button = event.target.closest('[data-page]');
        if (button) navigate(button.dataset.page, true);
      });

      const collapseBtn = document.getElementById('collapseBtn');
      function applyCollapsed(collapsed) {
        document.body.classList.toggle('sidebar-collapsed', collapsed);
        collapseBtn.innerHTML = collapsed
          ? '<i class="bi bi-chevron-double-right"></i>'
          : '<i class="bi bi-chevron-double-left"></i>';
        collapseBtn.setAttribute('aria-label', collapsed ? 'Buka sidebar' : 'Tutup sidebar');
        collapseBtn.title = collapsed ? 'Buka sidebar' : 'Tutup sidebar';
        try { localStorage.setItem('ryokouIndexCollapsed', collapsed ? '1' : '0'); } catch (_) {}
      }
      collapseBtn.addEventListener('click', () => applyCollapsed(!document.body.classList.contains('sidebar-collapsed')));
      try {
        if (localStorage.getItem('ryokouIndexCollapsed') === '1') applyCollapsed(true);
      } catch (_) {}

      document.getElementById('menuBtn').addEventListener('click', () => document.body.classList.toggle('drawer-open'));
      document.getElementById('mobileCloseBtn').addEventListener('click', closeDrawer);
      document.getElementById('sidebarOverlay').addEventListener('click', closeDrawer);
      document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { closeDrawer(); document.getElementById('profileDropdown').classList.remove('is-open'); } });
      window.addEventListener('resize', () => { if (window.innerWidth >= 992) closeDrawer(); });

      const trigger = document.getElementById('profileTrigger');
      trigger.addEventListener('click', (event) => {
        event.stopPropagation();
        const dropdown = document.getElementById('profileDropdown');
        const open = dropdown.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', (event) => {
        if (!event.target.closest('.profile-wrap')) {
          document.getElementById('profileDropdown').classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });

      document.getElementById('globalSearch').addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        const term = event.target.value.trim().toLowerCase();
        if (!term) return;
        const found = Object.keys(PAGES).find((key) => PAGES[key].title.toLowerCase().includes(term));
        if (found) navigate(found, true);
      });

      window.addEventListener('message', (event) => {
        const data = event.data;
        if (data && data.ryokouNavigate) navigate(data.ryokouNavigate, true);
      });

      window.addEventListener('hashchange', () => {
        const match = /^#page-(\d+)$/.exec(location.hash);
        if (match) navigate(match[1], false);
      });

      const initialMatch = /^#page-(\d+)$/.exec(location.hash);
      navigate(initialMatch ? initialMatch[1] : 1, !initialMatch);
    })();
  