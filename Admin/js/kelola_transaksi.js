/* RYOKOU Admin Website â€” Kelola Transaksi (desain baru) */

const STORAGE_KEY = 'ryokouAdminTransactions_v3';
const INVOICE_KEY = 'ryokouInvoiceData';
const PER_PAGE = 10;
const SERVICE_FEE = 10000;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BRANCHES = ['Malang - Lowokwaru', 'Malang - Klojen', 'Batu - Sarimun', 'Batu - Diponegoro'];
const MOTORS = [
  { name: 'Honda Beat', plate: 'N 1234 KZ', price: 83000, branch: 'Malang - Lowokwaru' },
  { name: 'Honda Beat Deluxe', plate: 'N 2234 AB', price: 90000, branch: 'Malang - Klojen' },
  { name: 'Honda Beat Street', plate: 'N 3234 CD', price: 86000, branch: 'Batu - Sarimun' },
  { name: 'Honda Vario 125', plate: 'N 4421 MN', price: 95000, branch: 'Batu - Diponegoro' },
  { name: 'Yamaha NMAX', plate: 'N 5512 KP', price: 125000, branch: 'Malang - Lowokwaru' },
  { name: 'Honda Scoopy', plate: 'N 6610 BS', price: 90000, branch: 'Batu - Sarimun' },
  { name: 'Honda Vario 160', plate: 'N 7718 VQ', price: 110000, branch: 'Batu - Diponegoro' }
];

const clone = value => JSON.parse(JSON.stringify(value));
const pad = value => String(value).padStart(2, '0');

