/* RYOKOU - satu controller sidebar untuk semua halaman admin */
(() => {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar || sidebar.dataset.ryokouSidebarReady === '1') return;
  sidebar.dataset.ryokouSidebarReady = '1';

  const mobile = () => window.matchMedia('(max-width: 991.98px)').matches;
  const drawerMode = document.body.dataset.sidebarMode === 'drawer';
  const brand = sidebar.querySelector('#brandHeader, .brand, .side-brand') || sidebar;
  const main = document.querySelector('.main-area, .workflow-main, .main-content, .main-content-wrapper, main');

  // Satu tombol collapse desktop dengan bentuk dan ikon yang sama di semua halaman.
  let collapse = document.getElementById('ryokouSidebarCollapse');
  if (!collapse) {
    collapse = document.createElement('button');
    collapse.type = 'button';
    collapse.id = 'ryokouSidebarCollapse';
    collapse.className = 'ryokou-sidebar-collapse';
    collapse.setAttribute('aria-label', 'Tutup sidebar');
    collapse.title = 'Buka / Tutup Sidebar';
    collapse.innerHTML = '<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M14 9l-2 3 2 3"/></svg>';
    brand.appendChild(collapse);
  }

  // Pastikan ada pemicu drawer mobile di header halaman.
  let mobileTrigger = document.querySelector('#menuToggle, #mobileMenu, #mobileMenuBtn, #openMobileSidebarBtn, #toggleSidebarBtn, #sidebarToggle, .ryokou-mobile-menu, .mobile-menu, .menu-toggle, .sidebar-toggle, .add-mobile-menu');
  if (!mobileTrigger && main) {
    const header = main.querySelector('header, .topbar, .workflow-topbar');
    if (header) {
      mobileTrigger = document.createElement('button');
      mobileTrigger.type = 'button';
      mobileTrigger.className = 'ryokou-mobile-menu';
      mobileTrigger.innerHTML = '<i class="bi bi-list"></i>';
      mobileTrigger.setAttribute('aria-label', 'Buka menu');
      header.prepend(mobileTrigger);
    }
  }

  const overlay = document.getElementById('overlay') || document.getElementById('mobileBackdrop') || (() => {
    const el = document.createElement('div');
    el.id = 'ryokouSidebarOverlay';
    el.className = 'ryokou-sidebar-overlay';
    document.body.appendChild(el);
    return el;
  })();

  const setCollapsed = (collapsed) => {
    sidebar.classList.toggle('sidebar-collapsed', collapsed);
    sidebar.classList.toggle('sidebar-expanded', !collapsed);
    collapse.setAttribute('aria-label', collapsed ? 'Buka sidebar' : 'Tutup sidebar');
    collapse.title = collapsed ? 'Buka Sidebar' : 'Tutup Sidebar';
    collapse.classList.toggle('is-collapsed', collapsed);
  };
  const openMobile = () => {
    sidebar.classList.add('open', 'mobile-open');
    sidebar.classList.remove('-translate-x-full');
    overlay.classList.add('show');
    overlay.classList.remove('hidden');
    document.body.classList.add('ryokou-sidebar-open');
  };
  const closeMobile = () => {
    sidebar.classList.remove('open', 'mobile-open');
    sidebar.classList.add('-translate-x-full');
    overlay.classList.remove('show');
    overlay.classList.add('hidden');
    document.body.classList.remove('ryokou-sidebar-open');
  };

  collapse.addEventListener('click', () => {
    if (!mobile()) setCollapsed(!sidebar.classList.contains('sidebar-collapsed'));
    else closeMobile();
  });

  // Event delegation menangani tombol lama dari semua variasi halaman.
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('#menuToggle, #mobileMenu, #mobileMenuBtn, #openMobileSidebarBtn, #closeMobileSidebarBtn, #toggleSidebarBtn, .mobile-menu, .menu-toggle, .sidebar-toggle, .add-mobile-menu');
    if (trigger) {
      event.preventDefault();
      if (drawerMode && mobile()) {
        if (trigger.id === 'closeMobileSidebarBtn' || sidebar.classList.contains('mobile-open') || sidebar.classList.contains('open')) closeMobile();
        else openMobile();
      } else if (mobile()) {
        if (sidebar.classList.contains('mobile-open') || sidebar.classList.contains('open')) closeMobile();
        else openMobile();
      } else if (
        trigger.id === 'toggleSidebarBtn' ||
        trigger.id === 'sidebarToggle' ||
        trigger.classList.contains('sidebar-toggle')
      ) {
        setCollapsed(!sidebar.classList.contains('sidebar-collapsed'));
      }
    }
    if (event.target === overlay) closeMobile();
    if (event.target.closest('#sidebar a[href]') && mobile()) closeMobile();
  });

  window.addEventListener('resize', () => {
    if (mobile()) {
      closeMobile();
    } else {
      sidebar.classList.remove('open', 'mobile-open', '-translate-x-full');
      overlay.classList.remove('show');
      overlay.classList.add('hidden');
      document.body.classList.remove('ryokou-sidebar-open');
    }
  });
  if (mobile()) closeMobile();

  // Logout universal untuk semua halaman admin (tombol sidebar bisa <a> atau <button>).
  const sidebarLogout = document.getElementById('sidebarLogoutBtn');
  if (sidebarLogout) {
    sidebarLogout.addEventListener('click', (event) => {
      if (window.RyokouStore) window.RyokouStore.clearSession();
      else localStorage.removeItem('ryokouSession');
      if (sidebarLogout.tagName !== 'A') {
        event.preventDefault();
        window.location.href = '1.login.html';
      }
    });
  }

  // Highlight menu menjadi tanggung jawab admin-sidebar-component.js.
})();
