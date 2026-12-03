/**
 * RYOKOU Admin — Pengelolaan Akun Customer
 * Admin dapat melihat status customer dan memblokir/membuka blokir akun bermasalah.
 * Data demo disimpan di localStorage.
 */
(() => {
  const STORAGE_KEY = 'ryokouAdminCustomers_v1';
  const PER_PAGE = 8;

  const seedData = [
    { id: 'CUS-001', nama: 'Hash Aurelia', email: 'hash.aurelia@gmail.com', telepon: '081123456789', tanggalDaftar: '2026-11-01', totalTransaksi: 5, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-002', nama: 'Reyna Putri', email: 'reyna.putri@gmail.com', telepon: '081233445566', tanggalDaftar: '2026-11-02', totalTransaksi: 3, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-003', nama: 'Jett Oktavia', email: 'jett.oktavia@gmail.com', telepon: '085799112233', tanggalDaftar: '2026-11-03', totalTransaksi: 2, status: 'Diblokir', alasanBlokir: 'Terlambat mengembalikan motor lebih dari 24 jam dan tidak dapat dihubungi.' },
    { id: 'CUS-004', nama: 'Phoenix Saputra', email: 'phoenix.saputra@gmail.com', telepon: '082144556677', tanggalDaftar: '2026-11-04', totalTransaksi: 4, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-005', nama: 'Sova Mahendra', email: 'sova.mahendra@gmail.com', telepon: '081322118899', tanggalDaftar: '2026-11-05', totalTransaksi: 1, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-006', nama: 'Omen Blackwood', email: 'omen.blackwood@gmail.com', telepon: '081288887777', tanggalDaftar: '2026-11-06', totalTransaksi: 6, status: 'Diblokir', alasanBlokir: 'Ditemukan kerusakan unit dan menolak tanggung jawab sesuai ketentuan.' },
    { id: 'CUS-007', nama: 'Raze Oktaviani', email: 'raze.oktaviani@gmail.com', telepon: '081355667788', tanggalDaftar: '2026-11-07', totalTransaksi: 2, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-008', nama: 'Chamber Alfarizi', email: 'chamber.alfarizi@gmail.com', telepon: '081977665544', tanggalDaftar: '2026-11-08', totalTransaksi: 1, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-009', nama: 'Yoru Maulana', email: 'yoru.maulana@gmail.com', telepon: '081977665544', tanggalDaftar: '2026-11-09', totalTransaksi: 1, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-010', nama: 'Sage Anggraini', email: 'sage.anggraini@gmail.com', telepon: '081234567890', tanggalDaftar: '2026-11-10', totalTransaksi: 3, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-011', nama: 'Skye Maharani', email: 'skye.maharani@gmail.com', telepon: '081234567890', tanggalDaftar: '2026-11-11', totalTransaksi: 4, status: 'Diblokir', alasanBlokir: 'Ditemukan kerusakan unit dan menolak tanggung jawab sesuai ketentuan.' },
    { id: 'CUS-012', nama: 'Neon Safira', email: 'neon.safira@gmail.com', telepon: '081234567890', tanggalDaftar: '2026-11-12', totalTransaksi: 4, status: 'Diblokir', alasanBlokir: 'Ditemukan kerusakan unit dan menolak tanggung jawab sesuai ketentuan.' },
    { id: 'CUS-013', nama: 'Astra Valencia', email: 'astra.valencia@gmail.com', telepon: '081234567890', tanggalDaftar: '2026-11-13', totalTransaksi: 3, status: 'Aktif', alasanBlokir: '' },
   ];

  const $ = (id) => document.getElementById(id);
  const el = {
    tbody: $('customerTableBody'),
    search: $('customerSearch'),
    headerSearch: $('customerHeaderSearch'),
    statusFilter: $('customerStatusFilter'),
    resultInfo: $('customerResultInfo'),
    pageInfo: $('customerPageInfo'),
    pagination: $('customerPagination'),
    statTotal: $('statTotal'),
    statAktif: $('statAktif'),
    statDiblokir: $('statDiblokir'),
    modal: $('customerStatusModal'),
    modalTitle: $('customerStatusTitle'),
    modalMessage: $('customerStatusMessage'),
    modalClose: $('customerStatusClose'),
    modalCancel: $('customerStatusCancel'),
    modalConfirm: $('customerStatusConfirm'),
    reasonField: $('customerReasonField'),
    reasonInput: $('customerBlockReason'),
    reasonError: $('customerReasonError'),
    toast: $('customerToast'),
  };

  if (!el.tbody) return;

  let data = loadData();
  let filtered = [...data];
  let currentPage = 1;
  let pendingId = null;
  let toastTimer = null;

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (err) { console.warn('Gagal membaca data customer:', err); }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return seedData.map((item) => ({ ...item }));
  }

  function saveData() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function initials(name) {
    return String(name || '').trim().split(/\s+/).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'CS';
  }

  function formatDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function showToast(message, isError = false) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.classList.toggle('error', isError);
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2800);
  }

  function applyFilters() {
    const q = (el.search?.value || '').toLowerCase().trim();
    const status = el.statusFilter?.value || '';
    filtered = data.filter((item) => {
      const hay = [item.nama, item.email, item.telepon].join(' ').toLowerCase();
      return (!q || hay.includes(q)) && (!status || item.status === status);
    });
    currentPage = 1;
    render();
  }

  function renderStats() {
    const aktif = data.filter((i) => i.status === 'Aktif').length;
    const diblokir = data.filter((i) => i.status === 'Diblokir').length;
    if (el.statTotal) el.statTotal.textContent = data.length;
    if (el.statAktif) el.statAktif.textContent = aktif;
    if (el.statDiblokir) el.statDiblokir.textContent = diblokir;
  }

  function renderTable() {
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    currentPage = Math.min(currentPage, totalPages);
    const start = (currentPage - 1) * PER_PAGE;
    const rows = filtered.slice(start, start + PER_PAGE);

    if (!rows.length) {
      el.tbody.innerHTML = `<tr><td class="customer-empty" colspan="6"><i class="bi bi-people" aria-hidden="true"></i>Tidak ada customer yang cocok.</td></tr>`;
    } else {
      el.tbody.innerHTML = rows.map((item) => {
        const isBlocked = item.status === 'Diblokir';
        const badgeClass = isBlocked ? 'diblokir' : 'aktif';
        const actionClass = isBlocked ? 'success' : 'danger';
        const actionIcon = isBlocked ? 'bi-unlock' : 'bi-slash-circle';
        const actionLabel = isBlocked ? 'Buka Blokir' : 'Blokir';
        const reason = isBlocked && item.alasanBlokir
          ? `<span class="customer-reason">${escapeHtml(item.alasanBlokir)}</span>`
          : '';
        return `
          <tr>
            <td>
              <div class="customer-person">
                <span class="customer-avatar">${escapeHtml(initials(item.nama))}</span>
                <span>
                  <span class="customer-person-name">${escapeHtml(item.nama)}</span>
                  <span class="customer-person-email">${escapeHtml(item.id)}</span>
                </span>
              </div>
            </td>
            <td>
              <div style="font-weight:600;color:#35435a">${escapeHtml(item.telepon)}</div>
              <div class="customer-person-email">${escapeHtml(item.email)}</div>
            </td>
            <td class="customer-muted">${escapeHtml(formatDate(item.tanggalDaftar))}</td>
            <td><strong style="color:#172235">${Number(item.totalTransaksi || 0)}</strong> <span class="customer-muted">transaksi</span></td>
            <td>
              <span class="customer-badge ${badgeClass}">${escapeHtml(item.status)}</span>
              ${reason}
            </td>
            <td>
              <div class="customer-actions">
                <button class="customer-btn ${actionClass}" type="button" data-action="toggle" data-id="${escapeHtml(item.id)}">
                  <i class="bi ${actionIcon}" aria-hidden="true"></i> ${actionLabel}
                </button>
              </div>
            </td>
          </tr>`;
      }).join('');
    }

    if (el.resultInfo) el.resultInfo.textContent = `Menampilkan ${filtered.length} customer` + ((el.search?.value || el.statusFilter?.value) ? ' (terfilter)' : '');
    if (el.pageInfo) el.pageInfo.textContent = filtered.length ? `Halaman ${currentPage} dari ${totalPages}` : 'Tidak ada data';
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    if (!el.pagination) return;
    if (totalPages <= 1) { el.pagination.innerHTML = ''; return; }
    const btns = [];
    btns.push(`<button class="customer-page-btn" type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} aria-label="Sebelumnya"><i class="bi bi-chevron-left"></i></button>`);
    for (let p = 1; p <= totalPages; p++) btns.push(`<button class="customer-page-btn ${p === currentPage ? 'active' : ''}" type="button" data-page="${p}">${p}</button>`);
    btns.push(`<button class="customer-page-btn" type="button" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Berikutnya"><i class="bi bi-chevron-right"></i></button>`);
    el.pagination.innerHTML = btns.join('');
  }

  function render() { renderStats(); renderTable(); }

  function openStatusModal(item) {
    pendingId = item.id;
    const isBlocked = item.status === 'Diblokir';
    if (el.modalTitle) el.modalTitle.textContent = isBlocked ? 'Buka Blokir Akun' : 'Blokir Akun Customer';
    if (el.modalMessage) {
      el.modalMessage.innerHTML = isBlocked
        ? `Akun <strong>${escapeHtml(item.nama)}</strong> akan dibuka blokirnya. Customer dapat kembali login dan melakukan penyewaan.`
        : `Akun <strong>${escapeHtml(item.nama)}</strong> akan diblokir. Customer tidak dapat login atau melakukan penyewaan sampai dibuka kembali.`;
    }
    if (el.reasonField) el.reasonField.style.display = isBlocked ? 'none' : 'grid';
    if (el.reasonInput) { el.reasonInput.value = ''; }
    if (el.reasonError) el.reasonError.hidden = true;
    if (el.modalConfirm) {
      el.modalConfirm.textContent = isBlocked ? 'Buka Blokir' : 'Blokir Akun';
      el.modalConfirm.className = 'customer-btn ' + (isBlocked ? 'success' : 'danger');
    }
    el.modal?.classList.add('show');
    if (!isBlocked) setTimeout(() => el.reasonInput?.focus(), 30);
  }

  function closeStatusModal() {
    el.modal?.classList.remove('show');
    pendingId = null;
  }

  function confirmStatusChange() {
    const item = data.find((i) => i.id === pendingId);
    if (!item) return;
    const isBlocked = item.status === 'Diblokir';

    if (!isBlocked) {
      const reason = (el.reasonInput?.value || '').trim();
      if (!reason) { if (el.reasonError) el.reasonError.hidden = false; el.reasonInput?.focus(); return; }
      item.status = 'Diblokir';
      item.alasanBlokir = reason;
      showToast(`Akun ${item.nama} berhasil diblokir.`);
    } else {
      item.status = 'Aktif';
      item.alasanBlokir = '';
      showToast(`Akun ${item.nama} berhasil dibuka blokirnya.`);
    }

    saveData();
    closeStatusModal();
    render();
  }

  function bindEvents() {
    el.search?.addEventListener('input', () => { if (el.headerSearch) el.headerSearch.value = el.search.value; applyFilters(); });
    el.headerSearch?.addEventListener('input', () => { if (el.search) el.search.value = el.headerSearch.value; applyFilters(); });
    el.statusFilter?.addEventListener('change', applyFilters);

    el.tbody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action="toggle"]');
      if (!btn) return;
      const item = data.find((i) => i.id === btn.dataset.id);
      if (item) openStatusModal(item);
    });

    el.pagination?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-page]');
      if (!btn || btn.disabled) return;
      const p = Number(btn.dataset.page);
      const total = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
      if (p >= 1 && p <= total) { currentPage = p; renderTable(); }
    });

    el.modalClose?.addEventListener('click', closeStatusModal);
    el.modalCancel?.addEventListener('click', closeStatusModal);
    el.modalConfirm?.addEventListener('click', confirmStatusChange);
    el.modal?.addEventListener('click', (e) => { if (e.target === el.modal) closeStatusModal(); });
    el.reasonInput?.addEventListener('input', () => { if (el.reasonError) el.reasonError.hidden = true; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeStatusModal(); });
  }

  bindEvents();
  render();
})();
