(() => {
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const pad = value => String(value).padStart(2, '0');
  const fmtDate = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || '—';
    return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  };
  const fallback = {
    id:'TRX-001', customer:'Hash Aurelia', phone:'081123456789',
    motor:'Honda Vario 125 Street 2024 (N 4421 MN)', date:'18 Okt 2026',
    duration:'1 Hari', pickup:'Rental Motor RYOKOU - Malang',
    subtotal:'Rp 83.000', service:'Rp 10.000', total:'Rp 93.000',
    paymentMethod:'QRIS', paymentStatus:'Lunas'
  };
  let data = fallback;
  try {
    const saved = JSON.parse(localStorage.getItem('ryokouInvoiceData') || 'null');
    if (saved && typeof saved === 'object') data = { ...fallback, ...saved };
    else if (window.RyokouStore) {
      const transaction = window.RyokouStore.getTransactions()[0];
      if (transaction) {
        data = {
          ...fallback,
          id: transaction.id,
          customer: transaction.name,
          phone: transaction.phone,
          motor: `${transaction.motor} (${transaction.plate})`,
          date: fmtDate(transaction.start),
          duration: `${transaction.days} Hari`,
          subtotal: 'Rp ' + Number(transaction.price).toLocaleString('id-ID'),
          total: 'Rp ' + (Number(transaction.price) + 10000).toLocaleString('id-ID'),
          paymentStatus: transaction.payment
        };
      }
    }
  } catch (error) { console.warn('Data invoice demo tidak dapat dibaca', error); }
  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value || '-'; };
  set('invoiceCode', `INV-${data.id}`);
  set('invoiceDate', data.date);
  set('invoiceTransaction', data.id);
  set('invoiceCustomer', data.customer);
  set('invoicePhone', data.phone);
  set('invoiceMotor', data.motor);
  set('invoicePickup', data.pickup);
  set('invoiceDuration', `${data.duration} · ${data.date}`);
  set('invoiceSubtotal', data.subtotal);
  set('invoiceSubtotalTotal', data.subtotal);
  set('invoiceService', data.service);
  set('invoiceServiceTotal', data.service);
  set('invoiceTotal', data.total);
  set('invoiceMethod', data.paymentMethod);
  set('invoicePaymentStatus', data.paymentStatus);
  const phoneInput = document.getElementById('recipientPhone');
  if (phoneInput && data.phone) phoneInput.value = data.phone;
  const message = () => [
    `Halo ${data.customer}, berikut invoice penyewaan motor RYOKOU.`,
    `No. Invoice: INV-${data.id}`,
    `Motor: ${data.motor}`,
    `Periode: ${data.date} (${data.duration})`,
    `Lokasi: ${data.pickup}`,
    `Total: ${data.total}`,
    `Status pembayaran: ${data.paymentStatus}`,
    'Terima kasih telah menggunakan RYOKOU Oto Rent.'
  ].join('\n');
  const openWhatsApp = () => {
    let phone = (phoneInput?.value || '').replace(/\D/g, '');
    if (phone.startsWith('0')) phone = '62' + phone.slice(1);
    if (!phone || phone.length < 10) { alert('Masukkan nomor WhatsApp pelanggan yang benar.'); phoneInput?.focus(); return; }
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message())}`;
    window.open(url, '_blank', 'noopener');
  };
  document.getElementById('printInvoice')?.addEventListener('click', () => window.print());
  document.getElementById('shareInvoice')?.addEventListener('click', openWhatsApp);
  document.getElementById('sendWhatsApp')?.addEventListener('click', openWhatsApp);
})();
