/**
 * invoice.js – halaman Invoice (pegawai)
 * - mengisi invoice dari data (URL: 6.invoice.html?id=TRX-001)
 * - Cetak / PDF
 * - Kirim ke pelanggan lewat WhatsApp (wa.me)
 *
 * Mandiri: tidak butuh ryokou-store.js. Ganti INVOICES dengan data dari
 * backend/API saat siap (lihat fungsi loadInvoice).
 */
(() => {
  'use strict';

  /* ================= DATA CONTOH – ganti dengan API ================= */
  const INVOICES = {
    'TRX-001': {
      customer: 'Hash Aurelia', phone: '0812 8888 7777', address: 'Malang, Jawa Timur',
      method: 'QRIS', status: 'Belum Lunas', // 'Belum Lunas' | 'Lunas' | 'Ditolak'
      motor: 'Honda Beat Deluxe 2023/2024 (B 1234 KZ)', pickup: 'Rental Motor RYOKOU - Malang',
      days: 2, startDate: '26 Apr 2025',
      subtotal: 70000, service: 10000,
    },
    'TRX-2025-0426-088': {
      customer: 'Budi Santoso', phone: '+62 812-8888-7777', address: 'Kota Malang',
      method: 'QRIS BCA', status: 'Lunas',
      motor: 'Honda Vario 125 Street (N 1234 XXX)', pickup: 'Rental Motor RYOKOU - Malang',
      days: 2, startDate: '24 Apr 2025',
      subtotal: 70000, service: 10000,
    },
  };
  const DEFAULT_ID = 'TRX-001';

  /* ================= Helper ================= */
  const $ = (id) => document.getElementById(id);
  const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  const today = () => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  /** 0812…, +62812…, 62812…, 812… → 62812… (hanya angka) atau '' bila tidak valid */
  function normalizePhone(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.startsWith('0')) d = '62' + d.slice(1);
    else if (d.startsWith('8')) d = '62' + d;
    return /^62\d{8,13}$/.test(d) ? d : '';
  }

  function loadInvoice() {
    const id = new URLSearchParams(location.search).get('id') || DEFAULT_ID;
    // TODO: ganti dengan fetch(`/api/transaksi/${id}`) bila sudah memakai backend
    const data = INVOICES[id] || INVOICES[DEFAULT_ID];
    return { id: INVOICES[id] ? id : DEFAULT_ID, ...data, total: data.subtotal + data.service };
  }

  const inv = loadInvoice();

  /* ================= Tampilkan ke halaman ================= */
  function render() {
    const set = (id, text) => { const el = $(id); if (el) el.textContent = text; };

    set('invoiceCode', `INV-${inv.id}`);
    set('invoiceTransaction', inv.id);
    set('invoiceDate', today());
    set('invoiceCustomer', inv.customer);
    set('invoicePhone', inv.phone);
    set('invoiceMethod', inv.method);
    set('invoiceMotor', inv.motor);
    set('invoicePickup', inv.pickup);
    set('invoiceDuration', `${inv.days} Hari · ${inv.startDate}`);
    set('invoiceSubtotal', rp(inv.subtotal));
    set('invoiceService', rp(inv.service));
    set('invoiceSubtotalTotal', rp(inv.subtotal));
    set('invoiceServiceTotal', rp(inv.service));
    set('invoiceTotal', rp(inv.total));

    const badge = $('invoicePaymentStatus');
    if (badge) {
      badge.textContent = inv.status;
      badge.classList.remove('paid', 'danger');
      if (inv.status === 'Lunas') badge.classList.add('paid');
      if (inv.status === 'Ditolak') badge.classList.add('danger');
    }

    const phone = $('recipientPhone');
    if (phone && !phone.dataset.touched) phone.value = inv.phone.replace(/[^\d+]/g, '');
    phone?.addEventListener('input', () => { phone.dataset.touched = '1'; showError(''); });
  }

  /* ================= Cetak / PDF ================= */
  function printInvoice() {
    const old = document.title;
    document.title = `Invoice-${inv.id}`; // jadi nama file saat "Simpan sebagai PDF"
    window.addEventListener('afterprint', () => { document.title = old; }, { once: true });
    window.print();
  }

  /* ================= WhatsApp ================= */
  function showError(msg) {
    const el = $('waError');
    if (!el) return;
    el.textContent = msg;
    el.hidden = !msg;
  }

  function buildMessage() {
    return [
      '*INVOICE RYOKOU OTO RENT*',
      `No. Invoice: INV-${inv.id}`,
      `Tanggal: ${today()}`,
      '',
      `Yth. ${inv.customer},`,
      `Motor: ${inv.motor}`,
      `Durasi: ${inv.days} hari (mulai ${inv.startDate})`,
      `Total tagihan: *${rp(inv.total)}*`,
      `Metode: ${inv.method}`,
      `Status: ${inv.status}`,
      '',
      'Terima kasih telah menggunakan layanan RYOKOU Oto Rent.',
    ].join('\n');
  }

  function sendWhatsApp() {
    const number = normalizePhone($('recipientPhone')?.value);
    if (!number) {
      showError('Nomor WhatsApp tidak valid. Contoh: 081234567890');
      $('recipientPhone')?.focus();
      return;
    }
    showError('');
    const url = `https://wa.me/${number}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, '_blank', 'noopener');
  }

  /* ================= Pasang event ================= */
  $('printInvoice')?.addEventListener('click', printInvoice);
  $('sendWhatsApp')?.addEventListener('click', sendWhatsApp);
  $('shareInvoice')?.addEventListener('click', () => {
    // "Kirim ke User": pakai alur yang sama dengan kotak WhatsApp di bawah
    $('recipientPhone')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    sendWhatsApp();
  });

  render();

  // dipakai untuk pengujian / dipanggil dari skrip lain
  window.RyokouInvoice = { normalizePhone, buildMessage, rp };
})();