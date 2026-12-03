// ==================== DATA TRANSAKSI (DARI RYOKOU STORE) ====================
const MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function formatTanggal(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "—";
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

const fallbackTransactions = [
  ["Hash Aurelia", "Honda Vario 125 Street 2024", "2026-10-18T09:00", "Terkonfirmasi", 83000],
  ["Reyna Putri", "Honda Beat Deluxe 2023/2024", "2026-10-19T09:00", "Terkonfirmasi", 130000],
  ["Jett Oktavia", "Honda Beat Deluxe 2026", "2026-10-20T09:00", "Terkonfirmasi", 150000],
  ["Phoenix Saputra", "Honda Beat Street 2024", "2026-10-21T09:00", "Selesai", 180000],
  ["Sova Mahendra", "Honda Beat Street 2025", "2026-10-22T09:00", "Selesai", 200000],
  ["Omen Blackwood", "Honda Scoopy Prestige 2023", "2026-10-23T09:00", "Terkonfirmasi", 83000],
  ["Raze Oktaviani", "Honda Vario CBS 2023", "2026-10-24T09:00", "Terkonfirmasi", 130000],
  ["Chamber Alfarizi", "Honda Vario ABS 2022", "2026-10-25T09:00", "Terkonfirmasi", 150000],
  ["Yoru Maulana", "Honda Trial by CRF 2024", "2026-10-26T09:00", "Selesai", 180000],
  ["Sage Anggraini", "Honda Beat Deluxe 2021/2022", "2026-10-27T09:00", "Selesai", 200000],
  ["Skye Maharani", "Honda Vario 125 Street 2024", "2026-10-28T09:00", "Terkonfirmasi", 83000],
  ["Neon Safira", "Honda Vario 125 Street 2024", "2026-10-19T09:00", "Terkonfirmasi", 130000],
  ["Astra Valencia", "Honda Vario 125 Street 2024", "2026-10-20T09:00", "Terkonfirmasi", 150000],
];

function buildTransactions() {
  const store = window.RyokouStore;
  const rows = store ? store.getTransactions() : [];
  const source = rows.length ? rows.map(item => ({
    name: item.name,
    motor: item.motor,
    start: item.start,
    status: item.status,
    price: item.price
  })) : fallbackTransactions.map(([name, motor, start, status, price]) => ({ name, motor, start, status, price }));

  return source.map((item, index) => ({
    no: index + 1,
    user: item.name,
    motor: item.motor,
    date: formatTanggal(item.start),
    status: item.status === "Selesai" ? "Selesai" : "Aktif",
    total: "Rp " + Number(item.price || 0).toLocaleString("id-ID")
  }));
}

const transactionsData = buildTransactions();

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
  if (!tbody) return;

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
  if (infoEl) {
    if (totalItems === 0) {
      infoEl.textContent = "Menampilkan 0 dari 0 data";
    } else {
      const endDisplay = Math.min(startIdx + rowsPerPage, totalItems);
      infoEl.textContent = `Menampilkan ${startIdx + 1} - ${endDisplay} dari ${totalItems} data`;
    }
  }

  const controlsEl = document.getElementById("paginationControls");
  if (controlsEl) {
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
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    currentPage = 1;
    if (searchBadge) {
      if (searchQuery.trim()) {
        searchBadge.textContent = `Filter: "${searchQuery}"`;
        searchBadge.classList.remove("hidden");
      } else {
        searchBadge.classList.add("hidden");
      }
    }
    renderTable();
  });
}

// ==================== DROPDOWN PROFIL PEGAWAI ====================
const profileTrigger = document.getElementById("profileTrigger");
const profilePopover = document.getElementById("profilePopover");
const profileChevron = document.getElementById("profileChevron");

if (profileTrigger && profilePopover) {
  profileTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = profilePopover.classList.contains("hidden");
    profilePopover.classList.toggle("hidden", !isHidden);
    if (profileChevron) profileChevron.classList.toggle("rotate-180", isHidden);
  });

  document.addEventListener("click", (e) => {
    if (!profilePopover.contains(e.target) && !profileTrigger.contains(e.target)) {
      profilePopover.classList.add("hidden");
      if (profileChevron) profileChevron.classList.remove("rotate-180");
    }
  });
}