function fmtDate(value) {
  if (!value) return 'â€”';
  const d = new Date(value);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function fmtDateTime(value) {
  if (!value) return 'â€”';
  const d = new Date(value);
  return `${fmtDate(value)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function addDays(value, days) {
  const d = new Date(value);
  d.setDate(d.getDate() + Number(days || 0));
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function money(value) {
  return 'Rp ' + Number(value || 0).toLocaleString('id-ID');
}

function totalOf(t) {
  return Number(t.price || 0) + SERVICE_FEE;
}

function statusClass(status) {
  return 'status-' + String(status || '').toLowerCase().replace(/\s+/g, '-');
}

const defaultTransactions = [
  ['TRX-001', 'Hash Aurelia', '081123456789', 'Honda Vario 125 Street 2024', 'N 4421 MN', '2026-10-18T09:00', 1, 83000, 'Terkonfirmasi'],
  ['TRX-002', 'Reyna Putri', '081233445566', 'Honda Beat Deluxe 2023/2024', 'N 2234 AB', '2026-10-19T09:00', 2, 130000, 'Terkonfirmasi'],
  ['TRX-003', 'Jett Oktavia', '085799112233', 'Honda Beat Deluxe 2026', 'N 1234 KZ', '2026-10-20T09:00', 2, 150000, 'Terkonfirmasi'],
  ['TRX-004', 'Phoenix Saputra', '082144556677', 'Honda Beat Street 2024', 'N 3234 CD', '2026-10-21T09:00', 2, 180000, 'Selesai'],
  ['TRX-005', 'Sova Mahendra', '081322118899', 'Honda Beat Street 2025', 'N 5512 KP', '2026-10-22T09:00', 2, 200000, 'Selesai'],
  ['TRX-006', 'Omen Blackwood', '081288887777', 'Honda Scoopy Prestige 2023', 'N 6610 BS', '2026-10-23T09:00', 1, 83000, 'Terkonfirmasi'],
  ['TRX-007', 'Raze Oktaviani', '081355667788', 'Honda Vario CBS 2023', 'N 7718 VQ', '2026-10-24T09:00', 2, 130000, 'Terkonfirmasi'],
  ['TRX-008', 'Chamber Alfarizi', '081977665544', 'Honda Vario ABS 2022', 'N 8821 KZ', '2026-10-25T09:00', 2, 150000, 'Terkonfirmasi'],
  ['TRX-009', 'Yoru Maulana', '081977665545', 'Honda Trial by CRF 2024', 'N 9930 AB', '2026-10-26T09:00', 2, 180000, 'Selesai'],
  ['TRX-010', 'Sage Anggraini', '081234567890', 'Honda Beat Deluxe 2021/2022', 'N 1144 MN', '2026-10-27T09:00', 2, 200000, 'Selesai'],
  ['TRX-011', 'Skye Maharani', '081234567891', 'Honda Vario 125 Street 2024', 'N 2255 AB', '2026-10-28T09:00', 1, 83000, 'Terkonfirmasi'],
  ['TRX-012', 'Neon Safira', '081234567892', 'Honda Vario 125 Street 2024', 'N 3366 CD', '2026-10-19T09:00', 2, 130000, 'Terkonfirmasi'],
  ['TRX-013', 'Astra Valencia', '081234567893', 'Honda Vario 125 Street 2024', 'N 4477 MN', '2026-10-20T09:00', 2, 150000, 'Terkonfirmasi']
].map(([id, name, phone, motor, plate, start, days, price, status]) => ({
  id, name, phone, motor, plate, start, end: addDays(start, days), days, price,
  status, payment: ['Selesai', 'Terkonfirmasi'].includes(status) ? 'Lunas' : 'Belum Lunas',
  method: 'QRIS', address: '', note: '', photos: {}, verification: {}, inspection: {},
  fines: { late: 0, region: 0, damage: 0 }
}));

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        return parsed.map(t => Object.assign({
          address: '', note: '', photos: {}, verification: {}, inspection: {},
          fines: { late: 0, region: 0, damage: 0 }
        }, t));
      }
    }
  } catch (error) {
    console.warn('Data transaksi lokal tidak dapat dibaca.', error);
  }
  return clone(defaultTransactions);
}

function saveTransactions() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }
  catch (error) { console.warn('Data transaksi lokal tidak dapat disimpan.', error); }
}

let transactions = loadTransactions();
let selectedId = null;
let pendingPhoto = null;
let state = { search: '', status: '', month: '', page: 1 };

const $ = id => document.getElementById(id);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const globalSearch = $('globalSearch');

function toast(message) {
  const el = $('toastMessage');
  el.textContent = message;
  el.classList.add('show');
  window.clearTimeout(el._timer);
  el._timer = window.setTimeout(() => el.classList.remove('show'), 2600);
}

function currentTransaction() {
  return transactions.find(t => t.id === selectedId) || null;
}

function filteredTransactions() {
  const q = state.search.trim().toLowerCase();
  return transactions.filter(t => {
    const text = [t.id, t.name, t.phone, t.motor, t.plate].join(' ').toLowerCase();
    return (!q || text.includes(q))
      && (!state.status || t.status === state.status)
      && (!state.month || String(t.start).startsWith(state.month));
  });
}

function renderSummary() {
  $('totalCount').textContent = transactions.length;
  $('waitingCount').textContent = transactions
    .filter(t => ['Menunggu', 'Diproses'].includes(t.status)).length;
  $('rentedCount').textContent = transactions
    .filter(t => t.status === 'Terkonfirmasi').length;
  $('fineCount').textContent = money(transactions.reduce((sum, t) => (
    sum + Object.values(t.fines || {}).reduce((a, b) => a + Number(b || 0), 0)
  ), 0));
}

function renderPagination(totalPages) {
  const buttons = [`<button type="button" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}><i class="bi bi-chevron-left"></i></button>`];
  for (let n = 1; n <= totalPages; n++) {
    buttons.push(`<button type="button" class="${n === state.page ? 'active' : ''}" data-page="${n}">${n}</button>`);
  }
  buttons.push(`<button type="button" data-page="${state.page + 1}" ${state.page >= totalPages ? 'disabled' : ''}><i class="bi bi-chevron-right"></i></button>`);
  $('pagination').innerHTML = buttons.join('');
  $('pageInfo').textContent = `Halaman ${state.page} dari ${totalPages}`;
}

function renderRows() {
  const list = filteredTransactions();
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(Math.max(1, state.page), totalPages);
  const start = (state.page - 1) * PER_PAGE;
  const slice = list.slice(start, state.page * PER_PAGE);

  $('transactionRows').innerHTML = slice.map((t, i) => `
    <tr data-id="${t.id}">
      <td>${start + i + 1}</td>
      <td class="cell-id">${t.id}</td>
      <td>${t.name}<span class="cell-sub">${t.phone}</span></td>
      <td>${t.motor}<span class="cell-sub">${t.plate}</span></td>
      <td>${fmtDate(t.start)}<span class="cell-sub">${t.days} hari</span></td>
      <td><span class="status-pill ${statusClass(t.status)}">${t.status}</span></td>
      <td><button class="action-btn detail-btn" type="button">Detail</button></td>
    </tr>
  `).join('') || `
    <tr><td colspan="7" class="empty-row">
      <i class="bi bi-inbox"></i><b>Tidak ada transaksi ditemukan.</b>
      <small>Ubah kata kunci atau filter untuk melihat data lain.</small>
    </td></tr>
  `;

  $('rowInfo').textContent = list.length
    ? `Menampilkan ${start + 1} - ${Math.min(state.page * PER_PAGE, list.length)} dari ${list.length} data`
    : 'Menampilkan 0 data';

  renderPagination(totalPages);
}

function renderAll() {
  renderSummary();
  renderRows();
}

/* ---------------- DETAIL DRAWER ---------------- */

function activateTab(tab) {
  $$('.detail-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
  $$('.tab-pane').forEach(pane => pane.classList.toggle('active', pane.dataset.pane === tab));
}

function updatePaymentTotals() {
  const t = currentTransaction();
  if (!t) return;
  const late = Math.max(0, Number($('fineLate').value || 0));
  const region = Math.max(0, Number($('fineRegion').value || 0));
  const damage = Math.max(0, Number($('fineDamage').value || 0));
  const fine = late + region + damage;
  $('fineTotal').textContent = money(fine);
  $('grandTotal').textContent = money(Number(t.price || 0) + fine);
  t.fines = { late, region, damage };
  t.payment = $('paymentStatus').value;
  t.method = $('paymentMethodSelect').value;
  saveTransactions();
}

function renderPhotos(t) {
  $$('.photo-grid').forEach(group => {
    const key = group.dataset.group;
    group.querySelectorAll('.photo-tile').forEach(tile => {
      const src = t.photos?.[key]?.[tile.dataset.photo];
      tile.classList.toggle('has-image', Boolean(src));
      const old = tile.querySelector('img');
      if (old) old.remove();
      const icon = tile.querySelector('i');
      if (icon) icon.style.display = src ? 'none' : '';
      if (src) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = tile.dataset.photo;
        tile.insertBefore(img, tile.firstChild);
      }
    });
  });
}

function openDrawer(id) {
  const t = transactions.find(x => x.id === id);
  if (!t) return;
  selectedId = id;

  $('drawerTitle').textContent = t.id;
  $('drawerStatus').textContent = t.status;
  $('drawerStatus').className = `status-pill ${statusClass(t.status)}`;
  $('drawerPayment').textContent = t.payment || 'Belum Lunas';
  $('detailCustomer').textContent = t.name;
  $('detailPhone').textContent = t.phone;
  $('detailAddress').textContent = t.address || 'Jl. example No. 1, Malang';
  $('detailMotor').textContent = `${t.motor} 2023/2024`;
  $('detailDate').textContent = `${fmtDate(t.start)} (${t.days} Hari)`;
  $('detailPrice').textContent = money(t.price);

  $('paymentStatus').value = t.payment || 'Belum Lunas';
  $('paymentMethodSelect').value = t.method || 'QRIS';
  $('fineLate').value = t.fines?.late || 0;
  $('fineRegion').value = t.fines?.region || 0;
  $('fineDamage').value = t.fines?.damage || 0;
  $('inspectionKm').value = t.inspection?.km || '';
  $('inspectionCondition').value = t.inspection?.condition || 'Baik';
  $('inspectionNote').value = t.inspection?.note || '';
  updatePaymentTotals();

  $$('.verify-btn').forEach(btn => {
    const key = btn.dataset.verify;
    const verified = Boolean(t.verification?.[key]);
    btn.textContent = verified ? 'Terverifikasi' : 'Verifikasi';
    btn.classList.toggle('verified', verified);
  });

  renderPhotos(t);
  activateTab('info');

  let actions = '';
  if (t.status === 'Menunggu') {
    actions = '<button class="btn-ghost" type="button" data-action="reject">Tolak Transaksi</button><button class="btn-primary" type="button" data-action="verify">Lanjut Ke Verifikasi</button>';
  } else if (t.status === 'Diproses') {
    actions = '<button class="btn-ghost" type="button" data-action="reject">Tolak Transaksi</button><button class="btn-primary" type="button" data-action="confirm">Konfirmasi Transaksi</button>';
  } else if (t.status === 'Terkonfirmasi') {
    actions = '<button class="btn-primary" type="button" data-action="done">Tandai Selesai</button>';
  } else if (t.status === 'Dibatalkan') {
    actions = '<button class="btn-ghost" type="button" data-action="restore">Pulihkan Transaksi</button>';
  } else {
    actions = '<button class="btn-primary" type="button" data-action="invoice"><i class="bi bi-receipt"></i> Lihat Invoice</button>';
  }
  actions = `<a class="btn-ghost" href="8.Info_penyewaan.html?id=${encodeURIComponent(t.id)}"><i class="bi bi-info-circle"></i> Info</a>` + actions;
  $('drawerActions').innerHTML = actions;
  $('detailDrawer').classList.remove('d-none');
}

function closeDrawer() {
  $('detailDrawer').classList.add('d-none');
  selectedId = null;
  pendingPhoto = null;
}

function setStatus(status, message) {
  const t = currentTransaction();
  if (!t) return;
  t.status = status;
  if (['Selesai', 'Terkonfirmasi'].includes(status)) t.payment = 'Lunas';
  saveTransactions();
  renderAll();
  closeDrawer();
  toast(message);
}

function handleAction(action) {
  if (action === 'verify') return setStatus('Diproses', 'Transaksi masuk tahap verifikasi.');
  if (action === 'confirm') return setStatus('Terkonfirmasi', 'Transaksi terkonfirmasi.');
  if (action === 'done') return setStatus('Selesai', 'Transaksi ditandai selesai.');
  if (action === 'restore') return setStatus('Menunggu', 'Transaksi dikembalikan ke tahap menunggu.');
  if (action === 'reject') {
    if (window.confirm('Yakin ingin menolak transaksi ini?')) setStatus('Dibatalkan', 'Transaksi ditolak.');
    return;
  }
  if (action === 'invoice') {
    const t = currentTransaction();
    if (!t) return;
    try {
      const fine = Object.values(t.fines || {}).reduce((a, b) => a + Number(b || 0), 0);
      localStorage.setItem(INVOICE_KEY, JSON.stringify({
        id: t.id, customer: t.name, phone: t.phone, motor: t.motor,
        date: fmtDateTime(t.start), duration: `${t.days} Hari`,
        subtotal: money(t.price), service: money(SERVICE_FEE), fine: money(fine),
        total: money(totalOf(t) + fine),
        paymentMethod: t.method || 'QRIS', paymentStatus: t.payment
      }));
    } catch (error) { console.warn(error); }
    toast('Draft invoice tersimpan.');
    window.location.href = '13.invoice.html';
  }
}

/* ---------------- FORM ---------------- */

function fillBranches() {
  $('walkinBranch').innerHTML = BRANCHES.map(b => `<option>${b}</option>`).join('');
}

function fillMotors() {
  $('motorSelect').innerHTML = '<option value="">Pilih motor</option>' +
    MOTORS.map(m => `<option value="${m.plate}">${m.name} â€” ${money(m.price)} / hari</option>`).join('');
  updateCost();
}

function updateCost() {
  const motor = MOTORS.find(m => m.plate === $('motorSelect').value);
  const days = Math.max(1, Number($('walkinDays').value || 1));
  $('walkinPrice').textContent = motor ? money(motor.price) : 'Rp 0';
  $('walkinService').textContent = money(SERVICE_FEE);
  $('walkinTotal').textContent = motor ? money(motor.price * days + SERVICE_FEE) : 'Rp 0';
  $('motorInfo').innerHTML = motor
    ? `<span>Unit<b>${motor.name}</b></span><span>Plat<b>${motor.plate}</b></span><span>Cabang<b>${motor.branch}</b></span>`
    : '<span class="empty-info">Pilih motor untuk melihat detail.</span>';
}

function showForm() {
  $('listPage').classList.add('d-none');
  $('formPage').classList.remove('d-none');
  fillMotors();
}

function showList() {
  $('formPage').classList.add('d-none');
  $('listPage').classList.remove('d-none');
}

function submitForm(event) {
  event.preventDefault();
  const name = $('customerName').value.trim();
  const phone = $('customerPhone').value.trim();
  const address = $('customerAddress').value.trim();
  const motor = MOTORS.find(m => m.plate === $('motorSelect').value);
  const start = $('walkinStart').value;
  const days = Math.max(1, Number($('walkinDays').value || 1));

  if (!name || !phone || !address || !motor || !start) {
    toast('Lengkapi semua field yang wajib diisi.');
    return;
  }

  const next = transactions.reduce((max, t) => {
    const n = Number(String(t.id).split('-')[1]);
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0) + 1;

  transactions.unshift({
    id: `TRX-${String(next).padStart(3, '0')}`,
    name, phone, address,
    motor: motor.name, plate: motor.plate, branch: $('walkinBranch').value,
    start, end: addDays(start, days), days,
    price: motor.price * days, status: 'Menunggu', payment: 'Belum Lunas',
    method: 'QRIS', note: 'Transaksi walk-in.', photos: {}, verification: {}, inspection: {},
    fines: { late: 0, region: 0, damage: 0 }
  });

  saveTransactions();
  state = { search: '', status: '', month: '', page: 1 };
  $('tableSearch').value = '';
  if (globalSearch) globalSearch.value = '';
  $('statusFilter').value = '';
  $('dateFilter').value = '';
  showList();
  renderAll();
  $('transactionForm').reset();
  $('walkinStart').value = '2026-11-29T09:00';
  fillMotors();
  toast('Transaksi baru berhasil ditambahkan.');
}

function exportCsv() {
  const list = filteredTransactions();
  const escape = value => `"${String(value == null ? '' : value).replace(/"/g, '""')}"`;
  const rows = [
    ['ID', 'Pelanggan', 'Telepon', 'Motor', 'Plat', 'Tanggal', 'Status', 'Total'],
    ...list.map(t => [t.id, t.name, t.phone, t.motor, t.plate, fmtDateTime(t.start), t.status, totalOf(t)])
  ];
  const blob = new Blob(['\ufeff' + rows.map(row => row.map(escape).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'kelola-transaksi-ryokou.csv';
  link.click();
  URL.revokeObjectURL(url);
  toast(`${list.length} transaksi diekspor.`);
}

/* ---------------- EVENTS ---------------- */

function bindEvents() {
  $('tableSearch').addEventListener('input', e => {
    state.search = e.target.value;
    if (globalSearch) globalSearch.value = state.search;
    state.page = 1;
    renderRows();
  });

  if (globalSearch) {
    globalSearch.addEventListener('input', e => {
      state.search = e.target.value;
      $('tableSearch').value = state.search;
      state.page = 1;
      renderRows();
    });
  }

  $('statusFilter').addEventListener('change', e => {
    state.status = e.target.value;
    state.page = 1;
    renderRows();
  });

  $('dateFilter').addEventListener('change', e => {
    state.month = e.target.value;
    state.page = 1;
    renderRows();
  });

  $('resetBtn').addEventListener('click', () => {
    state = { search: '', status: '', month: '', page: 1 };
    $('tableSearch').value = '';
    if (globalSearch) globalSearch.value = '';
    $('statusFilter').value = '';
    $('dateFilter').value = '';
    renderRows();
    toast('Filter direset.');
  });

  $('exportBtn').addEventListener('click', exportCsv);

  $('transactionRows').addEventListener('click', e => {
    const row = e.target.closest('tr[data-id]');
    if (row) openDrawer(row.dataset.id);
  });

  $('pagination').addEventListener('click', e => {
    const btn = e.target.closest('button[data-page]');
    if (!btn || btn.disabled) return;
    state.page = Number(btn.dataset.page);
    renderRows();
  });

  $('detailTabs').addEventListener('click', e => {
    const btn = e.target.closest('.detail-tab');
    if (btn) activateTab(btn.dataset.tab);
  });

  $('closeDrawer').addEventListener('click', closeDrawer);
  $('detailDrawer').addEventListener('click', e => {
    if (e.target === $('detailDrawer')) closeDrawer();
  });

  $('drawerActions').addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (btn) handleAction(btn.dataset.action);
  });

  $('detailDrawer').addEventListener('click', e => {
    const verify = e.target.closest('[data-verify]');
    if (verify) {
      const t = currentTransaction();
      if (!t) return;
      const key = verify.dataset.verify;
      t.verification = t.verification || {};
      t.verification[key] = !t.verification[key];
      verify.textContent = t.verification[key] ? 'Terverifikasi' : 'Verifikasi';
      verify.classList.toggle('verified', t.verification[key]);
      saveTransactions();
      toast(t.verification[key] ? 'Dokumen terverifikasi.' : 'Verifikasi dibatalkan.');
    }
    const preview = e.target.closest('[data-preview]');
    if (preview) toast('Pratinjau dokumen dibuka.');
  });

  $('detailDrawer').addEventListener('click', e => {
    const tile = e.target.closest('.photo-tile');
    if (tile) {
      pendingPhoto = {
        group: tile.closest('.photo-grid').dataset.group,
        side: tile.dataset.photo,
        tile
      };
      $('photoInput').click();
    }
  });

  $('photoInput').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file || !pendingPhoto) return;
    const reader = new FileReader();
    reader.onload = () => {
      const t = currentTransaction();
      if (!t) return;
      t.photos = t.photos || {};
      t.photos[pendingPhoto.group] = t.photos[pendingPhoto.group] || {};
      t.photos[pendingPhoto.group][pendingPhoto.side] = String(reader.result);
      saveTransactions();
      renderPhotos(t);
      toast('Foto berhasil diunggah.');
      pendingPhoto = null;
      $('photoInput').value = '';
    };
    reader.readAsDataURL(file);
  });

  $('saveInspection').addEventListener('click', () => {
    const t = currentTransaction();
    if (!t) return;
    t.inspection = {
      km: $('inspectionKm').value.trim(),
      condition: $('inspectionCondition').value,
      note: $('inspectionNote').value.trim()
    };
    saveTransactions();
    toast('Pemeriksaan motor tersimpan.');
  });

  ['fineLate', 'fineRegion', 'fineDamage'].forEach(id => {
    $(id).addEventListener('input', updatePaymentTotals);
  });
  $('paymentStatus').addEventListener('change', updatePaymentTotals);
  $('paymentMethodSelect').addEventListener('change', updatePaymentTotals);

  $('walkinBtn').addEventListener('click', showForm);
  $('backToList').addEventListener('click', showList);
  $('cancelForm').addEventListener('click', showList);
  $('motorSelect').addEventListener('change', updateCost);
  $('walkinDays').addEventListener('change', updateCost);
  $('transactionForm').addEventListener('submit', submitForm);

  $('profileButton').addEventListener('click', () => $('profileMenu').classList.toggle('show'));
  document.addEventListener('click', e => {
    if (!$('profileButton').contains(e.target) && !$('profileMenu').contains(e.target)) {
      $('profileMenu').classList.remove('show');
    }
  });

  function logout(event) {
    if (event) event.preventDefault();
    if (window.RyokouStore) window.RyokouStore.clearSession();
    else localStorage.removeItem('ryokouSession');
    window.location.href = '1.login.html';
  }
  $('sidebarLogoutBtn')?.addEventListener('click', logout);
  $('profileLogout')?.addEventListener('click', logout);

  // Toggle sidebar ditangani oleh admin-sidebar.js (komponen sidebar terpisah).

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer();
  });
}

function init() {
  fillBranches();
  fillMotors();
  bindEvents();
  renderAll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
