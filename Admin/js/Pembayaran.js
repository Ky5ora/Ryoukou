(() => {
  const form = document.getElementById('paymentValidationForm');
  if (!form) return;

  const SERVICE_FEE = 10000;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const money = value => 'Rp ' + Number(value || 0).toLocaleString('id-ID');
  const pad = value => String(value).padStart(2, '0');

  const fmtDate = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || '—';
    return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  };

  const reasonBox = document.getElementById('rejectionReasons');
  const reasonError = document.getElementById('rejectionError');
  const note = document.getElementById('paymentNote');
  const resultBox = document.getElementById('invoiceResult');
  const reasonButtons = [...document.querySelectorAll('[data-reason]')];
  const previewButton = document.querySelector('[data-preview-payment]');
  const validationRadios = [...form.querySelectorAll('input[name="validation"]')];

  const store = window.RyokouStore;
  const fallback = {
    id: 'TRX-001', name: 'Hash Aurelia', phone: '081123456789',
    motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', days: 1,
    start: '2026-10-18T09:00', price: 83000, payment: 'Belum Lunas',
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

  function stateLabel(payment) {
    if (payment === 'Lunas') return '<i class="bi bi-check-circle"></i> Sudah Lunas';
    if (payment === 'Ditolak') return '<i class="bi bi-x-circle"></i> Ditolak';
    return '<i class="bi bi-clock"></i> Menunggu Pembayaran';
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function setHtml(id, value) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = value;
  }

  function renderDetail() {
    const total = Number(transaction.price || 0) + SERVICE_FEE;
    setText('paymentTransactionId', transaction.id);
    setHtml('paymentStateLabel', stateLabel(transaction.payment));
    setText('paymentCustomerName', transaction.name);
    setHtml('paymentCustomerMeta', `${transaction.phone || '—'}<br>${transaction.address || 'Jl. Melati No. 12, Kota Malang'}`);
    setText('paymentMotorName', `${transaction.motor} (${transaction.plate})`);
    setText('paymentMotorMeta', 'Lokasi: Rental Motor RYOKOU - Malang');
    setText('paymentStartDate', fmtDate(transaction.start));
    setText('paymentDuration', `${transaction.days || 1} Hari`);
    setText('paymentRentLabel', `Harga Sewa (${transaction.days || 1} hari)`);
    setText('paymentRentValue', money(transaction.price));
    setText('paymentServiceValue', money(SERVICE_FEE));
    setText('paymentTotal', money(total));
    setHtml('paymentMethodLabel', `<i class="bi bi-qr-code"></i> ${transaction.method || 'QRIS'}`);

    const paymentStatus = document.getElementById('paymentStatus');
    if (paymentStatus) {
      const rejected = transaction.payment === 'Ditolak';
      paymentStatus.innerHTML = rejected
        ? '<i class="bi bi-x-circle"></i> Ditolak'
        : (transaction.payment === 'Lunas'
          ? '<i class="bi bi-check-circle"></i> Lunas'
          : '<i class="bi bi-clock"></i> Belum Lunas');
      paymentStatus.classList.toggle('rejected', rejected);
      paymentStatus.classList.toggle('paid', transaction.payment === 'Lunas');
    }

    setText('paymentModalTransaction', `Transaksi #${transaction.id}`);
    setText('paymentProofMeta', `${transaction.id} · ${money(total)} · ${transaction.name}`);
    setText('paymentProofTime', `${fmtDate(transaction.start)}, 09:15 WIB`);
    const download = document.getElementById('paymentProofDownload');
    if (download) download.setAttribute('download', `Bukti-Pembayaran-${transaction.id}.jpg`);
  }

  function buildInvoice(paymentResult, reasonSummary) {
    return {
      id: transaction.id,
      customer: transaction.name,
      phone: transaction.phone,
      motor: `${transaction.motor} (${transaction.plate})`,
      date: fmtDate(transaction.start),
      duration: `${transaction.days || 1} Hari`,
      pickup: 'Rental Motor RYOKOU - Malang',
      subtotal: money(transaction.price),
      service: money(SERVICE_FEE),
      fine: money(0),
      total: money(Number(transaction.price || 0) + SERVICE_FEE),
      paymentMethod: transaction.method || 'QRIS',
      paymentStatus: paymentResult,
      note: reasonSummary,
      rejectionReason: paymentResult === 'Ditolak' ? reasonSummary : ''
    };
  }

  function saveResult(paymentResult, reasonSummary) {
    const invoice = buildInvoice(paymentResult, reasonSummary);
    if (store) store.saveInvoice(invoice);
    else localStorage.setItem('ryokouInvoiceData', JSON.stringify(invoice));

    if (!store) return;
    const list = store.getTransactions();
    const target = list.find(item => item.id === transaction.id);
    if (!target) return;
    target.payment = paymentResult === 'Ditolak' ? 'Belum Lunas' : 'Lunas';
    if (paymentResult === 'Lunas' && ['Menunggu', 'Diproses'].includes(target.status)) {
      target.status = 'Terkonfirmasi';
    }
    store.saveTransactions(list);
    transaction = target;
  }

  previewButton?.addEventListener('click', () => {
    const modalEl = document.getElementById('paymentPreviewModal');
    if (window.bootstrap && modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).show();
  });

  function isRejected() {
    return form.querySelector('input[name="validation"]:checked')?.value === 'Ditolak';
  }
  function selectedReasons() {
    return reasonButtons.filter(button => button.classList.contains('selected')).map(button => button.dataset.reason);
  }
  function updateMode() {
    const rejected = isRejected();
    reasonBox.classList.toggle('d-none', !rejected);
    document.getElementById('noteOptional').textContent = rejected ? '(Tambahan)' : '(Opsional)';
    if (!rejected) {
      reasonButtons.forEach(button => button.classList.remove('selected'));
      reasonError.classList.add('d-none');
    }
  }
  validationRadios.forEach(radio => radio.addEventListener('change', updateMode));
  reasonButtons.forEach(button => button.addEventListener('click', () => {
    button.classList.toggle('selected');
    reasonError.classList.add('d-none');
  }));
  updateMode();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const rejected = isRejected();
    const reasons = selectedReasons();
    const typedNote = note.value.trim();
    if (rejected && reasons.length === 0 && !typedNote) {
      reasonError.classList.remove('d-none');
      note.focus();
      return;
    }

    const paymentResult = rejected ? 'Ditolak' : 'Lunas';
    const reasonSummary = [...reasons, ...(typedNote ? [typedNote] : [])].join('; ');
    saveResult(paymentResult, reasonSummary);
    renderDetail();

    resultBox.classList.remove('d-none');
    document.getElementById('validationMessage').textContent = rejected
      ? `Pembayaran ditolak. Alasan: ${reasonSummary}. Pelanggan perlu memperbaiki dan mengunggah bukti pembayaran kembali.`
      : 'Pembayaran berhasil divalidasi. Transaksi, invoice, dan riwayat sudah diperbarui.';
    document.querySelectorAll('.payment-retry-note').forEach(item => item.remove());
    const invoiceLink = document.getElementById('invoiceActionLink');
    invoiceLink.classList.toggle('d-none', rejected);
    if (rejected) {
      invoiceLink.insertAdjacentHTML('afterend', '<div class="payment-retry-note"><i class="bi bi-info-circle"></i> Invoice belum diterbitkan karena pembayaran belum diterima.</div>');
    } else {
      document.querySelector('.payment-retry-note')?.remove();
    }
  });

  renderDetail();
})();
