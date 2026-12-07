(() => {
  'use strict';

  /* ===== DATA – diambil dari data kanonik RyokouStore ===== */
  const PAGE_SIZE = 5;
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const pad = value => String(value).padStart(2, '0');
  const fmtShort = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || '—';
    return `${pad(date.getDate())} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
  };
  const fmtClock = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return `${pad(date.getHours())}:${pad(date.getMinutes())} WIB`;
  };

  const fallbackTransactions = [
    { id: 'TRX-001', name: 'Hash Aurelia', phone: '081123456789', motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', start: '2026-10-18T09:00', end: '2026-10-19T09:00', days: 1, price: 83000, status: 'Terkonfirmasi', payment: 'Lunas', method: 'QRIS' },
    { id: 'TRX-002', name: 'Reyna Putri', phone: '081233445566', motor: 'Honda Beat Deluxe 2023/2024', plate: 'N 2234 AB', start: '2026-10-19T09:00', end: '2026-10-21T09:00', days: 2, price: 130000, status: 'Terkonfirmasi', payment: 'Lunas', method: 'QRIS' }
  ];

  function buildData() {
    const store = window.RyokouStore;
    const list = store ? store.getTransactions() : [];
    const source = list.length ? list : fallbackTransactions;
    return source.map(item => {
      const start = new Date(item.start);
      const end = new Date(item.end);
      const month = Number.isNaN(start.getTime()) ? '' : `${start.getFullYear()}-${pad(start.getMonth() + 1)}`;
      const done = item.status === 'Selesai';
      const paid = item.payment === 'Lunas';
      const fines = Number(item.fines?.late || 0) + Number(item.fines?.region || 0) + Number(item.fines?.damage || 0);
      return {
        id: item.id,
        range: `${fmtShort(item.start)} – ${fmtShort(item.end)}`,
        log: `Log: ${pad(start.getDate())}/${pad(start.getMonth() + 1)} ${fmtClock(item.start)}`,
        logBad: false,
        name: item.name,
        tier: 'MEMBER',
        phone: item.phone,
        verif: 'KTP & SIM C Valid',
        motor: item.motor,
        plate: item.plate,
        color: 'Unit RYOKOU',
        days: `${item.days || 1} Hari Sewa`,
        back: done ? `${fmtShort(item.end)} ${fmtClock(item.end)}` : `Jadwal ${fmtShort(item.end)}`,
        backNote: done ? 'Tepat Waktu (Selesai)' : (paid ? 'Sedang Berjalan' : 'Menunggu Pembayaran'),
        backBad: !paid,
        total: Number(item.price || 0),
        method: item.method || 'QRIS',
        ref: `INV-${String(item.id).replace('TRX-', '')}`,
        extra: fines ? `+Denda Rp ${fines.toLocaleString('id-ID')}` : '',
        status: fines ? 'fine' : 'done',
        note: paid ? 'Terverifikasi sistem' : 'Menunggu pembayaran',
        month
      };
    });
  }

  const DATA = buildData();
  const STATUS = { done:'Selesai / Lunas', fine:'Selesai + Denda Lunas', cancel:'Dibatalkan' };

  function renderKpis() {
    const total = DATA.length;
    const revenue = DATA.reduce((sum, item) => sum + item.total, 0);
    const onTime = DATA.filter(item => !item.backBad).length;
    const issues = DATA.filter(item => item.backBad).length;
    const store = window.RyokouStore;
    const transactions = store ? store.getTransactions() : [];
    const fines = transactions.reduce((sum, item) => sum
      + Number(item.fines?.late || 0) + Number(item.fines?.region || 0) + Number(item.fines?.damage || 0), 0);

    const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    set('kpiTotal', String(total));
    set('kpiRevenue', revenue.toLocaleString('id-ID'));
    set('kpiOnTime', String(onTime));
    set('kpiIssues', String(issues));
    set('kpiFines', `+Rp ${fines.toLocaleString('id-ID')} denda`);

    const accuracy = total ? (onTime / total) * 100 : 0;
    set('kpiAccuracy', `${accuracy.toFixed(accuracy === 100 ? 0 : 1)}%`);
    set('kpiOnTimeUnits', `${onTime} Unit`);

    const meter = document.querySelector('.rw-meter');
    if (meter) {
      const rounded = Math.round(accuracy);
      meter.setAttribute('aria-label', `${rounded} persen`);
      const fill = meter.querySelector('i');
      if (fill) fill.style.width = `${accuracy}%`;
    }

    const paid = transactions.filter(item => item.payment === 'Lunas').length;
    set('kpiDigital', `${paid} / ${transactions.length || total}`);

    const now = new Date();
    set('kpiSync', `${now.getDate()} ${['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][now.getMonth()]} ${now.getFullYear()}`);
  }

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const rp = (n) => 'Rp ' + n.toLocaleString('id-ID');
  const CHECK = '<svg viewBox="0 0 24 24" class="stroke"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>';
  const DOC   = '<svg viewBox="0 0 24 24" class="stroke"><path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/></svg>';

  const f = { q: $('#fSearch'), plat: $('#fPlat'), status: $('#fStatus'), metode: $('#fMetode'), bulan: $('#fBulan') };
  const rowsEl = $('#rows'), pager = $('#pager'), info = $('#pageInfo');
  const periodLabel = $('#periodLabel');
  let page = 1;

  const PERIOD_TEXT = { '2026-10': '1 Okt 2026 – 31 Okt 2026' };
  const updatePeriodLabel = () => {
    if (!periodLabel) return;
    const icon = periodLabel.querySelector('svg');
    periodLabel.textContent = PERIOD_TEXT[f.bulan.value] || 'Semua Periode';
    if (icon) periodLabel.prepend(icon);
  };

  /* isi opsi plat & metode dari data */
  const fill = (sel, vals) => [...new Set(vals)].sort().forEach((v) => sel.add(new Option(v, v)));
  fill(f.plat, DATA.map((d) => d.plate));
  fill(f.metode, DATA.map((d) => d.method));

  const filtered = () => {
    const q = f.q.value.trim().toLowerCase();
    return DATA.filter((d) =>
      (!q || [d.id, d.name, d.motor, d.plate].join(' ').toLowerCase().includes(q)) &&
      (!f.plat.value   || d.plate  === f.plat.value) &&
      (!f.status.value || d.status === f.status.value) &&
      (!f.metode.value || d.method === f.metode.value) &&
      (!f.bulan.value  || d.month  === f.bulan.value));
  };

  const row = (d) => `
    <tr>
      <td><b>${esc(d.id)}</b><small>${esc(d.range)}</small><small class="${d.logBad ? 'rw-bad' : ''}">${esc(d.log)}</small></td>
      <td><div class="rw-name"><b>${esc(d.name)}</b><span class="rw-tier ${d.tier.startsWith('MEMBER') ? 'rw-tier--m' : ''}">${esc(d.tier)}</span></div>
          <small>${esc(d.phone)}</small><span class="rw-ln">${d.status === 'cancel' ? '' : CHECK}${esc(d.verif)}</span></td>
      <td><b>${esc(d.motor)}</b><span class="rw-plate">${esc(d.plate)}</span><small>${esc(d.color)}</small></td>
      <td><b>${esc(d.days)}</b><small>${esc(d.back)}</small><small class="${d.backBad ? 'rw-bad' : 'rw-up'}">${esc(d.backNote)}</small></td>
      <td><b>${d.refund ? 'Rp 0 (Refund)' : rp(d.total)}</b><small>${esc(d.method)}</small>${d.ref ? `<small>${esc(d.ref)}</small>` : ''}${d.extra ? `<small class="rw-bad">${esc(d.extra)}</small>` : ''}</td>
      <td><span class="rw-st rw-st--${d.status}">${STATUS[d.status]}</span><small style="margin-top:6px">${esc(d.note)}</small></td>
      <td class="rw-noprint"><div class="rw-act">
        <button type="button" class="rw-btn rw-btn--dark rw-btn--sm" data-id="${esc(d.id)}" ${d.status === 'cancel' ? 'disabled' : ''}>${d.status === 'cancel' ? 'Log' : 'Bukti'}</button>${DOC}</div></td>
    </tr>`;

  function render() {
    const list  = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    page = Math.min(page, pages);
    const from = (page - 1) * PAGE_SIZE;
    const part = list.slice(from, from + PAGE_SIZE);

    rowsEl.innerHTML = part.length ? part.map(row).join('')
      : '<tr><td colspan="7" class="rw-empty">Tidak ada transaksi yang cocok dengan filter.</td></tr>';
    info.textContent = part.length
      ? `Menampilkan ${from + 1} - ${from + part.length} dari ${list.length} transaksi`
      : 'Menampilkan 0 dari 0 transaksi';

    let h = `<button type="button" data-p="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Sebelumnya">‹</button>`;
    for (let i = 1; i <= pages; i++) h += `<button type="button" data-p="${i}" class="${i === page ? 'is-on' : ''}" ${i === page ? 'aria-current="page"' : ''}>${i}</button>`;
    h += `<button type="button" data-p="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="Berikutnya">›</button>`;
    pager.innerHTML = h;
  }

  Object.values(f).forEach((el) => el.addEventListener(el === f.q ? 'input' : 'change', () => { page = 1; updatePeriodLabel(); render(); }));
  $('#fReset').addEventListener('click', () => {
    f.q.value = ''; f.plat.value = ''; f.status.value = ''; f.metode.value = ''; f.bulan.value = '2026-10';
    page = 1; updatePeriodLabel(); render();
  });
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-p]');
    if (b && !b.disabled) { page = +b.dataset.p; render(); }
  });

  /* ---------- Modal bukti ---------- */
  const modal = $('#proofModal');
  let opener = null;
  const closeModal = () => { modal.hidden = true; opener && opener.focus(); };

  rowsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b || b.disabled) return;
    const d = DATA.find((x) => x.id === b.dataset.id);
    opener = b;
    $('#proofBody').innerHTML = [
      ['ID Transaksi', d.id], ['Pelanggan', d.name], ['Unit', `${d.motor} (${d.plate})`],
      ['Metode', d.method], ['Referensi', d.ref || '-'], ['Total', rp(d.total) + (d.extra ? ` ${d.extra}` : '')],
      ['Status', STATUS[d.status]],
    ].map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    modal.hidden = false;
    $('#proofClose').focus();
  });
  $('#proofClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => e.target === modal && closeModal());
  document.addEventListener('keydown', (e) => e.key === 'Escape' && !modal.hidden && closeModal());

  /* ---------- Aksi header ---------- */
  const toast = $('#toast');
  $('#exportBtn').addEventListener('click', () => {
    toast.textContent = 'Ekspor laporan dimulai (demo – hubungkan ke backend).';
    toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (toast.hidden = true), 3000);
  });
  $('#printBtn').addEventListener('click', () => window.print());

  renderKpis();
  updatePeriodLabel();
  render();
})();