/* RYOKOU Admin -interaksi halaman Pengembalian, Riwayat Penyewaan, dan Laporan Data Motor.
   Catatan: ini masih front-end demo. Data contoh disimpan sementara di localStorage. */
(() => {
  'use strict';

  const DEMO_NOW = new Date('2026-11-25T19:00:00');
  const LS_RETURN = 'ryokouAdminReturns_v1';
  const LS_RENTAL = 'ryokouAdminRentals_v1';
  const LS_MOTOR = 'ryokouAdminMotors_v1';

  const money = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const fmtDateTime = v => {
    if (!v) return '—';
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return v;
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}.${pad(d.getMinutes())}`;
  };
  const fmtDate = v => { const d = new Date(v); return Number.isNaN(d.getTime()) ? '—' : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const readLS = (key, fallback) => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } };
  const writeLS = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage penuh / private mode */ } };

  const syncFinishedRental = (id, fine) => {
    const store = window.RyokouStore;
    const transactionKey = store?.KEYS.transactions || 'ryokouAdminTransactions_v3';
    const rentalKey = store?.KEYS.rentals || LS_RENTAL;
    const transactions = store ? store.getTransactions() : readLS(transactionKey, []);
    const transaction = Array.isArray(transactions) ? transactions.find(item => item.id === id) : null;
    if (transaction) {
      transaction.status = 'Selesai';
      transaction.payment = 'Lunas';
      if (Number.isFinite(fine)) transaction.fines = { late: fine, region: 0, damage: 0 };
      if (store) store.saveTransactions(transactions); else writeLS(transactionKey, transactions);
    }
    const rentalList = store ? store.getRentals() : readLS(rentalKey, []);
    const rental = Array.isArray(rentalList) ? rentalList.find(item => item.id === id) : null;
    if (rental) {
      rental.status = 'Selesai';
      rental.payment = 'Lunas';
      if (Number.isFinite(fine)) rental.fine = fine;
      if (store) store.saveRentals(rentalList); else writeLS(rentalKey, rentalList);
    }
  };
  const toast = message => {
    const el = document.getElementById('rpToast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._rpTimer);
    el._rpTimer = setTimeout(() => el.classList.remove('show'), 3200);
  };
  const pill = (text, tone) => `<span class="rp-pill ${tone}">${esc(text)}</span>`;
  const toneForStatus = status => ({
    'Terjadwal': 'blue', 'Menunggu Pemeriksaan': 'gold', 'Dalam Pemeriksaan': 'blue',
    'Selesai': 'green', 'Terlambat': 'red', 'Dibatalkan': 'red', 'Dalam Penyewaan': 'gold',
    'Menunggu Verifikasi': 'gold', 'Tersedia': 'green', 'Disewa': 'gold', 'Perbaikan': 'red',
    'Lunas': 'green', 'Belum Lunas': 'gold'
  }[status] || 'gray');
  const csv = (filename, header, rows) => {
    const sep = '\u0001';
    const lines = [header.join(sep), ...rows.map(r => r.map(v => String(v ?? '').replace(/\t|\n/g, ' ')).join(sep))];
    const blob = new Blob(['\ufeff' + lines.join('\n').replaceAll(sep, ';')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    toast('Laporan berhasil diunduh (' + filename + ')');
  };

  /* ---------- DATA CONTOH ---------- */
  const returnsSeed = [
    { id: 'TRX-001', customer: 'Hash Aurelia', phone: '081123456789', motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', branch: 'Batu · Sarimun', start: '2026-11-23T16:00', deadline: '2026-11-25T16:00', returnAt: '2026-11-25T18:30', location: 'Jl. Sarimun No. 8, Batu', guarantee: 'KTP asli ditahan', rentTotal: 83000, lateRate: 10000, status: 'Menunggu Pemeriksaan', payment: 'Lunas' },
    { id: 'TRX-002', customer: 'Reyna Putri', phone: '081233445566', motor: 'Honda Beat Deluxe 2023/2024', plate: 'N 2234 AB', branch: 'Malang · Lowokwaru', start: '2026-11-24T09:00', deadline: '2026-11-25T09:00', returnAt: '', location: 'Rental RYOKOU Malang', guarantee: 'SIM C ditahan', rentTotal: 130000, lateRate: 10000, status: 'Terjadwal', payment: 'Lunas' },
    { id: 'TRX-003', customer: 'Jett Oktavia', phone: '085799112233', motor: 'Honda Beat Deluxe 2026', plate: 'N 1234 KZ', branch: 'Batu · Diponegoro', start: '2026-11-24T11:00', deadline: '2026-11-26T11:00', returnAt: '', location: 'Jl. Diponegoro No. 21, Batu', guarantee: 'KTP asli ditahan', rentTotal: 150000, lateRate: 12000, status: 'Terjadwal', payment: 'Lunas' },
    { id: 'TRX-004', customer: 'Phoenix Saputra', phone: '082144556677', motor: 'Honda Beat Street 2024', plate: 'N 3234 CD', branch: 'Malang · Klojen', start: '2026-11-22T08:00', deadline: '2026-11-25T08:00', returnAt: '2026-11-25T11:00', location: 'Rental RYOKOU Klojen', guarantee: 'KTP + SIM ditahan', rentTotal: 180000, lateRate: 20000, status: 'Dalam Pemeriksaan', payment: 'Lunas' },
    { id: 'TRX-005', customer: 'Sova Mahendra', phone: '081322118899', motor: 'Honda Beat Street 2025', plate: 'N 5512 KP', branch: 'Malang · Lowokwaru', start: '2026-11-21T10:00', deadline: '2026-11-24T10:00', returnAt: '2026-11-24T10:20', location: 'Rental RYOKOU Malang', guarantee: 'KTP asli ditahan', rentTotal: 200000, lateRate: 10000, status: 'Selesai', payment: 'Lunas' }
  ];

  const rentalsSeed = [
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
    { id: 'TRX-013', customer: 'Astra Valencia', phone: '081234567893', motor: 'Honda Vario 125 Street 2024', plate: 'N 4477 MN', branch: 'Batu · Sarimun', start: '2026-10-20T09:00', end: '2026-10-22T09:00', days: 2, total: 150000, fine: 0, status: 'Dalam Penyewaan', payment: 'Lunas' }
  ];

  const motorsSeed = [
    { id: 'MTR-001', name: 'Honda Beat Deluxe', brand: 'Honda', type: 'Beat Deluxe', plate: 'N 1234 KZ', stnkNumber: 'STNK-MTR-001', taxYear: 2026, year: 2024, branch: 'Malang · Lowokwaru', status: 'Tersedia', price: 83000, days: 12, revenue: 996000, condition: 'Baik', lastService: '2026-10-12', nextService: '2026-12-12', photo: 'beat-biru.png' },
    { id: 'MTR-002', name: 'Honda Scoopy', brand: 'Honda', type: 'Scoopy', plate: 'N 2234 AB', stnkNumber: 'STNK-MTR-002', taxYear: 2026, year: 2023, branch: 'Batu · Sarimun', status: 'Disewa', price: 90000, days: 15, revenue: 1350000, condition: 'Baik', lastService: '2026-09-28', nextService: '2026-11-28', photo: 'scoopy-krem.png' },
    { id: 'MTR-003', name: 'Honda Vario 125', brand: 'Honda', type: 'Vario 125', plate: 'N 3234 CD', stnkNumber: 'STNK-MTR-003', taxYear: 2026, year: 2024, branch: 'Batu · Diponegoro', status: 'Perbaikan', repairStart: '2026-11-20', price: 95000, days: 8, revenue: 760000, condition: 'Rusak ringan', lastService: '2026-11-20', nextService: '2026-12-20', photo: 'vario-hitam.png' },
    { id: 'MTR-004', name: 'Yamaha NMAX', brand: 'Yamaha', type: 'NMAX 155', plate: 'N 4421 MN', stnkNumber: 'STNK-MTR-004', taxYear: 2026, year: 2025, branch: 'Malang · Klojen', status: 'Disewa', price: 125000, days: 18, revenue: 2250000, condition: 'Baik', lastService: '2026-10-05', nextService: '2026-12-05', photo: 'motor-trail.png' },
    { id: 'MTR-005', name: 'Honda Beat Street', brand: 'Honda', type: 'Beat Street', plate: 'N 5512 KP', stnkNumber: 'STNK-MTR-005', taxYear: 2026, year: 2023, branch: 'Malang · Lowokwaru', status: 'Tersedia', price: 83000, days: 10, revenue: 830000, condition: 'Baik', lastService: '2026-08-15', nextService: '2026-10-15', photo: 'beat-merah.png' },
    { id: 'MTR-006', name: 'Honda Beat', brand: 'Honda', type: 'Beat', plate: 'N 6610 BS', stnkNumber: 'STNK-MTR-006', taxYear: 2026, year: 2022, branch: 'Batu · Sarimun', status: 'Tersedia', price: 70000, days: 21, revenue: 1470000, condition: 'Perlu pemeriksaan', lastService: '2026-11-02', nextService: '2027-01-02', photo: 'beat-putih.png' },
    { id: 'MTR-007', name: 'Honda Vario 160', brand: 'Honda', type: 'Vario 160', plate: 'N 7718 VQ', stnkNumber: 'STNK-MTR-007', taxYear: 2026, year: 2025, branch: 'Batu · Diponegoro', status: 'Tersedia', price: 110000, days: 6, revenue: 660000, condition: 'Baik', lastService: '2026-11-11', nextService: '2027-01-11', photo: 'vario-merah.png' },
    { id: 'MTR-008', name: 'Honda Beat Krem', brand: 'Honda', type: 'Beat', plate: 'N 8890 KR', stnkNumber: 'STNK-MTR-008', taxYear: 2026, year: 2023, branch: 'Malang · Klojen', status: 'Perbaikan', repairStart: '2026-11-22', price: 75000, days: 9, revenue: 675000, condition: 'Rusak', lastService: '2026-11-22', nextService: '2026-12-22', photo: 'beat-krem.png' },
    { id: 'MTR-009', name: 'Honda Trial by CRF 2024', brand: 'Honda', type: 'Trial by CRF 2024', plate: 'N 9101 XXX', stnkNumber: 'STNK-MTR-009', taxYear: 2026, year: 2024, branch: '', status: 'Tersedia', price: 86000, days: 5, revenue: 430000, condition: 'Baik', lastService: '2026-10-19', nextService: '2026-12-19', photo: 'motor-trail.png' },
    { id: 'MTR-010', name: 'Honda Beat Deluxe 2021/2022', brand: 'Honda', type: 'Beat Deluxe 2021/2022', plate: 'N 9101 XXX', stnkNumber: 'STNK-MTR-010', taxYear: 2026, year: 2022, branch: '', status: 'Tersedia', price: 86000, days: 7, revenue: 602000, condition: 'Baik', lastService: '2026-10-20', nextService: '2026-12-20', photo: 'beat-merah-hitam.png' },
    { id: 'MTR-011', name: 'Honda Beat Street 2024', brand: 'Honda', type: 'Beat Street 2024', plate: 'N 9101 XXX', stnkNumber: 'STNK-MTR-011', taxYear: 2026, year: 2024, branch: '', status: 'Disewa', price: 86000, days: 14, revenue: 1204000, condition: 'Baik', lastService: '2026-10-22', nextService: '2026-12-22', photo: 'beat-merah.png' },
    { id: 'MTR-012', name: 'Honda Beat Street 2025', brand: 'Honda', type: 'Beat Street 2025', plate: 'N 9101 XXX', stnkNumber: 'STNK-MTR-012', taxYear: 2026, year: 2025, branch: '', status: 'Disewa', price: 86000, days: 14, revenue: 1204000, condition: 'Baik', lastService: '2026-10-25', nextService: '2026-12-25', photo: 'beat-putih.png' },
    { id: 'MTR-013', name: 'Honda Vario 125 Street 2024', brand: 'Honda', type: 'Vario 125 Street 2024', plate: 'N 9101 XXX', stnkNumber: 'STNK-MTR-013', taxYear: 2026, year: 2024, branch: '', status: 'Perbaikan', repairStart: '2026-11-28', price: 86000, days: 7, revenue: 602000, condition: 'Perlu diperiksa', lastService: '2026-11-28', nextService: '2026-12-28', photo: 'vario-hitam.png' }
  ];

  const returns = readLS(LS_RETURN, returnsSeed);
  const rentals = readLS(LS_RENTAL, rentalsSeed);
  const savedMotors = readLS(LS_MOTOR, []);
  const savedMotorById = new Map(savedMotors.map(motor => [motor.id, motor]));
  const motors = [
    ...motorsSeed.map(seed => {
      const motor = { ...seed, ...savedMotorById.get(seed.id) };
      return {
        ...motor,
        stnkNumber: motor.stnkNumber || seed.stnkNumber || '—',
        taxYear: motor.taxYear || seed.taxYear || '—',
        repairStart: motor.repairStart || seed.repairStart || ''
      };
    }),
    ...savedMotors.filter(motor => !motorsSeed.some(seed => seed.id === motor.id))
  ];

  /* ================= PENGEMBALIAN ================= */
  function lateInfo(deadline, actual, rate) {
    if (!deadline || !actual) return { hours: 0, amount: 0 };
    const diff = new Date(actual).getTime() - new Date(deadline).getTime();
    if (!Number.isFinite(diff) || diff <= 0) return { hours: 0, amount: 0 };
    const hours = Math.ceil(diff / 3600000);
    return { hours, amount: hours * Number(rate || 0) };
  }

  function initPengembalian() {
    const tbody = document.getElementById('rpReturnRows');
    const search = document.getElementById('rpReturnSearch');
    const statusFilter = document.getElementById('rpReturnStatus');
    const branchFilter = document.getElementById('rpReturnBranch');
    const chips = document.querySelectorAll('[data-return-chip]');
    let filterStatus = '';
    let selectedId = null;
    let draft = {};

    const filtered = () => {
      const q = (search?.value || '').trim().toLowerCase();
      const branch = branchFilter?.value || '';
      const status = filterStatus || statusFilter?.value || '';
      return returns.filter(r => {
        const matchQ = !q || [r.id, r.customer, r.motor, r.plate, r.phone].some(v => String(v).toLowerCase().includes(q));
        const matchBranch = !branch || r.branch === branch;
        const overdue = new Date(r.deadline) < DEMO_NOW && r.status !== 'Selesai';
        const matchStatus = !status || (status === 'Terlambat' ? overdue : r.status === status);
        return matchQ && matchBranch && matchStatus;
      });
    };

    function renderTable() {
      const rows = filtered();
      if (!tbody) return;
      tbody.innerHTML = rows.length ? rows.map(r => {
        const overdue = new Date(r.deadline) < DEMO_NOW && r.status !== 'Selesai';
        return `<tr data-id="${esc(r.id)}" class="${selectedId === r.id ? 'rp-selected' : ''} ${overdue ? 'rp-overdue' : ''}">
          <td class="rp-cell-main">${esc(r.id)}</td>
          <td>${esc(r.customer)}<span class="rp-cell-sub">${esc(r.phone)}</span></td>
          <td>${esc(r.motor)}<span class="rp-cell-sub">${esc(r.plate)}</span></td>
          <td>${esc(r.branch)}</td>
          <td>${fmtDateTime(r.deadline)}</td>
          <td>${overdue ? '<span class="rp-late"><i class="bi bi-exclamation-triangle"></i> Terlambat</span>' : pill(r.status, toneForStatus(r.status))}</td>
          <td><button type="button" class="workflow-btn" data-open-return="${esc(r.id)}"><i class="bi bi-arrow-right"></i> Proses</button></td>
        </tr>`;
      }).join('') : `<tr><td colspan="7"><div class="rp-empty"><i class="bi bi-inbox"></i>Tidak ada pengembalian yang cocok dengan filter.</div></td></tr>`;
      const info = document.getElementById('rpReturnInfo');
      if (info) info.textContent = `Menampilkan ${rows.length} dari ${returns.length} data pengembalian`;
    }

    function renderStats() {
      const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
      set('rpReturnToday', returns.filter(r => fmtDate(r.deadline) === fmtDate(DEMO_NOW)).length);
      set('rpReturnWaiting', returns.filter(r => r.status === 'Menunggu Pemeriksaan').length);
      set('rpReturnLate', returns.filter(r => new Date(r.deadline) < DEMO_NOW && r.status !== 'Selesai').length);
      set('rpReturnDone', returns.filter(r => r.status === 'Selesai').length);
    }

    function renderDetail(r) {
      selectedId = r.id;
      draft = Object.assign({}, r, draft.id === r.id ? draft : {});
      const set = (sel, value) => { const el = document.querySelector(sel); if (el) el.value = value ?? ''; };
      const text = (key, value) => { document.querySelectorAll(`[data-return-field="${key}"]`).forEach(el => el.textContent = value ?? '—'); };

      text('id', r.id); text('customer', r.customer); text('phone', r.phone);
      text('motor', r.motor); text('plate', r.plate); text('branch', r.branch);
      text('location', r.location); text('guarantee', r.guarantee);
      text('rentTotal', money(r.rentTotal)); text('lateRate', money(r.lateRate) + ' / jam');
      text('period', `${fmtDateTime(r.start)} s.d. ${fmtDateTime(r.deadline)}`);
      text('pillStatus', r.status);
      const statusEl = document.getElementById('rpReturnStatusPill');
      if (statusEl) statusEl.className = 'rp-pill ' + toneForStatus(r.status);

      set('#returnDeadline', r.deadline);
      set('#returnActual', draft.returnAt || '');
      set('#returnCondition', draft.condition || 'Baik');
      set('#returnNote', draft.note || '');
      set('#fineDamage', draft.damageFine || 0);
      set('#fineRegion', '');
      document.getElementById('fineRegion') && (document.getElementById('fineRegion').checked = !!draft.regionFine);
      const selfRadio = document.getElementById('returnBySelf');
      const repRadio = document.getElementById('returnByProxy');
      if (selfRadio && repRadio) {
        const isProxy = !!draft.proxy;
        selfRadio.checked = !isProxy; repRadio.checked = isProxy;
        toggleProxy(isProxy);
      }
      set('#proxyName', draft.proxyName || ''); set('#proxyRelation', draft.proxyRelation || '');
      document.querySelectorAll('.rp-photo-tile').forEach(t => t.classList.remove('has-image'));
      updateFine();
    }

    function toggleProxy(isProxy) {
      const box = document.getElementById('rpProxyForm');
      if (box) box.classList.toggle('is-hidden', !isProxy);
    }

    function updateFine() {
      const r = returns.find(x => x.id === selectedId);
      if (!r) return;
      const deadline = document.getElementById('returnDeadline')?.value || r.deadline;
      const actual = document.getElementById('returnActual')?.value || '';
      const late = lateInfo(deadline, actual, r.lateRate);
      const region = document.getElementById('fineRegion')?.checked ? 300000 : 0;
      const damage = Math.max(0, Number(document.getElementById('fineDamage')?.value || 0));
      const totalFine = late.amount + region + damage;
      const setText = (key, value) => document.querySelectorAll(`[data-fine-field="${key}"]`).forEach(el => el.textContent = value);
      setText('hours', late.hours + ' jam');
      setText('late', money(late.amount));
      setText('region', money(region));
      setText('damage', money(damage));
      setText('fineTotal', money(totalFine));
      setText('grandTotal', money(r.rentTotal + totalFine));
      const info = document.getElementById('rpLateInfo');
      if (info) info.innerHTML = late.hours
        ? `<i class="bi bi-exclamation-triangle"></i><span>Keterlambatan <b>${late.hours} jam</b> × ${money(r.lateRate)} = <b>${money(late.amount)}</b>. Denda otomatis mengikuti tarif per jam unit.</span>`
        : `<i class="bi bi-info-circle"></i><span>Belum ada keterlambatan. Isi waktu pengembalian aktual untuk menghitung denda otomatis.</span>`;
    }

    function collectDraft() {
      if (!selectedId) return;
      Object.assign(draft, {
        returnAt: document.getElementById('returnActual')?.value || '',
        condition: document.getElementById('returnCondition')?.value || 'Baik',
        note: document.getElementById('returnNote')?.value || '',
        damageFine: Math.max(0, Number(document.getElementById('fineDamage')?.value || 0)),
        regionFine: !!document.getElementById('fineRegion')?.checked,
        proxy: !!document.getElementById('returnByProxy')?.checked,
        proxyName: document.getElementById('proxyName')?.value || '',
        proxyRelation: document.getElementById('proxyRelation')?.value || ''
      });
      const index = returns.findIndex(x => x.id === selectedId);
      if (index >= 0) {
        const safeDraft = Object.assign({}, draft);
        delete safeDraft.status; // status dikelola oleh alur selesai, bukan draft
        returns[index] = Object.assign({}, returns[index], safeDraft);
      }
      writeLS(LS_RETURN, returns);
    }

    function validateFinal() {
      const missing = [];
      if (!draft.returnAt) missing.push('waktu pengembalian aktual');
      if (!document.getElementById('returnActual')?.value) missing.push('waktu pengembalian aktual');
      const photos = document.querySelectorAll('.rp-photo-tile input[type=file]');
      photos.forEach((input, i) => { if (!input.files.length) missing.push(['foto depan', 'foto belakang', 'foto samping kiri', 'foto samping kanan'][i]); });
      if (draft.proxy) {
        if (!draft.proxyName.trim()) missing.push('nama penerima kuasa');
        if (!draft.proxyRelation.trim()) missing.push('hubungan penerima kuasa');
        const surat = document.getElementById('proxyLetter');
        const bukti = document.getElementById('proxyProof');
        if (surat && !surat.files.length) missing.push('surat pertanggungjawaban');
        if (bukti && !bukti.files.length) missing.push('bukti penyewa tidak hadir');
      }
      return missing;
    }

    [search, statusFilter, branchFilter].forEach(el => el?.addEventListener('input', renderTable));
    [statusFilter, branchFilter].forEach(el => el?.addEventListener('change', renderTable));
    chips.forEach(chip => chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active')); chip.classList.add('active');
      filterStatus = chip.dataset.returnChip || '';
      renderTable();
    }));
    tbody?.addEventListener('click', e => {
      const btn = e.target.closest('[data-open-return], tr[data-id]');
      const id = btn?.dataset.openReturn || btn?.dataset.id;
      const r = returns.find(x => x.id === id);
      if (r) { renderDetail(r); renderTable(); document.getElementById('rpReturnForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    ['returnActual', 'returnDeadline', 'fineDamage'].forEach(id => document.getElementById(id)?.addEventListener('input', () => { updateFine(); collectDraft(); }));
    document.getElementById('fineRegion')?.addEventListener('change', () => { updateFine(); collectDraft(); });
    document.getElementById('returnBySelf')?.addEventListener('change', () => toggleProxy(false));
    document.getElementById('returnByProxy')?.addEventListener('change', () => toggleProxy(true));
    ['proxyName', 'proxyRelation', 'returnCondition', 'returnNote'].forEach(id => document.getElementById(id)?.addEventListener('input', collectDraft));
    document.querySelectorAll('.rp-photo-tile input[type=file]').forEach(input => input.addEventListener('change', () => {
      const tile = input.closest('.rp-photo-tile');
      const img = tile?.querySelector('img');
      if (input.files[0] && img) { img.src = URL.createObjectURL(input.files[0]); tile.classList.add('has-image'); }
    }));
    document.getElementById('saveReturnBtn')?.addEventListener('click', () => {
      if (!selectedId) return toast('Pilih transaksi pengembalian terlebih dahulu.');
      collectDraft();
      toast('Draft pemeriksaan ' + selectedId + ' tersimpan di browser.');
    });
    document.getElementById('finishReturnBtn')?.addEventListener('click', () => {
      if (!selectedId) return toast('Pilih transaksi pengembalian terlebih dahulu.');
      collectDraft();
      const missing = validateFinal();
      if (missing.length) return toast('Lengkapi: ' + missing.join(', ') + '.');
      const r = returns.find(x => x.id === selectedId);
      r.status = 'Selesai';
      writeLS(LS_RETURN, returns);
      const late = lateInfo(
        document.getElementById('returnDeadline')?.value || r.deadline,
        document.getElementById('returnActual')?.value || r.returnAt,
        r.lateRate
      );
      const damage = Math.max(0, Number(document.getElementById('fineDamage')?.value || 0));
      const region = document.getElementById('fineRegion')?.checked ? 300000 : 0;
      const finalFine = late.amount + region + damage;
      syncFinishedRental(selectedId, finalFine);
      const invoice = {
        id: r.id, customer: r.customer, phone: r.phone,
        motor: `${r.motor} (${r.plate})`, date: fmtDateTime(r.start),
        duration: `${r.days || 1} Hari`, pickup: 'Rental Motor RYOKOU - Malang',
        subtotal: money(r.rentTotal), service: money(10000), fine: money(finalFine),
        total: money(Number(r.rentTotal) + finalFine + 10000),
        paymentMethod: 'QRIS', paymentStatus: 'Lunas'
      };
      if (window.RyokouStore) window.RyokouStore.saveInvoice(invoice);
      else writeLS('ryokouInvoiceData', invoice);
      renderTable(); renderStats();
      toast('Pengembalian ' + selectedId + ' selesai. Transaksi, invoice, dan riwayat ikut diperbarui.');
    });
    document.getElementById('resetReturnBtn')?.addEventListener('click', () => {
      draft = {}; if (selectedId) { const r = returns.find(x => x.id === selectedId); if (r) renderDetail(Object.assign({}, r, { returnAt: '' })); }
      toast('Form pemeriksaan diatur ulang.');
    });
    document.getElementById('rpReturnExport')?.addEventListener('click', () => csv('pengembalian-ryokou.csv', ['ID', 'Pelanggan', 'Motor', 'Cabang', 'Jadwal', 'Status'], filtered().map(r => [r.id, r.customer, r.motor, r.branch, fmtDateTime(r.deadline), r.status])));

    renderStats();
    if (returns[0]) renderDetail(returns[0]);
    renderTable();
  }

  /* ================= RIWAYAT PENYEWAAAN ================= */
  function initRiwayat() {
    const tbody = document.getElementById('rpHistoryRows');
    const search = document.getElementById('rpHistorySearch');
    const status = document.getElementById('rpHistoryStatus');
    const branch = document.getElementById('rpHistoryBranch');
    const from = document.getElementById('rpHistoryFrom');
    const to = document.getElementById('rpHistoryTo');
    const perPage = 5;
    let page = 1;
    let detailId = null;

    const filtered = () => {
      const q = (search?.value || '').trim().toLowerCase();
      const s = status?.value || '', b = branch?.value || '';
      const start = from?.value ? new Date(from.value + 'T00:00') : null;
      const end = to?.value ? new Date(to.value + 'T23:59') : null;
      return rentals.filter(r => {
        const d = new Date(r.start);
        return (!q || [r.id, r.customer, r.motor, r.plate, r.phone].some(v => String(v).toLowerCase().includes(q)))
          && (!s || r.status === s) && (!b || r.branch === b)
          && (!start || d >= start) && (!end || d <= end);
      });
    };

    function renderStats() {
      const done = rentals.filter(r => r.status === 'Selesai');
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('rpHistoryTotal', rentals.length);
      set('rpHistoryDone', done.length);
      set('rpHistoryCancel', rentals.filter(r => r.status === 'Dibatalkan').length);
      set('rpHistoryRevenue', money(done.reduce((a, r) => a + Number(r.total || 0) + Number(r.fine || 0), 0)));
      set('rpHistoryFine', money(rentals.reduce((a, r) => a + Number(r.fine || 0), 0)));
    }

    function renderTable() {
      const rows = filtered();
      const pages = Math.max(1, Math.ceil(rows.length / perPage));
      page = Math.min(page, pages);
      const slice = rows.slice((page - 1) * perPage, page * perPage);
      if (tbody) tbody.innerHTML = slice.length ? slice.map(r => `<tr data-id="${esc(r.id)}">
        <td class="rp-cell-main">${esc(r.id)}</td>
        <td>${esc(r.customer)}<span class="rp-cell-sub">${esc(r.phone)}</span></td>
        <td>${esc(r.motor)}<span class="rp-cell-sub">${esc(r.plate)} · ${esc(r.branch)}</span></td>
        <td>${fmtDate(r.start)} – ${fmtDate(r.end)}<span class="rp-cell-sub">${r.days} hari</span></td>
        <td class="rp-money">${money(r.total)}</td>
        <td>${r.fine ? '<span class="rp-late">' + money(r.fine) + '</span>' : '—'}</td>
        <td>${pill(r.status, toneForStatus(r.status))}<span class="rp-cell-sub">${pill(r.payment, toneForStatus(r.payment))}</span></td>
        <td><button type="button" class="workflow-btn" data-detail="${esc(r.id)}"><i class="bi bi-eye"></i> Detail</button> ${r.status === 'Selesai' ? `<a class="workflow-btn" href="13.invoice.html"><i class="bi bi-receipt"></i> Invoice</a>` : ''}</td>
      </tr>`).join('') : `<tr><td colspan="8"><div class="rp-empty"><i class="bi bi-inbox"></i>Belum ada transaksi yang cocok dengan filter.</div></td></tr>`;
      const info = document.getElementById('rpHistoryInfo');
      if (info) info.textContent = rows.length ? `Menampilkan ${((page - 1) * perPage) + 1}–${Math.min(page * perPage, rows.length)} dari ${rows.length} transaksi` : 'Menampilkan 0 transaksi';
      const prev = document.getElementById('rpHistoryPrev'); const next = document.getElementById('rpHistoryNext');
      if (prev) prev.disabled = page <= 1;
      if (next) next.disabled = page >= pages;
      document.querySelectorAll('[data-page-number]').forEach(btn => {
        const n = Number(btn.dataset.pageNumber);
        btn.classList.toggle('active', n === page);
        btn.style.display = n <= pages ? '' : 'none';
      });
    }

    function renderModal(r) {
      detailId = r.id;
      const setText = (key, value) => document.querySelectorAll(`[data-history-field="${key}"]`).forEach(el => el.textContent = value ?? '—');
      setText('id', r.id); setText('customer', r.customer); setText('phone', r.phone);
      setText('motor', r.motor + ' (' + r.plate + ')'); setText('branch', r.branch);
      setText('period', fmtDateTime(r.start) + ' – ' + fmtDateTime(r.end));
      setText('status', r.status); setText('payment', r.payment);
      setText('total', money(r.total)); setText('fine', money(r.fine));
      setText('grand', money(Number(r.total) + Number(r.fine)));
      const badge = document.querySelector('[data-history-field="statusBadge"]');
      if (badge) { badge.textContent = r.status; badge.className = 'rp-pill ' + toneForStatus(r.status); }
      const timeline = document.getElementById('rpHistoryTimeline');
      if (timeline) {
        const steps = [
          { label: 'Pesanan dibuat', time: fmtDateTime(r.start), done: true },
          { label: 'Dokumen diverifikasi admin', time: fmtDateTime(new Date(new Date(r.start).getTime() + 30 * 60000)), done: true },
          { label: 'Pembayaran ' + (r.payment === 'Lunas' ? 'diterima' : 'menunggu'), time: fmtDateTime(new Date(new Date(r.start).getTime() + 60 * 60000)), done: r.payment === 'Lunas' },
          { label: 'Unit diserahkan', time: fmtDateTime(r.start), done: r.status !== 'Menunggu Verifikasi' && r.status !== 'Dibatalkan' },
          { label: 'Unit dikembalikan & diperiksa', time: fmtDateTime(r.end), done: r.status === 'Selesai' },
          { label: 'Transaksi selesai / invoice', time: r.status === 'Selesai' ? fmtDateTime(r.end) : '—', done: r.status === 'Selesai' }
        ];
        const current = steps.findIndex(s => !s.done);
        timeline.innerHTML = steps.map((s, i) => `<li class="${s.done ? 'done' : (i === current ? 'current' : '')}"><strong>${esc(s.label)}</strong><span>${esc(s.time)}</span></li>`).join('');
      }
      const invoiceBtn = document.getElementById('rpHistoryInvoiceBtn');
      if (invoiceBtn) invoiceBtn.style.display = r.status === 'Selesai' ? '' : 'none';
    }

    [search, from, to].forEach(el => el?.addEventListener('input', () => { page = 1; renderTable(); }));
    [status, branch].forEach(el => el?.addEventListener('change', () => { page = 1; renderTable(); }));
    document.getElementById('rpHistoryPrev')?.addEventListener('click', () => { page--; renderTable(); });
    document.getElementById('rpHistoryNext')?.addEventListener('click', () => { page++; renderTable(); });
    document.querySelectorAll('[data-page-number]').forEach(btn => btn.addEventListener('click', () => { page = Number(btn.dataset.pageNumber); renderTable(); }));
    tbody?.addEventListener('click', e => {
      if (e.target.closest('a[href="13.invoice.html"]')) {
        const row = e.target.closest('tr[data-id]');
        const rec = rentals.find(x => x.id === row?.dataset.id);
        if (rec) {
          const invoice = {
            id: rec.id, customer: rec.customer, phone: rec.phone, motor: rec.motor,
            date: fmtDateTime(rec.start), duration: `${rec.days} Hari`,
            pickup: 'Rental Motor RYOKOU - Malang', subtotal: money(rec.total),
            service: money(10000), fine: money(rec.fine),
            total: money(Number(rec.total) + Number(rec.fine) + 10000),
            paymentMethod: 'QRIS', paymentStatus: rec.payment
          };
          if (window.RyokouStore) window.RyokouStore.saveInvoice(invoice);
          else writeLS('ryokouInvoiceData', invoice);
        }
        return;
      }
      const btn = e.target.closest('[data-detail], tr[data-id]');
      const r = rentals.find(x => x.id === (btn?.dataset.detail || btn?.dataset.id));
      if (!r) return;
      renderModal(r);
      const modalEl = document.getElementById('riwayatDetailModal');
      if (modalEl && window.bootstrap) new bootstrap.Modal(modalEl).show();
    });
    document.getElementById('rpHistoryExport')?.addEventListener('click', () => csv('riwayat-penyewaan-ryokou.csv', ['ID', 'Pelanggan', 'Motor', 'Cabang', 'Mulai', 'Selesai', 'Total', 'Denda', 'Status', 'Pembayaran'], filtered().map(r => [r.id, r.customer, r.motor, r.branch, fmtDateTime(r.start), fmtDateTime(r.end), r.total, r.fine, r.status, r.payment])));
    document.getElementById('rpHistoryReset')?.addEventListener('click', () => {
      ['rpHistorySearch', 'rpHistoryFrom', 'rpHistoryTo'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
      ['rpHistoryStatus', 'rpHistoryBranch'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
      page = 1; renderTable(); toast('Filter riwayat direset.');
    });

    renderStats(); renderTable();
  }

  /* ================= LAPORAN DATA MOTOR ================= */
  function initLaporan() {
    const tbody = document.getElementById('rpMotorRows');
    const search = document.getElementById('rpMotorSearch');
    const status = document.getElementById('rpMotorStatus');
    const brand = document.getElementById('rpMotorBrand');
    let sortKey = 'id', sortDir = 1;
    let selectedMotor = null;
    const editForm = document.getElementById('rpMotorEditForm');
    const editStatus = document.getElementById('rpMotorEditStatus');
    const editRepairStart = document.getElementById('rpMotorEditRepairStart');

    function setMotorEditMode(isEditing) {
      document.getElementById('rpMotorDetailView')?.classList.toggle('d-none', isEditing);
      editForm?.classList.toggle('d-none', !isEditing);
      document.getElementById('rpMotorEditButton')?.classList.toggle('d-none', isEditing);
      document.getElementById('rpMotorEditSave')?.classList.toggle('d-none', !isEditing);
      document.getElementById('rpMotorEditCancel')?.classList.toggle('d-none', !isEditing);
    }

    function populateMotorEditForm(motor) {
      const values = {
        rpMotorEditName: motor.name,
        rpMotorEditBrand: motor.brand,
        rpMotorEditType: motor.type,
        rpMotorEditPlate: motor.plate,
        rpMotorEditStnk: motor.stnkNumber,
        rpMotorEditTaxYear: motor.taxYear,
        rpMotorEditYear: motor.year,
        rpMotorEditPrice: motor.price,
        rpMotorEditStatus: motor.status,
        rpMotorEditCondition: motor.condition,
        rpMotorEditRepairStart: motor.repairStart,
        rpMotorEditLastService: motor.lastService,
        rpMotorEditNextService: motor.nextService
      };
      Object.entries(values).forEach(([id, value]) => {
        const input = document.getElementById(id);
        if (input) input.value = value ?? '';
      });
      if (editRepairStart && editStatus) editRepairStart.required = editStatus.value === 'Perbaikan';
    }

    const repairDurationDays = motor => {
      if (motor.status !== 'Perbaikan' || !motor.repairStart) return null;
      const start = new Date(`${motor.repairStart}T00:00:00`);
      if (Number.isNaN(start.getTime())) return null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return Math.max(0, Math.floor((today - start) / 86400000));
    };
    const repairDurationLabel = motor => {
      if (motor.status !== 'Perbaikan') return '—';
      const days = repairDurationDays(motor);
      return days === null ? 'Tanggal belum tersedia' : `${days} hari`;
    };

    const filtered = () => {
      const q = (search?.value || '').trim().toLowerCase();
      const s = status?.value || '', br = brand?.value || '';
      return motors.filter(m => (!q || [m.id, m.name, m.plate].some(v => String(v).toLowerCase().includes(q)))
        && (!s || m.status === s) && (!br || m.brand === br))
        .sort((a, b2) => String(a[sortKey]).localeCompare(String(b2[sortKey]), 'id', { numeric: true }) * sortDir);
    };

    function renderStats(rows) {
      const count = s => rows.filter(m => m.status === s).length;
      const available = count('Tersedia'), rented = count('Disewa'), repair = count('Perbaikan');
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('rpMotorTotal', rows.length); set('rpMotorAvailable', available);
      set('rpMotorRented', rented); set('rpMotorRepair', repair);
      const totalRate = rows.reduce((a, m) => a + Number(m.price), 0);
      const totalRevenue = rows.reduce((a, m) => a + Number(m.revenue), 0);
      set('rpMotorRate', money(totalRate));
      set('rpMotorRevenue', money(totalRevenue));
      set('rpMotorRevenueAlt', money(totalRevenue));
      set('rpMotorDays', rows.reduce((a, m) => a + Number(m.days), 0) + ' hari');
      set('rpMotorAvailMini', available + ' unit');
      set('rpMotorRepairMini', repair + ' unit');
      set('rpMotorFooterInfo', rows.length + ' unit ditampilkan · RYOKOU');
      [['Tersedia', available, ''], ['Disewa', rented, 'gold'], ['Perbaikan', repair, 'red']].forEach(([label, value, cls]) => {
        const bar = document.querySelector(`[data-bar="${label}"]`);
        const num = document.querySelector(`[data-bar-count="${label}"]`);
        if (bar) bar.style.width = (rows.length ? (value / rows.length * 100) : 0) + '%';
        if (bar) bar.className = 'rp-chart-fill ' + cls;
        if (num) num.textContent = `${value} unit · ${rows.length ? Math.round(value / rows.length * 100) : 0}%`;
      });
    }

    function renderTable() {
      const rows = filtered();
      renderStats(rows);
      if (tbody) tbody.innerHTML = rows.length ? rows.map(m => `<tr data-id="${esc(m.id)}">
        <td class="rp-cell-main">${esc(m.id)}</td>
        <td><div class="rp-motor-cell"><img class="rp-motor-thumb" src="../assets/${esc(m.photo)}" alt="${esc(m.name)}"><span>${esc(m.name)}<span class="rp-cell-sub">${esc(m.type)} · ${m.year}</span></span></div></td>
        <td>${esc(m.plate)}</td>
        <td>${esc(m.stnkNumber)}</td>
        <td>${esc(m.taxYear)}</td>
        <td>${pill(m.status, toneForStatus(m.status))}</td>
        <td>${esc(repairDurationLabel(m))}</td>
        <td class="rp-money">${money(m.price)}</td>
        <td>${m.days} hari</td>
        <td class="rp-money">${money(m.revenue)}</td>
        <td><button type="button" class="workflow-btn" data-detail="${esc(m.id)}"><i class="bi bi-eye"></i> Detail</button></td>
      </tr>`).join('') : `<tr><td colspan="11"><div class="rp-empty"><i class="bi bi-inbox"></i>Tidak ada unit motor yang cocok dengan filter.</div></td></tr>`;
      const info = document.getElementById('rpMotorInfo');
      if (info) info.textContent = `Menampilkan ${rows.length} dari ${motors.length} unit motor`;
    }

    function renderModal(m) {
      selectedMotor = m;
      setMotorEditMode(false);
      populateMotorEditForm(m);
      const setText = (key, value) => document.querySelectorAll(`[data-motor-field="${key}"]`).forEach(el => el.textContent = value ?? '—');
      setText('id', m.id); setText('name', m.name); setText('plate', m.plate);
      setText('stnkNumber', m.stnkNumber); setText('taxYear', m.taxYear);
      setText('repairDuration', repairDurationLabel(m));
      setText('repairStart', fmtDate(m.repairStart));
      setText('year', m.year); setText('price', money(m.price));
      setText('revenue', money(m.revenue)); setText('days', m.days + ' hari');
      setText('condition', m.condition); setText('lastService', fmtDate(m.lastService)); setText('nextService', fmtDate(m.nextService));
      const badge = document.querySelector('[data-motor-field="statusBadge"]');
      if (badge) { badge.textContent = m.status; badge.className = 'rp-pill ' + toneForStatus(m.status); }
      const img = document.querySelector('[data-motor-field="photo"]');
      if (img) img.src = '../assets/' + m.photo;
      const serviceWarn = document.getElementById('rpMotorServiceWarn');
      if (serviceWarn) serviceWarn.classList.toggle('is-hidden', new Date(m.nextService) >= DEMO_NOW);
      const history = document.getElementById('rpMotorHistory');
      if (history) {
        const linked = rentals.filter(r => r.plate === m.plate).slice(0, 4);
        history.innerHTML = linked.length ? linked.map(r => `<div class="d-flex justify-content-between border-bottom py-1" style="font-size:9px"><span>${esc(r.id)} · ${fmtDate(r.start)}</span><span>${money(r.total)} · ${esc(r.status)}</span></div>`).join('') : '<p class="rp-locked-note">Belum ada riwayat penyewaan pada periode ini.</p>';
      }
    }

    document.getElementById('rpMotorEditButton')?.addEventListener('click', () => {
      if (!selectedMotor) return;
      populateMotorEditForm(selectedMotor);
      setMotorEditMode(true);
    });
    document.getElementById('rpMotorEditCancel')?.addEventListener('click', () => setMotorEditMode(false));
    editStatus?.addEventListener('change', () => {
      if (editRepairStart) editRepairStart.required = editStatus.value === 'Perbaikan';
    });
    editForm?.addEventListener('submit', event => {
      event.preventDefault();
      if (!selectedMotor || !editForm.reportValidity()) return;
      const updatedMotor = {
        ...selectedMotor,
        name: document.getElementById('rpMotorEditName').value.trim(),
        brand: document.getElementById('rpMotorEditBrand').value.trim(),
        type: document.getElementById('rpMotorEditType').value.trim(),
        plate: document.getElementById('rpMotorEditPlate').value.trim(),
        stnkNumber: document.getElementById('rpMotorEditStnk').value.trim(),
        taxYear: Number(document.getElementById('rpMotorEditTaxYear').value),
        year: Number(document.getElementById('rpMotorEditYear').value),
        price: Number(document.getElementById('rpMotorEditPrice').value),
        status: editStatus.value,
        condition: document.getElementById('rpMotorEditCondition').value.trim(),
        repairStart: editRepairStart.value,
        lastService: document.getElementById('rpMotorEditLastService').value,
        nextService: document.getElementById('rpMotorEditNextService').value
      };
      const updatedMotors = motors.map(motor => motor.id === selectedMotor.id ? updatedMotor : motor);
      try {
        localStorage.setItem(LS_MOTOR, JSON.stringify(updatedMotors));
      } catch (error) {
        console.error('Gagal menyimpan perubahan data motor:', error);
        toast('Perubahan gagal disimpan. Coba lagi.');
        return;
      }
      motors.splice(0, motors.length, ...updatedMotors);
      renderTable();
      renderModal(updatedMotor);
      toast('Data motor berhasil diperbarui.');
    });

    [search].forEach(el => el?.addEventListener('input', renderTable));
    [status, brand].forEach(el => el?.addEventListener('change', renderTable));
    document.querySelectorAll('[data-sort]').forEach(th => th.addEventListener('click', () => {
      const key = th.dataset.sort;
      sortDir = sortKey === key ? -sortDir : 1;
      sortKey = key;
      document.querySelectorAll('[data-sort] i').forEach(i => i.className = 'bi bi-arrow-down-up');
      const icon = th.querySelector('i'); if (icon) icon.className = sortDir > 0 ? 'bi bi-arrow-up' : 'bi bi-arrow-down';
      renderTable();
    }));
    tbody?.addEventListener('click', e => {
      const btn = e.target.closest('[data-detail], tr[data-id]');
      const m = motors.find(x => x.id === (btn?.dataset.detail || btn?.dataset.id));
      if (!m) return;
      renderModal(m);
      const modalEl = document.getElementById('laporanDetailModal');
      if (modalEl && window.bootstrap) new bootstrap.Modal(modalEl).show();
    });
    document.getElementById('rpMotorExport')?.addEventListener('click', () => csv('laporan-data-motor-ryokou.csv', ['ID', 'Motor', 'No Polisi', 'No STNK', 'Tahun Pajak', 'Status', 'Lama Perbaikan', 'Tarif/Hari', 'Hari Disewa', 'Pendapatan', 'Servis Berikutnya'], filtered().map(m => [m.id, m.name, m.plate, m.stnkNumber, m.taxYear, m.status, repairDurationLabel(m), m.price, m.days, m.revenue, m.nextService])));
    document.getElementById('rpMotorPrint')?.addEventListener('click', () => window.print());
    document.getElementById('rpMotorReset')?.addEventListener('click', () => {
      ['rpMotorSearch'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
      ['rpMotorStatus', 'rpMotorBrand'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
      renderTable(); toast('Filter laporan direset.');
    });

    renderTable();
  }

  const page = document.body.dataset.page;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => {
    if (page === 'pengembalian') initPengembalian();
    if (page === 'riwayat') initRiwayat();
    if (page === 'laporan-motor') initLaporan();
  });
  else {
    if (page === 'pengembalian') initPengembalian();
    if (page === 'riwayat') initRiwayat();
    if (page === 'laporan-motor') initLaporan();
  }
})();
