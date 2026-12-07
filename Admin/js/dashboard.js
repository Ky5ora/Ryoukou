// ==================== DATA TRANSAKSI (13 DATA SESUAI DESAIN) ====================
const dashboardFallbackTransactions = [
  { no: 1,  user: "Hash Aurelia",     motor: "Honda Vario 125 Street 2024", date: "18 Oktober 2026", status: "Aktif",   total: "Rp 83.000" },
  { no: 2,  user: "Reyna Putri",      motor: "Honda Beat Deluxe 2023/2024", date: "19 Oktober 2026", status: "Aktif",   total: "Rp 130.000" },
  { no: 3,  user: "Jett Oktavia",     motor: "Honda Beat Deluxe 2026", date: "20 Oktober 2026", status: "Aktif",   total: "Rp 150.000" },
  { no: 4,  user: "Phoenix Saputra",  motor: "Honda Beat Street 2024", date: "21 Oktober 2026", status: "Selesai", total: "Rp 180.000" },
  { no: 5,  user: "Sova Mahendra",    motor: "Honda Beat Street 2025", date: "22 Oktober 2026", status: "Selesai", total: "Rp 200.000" },
  { no: 6,  user: "Omen Blackwood",   motor: "Honda Scoopy Prestige 2023", date: "23 Oktober 2026", status: "Belum Lunas", total: "Rp 83.000" },
  { no: 7,  user: "Raze Oktaviani",   motor: "Honda Vario CBS 2023", date: "24 Oktober 2026", status: "Aktif",   total: "Rp 130.000" },
  { no: 8,  user: "Chamber Alfarizi", motor: "Honda Vario ABS 2022", date: "25 Oktober 2026", status: "Aktif",   total: "Rp 150.000" },
  { no: 9,  user: "Yoru Maulana",     motor: "Honda Trial by CRF 2024", date: "26 Oktober 2026", status: "Selesai", total: "Rp 180.000" },
  { no: 10, user: "Sage Anggraini",   motor: "Honda Beat Deluxe 2021/2022", date: "27 Oktober 2026", status: "Selesai", total: "Rp 200.000" },
  { no: 11, user: "Skye Maharani",    motor: "Honda Vario 125 Street 2024", date: "28 Oktober 2026", status: "Aktif",   total: "Rp 83.000" },
  { no: 12, user: "Neon Safira",      motor: "Honda Vario 125 Street 2024", date: "19 Oktober 2026", status: "Aktif",   total: "Rp 130.000" },
  { no: 13, user: "Astra Valencia",   motor: "Honda Vario 125 Street 2024", date: "20 Oktober 2026", status: "Aktif",   total: "Rp 150.000" },
];

