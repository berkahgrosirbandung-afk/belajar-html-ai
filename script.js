const BATAS_STOK = 5;
const $ = id => document.getElementById(id);
const rupiah = angka => "Rp" + angka.toLocaleString("id-ID");

let dataBarang = JSON.parse(localStorage.getItem("dataBarang")) || [];
let keranjang = [];

function simpanData() {
  localStorage.setItem("dataBarang", JSON.stringify(dataBarang));
}

function kolom(baris, isi) {
  const td = document.createElement("td");
  td.textContent = isi;
  baris.appendChild(td);
  return td;
}

function tombol(tempat, tulisan, aksi) {
  const t = document.createElement("button");
  t.textContent = tulisan;
  t.addEventListener("click", aksi);
  tempat.appendChild(t);
  return t;
}

function tanyaAngka(pesan) {
  const jawab = prompt(pesan);
  if (jawab === null || jawab.trim() === "") return null;
  const angka = Number(jawab);
  if (!/^\d+$/.test(jawab.trim())) {
    alert("Isi dengan angka bulat, tanpa titik.");
    return null;
  }
  return angka;
}

function jumlahDiKeranjang(barang) {
  const item = keranjang.find(i => i.barang === barang);
  return item ? item.jumlah : 0;
}

function tampilkanBarang() {
  const kata = $("cari").value.trim().toLowerCase();
  $("daftarBarang").innerHTML = "";

  dataBarang
    .filter(b => (b.nama + " " + b.kode).toLowerCase().includes(kata))
    .forEach(barang => {
      const baris = document.createElement("tr");
      kolom(baris, barang.nama + " (" + barang.kode + ")");
      kolom(baris, rupiah(barang.harga || 0));
      kolom(baris, barang.stok);
      const aksi = kolom(baris, "");
            if (barang.stok <= BATAS_STOK) { {
        baris.style.background = "#fee2e2";
      }
      tombol(aksi, "Jual", () => {
        if (!barang.harga) return alert("Isi harga dulu lewat tombol Harga.");
        const jumlah = tanyaAngka("Jual berapa " + barang.nama + "?");
        if (!jumlah) return;
        const sisa = barang.stok - jumlahDiKeranjang(barang);
        if (jumlah > sisa) return alert("Stok tidak cukup! Sisa: " + sisa);
        const item = keranjang.find(i => i.barang === barang);
        if (item) item.jumlah += jumlah;
        else keranjang.push({ barang, jumlah });
        tampilkanKeranjang();
      });

      tombol(aksi, "Masuk", () => {
        const jumlah = tanyaAngka("Jumlah masuk " + barang.nama + ":");
        if (!jumlah) return;
        barang.stok += jumlah;
        simpanData();
        tampilkanBarang();
      });

      tombol(aksi, "Keluar", () => {
        const jumlah = tanyaAngka("Jumlah keluar " + barang.nama + ":");
        if (!jumlah) return;
        const sisa = barang.stok - jumlahDiKeranjang(barang);
        if (jumlah > sisa) return alert("Stok tidak cukup! Sisa: " + sisa);
        barang.stok -= jumlah;
        simpanData();
        tampilkanBarang();
      });

      tombol(aksi, "Harga", () => {
        const harga = tanyaAngka("Harga jual " + barang.nama + " (tanpa titik):");
        if (harga === null) return;
        barang.harga = harga;
        simpanData();
        tampilkanBarang();
        tampilkanKeranjang();
      });

      tombol(aksi, "Hapus", () => {
        if (!confirm("Hapus " + barang.nama + "?")) return;
        dataBarang = dataBarang.filter(b => b !== barang);
        keranjang = keranjang.filter(i => i.barang !== barang);
        simpanData();
        tampilkanBarang();
        tampilkanKeranjang();
      }).className = "merah";

      $("daftarBarang").appendChild(baris);
    });

  $("totalBarang").textContent = dataBarang.length;
  $("totalStok").textContent = dataBarang.reduce((t, b) => t + b.stok, 0);
}

function totalBelanja() {
  return keranjang.reduce((t, i) => t + i.jumlah * i.barang.harga, 0);
}

function tampilkanKeranjang() {
  $("keranjang").innerHTML = "";
  keranjang.forEach(item => {
    const baris = document.createElement("tr");
    kolom(baris, item.barang.nama + " x " + item.jumlah);
    kolom(baris, rupiah(item.jumlah * item.barang.harga));
    tombol(kolom(baris, ""), "Batal", () => {
      keranjang = keranjang.filter(i => i !== item);
      tampilkanKeranjang();
    }).className = "merah";
    $("keranjang").appendChild(baris);
  });
  $("totalBelanja").textContent = rupiah(totalBelanja());
  tampilkanKembalian();
}

function tampilkanKembalian() {
  const bayar = Number($("uangBayar").value);
  const selisih = bayar - totalBelanja();
  $("kembalian").textContent = !bayar ? "" :
    selisih >= 0 ? "Kembalian: " + rupiah(selisih) : "Kurang: " + rupiah(-selisih);
}

$("formBarang").addEventListener("submit", event => {
  event.preventDefault();
  const nama = $("namaBarang").value.trim();
  const kode = $("kodeBarang").value.trim();
  const harga = Number($("hargaJual").value);
  const stok = Number($("stokAwal").value);

  if (!nama || !kode || !(harga >= 0) || !(stok >= 0)) return alert("Periksa kembali data barang!");
  if (dataBarang.some(b => b.kode.toLowerCase() === kode.toLowerCase())) {
    return alert("Kode barang sudah terdaftar!");
  }

  dataBarang.push({ nama, kode, harga, stok });
  simpanData();
  tampilkanBarang();
  $("formBarang").reset();
  alert("Barang berhasil ditambahkan!");
});

$("cari").addEventListener("input", tampilkanBarang);
$("uangBayar").addEventListener("input", tampilkanKembalian);

$("tombolBayar").addEventListener("click", () => {
  if (keranjang.length === 0) return alert("Belanja masih kosong.");
  const bayar = Number($("uangBayar").value);
  const total = totalBelanja();
  if (bayar < total) return alert("Uang belum cukup.");
  keranjang.forEach(i => i.barang.stok -= i.jumlah);
  keranjang = [];
  simpanData();
  $("uangBayar").value = "";
  tampilkanBarang();
  tampilkanKeranjang();
  alert("Selesai. Kembalian: " + rupiah(bayar - total));
});

$("tombolSimpanFile").addEventListener("click", () => {
  const file = new Blob([JSON.stringify(dataBarang)], { type: "application/json" });
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(file);
  tautan.download = "cadangan-stok-" + new Date().toLocaleDateString("sv-SE") + ".json";
  tautan.click();
});

$("fileCadangan").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const isi = JSON.parse(await file.text());
    const sah = Array.isArray(isi) && isi.every(b =>
      b && typeof b.nama === "string" && typeof b.kode === "string" && typeof b.stok === "number");
    if (!sah) throw new Error();
    if (confirm("Ganti semua data dengan " + isi.length + " barang dari cadangan?")) {
      dataBarang = isi;
      keranjang = [];
      simpanData();
      tampilkanBarang();
      tampilkanKeranjang();
    }
  } catch (e) {
    alert("File cadangan tidak bisa dibaca.");
  }
  event.target.value = "";
});

tampilkanBarang();
tampilkanKeranjang();
