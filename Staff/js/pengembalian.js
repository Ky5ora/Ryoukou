/**
 * pengembalian.js – halaman Pengembalian pegawai (layout mengikuti halaman admin).
 *
 * DATA: saat ini memakai contoh data di RETURNS (jadwal dibuat relatif terhadap waktu sekarang).
 * Untuk menghubungkan ke data asli, ganti isi RETURNS dengan data dari ryokou-store.js,
 * selama bentuk objeknya sama (lihat contoh di bawah).
 */
(() => {
  'use strict';

  /* ================= 1. Data contoh (GANTI dengan data asli) ================= */
  const H = 3600 * 1000;
  const now = Date.now();
  const at = (offsetHours) => new Date(now + offsetHours * H);

  const RETURNS = [
    { id: 'PSN-001', customer: 'Hash Aurelia',   phone: '0811 2345 6789', guarantee: 'KTP (fisik)', motor: 'Honda Vario 125 Street', plate: 'N 4421 MN', branch: 'Malang · Lowokwaru', start: at(-46), due: at(2),   location: 'Pool RYOKOU Lowokwaru', rent: 166000, rate: 20000, base: 'Terjadwal' },
    { id: 'PSN-002', customer: 'Bima Pratama',   phone: '0812 7788 9900', guarantee: 'SIM (fisik)', motor: 'Yamaha NMAX 155',        plate: 'N 3310 BK', branch: 'Batu · Sarimun',     start: at(-72), due: at(-5),  location: 'Pool RYOKOU Sarimun',   rent: 330000, rate: 30000, base: 'Terjadwal' },
    { id: 'PSN-003', customer: 'Siti Rahmawati', phone: '0813 4455 6677', guarantee: 'KTP (fisik)', motor: 'Honda Beat Street',      plate: 'N 2205 CD', branch: 'Malang · Klojen',    start: at(-26), due: at(-1),  location: 'Pool RYOKOU Klojen',    rent: 90000,  rate: 15000, base: 'Menunggu Pemeriksaan' },
    { id: 'PSN-004', customer: 'Rizky Hidayat',  phone: '0857 1200 3344', guarantee: 'KTP (fisik)', motor: 'Honda Scoopy',           plate: 'N 5517 EF', branch: 'Batu · Diponegoro',  start: at(-50), due: at(22),  location: 'Pool RYOKOU Diponegoro',rent: 210000, rate: 20000, base: 'Terjadwal' },
    { id: 'PSN-005', customer: 'Dewi Anggraini', phone: '0819 3030 4040', guarantee: 'SIM (fisik)', motor: 'Yamaha Aerox 155',       plate: 'N 6642 GH', branch: 'Malang · Lowokwaru', start: at(-30), due: at(-0.5),location: 'Pool RYOKOU Lowokwaru', rent: 150000, rate: 25000, base: 'Dalam Pemeriksaan' },
    { id: 'PSN-006', customer: 'Andi Wijaya',    phone: '0821 9090 1212', guarantee: 'KTP (fisik)', motor: 'Honda Vario 160',        plate: 'N 7788 JK', branch: 'Batu · Sarimun',     start: at(-96), due: at(-24), location: 'Pool RYOKOU Sarimun',   rent: 380000, rate: 25000, base: 'Selesai' },
  ];

  const POLICY = { regionFine: 300000, toleranceMin: 15 };

  /* ================= 2. Helper ================= */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rupiah = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
  const pad = (n) => String(n).padStart(2, '0');
  const toInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const fmtDate = (d) => d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  const fmtDT = (d) => `${fmtDate(d)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const sameDay = (a, b) => a.toDateString() === b.toDateString();

  const statusOf = (r) => (r.base === 'Terjadwal' && r.due.getTime() < Date.now()) ? 'Terlambat' : r.base;
  const STATUS_CLS = {
    'Terjadwal':            'bg-[#E6F2F4] text-[#0C4651]',
    'Menunggu Pemeriksaan': 'bg-[#FEF3C7] text-[#B45309]',
    'Dalam Pemeriksaan':    'bg-[#E0E7FF] text-[#4338CA]',
    'Terlambat':            'bg-[#FEE2E2] text-[#DC2626]',
    'Selesai':              'bg-[#DCFCE7] text-[#15803D]',
  };

  const el = {
    rows: $('#rpReturnRows'), info: $('#rpReturnInfo'),
    search: $('#rpReturnSearch'), status: $('#rpReturnStatus'), branch: $('#rpReturnBranch'),
    chips: $$('[data-return-chip]'),
    actual: $('#returnActual'), deadline: $('#returnDeadline'), lateInfo: $('#rpLateInfo'),
    proxyForm: $('#rpProxyForm'), byProxy: $('#returnByProxy'),
    region: $('#fineRegion'), damage: $('#fineDamage'),
    finish: $('#finishReturnBtn'), toast: $('#rpToast'),
  };

  let selectedId = null;
  let chipFilter = '';
  let toastTimer;

  const toast = (msg) => {
    el.toast.textContent = msg;
    el.toast.classList.remove('opacity-0', 'translate-y-2');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('opacity-0', 'translate-y-2'), 2600);
  };

  const selected = () => RETURNS.find((r) => r.id === selectedId);

  /* ================= 3. Statistik ================= */
  const renderStats = () => {
    const today = new Date();
    $('#rpReturnToday').textContent   = RETURNS.filter((r) => sameDay(r.due, today) && r.base !== 'Selesai').length;
    $('#rpReturnWaiting').textContent = RETURNS.filter((r) => ['Menunggu Pemeriksaan', 'Dalam Pemeriksaan'].includes(statusOf(r))).length;
    $('#rpReturnLate').textContent    = RETURNS.filter((r) => statusOf(r) === 'Terlambat').length;
    $('#rpReturnDone').textContent    = RETURNS.filter((r) => r.base === 'Selesai').length;
  };

  /* ================= 4. Antrean ================= */
  const filtered = () => {
    const q = el.search.value.trim().toLowerCase();
    const st = el.status.value || chipFilter;
    return RETURNS.filter((r) =>
      (!q || [r.id, r.customer, r.plate].some((v) => v.toLowerCase().includes(q))) &&
      (!st || statusOf(r) === st) &&
      (!el.branch.value || r.branch === el.branch.value)
    );
  };

  const renderRows = () => {
    const list = filtered();
    el.rows.innerHTML = list.length ? list.map((r) => {
      const st = statusOf(r);
      return `
      <tr data-id="${r.id}" class="cursor-pointer hover:bg-[#F4F7F8] transition-colors ${r.id === selectedId ? 'bg-[#E6F2F4]/60' : ''}">
        <td class="py-3.5 px-4 text-[#0C4651]">${r.id}</td>
        <td class="py-3.5 px-4">${r.customer}</td>
        <td class="py-3.5 px-4">${r.motor}<div class="text-[11px] font-medium text-gray-400">${r.plate}</div></td>
        <td class="py-3.5 px-4 font-medium text-gray-600">${r.branch}</td>
        <td class="py-3.5 px-4 font-medium text-gray-600">${fmtDT(r.due)}</td>
        <td class="py-3.5 px-4 text-center"><span class="rp-pill ${STATUS_CLS[st]}">${st}</span></td>
        <td class="py-3.5 px-4 text-center"><button type="button" data-open="${r.id}" class="rp-btn !py-1.5 !px-3 !text-[11.5px]">${r.base === 'Selesai' ? 'Lihat' : 'Periksa'}</button></td>
      </tr>`;
    }).join('') : `<tr><td colspan="7" class="py-10 text-center text-[13px] font-medium text-gray-400">Tidak ada data yang cocok.</td></tr>`;
    el.info.textContent = `Menampilkan ${list.length} data`;
  };

  const syncChips = () => el.chips.forEach((c) => c.classList.toggle('active', c.dataset.returnChip === (el.status.value || chipFilter)));

  /* ================= 5. Formulir ================= */
  const setField = (name, val) => $$(`[data-return-field="${name}"]`).forEach((n) => { n.textContent = val; });

  const fillDetail = (r) => {
    const st = statusOf(r);
    setField('id', r.id); setField('customer', r.customer); setField('phone', r.phone);
    setField('guarantee', r.guarantee); setField('motor', r.motor); setField('plate', r.plate);
    setField('branch', r.branch); setField('period', `${fmtDate(r.start)} – ${fmtDate(r.due)}`);
    setField('location', r.location); setField('rentTotal', rupiah(r.rent)); setField('lateRate', rupiah(r.rate));
    setField('pillStatus', st);
    $('#rpReturnStatusPill').className = `rp-pill ${STATUS_CLS[st]}`;
    el.deadline.value = toInput(r.due);
    el.finish.disabled = r.base === 'Selesai';
  };

  const resetForm = () => {
    el.actual.value = '';
    $('#returnBySelf').checked = true;
    ['proxyName', 'proxyRelation', 'proxyLetter', 'proxyProof', 'returnOdometer', 'returnNote', 'damageNote'].forEach((id) => { $('#' + id).value = ''; });
    $('#returnCondition').selectedIndex = 0; $('#returnFuel').selectedIndex = 0;
    el.region.checked = false; el.damage.value = 0; $('#repairApproval').checked = false;
    $$('.rp-photo').forEach((p) => { p.classList.remove('filled'); $('input', p).value = ''; $('img', p).removeAttribute('src'); });
    toggleProxy(); recalc();
  };

  const selectReturn = (id, scroll = true) => {
    selectedId = id;
    fillDetail(selected());
    resetForm();
    renderRows();
    if (scroll) $('#rpReturnForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleProxy = () => el.proxyForm.classList.toggle('hidden', !el.byProxy.checked);

  /* ================= 6. Denda ================= */
  const lateHours = (r) => {
    if (!r || !el.actual.value) return 0;
    const diffMin = (new Date(el.actual.value) - r.due) / 60000;
    return diffMin > POLICY.toleranceMin ? Math.ceil(diffMin / 60) : 0;
  };

  const recalc = () => {
    const r = selected();
    if (!r) return;
    const hrs = lateHours(r);
    const late = hrs * r.rate;
    const region = el.region.checked ? POLICY.regionFine : 0;
    const damage = Math.max(0, Number(el.damage.value) || 0);
    const total = late + region + damage;

    $$('[data-fine-field="hours"]').forEach((n) => { n.textContent = `${hrs} jam`; });
    $$('[data-fine-field="late"]').forEach((n) => { n.textContent = rupiah(late); });
    $$('[data-fine-field="region"]').forEach((n) => { n.textContent = rupiah(region); });
    $$('[data-fine-field="fineTotal"]').forEach((n) => { n.textContent = rupiah(total); });
    $$('[data-fine-field="grandTotal"]').forEach((n) => { n.textContent = rupiah(r.rent + total); });

    el.lateInfo.className = 'rp-alert mt-3' + (hrs ? ' bad' : '');
    $('span', el.lateInfo).textContent = hrs
      ? `Terlambat ${hrs} jam. Denda otomatis ${rupiah(late)} (${rupiah(r.rate)} × ${hrs} jam).`
      : (el.actual.value
          ? 'Pengembalian tepat waktu. Tidak ada denda keterlambatan.'
          : 'Belum ada keterlambatan. Isi waktu pengembalian aktual untuk menghitung denda otomatis.');
    return { hrs, late, region, damage, total };
  };

  /* ================= 7. Aksi ================= */
  const validate = () => {
    if (!el.actual.value) return 'Isi waktu pengembalian aktual terlebih dahulu.';
    if (el.byProxy.checked) {
      if (!$('#proxyName').value.trim() || !$('#proxyRelation').value.trim()) return 'Lengkapi nama dan hubungan penerima kuasa.';
      if (!$('#proxyLetter').files.length || !$('#proxyProof').files.length) return 'Lampirkan surat pertanggungjawaban dan bukti penyewa tidak hadir.';
    }
    if ($$('.rp-photo.filled').length < 4) return 'Unggah foto motor dari 4 sisi.';
    return '';
  };

  const finish = () => {
    const r = selected();
    if (!r) return toast('Pilih transaksi dari antrean terlebih dahulu.');
    const err = validate();
    if (err) return toast(err);
    r.base = 'Selesai';
    r.result = recalc();
    fillDetail(r); renderRows(); renderStats();
    toast(`Pengembalian ${r.id} diselesaikan. Total denda ${rupiah(r.result.total)}.`);
  };

  const saveDraft = () => {
    const r = selected();
    if (!r) return toast('Pilih transaksi dari antrean terlebih dahulu.');
    if (r.base === 'Terjadwal' || statusOf(r) === 'Terlambat') r.base = 'Dalam Pemeriksaan';
    fillDetail(r); renderRows(); renderStats();
    toast('Draft pemeriksaan disimpan.');
  };

  const exportCsv = () => {
    const list = filtered();
    const head = ['ID', 'Pelanggan', 'Motor', 'No. Polisi', 'Cabang', 'Jadwal Kembali', 'Status'];
    const body = list.map((r) => [r.id, r.customer, r.motor, r.plate, r.branch, fmtDT(r.due), statusOf(r)]);
    const csv = [head, ...body].map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'daftar-pengembalian.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`${list.length} data diekspor.`);
  };

  /* ================= 8. Event ================= */
  el.rows.addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (tr) selectReturn(tr.dataset.id);
  });
  [el.search, el.status, el.branch].forEach((n) => n.addEventListener('input', () => {
    if (n === el.status) chipFilter = '';
    renderRows(); syncChips();
  }));
  el.chips.forEach((c) => c.addEventListener('click', () => {
    chipFilter = c.dataset.returnChip; el.status.value = ''; renderRows(); syncChips();
  }));
  $$('input[name="returnBy"]').forEach((n) => n.addEventListener('change', toggleProxy));
  [el.actual, el.region, el.damage].forEach((n) => n.addEventListener('input', recalc));
  $$('.rp-photo').forEach((tile) => $('input', tile).addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) { tile.classList.remove('filled'); return; }
    const img = $('img', tile);
    img.src = URL.createObjectURL(f);
    tile.classList.add('filled');
  }));
  $('#resetReturnBtn').addEventListener('click', () => { resetForm(); toast('Formulir diatur ulang.'); });
  $('#saveReturnBtn').addEventListener('click', saveDraft);
  el.finish.addEventListener('click', finish);
  $('#rpReturnExport').addEventListener('click', exportCsv);

  /* ================= 9. Mulai ================= */
  renderStats();
  renderRows();
  selectReturn((RETURNS.find((r) => r.base !== 'Selesai') || RETURNS[0]).id, false);
})();