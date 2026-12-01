document.addEventListener("DOMContentLoaded", function() {
    
    // 1. Sinkronisasi Sesi & Navbar
    let namaUser = localStorage.getItem("namaPengguna") || localStorage.getItem("username");
    let guestButtons = document.getElementById("guestButtons");
    let loggedInProfile = document.getElementById("loggedInProfile");

    if (namaUser) {
        if (guestButtons) guestButtons.classList.add("d-none");
        if (loggedInProfile) {
            loggedInProfile.classList.remove("d-none");
            loggedInProfile.classList.add("d-flex");
        }
    } else {
        if (guestButtons) guestButtons.classList.remove("d-none");
        if (loggedInProfile) loggedInProfile.classList.add("d-none");
    }

    // --- DINAMIS IKON NOTIFIKASI ---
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

    // 3. Pencarian Dinamis
    const inputPencarian = document.getElementById('inputPencarian');
    if (inputPencarian) {
        inputPencarian.addEventListener('keyup', function() {
            let keyword = this.value.toLowerCase();
            let daftarItem = document.querySelectorAll('.item-motor');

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

    // =========================================================================
    // 4. SISTEM INTEGRASI SEWA AKTIF & TIMER 10 DETIK PROSES PEMBELI
    // =========================================================================
    const containerUnitDisewa = document.getElementById('containerUnitDisewa');
    
    // Cek apakah ada data pembayaran baru dari halaman pembayaran
    let draftBayar = JSON.parse(localStorage.getItem('ryokou_draft_pesanan'));
    let activeSewa = JSON.parse(localStorage.getItem('ryokou_sewa_aktif'));

    if (draftBayar && !activeSewa) {
        // Buat Plat Nomor & No Transaksi Random
        const hurufPlat = ["AB", "B", "L", "N", "S", "D"];
        const randomHuruf = hurufPlat[Math.floor(Math.random() * hurufPlat.length)];
        const randomAngkaPlat = Math.floor(1000 + Math.random() * 9000);
        const generatedPlat = `${randomHuruf} ${randomAngkaPlat} XY`;

        const randomNoTransaksi = "#RYK-2026-" + Math.floor(1000 + Math.random() * 9000);

        activeSewa = {
            nama: draftBayar.motor || "Honda BeAT Deluxe",
            img: draftBayar.motor && draftBayar.motor.includes("Vario") ? "../assets/4.Vario 125.png" : "../assets/3.BeAT Deluxe.png",
            logo: draftBayar.motor && draftBayar.motor.includes("Vario") ? "../assets/B.Vario Logo.png" : "../assets/B.Beat Logo.png",
            durasiHari: draftBayar.durasi || 1,
            hargaPerHari: draftBayar.hargaPerHari || 83000,
            plat: generatedPlat,
            noTransaksi: randomNoTransaksi,
            waktuMulai: new Date().getTime(),
            statusProses: true // Menandakan sedang dalam waktu proses 10 detik pertama
        };

        localStorage.setItem('ryokou_sewa_aktif', JSON.stringify(activeSewa));
        localStorage.removeItem('ryokou_draft_pesanan');
    }

    // Fungsi untuk merender ulang tampilan unit disewa
    function renderUnitDisewa() {
        if (!activeSewa) {
            // Jika tidak ada sewa aktif, biarkan tampilan kosong default dari HTML
            return;
        }

        if (activeSewa.statusProses) {
            // Tampilan saat masih dalam waktu proses 10 detik pertama di tangan pembeli
            containerUnitDisewa.innerHTML = `
                <div class="col-12">
                    <div class="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                        <div class="spinner-border text-teal mx-auto mb-3" role="status" style="color: #104652; width: 3rem; height: 3rem;"></div>
                        <h5 class="fw-bold text-dark">Memproses Unit Sewa Anda...</h5>
                        <p class="text-muted small mb-2">Mohon tunggu sebentar, sistem sedang menyiapkan unit ${activeSewa.nama} dan mencatat transaksi.</p>
                        <div class="badge bg-warning text-dark mx-auto px-3 py-2 rounded-pill fw-semibold" id="countdownProses">Menyiapkan dalam 10 detik...</div>
                    </div>
                </div>
            `;

            // Hitung mundur 10 detik proses awal
            let sisaDetik = 10;
            let timerProses = setInterval(() => {
                sisaDetik--;
                const elCount = document.getElementById('countdownProses');
                if (elCount) {
                    elCount.textContent = `Menyiapkan dalam ${sisaDetik} detik...`;
                }
                if (sisaDetik <= 0) {
                    clearInterval(timerProses);
                    activeSewa.statusProses = false; // Proses selesai, waktu sewa resmi berjalan
                    localStorage.setItem('ryokou_sewa_aktif', JSON.stringify(activeSewa));
                    renderUnitDisewa();
                }
            }, 1000);

        } else {
            // Tampilan Sewa Aktif Normal Lengkap dengan Tombol Kembalikan Motor
            let totalBiaya = activeSewa.durasiHari * activeSewa.hargaPerHari;

            containerUnitDisewa.innerHTML = `
                <div class="col-xl-6 item-motor" data-plat="${activeSewa.plat}" data-harga="${activeSewa.hargaPerHari}">
                    <div class="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white h-100">
                        <div class="badge text-white py-2 rounded-3 mb-3 fw-semibold w-100 text-center" style="font-size: 0.8rem; background-color: #0E8388;">
                            Sewa Aktif (Sedang Berjalan)
                        </div>

                        <div class="row align-items-center">
                            <div class="col-md-5 text-center position-relative mb-3 mb-md-0 border-end-md pe-md-3">
                                <img src="${activeSewa.logo}" alt="Logo" height="20" class="position-absolute top-0 start-0 d-none d-md-block">
                                <img src="${activeSewa.img}" class="img-fluid my-3" style="max-height: 130px;" alt="Motor">
                                <h6 class="fw-bold text-dark mb-0 nama-motor">${activeSewa.nama}</h6>
                            </div>

                            <div class="col-md-7 ps-md-3">
                                <div class="row g-2 text-center small mb-3 border-top border-bottom py-2" style="font-size: 0.75rem;">
                                    <div class="col-6">
                                        <span class="text-muted d-block">Tanggal Mulai</span>
                                        <strong class="text-dark">Hari Ini</strong>
                                        <span class="text-muted d-block mt-1">Jam</span>
                                        <strong class="text-dark">Baru Saja</strong>
                                    </div>
                                    <div class="col-6">
                                        <span class="text-muted d-block">Durasi Sewa</span>
                                        <strong class="text-dark">${activeSewa.durasiHari} Hari</strong>
                                        <span class="text-muted d-block mt-1">Status</span>
                                        <strong class="text-success">Aktif</strong>
                                    </div>
                                </div>

                                <div class="text-center fw-bold small text-dark mb-3">
                                    Sisa Waktu: <span class="text-danger" id="timerSisaWaktu">Menghitung waktu...</span>
                                </div>

                                <div class="d-flex gap-2 mb-2">
                                    <button class="btn btn-sm text-white w-50 rounded-pill fw-semibold" style="background-color: #104652;" data-bs-toggle="modal" data-bs-target="#modalRincian">Rincian</button>
                                    <button class="btn btn-sm btn-outline-secondary w-50 rounded-pill fw-semibold" data-bs-toggle="modal" data-bs-target="#modalPerpanjang">Perpanjang</button>
                                </div>
                                <div class="d-grid">
                                    <button class="btn btn-sm btn-outline-danger rounded-pill fw-semibold py-1" id="btnKembalikanMotor">Kembalikan Motor</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            mulaiHitungMundurWaktu(activeSewa.durasiHari);
        }
    }

    renderUnitDisewa();

    // Fungsi Timer Hitung Mundur Sisa Waktu Otomatis
    function mulaiHitungMundurWaktu(durasiHari) {
        let totalDetik = durasiHari * 24 * 60 * 60;
        
        setInterval(() => {
            if (totalDetik > 0) totalDetik--;
            
            let hari = Math.floor(totalDetik / (3600 * 24));
            let jam = Math.floor((totalDetik % (3600 * 24)) / 3600);
            let menit = Math.floor((totalDetik % 3600) / 60);

            const elTimer = document.getElementById('timerSisaWaktu');
            if (elTimer) {
                elTimer.textContent = `${hari} Hari, ${jam} Jam, ${menit} Menit`;
            }
        }, 1000);
    }

    // =========================================================================
    // 5. LOGIKA PENGEMBALIAN MOTOR (Animasi 10 Detik Tanpa Angka & Pindah ke Riwayat)
    // =========================================================================
    document.addEventListener('click', function(e) {
        if (e.target && e.target.id === 'btnKembalikanMotor') {
            const konfirmasiKembali = confirm("Apakah kamu yakin ingin mengembalikan unit motor ini lebih awal, Kyuu?");
            if (konfirmasiKembali) {
                // Tampilkan animasi proses pengembalian selama 10 detik tanpa teks angka
                containerUnitDisewa.innerHTML = `
                    <div class="col-12">
                        <div class="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                            <div class="spinner-border text-teal mx-auto mb-3" role="status" style="color: #104652; width: 3rem; height: 3rem;"></div>
                            <h5 class="fw-bold text-dark">Memproses Pengembalian Unit...</h5>
                            <p class="text-muted small mb-0">Tim Ryokou sedang memverifikasi kondisi motor di lokasi pertemuan. Mohon tunggu sebentar...</p>
                        </div>
                    </div>
                `;

                // Jeda 10 detik otomatis, lalu pindahkan ke Riwayat Aktivitas
                setTimeout(() => {
                    let activeDataSewa = JSON.parse(localStorage.getItem('ryokou_sewa_aktif'));
                    
                    if (activeDataSewa) {
                        let riwayatList = JSON.parse(localStorage.getItem('ryokou_riwayat_aktivitas')) || [];
                        
                        activeDataSewa.statusRiwayat = "Selesai (Dikembalikan)";
                        activeDataSewa.tanggalSelesaiSewa = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
                        
                        riwayatList.unshift(activeDataSewa);
                        
                        localStorage.setItem('ryokou_riwayat_aktivitas', JSON.stringify(riwayatList));
                        localStorage.removeItem('ryokou_sewa_aktif');
                    }

                    alert("Unit motor berhasil dikonfirmasi kembali! Data sewa dipindahkan ke Riwayat Aktivitas.");
                    window.location.href = '7.riwayat aktivitas.html';
                }, 10000); // Tepat 10 detik
            }
        }
    });

    // =========================================================================
    // 6. LOGIKA MODAL RINCIAN & PERPANJANG
    // =========================================================================
    document.addEventListener('click', function(e) {
        if (e.target && e.target.getAttribute('data-bs-target') === '#modalRincian') {
            if (activeSewa) {
                document.getElementById('namaMotorRincian').textContent = activeSewa.nama;
                document.getElementById('imgModalRincian').src = activeSewa.img;
                document.getElementById('transaksiModalRincian').textContent = activeSewa.noTransaksi;
                document.getElementById('platMotorRincian').textContent = activeSewa.plat;
                document.getElementById('durasiModalRincian').textContent = activeSewa.durasiHari + " Hari";
                document.getElementById('totalModalRincian').textContent = "Rp " + (activeSewa.durasiHari * activeSewa.hargaPerHari).toLocaleString('id-ID');
            }
        }
    });

    // Kalkulasi Biaya Perpanjangan
    const inputHari = document.getElementById('inputJumlahHari');
    const loadingEl = document.getElementById('loadingKalkulasi');

    function tampilkanLoading(status) {
        if (!loadingEl) return;
        if (status) {
            loadingEl.classList.remove('d-none');
            loadingEl.classList.add('d-flex');
        } else {
            loadingEl.classList.remove('d-flex');
            loadingEl.classList.add('d-none');
        }
    }

    function eksekusiKalkulasiFinal(jumlahHari) {
        tampilkanLoading(true);

        setTimeout(() => {
            let hargaHarian = activeSewa ? activeSewa.hargaPerHari : 83000;
            let totalBiaya = jumlahHari * hargaHarian;
            
            document.getElementById('teksTotalBiaya').textContent = "Rp " + totalBiaya.toLocaleString('id-ID');

            let tanggalDasar = new Date();
            tanggalDasar.setDate(tanggalDasar.getDate() + parseInt(jumlahHari));
            let options = { day: 'numeric', month: 'short', year: 'numeric' };
            document.getElementById('teksBatasBaru').textContent = tanggalDasar.toLocaleDateString('id-ID', options);

            tampilkanLoading(false);
        }, 350);
    }

    if(inputHari) {
        inputHari.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
            let val = parseInt(this.value);
            if (val > 30) { this.value = 30; val = 30; }
            if (val < 1 || this.value === "") { val = 1; }
            eksekusiKalkulasiFinal(val);
        });
    }

    const btnBukaKonfirmasi = document.getElementById('btnBukaKonfirmasi');
    if(btnBukaKonfirmasi) {
        btnBukaKonfirmasi.addEventListener('click', () => {
            let jumlahHari = inputHari.value;
            let totalBiayaStr = document.getElementById('teksTotalBiaya').textContent;

            document.getElementById('konfirmasiNamaMotor').textContent = activeSewa ? activeSewa.nama : "Honda BeAT Deluxe";
            document.getElementById('konfirmasiJumlahHari').textContent = jumlahHari + " Hari";
            document.getElementById('konfirmasiTotalBiaya').textContent = totalBiayaStr;

            let modalPerpanjangInstance = bootstrap.Modal.getInstance(document.getElementById('modalPerpanjang'));
            modalPerpanjangInstance.hide();

            let modalKonfirmasiEl = new bootstrap.Modal(document.getElementById('modalKonfirmasiFinal'));
            modalKonfirmasiEl.show();
        });
    }

    const btnEksekusiPerpanjang = document.getElementById('btnEksekusiPerpanjang');
    if(btnEksekusiPerpanjang) {
        btnEksekusiPerpanjang.addEventListener('click', () => {
            alert("Berhasil! Permintaan perpanjangan sewa telah dikonfirmasi.");
            let modalFinalInstance = bootstrap.Modal.getInstance(document.getElementById('modalKonfirmasiFinal'));
            modalFinalInstance.hide();
            location.reload();
        });
    }
});