console.log("SCRIPT.JS TERLOAD");

const BASE_URL = "http://127.0.0.1:5000";

let BARANG = [];
let BARANG_MASUK = [];
let BARANG_KELUAR = [];

/* ================= API ================= */
async function api(path, options = {}) {
  const res = await fetch(BASE_URL + path, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  return res.json();
}

/* ================= INIT ================= */
document.addEventListener("DOMContentLoaded", async () => {
  initMenu();
  await loadBarang();
  await loadBarangMasuk();
  await loadBarangKeluar();
  initFormBarang();
  initBarangMasuk();
  initBarangKeluar();
  initSearch();
  initLaporan();
});

/* ================= MENU ================= */
function initMenu() {
  document.querySelectorAll(".menu-item").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".menu-item").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
      document.getElementById("view-" + btn.dataset.view).classList.remove("hidden");
      document.getElementById("page-title").innerText = btn.innerText;
    });
  });
}

/* ================= LOAD DATA ================= */
async function loadBarang() {
  BARANG = await api("/api/barang");
  renderBarang();
  renderDashboard();
  renderSelectBarang();
}

async function loadBarangMasuk() {
  BARANG_MASUK = await api("/api/masuk");
  renderBarangMasuk();
}

async function loadBarangKeluar() {
  BARANG_KELUAR = await api("/api/keluar");
  renderBarangKeluar();
}

/* ================= RENDER BARANG ================= */
function renderBarang(data = BARANG) {
  const tbody = document.querySelector("#table-barang tbody");
  tbody.innerHTML = data.length === 0
    ? `<tr><td colspan="6">Data kosong</td></tr>`
    : data.map(b => `
      <tr>
        <td>${b.kode_barang}</td>
        <td>${b.nama_barang}</td>
        <td>${b.kategori || "-"}</td>
        <td>${b.satuan}</td>
        <td>${b.stok}</td>
        <td><button onclick="hapusBarang('${b.kode_barang}')">Hapus</button></td>
      </tr>`).join("");
}

/* ================= TAMBAH BARANG ================= */
function initFormBarang() {
  document.getElementById("form-add-barang").addEventListener("submit", async e => {
    e.preventDefault();
    const data = {
      kode_barang: document.getElementById("add-kode").value,
      nama_barang: document.getElementById("add-nama").value,
      kategori: document.getElementById("add-kategori").value,
      satuan: document.getElementById("add-satuan").value,
      stok: Number(document.getElementById("add-stok").value)
    };
    await api("/api/barang", { method: "POST", body: JSON.stringify(data) });
    e.target.reset();
    await loadBarang();
  });
}

/* ================= DELETE ================= */
async function hapusBarang(kode) {
  if (!confirm("Hapus barang?")) return;
  await api(`/api/barang/${kode}`, { method: "DELETE" });
  await loadBarang();
}

/* ================= BARANG MASUK ================= */
function initBarangMasuk() {
  document.getElementById("form-masuk").addEventListener("submit", async e => {
    e.preventDefault();
    const kode = document.getElementById("masuk-kode").value;
    const jumlah = Number(document.getElementById("masuk-jumlah").value);
    const tanggal = document.getElementById("masuk-tanggal").value;
    const supplier = document.getElementById("masuk-supplier").value;
    const ket = document.getElementById("masuk-keterangan").value;

    const item = BARANG.find(b => b.kode_barang === kode);
    if (!item) return alert("Barang tidak ditemukan");

    await api(`/api/barang/${kode}`, { method: "PUT", body: JSON.stringify({ stok: item.stok + jumlah }) });
    await api("/api/masuk", { method: "POST", body: JSON.stringify({ kode, nama: item.nama_barang, jumlah, tanggal, supplier, ket }) });

    e.target.reset();
    await loadBarang();
    await loadBarangMasuk();
  });
}

function renderBarangMasuk() {
  const tbody = document.querySelector("#table-masuk tbody");
  tbody.innerHTML = BARANG_MASUK.length === 0
    ? `<tr><td colspan="6">Data kosong</td></tr>`
    : BARANG_MASUK.map(d => `
      <tr>
        <td>${d.tanggal}</td>
        <td>${d.kode}</td>
        <td>${d.nama}</td>
        <td>${d.jumlah}</td>
        <td>${d.supplier || "-"}</td>
        <td>${d.ket || "-"}</td>
      </tr>`).join("");
}

/* ================= BARANG KELUAR ================= */
function initBarangKeluar() {
  document.getElementById("form-keluar").addEventListener("submit", async e => {
    e.preventDefault();
    const kode = document.getElementById("keluar-kode").value;
    const jumlah = Number(document.getElementById("keluar-jumlah").value);
    const tanggal = document.getElementById("keluar-tanggal").value;
    const tujuan = document.getElementById("keluar-tujuan").value;
    const ket = document.getElementById("keluar-keterangan").value;

    const item = BARANG.find(b => b.kode_barang === kode);
    if (!item) return alert("Barang tidak ditemukan");
    if (item.stok < jumlah) return alert("Stok tidak cukup");

    await api(`/api/barang/${kode}`, { method: "PUT", body: JSON.stringify({ stok: item.stok - jumlah }) });
    await api("/api/keluar", { method: "POST", body: JSON.stringify({ kode, nama: item.nama_barang, jumlah, tanggal, tujuan, ket }) });

    e.target.reset();
    await loadBarang();
    await loadBarangKeluar();
  });
}

