/* RYOKOU Staff — Info Penyewaan memakai data kanonik dari RyokouStore. */
(() => {
  'use strict';

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const SERVICE_FEE = 10000;
  const store = window.RyokouStore;

  const money = value => 'Rp ' + Number(value || 0).toLocaleString('id-ID');
  const pad = value => String(value).padStart(2, '0');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const fmtDate = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || '—';
    return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  };

  const fmtDateTime = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || '—';
    return `${fmtDate(value)}, ${pad(date.getHours())}:${pad(date.getMinutes())} WIB`;
  };

  const fallback = {
    id: 'TRX-001', name: 'Hash Aurelia', phone: '081123456789',
    motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', branch: 'Malang - Lowokwaru',
    start: '2026-10-18T09:00', end: '2026-10-19T09:00', days: 1, price: 83000,
    status: 'Terkonfirmasi', payment: 'Lunas', address: ''
  };

  function loadTransaction() {
    const list = store ? store.getTransactions() : [];
    const requested = new URLSearchParams(window.location.search).get('id');
    if (requested) {
      const found = list.find(item => item.id === requested);
      if (found) return found;
    }
    return list[0] || fallback;
  }

  const transaction = loadTransaction();

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  const total = Number(transaction.price || 0) + SERVICE_FEE;
  const statusLabel = transaction.payment === 'Belum Lunas'
    ? 'Menunggu Pembayaran'
    : (transaction.status || 'Terkonfirmasi');

  setText('rentalId', transaction.id);
  setText('rentalOrderDate', fmtDateTime(transaction.start));
  setText('rentalCustomer', transaction.name);
  setText('rentalPhone', String(transaction.phone || '—').replace(/^(\d{4})(\d{4})(\d+)$/, '$1 $2 $3'));
  setText('rentalAddress', transaction.address || 'Jl. Melati No. 12, Kota Malang');
  setText('rentalPickup', `Rental Motor RYOKOU - ${transaction.branch || 'Malang'}`);
  setText('rentalStart', fmtDate(transaction.start));
  setText('rentalEnd', fmtDate(transaction.end));
  setText('rentalDuration', `${transaction.days || 1} Hari`);
  setText('rentalPrice', money(transaction.price));
  setText('rentalService', money(SERVICE_FEE));
  setText('rentalTotal', money(total));
  setText('rentalStatusText', statusLabel);

  const motorEl = document.getElementById('rentalMotor');
  if (motorEl) {
    motorEl.innerHTML = `${esc(transaction.motor)} <span class="plain">(${esc(transaction.plate)})</span>`;
  }

  // Tombol lanjut membawa ID transaksi ke halaman pengecekan/pengembalian.
  const nextBtn = document.querySelector('.actions .btn--primary');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      window.location.href = `3.pengembalian.html?id=${encodeURIComponent(transaction.id)}`;
    });
  }
  const backBtn = document.querySelector('.actions .btn--light');
  if (backBtn) backBtn.addEventListener('click', () => { window.location.href = '0.Dahboard.html'; });
})();