const DASHBOARD_MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function dashboardDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getDate()} ${DASHBOARD_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function buildDashboardTransactions() {
  const store = window.RyokouStore;
  const list = store ? store.getTransactions() : [];
  if (!Array.isArray(list) || !list.length) return dashboardFallbackTransactions;
  return list.map((item, index) => {
    const status = item.payment === "Belum Lunas"
      ? "Belum Lunas"
      : (item.status === "Selesai" ? "Selesai" : "Aktif");
    return {
      no: index + 1,
      user: item.name,
      motor: item.motor,
      date: dashboardDate(item.start),
      status,
      total: "Rp " + Number(item.price || 0).toLocaleString("id-ID")
    };
  });
}

const transactionsData = buildDashboardTransactions();

// ==================== DATA STATISTIK PENDAPATAN 9 HARI ====================
const revenueData = [
  { label: "1 Sep", value: 4950000, pct: 73, highlight: false },
  { label: "2 Sep", value: 3900000, pct: 57, highlight: false },
  { label: "3 Sep", value: 4600000, pct: 68, highlight: false },
  { label: "4 Sep", value: 5500000, pct: 81, highlight: false },
  { label: "5 Sep", value: 4100000, pct: 60, highlight: false },
  { label: "6 Sep", value: 2700000, pct: 40, highlight: false },
  { label: "7 Sep", value: 4350000, pct: 64, highlight: false },
  { label: "8 Sep", value: 5200000, pct: 76, highlight: false },
  { label: "9 Sep", value: 6250000, pct: 92, highlight: true  },
];

// ==================== RENDER GRAFIK BATANG PENDAPATAN ====================
function renderRevenueBars() {
  const container = document.getElementById("revenueBarsContainer");
  container.innerHTML = revenueData.map((item, index) => {
    const barColor = item.highlight
      ? "bg-[#083B44] ring-2 ring-[#10B981]/60"
      : item.label === "6 Sep"
        ? "bg-[#6C8286] hover:bg-[#0C4651]"
        : "bg-[#436368] hover:bg-[#0C4651]";

    const dotMarkup = item.highlight
      ? `<span class="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#10B981] ring-2 ring-white"></span>`
      : "";

    const formattedRp = "Rp " + item.value.toLocaleString("id-ID");

    return `
      <div class="flex flex-col items-center h-full justify-end group relative">
        <div class="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none absolute -top-8 bg-[#0C4651] text-white text-[10px] font-bold px-2 py-1 rounded-md whitespace-nowrap shadow-md z-10">
          ${formattedRp}
        </div>
        <div class="w-full max-w-[26px] flex-1 flex items-end mb-6">
          <button type="button" data-revenue-index="${index}" aria-pressed="false" aria-label="Lihat pendapatan ${item.label}: ${formattedRp}" class="revenue-bar-button w-full rounded-t-lg ${barColor} transition-all duration-300 relative cursor-pointer border-0 p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]" style="height: ${item.pct}%">
            ${dotMarkup}
          </button>
        </div>
        <span class="absolute bottom-0 text-[10.5px] font-semibold ${item.highlight ? "text-[#0C4651] font-bold" : "text-gray-400"} whitespace-nowrap">
          ${item.label}
        </span>
      </div>
    `;
  }).join("");
}

document.getElementById("revenueBarsContainer").addEventListener("click", event => {
  const bar = event.target.closest("[data-revenue-index]");
  if (!bar) return;

  const item = revenueData[Number(bar.dataset.revenueIndex)];
  if (!item) return;

  document.querySelectorAll("#revenueBarsContainer [data-revenue-index]").forEach(button => {
    button.setAttribute("aria-pressed", String(button === bar));
  });

  const selection = document.getElementById("revenueSelection");
  selection.textContent = `Pendapatan ${item.label}: Rp ${item.value.toLocaleString("id-ID")}`;
  selection.classList.remove("hidden");
});

// ==================== PAGINASI & PENCARIAN TABEL TRANSAKSI ====================
let currentPage = 1;
const rowsPerPage = 5;
let searchQuery = "";

function getFilteredData() {
  if (!searchQuery.trim()) return transactionsData;
  const q = searchQuery.toLowerCase();
  return transactionsData.filter(row =>
    row.user.toLowerCase().includes(q) ||
    row.motor.toLowerCase().includes(q) ||
    row.date.toLowerCase().includes(q) ||
    row.status.toLowerCase().includes(q) ||
    row.total.toLowerCase().includes(q)
  );
}

function renderTable() {
  const filtered = getFilteredData();
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  if (currentPage > totalPages) currentPage = totalPages;

  const startIdx = (currentPage - 1) * rowsPerPage;
  const pageItems = filtered.slice(startIdx, startIdx + rowsPerPage);

  const tbody = document.getElementById("transactionTableBody");
  if (pageItems.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="py-8 text-center text-gray-400 text-[13px] font-medium">
          Data transaksi tidak ditemukan untuk pencarian "${searchQuery}"
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = pageItems.map(item => {
      const badgeClass = item.status === "Aktif"
        ? "bg-[#DCFCE7] text-[#15803D]"
        : item.status === "Belum Lunas"
          ? "bg-[#FEF3C7] text-[#B45309]"
          : "bg-[#DBEAFE] text-[#2563EB]";

      return `
        <tr class="hover:bg-gray-50/80 transition-colors">
          <td class="py-3.5 px-4 text-center font-bold text-gray-800">${item.no}</td>
          <td class="py-3.5 px-4 font-bold text-gray-900">${item.user}</td>
          <td class="py-3.5 px-4 font-bold text-gray-800">${item.motor}</td>
          <td class="py-3.5 px-4 font-bold text-gray-800">${item.date}</td>
          <td class="py-3.5 px-4 text-center">
            <span class="inline-block min-w-[68px] px-3 py-1 rounded-full text-[11px] font-bold ${badgeClass}">
              ${item.status}
            </span>
          </td>
          <td class="py-3.5 px-4 text-right pr-6 font-bold text-gray-900">${item.total}</td>
        </tr>
      `;
    }).join("");
  }

  const infoEl = document.getElementById("paginationInfo");
  if (totalItems === 0) {
    infoEl.textContent = "Menampilkan 0 dari 0 data";
  } else {
    const endDisplay = Math.min(startIdx + rowsPerPage, totalItems);
    infoEl.textContent = `Menampilkan ${startIdx + 1} - ${endDisplay} dari ${totalItems} data`;
  }

  const controlsEl = document.getElementById("paginationControls");
  let buttonsHtml = `
    <button onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? "disabled" : ""}
      class="w-7 h-7 rounded-full border border-[#0C4651]/40 text-[#0C4651] flex items-center justify-center text-xs hover:bg-[#0C4651] hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors">
      ‹
    </button>
  `;

  for (let p = 1; p <= totalPages; p++) {
    const activeCls = p === currentPage
      ? "bg-[#0C4651] text-white border-[#0C4651]"
      : "bg-white text-[#0C4651] border-[#0C4651]/40 hover:bg-gray-100";
    buttonsHtml += `
      <button onclick="goToPage(${p})"
        class="w-7 h-7 rounded-full border text-[11.5px] font-bold flex items-center justify-center transition-colors ${activeCls}">
        ${p}
      </button>
    `;
  }

  buttonsHtml += `
    <button onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? "disabled" : ""}
      class="w-7 h-7 rounded-full border border-[#0C4651]/40 text-[#0C4651] flex items-center justify-center text-xs hover:bg-[#0C4651] hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors">
      ›
    </button>
  `;
  controlsEl.innerHTML = buttonsHtml;
}

window.goToPage = function (page) {
  const totalPages = Math.max(1, Math.ceil(getFilteredData().length / rowsPerPage));
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderTable();
};

// ==================== PENCARIAN REAL-TIME ====================
const searchInput = document.getElementById("searchInput");
const searchBadge = document.getElementById("searchBadge");
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  currentPage = 1;
  if (searchQuery.trim()) {
    searchBadge.textContent = `Filter: "${searchQuery}"`;
    searchBadge.classList.remove("hidden");
  } else {
    searchBadge.classList.add("hidden");
  }
  renderTable();
});

