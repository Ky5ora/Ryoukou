export const VERSION = 'ryokou-canonical-2026-12-03';
export const KEYS = {
  version: 'ryokouDataVersion',
  customers: 'ryokouAdminCustomers_v1',
  transactions: 'ryokouAdminTransactions_v3',
  returns: 'ryokouAdminReturns_v1',
  rentals: 'ryokouAdminRentals_v1',
  motors: 'ryokouAdminMotors_v1',
  invoice: 'ryokouInvoiceData',
  session: 'ryokouSession'
};

const clone = (v) => JSON.parse(JSON.stringify(v));
const pad = (v) => String(v).padStart(2, '0');
function addDays(value, days) {
  const d = new Date(value);
  d.setDate(d.getDate() + Number(days || 0));
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const CUSTOMERS = [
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

export const TRANSACTIONS = [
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
].map(item => ({ ...item, end: addDays(item.start, item.days) }));

export const MOTORS = [
  { id:'MTR-001', name:'Honda Vario 125 Street 2024', plate:'N 4421 MN', status:'Disewa', branch:'Malang - Lowokwaru', price:83000 },
  { id:'MTR-002', name:'Honda Beat Deluxe 2023/2024', plate:'N 2234 AB', status:'Tersedia', branch:'Malang - Klojen', price:75000 },
  { id:'MTR-003', name:'Honda Beat Deluxe 2026', plate:'N 1234 KZ', status:'Tersedia', branch:'Batu - Sarimun', price:75000 },
  { id:'MTR-004', name:'Honda Beat Street 2024', plate:'N 3234 CD', status:'Perbaikan', branch:'Batu - Diponegoro', price:70000 },
  { id:'MTR-005', name:'Honda Beat Street 2025', plate:'N 5512 KP', status:'Tersedia', branch:'Malang - Lowokwaru', price:75000 },
  { id:'MTR-006', name:'Honda Scoopy Prestige 2023', plate:'N 6610 BS', status:'Disewa', branch:'Batu - Sarimun', price:85000 },
  { id:'MTR-007', name:'Honda Vario CBS 2023', plate:'N 7718 VQ', status:'Tersedia', branch:'Batu - Diponegoro', price:80000 },
  { id:'MTR-008', name:'Honda Vario ABS 2022', plate:'N 8821 KZ', status:'Tersedia', branch:'Malang - Klojen', price:90000 },
  { id:'MTR-009', name:'Honda Trial by CRF 2024', plate:'N 9930 AB', status:'Perbaikan', branch:'Malang - Lowokwaru', price:150000 },
  { id:'MTR-010', name:'Honda Beat Deluxe 2021/2022', plate:'N 1144 MN', status:'Disewa', branch:'Batu - Diponegoro', price:70000 },
  { id:'MTR-011', name:'Honda Vario 125 Street 2024', plate:'N 2255 AB', status:'Tersedia', branch:'Malang - Lowokwaru', price:83000 },
  { id:'MTR-012', name:'Honda Vario 125 Street 2024', plate:'N 3366 CD', status:'Disewa', branch:'Malang - Klojen', price:83000 },
  { id:'MTR-013', name:'Honda Vario 125 Street 2024', plate:'N 4477 MN', status:'Perbaikan', branch:'Batu - Sarimun', price:83000 },
];

function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : clone(fallback); }
  catch { return clone(fallback); }
}
function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }

export function ensureSeed() {
  try {
    const same = localStorage.getItem(KEYS.version) === VERSION;
    const seeds = { [KEYS.customers]: CUSTOMERS, [KEYS.transactions]: TRANSACTIONS, [KEYS.motors]: MOTORS };
    Object.entries(seeds).forEach(([k, v]) => { if (!same || !localStorage.getItem(k)) write(k, v); });
    localStorage.setItem(KEYS.version, VERSION);
  } catch {}
}

export function getCustomers() { ensureSeed(); return read(KEYS.customers, CUSTOMERS); }
export function saveCustomers(v) { write(KEYS.customers, v); }
export function getTransactions() { ensureSeed(); return read(KEYS.transactions, TRANSACTIONS); }
export function saveTransactions(v) { write(KEYS.transactions, v); }
export function getMotors() { ensureSeed(); return read(KEYS.motors, MOTORS); }
export function saveMotors(v) { write(KEYS.motors, v); }
export function getSession() { return read(KEYS.session, null); }
export function setSession(v) { write(KEYS.session, v); }
export function clearSession() { try { localStorage.removeItem(KEYS.session); } catch {} }
