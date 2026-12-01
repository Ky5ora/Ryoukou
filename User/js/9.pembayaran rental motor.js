document.addEventListener("DOMContentLoaded", () => {
    // 1. Ikon Notifikasi & Logout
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

    // 2. Master Data 6 Produk Motor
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

    const getListPenyewaan = () => {
        const raw = JSON.parse(localStorage.getItem("ryokou_penyewaan_aktif"));
        if (!raw) return [];
        return Array.isArray(raw) ? raw : [raw];
    };

    // 3. Tampilkan Ringkasan Produk dari Draft
    const dataDraft = JSON.parse(localStorage.getItem("ryokou_draft_pesanan"));
    if (dataDraft) {
        const info = getInfoMotor(dataDraft.motor);
        const namaMotor = dataDraft.motor || info.nama;
        const durasi = Number(dataDraft.durasi) || 1;
        const hargaHarian = Number(dataDraft.hargaPerHari) || info.harga;
        const totalFormatted = "Rp " + (hargaHarian * durasi).toLocaleString("id-ID");

        const elImg = document.getElementById("summaryImg");
        const elMotor = document.getElementById("summaryMotor");
        const elDurasi = document.getElementById("summaryDurasi");
        const elTotal = document.getElementById("totalBayarDisplay");
        const elSummaryHarga = document.getElementById("summaryHarga");

        if (elImg) elImg.src = dataDraft.foto || info.img;
        if (elMotor) elMotor.textContent = namaMotor;
        if (elDurasi) elDurasi.textContent = `Durasi: ${durasi} Hari`;
        if (elTotal) elTotal.textContent = totalFormatted;
        if (elSummaryHarga) elSummaryHarga.textContent = totalFormatted;
    }

    // 4. Generate Virtual Account Random
    const randomVa = () => Math.floor(10000000 + Math.random() * 90000000).toString();
    const bcaNum = randomVa();
    const mandiriNum = randomVa();
    const elBca = document.getElementById("randomBcaVa");
    const elMandiri = document.getElementById("randomMandiriVa");
    if (elBca) elBca.textContent = `8800-${bcaNum.substring(0, 4)}-${bcaNum.substring(4, 8)}`;
    if (elMandiri) elMandiri.textContent = `1440-${mandiriNum.substring(0, 4)}-${mandiriNum.substring(4, 8)}`;

    // 5. Metode Pembayaran & Salin VA
    window.pilihMetodeBayar = function(jenis) {
        const cards = document.querySelectorAll(".payment-card");
        const isQris = jenis === "qris";
        if (cards.length >= 2) {
            cards[0].classList.toggle("active-pay", isQris);
            cards[1].classList.toggle("active-pay", !isQris);
        }
        document.getElementById("instruksiQris")?.classList.toggle("d-none", !isQris);
        document.getElementById("instruksiTransfer")?.classList.toggle("d-none", isQris);
    };

    window.salinTeks = function(elementId, buttonId) {
        const teksTarget = document.getElementById(elementId)?.textContent;
        const imgIcon = document.getElementById(buttonId)?.querySelector("img");
        if (!teksTarget) return;

        navigator.clipboard.writeText(teksTarget).then(() => {
            if (imgIcon) {
                imgIcon.src = "../assets/icon-centang-salin.svg";
                setTimeout(() => imgIcon.src = "../assets/icon-klip-salin.svg", 1500);
            }
        }).catch(err => console.error("Gagal menyalin:", err));
    };

    // 6. Simpan Transaksi (Mendukung Semua Produk & Multi-Unit)
    function prosesTransaksi(statusPesanan) {
        const namaFallback = document.getElementById("summaryMotor")?.textContent.trim() || "Honda BeAT Deluxe";
        const info = getInfoMotor(dataDraft?.motor || namaFallback);
        const namaMotor = dataDraft?.motor || info.nama;
        const durasiText = document.getElementById("summaryDurasi")?.textContent || "1";
        const durasi = Number(dataDraft?.durasi) || parseInt(durasiText.replace(/\D/g, "")) || 1;
        const hargaPerHari = Number(dataDraft?.hargaPerHari) || info.harga;
        const fotoMotor = dataDraft?.foto || info.img;

        const platList = ["AB", "XY", "JK", "F"];
        const isAktif = statusPesanan === "Aktif";
        const idTransaksi = dataDraft?.idTransaksi || ("RYK-" + Math.floor(100000 + Math.random() * 900000));

        const transaksiBaru = {
            motor: namaMotor,
            durasi: durasi,
            hargaPerHari: hargaPerHari,
            foto: fotoMotor,
            logo: dataDraft?.logo || info.logo,
            idTransaksi: idTransaksi,
            platNomor: dataDraft?.platNomor || `N ${Math.floor(1000 + Math.random() * 9000)} ${platList[Math.floor(Math.random() * platList.length)]}`,
            status: statusPesanan,
            sedangVerifikasi: isAktif,
            waktuSewa: new Date().toISOString()
        };

        const listSewa = getListPenyewaan();
        const idxExist = listSewa.findIndex(item => item.idTransaksi === idTransaksi);
        if (idxExist !== -1) {
            listSewa[idxExist] = transaksiBaru;
        } else {
            listSewa.unshift(transaksiBaru);
        }
        localStorage.setItem("ryokou_penyewaan_aktif", JSON.stringify(listSewa));

        // Tandai 1 unit sebagai "Disewa" di Dashboard & Katalog
        if (!dataDraft?.dariPending) {
            const unitDisewa = JSON.parse(localStorage.getItem("ryokou_active_rentals")) || [];
            unitDisewa.push({ nama: namaMotor, foto: fotoMotor });
            localStorage.setItem("ryokou_active_rentals", JSON.stringify(unitDisewa));
        }

        localStorage.removeItem("ryokou_draft_pesanan");
        window.location.href = "6.info penyewaan.html";
    }

    document.getElementById("btnBayarNanti")?.addEventListener("click", () => prosesTransaksi("Pending (Belum Dibayar)"));
    document.getElementById("btnSelesaikanBayar")?.addEventListener("click", () => prosesTransaksi("Aktif"));

    // 7. Batalkan Pesanan -> Hapus Card Spesifik & Pulihkan Status Unit
    document.getElementById("btnBatalkanPesanan")?.addEventListener("click", () => {
        const namaMotor = dataDraft?.motor || document.getElementById("summaryMotor")?.textContent.trim();
        const listSewa = getListPenyewaan();
        const adaPending = Boolean(dataDraft?.dariPending || listSewa.length > 0);

        if (dataDraft?.idTransaksi) {
            const sisaSewa = listSewa.filter(item => item.idTransaksi !== dataDraft.idTransaksi);
            if (sisaSewa.length > 0) {
                localStorage.setItem("ryokou_penyewaan_aktif", JSON.stringify(sisaSewa));
            } else {
                localStorage.removeItem("ryokou_penyewaan_aktif");
            }
        }

        if (namaMotor) {
            const unitDisewa = JSON.parse(localStorage.getItem("ryokou_active_rentals")) || [];
            const idx = unitDisewa.findIndex(u => u.nama === namaMotor);
            if (idx !== -1) {
                unitDisewa.splice(idx, 1);
                localStorage.setItem("ryokou_active_rentals", JSON.stringify(unitDisewa));
            }
        }

        localStorage.removeItem("ryokou_draft_pesanan");
        window.location.href = adaPending ? "6.info penyewaan.html" : "5.katalog motor.html";
    });
});