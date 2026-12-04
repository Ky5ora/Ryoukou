/**
 * RYOKOU Admin — Kelola Data Pegawai
 * Data demo disimpan di localStorage agar tetap ada setelah refresh.
 */
(() => {
  const STORAGE_KEY = 'ryokouAdminPegawai_v1';
  const NAME_MIGRATION_KEY = 'ryokouAdminPegawaiNamesMigration_v2';
  const PER_PAGE = 8;
  const DEFAULT_ACCESS = [
    'Transaksi Walk-in',
    'Verifikasi Dokumen',
    'Foto Serah Terima',
    'Update Status Motor',
    'Input Denda',
  ];

  const seedData = [
    {
      id: 'PGW-001',
      nama: 'Niszral Zidan Rizki Ramadhan',
      email: 'Pegawai001@gmail.com',
      telepon: '081234567890',
      jabatan: 'Pegawai',
      status: 'Aktif',
      akses: [...DEFAULT_ACCESS],
    },
    {
      id: 'PGW-002',
      nama: 'Rakha Favian Cahyono',
      email: 'rakha.favian@gmail.com',
      telepon: '081234567891',
      jabatan: 'Pegawai',
      status: 'Nonaktif',
      akses: [...DEFAULT_ACCESS],
    },
  ];

  const $ = (id) => document.getElementById(id);
  const el = {
    tbody: $('pegawaiTableBody'),
    search: $('pegawaiSearch'),
    headerSearch: $('pegawaiHeaderSearch'),
    resultInfo: $('pegawaiResultInfo'),
    pagination: $('pegawaiPagination'),
    addBtn: $('pegawaiAddBtn'),
    cancelBtn: $('pegawaiCancelBtn'),
    form: $('pegawaiForm'),
    formTitle: $('pegawaiFormTitle'),
    submitBtn: $('pegawaiSubmitBtn'),
    passwordField: $('pegawaiPasswordField'),
    password: $('pegawaiPassword'),
    accessError: $('pegawaiAccessError'),
    deleteModal: $('pegawaiDeleteModal'),
    deleteClose: $('pegawaiDeleteClose'),
    deleteCancel: $('pegawaiDeleteCancel'),
    deleteConfirm: $('pegawaiDeleteConfirm'),
    deleteName: $('pegawaiDeleteName'),
    toast: $('pegawaiToast'),
  };

  if (!el.tbody || !el.form) return;

  let data = loadData();
  let filtered = [...data];
  let currentPage = 1;
  let editingId = null;
  let deletingId = null;
  let toastTimer = null;

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          const list = parsed.filter((item) => item && typeof item === 'object').map((item) => ({
            ...item,
            jabatan: item.jabatan || item.Peran || 'Pegawai',
            status: item.status || 'Aktif',
            akses: Array.isArray(item.akses) ? item.akses : [...DEFAULT_ACCESS],
          }));
          if (localStorage.getItem(NAME_MIGRATION_KEY) !== '1') {
            list.forEach((item) => {
              const seed = seedData.find((seedItem) => seedItem.id === item.id);
              if (seed) item.nama = seed.nama;
            });
            localStorage.setItem(NAME_MIGRATION_KEY, '1');
          }
          const primary = list.find((item) => item.id === 'PGW-001');
          const loginEmail = 'pegawai001@gmail.com';
          if (!list.some((item) => String(item.email || '').toLowerCase() === loginEmail)) {
            if (primary) primary.email = 'Pegawai001@gmail.com';
            else list.unshift(seedData[0]);
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
          return list;
        }
      }
    } catch (error) {
      console.warn('Gagal membaca data pegawai:', error);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    localStorage.setItem(NAME_MIGRATION_KEY, '1');
    return seedData.map((item) => ({ ...item, akses: [...item.akses] }));
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function makeId() {
    return 'PGW-' + Date.now().toString(36).toUpperCase().slice(-6);
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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
    const query = (el.search?.value || '').toLowerCase().trim();
    filtered = data.filter((item) => (
      [item.nama, item.email, item.telepon, item.jabatan, item.status]
        .join(' ')
        .toLowerCase()
        .includes(query)
    ));
    currentPage = 1;
    render();
  }

  function renderTable() {
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    currentPage = Math.min(currentPage, totalPages);
    const start = (currentPage - 1) * PER_PAGE;
    const rows = filtered.slice(start, start + PER_PAGE);

    if (!rows.length) {
      el.tbody.innerHTML = `
        <tr>
          <td class="pegawai-empty" colspan="6">
            <i class="bi bi-people" aria-hidden="true"></i>
            Tidak ada pegawai yang cocok dengan pencarian.
          </td>
        </tr>
      `;
    } else {
      el.tbody.innerHTML = rows.map((item, index) => `
        <tr>
          <td class="pegawai-number">${start + index + 1}</td>
          <td>
            <div class="pegawai-person">
              <span class="pegawai-person-name">${escapeHtml(item.nama)}</span>
            </div>
          </td>
          <td class="pegawai-email">${escapeHtml(item.email)}</td>
          <td><span class="pegawai-role">${escapeHtml(item.jabatan)}</span></td>
          <td>
            <button class="pegawai-badge status-toggle ${item.status === 'Aktif' ? 'aktif' : 'nonaktif'}" type="button"
              data-action="toggle-status" data-id="${escapeHtml(item.id)}"
              aria-pressed="${item.status === 'Aktif'}" aria-label="Ubah status ${escapeHtml(item.nama)} dari ${escapeHtml(item.status)}"
              title="Klik untuk mengubah status">
              ${escapeHtml(item.status)}
            </button>
          </td>
          <td>
            <div class="pegawai-actions">
              <button class="pegawai-icon-btn edit" type="button" data-action="edit" data-id="${escapeHtml(item.id)}" title="Ubah" aria-label="Ubah ${escapeHtml(item.nama)}">
                <i class="bi bi-pencil-square" aria-hidden="true"></i>
              </button>
              <button class="pegawai-icon-btn delete" type="button" data-action="delete" data-id="${escapeHtml(item.id)}" title="Hapus" aria-label="Hapus ${escapeHtml(item.nama)}">
                <i class="bi bi-trash3-fill" aria-hidden="true"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    if (el.resultInfo) {
      const shown = filtered.length ? `${start + 1}–${Math.min(start + PER_PAGE, filtered.length)}` : '0';
      el.resultInfo.textContent = `Menampilkan ${shown} dari ${filtered.length} data`;
    }
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    if (!el.pagination) return;
    if (totalPages <= 1) {
      el.pagination.innerHTML = '';
      return;
    }

    el.pagination.innerHTML = `
      <button class="pegawai-page-btn" type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} aria-label="Sebelumnya">
        <i class="bi bi-chevron-left" aria-hidden="true"></i>
      </button>
      ${Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        return `<button class="pegawai-page-btn ${page === currentPage ? 'active' : ''}" type="button" data-page="${page}" aria-label="Halaman ${page}">${page}</button>`;
      }).join('')}
      <button class="pegawai-page-btn" type="button" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Berikutnya">
        <i class="bi bi-chevron-right" aria-hidden="true"></i>
      </button>
    `;
  }

  function render() {
    renderTable();
  }

  function selectedAccess() {
    return [...el.form.querySelectorAll('input[name="akses"]:checked')].map((input) => input.value);
  }

  function setSelectedAccess(access = DEFAULT_ACCESS) {
    el.form.querySelectorAll('input[name="akses"]').forEach((input) => {
      input.checked = access.includes(input.value);
    });
    if (el.accessError) el.accessError.hidden = true;
  }

  function resetForm() {
    editingId = null;
    el.form.reset();
    setSelectedAccess();
    if (el.formTitle) el.formTitle.textContent = 'Tambah Akun Pegawai';
    if (el.submitBtn) el.submitBtn.innerHTML = '<i class="bi bi-floppy-fill" aria-hidden="true"></i> Simpan Akun';
    if (el.cancelBtn) el.cancelBtn.hidden = true;
    if (el.passwordField) el.passwordField.hidden = false;
    if (el.password) {
      el.password.required = true;
      el.password.value = '';
    }
  }

  function openEditForm(item) {
    editingId = item.id;
    el.form.reset();
    el.form.elements.nama.value = item.nama || '';
    el.form.elements.email.value = item.email || '';
    el.form.elements.telepon.value = item.telepon || '';
    setSelectedAccess(item.akses);
    if (el.formTitle) el.formTitle.textContent = 'Ubah Akun Pegawai';
    if (el.submitBtn) el.submitBtn.innerHTML = '<i class="bi bi-floppy-fill" aria-hidden="true"></i> Simpan Perubahan';
    if (el.cancelBtn) el.cancelBtn.hidden = false;
    if (el.passwordField) el.passwordField.hidden = true;
    if (el.password) el.password.required = false;
    $('pegawaiNama')?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const access = selectedAccess();
    if (!access.length) {
      if (el.accessError) el.accessError.hidden = false;
      el.form.querySelector('input[name="akses"]')?.focus();
      return;
    }

    const form = new FormData(el.form);
    const payload = {
      nama: String(form.get('nama') || '').trim(),
      email: String(form.get('email') || '').trim(),
      telepon: String(form.get('telepon') || '').trim(),
      jabatan: 'Pegawai',
      akses: access,
    };

    if (editingId) {
      const index = data.findIndex((item) => item.id === editingId);
      if (index !== -1) data[index] = { ...data[index], ...payload, status: data[index].status };
      showToast('Data pegawai berhasil diperbarui.');
    } else {
      data.unshift({ id: makeId(), ...payload, status: 'Aktif' });
      showToast('Akun pegawai berhasil ditambahkan.');
    }

    saveData();
    resetForm();
    applyFilters();
  }

  function openDeleteModal(item) {
    deletingId = item.id;
    if (el.deleteName) el.deleteName.textContent = item.nama;
    el.deleteModal?.classList.add('show');
  }

  function closeDeleteModal() {
    el.deleteModal?.classList.remove('show');
    deletingId = null;
  }

  function handleDelete() {
    if (!deletingId) return;
    data = data.filter((item) => item.id !== deletingId);
    saveData();
    closeDeleteModal();
    applyFilters();
    showToast('Data pegawai berhasil dihapus.');
  }

  function bindEvents() {
    el.addBtn?.addEventListener('click', () => {
      resetForm();
      $('pegawaiNama')?.focus();
    });
    el.cancelBtn?.addEventListener('click', resetForm);
    el.form.addEventListener('submit', handleSubmit);

    el.search?.addEventListener('input', () => {
      if (el.headerSearch) el.headerSearch.value = el.search.value;
      applyFilters();
    });
    el.headerSearch?.addEventListener('input', () => {
      if (el.search) el.search.value = el.headerSearch.value;
      applyFilters();
    });

    el.form.querySelectorAll('input[name="akses"]').forEach((input) => {
      input.addEventListener('change', () => {
        if (selectedAccess().length && el.accessError) el.accessError.hidden = true;
      });
    });

    el.tbody.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const item = data.find((entry) => entry.id === button.dataset.id);
      if (!item) return;
      if (button.dataset.action === 'toggle-status') {
        item.status = item.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        saveData();
        applyFilters();
        showToast(`Status ${item.nama} diubah menjadi ${item.status}.`);
        return;
      }
      if (button.dataset.action === 'edit') openEditForm(item);
      if (button.dataset.action === 'delete') openDeleteModal(item);
    });

    el.pagination?.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-page]');
      if (!button || button.disabled) return;
      const nextPage = Number(button.dataset.page);
      const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
      if (!Number.isInteger(nextPage) || nextPage < 1 || nextPage > totalPages) return;
      currentPage = nextPage;
      renderTable();
    });

    el.deleteClose?.addEventListener('click', closeDeleteModal);
    el.deleteCancel?.addEventListener('click', closeDeleteModal);
    el.deleteConfirm?.addEventListener('click', handleDelete);
    el.deleteModal?.addEventListener('click', (event) => {
      if (event.target === el.deleteModal) closeDeleteModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeDeleteModal();
    });
  }

  function init() {
    bindEvents();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