// ==================== DROPDOWN PROFIL ADMIN ====================
const profileTrigger = document.getElementById("profileTrigger");
const profilePopover = document.getElementById("profilePopover");
const profileChevron = document.getElementById("profileChevron");

profileTrigger.addEventListener("click", (e) => {
  e.stopPropagation();
  const isHidden = profilePopover.classList.contains("hidden");
  profilePopover.classList.toggle("hidden", !isHidden);
  profileChevron.classList.toggle("rotate-180", isHidden);
});

document.addEventListener("click", (e) => {
  if (!profilePopover.contains(e.target) && !profileTrigger.contains(e.target)) {
    profilePopover.classList.add("hidden");
    profileChevron.classList.remove("rotate-180");
  }
});

// Sidebar behavior dipisah ke admin-sidebar.js. Dashboard hanya memakai helper mobile close.
const sidebar = document.getElementById("sidebar");
const mobileBackdrop = document.getElementById("mobileBackdrop");
function isDesktop() { return window.innerWidth >= 1024; }
function closeMobileSidebar() {
  if (!sidebar) return;
  sidebar.classList.add("-translate-x-full");
  if (mobileBackdrop) mobileBackdrop.classList.add("hidden");
}

// ==================== NAVIGASI ANTAR MENU SIDEBAR ====================
const secondaryPages = {
  motor: {
    title: "Kelola Data Motor",
    subtitle: "Total 13 armada terdaftar aktif (6 Tersedia, 4 Disewa, 3 Perbaikan).",
    cards: [
      { name: "Honda Vario 125 (Unit #01)", plate: "DK 4120 RY", status: "Tersedia", badge: "bg-[#DCFCE7] text-[#15803D]", rate: "Rp 83.000 / hari" },
      { name: "Honda Vario 125 (Unit #02)", plate: "DK 4121 RY", status: "Disewa", badge: "bg-[#FEF3C7] text-[#B45309]", rate: "Rp 83.000 / hari" },
      { name: "Honda Vario 125 (Unit #03)", plate: "DK 4122 RY", status: "Perbaikan", badge: "bg-[#FEE2E2] text-[#DC2626]", rate: "Servis Berkala" },
      { name: "Honda Vario 125 (Unit #04)", plate: "DK 4123 RY", status: "Tersedia", badge: "bg-[#DCFCE7] text-[#15803D]", rate: "Rp 83.000 / hari" },
    ]
  },
  transaksi: {
    title: "Kelola Transaksi",
    subtitle: "Pantau seluruh riwayat penyewaan aktif maupun yang telah selesai.",
    cards: [
      { name: "Transaksi Aktif", plate: "8 Penyewa Berjalan", status: "Aktif", badge: "bg-[#DCFCE7] text-[#15803D]", rate: "Rp 986.000" },
      { name: "Transaksi Selesai", plate: "5 Penyewa Selesai", status: "Selesai", badge: "bg-[#DBEAFE] text-[#2563EB]", rate: "Rp 760.000" },
      { name: "Total Akumulasi", plate: "13 Total Transaksi", status: "Terverifikasi", badge: "bg-[#E6F2F4] text-[#0C4651]", rate: "Rp 40.860.000" },
    ]
  },
  penyewaan: {
    title: "Info Penyewaan",
    subtitle: "Jadwal pengembalian unit dan status durasi sewa pelanggan.",
    cards: [
      { name: "Hash Aurelia", plate: "18 Oktober 2026", status: "Aktif", badge: "bg-[#DCFCE7] text-[#15803D]", rate: "Honda Vario 125" },
      { name: "Reyna Putri", plate: "19 Oktober 2026", status: "Aktif", badge: "bg-[#DCFCE7] text-[#15803D]", rate: "Honda Vario 125" },
      { name: "Jett Oktavia", plate: "20 Oktober 2026", status: "Aktif", badge: "bg-[#DCFCE7] text-[#15803D]", rate: "Honda Vario 125" },
    ]
  },
  pembayaran: {
    title: "Pembayaran",
    subtitle: "Rekapitulasi metode pembayaran dan akumulasi kas harian RYOKOU.",
    cards: [
      { name: "Akumulasi Harian (18 Okt)", plate: "Semua Metode Pembayaran", status: "Lunas", badge: "bg-[#DCFCE7] text-[#15803D]", rate: "Rp 40.860.000" },
      { name: "Rata-rata Omzet Harian", plate: "9 Hari Terakhir (+18.4%)", status: "Stabil", badge: "bg-[#E6F2F4] text-[#0C4651]", rate: "Rp 4.540.000" },
    ]
  },
  pengaturan: {
    title: "Pengaturan Sistem",
    subtitle: "Konfigurasi akun Admin/Owner dan preferensi aplikasi RYOKOU Oto Rent.",
    cards: [
      { name: "Admin_001", plate: "admin001@gmail.com", status: "Admin/Owner", badge: "bg-[#DCFCE7] text-[#15803D]", rate: "Akses Penuh" },
      { name: "Identitas Brand", plate: "RYOKOU OTO RENT (ESTD 2023)", status: "Aktif", badge: "bg-[#E6F2F4] text-[#0C4651]", rate: "BY : M²" },
    ]
  }
};

