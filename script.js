
const formBarang = document.getElementById("formBarang");
const daftarBarang = document.getElementById("daftarBarang");

let dataBarang = JSON.parse(localStorage.getItem("dataBarang")) || [];

function simpanData() {
  localStorage.setItem("dataBarang", JSON.stringify(dataBarang));
}

function tampilkanBarang() {
  daftarBarang.innerHTML = "";

  let totalStok = 0;

  dataBarang.forEach((barang, index) => {
    totalStok += barang.stok;

    const baris = document.createElement("tr");

    [index + 1, barang.nama, barang.kode, barang.stok].forEach(nilai => {
      const kolom = document.createElement("td");
      kolom.textContent = nilai;
      baris.appendChild(kolom);
    });
    const kolomAksi = document.createElement("td");
    const tombolHapus = document.createElement("button");
    tombolHapus.textContent = "Hapus";
    tombolHapus.style.background = "#dc2626";
    tombolHapus.addEventListener("click", function() {
      if (confirm("Hapus " + barang.nama + "?")) {
        dataBarang.splice(index, 1);
        simpanData();
        tampilkanBarang();
      }
    });
    kolomAksi.appendChild(tombolHapus);
    baris.appendChild(kolomAksi);
    daftarBarang.appendChild(baris);
  });

  document.getElementById("totalBarang").textContent = dataBarang.length;
  document.getElementById("totalStok").textContent = totalStok;
}

formBarang.addEventListener("submit", function(event) {
  event.preventDefault();

  const nama = document.getElementById("namaBarang").value.trim();
  const kode = document.getElementById("kodeBarang").value.trim();
  const stok = Number(document.getElementById("stokAwal").value);

  if (!nama || !kode || !Number.isFinite(stok) || stok < 0) {
    alert("Periksa kembali data barang!");
    return;
  }

  const kodeSudahAda = dataBarang.some(
    barang => barang.kode.toLowerCase() === kode.toLowerCase()
  );

  if (kodeSudahAda) {
    alert("Kode barang sudah terdaftar!");
    return;
  }

  dataBarang.push({
    nama: nama,
    kode: kode,
    stok: stok
  });

  simpanData();
  tampilkanBarang();

  formBarang.reset();

  alert("Barang berhasil ditambahkan!");
});

tampilkanBarang();
