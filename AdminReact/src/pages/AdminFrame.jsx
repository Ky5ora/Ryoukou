import React, { useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';

const FILE_TO_ROUTE = {
  '5.dashboard.html': '/dashboard',
  '6.Kelola_data_motor.html': '/motor',
  '7.Kelola_transaksi.html': '/transaksi',
  '8.Info_penyewaan.html': '/info',
  '9.Pembayaran.html': '/pembayaran',
  '10.Pengembalian.html': '/pengembalian',
  '11.Riwayat_penyewaan.html': '/riwayat',
  '12.Laporan_data_motor.html': '/laporan-motor',
  '13.invoice.html': '/invoice',
  '14.Kelola_data_pegawai.html': '/pegawai',
  '15.Pengelolaan_akun_customer.html': '/akun-customer',
  'Pengaturan.html': '/pengaturan',
  '1.login.html': '/login',
};

function withEmbed(src) {
  try {
    const url = new URL(src, window.location.origin);
    url.searchParams.set('embed', '1');
    return url.pathname + url.search + url.hash;
  } catch {
    return src.includes('?') ? `${src}&embed=1` : `${src}?embed=1`;
  }
}

export default function AdminFrame({ src, title, full }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { search = '' } = useOutletContext() || {};
  const frameRef = useRef(null);
  const finalSrc = useMemo(() => withEmbed(src), [src]);
  const standalone = full || location.pathname === '/login';

  useEffect(() => {
    const handler = (e) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      const route = e.data && e.data.type === 'ryokou:navigate' ? e.data.route : null;
      if (route) navigate(route);
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [navigate]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      const selectors = ['#searchInput', '#globalSearchInput', '#pegawaiHeaderSearch', 'input[type="search"]', 'input[placeholder*="Cari"]', 'input[placeholder*="Pencarian"]', '.workflow-search input'];
      let input = null;
      for (const sel of selectors) { input = doc.querySelector(sel); if (input) break; }
      if (!input) return;
      if (input.value !== search) {
        input.value = search;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } catch {}
  }, [search, finalSrc]);

  const onLoad = (e) => {
    try {
      const win = e.currentTarget.contentWindow;
      const doc = e.currentTarget.contentDocument;
      if (!doc || !win) return;

      if (!doc.getElementById('react-embed-style')) {
        const style = doc.createElement('style');
        style.id = 'react-embed-style';
        style.textContent = `
          #admin-sidebar-root, .admin-sidebar, .admin-sidebar-overlay, #sidebarOverlay, .sidebar-overlay, #adminSidebarBackdrop, .backdrop, [data-admin-sidebar], nav.sidebar, aside.sidebar, .workflow-sidebar, #sidebar { display: none !important; width:0 !important; }
          body > .flex.min-h-screen > .flex-1 > header,
          body > .flex.min-h-screen > header,
          body header.sticky.top-0,
          body > div > header,
          body > .shell > .main-wrap > header,
          .topbar, .workflow-topbar, header.workflow-topbar { display: none !important; }
          .workflow-search, .search-wrap { ${standalone ? '' : 'display:none !important;'} }
          body { background: #F4F7F8 !important; margin: 0 !important; }
          body > .flex.min-h-screen { display: block !important; min-height: 100vh !important; width: 100% !important; }
          body > .flex.min-h-screen > .flex-1, body > .shell > .main-wrap, body > .shell { width: 100% !important; max-width: 100% !important; margin: 0 !important; min-height: 100vh !important; }
          body > .flex.min-h-screen > .flex-1 > main, body main, .content, .workflow-main, .workflow-content { min-height: 100vh !important; width: 100% !important; max-width: 100% !important; }
          #toggleSidebarBtn, #sidebarToggle, #ryokouSidebarCollapse, .ryokou-sidebar-collapse, .ryokou-mobile-menu, .burger, .mobile-menu-btn, .menu-toggle, #menuToggle { display: none !important; }
          .shell, .workflow-layout { display: block !important; }
        `;
        doc.head.appendChild(style);
      }

      const routeMap = FILE_TO_ROUTE;
      const postRoute = (route) => { try { window.parent.postMessage({ type: 'ryokou:navigate', route }, '*'); } catch {} };
      const mapHref = (href) => {
        if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:')) return null;
        try {
          const u = new URL(href, win.location.href);
          if (u.origin !== window.location.origin) return null;
          const file = decodeURIComponent(u.pathname.split('/').pop() || '');
          const route = routeMap[file];
          if (route) return route;
          if (u.pathname.includes('/admin/html/')) {
            u.searchParams.set('embed', '1');
            return u.pathname + u.search + u.hash;
          }
        } catch {}
        return null;
      };

      const patchLinks = (root = doc) => {
        root.querySelectorAll('a[href]').forEach((a) => {
          const href = a.getAttribute('href') || '';
          const mapped = mapHref(href);
          if (!mapped) return;
          if (mapped.startsWith('/')) {
            a.setAttribute('href', mapped);
            if (!a.__ryokouPatched) {
              a.__ryokouPatched = true;
              a.addEventListener('click', (ev) => {
                const r = mapHref(a.getAttribute('href') || '');
                if (r && r.startsWith('/')) { ev.preventDefault(); postRoute(r); }
              });
            }
          } else {
            a.setAttribute('href', mapped);
          }
        });
      };

      patchLinks(doc);
      if (!win.__ryokouObserver) {
        win.__ryokouObserver = new MutationObserver(() => patchLinks(doc));
        win.__ryokouObserver.observe(doc.documentElement, { childList: true, subtree: true });
      }
      if (!win.__ryokouNavPatched) {
        win.__ryokouNavPatched = true;
        const wrap = (orig) => function(...args) {
          try {
            const target = typeof args[0] === 'string' ? args[0] : args[0]?.url;
            const route = mapHref(target);
            if (route && route.startsWith('/')) { postRoute(route); return; }
          } catch {}
          return orig.apply(this, args);
        };
        try { win.location.assign = wrap(win.location.assign.bind(win.location)); } catch {}
        try { win.location.replace = wrap(win.location.replace.bind(win.location)); } catch {}
      }

      // sync current search on load
      setTimeout(() => {
        try {
          const selectors = ['#searchInput', '#globalSearchInput', '#pegawaiHeaderSearch', 'input[type="search"]', 'input[placeholder*="Cari"]', 'input[placeholder*="Pencarian"]', '.workflow-search input'];
          let input = null;
          for (const sel of selectors) { input = doc.querySelector(sel); if (input) break; }
          if (input && search) { input.value = search; input.dispatchEvent(new Event('input', { bubbles: true })); }
        } catch {}
      }, 150);
    } catch (err) {
      console.warn('embed inject failed', err);
    }
  };

  const style = standalone
    ? { padding: 0, height: '100vh', minHeight: '100vh', overflow: 'hidden', background: '#f4f7f8' }
    : undefined;
  const cls = standalone ? 'content frame-page frame-standalone' : 'content frame-page';

  return (
    <main className={cls} style={style}>
      <iframe ref={frameRef} title={title} src={finalSrc} onLoad={onLoad} style={{ width: '100%', height: '100%', border: 0, display: 'block', background: '#f4f7f8' }} />
    </main>
  );
}