const viewDashboard = document.getElementById("view-dashboard");
const viewSecondary = document.getElementById("view-secondary");
const navItems = document.querySelectorAll(".nav-item");

function switchNavigation(targetKey) {
  navItems.forEach(btn => {
    const isTarget = btn.dataset.nav === targetKey || (targetKey === "dashboard" && (btn.getAttribute("href") || "").endsWith("5.dashboard.html"));
    if (isTarget) {
      btn.classList.add("bg-white", "text-[#0C4651]", "font-semibold", "shadow-sm");
      btn.classList.remove("text-white/85", "font-medium", "hover:bg-white/10");
    } else {
      btn.classList.remove("bg-white", "text-[#0C4651]", "font-semibold", "shadow-sm");
      btn.classList.add("text-white/85", "font-medium", "hover:bg-white/10");
    }
  });

  if (targetKey === "dashboard") {
    viewDashboard.classList.remove("hidden");
    viewSecondary.classList.add("hidden");
  } else {
    const pageData = secondaryPages[targetKey];
    document.getElementById("secondaryTitle").textContent = pageData.title;
    document.getElementById("secondarySubtitle").textContent = pageData.subtitle;
    document.getElementById("secondaryContent").innerHTML = pageData.cards.map(c => `
      <div class="bg-white rounded-2xl p-5 card-shadow border border-gray-100 flex flex-col justify-between gap-3">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="text-[14.5px] font-bold text-gray-900">${c.name}</h3>
            <p class="text-[12px] text-gray-400 mt-0.5">${c.plate}</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${c.badge}">${c.status}</span>
        </div>
        <div class="pt-3 border-t border-gray-100 text-[13.5px] font-extrabold text-[#0C4651]">
          ${c.rate}
        </div>
      </div>
    `).join("");

    viewDashboard.classList.add("hidden");
    viewSecondary.classList.remove("hidden");
  }

  if (!isDesktop()) closeMobileSidebar();
}

// Sidebar memakai tautan HTML biasa agar setiap menu membuka halaman sebenarnya.

document.getElementById("backToDashboardBtn").addEventListener("click", () => {
  switchNavigation("dashboard");
});

// ==================== AKSI KELUAR SISTEM ====================
function handleLogout() {
  if (window.RyokouStore) window.RyokouStore.clearSession();
  else localStorage.removeItem("ryokouSession");
  window.location.href = "1.login.html";
}
document.getElementById("sidebarLogoutBtn")?.addEventListener("click", handleLogout);
document.getElementById("popoverLogoutBtn")?.addEventListener("click", handleLogout);

// ==================== INISIALISASI AWAL ====================
renderRevenueBars();
renderTable();