function renderBarangKeluar() {
  const tbody = document.querySelector("#table-keluar tbody");
  tbody.innerHTML = BARANG_KELUAR.length === 0
    ? `<tr><td colspan="6">Data kosong</td></tr>`
    : BARANG_KELUAR.map(d => `
      <tr>
        <td>${d.tanggal}</td>
        <td>${d.kode}</td>
        <td>${d.nama}</td>
        <td>${d.jumlah}</td>
        <td>${d.tujuan || "-"}</td>
        <td>${d.ket || "-"}</td>
      </tr>`).join("");
}

/* ================= DASHBOARD ================= */
function renderDashboard() {
  const totalStok = BARANG.reduce((a,b)=>a+b.stok,0);
  document.getElementById("stat-total-jenis").innerText = BARANG.length;
  document.getElementById("stat-total-stok").innerText = totalStok;

  if(BARANG.length===0){
    document.getElementById("stat-max-stok").innerText="-";
    document.getElementById("stat-min-stok").innerText="-";
    document.getElementById("low-stock-list").innerHTML="";
    return;
  }

  const max = BARANG.reduce((a,b)=>b.stok>a.stok?b:a);
  const min = BARANG.reduce((a,b)=>b.stok<a.stok?b:a);
  document.getElementById("stat-max-stok").innerText=`${max.nama_barang} (${max.stok})`;
  document.getElementById("stat-min-stok").innerText=`${min.nama_barang} (${min.stok})`;

  renderLowStock();
}

/* ================= LOW STOCK ================= */
function renderLowStock() {
  const threshold = Number(document.getElementById("low-threshold").value);
  const ul = document.getElementById("low-stock-list");
  ul.innerHTML = "";
  BARANG.filter(b=>b.stok<=threshold).forEach(b=>{
    const li=document.createElement("li");
    li.textContent=`${b.nama_barang} - Stok: ${b.stok}`;
    ul.appendChild(li);
  });
}

/* ================= SELECT ================= */
function renderSelectBarang() {
  ["masuk-kode","keluar-kode"].forEach(id=>{
    const sel=document.getElementById(id);
    sel.innerHTML="";
    BARANG.forEach(b=>{
      sel.innerHTML+=`<option value="${b.kode_barang}">${b.kode_barang} - ${b.nama_barang}</option>`;
    });
  });
}

/* ================= SEARCH ================= */
function initSearch() {
  document.getElementById("global-search").addEventListener("input", e=>{
    const q = e.target.value.toLowerCase();
    renderBarang(BARANG.filter(b=>b.kode_barang.toLowerCase().includes(q)||b.nama_barang.toLowerCase().includes(q)));
  });
}

/* ================= LAPORAN ================= */
function initLaporan() {
  const tglAwal = document.getElementById("lap-from");
  const tglAkhir = document.getElementById("lap-to");
  const btnMasuk = document.getElementById("btn-filter-masuk");
  const btnKeluar = document.getElementById("btn-filter-keluar");
  const btnStok = document.getElementById("btn-laporan-stok");
  const tbody = document.getElementById("laporan-table-body");

  function renderLaporan(data, type){
    tbody.innerHTML = "";
    if(data.length===0){ tbody.innerHTML="<tr><td colspan='6'>Data kosong</td></tr>"; return; }
    data.forEach(d=>{
      tbody.innerHTML+=`
        <tr>
          <td>${d.tanggal}</td>
          <td>${d.kode}</td>
          <td>${d.nama}</td>
          <td>${d.jumlah}</td>
          <td>${d.supplier||d.tujuan||"-"}</td>
          <td>${d.ket||"-"}</td>
        </tr>
      `;
    });
  }

  btnMasuk.addEventListener("click", async ()=>{
    if(!tglAwal.value || !tglAkhir.value) return alert("Pilih tanggal awal dan akhir");
    const data = BARANG_MASUK.filter(d=>{
      const t = new Date(d.tanggal);
      return t>=new Date(tglAwal.value) && t<=new Date(tglAkhir.value);
    });
    renderLaporan(data,"masuk");
  });

  btnKeluar.addEventListener("click", async ()=>{
    if(!tglAwal.value || !tglAkhir.value) return alert("Pilih tanggal awal dan akhir");
    const data = BARANG_KELUAR.filter(d=>{
      const t = new Date(d.tanggal);
      return t>=new Date(tglAwal.value) && t<=new Date(tglAkhir.value);
    });
    renderLaporan(data,"keluar");
  });

  btnStok.addEventListener("click", async ()=>{
    const data = BARANG.map(b=>({tanggal:"-", kode:b.kode_barang, nama:b.nama_barang, jumlah:b.stok, supplier:"-", ket:"-"}));
    renderLaporan(data,"stok");
  });
}
