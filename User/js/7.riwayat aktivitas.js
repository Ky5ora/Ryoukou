document.addEventListener("DOMContentLoaded", function() {
    
    // 1. Sinkronisasi Ikon Notifikasi di Topbar
    const iconNotifImg = document.getElementById("iconNotifImg");
    const statusNotifBaru = localStorage.getItem("adaNotifikasiBaru");
    if (iconNotifImg) {
        if (statusNotifBaru === "true") {
            iconNotifImg.src = "../assets/icon-notif-merah.svg";
        } else {
            iconNotifImg.src = "../assets/icon-notif.svg";
        }
    }

    // 2. Fungsi Logout
    const handleLogout = function(e) {
        e.preventDefault();
        localStorage.removeItem("namaPengguna");
        localStorage.removeItem("username");
        localStorage.removeItem("adaNotifikasiBaru");
        window.location.href = "0.halaman login.html";
    };

    const btnKeluarDesktop = document.getElementById("btnKeluarDesktop");
    const btnKeluarMobile = document.getElementById("btnKeluarMobile");
    if (btnKeluarDesktop) btnKeluarDesktop.addEventListener("click", handleLogout);
    if (btnKeluarMobile) btnKeluarMobile.addEventListener("click", handleLogout);

    // =========================================================================
    // 3. SISTEM RENDER RIWAYAT AKTIVITAS DARI LOCALSTORAGE
    // =========================================================================
    const containerRiwayat = document.getElementById('containerRiwayatDinamis');
    
    function muatRiwayatAktivitas() {
        const riwayatList = JSON.parse(localStorage.getItem('ryokou_riwayat_aktivitas')) || [];

        if (riwayatList.length === 0) {
            // Tampilan jika belum ada riwayat (Kosong)
            containerRiwayat.className = "card card-content-empty p-4 d-flex align-items-center justify-content-center text-center";
            containerRiwayat.innerHTML = `
                <div>
                    <div class="text-muted mb-2" style="font-size: 2.5rem;">📂</div>
                    <h6 class="fw-bold text-dark">Belum Ada Riwayat Aktivitas</h6>
                    <p class="text-muted small mb-0">Riwayat penyewaan dan pengembalian motor akan otomatis muncul di sini setelah kamu menyelesaikan masa sewa.</p>
                </div>
            `;
        } else {
            // Tampilan jika ada data riwayat
            containerRiwayat.className = "row g-4";
            let htmlContent = "";

            riwayatList.forEach((item, index) => {
                let totalBiaya = (item.durasiHari || 1) * (item.hargaPerHari || 83000);

                htmlContent += `
                    <div class="col-xl-6 item-riwayat">
                        <div class="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                            <div class="badge text-white py-2 rounded-3 mb-3 fw-semibold w-100 text-center" style="font-size: 0.8rem; background-color: #64748B;">
                                ${item.statusRiwayat || "Selesai (Dikembalikan)"}
                            </div>

                            <div class="row align-items-center">
                                <div class="col-md-5 text-center position-relative mb-3 mb-md-0 border-end pe-md-3">
                                    <img src="${item.logo || '../assets/B.Beat Logo.png'}" alt="Logo" height="20" class="position-absolute top-0 start-0 d-none d-md-block">
                                    <img src="${item.img || '../assets/3.BeAT Deluxe.png'}" class="img-fluid my-3" style="max-height: 120px;" alt="Motor">
                                    <h6 class="fw-bold text-dark mb-0 nama-motor">${item.nama || 'Honda BeAT Deluxe'}</h6>
                                </div>

                                <div class="col-md-7 ps-md-3 small">
                                    <div class="d-flex justify-content-between mb-2">
                                        <span class="text-muted">No. Transaksi:</span>
                                        <strong class="text-dark">${item.noTransaksi || '#RYK-2026-0000'}</strong>
                                    </div>
                                    <div class="d-flex justify-content-between mb-2">
                                        <span class="text-muted">Plat Nomor:</span>
                                        <strong class="text-dark">${item.plat || 'AB 1234 XY'}</strong>
                                    </div>
                                    <div class="d-flex justify-content-between mb-2">
                                        <span class="text-muted">Durasi Sewa:</span>
                                        <strong class="text-dark">${item.durasiHari || 1} Hari</strong>
                                    </div>
                                    <div class="d-flex justify-content-between mb-2">
                                        <span class="text-muted">Tanggal Selesai:</span>
                                        <strong class="text-dark">${item.tanggalSelesaiSewa || 'Hari Ini'}</strong>
                                    </div>
                                    <div class="d-flex justify-content-between border-top pt-2 mt-2">
                                        <span class="text-muted">Total Pembayaran:</span>
                                        <strong style="color: #104652;">Rp ${totalBiaya.toLocaleString('id-ID')}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            containerRiwayat.innerHTML = htmlContent;
        }
    }

    muatRiwayatAktivitas();

    // 4. Pencarian Dinamis Riwayat
    const inputPencarian = document.getElementById('inputPencarian');
    if (inputPencarian) {
        inputPencarian.addEventListener('keyup', function() {
            let keyword = this.value.toLowerCase();
            let daftarItem = document.querySelectorAll('.item-riwayat');

            daftarItem.forEach(function(item) {
                let namaMotor = item.querySelector('.nama-motor').textContent.toLowerCase();
                if (namaMotor.includes(keyword)) {
                    item.style.display = ""; 
                } else {
                    item.style.display = "none"; 
                }
            });
        });
    }
});