// ==================== BUKA / TUTUP SIDEBAR ====================
const sidebar = document.getElementById("sidebar");
const mobileBackdrop = document.getElementById("mobileBackdrop");
const toggleSidebarBtn = document.getElementById("toggleSidebarBtn");
const closeMobileSidebarBtn = document.getElementById("closeMobileSidebarBtn");
const toggleIconOpen = document.getElementById("toggleIconOpen");
const toggleIconClosed = document.getElementById("toggleIconClosed");
const desktopSidebarQuery = window.matchMedia("(min-width: 1024px)");

let isDesktopCollapsed = false;

function isDesktop() {
  return desktopSidebarQuery.matches;
}

function isMobileSidebarOpen() {
  return Boolean(sidebar && !sidebar.classList.contains("-translate-x-full"));
}

function updateToggleIcons() {
  if (!toggleIconOpen || !toggleIconClosed) return;
  const open = isDesktop() ? !isDesktopCollapsed : isMobileSidebarOpen();
  toggleIconOpen.classList.toggle("hidden", !open);
  toggleIconClosed.classList.toggle("hidden", open);
  if (toggleSidebarBtn) {
    toggleSidebarBtn.setAttribute("aria-expanded", String(open));
    toggleSidebarBtn.setAttribute("aria-label", open ? "Tutup menu sidebar" : "Buka menu sidebar");
  }
}

function setBackdropVisible(visible) {
  if (!mobileBackdrop) return;
  mobileBackdrop.classList.toggle("hidden", !visible);
  mobileBackdrop.setAttribute("aria-hidden", String(!visible));
}

function lockPageScroll(locked) {
  document.body.classList.toggle("ryokou-sidebar-locked", locked);
}

function openMobileSidebar() {
  if (!sidebar) return;
  sidebar.classList.remove("-translate-x-full", "sidebar-collapsed");
  sidebar.classList.add("sidebar-expanded");
  sidebar.inert = false;
  sidebar.removeAttribute("aria-hidden");
  setBackdropVisible(true);
  lockPageScroll(true);
  updateToggleIcons();
}

function closeMobileSidebar() {
  if (!sidebar) return;
  sidebar.classList.add("-translate-x-full");
  setBackdropVisible(false);
  lockPageScroll(false);
  if (!isDesktop()) {
    sidebar.inert = true;
    sidebar.setAttribute("aria-hidden", "true");
  }
  updateToggleIcons();
}

function syncSidebarForViewport() {
  if (!sidebar) return;
  if (isDesktop()) {
    sidebar.inert = false;
    sidebar.removeAttribute("aria-hidden");
    sidebar.classList.remove("-translate-x-full");
    sidebar.classList.toggle("sidebar-collapsed", isDesktopCollapsed);
    sidebar.classList.toggle("sidebar-expanded", !isDesktopCollapsed);
    setBackdropVisible(false);
    lockPageScroll(false);
  } else {
    sidebar.classList.remove("sidebar-collapsed");
    sidebar.classList.add("sidebar-expanded", "-translate-x-full");
    sidebar.inert = true;
    sidebar.setAttribute("aria-hidden", "true");
    setBackdropVisible(false);
    lockPageScroll(false);
  }
  updateToggleIcons();
}

if (toggleSidebarBtn) {
  toggleSidebarBtn.addEventListener("click", () => {
    if (isDesktop()) {
      isDesktopCollapsed = !isDesktopCollapsed;
      if (sidebar) {
        sidebar.classList.toggle("sidebar-collapsed", isDesktopCollapsed);
        sidebar.classList.toggle("sidebar-expanded", !isDesktopCollapsed);
      }
      updateToggleIcons();
    } else if (isMobileSidebarOpen()) {
      closeMobileSidebar();
    } else {
      openMobileSidebar();
    }
  });
}

if (closeMobileSidebarBtn) closeMobileSidebarBtn.addEventListener("click", closeMobileSidebar);
if (mobileBackdrop) mobileBackdrop.addEventListener("click", closeMobileSidebar);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !isDesktop() && isMobileSidebarOpen()) closeMobileSidebar();
});

if (sidebar) {
  sidebar.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", () => {
      if (!isDesktop()) closeMobileSidebar();
    });
  });
}

