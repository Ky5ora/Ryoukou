document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll('.item-motor');
    const unitDisewa = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];

    // 1. Sinkronisasi Status Motor (Tersedia -> Disewa dari LocalStorage)
    const kuotaDisewa = unitDisewa.reduce((acc, u) => {
        if (u.nama) acc[u.nama] = (acc[u.nama] || 0) + 1;
        return acc;
    }, {});

    cards.forEach(item => {
        const nama = item.querySelector('.nama-motor')?.textContent.trim();
        if (nama && kuotaDisewa[nama] > 0) {
            kuotaDisewa[nama]--;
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

    // 2. Sesi Login & Guest Mode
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

    // 3. Pencarian Dinamis & Filter Merek Motor
    let activeMerek = 'beat';
    const inputPencarian = document.getElementById('inputPencarian');

    const renderMerek = (merek) => {
        cards.forEach(motor => {
            motor.style.display = (motor.dataset.merek === merek) ? 'block' : 'none';
        });
    };

    inputPencarian?.addEventListener('keyup', function() {
        const keyword = this.value.trim().toLowerCase();
        if (!keyword) {
            renderMerek(activeMerek);
            return;
        }
        cards.forEach(item => {
            const nama = item.querySelector('.nama-motor').textContent.toLowerCase();
            item.style.display = nama.includes(keyword) ? 'block' : 'none';
        });
    });

    window.filterMerek = function(merek, element) {
        activeMerek = merek;
        document.querySelectorAll('.brand-card').forEach(card => card.classList.remove('active'));
        element.classList.add('active');
        if (inputPencarian) inputPencarian.value = '';
        renderMerek(merek);
    };
});