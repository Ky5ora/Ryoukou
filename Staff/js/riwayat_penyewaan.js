/**
 * riwayat_penyewaan.js – halaman Riwayat Penyewaan pegawai.
 * Logika mengikuti initRiwayat() di admin-report-pages.js (halaman admin), tapi tanpa Bootstrap.
 *
 * DATA: dibaca dari window.RyokouStore.getRentals() (ryokou-store.js) kalau ada isinya,
 * lalu localStorage 'ryokouAdminRentals_v1', dan terakhir DATA CONTOH di RENTALS_SEED.
 * Bentuk objek: { id, customer, phone, motor, plate, branch, start, end, days, total, fine, status, payment }
 */
(() => {
  'use strict';

  const LS_RENTAL = 'ryokouAdminRentals_v1';
  const INVOICE_PAGE = '6.invoice.html';
  const PER_PAGE = 5;

  /* ================= Helper ================= */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDateTime = (v) => {
    if (!v) return '—';
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return v;
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}.${pad(d.getMinutes())}`;
  };
  const fmtDate = (v) => {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? '—' : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  };
  const readLS = (key, fallback) => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } };
  const writeLS = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* penyimpanan penuh / mode privat */ } };

  const ICON_EYE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const ICON_RECEIPT = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>';
  const ICON_INBOX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6z"/></svg>';

  const toast = (message) => {
    const el = $('#rpToast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 3200);
  };

  const TONE = {
    'Selesai': 'green', 'Dibatalkan': 'red', 'Dalam Penyewaan': 'gold',
    'Menunggu Verifikasi': 'gold', 'Lunas': 'green', 'Belum Lunas': 'gold',
  };
  const pill = (text, tone) => `<span class="rh-pill ${tone}">${esc(text)}</span>`;
  const toneFor = (status) => TONE[status] || 'gray';

  const downloadCsv = (filename, header, rows) => {
    const cell = (v) => `"${String(v ?? '').replace(/"/g, '""').replace(/[\r\n]+/g, ' ')}"`;
    const text = [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    toast('Laporan berhasil diunduh (' + filename + ')');
  };

  /* ================= Data ================= */
  const RENTALS_SEED = [
    { id: 'TRX-001', customer: 'Hash Aurelia', phone: '081123456789', motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', branch: 'Malang · Lowokwaru', start: '2026-10-18T09:00', end: '2026-10-19T09:00', days: 1, total: 83000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
    { id: 'TRX-002', customer: 'Reyna Putri', phone: '081233445566', motor: 'Honda Beat Deluxe 2023/2024', plate: 'N 2234 AB', branch: 'Malang · Klojen', start: '2026-10-19T09:00', end: '2026-10-21T09:00', days: 2, total: 130000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
    { id: 'TRX-003', customer: 'Jett Oktavia', phone: '085799112233', motor: 'Honda Beat Deluxe 2026', plate: 'N 1234 KZ', branch: 'Batu · Sarimun', start: '2026-10-20T09:00', end: '2026-10-22T09:00', days: 2, total: 150000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
    { id: 'TRX-004', customer: 'Phoenix Saputra', phone: '082144556677', motor: 'Honda Beat Street 2024', plate: 'N 3234 CD', branch: 'Batu · Diponegoro', start: '2026-10-21T09:00', end: '2026-10-23T09:00', days: 2, total: 180000, fine: 0, status: 'Selesai', payment: 'Lunas' },
    { id: 'TRX-005', customer: 'Sova Mahendra', phone: '081322118899', motor: 'Honda Beat Street 2025', plate: 'N 5512 KP', branch: 'Malang · Lowokwaru', start: '2026-10-22T09:00', end: '2026-10-24T09:00', days: 2, total: 200000, fine: 0, status: 'Selesai', payment: 'Lunas' },
    { id: 'TRX-006', customer: 'Omen Blackwood', phone: '081288887777', motor: 'Honda Scoopy Prestige 2023', plate: 'N 6610 BS', branch: 'Batu · Sarimun', start: '2026-10-23T09:00', end: '2026-10-24T09:00', days: 1, total: 83000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
    { id: 'TRX-007', customer: 'Raze Oktaviani', phone: '081355667788', motor: 'Honda Vario CBS 2023', plate: 'N 7718 VQ', branch: 'Batu · Diponegoro', start: '2026-10-24T09:00', end: '2026-10-26T09:00', days: 2, total: 130000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
    { id: 'TRX-008', customer: 'Chamber Alfarizi', phone: '081977665544', motor: 'Honda Vario ABS 2022', plate: 'N 8821 KZ', branch: 'Malang · Klojen', start: '2026-10-25T09:00', end: '2026-10-27T09:00', days: 2, total: 150000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
    { id: 'TRX-009', customer: 'Yoru Maulana', phone: '081977665545', motor: 'Honda Trial by CRF 2024', plate: 'N 9930 AB', branch: 'Malang · Lowokwaru', start: '2026-10-26T09:00', end: '2026-10-28T09:00', days: 2, total: 180000, fine: 0, status: 'Selesai', payment: 'Lunas' },
    { id: 'TRX-010', customer: 'Sage Anggraini', phone: '081234567890', motor: 'Honda Beat Deluxe 2021/2022', plate: 'N 1144 MN', branch: 'Batu · Diponegoro', start: '2026-10-27T09:00', end: '2026-10-29T09:00', days: 2, total: 200000, fine: 0, status: 'Selesai', payment: 'Lunas' },
    { id: 'TRX-011', customer: 'Skye Maharani', phone: '081234567891', motor: 'Honda Vario 125 Street 2024', plate: 'N 2255 AB', branch: 'Malang · Lowokwaru', start: '2026-10-28T09:00', end: '2026-10-29T09:00', days: 1, total: 83000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
    { id: 'TRX-012', customer: 'Neon Safira', phone: '081234567892', motor: 'Honda Vario 125 Street 2024', plate: 'N 3366 CD', branch: 'Malang · Klojen', start: '2026-10-19T09:00', end: '2026-10-21T09:00', days: 2, total: 130000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
    { id: 'TRX-013', customer: 'Astra Valencia', phone: '081234567893', motor: 'Honda Vario 125 Street 2024', plate: 'N 4477 MN', branch: 'Batu · Sarimun', start: '2026-10-20T09:00', end: '2026-10-22T09:00', days: 2, total: 150000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' },
  ];

  const loadRentals = () => {
    try {
      const fromStore = window.RyokouStore?.getRentals?.();
      if (Array.isArray(fromStore) && fromStore.length) return fromStore;
    } catch { /* store belum siap, pakai cadangan di bawah */ }
    const fromLs = readLS(LS_RENTAL, null);
    return Array.isArray(fromLs) && fromLs.length ? fromLs : RENTALS_SEED;
  };
  const rentals = loadRentals();

  /* ================= Elemen ================= */
  const el = {
    tbody: $('#rpHistoryRows'),
    search: $('#rpHistorySearch'), status: $('#rpHistoryStatus'), branch: $('#rpHistoryBranch'),
    from: $('#rpHistoryFrom'), to: $('#rpHistoryTo'),
    info: $('#rpHistoryInfo'), prev: $('#rpHistoryPrev'), next: $('#rpHistoryNext'),
    modal: $('#riwayatDetailModal'), invoiceBtn: $('#rpHistoryInvoiceBtn'),
  };
  let page = 1;
  let detailId = null;

  /* ================= Filter ================= */
  const filtered = () => {
    const q = (el.search.value || '').trim().toLowerCase();
    const s = el.status.value || '';
    const b = el.branch.value || '';
    const start = el.from.value ? new Date(el.from.value + 'T00:00') : null;
    const end = el.to.value ? new Date(el.to.value + 'T23:59') : null;
    return rentals.filter((r) => {
      const d = new Date(r.start);
      return (!q || [r.id, r.customer, r.motor, r.plate, r.phone].some((v) => String(v).toLowerCase().includes(q)))
        && (!s || r.status === s) && (!b || r.branch === b)
        && (!start || d >= start) && (!end || d <= end);
    });
  };

  /* ================= Statistik ================= */
  const renderStats = () => {
    const done = rentals.filter((r) => r.status === 'Selesai');
    const set = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = v; };
    set('rpHistoryTotal', rentals.length);
    set('rpHistoryDone', done.length);
    set('rpHistoryCancel', rentals.filter((r) => r.status === 'Dibatalkan').length);
    set('rpHistoryRevenue', money(done.reduce((a, r) => a + Number(r.total || 0) + Number(r.fine || 0), 0)));
    set('rpHistoryFine', money(rentals.reduce((a, r) => a + Number(r.fine || 0), 0)));
  };

  /* ================= Tabel ================= */
  const renderTable = () => {
    const rows = filtered();
    const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
    page = Math.min(page, pages);
    const slice = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    el.tbody.innerHTML = slice.length ? slice.map((r) => `
      <tr data-id="${esc(r.id)}">
        <td class="rh-cell-main">${esc(r.id)}</td>
        <td>${esc(r.customer)}<span class="rh-cell-sub">${esc(r.phone)}</span></td>
        <td>${esc(r.motor)}<span class="rh-cell-sub">${esc(r.plate)} · ${esc(r.branch)}</span></td>
        <td>${fmtDate(r.start)} – ${fmtDate(r.end)}<span class="rh-cell-sub">${esc(r.days)} hari</span></td>
        <td class="rh-money">${money(r.total)}</td>
        <td>${r.fine ? `<span class="rh-late">${money(r.fine)}</span>` : '—'}</td>
        <td>${pill(r.status, toneFor(r.status))}<span class="rh-cell-sub">${pill(r.payment, toneFor(r.payment))}</span></td>
        <td><div class="rh-actions-cell">
          <button type="button" class="rh-btn rh-btn--sm" data-detail="${esc(r.id)}">${ICON_EYE} Detail</button>
          ${r.status === 'Selesai' ? `<a class="rh-btn rh-btn--sm" href="${INVOICE_PAGE}" data-invoice="${esc(r.id)}">${ICON_RECEIPT} Invoice</a>` : ''}
        </div></td>
      </tr>`).join('')
      : `<tr><td colspan="8"><div class="rh-empty">${ICON_INBOX}Belum ada transaksi yang cocok dengan filter.</div></td></tr>`;

    el.info.textContent = rows.length
      ? `Menampilkan ${((page - 1) * PER_PAGE) + 1}–${Math.min(page * PER_PAGE, rows.length)} dari ${rows.length} transaksi`
      : 'Menampilkan 0 transaksi';
    el.prev.disabled = page <= 1;
    el.next.disabled = page >= pages;
    $$('[data-page-number]').forEach((btn) => {
      const n = Number(btn.dataset.pageNumber);
      btn.classList.toggle('active', n === page);
      btn.style.display = n <= pages ? '' : 'none';
    });
  };

  /* ================= Invoice (disimpan ke store sebelum pindah halaman) ================= */
  const saveInvoiceFor = (r) => {
    const invoice = {
      id: r.id, customer: r.customer, phone: r.phone, motor: r.motor,
      date: fmtDateTime(r.start), duration: `${r.days} Hari`,
      pickup: 'Rental Motor RYOKOU - Malang', subtotal: money(r.total),
      service: money(10000), fine: money(r.fine),
      total: money(Number(r.total) + Number(r.fine) + 10000),
      paymentMethod: 'QRIS', paymentStatus: r.payment,
    };
    if (window.RyokouStore?.saveInvoice) window.RyokouStore.saveInvoice(invoice);
    else writeLS('ryokouInvoiceData', invoice);
  };

  /* ================= Modal detail ================= */
  const setText = (key, value) => $$(`[data-history-field="${key}"]`).forEach((n) => { n.textContent = value ?? '—'; });

  const openModal = (r) => {
    detailId = r.id;
    setText('id', r.id); setText('customer', r.customer); setText('phone', r.phone);
    setText('motor', `${r.motor} (${r.plate})`); setText('branch', r.branch);
    setText('period', `${fmtDateTime(r.start)} – ${fmtDateTime(r.end)}`);
    setText('status', r.status); setText('payment', r.payment);
    setText('total', money(r.total)); setText('fine', money(r.fine));
    setText('grand', money(Number(r.total) + Number(r.fine)));

    const badge = $('[data-history-field="statusBadge"]');
    if (badge) { badge.textContent = r.status; badge.className = 'rh-pill ' + toneFor(r.status); }

    const t0 = new Date(r.start).getTime();
    const steps = [
      { label: 'Pesanan dibuat', time: fmtDateTime(r.start), done: true },
      { label: 'Dokumen diverifikasi pegawai', time: fmtDateTime(new Date(t0 + 30 * 60000)), done: true },
      { label: 'Pembayaran ' + (r.payment === 'Lunas' ? 'diterima' : 'menunggu'), time: fmtDateTime(new Date(t0 + 60 * 60000)), done: r.payment === 'Lunas' },
      { label: 'Unit diserahkan', time: fmtDateTime(r.start), done: r.status !== 'Menunggu Verifikasi' && r.status !== 'Dibatalkan' },
      { label: 'Unit dikembalikan & diperiksa', time: fmtDateTime(r.end), done: r.status === 'Selesai' },
      { label: 'Transaksi selesai / invoice', time: r.status === 'Selesai' ? fmtDateTime(r.end) : '—', done: r.status === 'Selesai' },
    ];
    const current = steps.findIndex((s) => !s.done);
    $('#rpHistoryTimeline').innerHTML = steps.map((s, i) =>
      `<li class="${s.done ? 'done' : (i === current ? 'current' : '')}"><strong>${esc(s.label)}</strong><span>${esc(s.time)}</span></li>`
    ).join('');

    el.invoiceBtn.style.display = r.status === 'Selesai' ? '' : 'none';
    el.modal.hidden = false;
  };
  const closeModal = () => { el.modal.hidden = true; };

  /* ================= Event ================= */
  [el.search, el.from, el.to].forEach((n) => n.addEventListener('input', () => { page = 1; renderTable(); }));
  [el.status, el.branch].forEach((n) => n.addEventListener('change', () => { page = 1; renderTable(); }));
  el.prev.addEventListener('click', () => { page--; renderTable(); });
  el.next.addEventListener('click', () => { page++; renderTable(); });
  $$('[data-page-number]').forEach((btn) => btn.addEventListener('click', () => { page = Number(btn.dataset.pageNumber); renderTable(); }));

  el.tbody.addEventListener('click', (e) => {
    const inv = e.target.closest('a[data-invoice]');
    if (inv) {                       // simpan data invoice dulu, lalu biarkan link berjalan
      const rec = rentals.find((x) => x.id === inv.dataset.invoice);
      if (rec) saveInvoiceFor(rec);
      return;
    }
    const trigger = e.target.closest('[data-detail], tr[data-id]');
    const rec = rentals.find((x) => x.id === (trigger?.dataset.detail || trigger?.dataset.id));
    if (rec) openModal(rec);
  });

  el.invoiceBtn.addEventListener('click', () => {
    const rec = rentals.find((x) => x.id === detailId);
    if (rec) saveInvoiceFor(rec);
  });
  $('#rhModalClose').addEventListener('click', closeModal);
  $('#rhModalCancel').addEventListener('click', closeModal);
  el.modal.addEventListener('click', (e) => { if (e.target === el.modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.modal.hidden) closeModal(); });

  $('#rpHistoryExport').addEventListener('click', () => downloadCsv(
    'riwayat-penyewaan-ryokou.csv',
    ['ID', 'Pelanggan', 'Motor', 'Cabang', 'Mulai', 'Selesai', 'Total', 'Denda', 'Status', 'Pembayaran'],
    filtered().map((r) => [r.id, r.customer, r.motor, r.branch, fmtDateTime(r.start), fmtDateTime(r.end), r.total, r.fine, r.status, r.payment])
  ));
  $('#rpHistoryReset').addEventListener('click', () => {
    [el.search, el.from, el.to, el.status, el.branch].forEach((n) => { n.value = ''; });
    page = 1; renderTable(); toast('Filter riwayat direset.');
  });

  /* ================= Mulai ================= */
  renderStats();
  renderTable();
})();