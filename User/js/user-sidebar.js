(() => {
    const STORAGE_KEY = "ryokou_sidebar_collapsed";

    const MENU_ITEMS = [
        { href: "4.dashboard utama.html", icon: "../assets/icon-dashboard.svg", label: "Dashboard", authOnly: false },
        { href: "5.katalog motor.html", icon: "../assets/icon-motor.svg", label: "Katalog Motor", authOnly: false },
        { href: "6.info penyewaan.html", icon: "../assets/icon-kalender.svg", label: "Info Penyewaan", idPrefix: "menuInfoPenyewaan", authOnly: true },
        { href: "7.riwayat aktivitas.html", icon: "../assets/icon-riwayat-aktivitas.svg", label: "Riwayat Aktivitas", idPrefix: "menuRiwayat", authOnly: true },
        { href: "8.pengaturan.html", icon: "../assets/icon-setting.svg", label: "Pengaturan", authOnly: false }
    ];

    const currentFile = decodeURIComponent(window.location.pathname.split("/").pop() || "4.dashboard utama.html");
    const namaUser = localStorage.getItem("namaPengguna") || localStorage.getItem("username");
    const isCollapsed = localStorage.getItem(STORAGE_KEY) === "true";

    const buildNavItems = (isMobile) => {
        return MENU_ITEMS.map(item => {
            const isActive = currentFile.toLowerCase() === item.href.toLowerCase();
            const activeClass = isActive ? "active" : "text-white";
            const hiddenClass = (!namaUser && item.authOnly) ? "d-none" : "";
            const idAttr = item.idPrefix ? `id="${item.idPrefix}${isMobile ? "Mobile" : "Desktop"}"` : "";
            const labelHtml = isMobile ? item.label : `<span class="nav-text">${item.label}</span>`;

            return `
                <li class="nav-item ${hiddenClass}" ${idAttr}>
                    <a href="${item.href}" class="nav-link ${activeClass} d-flex align-items-center" ${!isMobile && isCollapsed ? `title="${item.label}"` : ""}>
                        <img src="${item.icon}" width="18" class="me-3" alt="icon">${labelHtml}
                    </a>
                </li>
            `;
        }).join("");
    };

    const mobileNavbarHTML = `
        <nav class="navbar navbar-dark bg-sidebar-mobile d-md-none px-3 py-2 sticky-top shadow-sm">
            <div class="container-fluid d-flex justify-content-between align-items-center px-0">
                <button class="navbar-toggler border-0 shadow-none p-1" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebarMobile" aria-label="Buka menu">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="d-flex align-items-center">
                    <img src="../assets/1.logo-Ryokou.png" width="30" alt="Logo" class="me-2">
                    <div class="lh-1">
                        <span class="fw-bold fs-6" style="color: #F6D057;">RYOKOU</span>
                        <span class="fw-bold text-white fs-6 ms-1">RENTAL</span>
                    </div>
                </div>
            </div>
        </nav>

        <div class="offcanvas offcanvas-start bg-sidebar-mobile text-white" tabindex="-1" id="sidebarMobile">
            <div class="offcanvas-header border-bottom border-light border-opacity-10 py-3">
                <div class="d-flex align-items-center">
                    <img src="../assets/1.logo-Ryokou.png" width="34" alt="Logo" class="me-2">
                    <div>
                        <h6 class="offcanvas-title fw-bold mb-0" style="color: #F6D057;">RYOKOU</h6>
                        <small class="text-white-50" style="font-size: 0.68rem;">RENTAL MOTOR</small>
                    </div>
                </div>
                <button type="button" class="btn-close btn-close-white shadow-none" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
            <div class="offcanvas-body d-flex flex-column justify-content-between p-3">
                <div>
                    <div class="sidebar-menu-label mt-1">Menu Utama</div>
                    <ul class="nav nav-pills flex-column gap-1">
                        ${buildNavItems(true)}
                    </ul>
                </div>
                <div class="pt-3 border-top border-light border-opacity-10 ${namaUser ? "" : "d-none"}" id="wrapperKeluarMobile">
                    <a href="#" id="btnKeluarMobile" class="nav-link text-white d-flex align-items-center">
                        <img src="../assets/icon-log-out.svg" width="18" class="me-3" alt="icon"> Keluar
                    </a>
                </div>
            </div>
        </div>
    `;

    const desktopSidebarHTML = `
        <aside id="sidebarDesktop" class="sidebar p-3 d-none d-md-flex flex-column justify-content-between ${isCollapsed ? "collapsed" : ""}">
            <div>
                <div class="sidebar-brand-box d-flex align-items-center justify-content-between mb-4">
                    <div class="d-flex align-items-center min-w-0">
                        <img src="../assets/1.logo-Ryokou.png" width="38" alt="Logo" class="me-3 sidebar-brand-logo">
                        <div class="brand-text">
                            <h6 class="fw-bold mb-0" style="color: #F6D057; letter-spacing: 0.5px;">RYOKOU</h6>
                            <small class="text-white-50" style="font-size: 0.68rem; letter-spacing: 1px;">RENTAL MOTOR</small>
                        </div>
                    </div>
                    <button type="button" id="btnToggleSidebar" class="btn-sidebar-toggle" aria-label="Ubah ukuran sidebar" aria-expanded="${!isCollapsed}" title="Perkecil / Perluas Sidebar">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <div class="sidebar-menu-label">Navigasi</div>
                <ul class="nav nav-pills flex-column gap-1">
                    ${buildNavItems(false)}
                </ul>
            </div>
            <div class="pt-3 border-top border-light border-opacity-10 ${namaUser ? "" : "d-none"}" id="wrapperKeluarDesktop">
                <a href="#" id="btnKeluarDesktop" class="nav-link text-white d-flex align-items-center" ${isCollapsed ? 'title="Keluar"' : ""}>
                    <img src="../assets/icon-log-out.svg" width="18" class="me-3" alt="icon"><span class="nav-text">Keluar</span>
                </a>
            </div>
        </aside>
    `;

    document.body.insertAdjacentHTML("afterbegin", mobileNavbarHTML);

    const mainContent = document.querySelector(".main-content");
    if (mainContent) {
        let layoutWrapper = mainContent.parentElement;
        if (!layoutWrapper || layoutWrapper === document.body) {
            layoutWrapper = document.createElement("div");
            layoutWrapper.className = "d-flex";
            mainContent.parentNode.insertBefore(layoutWrapper, mainContent);
            layoutWrapper.appendChild(mainContent);
        }
        layoutWrapper.insertAdjacentHTML("afterbegin", desktopSidebarHTML);
    }

    const sidebarDesktop = document.getElementById("sidebarDesktop");
    const btnToggleSidebar = document.getElementById("btnToggleSidebar");

    if (sidebarDesktop && btnToggleSidebar) {
        btnToggleSidebar.addEventListener("click", () => {
            sidebarDesktop.classList.add("sidebar-animated");
            const collapsedNow = sidebarDesktop.classList.toggle("collapsed");
            btnToggleSidebar.setAttribute("aria-expanded", String(!collapsedNow));
            localStorage.setItem(STORAGE_KEY, collapsedNow);

            sidebarDesktop.querySelectorAll(".nav-link").forEach(link => {
                const label = link.querySelector(".nav-text")?.textContent.trim();
                if (collapsedNow && label) {
                    link.setAttribute("title", label);
                } else {
                    link.removeAttribute("title");
                }
            });
        });
    }
})();