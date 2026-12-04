/* RYOKOU shared demo data store.
   Dipakai semua halaman Admin agar nama pelanggan, transaksi, pengembalian,
   riwayat, dan invoice berasal dari satu sumber yang sama (localStorage). */
(() => {
  'use strict';

  const VERSION = 'ryokou-canonical-2026-12-03';
  const KEYS = {
    version: 'ryokouDataVersion',
    customers: 'ryokouAdminCustomers_v1',
    transactions: 'ryokouAdminTransactions_v3',
    returns: 'ryokouAdminReturns_v1',
    rentals: 'ryokouAdminRentals_v1',
    motors: 'ryokouAdminMotors_v1',
    invoice: 'ryokouInvoiceData',
    session: 'ryokouSession'
  };

  const clone = value => JSON.parse(JSON.stringify(value));
  const pad = value => String(value).padStart(2, '0');

  function addDays(value, days) {
    const date = new Date(value);
    date.setDate(date.getDate() + Number(days || 0));
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  /* ===== 13 pelanggan kanonik — urutan sama dengan tabel Transaksi Terbaru ===== */
  const CUSTOMERS = [
    { id: 'CUS-001', nama: 'Hash Aurelia', email: 'hash.aurelia@gmail.com', telepon: '081123456789', tanggalDaftar: '2026-11-01', totalTransaksi: 5, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-002', nama: 'Reyna Putri', email: 'reyna.putri@gmail.com', telepon: '081233445566', tanggalDaftar: '2026-11-02', totalTransaksi: 3, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-003', nama: 'Jett Oktavia', email: 'jett.oktavia@gmail.com', telepon: '085799112233', tanggalDaftar: '2026-11-03', totalTransaksi: 2, status: 'Diblokir', alasanBlokir: 'Terlambat mengembalikan motor lebih dari 24 jam dan tidak dapat dihubungi.' },
    { id: 'CUS-004', nama: 'Phoenix Saputra', email: 'phoenix.saputra@gmail.com', telepon: '082144556677', tanggalDaftar: '2026-11-04', totalTransaksi: 4, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-005', nama: 'Sova Mahendra', email: 'sova.mahendra@gmail.com', telepon: '081322118899', tanggalDaftar: '2026-11-05', totalTransaksi: 1, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-006', nama: 'Omen Blackwood', email: 'omen.blackwood@gmail.com', telepon: '081288887777', tanggalDaftar: '2026-11-06', totalTransaksi: 6, status: 'Diblokir', alasanBlokir: 'Ditemukan kerusakan unit dan menolak tanggung jawab sesuai ketentuan.' },
    { id: 'CUS-007', nama: 'Raze Oktaviani', email: 'raze.oktaviani@gmail.com', telepon: '081355667788', tanggalDaftar: '2026-11-07', totalTransaksi: 2, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-008', nama: 'Chamber Alfarizi', email: 'chamber.alfarizi@gmail.com', telepon: '081977665544', tanggalDaftar: '2026-11-08', totalTransaksi: 1, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-009', nama: 'Yoru Maulana', email: 'yoru.maulana@gmail.com', telepon: '081977665545', tanggalDaftar: '2026-11-09', totalTransaksi: 1, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-010', nama: 'Sage Anggraini', email: 'sage.anggraini@gmail.com', telepon: '081234567890', tanggalDaftar: '2026-11-10', totalTransaksi: 3, status: 'Aktif', alasanBlokir: '' },
    { id: 'CUS-011', nama: 'Skye Maharani', email: 'skye.maharani@gmail.com', telepon: '081234567891', tanggalDaftar: '2026-11-11', totalTransaksi: 4, status: 'Diblokir', alasanBlokir: 'Ditemukan kerusakan unit dan menolak tanggung jawab sesuai ketentuan.' },
    { id: 'CUS-012', nama: 'Neon Safira', email: 'neon.safira@gmail.com', telepon: '081234567892', tanggalDaftar: '2026-11-12', totalTransaksi: 4, status: 'Diblokir', alasanBlokir: 'Ditemukan kerusakan unit dan menolak tanggung jawab sesuai ketentuan.' },
    { id: 'CUS-013', nama: 'Astra Valencia', email: 'astra.valencia@gmail.com', telepon: '081234567893', tanggalDaftar: '2026-11-13', totalTransaksi: 3, status: 'Aktif', alasanBlokir: '' }
  ];

  /* ===== 13 transaksi kanonik — urutan & nama sama dengan dashboard ===== */
  const TRANSACTIONS = [
    { id: 'TRX-001', name: 'Hash Aurelia', phone: '081123456789', motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', branch: 'Malang - Lowokwaru', start: '2026-10-18T09:00', days: 1, price: 83000, status: 'Terkonfirmasi', payment: 'Lunas' },
    { id: 'TRX-002', name: 'Reyna Putri', phone: '081233445566', motor: 'Honda Beat Deluxe 2023/2024', plate: 'N 2234 AB', branch: 'Malang - Klojen', start: '2026-10-19T09:00', days: 2, price: 130000, status: 'Terkonfirmasi', payment: 'Lunas' },
    { id: 'TRX-003', name: 'Jett Oktavia', phone: '085799112233', motor: 'Honda Beat Deluxe 2026', plate: 'N 1234 KZ', branch: 'Batu - Sarimun', start: '2026-10-20T09:00', days: 2, price: 150000, status: 'Terkonfirmasi', payment: 'Lunas' },
    { id: 'TRX-004', name: 'Phoenix Saputra', phone: '082144556677', motor: 'Honda Beat Street 2024', plate: 'N 3234 CD', branch: 'Batu - Diponegoro', start: '2026-10-21T09:00', days: 2, price: 180000, status: 'Selesai', payment: 'Lunas' },
    { id: 'TRX-005', name: 'Sova Mahendra', phone: '081322118899', motor: 'Honda Beat Street 2025', plate: 'N 5512 KP', branch: 'Malang - Lowokwaru', start: '2026-10-22T09:00', days: 2, price: 200000, status: 'Selesai', payment: 'Lunas' },
    { id: 'TRX-006', name: 'Omen Blackwood', phone: '081288887777', motor: 'Honda Scoopy Prestige 2023', plate: 'N 6610 BS', branch: 'Batu - Sarimun', start: '2026-10-23T09:00', days: 1, price: 83000, status: 'Terkonfirmasi', payment: 'Belum Lunas' },
    { id: 'TRX-007', name: 'Raze Oktaviani', phone: '081355667788', motor: 'Honda Vario CBS 2023', plate: 'N 7718 VQ', branch: 'Batu - Diponegoro', start: '2026-10-24T09:00', days: 2, price: 130000, status: 'Terkonfirmasi', payment: 'Lunas' },
    { id: 'TRX-008', name: 'Chamber Alfarizi', phone: '081977665544', motor: 'Honda Vario ABS 2022', plate: 'N 8821 KZ', branch: 'Malang - Klojen', start: '2026-10-25T09:00', days: 2, price: 150000, status: 'Terkonfirmasi', payment: 'Lunas' },
    { id: 'TRX-009', name: 'Yoru Maulana', phone: '081977665545', motor: 'Honda Trial by CRF 2024', plate: 'N 9930 AB', branch: 'Malang - Lowokwaru', start: '2026-10-26T09:00', days: 2, price: 180000, status: 'Selesai', payment: 'Lunas' },
    { id: 'TRX-010', name: 'Sage Anggraini', phone: '081234567890', motor: 'Honda Beat Deluxe 2021/2022', plate: 'N 1144 MN', branch: 'Batu - Diponegoro', start: '2026-10-27T09:00', days: 2, price: 200000, status: 'Selesai', payment: 'Lunas' },
    { id: 'TRX-011', name: 'Skye Maharani', phone: '081234567891', motor: 'Honda Vario 125 Street 2024', plate: 'N 2255 AB', branch: 'Malang - Lowokwaru', start: '2026-10-28T09:00', days: 1, price: 83000, status: 'Terkonfirmasi', payment: 'Lunas' },
    { id: 'TRX-012', name: 'Neon Safira', phone: '081234567892', motor: 'Honda Vario 125 Street 2024', plate: 'N 3366 CD', branch: 'Malang - Klojen', start: '2026-10-19T09:00', days: 2, price: 130000, status: 'Terkonfirmasi', payment: 'Lunas' },
    { id: 'TRX-013', name: 'Astra Valencia', phone: '081234567893', motor: 'Honda Vario 125 Street 2024', plate: 'N 4477 MN', branch: 'Batu - Sarimun', start: '2026-10-20T09:00', days: 2, price: 150000, status: 'Terkonfirmasi', payment: 'Lunas' }
  ].map(item => ({
    ...item,
    end: addDays(item.start, item.days),
    address: '',
    note: '',
    method: 'QRIS',
    photos: {},
    verification: {},
    inspection: {},
    fines: { late: 0, region: 0, damage: 0 }
  }));

  const RENTAL_STATUS = { Terkonfirmasi: 'Dalam Penyewaan', Selesai: 'Selesai', Dibatalkan: 'Dibatalkan', Menunggu: 'Menunggu Verifikasi', Diproses: 'Menunggu Verifikasi' };

  const RENTALS = TRANSACTIONS.map(item => ({
    id: item.id,
    customer: item.name,
    phone: item.phone,
    motor: item.motor,
    plate: item.plate,
    branch: item.branch,
    start: item.start,
    end: item.end,
    days: item.days,
    total: item.price,
    fine: 0,
    status: RENTAL_STATUS[item.status] || item.status,
    payment: item.payment
  }));

  /* ===== Antrean pengembalian memakai nama kanonik yang sama ===== */
  const RETURNS = [
    { id: 'TRX-001', customer: 'Hash Aurelia', phone: '081123456789', motor: 'Honda Vario 125 Street 2024', plate: 'N 4421 MN', branch: 'Batu · Sarimun', start: '2026-11-23T16:00', deadline: '2026-11-25T16:00', returnAt: '2026-11-25T18:30', location: 'Jl. Sarimun No. 8, Batu', guarantee: 'KTP asli ditahan', rentTotal: 83000, lateRate: 10000, status: 'Menunggu Pemeriksaan', payment: 'Lunas' },
    { id: 'TRX-002', customer: 'Reyna Putri', phone: '081233445566', motor: 'Honda Beat Deluxe 2023/2024', plate: 'N 2234 AB', branch: 'Malang · Lowokwaru', start: '2026-11-24T09:00', deadline: '2026-11-25T09:00', returnAt: '', location: 'Rental RYOKOU Malang', guarantee: 'SIM C ditahan', rentTotal: 130000, lateRate: 10000, status: 'Terjadwal', payment: 'Lunas' },
    { id: 'TRX-003', customer: 'Jett Oktavia', phone: '085799112233', motor: 'Honda Beat Deluxe 2026', plate: 'N 1234 KZ', branch: 'Batu · Diponegoro', start: '2026-11-24T11:00', deadline: '2026-11-26T11:00', returnAt: '', location: 'Jl. Diponegoro No. 21, Batu', guarantee: 'KTP asli ditahan', rentTotal: 150000, lateRate: 12000, status: 'Terjadwal', payment: 'Lunas' },
    { id: 'TRX-004', customer: 'Phoenix Saputra', phone: '082144556677', motor: 'Honda Beat Street 2024', plate: 'N 3234 CD', branch: 'Malang · Klojen', start: '2026-11-22T08:00', deadline: '2026-11-25T08:00', returnAt: '2026-11-25T11:00', location: 'Rental RYOKOU Klojen', guarantee: 'KTP + SIM ditahan', rentTotal: 180000, lateRate: 20000, status: 'Dalam Pemeriksaan', payment: 'Lunas' },
    { id: 'TRX-005', customer: 'Sova Mahendra', phone: '081322118899', motor: 'Honda Beat Street 2025', plate: 'N 5512 KP', branch: 'Malang · Lowokwaru', start: '2026-11-21T10:00', deadline: '2026-11-24T10:00', returnAt: '2026-11-24T10:20', location: 'Rental RYOKOU Malang', guarantee: 'KTP asli ditahan', rentTotal: 200000, lateRate: 10000, status: 'Selesai', payment: 'Lunas' }
  ];

  const seedMap = {
    [KEYS.customers]: CUSTOMERS,
    [KEYS.transactions]: TRANSACTIONS,
    [KEYS.returns]: RETURNS,
    [KEYS.rentals]: RENTALS
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : clone(fallback);
    } catch (error) {
      console.warn('RYOKOU store: gagal membaca', key, error);
      return clone(fallback);
    }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { console.warn('RYOKOU store: gagal menyimpan', key, error); }
  }

  function seed() {
    try {
      const sameVersion = localStorage.getItem(KEYS.version) === VERSION;
      Object.keys(seedMap).forEach(key => {
        if (!sameVersion || !localStorage.getItem(key)) write(key, seedMap[key]);
      });
      localStorage.setItem(KEYS.version, VERSION);
    } catch (error) {
      console.warn('RYOKOU store: penyiapan data demo gagal', error);
    }
  }

  seed();

  window.RyokouStore = {
    KEYS,
    VERSION,
    customersSeed: clone(CUSTOMERS),
    transactionsSeed: clone(TRANSACTIONS),
    returnsSeed: clone(RETURNS),
    rentalsSeed: clone(RENTALS),
    getCustomers: () => read(KEYS.customers, CUSTOMERS),
    saveCustomers: list => write(KEYS.customers, list),
    getTransactions: () => read(KEYS.transactions, TRANSACTIONS),
    saveTransactions: list => write(KEYS.transactions, list),
    getReturns: () => read(KEYS.returns, RETURNS),
    saveReturns: list => write(KEYS.returns, list),
    getRentals: () => read(KEYS.rentals, RENTALS),
    saveRentals: list => write(KEYS.rentals, list),
    getInvoice: () => read(KEYS.invoice, null),
    saveInvoice: data => write(KEYS.invoice, data),
    getSession: () => read(KEYS.session, null),
    setSession: session => write(KEYS.session, session),
    clearSession: () => {
      try { localStorage.removeItem(KEYS.session); } catch (error) { console.warn(error); }
    }
  };
})();
