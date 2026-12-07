(() => {
      'use strict';

      const PAGES = {
        1:  { title: 'Login', subtitle: 'Masuk ke panel admin RYOKOU.', file: '1.login.html' },
        2:  { title: 'Verifikasi Email', subtitle: 'Konfirmasi alamat email admin.', file: '2.verify-email.html' },
        3:  { title: 'Verifikasi OTP', subtitle: 'Masukkan kode verifikasi satu kali.', file: '3.otp.html' },
        4:  { title: 'Reset Password', subtitle: 'Buat kata sandi baru.', file: '4.reset-password.html' },
        5:  { title: 'Dashboard', subtitle: 'Ringkasan unit, transaksi, dan pendapatan.', file: '5.dashboard.html' },
        6:  { title: 'Kelola Data Motor', subtitle: 'Kelola armada, filter, dan data unit.', file: '6.Kelola_data_motor.html' },
        7:  { title: 'Kelola Transaksi', subtitle: 'Kelola transaksi, verifikasi, dan walk-in.', file: '7.Kelola_transaksi.html' },
        8:  { title: 'Info Penyewaan', subtitle: 'Detail pesanan dan dokumen pendukung.', file: '8.Info_penyewaan.html' },
        9:  { title: 'Pembayaran', subtitle: 'Validasi bukti pembayaran.', file: '9.Pembayaran.html' },
        10: { title: 'Pengembalian', subtitle: 'Antrean dan pemeriksaan pengembalian.', file: '10.Pengembalian.html' },
        11: { title: 'Riwayat Penyewaan', subtitle: 'Riwayat transaksi dan ekspor data.', file: '11.Riwayat_penyewaan.html' },
        12: { title: 'Laporan Data Motor', subtitle: 'Laporan status dan pendapatan unit.', file: '12.Laporan_data_motor.html' },
        13: { title: 'Invoice', subtitle: 'Invoice pelanggan dan berbagi WhatsApp.', file: '13.invoice.html' },
        14: { title: 'Kelola Data Pegawai', subtitle: 'Kelola data dan akun pegawai.', file: '14.Kelola_data_pegawai.html' },
        15: { title: 'Pengelolaan Akun Customer', subtitle: 'Kelola akun pelanggan.', file: '15.Pengelolaan_akun_customer.html' },
        16: { title: 'Pengaturan Akun', subtitle: 'Profil dan preferensi akun admin.', file: 'Pengaturan.html' }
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
        '10.pengembalian.html': 10,
        '11.riwayat_penyewaan.html': 11, 'riwayat_penyewaan.html': 11,
        '12.laporan_data_motor.html': 12, 'laporan_data_motor.html': 12,
        '13.invoice.html': 13, 'invoice.html': 13,
        '14.kelola_data_pegawai.html': 14, 'kelola_data_pegawai.html': 14,
        '15.pengelolaan_akun_customer.html': 15, 'pengelolaan_akun_customer.html': 15,
        'pengaturan.html': 16,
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

      async function loadPage(page) {
        if (!cache[page]) {
          const response = await fetch(PAGES[page].file);
          if (!response.ok) throw new Error('HTTP ' + response.status);
          cache[page] = patchSource(await response.text());
        }
        if (current === page) frame.srcdoc = cache[page];
      }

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
        document.getElementById('pageCounter').textContent = String(page).padStart(2, '0') + ' / 16';
        closeDrawer();
        document.getElementById('profileDropdown').classList.remove('is-open');
        document.getElementById('profileTrigger').setAttribute('aria-expanded', 'false');
        if (current === page && cache[page]) return;
        current = page;
        loadPage(page).catch((error) => {
          if (current !== page) return;
          console.error('Gagal memuat halaman admin "' + PAGES[page].file + '".', error);
          frame.srcdoc = '<!doctype html><html lang="id"><meta charset="utf-8"><body style="font:14px sans-serif;padding:24px;color:#742d2d"><h2>Halaman gagal dimuat</h2><p>Periksa koneksi server lokal lalu muat ulang halaman.</p></body></html>';
        });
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
      const globalSearch = document.getElementById('globalSearch');
      if (globalSearch) globalSearch.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        const term = event.target.value.trim().toLowerCase();
        if (!term) return;
        const found = Object.keys(PAGES).find((key) => PAGES[key].title.toLowerCase().includes(term));
        if (found) showPage(found);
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
      navigate(initialMatch ? initialMatch[1] : 5, !initialMatch);
    })();
  
