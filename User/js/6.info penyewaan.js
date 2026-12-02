document.addEventListener("DOMContentLoaded", () => {
    // 1. Sesi Login & Topbar
    const namaUser = localStorage.getItem("namaPengguna") || localStorage.getItem("username");
    const guestButtons = document.getElementById("guestButtons");
    const loggedInProfile = document.getElementById("loggedInProfile");

    if (namaUser) {
        guestButtons?.classList.add("d-none");
        loggedInProfile?.classList.remove("d-none");
        loggedInProfile?.classList.add("d-flex");
    } else {
        guestButtons?.classList.remove("d-none");
        loggedInProfile?.classList.add("d-none");
    }

    const iconNotifImg = document.getElementById("iconNotifImg");
    if (iconNotifImg && localStorage.getItem("adaNotifikasiBaru") === "true") {
        iconNotifImg.src = "../assets/icon-notif-merah.svg";
    }

    const handleLogout = (e) => {
        e.preventDefault();
        ["namaPengguna", "username", "adaNotifikasiBaru"].forEach(k => localStorage.removeItem(k));
        window.location.href = "0.halaman login.html";
    };
    document.getElementById("btnKeluarDesktop")?.addEventListener("click", handleLogout);
    document.getElementById("btnKeluarMobile")?.addEventListener("click", handleLogout);

    // 2. Pencarian Dinamis
    document.getElementById("inputPencarian")?.addEventListener("keyup", function() {
        const keyword = this.value.toLowerCase();
        document.querySelectorAll("#containerUnitDisewa .item-motor").forEach(item => {
            const nama = item.querySelector(".nama-motor")?.textContent.toLowerCase() || "";
            item.style.display = nama.includes(keyword) ? "" : "none";
        });
    });

    // 3. Master Data 6 Produk Motor
    const KATALOG_MOTOR = [
        { nama: "Honda Vario 125 Street", keys: ["vario 125 street", "vario street"], harga: 105000, img: "../assets/4.Vario 125 Street.png", logo: "../assets/B.Vario Logo.png" },
        { nama: "Honda BeAT Deluxe Street", keys: ["beat deluxe street", "beat street"], harga: 85000, img: "../assets/3.BeAT Deluxe Street.png", logo: "../assets/B.Beat Logo.png" },
        { nama: "Honda Vario 125", keys: ["vario 125", "vario"], harga: 100000, img: "../assets/4.Vario 125.png", logo: "../assets/B.Vario Logo.png" },
        { nama: "Honda Scoopy Prestige", keys: ["scoopy prestige", "scoopy"], harga: 95000, img: "../assets/5.Scoopy Prestige.png", logo: "../assets/B.Scoopy Logo.png" },
        { nama: "Honda CRF 150L", keys: ["crf 150l", "crf"], harga: 150000, img: "../assets/6.CRF 150L.png", logo: "../assets/B.CRF Logo.png" },
        { nama: "Honda BeAT Deluxe", keys: ["beat deluxe", "beat"], harga: 83000, img: "../assets/3.BeAT Deluxe.png", logo: "../assets/B.Beat Logo.png" }
    ];

    const getInfoMotor = (nama = "") => {
        const n = nama.toLowerCase();
        return KATALOG_MOTOR.find(m => m.keys.some(k => n.includes(k))) || KATALOG_MOTOR[5];
    };

    const bebaskanUnitKatalog = (namaMotor) => {
        const unitDisewa = JSON.parse(localStorage.getItem("ryokou_active_rentals")) || [];
        const idx = unitDisewa.findIndex(u => u.nama === namaMotor);
        if (idx !== -1) {
            unitDisewa.splice(idx, 1);
            localStorage.setItem("ryokou_active_rentals", JSON.stringify(unitDisewa));
        }
    };

    const getListPenyewaan = () => {
        const raw = JSON.parse(localStorage.getItem("ryokou_penyewaan_aktif"));
        if (!raw) return [];
        return Array.isArray(raw) ? raw : [raw];
    };

    const simpanListPenyewaan = (list) => {
        if (list.length > 0) {
            localStorage.setItem("ryokou_penyewaan_aktif", JSON.stringify(list));
        } else {
            localStorage.removeItem("ryokou_penyewaan_aktif");
        }
    };

    // 4. Render Semua Card Penyewaan (Pending / Verifikasi 10 Detik / Sewa Aktif Real-Time)
    const container = document.getElementById("containerUnitDisewa");
    let listSewa = getListPenyewaan();
    let intervalRealtime = null;
    let indexPerpanjangAktif = 0;

    function renderSemuaPenyewaan() {
        if (!container) return;
        listSewa = getListPenyewaan();
        if (listSewa.length === 0) return; // Biarkan empty state bawaan HTML tampil

        container.innerHTML = listSewa.map((item, idx) => {
            const info = getInfoMotor(item.motor);
            const durasi = Number(item.durasi) || 1;
            const hargaPerHari = Number(item.hargaPerHari) || info.harga;
            const totalBiaya = durasi * hargaPerHari;
            const imgMotor = item.foto || info.img;
            const logoMotor = item.logo || info.logo;

            // KONDISI A: BELUM DIBAYAR
            if (item.status && item.status.toLowerCase().includes("pending")) {
                return `
                    <div class="col-xl-6 item-motor">
                        <div class="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white h-100">
                            <div class="badge bg-warning text-dark py-2 rounded-3 mb-3 fw-semibold w-100 text-center" style="font-size: 0.8rem;">
                                Belum Dibayar (Menunggu Pembayaran)
                            </div>
                            <div class="row align-items-center">
                                <div class="col-md-5 text-center position-relative mb-3 mb-md-0 border-end-md pe-md-3">
                                    <img src="${logoMotor}" alt="Logo" height="20" class="position-absolute top-0 start-0 d-none d-md-block">
                                    <img src="${imgMotor}" class="img-fluid my-3" style="max-height: 130px;" alt="Motor">
                                    <h6 class="fw-bold text-dark mb-0 nama-motor">${item.motor}</h6>
                                </div>
                                <div class="col-md-7 ps-md-3">
                                    <div class="row g-2 text-center small mb-3 border-top border-bottom py-2" style="font-size: 0.75rem;">
                                        <div class="col-6">
                                            <span class="text-muted d-block">No. Transaksi</span>
                                            <strong class="text-dark">${item.idTransaksi || "RYK-PENDING"}</strong>
                                            <span class="text-muted d-block mt-1">Total Tagihan</span>
                                            <strong style="color: #104652;">Rp ${totalBiaya.toLocaleString("id-ID")}</strong>
                                        </div>
                                        <div class="col-6">
                                            <span class="text-muted d-block">Durasi Sewa</span>
                                            <strong class="text-dark">${durasi} Hari</strong>
                                            <span class="text-muted d-block mt-1">Status</span>
                                            <strong class="text-warning">Belum Dibayar</strong>
                                        </div>
                                    </div>
                                    <p class="text-muted text-center mb-3" style="font-size: 0.74rem;">
                                        Selesaikan pembayaran atau batalkan pesanan melalui halaman detail pembayaran.
                                    </p>
                                    <div class="d-grid">
                                        <button type="button" class="btn btn-sm text-white rounded-pill fw-semibold py-2 btn-cek-detail" data-idx="${idx}" style="background-color: #104652;">
                                            Cek Detail Pembayaran →
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }

            // KONDISI B: PROSES VERIFIKASI 10 DETIK
            if (item.sedangVerifikasi) {
                return `
                    <div class="col-xl-6 item-motor">
                        <div class="card border-0 shadow-sm rounded-4 p-4 p-md-5 text-center bg-white h-100 d-flex flex-column justify-content-center">
                            <div class="spinner-border mx-auto mb-3" role="status" style="color: #104652; width: 2.8rem; height: 2.8rem;"></div>
                            <h6 class="fw-bold text-dark">Memverifikasi Pembayaran...</h6>
                            <p class="text-muted small mb-2">Menyiapkan unit <strong>${item.motor}</strong> dan mengaktifkan timer sewa.</p>
                            <div class="badge bg-warning text-dark mx-auto px-3 py-2 rounded-pill fw-semibold countdown-verif" data-idx="${idx}">Aktif dalam 10 detik...</div>
                        </div>
                    </div>
                `;
            }

            // KONDISI C: SEWA AKTIF DENGAN TIMER REAL-TIME
            if (!item.waktuAkhirSewa) {
                item.waktuAkhirSewa = Date.now() + durasi * 86400000;
                simpanListPenyewaan(listSewa);
            }
            const jamMulaiStr = new Date(item.waktuAktifMulai || Date.now()).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";

            return `
                <div class="col-xl-6 item-motor">
                    <div class="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white h-100">
                        <div class="badge text-white py-2 rounded-3 mb-3 fw-semibold w-100 text-center" style="font-size: 0.8rem; background-color: #0E8388;">
                            Sewa Aktif (Sedang Berjalan)
                        </div>
                        <div class="row align-items-center">
                            <div class="col-md-5 text-center position-relative mb-3 mb-md-0 border-end-md pe-md-3">
                                <img src="${logoMotor}" alt="Logo" height="20" class="position-absolute top-0 start-0 d-none d-md-block">
                                <img src="${imgMotor}" class="img-fluid my-3" style="max-height: 130px;" alt="Motor">
                                <h6 class="fw-bold text-dark mb-1 nama-motor">${item.motor}</h6>
                                <span class="badge bg-light text-dark border">${item.platNomor || "N 4521 AB"}</span>
                            </div>
                            <div class="col-md-7 ps-md-3">
                                <div class="row g-2 text-center small mb-3 border-top border-bottom py-2" style="font-size: 0.75rem;">
                                    <div class="col-6">
                                        <span class="text-muted d-block">Mulai Sewa</span>
                                        <strong class="text-dark">Hari Ini</strong>
                                        <span class="text-muted d-block mt-1">Jam Mulai</span>
                                        <strong class="text-dark">${jamMulaiStr}</strong>
                                    </div>
                                    <div class="col-6">
                                        <span class="text-muted d-block">Durasi Sewa</span>
                                        <strong class="text-dark">${durasi} Hari</strong>
                                        <span class="text-muted d-block mt-1">Status</span>
                                        <strong class="text-success">Aktif</strong>
                                    </div>
                                </div>
                                <div class="text-center fw-bold small text-dark mb-3">
                                    Sisa Waktu: <span class="text-danger timer-realtime" data-akhir="${item.waktuAkhirSewa}">Memuat...</span>
                                </div>
                                <div class="d-flex gap-2 mb-2">
                                    <button class="btn btn-sm text-white w-50 rounded-pill fw-semibold btn-rincian" data-idx="${idx}" style="background-color: #104652;" data-bs-toggle="modal" data-bs-target="#modalRincian">Rincian</button>
                                    <button class="btn btn-sm btn-outline-secondary w-50 rounded-pill fw-semibold btn-perpanjang" data-idx="${idx}" data-bs-toggle="modal" data-bs-target="#modalPerpanjang">Perpanjang</button>
                                </div>
                                <div class="d-grid">
                                    <button class="btn btn-sm btn-outline-danger rounded-pill fw-semibold py-1 btn-kembalikan" data-idx="${idx}">Kembalikan Motor</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join("");

        jalankanVerifikasiJikaAda();
        mulaiTimerRealtime();
    }

    function jalankanVerifikasiJikaAda() {
        const badgeVerif = document.querySelectorAll(".countdown-verif");
        if (badgeVerif.length === 0) return;

        let sisa = 10;
        const timerVerif = setInterval(() => {
            sisa--;
            badgeVerif.forEach(el => el.textContent = `Aktif dalam ${sisa} detik...`);
            if (sisa <= 0) {
                clearInterval(timerVerif);
                listSewa = getListPenyewaan().map(item => {
                    if (item.sedangVerifikasi) {
                        const durasi = Number(item.durasi) || 1;
                        return {
                            ...item,
                            sedangVerifikasi: false,
                            waktuAktifMulai: Date.now(),
                            waktuAkhirSewa: Date.now() + durasi * 86400000
                        };
                    }
                    return item;
                });
                simpanListPenyewaan(listSewa);
                renderSemuaPenyewaan();
            }
        }, 1000);
    }

    function mulaiTimerRealtime() {
        if (intervalRealtime) clearInterval(intervalRealtime);
        const updateAllClocks = () => {
            document.querySelectorAll(".timer-realtime").forEach(el => {
                const akhir = Number(el.dataset.akhir) || Date.now();
                const totalDetik = Math.floor(Math.max(0, akhir - Date.now()) / 1000);
                const hari = Math.floor(totalDetik / 86400);
                const jam = Math.floor((totalDetik % 86400) / 3600);
                const menit = Math.floor((totalDetik % 3600) / 60);
                const detik = totalDetik % 60;
                el.textContent = `${hari} Hari, ${jam} Jam, ${menit} Menit, ${detik} Detik`;
            });
        };
        updateAllClocks();
        intervalRealtime = setInterval(updateAllClocks, 1000);
    }

    renderSemuaPenyewaan();

    // 5. Event Klik Card (Cek Detail Bayar, Rincian, Perpanjang, Kembalikan Motor)
    const inputHari = document.getElementById("inputJumlahHari");
    const loadingEl = document.getElementById("loadingKalkulasi");

    const updateKalkulasiPerpanjang = (hariTambahan) => {
        const item = listSewa[indexPerpanjangAktif];
        if (!item) return;
        const info = getInfoMotor(item.motor);
        loadingEl?.classList.remove("d-none");
        loadingEl?.classList.add("d-flex");

        setTimeout(() => {
            const biaya = hariTambahan * (Number(item.hargaPerHari) || info.harga);
            const batasLama = new Date(item.waktuAkhirSewa || Date.now());
            const batasBaru = new Date(batasLama.getTime() + hariTambahan * 86400000);
            const fmt = { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" };

            document.getElementById("teksBatasLama").textContent = batasLama.toLocaleDateString("id-ID", fmt);
            document.getElementById("teksBatasBaru").textContent = batasBaru.toLocaleDateString("id-ID", fmt);
            document.getElementById("teksTotalBiaya").textContent = "Rp " + biaya.toLocaleString("id-ID");

            loadingEl?.classList.add("d-none");
            loadingEl?.classList.remove("d-flex");
        }, 200);
    };

    document.addEventListener("click", (e) => {
        // Cek Detail Pembayaran (Belum Dibayar)
        const btnDetail = e.target.closest(".btn-cek-detail");
        if (btnDetail) {
            const item = listSewa[Number(btnDetail.dataset.idx)];
            if (item) {
                localStorage.setItem("ryokou_draft_pesanan", JSON.stringify({ ...item, dariPending: true }));
                window.location.href = "9.pembayaran rental motor.html";
            }
            return;
        }

        // Modal Rincian
        const btnRincian = e.target.closest(".btn-rincian");
        if (btnRincian) {
            const item = listSewa[Number(btnRincian.dataset.idx)];
            if (item) {
                const info = getInfoMotor(item.motor);
                const durasi = Number(item.durasi) || 1;
                const total = durasi * (Number(item.hargaPerHari) || info.harga);
                document.getElementById("namaMotorRincian").textContent = item.motor;
                document.getElementById("imgModalRincian").src = item.foto || info.img;
                document.getElementById("transaksiModalRincian").textContent = item.idTransaksi || "#RYK-000000";
                document.getElementById("platMotorRincian").textContent = item.platNomor || "N 4521 AB";
                document.getElementById("durasiModalRincian").textContent = `${durasi} Hari`;
                document.getElementById("totalModalRincian").textContent = "Rp " + total.toLocaleString("id-ID");
            }
            return;
        }

        // Modal Perpanjang
        const btnPerpanjang = e.target.closest(".btn-perpanjang");
        if (btnPerpanjang && inputHari) {
            indexPerpanjangAktif = Number(btnPerpanjang.dataset.idx);
            const item = listSewa[indexPerpanjangAktif];
            if (item) {
                document.getElementById("namaMotorPerpanjang").textContent = item.motor;
                inputHari.value = 1;
                updateKalkulasiPerpanjang(1);
            }
            return;
        }

        // Kembalikan Motor -> Pulihkan Status Unit & Pindah ke Riwayat
        const btnKembali = e.target.closest(".btn-kembalikan");
        if (btnKembali) {
            const idx = Number(btnKembali.dataset.idx);
            const item = listSewa[idx];
            if (!item || !confirm(`Yakin ingin mengembalikan unit ${item.motor} sekarang?`)) return;

            if (intervalRealtime) clearInterval(intervalRealtime);
            container.innerHTML = `
                <div class="col-12">
                    <div class="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                        <div class="spinner-border mx-auto mb-3" role="status" style="color: #104652; width: 3rem; height: 3rem;"></div>
                        <h5 class="fw-bold text-dark">Memproses Pengembalian Unit...</h5>
                        <p class="text-muted small mb-0">Tim Ryokou sedang memverifikasi kondisi ${item.motor}. Mohon tunggu sebentar...</p>
                    </div>
                </div>
            `;

            setTimeout(() => {
                const info = getInfoMotor(item.motor);
                const riwayat = JSON.parse(localStorage.getItem("ryokou_riwayat_aktivitas")) || [];
                riwayat.unshift({
                    nama: item.motor,
                    img: item.foto || info.img,
                    plat: item.platNomor || "N 4521 AB",
                    noTransaksi: item.idTransaksi || "RYK-SELESAI",
                    durasiHari: item.durasi || 1,
                    hargaPerHari: item.hargaPerHari || info.harga,
                    statusRiwayat: "Selesai (Dikembalikan)",
                    tanggalSelesaiSewa: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
                });

                localStorage.setItem("ryokou_riwayat_aktivitas", JSON.stringify(riwayat));
                bebaskanUnitKatalog(item.motor);
                listSewa.splice(idx, 1);
                simpanListPenyewaan(listSewa);
                window.location.href = "7.riwayat aktivitas.html";
            }, 10000);
        }
    });

    // 6. Kontrol Plus/Minus & Konfirmasi Perpanjang
    document.getElementById("btnMinus")?.addEventListener("click", () => {
        const val = Math.max(1, (parseInt(inputHari.value) || 1) - 1);
        inputHari.value = val;
        updateKalkulasiPerpanjang(val);
    });
    document.getElementById("btnPlus")?.addEventListener("click", () => {
        const val = Math.min(30, (parseInt(inputHari.value) || 1) + 1);
        inputHari.value = val;
        updateKalkulasiPerpanjang(val);
    });
    inputHari?.addEventListener("input", function() {
        const val = Math.min(30, Math.max(1, parseInt(this.value.replace(/[^0-9]/g, "")) || 1));
        this.value = val;
        updateKalkulasiPerpanjang(val);
    });

    document.getElementById("btnBukaKonfirmasi")?.addEventListener("click", () => {
        const item = listSewa[indexPerpanjangAktif];
        const hari = parseInt(inputHari.value) || 1;
        document.getElementById("konfirmasiNamaMotor").textContent = item?.motor || "Unit Motor";
        document.getElementById("konfirmasiJumlahHari").textContent = `${hari} Hari`;
        document.getElementById("konfirmasiTotalBiaya").textContent = document.getElementById("teksTotalBiaya").textContent;

        bootstrap.Modal.getInstance(document.getElementById("modalPerpanjang"))?.hide();
        new bootstrap.Modal(document.getElementById("modalKonfirmasiFinal")).show();
    });

    document.getElementById("btnEksekusiPerpanjang")?.addEventListener("click", () => {
        const item = listSewa[indexPerpanjangAktif];
        if (item) {
            const tambahan = parseInt(inputHari.value) || 1;
            item.durasi = (Number(item.durasi) || 1) + tambahan;
            item.waktuAkhirSewa = (item.waktuAkhirSewa || Date.now()) + tambahan * 86400000;
            simpanListPenyewaan(listSewa);
        }
        bootstrap.Modal.getInstance(document.getElementById("modalKonfirmasiFinal"))?.hide();
        renderSemuaPenyewaan();
    });
});