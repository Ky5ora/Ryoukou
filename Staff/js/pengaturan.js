/* RYOKOU Staff — Pengaturan akun pegawai berbasis sesi. */
(() => {
  'use strict';

  const form = document.getElementById('staffSettingsForm');
  if (!form) return;

  const store = window.RyokouStore;
  const nameInput = document.getElementById('staffName');
  const emailInput = document.getElementById('staffEmail');
  const roleInput = document.getElementById('staffRole');
  const message = document.getElementById('staffSettingsMessage');
  const avatar = document.getElementById('settingsAvatar');
  const summaryName = document.getElementById('settingsSummaryName');
  const summaryEmail = document.getElementById('settingsSummaryEmail');
  const logoutLink = document.getElementById('staffLogoutLink');

  function readSession() {
    if (store) return store.getSession();
    try { return JSON.parse(localStorage.getItem('ryokouSession') || 'null'); }
    catch (error) { return null; }
  }

  let session = readSession() || { role: 'pegawai', name: 'Pegawai RYOKOU', email: 'pegawai001@gmail.com' };
  const defaults = { name: session.name || 'Pegawai RYOKOU', email: session.email || 'pegawai001@gmail.com' };

  function initials(name) {
    return String(name || 'Pegawai RYOKOU').trim().split(/\s+/).slice(0, 2)
      .map(part => part.charAt(0).toUpperCase()).join('') || 'P';
  }

  function renderSummary(name, email) {
    if (avatar) avatar.textContent = initials(name);
    if (summaryName) summaryName.textContent = name;
    if (summaryEmail) summaryEmail.textContent = email;
  }

  nameInput.value = defaults.name;
  emailInput.value = defaults.email;
  roleInput.value = session.role === 'admin' ? 'Admin/Owner' : 'Pegawai';
  renderSummary(defaults.name, defaults.email);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    if (!name || !email) return;

    session = { ...session, role: 'pegawai', name, email };
    if (store) store.setSession(session);
    else localStorage.setItem('ryokouSession', JSON.stringify(session));

    // Sinkronkan juga data pegawai bila akun ini terdaftar di Kelola Data Pegawai.
    try {
      const employees = JSON.parse(localStorage.getItem('ryokouAdminPegawai_v1') || '[]');
      const match = employees.find(item => String(item?.email || '').toLowerCase() === defaults.email.toLowerCase());
      if (match) {
        match.nama = name;
        match.email = email;
        localStorage.setItem('ryokouAdminPegawai_v1', JSON.stringify(employees));
      }
    } catch (error) { console.warn('Data pegawai tidak dapat disinkronkan.', error); }

    renderSummary(name, email);
    if (message) {
      message.classList.remove('hidden');
      clearTimeout(message._timer);
      message._timer = setTimeout(() => message.classList.add('hidden'), 3200);
    }
  });

  logoutLink?.addEventListener('click', (event) => {
    event.preventDefault();
    if (store) store.clearSession();
    else localStorage.removeItem('ryokouSession');
    window.location.href = '../../Admin/html/1.login.html';
  });
})();