const onSidebarViewportChange = () => syncSidebarForViewport();
if (typeof desktopSidebarQuery.addEventListener === "function") {
  desktopSidebarQuery.addEventListener("change", onSidebarViewportChange);
} else if (typeof desktopSidebarQuery.addListener === "function") {
  desktopSidebarQuery.addListener(onSidebarViewportChange);
}

syncSidebarForViewport();

// ==================== NAVIGASI MENU SIDEBAR ====================
const viewDashboard = document.getElementById("view-dashboard");
// Buat atau siapkan elemen penampung view info penyewaan di HTML Anda (misal: id="view-penyewaan")
const viewPenyewaan = document.getElementById("view-penyewaan"); 
const navItems = document.querySelectorAll(".nav-item");

function switchNavigation(targetKey) {
  navItems.forEach(btn => {
    const isTarget = btn.dataset.nav === targetKey;
    if (isTarget) {
      btn.classList.add("bg-white", "text-[#0C4651]", "font-semibold", "shadow-sm");
      btn.classList.remove("text-white/85", "font-medium", "hover:bg-white/10");
    } else {
      btn.classList.remove("bg-white", "text-[#0C4651]", "font-semibold", "shadow-sm");
      btn.classList.add("text-white/85", "font-medium", "hover:bg-white/10");
    }
  });

  // Logika Atur Tampilan (Show/Hide View berdasarkan targetKey)
  if (targetKey === "dashboard") {
    if (viewDashboard) viewDashboard.classList.remove("hidden");
    if (viewPenyewaan) viewPenyewaan.classList.add("hidden");
  } else if (targetKey === "penyewaan") {
    if (viewDashboard) viewDashboard.classList.add("hidden");
    if (viewPenyewaan) {
      viewPenyewaan.classList.remove("hidden");
      // Opsional: Jika kontennya ingin diload dinamis via fetch/innerHTML, bisa ditaruh di sini
    }
  }
  // Tambahkan kondisi else if untuk menu lain (pembayaran, riwayat, dll) jika ada

  if (typeof isDesktop === "function" && !isDesktop()) {
    if (typeof closeMobileSidebar === "function") closeMobileSidebar();
  }
}

navItems.forEach(btn => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.nav;
    
    // Menu memakai sistem multi-file: setiap tautan membuka halaman HTML sebenarnya.
    if (target === "penyewaan") {
      window.location.href = "1.info_penyewaan.html";
      return;
    }
    
    // Jika menggunakan sistem 1 halaman (SPA), jalankan fungsi switch:
    switchNavigation(target);
  });
});

// ==================== PROFIL DARI SESI LOGIN ====================
function readSession() {
  try {
    const raw = localStorage.getItem("ryokouSession");
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function applySessionProfile() {
  const session = readSession();
  if (!session) return;
  const name = session.name || "Pegawai RYOKOU";
  const email = session.email || "pegawai001@gmail.com";
  const roleLabel = session.role === "pegawai" ? "Staff" : "Admin/Owner";
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join("") || "P1";

  document.querySelectorAll("#profileTrigger .w-10, #profilePopover .w-11").forEach(el => { el.textContent = initials; });
  document.querySelectorAll("#profileTrigger .text-\\[13px\\]").forEach(el => { el.textContent = name; });
  document.querySelectorAll("#profileTrigger .text-\\[11px\\]").forEach(el => { el.textContent = roleLabel; });
  document.querySelectorAll("#profilePopover .text-\\[14px\\]").forEach(el => { el.textContent = name; });
  document.querySelectorAll("#profilePopover .text-\\[11\\.5px\\]").forEach(el => { el.textContent = email; });
  document.querySelectorAll("#profilePopover .text-\\[10\\.5px\\]").forEach(el => { el.textContent = roleLabel; });
}

// ==================== AKSI KELUAR SISTEM ====================
function handleLogout(event) {
  if (event) event.preventDefault();
  if (window.RyokouStore) window.RyokouStore.clearSession();
  else localStorage.removeItem("ryokouSession");
  window.location.href = "../../Admin/html/1.login.html";
}
const sidebarLogoutBtn = document.getElementById("sidebarLogoutBtn");
const popoverLogoutBtn = document.getElementById("popoverLogoutBtn");
if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener("click", handleLogout);
if (popoverLogoutBtn) popoverLogoutBtn.addEventListener("click", handleLogout);

// ==================== INISIALISASI AWAL ====================
applySessionProfile();
renderTable();
updateToggleIcons();