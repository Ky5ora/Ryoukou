(() => {
  'use strict';

  /* ===== DATA – ganti dengan data dari backend/API ===== */
  const PAGE_SIZE = 5;
  const DATA = [
    { id:'TRX-2025-0426-088', range:'24 Apr – 26 Apr 2025', log:'Log: 24/04 09:12 WIB', logBad:false,
      name:'Budi Santoso', tier:'MEMBER', phone:'+62 812-8888-7777', verif:'KTP & SIM C Valid',
      motor:'Honda Vario 125 Street', plate:'N 1234 XXX', color:'Hitam Doff',
      days:'2 Hari Sewa', back:'26 Apr 16:45 WIB', backNote:'Tepat Waktu (BBM Penuh)', backBad:false,
      total:80000, method:'QRIS BCA', ref:'INV-888192-BC', extra:'',
      status:'done', note:'Serah terima oleh Staff M2', month:'2025-04' },
    { id:'TRX-2025-0425-074', range:'23 Apr – 25 Apr 2025', log:'Log: 23/04 14:00 WIB', logBad:false,
      name:'Citra Dewi Maharani', tier:'REGULER', phone:'+62 857-3339-9002', verif:'Paspor & Deposit Sah',
      motor:'Yamaha NMAX 155 Connected', plate:'DK 5679 YZ', color:'Matte Green',
      days:'2 Hari Sewa', back:'25 Apr 19:15 WIB', backNote:'Terlambat 3 Jam 15 Mnt', backBad:true,
      total:310000, method:'Mandiri VA', ref:'', extra:'+Denda Rp 60.000 (Lunas)',
      status:'fine', note:'Inspeksi denda tervalidasi', month:'2025-04' },
    { id:'TRX-2025-0424-052', range:'21 Apr – 24 Apr 2025', log:'Log: 21/04 08:30 WIB', logBad:false,
      name:'Rizky Pratama', tier:'MEMBER GOLD', phone:'+62 821-4455-6677', verif:'Terverifikasi Biometrik',
      motor:'Honda Scoopy Prestige', plate:'W 4000 AB', color:'White Classic',
      days:'3 Hari Sewa', back:'24 Apr 10:00 WIB', backNote:'Tepat Waktu (Hotel Drop-off)', backBad:false,
      total:225000, method:'QRIS Gopay', ref:'INV-882621-GP', extra:'',
      status:'done', note:'Drop-off oleh Rider Ryokou', month:'2025-04' },
    { id:'TRX-2025-0423-039', range:'23 Apr – 24 Apr 2025', log:'Batal: 22/04 22:10 WIB', logBad:true,
      name:'Agus Wicaksono', tier:'REGULER', phone:'+62 813-9090-1122', verif:'Batal via Aplikasi Pelanggan',
      motor:'Yamaha Aerox 155 VVA', plate:'L 6711 QZ', color:'Racing Blue',
      days:'1 Hari Booking', back:'Tidak Diambil (Cancelled)', backNote:'Alasan: Urusan Mendesak', backBad:true,
      total:0, method:'Pengembalian Dana Penuh', ref:'REF-993106-DB', extra:'', refund:true,
      status:'cancel', note:'Refund dana terproses', month:'2025-04' },
    { id:'TRX-2025-0421-019', range:'18 Apr – 21 Apr 2025', log:'Log: 18/04 10:15 WIB', logBad:false,
      name:'Maya Anggraini', tier:'REGULER', phone:'+62 878-1122-3344', verif:'Jaminan KTP Fisik',
      motor:'Honda PCX 160 CBS', plate:'B 3512 SKT', color:'Brilliant Black',
      days:'3 Hari Sewa', back:'21 Apr 11:30 WIB', backNote:'Inspeksi: Baret Spion Kanan', backBad:true,
      total:425000, method:'Tunai di Counter', ref:'', extra:'+Denda Penggantian Rp 50.000',
      status:'fine', note:'Restorasi denda terbit #KWT-019', month:'2025-04' },
  ];
  const STATUS = { done:'Selesai / Lunas', fine:'Selesai + Denda Lunas', cancel:'Dibatalkan' };

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const rp = (n) => 'Rp ' + n.toLocaleString('id-ID');
  const CHECK = '<svg viewBox="0 0 24 24" class="stroke"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>';
  const DOC   = '<svg viewBox="0 0 24 24" class="stroke"><path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/></svg>';

  const f = { q: $('#fSearch'), plat: $('#fPlat'), status: $('#fStatus'), metode: $('#fMetode'), bulan: $('#fBulan') };
  const rowsEl = $('#rows'), pager = $('#pager'), info = $('#pageInfo');
  let page = 1;

  /* isi opsi plat & metode dari data */
  const fill = (sel, vals) => [...new Set(vals)].sort().forEach((v) => sel.add(new Option(v, v)));
  fill(f.plat, DATA.map((d) => d.plate));
  fill(f.metode, DATA.map((d) => d.method));

  const filtered = () => {
    const q = f.q.value.trim().toLowerCase();
    return DATA.filter((d) =>
      (!q || [d.id, d.name, d.motor, d.plate].join(' ').toLowerCase().includes(q)) &&
      (!f.plat.value   || d.plate  === f.plat.value) &&
      (!f.status.value || d.status === f.status.value) &&
      (!f.metode.value || d.method === f.metode.value) &&
      (!f.bulan.value  || d.month  === f.bulan.value));
  };

  const row = (d) => `
    <tr>
      <td><b>${esc(d.id)}</b><small>${esc(d.range)}</small><small class="${d.logBad ? 'rw-bad' : ''}">${esc(d.log)}</small></td>
      <td><div class="rw-name"><b>${esc(d.name)}</b><span class="rw-tier ${d.tier.startsWith('MEMBER') ? 'rw-tier--m' : ''}">${esc(d.tier)}</span></div>
          <small>${esc(d.phone)}</small><span class="rw-ln">${d.status === 'cancel' ? '' : CHECK}${esc(d.verif)}</span></td>
      <td><b>${esc(d.motor)}</b><span class="rw-plate">${esc(d.plate)}</span><small>${esc(d.color)}</small></td>
      <td><b>${esc(d.days)}</b><small>${esc(d.back)}</small><small class="${d.backBad ? 'rw-bad' : 'rw-up'}">${esc(d.backNote)}</small></td>
      <td><b>${d.refund ? 'Rp 0 (Refund)' : rp(d.total)}</b><small>${esc(d.method)}</small>${d.ref ? `<small>${esc(d.ref)}</small>` : ''}${d.extra ? `<small class="rw-bad">${esc(d.extra)}</small>` : ''}</td>
      <td><span class="rw-st rw-st--${d.status}">${STATUS[d.status]}</span><small style="margin-top:6px">${esc(d.note)}</small></td>
      <td class="rw-noprint"><div class="rw-act">
        <button type="button" class="rw-btn rw-btn--dark rw-btn--sm" data-id="${esc(d.id)}" ${d.status === 'cancel' ? 'disabled' : ''}>${d.status === 'cancel' ? 'Log' : 'Bukti'}</button>${DOC}</div></td>
    </tr>`;

  function render() {
    const list  = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    page = Math.min(page, pages);
    const from = (page - 1) * PAGE_SIZE;
    const part = list.slice(from, from + PAGE_SIZE);

    rowsEl.innerHTML = part.length ? part.map(row).join('')
      : '<tr><td colspan="7" class="rw-empty">Tidak ada transaksi yang cocok dengan filter.</td></tr>';
    info.textContent = part.length
      ? `Menampilkan ${from + 1} - ${from + part.length} dari ${list.length} transaksi`
      : 'Menampilkan 0 dari 0 transaksi';

    let h = `<button type="button" data-p="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Sebelumnya">‹</button>`;
    for (let i = 1; i <= pages; i++) h += `<button type="button" data-p="${i}" class="${i === page ? 'is-on' : ''}" ${i === page ? 'aria-current="page"' : ''}>${i}</button>`;
    h += `<button type="button" data-p="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="Berikutnya">›</button>`;
    pager.innerHTML = h;
  }

  Object.values(f).forEach((el) => el.addEventListener(el === f.q ? 'input' : 'change', () => { page = 1; render(); }));
  $('#fReset').addEventListener('click', () => {
    f.q.value = ''; f.plat.value = ''; f.status.value = ''; f.metode.value = ''; f.bulan.value = '2025-04';
    page = 1; render();
  });
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-p]');
    if (b && !b.disabled) { page = +b.dataset.p; render(); }
  });

  /* ---------- Modal bukti ---------- */
  const modal = $('#proofModal');
  let opener = null;
  const closeModal = () => { modal.hidden = true; opener && opener.focus(); };

  rowsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b || b.disabled) return;
    const d = DATA.find((x) => x.id === b.dataset.id);
    opener = b;
    $('#proofBody').innerHTML = [
      ['ID Transaksi', d.id], ['Pelanggan', d.name], ['Unit', `${d.motor} (${d.plate})`],
      ['Metode', d.method], ['Referensi', d.ref || '-'], ['Total', rp(d.total) + (d.extra ? ` ${d.extra}` : '')],
      ['Status', STATUS[d.status]],
    ].map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    modal.hidden = false;
    $('#proofClose').focus();
  });
  $('#proofClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => e.target === modal && closeModal());
  document.addEventListener('keydown', (e) => e.key === 'Escape' && !modal.hidden && closeModal());

  /* ---------- Aksi header ---------- */
  const toast = $('#toast');
  $('#exportBtn').addEventListener('click', () => {
    toast.textContent = 'Ekspor laporan dimulai (demo – hubungkan ke backend).';
    toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (toast.hidden = true), 3000);
  });
  $('#printBtn').addEventListener('click', () => window.print());

  render();
})();