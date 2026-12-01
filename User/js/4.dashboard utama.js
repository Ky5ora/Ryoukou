document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll('.item-motor');
    const unitDisewa = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];

    // 1. Sinkronisasi Status Motor (Tersedia -> Disewa per unit) & Update Unit Ready
    const kuotaDisewa = unitDisewa.reduce((acc, u) => {
        if (u.nama) acc[u.nama] = (acc[u.nama] || 0) + 1;
        return acc;
    }, {});

    let totalDisewa = 0;
    cards.forEach(item => {
        const nama = item.querySelector('.nama-motor')?.textContent.trim();
        if (nama && kuotaDisewa[nama] > 0) {
            kuotaDisewa[nama]--;
            totalDisewa++;
            item.dataset.status = 'disewa';

            const badge = item.querySelector('.status-badge');
            const btn = item.querySelector('.action-btn');
            item.querySelector('.card-img-motor')?.classList.add('opacity-75');

            if (badge) { badge.className = 'badge-disewa status-badge'; badge.textContent = 'Disewa'; }
            if (btn) {
                btn.className = 'btn btn-disewa-disabled btn-sm action-btn';
                btn.textContent = 'Disewa';
                btn.setAttribute('disabled', 'true');
                btn.removeAttribute('href');
            }
        }
    });

    const statReady = document.getElementById('statUnitReady');
    if (statReady) statReady.textContent = Math.max(0, cards.length - totalDisewa);

    // 2. Pencarian & Filter Kategori Terpadu
    const inputPencarian = document.getElementById('inputPencarian');
    const filterBtns = document.querySelectorAll('.filter-pill-btn');
    let activeFilter = 'all';

    const applyFilter = () => {
        const keyword = (inputPencarian?.value || '').toLowerCase();
        cards.forEach(card => {
            const nama = card.querySelector('.nama-motor').textContent.toLowerCase();
            const matchKategori = activeFilter === 'all' || card.dataset.status === activeFilter || card.dataset.cc === activeFilter;
            card.style.display = (nama.includes(keyword) && matchKategori) ? '' : 'none';
        });
    };

    inputPencarian?.addEventListener('keyup', applyFilter);
    filterBtns.forEach(btn => btn.addEventListener('click', function() {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        activeFilter = this.dataset.filter;
        applyFilter();
    }));

    // 3. Sesi Login & Guest Mode
    const namaUser = localStorage.getItem("namaPengguna") || localStorage.getItem("username");
    const toggleEl = (ids, show) => ids.forEach(id => document.getElementById(id)?.classList.toggle('d-none', !show));

    if (namaUser) {
        toggleEl(['guestButtons'], false);
        const profile = document.getElementById('loggedInProfile');
        profile?.classList.remove('d-none');
        profile?.classList.add('d-flex');
        toggleEl(['menuInfoPenyewaanDesktop', 'menuRiwayatDesktop', 'menuInfoPenyewaanMobile', 'menuRiwayatMobile', 'wrapperKeluarDesktop', 'wrapperKeluarMobile'], true);

        const iconNotif = document.getElementById("iconNotifImg");
        if (iconNotif && localStorage.getItem("adaNotifikasiBaru") === "true") {
            iconNotif.src = "../assets/icon-notif-merah.svg";
        }

        const handleLogout = (e) => {
            e.preventDefault();
            ["namaPengguna", "username", "adaNotifikasiBaru"].forEach(k => localStorage.removeItem(k));
            window.location.reload();
        };
        document.getElementById("btnKeluarDesktop")?.addEventListener("click", handleLogout);
        document.getElementById("btnKeluarMobile")?.addEventListener("click", handleLogout);
    } else {
        toggleEl(['guestButtons'], true);
        toggleEl(['loggedInProfile', 'menuInfoPenyewaanDesktop', 'menuRiwayatDesktop', 'menuInfoPenyewaanMobile', 'menuRiwayatMobile', 'wrapperKeluarDesktop', 'wrapperKeluarMobile'], false);

        const modalEl = document.getElementById('modalWajibLogin');
        const modalLogin = modalEl ? new bootstrap.Modal(modalEl) : null;
        document.querySelectorAll('.sidebar .nav-link:not(.active), .offcanvas .nav-link:not(.active), a.btn-sewa').forEach(link => {
            const href = link.getAttribute('href') || '';
            if (!href.includes('5.katalog motor.html') && !href.includes('4.dashboard utama.html')) {
                link.addEventListener("click", (e) => {
                    e.preventDefault();
                    modalLogin?.show();
                });
            }
        });
    }

    // 4. Scroll Halus Hero Button
    document.querySelector('.btn-hero-cta')?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('headerUnitPopuler')?.scrollIntoView({ behavior: 'smooth' });
    });
});