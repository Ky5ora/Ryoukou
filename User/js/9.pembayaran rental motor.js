document.addEventListener("DOMContentLoaded", function() {
    
    // 1. Ambil data draft dari localStorage
    const dataDraft = JSON.parse(localStorage.getItem('ryokou_draft_pesanan'));

    if (dataDraft) {
        document.getElementById('summaryMotor').textContent = dataDraft.motor || "Honda BeAT Deluxe";
        document.getElementById('summaryDurasi').textContent = `Durasi: ${dataDraft.durasi || 1} Hari`;
        
        const total = (dataDraft.hargaPerHari || 83000) * (dataDraft.durasi || 1);
        document.getElementById('totalBayarDisplay').textContent = "Rp " + total.toLocaleString('id-ID');
        document.getElementById('summaryHarga').textContent = "Rp " + total.toLocaleString('id-ID');
    }

    // 2. Generate Nomor Virtual Account Bank Random (Otomatis Berubah)
    function generateRandomVa() {
        const randomBca = Math.floor(10000000 + Math.random() * 90000000);
        const randomMandiri = Math.floor(10000000 + Math.random() * 90000000);

        const elBca = document.getElementById('randomBcaVa');
        const elMandiri = document.getElementById('randomMandiriVa');

        if (elBca) elBca.textContent = `8800-${randomBca.toString().substring(0,4)}-${randomBca.toString().substring(4,8)}`;
        if (elMandiri) elMandiri.textContent = `1440-${randomMandiri.toString().substring(0,4)}-${randomMandiri.toString().substring(4,8)}`;
    }
    generateRandomVa();

    // 3. Logika Pilihan Metode Pembayaran
    window.pilihMetodeBayar = function(jenis) {
        const kartuQris = document.querySelectorAll('.payment-card')[0];
        const kartuTransfer = document.querySelectorAll('.payment-card')[1];
        const boxQris = document.getElementById('instruksiQris');
        const boxTransfer = document.getElementById('instruksiTransfer');

        if (jenis === 'qris') {
            kartuQris.classList.add('active-pay');
            kartuTransfer.classList.remove('active-pay');
            boxQris.classList.remove('d-none');
            boxTransfer.classList.add('d-none');
        } else {
            kartuTransfer.classList.add('active-pay');
            kartuQris.classList.remove('active-pay');
            boxTransfer.classList.remove('d-none');
            boxQris.classList.add('d-none');
        }
    };

    // 4. Fungsi Salin Teks VA menggunakan SVG Icon Klip & Centang (Tanpa Pop-up)
    window.salinTeks = function(elementId, buttonId) {
        const teksTarget = document.getElementById(elementId).textContent;
        const tombol = document.getElementById(buttonId);
        const imgIcon = tombol.querySelector('img');

        navigator.clipboard.writeText(teksTarget).then(() => {
            if (imgIcon) {
                // Ubah ke icon centang
                imgIcon.src = "../assets/icon-centang-salin.svg";

                setTimeout(() => {
                    // Kembalikan ke icon klip semula setelah 1.5 detik
                    imgIcon.src = "../assets/icon-klip-salin.svg";
                }, 1500);
            }
        }).catch(err => {
            console.error('Gagal menyalin: ', err);
        });
    };

// 5. Tombol Bulat "Bayar Nanti" (Pending Payment)
    const btnBayarNanti = document.getElementById('btnBayarNanti');
    if (btnBayarNanti) {
        btnBayarNanti.addEventListener('click', function() {
            if (dataDraft) {
                let pesananPending = {
                    ...dataDraft,
                    idTransaksi: "RYK-" + Math.floor(100000 + Math.random() * 900000),
                    platNomor: "N " + Math.floor(1000 + Math.random() * 9000) + " " + ["AB", "XY", "JK", "F"][Math.floor(Math.random() * 4)],
                    status: "Pending (Menunggu Pembayaran)",
                    waktuSewa: new Date().toISOString()
                };
                localStorage.setItem('ryokou_penyewaan_aktif', JSON.stringify(pesananPending));
                localStorage.removeItem('ryokou_draft_pesanan');
            }
            window.location.href = '6.info penyewaan.html';
        });
    }

    // 6. Tombol Konfirmasi Selesaikan Pembayaran -> Masuk ke Info Penyewaan Aktif
    const btnBayar = document.getElementById('btnSelesaikanBayar');
    if (btnBayar) {
        btnBayar.addEventListener('click', function() {
            if (dataDraft) {
                // Buat data penyewaan aktif lengkap dengan plat nomor dan nomor transaksi acak
                let penyewaanAktif = {
                    ...dataDraft,
                    idTransaksi: "RYK-" + Math.floor(100000 + Math.random() * 900000),
                    platNomor: "N " + Math.floor(1000 + Math.random() * 9000) + " " + ["AB", "XY", "JK", "F"][Math.floor(Math.random() * 4)],
                    status: "Aktif",
                    waktuSewa: new Date().toISOString()
                };

                // Simpan ke storage info penyewaan
                localStorage.setItem('ryokou_penyewaan_aktif', JSON.stringify(penyewaanAktif));
                
                // Hapus draft
                localStorage.removeItem('ryokou_draft_pesanan');
            }

            // Arahkan mulus ke Info Penyewaan tanpa pop-up
            window.location.href = '6.info penyewaan.html';
        });
    }

    // 7. Tombol Batalkan Pesanan
    const btnBatal = document.getElementById('btnBatalkanPesanan');
    if (btnBatal) {
        btnBatal.addEventListener('click', function() {
            localStorage.removeItem('ryokou_draft_pesanan');
            window.location.href = '5.katalog motor.html';
        });
    }
});