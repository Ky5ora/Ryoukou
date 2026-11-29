import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { BRANCHES } from '../data/seed';
import { downloadCsv, fmtDate, fmtDateTime, money } from '../utils/format';
import { Empty, Modal, Pill, SectionTitle, Stat, Toast } from '../components/Ui';

const PER_PAGE = 6;
const STATUS_ORDER = ['Menunggu', 'Diproses', 'Terkonfirmasi', 'Selesai'];
const STATUS_CHIPS = ['', 'Menunggu', 'Diproses', 'Terkonfirmasi', 'Selesai', 'Dibatalkan'];
const PHOTO_LABELS = ['Depan', 'Belakang', 'Kiri', 'Kanan'];
const DOC_LABELS = [
  ['ktp', 'KTP / Identitas', 'bi-card-image'],
  ['sim', 'SIM C', 'bi-card-heading'],
  ['foto', 'Foto Pengguna', 'bi-person'],
  ['tiket', 'Tiket / Penginapan', 'bi-ticket-perforated']
];
const toneTransaksi = {
  Menunggu: 'gold', Diproses: 'blue', Terkonfirmasi: 'green', Selesai: 'green', Dibatalkan: 'red'
};

const copyTransaction = t => ({
  ...t,
  docs: { ...(t?.docs || {}) },
  verifiedDocs: { ...(t?.verifiedDocs || {}) },
  handoverPhotos: [...(t?.handoverPhotos || [])],
  returnPhotos: [...(t?.returnPhotos || [])]
});

