(() => {
  'use strict';

  const store = window.RyokouStore;
  const list = store ? store.getTransactions() : [];
  const requested = new URLSearchParams(window.location.search).get('id');
  const transaction = (requested && list.find(item => item.id === requested)) || list[0];
  if (!transaction) return;

  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const money = value => 'Rp ' + Number(value || 0).toLocaleString('id-ID');
  const fmt = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || '—';
    return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  };
  const set = (key, value) => {
    document.querySelectorAll(`[data-info="${key}"]`).forEach(el => { el.textContent = value; });
  };

  const days = Number(transaction.days || 1);
  const rate = Math.round(Number(transaction.price || 0) / days);
  set('id', transaction.id);
  set('date', `${fmt(transaction.start)}, 09.12 WIB`);
  set('name', transaction.name);
  set('phone', transaction.phone);
  set('address', transaction.address || 'Jl. Melati No. 12, Kota Malang');
  set('motor', `${transaction.motor} (${transaction.plate})`);
  set('start', fmt(transaction.start));
  set('end', fmt(transaction.end));
  set('days', `${days} Hari`);
  set('rate', money(rate));
  set('total', money(Number(transaction.price || 0) + 10000));

  const statusEl = document.getElementById('infoStatus');
  if (statusEl) {
    const paid = transaction.payment === 'Lunas';
    statusEl.innerHTML = paid
      ? '<i class="bi bi-check-circle"></i> Pembayaran Lunas'
      : '<i class="bi bi-clock-history"></i> Menunggu Pembayaran';
  }

  const next = document.getElementById('infoNextPayment');
  if (next) next.href = `9.Pembayaran.html?id=${encodeURIComponent(transaction.id)}`;
})();
