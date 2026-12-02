document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll('.item-motor');
    const unitDisewa = JSON.parse(localStorage.getItem('ryokou_active_rentals')) || [];

    // Data stok asli seluruh armada (Total = 12 Unit)
    const stokArmada = {
        "Honda BeAT Deluxe Hitam": 3,
        "Honda BeAT Deluxe Hijau": 3,
        "Honda BeAT Street Hitam": 1,
        "Honda BeAT Street Cokelat": 1,
        "Honda Vario 160 Putih": 1,
        "Honda Vario 125 Putih": 1,
        "Honda Scoopy Prestige Remote": 1,
        "Honda CRF 150L": 1
    };

    const totalArmada = Object.values(stokArmada).reduce((sum, jumlah) => sum + jumlah, 0);

    // 1. Hitung unit aktif yang sedang disewa & sinkronisasi status Leaderboard
    const kuotaDisewa = unitDisewa.reduce((acc, u) => {
        if (u.nama) acc[u.nama] = (acc[u.nama] || 0) + 1;
        return acc;
    }, {});

    cards.forEach(item => {
        const nama = item.querySelector('.nama-motor')?.textContent.trim();
        const stokAwal = stokArmada[nama] ?? 1;
        const sedangDisewa = kuotaDisewa[nama] || 0;
        const sisaUnit = stokAwal - sedangDisewa;

        if (nama && sisaUnit <= 0) {
            item.dataset.status = 'disewa';
            const btn = item.querySelector('.action-btn');
            item.querySelector('.leaderboard-thumb img')?.classList.add('opacity-50');

            if (btn) {
                btn.className = 'btn btn-secondary btn-sm action-btn disabled';
                btn.textContent = 'Disewa';
                btn.setAttribute('aria-disabled', 'true');
                btn.removeAttribute('href');
            }
        }
    });

    // Update angka statistik "Unit Ready" (12 dikurangi total unit aktif yang disewa)
    const statReady = document.getElementById('statUnitReady');
    if (statReady) {
        statReady.textContent = Math.max(0, totalArmada - unitDisewa.length);
    }

    // 2. Pencarian Cepat pada Daftar Leaderboard
    const inputPencarian = document.getElementById('inputPencarian');
    inputPencarian?.addEventListener('keyup', () => {
        const keyword = inputPencarian.value.toLowerCase().trim();
        cards.forEach(card => {
            const nama = card.querySelector('.nama-motor')?.textContent.toLowerCase() || '';
            card.style.display = nama.includes(keyword) ? '' : 'none';
        });
    });

    // 3. Sesi Login & Guest Mode
    const namaUser = localStorage.getItem("namaPengguna") || localStorage.getItem("username");
    const toggleEl = (ids, show) => ids.forEach(id => document.getElementById(id)?.classList.toggle('d-none', !show));

    if (namaUser) {
        toggleEl(['guestButtons'], false);
        const profile = document.getElementById('loggedInProfile');
        profile?.classList.remove('d-none');
        profile?.classList.add('d-flex');
        toggleEl([
            'menuInfoPenyewaanDesktop', 'menuRiwayatDesktop',
            'menuInfoPenyewaanMobile', 'menuRiwayatMobile',
            'wrapperKeluarDesktop', 'wrapperKeluarMobile'
        ], true);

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
        toggleEl([
            'loggedInProfile', 'menuInfoPenyewaanDesktop', 'menuRiwayatDesktop',
            'menuInfoPenyewaanMobile', 'menuRiwayatMobile',
            'wrapperKeluarDesktop', 'wrapperKeluarMobile'
        ], false);

        const modalEl = document.getElementById('modalWajibLogin');
        const modalLogin = modalEl ? new bootstrap.Modal(modalEl) : null;
        document.querySelectorAll('.sidebar .nav-link:not(.active), .offcanvas .nav-link:not(.active), a.btn-sewa, a.trip-rec-card').forEach(link => {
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