function addDaysLocal(value, days) {
  const d = new Date(value);
  d.setDate(d.getDate() + Number(days || 0));
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const emptyWalkin = {
  customer: '', phone: '', address: '', plate: '', start: '2026-11-29T09:00',
  days: 1, branch: BRANCHES[0], guarantee: 'KTP asli ditahan', ktp: false
};

export default function KelolaTransaksi() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [motors, setMotors] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [chip, setChip] = useState('');
  const [branch, setBranch] = useState('');
  const [month, setMonth] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState({});
  const [tab, setTab] = useState('info');
  const [message, setMessage] = useState('');
  const [walkin, setWalkin] = useState(false);
  const [walkinForm, setWalkinForm] = useState(emptyWalkin);

  useEffect(() => {
    Promise.all([api.getTransactions(), api.getMotors()]).then(([t, m]) => {
      setRows(t);
      setMotors(m);
      if (t[0]) { setSelectedId(t[0].id); setDraft(copyTransaction(t[0])); }
    });
  }, []);

  const notify = text => { setMessage(text); window.setTimeout(() => setMessage(''), 3200); };
  const setField = (key, value) => setDraft(prev => ({ ...prev, [key]: value }));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const activeStatus = chip || status;
    return rows.filter(r => {
      const text = [r.id, r.customer, r.phone, r.motor, r.plate, r.branch].join(' ').toLowerCase();
      return (!q || text.includes(q))
        && (!activeStatus || r.status === activeStatus)
        && (!branch || r.branch === branch)
        && (!month || String(r.start).startsWith(month));
    });
  }, [rows, search, status, chip, branch, month]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const slice = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const stats = {
    total: rows.length,
    waiting: rows.filter(r => r.status === 'Menunggu').length,
    proses: rows.filter(r => r.status === 'Diproses').length,
    confirmed: rows.filter(r => r.status === 'Terkonfirmasi').length,
    done: rows.filter(r => r.status === 'Selesai').length,
    canceled: rows.filter(r => r.status === 'Dibatalkan').length
  };

  const fineTotal = Number(draft.fineLate || 0) + Number(draft.fineRegion || 0) + Number(draft.fineDamage || 0);
  const grandTotal = Number(draft.total || 0) + fineTotal;
  const motorPhoto = motors.find(m => m.plate === draft.plate)?.photo;
  const selectedMotor = motors.find(m => m.plate === walkinForm.plate);
  const walkinDays = Math.max(1, Number(walkinForm.days || 1));
  const walkinTotal = selectedMotor ? selectedMotor.price * walkinDays + 10000 : 0;

  function selectRow(t) {
    setSelectedId(t.id);
    setDraft(copyTransaction(t));
    setTab('info');
  }

  async function persist(next = draft) {
    if (!next?.id) return;
    const saved = await api.updateTransaction(next);
    setRows(prev => prev.map(r => r.id === next.id ? { ...r, ...saved } : r));
    setDraft(copyTransaction({ ...next, ...saved }));
    return saved;
  }

  async function changeStatus(nextStatus, text) {
    if (!selectedId) return notify('Pilih transaksi terlebih dahulu.');
    const updated = await api.setTransactionStatus(selectedId, nextStatus);
    setRows(prev => prev.map(r => r.id === selectedId ? updated : r));
    setDraft(d => copyTransaction({ ...d, ...updated }));
    notify(text);
  }

  async function reject() {
    if (!selectedId) return notify('Pilih transaksi terlebih dahulu.');
    if (!window.confirm(`Yakin ingin menolak transaksi ${selectedId}?`)) return;
    await changeStatus('Dibatalkan', `Transaksi ${selectedId} ditolak.`);
  }

  async function verifyDoc(key) {
    const next = { ...draft, verifiedDocs: { ...draft.verifiedDocs, [key]: !draft.verifiedDocs[key] } };
    setDraft(next);
    await persist(next);
    notify(next.verifiedDocs[key] ? 'Dokumen ditandai terverifikasi.' : 'Verifikasi dokumen dibatalkan.');
  }

  async function uploadDoc(key) {
    const next = {
      ...draft,
      docs: { ...draft.docs, [key]: true },
      verifiedDocs: { ...draft.verifiedDocs, [key]: false }
    };
    setDraft(next);
    await persist(next);
    notify('Dokumen diunggah. Verifikasi manual masih diperlukan.');
  }

  function handlePhotos(kind, index, event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setDraft(prev => ({ ...prev, [kind]: prev[kind].map((p, i) => i === index ? url : p) }));
  }

  async function savePayment() {
    if (!selectedId) return notify('Pilih transaksi terlebih dahulu.');
    const payload = {
      id: selectedId,
      payment: draft.payment,
      method: draft.method,
      fineLate: Number(draft.fineLate || 0),
      fineRegion: Number(draft.fineRegion || 0),
      fineDamage: Number(draft.fineDamage || 0),
      note: draft.note
    };
    const saved = await api.savePayment(payload);
    setRows(prev => prev.map(r => r.id === selectedId ? { ...r, ...payload } : r));
    setDraft(d => ({ ...d, ...saved }));
    notify('Pembayaran dan denda tersimpan.');
  }

  async function openInvoice() {
    if (!draft.id) return notify('Pilih transaksi terlebih dahulu.');
    await api.saveInvoiceDraft({
      id: draft.id, customer: draft.customer, phone: draft.phone, motor: draft.motor,
      plate: draft.plate, date: fmtDateTime(draft.start), duration: `${draft.days} Hari`,
      pickup: draft.branch, subtotal: money(draft.total), service: money(draft.serviceFee || 0),
      total: money(grandTotal), paymentMethod: draft.method || '—', paymentStatus: draft.payment
    });
    notify('Draft invoice tersimpan. Membuka halaman Invoice…');
    window.setTimeout(() => navigate('/invoice'), 900);
  }

  async function submitWalkin(e) {
    e.preventDefault();
    if (!walkinForm.customer.trim() || !walkinForm.phone.trim() || !walkinForm.plate) {
      return notify('Nama, nomor HP, dan motor wajib diisi.');
    }
    const nextNo = rows.reduce((max, r) => Math.max(max, Number(String(r.id).split('-')[1]) || 0), 0) + 1;
    const payload = {
      id: `TRX-${String(nextNo).padStart(3, '0')}`,
      customer: walkinForm.customer.trim(), phone: walkinForm.phone.trim(), address: walkinForm.address.trim(),
      motor: selectedMotor.name, plate: selectedMotor.plate, branch: walkinForm.branch,
      start: walkinForm.start, end: addDaysLocal(walkinForm.start, walkinDays), days: walkinDays,
      total: walkinTotal, serviceFee: 10000, status: 'Menunggu', payment: 'Belum Lunas', method: '',
      guarantee: walkinForm.guarantee,
      docs: { ktp: walkinForm.ktp, sim: false, foto: false, tiket: false },
      verifiedDocs: { ktp: false, sim: false, foto: false, tiket: false },
      handoverPhotos: [null, null, null, null], returnPhotos: [null, null, null, null],
      condition: 'Baik', km: '', fineLate: 0, fineRegion: 0, fineDamage: 0, note: 'Transaksi walk-in.'
    };
    const created = await api.createTransaction(payload);
    setRows(prev => [created, ...prev]);
    setSelectedId(created.id);
    setDraft(copyTransaction(created));
    setTab('info');
    setWalkin(false);
    setWalkinForm(emptyWalkin);
    notify(`Transaksi ${created.id} berhasil ditambahkan.`);
  }

  function resetFilter() {
    setSearch(''); setStatus(''); setChip(''); setBranch(''); setMonth(''); setPage(1);
    notify('Filter transaksi direset.');
  }

  return (
    <main className="content">
      <p className="breadcrumb-line"><a href="/dashboard">Dashboard</a> › Operasional › Kelola Transaksi</p>
      <div className="heading">
        <div>
          <h1><i className="bi bi-clipboard-check" style={{ color: 'var(--teal)' }} /> Kelola Transaksi</h1>
          <p>Verifikasi pesanan, periksa dokumen, konfirmasi unit, dan kelola pembayaran dalam satu alur kerja.</p>
        </div>
        <div className="heading-actions">
          <a className="btn" href="/riwayat"><i className="bi bi-clock-history" /> Lihat Riwayat</a>
          <button className="btn" type="button" onClick={() => downloadCsv('kelola-transaksi-ryokou.csv', ['ID', 'Pelanggan', 'Motor', 'Cabang', 'Mulai', 'Selesai', 'Status', 'Pembayaran', 'Total'], filtered.map(r => [r.id, r.customer, r.motor, r.branch, fmtDateTime(r.start), fmtDateTime(r.end), r.status, r.payment, r.total]))}><i className="bi bi-download" /> Ekspor CSV</button>
          <button className="btn primary" type="button" onClick={() => setWalkin(true)}><i className="bi bi-plus-lg" /> Transaksi Walk-in</button>
        </div>
      </div>

      <div className="grid-6">
        <Stat icon="bi-collection" value={stats.total} label="Total Transaksi" />
        <Stat icon="bi-stopwatch" tone="gold" value={stats.waiting} label="Menunggu" />
        <Stat icon="bi-arrow-repeat" tone="blue" value={stats.proses} label="Diproses" />
        <Stat icon="bi-check2-square" tone="green" value={stats.confirmed} label="Terkonfirmasi" />
        <Stat icon="bi-check2-circle" tone="green" value={stats.done} label="Selesai" />
        <Stat icon="bi-x-circle" tone="red" value={stats.canceled} label="Dibatalkan" />
      </div>

      <div className="split">
        <section className="card">
          <div className="card-title">
            <div><h2>Daftar Transaksi</h2><p>Pilih baris untuk membuka detail transaksi.</p></div>
            <Pill tone="blue">4 Cabang RYOKOU</Pill>
          </div>
          <div className="toolbar">
            <div className="search"><i className="bi bi-search" /><input className="input" type="search" placeholder="Cari ID, nama, atau motor..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></div>
            <select className="select" value={status} onChange={e => { setStatus(e.target.value); setChip(''); setPage(1); }} aria-label="Filter status"><option value="">Semua Status</option>{STATUS_CHIPS.filter(Boolean).map(s => <option key={s}>{s}</option>)}</select>
            <select className="select" value={branch} onChange={e => { setBranch(e.target.value); setPage(1); }} aria-label="Filter cabang"><option value="">Semua Cabang</option>{BRANCHES.map(b => <option key={b}>{b}</option>)}</select>
            <select className="select" value={month} onChange={e => { setMonth(e.target.value); setPage(1); }} aria-label="Filter bulan"><option value="">Semua Bulan</option><option value="2026-11">November 2026</option><option value="2026-10">Oktober 2026</option></select>
            <button className="btn" type="button" onClick={resetFilter}><i className="bi bi-arrow-counterclockwise" /> Reset</button>
          </div>
          <div className="chips">{STATUS_CHIPS.map(s => <button key={s || 'all'} type="button" className={`chip ${chip === s ? 'active' : ''}`} onClick={() => { setChip(s); setStatus(''); setPage(1); }}>{s || 'Semua'}</button>)}</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Pelanggan</th><th>Unit Motor</th><th>Tanggal Sewa</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {slice.length ? slice.map(r => (
                  <tr key={r.id} className={selectedId === r.id ? 'selected' : ''} onClick={() => selectRow(r)}>
                    <td className="cell-main">{r.id}</td>
                    <td>{r.customer}<span className="cell-sub">{r.phone}</span></td>
                    <td>{r.motor}<span className="cell-sub">{r.plate} · {r.branch}</span></td>
                    <td>{fmtDate(r.start)}<span className="cell-sub">{r.days} hari</span></td>
                    <td><Pill tone={toneTransaksi[r.status] || 'gray'}>{r.status}</Pill><span className="cell-sub"><Pill tone={r.payment === 'Lunas' ? 'green' : 'gold'}>{r.payment}</Pill></span></td>
                    <td><button className="btn" type="button" onClick={e => { e.stopPropagation(); selectRow(r); }}><i className="bi bi-eye" /> Detail</button></td>
                  </tr>
                )) : <tr><td colSpan="6"><Empty text="Belum ada transaksi yang cocok dengan filter." /></td></tr>}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <span>{filtered.length ? `Menampilkan ${(current - 1) * PER_PAGE + 1}–${Math.min(current * PER_PAGE, filtered.length)} dari ${filtered.length} transaksi` : 'Menampilkan 0 transaksi'}</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="page-btn" disabled={current <= 1} onClick={() => setPage(current - 1)}>‹</button>
              {Array.from({ length: pages }, (_, i) => i + 1).map(n => <button key={n} className={`page-btn ${n === current ? 'active' : ''}`} onClick={() => setPage(n)}>{n}</button>)}
              <button className="page-btn" disabled={current >= pages} onClick={() => setPage(current + 1)}>›</button>
            </div>
          </div>
        </section>

        <section className="card">
          {!draft.id ? <Empty text="Pilih transaksi pada daftar untuk melihat detail." /> : (
            <>
              <div className="card-title" style={{ marginBottom: 0 }}>
                <div><h2>Detail Transaksi <span style={{ color: 'var(--muted)' }}>{draft.id}</span></h2><p>Status dan tindak lanjut transaksi.</p></div>
                <Pill tone={toneTransaksi[draft.status] || 'gray'}>{draft.status}</Pill>
              </div>

              <div className="workflow-strip">
                {STATUS_ORDER.map((s, i) => {
                  const activeIndex = STATUS_ORDER.indexOf(draft.status);
                  const cls = draft.status === 'Dibatalkan'
                    ? 'cancel'
                    : (i < activeIndex ? 'done' : (i === activeIndex ? 'current' : ''));
                  return <div key={s} className={`workflow-step ${cls}`}><span>{i + 1}</span><strong>{s}</strong></div>;
                })}
                {draft.status === 'Dibatalkan' && <div className="workflow-step cancel"><span>!</span><strong>Dibatalkan</strong></div>}
              </div>

              <div className="tabs">
                {[['info', 'Informasi'], ['documents', 'Dokumen Data'], ['motor', 'Konfirmasi Motor'], ['payment', 'Pembayaran & Denda']].map(([key, label]) => (
                  <button key={key} type="button" className={`tab-btn ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>{label}</button>
                ))}
              </div>

              {tab === 'info' && (
                <div className="tab-panel">
                  <div className="customer-block">
                    <span className="customer-photo"><i className="bi bi-person" /></span>
                    <div className="customer-data">
                      <b>{draft.customer}</b>
                      <span><i className="bi bi-telephone" /> {draft.phone}</span>
                      <span><i className="bi bi-geo-alt" /> {draft.address || 'Alamat belum diisi'}</span>
                    </div>
                  </div>
                  <div className="rental-block">
                    <span className="motor-picture">
                      {motorPhoto ? <img src={`/assets/${motorPhoto}`} alt={draft.motor} /> : <i className="bi bi-scooter" />}
                    </span>
                    <div className="rental-data">
                      <div><span>Unit Motor</span><b>{draft.motor}</b></div>
                      <div><span>No. Polisi / Cabang</span><b>{draft.plate} · {draft.branch}</b></div>
                      <div><span>Periode Sewa</span><b>{fmtDateTime(draft.start)} – {fmtDateTime(draft.end)}</b></div>
                      <div><span>Durasi / Jaminan</span><b>{draft.days} hari · {draft.guarantee || '—'}</b></div>
                      <div><span>Total Biaya</span><b>{money(draft.total)}</b></div>
                    </div>
                  </div>

                  {draft.status === 'Dibatalkan' ? (
                    <div className="alert"><i className="bi bi-x-octagon" /><span>Transaksi dibatalkan. Periksa catatan sebelum mengubah status kembali.</span></div>
                  ) : (
                    <div className="detail-actions">
                      <button className="btn danger" type="button" onClick={reject}><i className="bi bi-x-lg" /> Tolak Transaksi</button>
                      {draft.status === 'Menunggu' && <button className="btn primary" type="button" onClick={() => changeStatus('Diproses', 'Transaksi masuk tahap verifikasi dokumen.')}><i className="bi bi-check2" /> Lanjut Verifikasi</button>}
                      {draft.status === 'Diproses' && <button className="btn primary" type="button" onClick={() => changeStatus('Terkonfirmasi', 'Transaksi terkonfirmasi. Unit siap diserahkan.')}><i className="bi bi-check2-square" /> Konfirmasi Transaksi</button>}
                      {draft.status === 'Terkonfirmasi' && <button className="btn primary" type="button" onClick={() => changeStatus('Selesai', 'Transaksi ditandai selesai.')}><i className="bi bi-check2-circle" /> Tandai Selesai</button>}
                      {draft.status === 'Selesai' && <button className="btn primary" type="button" onClick={openInvoice}><i className="bi bi-receipt" /> Lihat Invoice</button>}
                      {['Terkonfirmasi', 'Selesai'].includes(draft.status) && <a className="btn" href="/pengembalian"><i className="bi bi-arrow-return-left" /> Pengembalian</a>}
                    </div>
                  )}
                  {(draft.note || draft.status === 'Dibatalkan') && <div className="alert info status-note"><i className="bi bi-chat-left-text" /><span>{draft.note || 'Tidak ada catatan tambahan.'}</span></div>}
                </div>
              )}

              {tab === 'documents' && (
                <div className="tab-panel">
                  <p className="cell-sub" style={{ marginTop: 0 }}>Verifikasi dokumen identitas dan bukti pendukung sebelum unit diserahkan.</p>
                  {DOC_LABELS.map(([key, label, icon]) => (
                    <div className="doc-card" key={key}>
                      <span className="doc-thumb"><i className={`bi ${icon}`} /></span>
                      <div className="doc-info">
                        <b>{label}</b>
                        <small>{draft.docs?.[key] ? 'Tersedia' : 'Belum diunggah'} · {draft.verifiedDocs?.[key] ? 'Terverifikasi' : 'Belum diverifikasi'}</small>
                      </div>
                      <label className="btn" style={{ margin: 0, cursor: 'pointer' }} title="Unggah dokumen">
                        <i className="bi bi-upload" />
                        <input type="file" accept="image/*,.pdf" className="is-hidden" onChange={e => e.target.files?.[0] && uploadDoc(key)} />
                      </label>
                      <button className={`btn ${draft.verifiedDocs?.[key] ? 'primary' : ''}`} type="button" disabled={!draft.docs?.[key]} onClick={() => verifyDoc(key)}>
                        <i className="bi bi-check2" /> {draft.verifiedDocs?.[key] ? 'Terverifikasi' : 'Verifikasi'}
                      </button>
                    </div>
                  ))}
                  <div className="alert info"><i className="bi bi-shield-check" /><span>Jaminan fisik (KTP/SIM) tetap ditahan saat serah terima dan dikembalikan setelah tagihan lunas.</span></div>
                </div>
              )}

              {tab === 'motor' && (
                <div className="tab-panel">
                  <SectionTitle icon="bi-scooter" step="4 sisi">Foto Saat Serah Terima</SectionTitle>
                  <div className="photo-grid compact">
                    {PHOTO_LABELS.map((label, i) => (
                      <label key={`handover-${label}`} className={`photo-tile ${draft.handoverPhotos?.[i] ? 'has-image' : ''}`}>
                        <input type="file" accept="image/*" onChange={e => handlePhotos('handoverPhotos', i, e)} />
                        <span className="ph"><i className="bi bi-camera" /></span>
                        {draft.handoverPhotos?.[i] && <img src={draft.handoverPhotos[i]} alt={`Serah terima ${label}`} />}
                        <span className="ph-label">{label}</span>
                      </label>
                    ))}
                  </div>
                  <SectionTitle icon="bi-arrow-return-left" step="4 sisi">Foto Saat Pengembalian</SectionTitle>
                  <div className="photo-grid compact">
                    {PHOTO_LABELS.map((label, i) => (
                      <label key={`return-${label}`} className={`photo-tile ${draft.returnPhotos?.[i] ? 'has-image' : ''}`}>
                        <input type="file" accept="image/*" onChange={e => handlePhotos('returnPhotos', i, e)} />
                        <span className="ph"><i className="bi bi-camera" /></span>
                        {draft.returnPhotos?.[i] && <img src={draft.returnPhotos[i]} alt={`Pengembalian ${label}`} />}
                        <span className="ph-label">{label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="row-2" style={{ marginTop: 12 }}>
                    <div><label className="label">Kondisi Saat Ini</label><select className="select" value={draft.condition || 'Baik'} onChange={e => setField('condition', e.target.value)}><option>Baik</option><option>Perlu Pemeriksaan</option><option>Rusak</option></select></div>
                    <div><label className="label">Kilometer Terakhir</label><input className="input" type="number" value={draft.km || ''} onChange={e => setField('km', e.target.value)} placeholder="Contoh: 12480" /></div>
                  </div>
                  <label className="label" style={{ marginTop: 10 }}>Catatan Pemeriksaan</label>
                  <textarea className="textarea" rows="2" value={draft.note || ''} onChange={e => setField('note', e.target.value)} placeholder="Catatan kondisi unit..." />
                  <div className="action-bar"><button className="btn primary" type="button" onClick={() => persist()}><i className="bi bi-save" /> Simpan Pemeriksaan</button></div>
                </div>
              )}

              {tab === 'payment' && (
                <div className="tab-panel">
                  <div className="row-2">
                    <div><label className="label">Status Pembayaran</label><select className="select" value={draft.payment || 'Belum Lunas'} onChange={e => setField('payment', e.target.value)}><option>Lunas</option><option>Belum Lunas</option></select></div>
                    <div><label className="label">Metode Pembayaran</label><select className="select" value={draft.method || ''} onChange={e => setField('method', e.target.value)}><option value="">Pilih metode</option><option>Tunai</option><option>Transfer Bank</option><option>QRIS</option></select></div>
                  </div>
                  <SectionTitle icon="bi-exclamation-triangle">Rincian Denda</SectionTitle>
                  <div className="fine-row"><label>Keterlambatan<span className="fine-hint">Tarif/jam × jam terlambat</span></label><input className="input" type="number" min="0" value={draft.fineLate || 0} onChange={e => setField('fineLate', Number(e.target.value))} /></div>
                  <div className="fine-row"><label>Pelanggaran wilayah<span className="fine-hint">Malang–Batu</span></label><input className="input" type="number" min="0" value={draft.fineRegion || 0} onChange={e => setField('fineRegion', Number(e.target.value))} /></div>
                  <div className="fine-row"><label>Kerusakan unit<span className="fine-hint">Input manual admin</span></label><input className="input" type="number" min="0" value={draft.fineDamage || 0} onChange={e => setField('fineDamage', Number(e.target.value))} /></div>
                  <label className="label" style={{ marginTop: 10 }}>Catatan Pembayaran</label>
                  <textarea className="textarea" rows="2" value={draft.note || ''} onChange={e => setField('note', e.target.value)} placeholder="Contoh: bukti QRIS diterima..." />
                  <div className="total-box"><span>Total Denda</span><strong>{money(fineTotal)}</strong></div>
                  <div className="total-box muted"><span>Total Sewa + Denda</span><strong>{money(grandTotal)}</strong></div>
                  <div className="action-bar">
                    <button className="btn" type="button" onClick={savePayment}><i className="bi bi-save" /> Simpan Pembayaran</button>
                    <button className="btn primary" type="button" onClick={openInvoice}><i className="bi bi-receipt" /> Buat / Lihat Invoice</button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {walkin && (
        <Modal
          title="Transaksi Walk-in"
          subtitle="Catat penyewaan pelanggan yang datang langsung ke rental RYOKOU"
          onClose={() => setWalkin(false)}
          footer={
            <>
              <button className="btn" type="button" onClick={() => setWalkin(false)}>Batal</button>
              <button className="btn primary" type="submit" form="walkinForm"><i className="bi bi-save" /> Simpan Transaksi</button>
            </>
          }
        >
          <form id="walkinForm" onSubmit={submitWalkin}>
            <div className="form-section">
              <h3>1. Data Pelanggan</h3>
              <div className="row-2">
                <div><label className="label">Nama Lengkap *</label><input className="input" value={walkinForm.customer} onChange={e => setWalkinForm(f => ({ ...f, customer: e.target.value }))} placeholder="Nama pelanggan" /></div>
                <div><label className="label">Nomor HP *</label><input className="input" value={walkinForm.phone} onChange={e => setWalkinForm(f => ({ ...f, phone: e.target.value }))} placeholder="08xx-xxxx-xxxx" /></div>
              </div>
              <label className="label" style={{ marginTop: 9 }}>Alamat</label>
              <textarea className="textarea" rows="2" value={walkinForm.address} onChange={e => setWalkinForm(f => ({ ...f, address: e.target.value }))} placeholder="Alamat lengkap" />
            </div>

            <div className="form-section">
              <h3>2. Bukti Pendukung</h3>
              <label className="upload-box">
                <i className="bi bi-cloud-arrow-up" style={{ fontSize: 24 }} />
                <b>{walkinForm.ktp ? 'KTP / SIM sudah dipilih' : 'Upload KTP / SIM'}</b>
                <small>Format JPG/PNG/PDF, maksimal 2 MB</small>
                <input type="file" accept="image/*,.pdf" onChange={() => setWalkinForm(f => ({ ...f, ktp: true }))} />
              </label>
            </div>

            <div className="form-section">
              <h3>3. Pilih Motor</h3>
              <select className="select" value={walkinForm.plate} onChange={e => setWalkinForm(f => ({ ...f, plate: e.target.value }))}>
                <option value="">Pilih motor yang tersedia</option>
                {motors.filter(m => m.status === 'Tersedia').map(m => <option key={m.plate} value={m.plate}>{m.name} — {money(m.price)} / hari</option>)}
              </select>
              {selectedMotor && <div className="alert info"><i className="bi bi-scooter" /><span>{selectedMotor.name} · {selectedMotor.plate} · {selectedMotor.branch}</span></div>}
            </div>

            <div className="form-section">
              <h3>4. Waktu &amp; Lokasi</h3>
              <div className="row-3">
                <div><label className="label">Mulai Sewa</label><input className="input" type="datetime-local" value={walkinForm.start} onChange={e => setWalkinForm(f => ({ ...f, start: e.target.value }))} /></div>
                <div><label className="label">Durasi</label><select className="select" value={walkinForm.days} onChange={e => setWalkinForm(f => ({ ...f, days: Number(e.target.value) }))}>{[1, 2, 3, 4, 5, 7].map(d => <option key={d} value={d}>{d} hari</option>)}</select></div>
                <div><label className="label">Cabang</label><select className="select" value={walkinForm.branch} onChange={e => setWalkinForm(f => ({ ...f, branch: e.target.value }))}>{BRANCHES.map(b => <option key={b}>{b}</option>)}</select></div>
              </div>
              <label className="label" style={{ marginTop: 9 }}>Jaminan Identitas</label>
              <select className="select" value={walkinForm.guarantee} onChange={e => setWalkinForm(f => ({ ...f, guarantee: e.target.value }))}><option>KTP asli ditahan</option><option>SIM C ditahan</option><option>KTP + SIM ditahan</option></select>
            </div>

            <div className="form-section" style={{ borderBottom: 0 }}>
              <h3>5. Rincian Biaya</h3>
              <div className="cost-line"><span>Tarif Sewa / Hari</span><b>{selectedMotor ? money(selectedMotor.price) : '—'}</b></div>
              <div className="cost-line"><span>Biaya Layanan</span><b>{money(10000)}</b></div>
              <div className="cost-line total"><span>Total Biaya</span><strong>{money(walkinTotal)}</strong></div>
            </div>
          </form>
        </Modal>
      )}
      <Toast message={message} />
    </main>
  );
}
