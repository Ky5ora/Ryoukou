const STORAGE_NOTIF_KEY = 'ryokou_notifications';
const STORAGE_FLAG_KEY = 'adaNotifikasiBaru';
const STORAGE_PREF_KEY = 'ryokou_preferensi_pengaturan';

function formatWaktuSekarang() {
  const now = new Date();
  const bulan = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const tgl = now.getDate();
  const bln = bulan[now.getMonth()];
  const thn = now.getFullYear();
  const jam = String(now.getHours()).padStart(2, '0');
  const mnt = String(now.getMinutes()).padStart(2, '0');
  return `${tgl} ${bln} ${thn}, ${jam}:${mnt}`;
}

function getPreferensiNotif() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_PREF_KEY));
    return {
      notifTransaksi: raw?.notifTransaksi ?? true,
      pengingatWaktuSewa: raw?.pengingatWaktuSewa ?? true,
      infoPromo: raw?.infoPromo ?? false,
    };
  } catch {
    return {
      notifTransaksi: true,
      pengingatWaktuSewa: true,
      infoPromo: false,
    };
  }
}

export function getDaftarNotifikasi() {
  try {
    const raw = localStorage.getItem(STORAGE_NOTIF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function simpanDaftarNotifikasi(list) {
  const capped = list.slice(0, 50);
  localStorage.setItem(STORAGE_NOTIF_KEY, JSON.stringify(capped));
  const adaUnread = capped.some((item) => item.unread);
  localStorage.setItem(STORAGE_FLAG_KEY, adaUnread ? 'true' : 'false');
  window.dispatchEvent(new Event('notifUpdated'));
}

/**
 * Menambahkan notifikasi baru ke daftar pengguna & menyalakan indikator lonceng merah di Topbar.
 * @param {Object} param0
 * @param {string} param0.judul
 * @param {string} param0.pesan
 * @param {'pembayaran'|'sewa'|'akun'|'pengingat'|'promo'} [param0.kategori]
 * @param {string} [param0.badgeText]
 * @param {'pending'|'aktif'|'info'} [param0.badgeType]
 * @param {'warning'|'success'|'neutral'} [param0.iconType]
 * @param {string} [param0.actionLabel]
 * @param {string} [param0.actionLink]
 */
export function tambahNotifikasi({
  judul,
  pesan,
  kategori = 'sewa',
  badgeText = 'Info Sistem',
  badgeType = 'info',
  iconType = 'neutral',
  actionLabel = '',
  actionLink = '',
}) {
  const pref = getPreferensiNotif();

  // Hormati pengaturan switch notifikasi pengguna
  if ((kategori === 'pembayaran' || kategori === 'sewa') && !pref.notifTransaksi) {
    return;
  }
  if (kategori === 'pengingat' && !pref.pengingatWaktuSewa) {
    return;
  }
  if (kategori === 'promo' && !pref.infoPromo) {
    return;
  }

  const existing = getDaftarNotifikasi() || [];
  const notifBaru = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    judul,
    pesan,
    waktu: formatWaktuSekarang(),
    kategori,
    badgeText,
    badgeType,
    iconType,
    unread: true,
    actionLabel,
    actionLink,
  };

  simpanDaftarNotifikasi([notifBaru, ...existing]);
}