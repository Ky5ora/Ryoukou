(() => {
  'use strict';

  /* ===== Konfigurasi tarif – mengikuti data pengembalian kanonik ===== */
  const DENDA_PER_SISI_RUSAK = 50000;

  /* ===== Foto motor =====
   * Kunci = potongan nama motor (huruf kecil). Dicocokkan dengan "mengandung",
   * jadi 'vario 125' cocok untuk "Honda Vario 125 Street 2024".
   * Taruh file foto di assets/motor/. Bila tidak ada yang cocok / file gagal
   * dimuat, dipakai placeholder.svg. */
  const FOTO_PLACEHOLDER = '../assets/motor/placeholder.svg';
  const FOTO_MOTOR = {
    'vario 125': '../assets/motor/vario-125.jpg',
    'nmax':      '../assets/motor/nmax-155.jpg',
    'scoopy':    '../assets/motor/scoopy.jpg',
    'pcx':       '../assets/motor/pcx-160.jpg',
    'aerox':     '../assets/motor/aerox-155.jpg',
    'beat':      '../assets/motor/beat.jpg',
  };

  /* ===== AWAL: pencocokan foto ===== */
  function fotoUntuk(namaMotor) {
    const nama = String(namaMotor || '').toLowerCase();
    const key = Object.keys(FOTO_MOTOR).find((k) => nama.includes(k));
    return key ? FOTO_MOTOR[key] : FOTO_PLACEHOLDER;
  }
  /* ===== AKHIR: pencocokan foto ===== */

  function setFotoMotor(namaMotor, urlLangsung) {
    const img = document.getElementById('rtPhoto');
    if (!img) return;                                   // halaman lama yang masih memakai SVG
    img.alt = `Foto ${namaMotor || 'motor'}`;
    img.onerror = () => { img.onerror = null; img.src = FOTO_PLACEHOLDER; };
    img.src = urlLangsung || fotoUntuk(namaMotor);      // urlLangsung = activeReturn.photo bila ada
  }

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

  const store = window.RyokouStore;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const pad = value => String(value).padStart(2, '0');
  const fmtDate = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || '—';
    return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  };
  const fmtTime = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return `${pad(date.getHours())}:${pad(date.getMinutes())} WIB`;
  };
  const fmtPhone = value => String(value || '—').replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');

  const fallbackReturn = {
    id: 'TRX-001', customer: 'Hash Aurelia', phone: '081123456789',
    motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', branch: 'Batu · Sarimun',
    start: '2026-11-23T16:00', deadline: '2026-11-25T16:00', returnAt: '2026-11-25T18:30',
    status: 'Menunggu Pemeriksaan', lateRate: 10000
  };

  function loadReturn() {
    const list = store ? store.getReturns() : [];
    const requested = new URLSearchParams(window.location.search).get('id');
    if (requested) {
      const found = list.find(item => item.id === requested);
      if (found) return found;
    }
    return list[0] || fallbackReturn;
  }

  const activeReturn = loadReturn();
  const TARIF_TELAT_PER_JAM = Number(activeReturn.lateRate || 20000);

  const lateInput  = $('#lateHours');
  const sides      = $$('.rt-side');
  const fineBox    = $('.rt-fine');
  const toast      = $('#toast');

  /* ---------- Isi data pengembalian dari store ---------- */
  function fillReturnData() {
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    const days = Math.max(1, Math.round((new Date(activeReturn.deadline) - new Date(activeReturn.start)) / 86400000));
    const returnedOnTime = activeReturn.returnAt && new Date(activeReturn.returnAt) <= new Date(activeReturn.deadline);

    set('rtTransactionId', activeReturn.id);
    set('rtPlate', activeReturn.plate);
    set('rtMotor', activeReturn.motor);
    setFotoMotor(activeReturn.motor, activeReturn.photo);   // ← foto motor
    set('rtCustomer', activeReturn.customer);
    set('rtPhone', fmtPhone(activeReturn.phone));
    set('rtDuration', `${fmtDate(activeReturn.start)} - ${fmtDate(activeReturn.deadline)} (${days} Hari)`);
    set('rtTiming', activeReturn.returnAt
      ? `${returnedOnTime ? 'Tepat Waktu' : 'Terlambat'} (${fmtTime(activeReturn.returnAt)})`
      : `Jadwal ${fmtTime(activeReturn.deadline)}`);
    set('rtLateRate', `${rp(TARIF_TELAT_PER_JAM)} / jam`);

    const callLink = document.getElementById('rtCallLink');
    if (callLink) {
      const tel = String(activeReturn.phone || '').replace(/[^\d]/g, '').replace(/^0/, '62');
      callLink.setAttribute('href', `tel:+${tel}`);
    }
    const intlPhone = fmtPhone(activeReturn.phone).replace(/^0/, '');
    set('rtCallText', `Hubungi Penyewa Asli (${activeReturn.customer}: +62 ${intlPhone})`);

    const note = document.getElementById('adminNote');
    if (note && !note.dataset.touched) {
      note.value = `Surat kuasa bermaterai telah diverifikasi. Penyewa asli ${activeReturn.customer} telah dikonfirmasi via panggilan video. Identitas pihak perwakilan cocok dengan KTP.`;
    }

    if (lateInput && activeReturn.returnAt) {
      const lateMs = new Date(activeReturn.returnAt) - new Date(activeReturn.deadline);
      lateInput.value = String(Math.max(0, Math.round(lateMs / 3600000)));
    }
  }

  fillReturnData();

  /* ---------- Kalkulator denda ---------- */
  function recalc() {
    const hours = Math.min(99, Math.max(0, parseInt(lateInput.value, 10) || 0));
    const bad   = sides.filter((s) => s.classList.contains('is-bad')).length;
    const late  = hours * TARIF_TELAT_PER_JAM;
    const dmg   = bad * DENDA_PER_SISI_RUSAK;
    const total = late + dmg;

    $('#lateFee').textContent   = rp(late);
    $('#fineTotal').textContent = rp(total);
    fineBox.classList.toggle('is-bad', total > 0);

    const parts = [];
    if (hours) parts.push(`Keterlambatan ${hours} jam`);
    if (bad)   parts.push(`${bad} sisi bodi perlu dicatat`);
    $('#fineNote').textContent = parts.length ? parts.join(' + ') : 'Tidak ada denda bodi maupun keterlambatan jam';
    $('#fineSub').textContent  = total ? 'Dibebankan ke penyewa' : 'Bebas Biaya Tambahan';

    const badge = $('#checkBadge');
    badge.textContent = bad ? `${bad} Sisi Bermasalah` : 'Semua Lolos Checklist';
    badge.classList.toggle('is-bad', bad > 0);
  }

  lateInput.addEventListener('input', recalc);

  sides.forEach((btn) => {
    btn.addEventListener('click', () => {
      const bad = btn.classList.toggle('is-bad');
      btn.setAttribute('aria-pressed', String(bad));
      $('.rt-side__d', btn).innerHTML = bad ? 'Ada kerusakan / lecet' : btn.dataset.ok;
      recalc();
    });
  });

  /* ---------- Keputusan validasi ---------- */
  const radios  = $$('input[name="keputusan"]');
  const note    = $('#adminNote');
  const noteErr = $('#noteErr');
  const btn     = $('#confirmBtn');
  const label   = $('#confirmLabel');
  const isReject = () => $('input[name="keputusan"]:checked').value === 'reject';

  function syncDecision() {
    const reject = isReject();
    $$('.rt-opt').forEach((o) => o.classList.toggle('is-on', o.querySelector('input').checked));
    btn.classList.toggle('rt-btn--danger', reject);
    label.textContent = reject ? 'Tolak Delegasi & Tahan Jaminan' : 'Konfirmasi Validasi & Tutup Rental';
    if (!reject) clearErr();
  }
  const clearErr = () => { note.classList.remove('is-invalid'); noteErr.hidden = true; };

  radios.forEach((r) => r.addEventListener('change', syncDecision));
  note.addEventListener('input', () => note.value.trim() && clearErr());

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => (toast.hidden = true), 3000);
  }

  btn.addEventListener('click', () => {
    if (isReject() && !note.value.trim()) {
      note.classList.add('is-invalid');
      noteErr.hidden = false;
      note.focus();
      return;
    }
    clearErr();

    const rejected = isReject();
    const hours = Math.min(99, Math.max(0, parseInt(lateInput.value, 10) || 0));
    const badSides = sides.filter((s) => s.classList.contains('is-bad')).length;
    const fine = hours * TARIF_TELAT_PER_JAM + badSides * DENDA_PER_SISI_RUSAK;

    if (store) {
      const transactions = store.getTransactions();
      const trx = transactions.find(item => item.id === activeReturn.id);
      if (trx) {
        trx.status = rejected ? 'Terkonfirmasi' : 'Selesai';
        trx.fines = { late: hours * TARIF_TELAT_PER_JAM, region: 0, damage: badSides * DENDA_PER_SISI_RUSAK };
        store.saveTransactions(transactions);
      }

      const rentals = store.getRentals();
      const rental = rentals.find(item => item.id === activeReturn.id);
      if (rental) {
        rental.status = rejected ? 'Dalam Penyewaan' : 'Selesai';
        rental.fine = fine;
        store.saveRentals(rentals);
      }

      const returns = store.getReturns();
      const ret = returns.find(item => item.id === activeReturn.id);
      if (ret) {
        ret.status = rejected ? 'Menunggu Pemeriksaan' : 'Selesai';
        ret.fine = fine;
        ret.notes = note.value.trim();
        store.saveReturns(returns);
      }
    }

    showToast(rejected ? 'Delegasi ditolak. Jaminan ditahan.' : 'Pengembalian divalidasi. Rental ditutup.');
  });

  note.addEventListener('input', () => { note.dataset.touched = '1'; });

  /* ---------- Modal pratinjau ---------- */
  const modal = $('#docModal');
  let opener = null;
  const open = (title, from) => { opener = from; $('#docTitle').textContent = title; modal.hidden = false; $('#docClose').focus(); };
  const close = () => { modal.hidden = true; opener && opener.focus(); };

  $$('[data-preview]').forEach((b) => b.addEventListener('click', () => open(b.dataset.preview, b)));
  $('#docClose').addEventListener('click', close);
  modal.addEventListener('click', (e) => e.target === modal && close());
  document.addEventListener('keydown', (e) => e.key === 'Escape' && !modal.hidden && close());

  syncDecision();
  recalc();
})();