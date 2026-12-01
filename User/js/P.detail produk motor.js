document.addEventListener("DOMContentLoaded", () => {
    // 1. Master Data 6 Produk Motor Ryokou (Sinkron Dashboard & Katalog)
    const KATALOG_MOTOR = [
        { nama: "Honda Vario 125 Street", keys: ["vario 125 street", "vario street"], harga: 120000, stok: 2, img: "../assets/4.Vario 125 Street.png", logo: "../assets/B.Vario Logo.png" },
        { nama: "Honda BeAT Deluxe Street", keys: ["beat deluxe street", "beat street"], harga: 85000, stok: 2, img: "../assets/3.BeAT Deluxe Street.png", logo: "../assets/B.Beat Logo.png" },
        { nama: "Honda Vario 125", keys: ["vario 125", "vario"], harga: 115000, stok: 2, img: "../assets/4.Vario 125.png", logo: "../assets/B.Vario Logo.png" },
        { nama: "Honda Scoopy Prestige Remote", keys: ["scoopy prestige", "scoopy"], harga: 100000, stok: 1, img: "../assets/5.Scoopy Prestige.png", logo: "../assets/B.Scoopy Logo.png" },
        { nama: "Honda CRF 150L", keys: ["crf 150l", "crf"], harga: 215000, stok: 1, img: "../assets/6.CRF 150L.png", logo: "../assets/B.CRF Logo.png" },
        { nama: "Honda BeAT Deluxe", keys: ["beat deluxe", "beat"], harga: 83000, stok: 2, img: "../assets/3.BeAT Deluxe.png", logo: "../assets/B.Beat Logo.png" }
    ];

    const sumberTeks = [
        document.body?.dataset?.motor || "",
        document.querySelector("#namaMotor, .nama-motor, h1, h2, h3, h4")?.textContent || "",
        document.title || "",
        decodeURIComponent(window.location.pathname || "")
    ].join(" ").toLowerCase();

    const produkAktif = KATALOG_MOTOR.find(m => m.keys.some(k => sumberTeks.includes(k))) || KATALOG_MOTOR[5];

    // 2. Sinkronisasi Sesi Login, Topbar, Notifikasi & Logout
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

    const displayUser = document.getElementById("namaUserDisplay");
    if (displayUser) {
        const userText = namaUser || "@User123";
        displayUser.textContent = userText.startsWith("@") ? userText : "@" + userText;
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

    // 3. Elemen Form Jadwal, Durasi & Total Biaya
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const timeInputs = document.querySelectorAll('input[type="time"]');
    const inputTglMulai = dateInputs[0];
    const inputTglSelesai = dateInputs[1];
    const inputJamMulai = timeInputs[0];
    const inputJamSelesai = timeInputs[1];

    const tombolMinus = document.getElementById("btnMinusHari");
    const tombolPlus = document.getElementById("btnPlusHari");
    const inputJumlahHari = document.getElementById("inputJumlahHari");
    const elTotalHarga = document.querySelector("#totalHarga, #hargaTotal, #estimasiBiaya, .total-harga");

    const getDurasi = () => Math.min(30, Math.max(1, parseInt(inputJumlahHari?.value) || 1));

    function updateHargaDanRingkasan() {
        const total = getDurasi() * produkAktif.harga;
        if (elTotalHarga) elTotalHarga.textContent = "Rp " + total.toLocaleString("id-ID");
    }

    function updateTanggalSelesaiOtomatis(jumlahHari) {
        if (!inputTglMulai?.value || !inputTglSelesai) return;
        const [y, m, d] = inputTglMulai.value.split("-").map(Number);
        const tglAkhir = new Date(y, m - 1, d + jumlahHari);
        const hasilStr = [
            tglAkhir.getFullYear(),
            String(tglAkhir.getMonth() + 1).padStart(2, "0"),
            String(tglAkhir.getDate()).padStart(2, "0")
        ].join("-");

        inputTglSelesai.disabled = false;
        inputTglSelesai.min = inputTglMulai.value;
        inputTglSelesai.value = hasilStr;
    }

    // 4. Pengaturan Input Tanggal & Jam (Minimal Besok, Locale ID)
    if (inputTglMulai) {
        const besok = new Date();
        besok.setDate(besok.getDate() + 1);
        inputTglMulai.min = besok.toISOString().split("T")[0];
        inputTglMulai.setAttribute("lang", "id-ID");
    }

    if (inputTglMulai && inputTglSelesai) {
        inputTglSelesai.disabled = true;
        inputTglSelesai.setAttribute("lang", "id-ID");

        inputTglMulai.addEventListener("change", function () {
            if (this.value) {
                updateTanggalSelesaiOtomatis(getDurasi());
            } else {
                inputTglSelesai.disabled = true;
                inputTglSelesai.value = "";
            }
        });

        inputTglSelesai.addEventListener("change", function () {
            if (!inputTglMulai.value || !this.value) return;
            if (this.value < inputTglMulai.value) this.value = inputTglMulai.value;

            const selisihHari = Math.round((new Date(this.value) - new Date(inputTglMulai.value)) / 86400000);
            if (inputJumlahHari) {
                inputJumlahHari.value = Math.min(30, Math.max(1, selisihHari || 1));
                updateHargaDanRingkasan();
            }
        });
    }

    if (inputJamMulai && inputJamSelesai) {
        inputJamSelesai.disabled = true;
        inputJamMulai.addEventListener("change", function () {
            if (this.value) {
                inputJamSelesai.disabled = false;
                if (inputTglMulai?.value && inputTglSelesai?.value === inputTglMulai.value) {
                    inputJamSelesai.min = this.value;
                } else {
                    inputJamSelesai.removeAttribute("min");
                }
            } else {
                inputJamSelesai.disabled = true;
                inputJamSelesai.value = "";
            }
        });
    }

    // 5. Kontrol Tombol Plus-Minus (Hold) & Input Manual (1 - 30 Hari)
    let holdInterval = null;

    function ubahHari(delta) {
        if (!inputJumlahHari) return;
        const hasilBaru = getDurasi() + delta;
        if (hasilBaru >= 1 && hasilBaru <= 30) {
            inputJumlahHari.value = hasilBaru;
            updateTanggalSelesaiOtomatis(hasilBaru);
            updateHargaDanRingkasan();
        }
    }

    if (tombolMinus && tombolPlus && inputJumlahHari) {
        const startHold = (delta) => {
            ubahHari(delta);
            holdInterval = setInterval(() => ubahHari(delta), 150);
        };
        const stopHold = () => clearInterval(holdInterval);

        [
            [tombolMinus, -1],
            [tombolPlus, 1]
        ].forEach(([btn, delta]) => {
            btn.addEventListener("click", (e) => { e.preventDefault(); ubahHari(delta); });
            btn.addEventListener("mousedown", () => startHold(delta));
            btn.addEventListener("mouseup", stopHold);
            btn.addEventListener("mouseleave", stopHold);
            btn.addEventListener("touchstart", (e) => { e.preventDefault(); startHold(delta); });
            btn.addEventListener("touchend", stopHold);
        });

        inputJumlahHari.removeAttribute("readonly");
        inputJumlahHari.addEventListener("input", function () {
            const val = parseInt(this.value.replace(/[^0-9]/g, ""));
            if (val > 30) this.value = 30;
            if (!isNaN(val) && val >= 1) {
                updateTanggalSelesaiOtomatis(Math.min(30, val));
                updateHargaDanRingkasan();
            }
        });

        inputJumlahHari.addEventListener("blur", function () {
            const val = getDurasi();
            this.value = val;
            updateTanggalSelesaiOtomatis(val);
            updateHargaDanRingkasan();
        });
    }

    updateHargaDanRingkasan();

    // 6. Sinkronisasi Ketersediaan Unit & Tombol Sewa ke Pembayaran
    const unitDisewa = JSON.parse(localStorage.getItem("ryokou_active_rentals")) || [];
    const jumlahTerpakai = unitDisewa.filter(u => u.nama === produkAktif.nama).length;
    const tombolSewaList = document.querySelectorAll(".btn-sewa, #btnSewa, #btnSewaSekarang, a[href*='9.pembayaran']");

    if (jumlahTerpakai >= produkAktif.stok) {
        tombolSewaList.forEach(btn => {
            btn.textContent = "Unit Sedang Disewa";
            btn.classList.add("disabled", "opacity-50");
            btn.setAttribute("disabled", "true");
            btn.style.pointerEvents = "none";
        });
    } else {
        tombolSewaList.forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                const draftPesanan = {
                    motor: produkAktif.nama,
                    durasi: getDurasi(),
                    hargaPerHari: produkAktif.harga,
                    foto: produkAktif.img,
                    logo: produkAktif.logo,
                    tglMulai: inputTglMulai?.value || "",
                    tglSelesai: inputTglSelesai?.value || "",
                    jamMulai: inputJamMulai?.value || "",
                    jamSelesai: inputJamSelesai?.value || "",
                    lokasiKota: document.getElementById("displayKotaLokasi")?.textContent.trim() || "Kota Malang,",
                    lokasiDetail: document.getElementById("displayDetailLokasi")?.textContent.trim() || "Mall Dinoyo City"
                };
                localStorage.setItem("ryokou_draft_pesanan", JSON.stringify(draftPesanan));
                window.location.href = "9.pembayaran rental motor.html";
            });
        });
    }
});

