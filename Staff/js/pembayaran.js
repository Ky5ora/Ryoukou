(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const options     = $$('.option');
  const radios      = $$('input[name="validasi"]');
  const quick       = $('#quickReasons');
  const chips       = $$('.chip');
  const note        = $('#note');
  const noteLabel   = $('#noteLabel');
  const noteWrap    = note.closest('.textarea');
  const requiredTag = $('#requiredTag');
  const noteError   = $('#noteError');
  const saveBtn     = $('#saveBtn');
  const payStatus   = $('#payStatus');
  const toast       = $('#toast');
  const modal       = $('#proofModal');

  /* ---------- Data transaksi kanonik ---------- */
  const store = window.RyokouStore;
  const SERVICE_FEE = 10000;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const money = value => 'Rp ' + Number(value || 0).toLocaleString('id-ID');
  const pad = value => String(value).padStart(2, '0');
  const fmtDate = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || '—';
    return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  };

  const fallback = {
    id: 'TRX-001', name: 'Hash Aurelia', phone: '081123456789',
    motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', branch: 'Malang - Lowokwaru',
    start: '2026-10-18T09:00', days: 1, price: 83000, payment: 'Belum Lunas',
    method: 'QRIS', address: ''
  };

  function loadTransaction() {
    const list = store ? store.getTransactions() : [];
    const requested = new URLSearchParams(window.location.search).get('id');
    if (requested) {
      const found = list.find(item => item.id === requested);
      if (found) return found;
    }
    return list.find(item => item.payment !== 'Lunas') || list[0] || fallback;
  }

  let transaction = loadTransaction();

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function formatPhone(value) {
    return String(value || '—').replace(/^(\d{4})(\d{4})(\d+)$/, '$1 $2 $3');
  }

  function statusBadge(payment) {
    if (payment === 'Lunas') return { cls: 'badge badge--ok', html: '<svg viewBox="0 0 24 24" class="stroke"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>Lunas' };
    if (payment === 'Ditolak') return { cls: 'badge badge--bad', html: '<svg viewBox="0 0 24 24" class="stroke"><path d="M6 6l12 12M18 6L6 18"/></svg>Ditolak' };
    return { cls: 'badge badge--warn', html: '<svg viewBox="0 0 24 24" class="stroke"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Menunggu Pembayaran' };
  }

  function renderDetail() {
    const total = Number(transaction.price || 0) + SERVICE_FEE;
    setText('payTrxId', transaction.id);
    setText('payCustomerName', transaction.name);
    setText('payCustomerPhone', formatPhone(transaction.phone));
    setText('payCustomerAddress', transaction.address || 'Jl. Melati No. 12, Kota Malang');
    setText('payMotor', `${transaction.motor} (${transaction.plate})`);
    setText('payLocation', `Lokasi: Rental Motor RYOKOU - ${transaction.branch || 'Malang'}`);
    setText('payStart', fmtDate(transaction.start));
    setText('payDuration', `${transaction.days || 1} Hari`);
    setText('payRentLabel', `Harga Sewa (${transaction.days || 1} hari)`);
    setText('payRentValue', money(transaction.price));
    setText('payServiceValue', money(SERVICE_FEE));
    setText('payTotal', money(total));

    const badge = $('#payBadge');
    if (badge) {
      const state = statusBadge(transaction.payment);
      badge.className = state.cls;
      badge.innerHTML = state.html;
    }

    const method = $('#payMethod');
    if (method) method.innerHTML = `<b>${transaction.method || 'QRIS'}</b>${transaction.method || 'QRIS'}`;

    if (payStatus) {
      const rejected = transaction.payment === 'Ditolak';
      payStatus.className = rejected ? 'badge badge--bad' : (transaction.payment === 'Lunas' ? 'badge badge--ok' : 'badge badge--warn');
      payStatus.textContent = rejected ? 'Ditolak' : (transaction.payment === 'Lunas' ? 'Lunas' : 'Belum Lunas');
    }
  }

  function persistValidation(result, noteText) {
    if (!store) return;
    const list = store.getTransactions();
    const target = list.find(item => item.id === transaction.id);
    if (target) {
      target.payment = result === 'Ditolak' ? 'Belum Lunas' : 'Lunas';
      if (result === 'Lunas' && ['Menunggu', 'Diproses'].includes(target.status)) target.status = 'Terkonfirmasi';
      store.saveTransactions(list);
      transaction = target;
    }
    store.saveInvoice({
      id: transaction.id,
      customer: transaction.name,
      phone: transaction.phone,
      motor: `${transaction.motor} (${transaction.plate})`,
      date: fmtDate(transaction.start),
      duration: `${transaction.days || 1} Hari`,
      pickup: `Rental Motor RYOKOU - ${transaction.branch || 'Malang'}`,
      subtotal: money(transaction.price),
      service: money(SERVICE_FEE),
      fine: money(0),
      total: money(Number(transaction.price || 0) + SERVICE_FEE),
      paymentMethod: transaction.method || 'QRIS',
      paymentStatus: result,
      note: noteText || '',
      rejectionReason: result === 'Ditolak' ? (noteText || '') : ''
    });
  }

  const isReject = () => $('input[name="validasi"]:checked').value === 'reject';

  /* ---------- Pilihan validasi ---------- */
  function syncValidation() {
    const reject = isReject();

    options.forEach(o => o.classList.toggle('is-selected', o.querySelector('input').checked));

    quick.hidden = !reject;
    requiredTag.hidden = !reject;
    noteWrap.classList.toggle('is-reject', reject);
    noteLabel.textContent = reject ? 'Alasan Penolakan' : 'Catatan (Opsional)';
    note.placeholder = reject ? 'Masukkan catatan validasi...' : 'Masukkan catatan validasi...';

    if (!reject) {
      clearError();
      chips.forEach(c => c.classList.remove('is-active'));
    }
  }

  radios.forEach(r => r.addEventListener('change', syncValidation));

  /* ---------- Alasan cepat ---------- */
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const wasActive = chip.classList.contains('is-active');
      chips.forEach(c => c.classList.remove('is-active'));

      if (wasActive) {
        note.value = '';
      } else {
        chip.classList.add('is-active');
        note.value = chip.dataset.reason;
        clearError();
      }
      note.focus();
    });
  });

  // Mengetik manual melepas penanda chip jika teks sudah berbeda
  note.addEventListener('input', () => {
    if (note.value.trim()) clearError();
    chips.forEach(c => {
      if (c.classList.contains('is-active') && c.dataset.reason !== note.value) {
        c.classList.remove('is-active');
      }
    });
  });

  /* ---------- Validasi & simpan ---------- */
  function showError() {
    noteWrap.classList.add('is-invalid');
    noteError.hidden = false;
    note.focus();
  }
  function clearError() {
    noteWrap.classList.remove('is-invalid');
    noteError.hidden = true;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => (toast.hidden = true), 2800);
  }

  saveBtn.addEventListener('click', () => {
    if (isReject() && !note.value.trim()) {
      showError();
      return;
    }
    clearError();

    const rejected = isReject();
    const result = rejected ? 'Ditolak' : 'Lunas';
    persistValidation(result, note.value.trim());
    renderDetail();

    if (rejected) {
      showToast('Pembayaran ditolak. Alasan telah disimpan.');
    } else {
      showToast('Pembayaran diterima. Validasi dan invoice disimpan.');
    }
  });

  /* ---------- Modal bukti pembayaran ---------- */
  const openProof  = () => { modal.hidden = false; $('#closeProof').focus(); };
  const closeProof = () => { modal.hidden = true; $('#openProof').focus(); };

  $('#openProof').addEventListener('click', openProof);
  $('#closeProof').addEventListener('click', closeProof);
  modal.addEventListener('click', e => { if (e.target === modal) closeProof(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeProof(); });

  renderDetail();
  syncValidation();
})();