// 7. Fungsi Global Tab Deskripsi & Spesifikasi
function switchTab(target) {
    const isDeskripsi = target === "deskripsi";
    const tabDeskripsi = document.getElementById("tabDeskripsi");
    const tabSpesifikasi = document.getElementById("tabSpesifikasi");
    const kontenDeskripsi = document.getElementById("kontenDeskripsi");
    const kontenSpesifikasi = document.getElementById("kontenSpesifikasi");

    if (tabDeskripsi && tabSpesifikasi) {
        tabDeskripsi.classList.toggle("active", isDeskripsi);
        tabDeskripsi.classList.toggle("pb-2", isDeskripsi);
        tabDeskripsi.classList.toggle("text-muted", !isDeskripsi);
        tabDeskripsi.style.borderBottom = isDeskripsi ? "2px solid #085a6b" : "none";

        tabSpesifikasi.classList.toggle("active", !isDeskripsi);
        tabSpesifikasi.classList.toggle("pb-2", !isDeskripsi);
        tabSpesifikasi.classList.toggle("text-muted", isDeskripsi);
        tabSpesifikasi.style.borderBottom = !isDeskripsi ? "2px solid #085a6b" : "none";
    }

    kontenDeskripsi?.classList.replace(isDeskripsi ? "d-none" : "d-block", isDeskripsi ? "d-block" : "d-none");
    kontenSpesifikasi?.classList.replace(isDeskripsi ? "d-block" : "d-none", isDeskripsi ? "d-none" : "d-block");
}

// 8. Fungsi Global Ubah Lokasi & Link Google Maps dari Modal
function pilihLokasi(kota, detailTempat, mapsUrl) {
    const displayKota = document.getElementById("displayKotaLokasi");
    const displayDetail = document.getElementById("displayDetailLokasi");
    const linkMaps = document.getElementById("linkLihatPeta");

    if (displayKota) displayKota.textContent = kota;
    if (displayDetail) displayDetail.textContent = detailTempat;
    if (linkMaps) linkMaps.href = mapsUrl;

    const modalEl = document.getElementById("modalPilihLokasi");
    if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
}