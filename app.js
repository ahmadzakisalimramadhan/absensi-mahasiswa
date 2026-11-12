/* ================================================================
   SIAKAD Absensi — App logic
================================================================ */

// ===== Data =====
let mahasiswa = JSON.parse(localStorage.getItem("mhs") || "[]");
let absensi = JSON.parse(localStorage.getItem("absensi") || "{}"); // { tgl: { nim: status } }
let sesi = JSON.parse(localStorage.getItem("sesi") || "null"); // user login {role, nama, email}
const RIWAYAT_KEY = "riwayatSaya";

// seed demo data pertama kali
if (!localStorage.getItem("seeded")) {
  const demo = [
    { nama: "Ahmad Fauzi", nim: "211001" }, { nama: "Bunga Salsabila", nim: "211002" },
    { nama: "Candra Wijaya", nim: "211003" }, { nama: "Dewi Anjani", nim: "211004" },
    { nama: "Eko Prasetyo", nim: "211005" }, { nama: "Fitri Handayani", nim: "211006" },
    { nama: "Gilang Ramadhan", nim: "211007" }, { nama: "Hana Puspita", nim: "211008" },
  ];
  const st = ["hadir", "hadir", "hadir", "hadir", "hadir", "izin", "hadir", "sakit"];
  const st2 = ["hadir", "hadir", "izin", "hadir", "hadir", "hadir", "alfa", "hadir"];
  const t1 = new Date(); t1.setDate(t1.getDate() - 1);
  const t2 = new Date(); t2.setDate(t2.getDate() - 2);
  const fmt = d => d.toISOString().slice(0, 10);
  absensi = { [fmt(t1)]: {}, [fmt(t2)]: {} };
  demo.forEach((m, i) => { absensi[fmt(t1)][m.nim] = st[i]; absensi[fmt(t2)][m.nim] = st2[i]; });
  mahasiswa = demo;
  localStorage.setItem(RIWAYAT_KEY, JSON.stringify({
    "211002": [{ tgl: fmt(t1), mk: "Pemrograman Web", status: "hadir" }, { tgl: fmt(t2), mk: "Basis Data", status: "hadir" }]
  }));
  simpan();
  localStorage.setItem("seeded", "1");
}

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtTgl = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

function simpan() {
  localStorage.setItem("mhs", JSON.stringify(mahasiswa));
  localStorage.setItem("absensi", JSON.stringify(absensi));
}

// ===== Toast =====
const ICONS = {
  ok: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
  err: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',
  warn: '<svg viewBox="0 0 24 24"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
};
function toast(msg, type = "info") {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `${ICONS[type]}<span>${esc(msg)}</span>`;
  $("toasts").appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 300); }, 3200);
}

// ===== Modal =====
function modal(html, actions = []) {
  const box = $("modalBox");
  box.innerHTML = html + `<div class="modal-actions">${actions.map((a, i) =>
    `<button class="${a.cls || "btn-ghost"}" data-act="${i}">${esc(a.label)}</button>`).join("")}</div>`;
  $("modalBack").classList.remove("hidden");
  box.querySelectorAll("[data-act]").forEach((b) =>
    b.addEventListener("click", () => { const fn = actions[+b.dataset.act].act; fn && fn(); }));
}
function closeModal() { $("modalBack").classList.add("hidden"); }
$("modalBack").addEventListener("click", (e) => { if (e.target === $("modalBack")) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

// ===== Animated counter =====
function countUp(el, target, suffix = "") {
  const dur = 900, t0 = performance.now();
  const step = (t) => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ===== Login =====
let roleLogin = "admin";
document.querySelectorAll(".role-btn").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".role-btn").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    roleLogin = b.dataset.role;
    $("loginEmail").value = roleLogin + "@kampus.ac.id";
  }));

$("togglePass").addEventListener("click", () => {
  const p = $("loginPass");
  p.type = p.type === "password" ? "text" : "password";
});

$("formLogin").addEventListener("submit", (e) => {
  e.preventDefault();
  const btn = $("btnLogin");
  btn.disabled = true;
  btn.innerHTML = '<span class="btn-label">Memverifikasi…</span>';
  setTimeout(() => {
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-label">Masuk ke Dashboard</span>';
    const namaUser = { admin: "Administrator", dosen: "Dr. Rina Kartika, M.Kom", mahasiswa: "Bunga Salsabila" }[roleLogin];
    sesi = { role: roleLogin, nama: namaUser, email: $("loginEmail").value };
    localStorage.setItem("sesi", JSON.stringify(sesi));
    masukApp();
    toast(`Selamat datang, ${roleLogin === "mahasiswa" ? "Bunga" : namaUser}! 👋`, "ok");
  }, 700);
});

const NAMA_DEFAULT = { admin: "Administrator", dosen: "Dr. Rina Kartika, M.Kom", mahasiswa: "Bunga Salsabila" };
function masukApp() {
  if (!sesi.nama) sesi.nama = NAMA_DEFAULT[sesi.role] || "Pengguna";
  $("pageLogin").classList.add("hidden");
  $("app").classList.remove("hidden");
  const inisial = sesi.nama.replace(/^(Dr\.|Prof\.)\s*/, "").trim()[0] || "U";
  $("sideAvatar").textContent = inisial.toUpperCase();
  $("sideName").textContent = sesi.nama;
  $("sideRole").textContent = ({ admin: "Administrator", dosen: "Dosen", mahasiswa: "Mahasiswa" })[sesi.role];
  buildNav();
  goto(MENU[sesi.role][0].id);
}

$("btnLogout").addEventListener("click", () => {
  modal(`<h3>Keluar dari aplikasi?</h3><p>Sesi kamu akan diakhiri dan kembali ke halaman login.</p>`,
    [{ label: "Batal" },
    {
      label: "Ya, Keluar", cls: "btn-primary", act: () => {
        sesi = null; localStorage.removeItem("sesi");
        $("app").classList.add("hidden");
        $("pageLogin").classList.remove("hidden");
      }
    }]);
});

// Sidebar mobile
$("btnSidebar").addEventListener("click", () => {
  if (window.innerWidth <= 900) $("app").classList.toggle("side-open");
  else $("app").classList.toggle("collapsed");
});

// ===== Navigasi =====
const MENU = {
  admin: [
    { id: "dashboard", label: "Dashboard", icon: '<path d="M3 12h7V3H3v9Zm0 9h7v-6H3v6Zm11 0h7v-9h-7v9Zm0-12h7V3h-7v6Z"/>' },
    { id: "kelola", label: "Kelola Mahasiswa", icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>' },
    { id: "absensi", label: "Input Absensi", icon: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
    { id: "rekap", label: "Rekap & Laporan", icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>' },
  ],
  dosen: [
    { id: "dashboard", label: "Dashboard", icon: '<path d="M3 12h7V3H3v9Zm0 9h7v-6H3v6Zm11 0h7v-9h-7v9Zm0-12h7V3h-7v6Z"/>' },
    { id: "sesi", label: "Sesi Absensi", icon: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>' },
    { id: "rekap", label: "Rekap Kelas", icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>' },
  ],
  mahasiswa: [
    { id: "dashboard", label: "Dashboard", icon: '<path d="M3 12h7V3H3v9Zm0 9h7v-6H3v6Zm11 0h7v-9h-7v9Zm0-12h7V3h-7v6Z"/>' },
    { id: "absen", label: "Lakukan Absensi", icon: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
    { id: "riwayat", label: "Riwayat Absensi", icon: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>' },
  ],
};

let halamanAktif = "dashboard";

function buildNav() {
  const nav = $("sideNav");
  nav.innerHTML = `<div class="nav-group">Menu Utama</div>`;
  MENU[sesi.role].forEach((m) => {
    nav.innerHTML += `<a href="#" class="nav-item" data-page="${m.id}">
      <svg viewBox="0 0 24 24" fill="none">${m.icon}</svg><span>${m.label}</span></a>`;
  });
  nav.innerHTML += `<div class="nav-group">Lainnya</div>
    <a href="#" class="nav-item" data-lainnya="1"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg><span>Pengaturan</span></a>`;
  nav.querySelectorAll(".nav-item").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    if (a.dataset.page) goto(a.dataset.page);
    else toast("Halaman pengaturan segera hadir", "info");
    $("app").classList.remove("side-open");
  }));
}

function goto(page) {
  halamanAktif = page;
  document.querySelectorAll(".nav-item").forEach((a) =>
    a.classList.toggle("active", a.dataset.page === page));
  const menu = MENU[sesi.role].find((m) => m.id === page);
  $("topbarTitle").textContent = menu ? menu.label : "Dashboard";
  const c = $("content");
  c.innerHTML = "";
  // skeleton loading
  c.innerHTML = `<div class="grid cols-4">
    <div class="skeleton" style="height:104px"></div><div class="skeleton" style="height:104px"></div>
    <div class="skeleton" style="height:104px"></div><div class="skeleton" style="height:104px"></div></div>
    <div class="skeleton" style="height:220px;margin-top:18px"></div>`;
  setTimeout(() => {
    c.innerHTML = "";
    ({ admin: renderAdmin, dosen: renderDosen, mahasiswa: renderMhs })[sesi.role](page, c);
  }, 350);
}

/* ============ Komponen bersama ============ */
function badge(status) {
  const map = { hadir: ["Hadir", "st-hadir"], izin: ["Izin", "st-izin"], sakit: ["Sakit", "st-sakit"], alfa: ["Alfa", "st-alfa"] };
  if (!map[status]) return `<span class="st-badge st-none"><i></i>Belum diisi</span>`;
  return `<span class="st-badge ${map[status][1]}"><i></i>${map[status][0]}</span>`;
}

function selectStatus(nim, val) {
  return `<select class="attendance-select ${val ? "s-" + val : ""}" data-nim="${esc(nim)}">
    <option value="" ${!val ? "selected" : ""}>— pilih —</option>
    ${["hadir", "izin", "sakit", "alfa"].map(s => `<option value="${s}" ${val === s ? "selected" : ""}>${s[0].toUpperCase() + s.slice(1)}</option>`).join("")}
  </select>`;
}

function pasangSelect(container, tgl) {
  container.querySelectorAll(".attendance-select").forEach((sel) =>
    sel.addEventListener("change", () => {
      const nim = sel.dataset.nim, val = sel.value;
      if (!absensi[tgl]) absensi[tgl] = {};
      if (val) absensi[tgl][nim] = val; else delete absensi[tgl][nim];
      simpan();
      sel.className = `attendance-select ${val ? "s-" + val : ""}`;
      // catat riwayat mahasiswa
      if (val) {
        const riwayat = JSON.parse(localStorage.getItem(RIWAYAT_KEY) || "{}");
        (riwayat[nim] = riwayat[nim] || []).unshift({ tgl, mk: "Pemrograman Web", status: val });
        localStorage.setItem(RIWAYAT_KEY, JSON.stringify(riwayat));
      }
      const nama = (mahasiswa.find(m => m.nim === nim) || {}).nama || nim;
      toast(`${nama} → ${val ? val[0].toUpperCase() + val.slice(1) : "direset"}`, val === "alfa" ? "warn" : "ok");
    }));
}

function hitungHari(tgl) {
  const h = { hadir: 0, izin: 0, sakit: 0, alfa: 0 };
  Object.values(absensi[tgl] || {}).forEach((s) => h[s] !== undefined && h[s]++);
  return h;
}

function rekapTotal() {
  const r = {};
  mahasiswa.forEach((m) => (r[m.nim] = { hadir: 0, izin: 0, sakit: 0, alfa: 0 }));
  Object.values(absensi).forEach((hari) =>
    Object.entries(hari).forEach(([nim, s]) => { if (r[nim]) r[nim][s] !== undefined && r[nim][s]++; }));
  return r;
}

// grafik batang mingguan (7 hari terakhir yang ada data)
function grafikBatang(el, data) {
  const max = Math.max(...data.map((d) => d.v), 1);
  el.innerHTML = data.map((d, i) =>
    `<div class="bar-col" title="${d.l}: ${d.v} mahasiswa">
      <span class="bar-val">${d.v}</span>
      <div class="bar ${i % 2 ? "alt" : ""}" style="height:${Math.max((d.v / max) * 100, 4)}%;animation-delay:${i * 70}ms"></div>
      <span class="bar-lbl">${d.l}</span>
    </div>`).join("");
}

// donut SVG
function donut(el, seg, centerLabel, centerSub) {
  const total = seg.reduce((a, s) => a + s.v, 0) || 1;
  const C = 2 * Math.PI * 60;
  let acc = 0;
  let html = "";
  seg.forEach((s) => {
    if (!s.v) return;
    const len = (s.v / total) * C;
    html += `<circle cx="85" cy="85" r="60" stroke="${s.c}" fill="none" stroke-width="17" stroke-linecap="butt"
      stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}" />`;
    acc += len;
  });
  el.innerHTML = `<svg viewBox="0 0 170 170"><circle class="track" cx="85" cy="85" r="60"/>${html}</svg>
    <div class="donut-center"><b>${centerLabel}</b><span>${centerSub}</span></div>`;
}

function ring(el, pct, color) {
  const C = 2 * Math.PI * 50;
  el.innerHTML = `<svg viewBox="0 0 110 110"><circle class="track" cx="55" cy="55" r="50"/>
    <circle class="ring-fg" cx="55" cy="55" r="50" stroke="${color}" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="stroke-dashoffset:${C * (1 - pct / 100)}"/></svg>
    <div class="ring-center"><b>${pct}%</b></div>`;
}

function waveIlustrasi() {
  return `<div class="wave-deco"><svg viewBox="0 0 200 140" fill="none">
    <circle cx="150" cy="34" r="20" stroke="rgba(255,255,255,.7)"/>
    <path d="M40 120 Q80 70 120 120 T200 120" stroke="rgba(255,255,255,.55)"/>
    <path d="M0 100 Q50 60 90 100 T180 100" stroke="rgba(34,211,238,.6)"/>
    <rect x="30" y="60" width="52" height="40" rx="8" stroke="rgba(255,255,255,.6)"/>
    <path d="M56 40 30 60h52L56 40Z" stroke="rgba(255,255,255,.6)"/>
  </svg></div>`;
}

/* ============ DASHBOARD ADMIN ============ */
function renderAdmin(page, c) {
  const tgl = todayISO();
  const h = hitungHari(tgl);
  const rekap = rekapTotal();
  const pctKehadiran = mahasiswa.length ? Math.round((h.hadir / mahasiswa.length) * 100) : 0;

  if (page === "dashboard") {
    // data grafik 7 hari
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const hh = hitungHari(iso);
      data.push({ l: d.toLocaleDateString("id-ID", { weekday: "short" }), v: hh.hadir });
    }

    c.innerHTML = `
      <div class="welcome">
        ${waveIlustrasi()}
        <h2>Selamat Datang, Administrator! 👋</h2>
        <p>Pantau kehadiran mahasiswa seluruh kampus hari ini, ${fmtTgl(tgl)}.</p>
        <div class="pill-row">
          <span class="pill">📅 ${fmtTgl(tgl)}</span>
          <span class="pill">🎓 ${mahasiswa.length} mahasiswa aktif</span>
        </div>
      </div>

      <div class="grid cols-4">
        <div class="card hover"><div class="stat">
          <div class="ic blue"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
          <div><div class="num" data-count="${mahasiswa.length}">0</div><div class="lbl">Total Mahasiswa</div></div>
        </div></div>
        <div class="card hover"><div class="stat">
          <div class="ic green"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></div>
          <div><div class="num" data-count="${h.hadir}">0</div><div class="lbl">Hadir Hari Ini</div><div class="trend up">▲ ${pctKehadiran}% kehadiran</div></div>
        </div></div>
        <div class="card hover"><div class="stat">
          <div class="ic amber"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/></svg></div>
          <div><div class="num" data-count="${h.izin + h.sakit}">0</div><div class="lbl">Izin &amp; Sakit</div><div class="trend down">▼ perlu tindak lanjut</div></div>
        </div></div>
        <div class="card hover"><div class="stat">
          <div class="ic violet"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div>
          <div><div class="num" data-count="${h.alfa}">0</div><div class="lbl">Alfa Hari Ini</div><div class="trend down">▼ pantau terus</div></div>
        </div></div>
      </div>

      <div class="grid cols-2" style="margin-top:18px">
        <div class="card">
          <div class="card-head"><h3>Grafik Kehadiran 7 Hari</h3>
            <span class="mini-stat">Mahasiswa hadir / hari</span></div>
          <div class="chart-bars" id="chart"></div>
          <div class="legend" style="margin-top:14px">
            <span><i style="background:#2456e6"></i>Hadir</span>
            <span><i style="background:#22d3ee"></i>Data harian</span>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Status Kehadiran Hari Ini</h3><span class="mini-stat">${fmtTgl(tgl)}</span></div>
          <div class="donut-wrap">
            <div class="donut" id="donut"></div>
            <div class="donut-legend" id="dleg"></div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:18px">
        <div class="card-head"><h3>Aktivitas Terbaru</h3><button class="btn-ghost" id="goAbsen">Input Absensi</button></div>
        <div class="table-scroll"><table class="tbl"><thead>
          <tr><th>NIM</th><th>Nama</th><th>Status</th></tr></thead><tbody>
          ${mahasiswa.slice(0, 6).map((m) => `<tr><td>${esc(m.nim)}</td><td>${esc(m.nama)}</td>
            <td>${badge((absensi[tgl] || {})[m.nim])}</td></tr>`).join("") || `<tr><td colspan="3" class="empty">Belum ada data</td></tr>`}
        </tbody></table></div>
      </div>`;

    grafikBatang($("chart"), data);
    donut($("donut"), [
      { v: h.hadir, c: "#10b981" }, { v: h.izin, c: "#f59e0b" },
      { v: h.sakit, c: "#8b5cf6" }, { v: h.alfa, c: "#ef4444" },
    ], `${h.hadir + h.izin + h.sakit + h.alfa}<small style="font-size:13px">/${mahasiswa.length}</small>`, "Sudah diabsen");
    $("dleg").innerHTML = [["Hadir", "#10b981", h.hadir], ["Izin", "#f59e0b", h.izin], ["Sakit", "#8b5cf6", h.sakit], ["Alfa", "#ef4444", h.alfa]]
      .map(([l, cc, v]) => `<div class="row"><i style="background:${cc}"></i>${l}<b>${v}</b></div>`).join("");
    c.querySelectorAll(".num").forEach((el) => countUp(el, +el.dataset.count));
    $("goAbsen").addEventListener("click", () => goto("absensi"));
  }

  if (page === "kelola") {
    c.innerHTML = `
      <div class="card">
        <div class="card-head"><h3>Tambah Mahasiswa</h3><span class="mini-stat">${mahasiswa.length} terdaftar</span></div>
        <form id="formMhs" class="form-row">
          <input class="inp" id="fNama" placeholder="Nama lengkap mahasiswa" required>
          <input class="inp" id="fNim" placeholder="NIM" required style="max-width:200px">
          <button class="btn-primary" type="submit">
            <svg viewBox="0 0 24 24" style="width:17px;height:17px"><path d="M12 5v14M5 12h14"/></svg> Tambah</button>
        </form>
      </div>
      <div class="card" style="margin-top:18px">
        <div class="card-head"><h3>Daftar Mahasiswa</h3></div>
        <div class="table-scroll"><table class="tbl"><thead>
          <tr><th>No</th><th>NIM</th><th>Nama</th><th>Total Hadir</th><th>Alfa</th><th></th></tr></thead><tbody>
          ${mahasiswa.map((m, i) => {
      const r = rekap[m.nim]; return `<tr>
            <td>${i + 1}</td><td>${esc(m.nim)}</td><td>${esc(m.nama)}</td>
            <td><span class="st-badge st-hadir"><i></i>${r.hadir}</span></td>
            <td><span class="st-badge st-alfa"><i></i>${r.alfa}</span></td>
            <td><button class="del-icon" data-nim="${esc(m.nim)}" title="Hapus"><svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg></button></td>
          </tr>`;
    }).join("") || `<tr><td colspan="6" class="empty">Belum ada mahasiswa</td></tr>`}
        </tbody></table></div>
      </div>`;

    $("formMhs").addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = $("fNama").value.trim(), nim = $("fNim").value.trim();
      if (mahasiswa.some((m) => m.nim === nim)) return toast("NIM sudah terdaftar!", "err");
      mahasiswa.push({ nama, nim }); simpan();
      toast(`${nama} berhasil ditambahkan`, "ok");
      goto("kelola");
    });
    c.querySelectorAll(".del-icon").forEach((b) => b.addEventListener("click", () => {
      const m = mahasiswa.find((x) => x.nim === b.dataset.nim);
      modal(`<h3>Hapus ${esc(m.nama)}?</h3><p>Data mahasiswa ini akan dihapus permanen dari daftar.</p>`,
        [{ label: "Batal" }, {
          label: "Hapus", cls: "btn-primary", act: () => {
            mahasiswa = mahasiswa.filter((x) => x.nim !== m.nim); simpan();
            toast("Mahasiswa dihapus", "warn"); goto("kelola");
          }
        }]);
    }));
  }

  if (page === "absensi") {
    c.innerHTML = `
      <div class="card">
        <div class="card-head"><h3>Input Absensi Harian</h3>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
            <input type="date" class="inp" id="tglAbsen" value="${tgl}" style="max-width:190px">
            <button class="btn-ghost" id="btnSemua">✓ Hadir Semua</button>
            <button class="btn-ghost" id="btnCsv">⬇ Ekspor CSV</button>
          </div></div>
        <p class="muted" style="font-size:13.5px;margin-bottom:14px" id="lblTgl">${fmtTgl(tgl)}</p>
        <div id="areaAbsen"></div>
      </div>`;

    const renderAbsen = () => {
      const t = $("tglAbsen").value, hh = hitungHari(t);
      $("lblTgl").textContent = fmtTgl(t);
      $("areaAbsen").innerHTML = `
        <div class="grid cols-4" style="margin-bottom:16px">
          <div class="card hover" style="padding:16px"><div class="stat"><div class="ic green" style="width:42px;height:42px"><svg viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M20 6 9 17l-5-5"/></svg></div><div><div class="num" style="font-size:21px">${hh.hadir}</div><div class="lbl">Hadir</div></div></div></div>
          <div class="card hover" style="padding:16px"><div class="stat"><div class="ic amber" style="width:42px;height:42px"><svg viewBox="0 0 24 24" style="width:18px;height:18px"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></div><div><div class="num" style="font-size:21px">${hh.izin}</div><div class="lbl">Izin</div></div></div></div>
          <div class="card hover" style="padding:16px"><div class="stat"><div class="ic violet" style="width:42px;height:42px"><svg viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M8 2h8M12 22a9 9 0 1 0 0-18 4.5 4.5 0 0 0 0 9 4.5 4.5 0 0 1 0 9Z"/></svg></div><div><div class="num" style="font-size:21px">${hh.sakit}</div><div class="lbl">Sakit</div></div></div></div>
          <div class="card hover" style="padding:16px"><div class="stat"><div class="ic blue" style="width:42px;height:42px"><svg viewBox="0 0 24 24" style="width:18px;height:18px"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg></div><div><div class="num" style="font-size:21px">${hh.alfa}</div><div class="lbl">Alfa</div></div></div></div>
        </div>
        <div class="table-scroll"><table class="tbl"><thead>
          <tr><th>No</th><th>NIM</th><th>Nama</th><th>Status Kehadiran</th></tr></thead><tbody>
          ${mahasiswa.map((m, i) => `<tr><td>${i + 1}</td><td>${esc(m.nim)}</td><td>${esc(m.nama)}</td>
            <td>${selectStatus(m.nim, (absensi[t] || {})[m.nim])}</td></tr>`).join("") || `<tr><td colspan="4" class="empty">Tambahkan mahasiswa dulu di menu Kelola</td></tr>`}
        </tbody></table></div>`;
      pasangSelect($("areaAbsen"), t);
    };
    renderAbsen();
    $("tglAbsen").addEventListener("change", renderAbsen);
    $("btnSemua").addEventListener("click", () => {
      const t = $("tglAbsen").value;
      if (!absensi[t]) absensi[t] = {};
      mahasiswa.forEach((m) => (absensi[t][m.nim] = "hadir"));
      simpan(); renderAbsen(); toast("Semua mahasiswa ditandai hadir", "ok");
    });
    $("btnCsv").addEventListener("click", () => {
      const t = $("tglAbsen").value, d = absensi[t] || {};
      let csv = "NIM,Nama,Status\n";
      mahasiswa.forEach((m) => (csv += `"${m.nim}","${m.nama}","${d[m.nim] || "belum diisi"}"\n`));
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
      a.download = `absensi-${t}.csv`; a.click();
      toast("Laporan CSV diunduh", "ok");
    });
  }

  if (page === "rekap") {
    c.innerHTML = `<div class="card">
      <div class="card-head"><h3>Rekap Total Seluruh Tanggal</h3><span class="mini-stat">${Object.keys(absensi).length} hari tercatat</span></div>
      <div class="table-scroll"><table class="tbl"><thead>
        <tr><th>NIM</th><th>Nama</th><th>Hadir</th><th>Izin</th><th>Sakit</th><th>Alfa</th><th>% Hadir</th></tr></thead><tbody>
        ${mahasiswa.map((m) => {
      const r = rekap[m.nim];
      const tot = r.hadir + r.izin + r.sakit + r.alfa;
      const pct = tot ? Math.round((r.hadir / tot) * 100) : 0;
      return `<tr><td>${esc(m.nim)}</td><td>${esc(m.nama)}</td>
            <td><span class="st-badge st-hadir"><i></i>${r.hadir}</span></td>
            <td><span class="st-badge st-izin"><i></i>${r.izin}</span></td>
            <td><span class="st-badge st-sakit"><i></i>${r.sakit}</span></td>
            <td><span class="st-badge st-alfa"><i></i>${r.alfa}</span></td>
            <td><div class="kpi-row" style="margin:0"><div class="kpi-bar"><i style="width:${pct}%"></i></div><span>${pct}%</span></div></td></tr>`;
    }).join("") || `<tr><td colspan="7" class="empty">Belum ada data</td></tr>`}
      </tbody></table></div></div>`;
  }
}

/* ============ DASHBOARD DOSEN ============ */
const JADWAL = [
  { jam: "07:30", selesai: "09:10", mk: "Pemrograman Web", kelas: "TI-3A · R. Lab 2", sks: 3, warna: "c-blue" },
  { jam: "10:00", selesai: "12:40", mk: "Basis Data", kelas: "TI-3B · R. 402", sks: 3, warna: "c-violet" },
  { jam: "13:00", selesai: "14:40", mk: "Struktur Data", kelas: "TI-2A · R. 305", sks: 2, warna: "c-cyan" },
  { jam: "15:00", selesai: "16:40", mk: "Kecerdasan Buatan", kelas: "TI-4A · R. 501", sks: 2, warna: "c-indigo" },
];

function renderDosen(page, c) {
  const tgl = todayISO();
  const h = hitungHari(tgl);
  const rekap = rekapTotal();
  const pctKelas = mahasiswa.length ? Math.round((h.hadir / mahasiswa.length) * 100) : 0;

  if (page === "dashboard") {
    const data = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      data.push({ l: d.toLocaleDateString("id-ID", { weekday: "short" }), v: hitungHari(iso).hadir });
    }
    c.innerHTML = `
      <div class="welcome">
        ${waveIlustrasi()}
        <h2>Selamat Mengajar, Bu Rina! 📚</h2>
        <p>Anda memiliki <b>4 kelas</b> terjadwal hari ini. Kehadiran kelas hari ini ${pctKelas}%.</p>
        <div class="pill-row">
          <span class="pill">🗓️ ${fmtTgl(tgl)}</span>
          <span class="pill">⏰ Kelas berikutnya 07:30</span>
        </div>
      </div>

      <div class="grid cols-4">
        <div class="card hover"><div class="stat">
          <div class="ic blue"><svg viewBox="0 0 24 24"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg></div>
          <div><div class="num" data-count="4">0</div><div class="lbl">Kelas Hari Ini</div></div>
        </div></div>
        <div class="card hover"><div class="stat">
          <div class="ic green"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></div>
          <div><div class="num" data-count="${h.hadir}">0</div><div class="lbl">Hadir Hari Ini</div><div class="trend up">▲ ${pctKelas}%</div></div>
        </div></div>
        <div class="card hover"><div class="stat">
          <div class="ic amber"><svg viewBox="0 0 24 24"><path d="M12 20h9M3 20h9M12 4h9M3 4h9"/><circle cx="12" cy="4" r="2"/><circle cx="12" cy="20" r="2"/></svg></div>
          <div><div class="num" data-count="${h.izin + h.sakit}">0</div><div class="lbl">Izin / Sakit</div></div>
        </div></div>
        <div class="card hover"><div class="stat">
          <div class="ic violet"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg></div>
          <div><div class="num" data-count="${h.alfa}">0</div><div class="lbl">Alfa</div></div>
        </div></div>
      </div>

      <div class="grid cols-2" style="margin-top:18px">
        <div class="card">
          <div class="card-head"><h3>Jadwal Mengajar Hari Ini</h3>
            <button class="cta-big" style="padding:10px 18px;font-size:13.5px" id="btnBukaSesi">
              <svg viewBox="0 0 24 24" style="width:17px;height:17px"><path d="M12 5v14M5 12h14"/></svg> Buat Sesi Absensi</button></div>
          ${JADWAL.map((j) => `
            <div class="jadwal">
              <div class="time"><b>${j.jam}</b><span>${j.selesai}</span></div>
              <div class="info"><b>${j.mk}</b><span>${j.kelas} · ${j.sks} SKS</span></div>
              <span class="st-badge ${h.hadir > 0 ? "st-hadir" : "st-none"}"><i></i>${h.hadir > 0 ? "Selesai" : "Belum"}</span>
            </div>`).join("")}
        </div>
        <div>
          <div class="card">
            <div class="card-head"><h3>Statistik Kehadiran</h3><span class="mini-stat">5 hari terakhir</span></div>
            <div class="chart-bars" id="chartD"></div>
          </div>
          <div class="card" style="margin-top:18px">
            <div class="card-head"><h3>Mata Kuliah Diampu</h3></div>
            <div class="grid cols-2eq" style="gap:12px">
              ${JADWAL.map((j) => `<div class="course ${j.warna}">
                <div class="code">${j.sks} SKS · ${j.jam}</div><h4>${j.mk}</h4>
                <div class="meta">${j.kelas}</div>
                <div class="foot"><span>32 mahasiswa</span><span style="background:rgba(255,255,255,.2);padding:4px 10px;border-radius:99px">Aktif</span></div>
              </div>`).join("")}
            </div>
          </div>
        </div>
      </div>`;

    grafikBatang($("chartD"), data);
    c.querySelectorAll(".num").forEach((el) => countUp(el, +el.dataset.count));
    $("btnBukaSesi").addEventListener("click", () => goto("sesi"));
  }

  if (page === "sesi") {
    c.innerHTML = `<div class="card">
      <div class="card-head"><h3>Sesi Absensi — Pemrograman Web (TI-3A)</h3>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <input type="date" class="inp" id="tglSesi" value="${tgl}" style="max-width:180px">
          <button class="btn-primary" id="btnSelesaiSesi">✓ Tutup Sesi &amp; Simpan</button>
        </div></div>
      <p class="muted" style="font-size:13.5px;margin-bottom:14px" id="lblSesi">${fmtTgl(tgl)}</p>
      <div id="areaSesi"></div></div>`;

    const renderSesi = () => {
      const t = $("tglSesi").value, hh = hitungHari(t);
      $("lblSesi").textContent = fmtTgl(t);
      $("areaSesi").innerHTML = `
        <div class="grid cols-2" style="margin-bottom:16px">
          <div class="ring-card card" style="box-shadow:none;border:1.5px solid var(--line)">
            <div class="ring" id="ringD"></div>
            <div><b style="font-size:17px">Kehadiran kelas</b>
              <p class="muted" style="font-size:13px">${hh.hadir} dari ${mahasiswa.length} mahasiswa hadir</p></div>
          </div>
          <div class="card" style="box-shadow:none;border:1.5px solid var(--line);display:flex;align-items:center">
            <div class="donut" id="donutD" style="width:130px;height:130px"></div>
            <div class="donut-legend" id="dlegD" style="margin-left:20px"></div>
          </div>
        </div>
        <div class="table-scroll"><table class="tbl"><thead>
          <tr><th>No</th><th>Nama Mahasiswa</th><th>NIM</th><th>Status</th></tr></thead><tbody>
          ${mahasiswa.map((m, i) => `<tr><td>${i + 1}</td><td>${esc(m.nama)}</td><td>${esc(m.nim)}</td>
            <td>${selectStatus(m.nim, (absensi[t] || {})[m.nim])}</td></tr>`).join("")}
        </tbody></table></div>`;
      pasangSelect($("areaSesi"), t);
      ring($("ringD"), mahasiswa.length ? Math.round((hh.hadir / mahasiswa.length) * 100) : 0, "#2456e6");
      donut($("donutD"), [
        { v: hh.hadir, c: "#10b981" }, { v: hh.izin, c: "#f59e0b" },
        { v: hh.sakit, c: "#8b5cf6" }, { v: hh.alfa, c: "#ef4444" }], `${hh.hadir}`, "Hadir");
      $("dlegD").innerHTML = [["Hadir", "#10b981", hh.hadir], ["Izin", "#f59e0b", hh.izin], ["Sakit", "#8b5cf6", hh.sakit], ["Alfa", "#ef4444", hh.alfa]]
        .map(([l, cc, v]) => `<div class="row"><i style="background:${cc}"></i>${l}<b>${v}</b></div>`).join("");
    };
    renderSesi();
    $("tglSesi").addEventListener("change", renderSesi);
    $("btnSelesaiSesi").addEventListener("click", () => {
      modal(`<h3>Tutup sesi absensi?</h3><p>Sesi absensi hari ini akan disimpan dan tidak bisa diubah setelah sesi ditutup (simulasi).</p>`,
        [{ label: "Batal" }, { label: "Tutup Sesi", cls: "btn-primary", act: () => toast("Sesi absensi berhasil ditutup & tersimpan", "ok") }]);
    });
  }

  if (page === "rekap") {
    const r = rekapTotal();
    c.innerHTML = `<div class="card">
      <div class="card-head"><h3>Rekap Kelas — Seluruh Periode</h3><button class="btn-ghost" id="csvD">⬇ Ekspor CSV</button></div>
      <div class="table-scroll"><table class="tbl"><thead>
        <tr><th>NIM</th><th>Nama</th><th>Hadir</th><th>Izin</th><th>Sakit</th><th>Alfa</th><th>%</th></tr></thead><tbody>
        ${mahasiswa.map((m) => {
      const x = r[m.nim]; const tot = x.hadir + x.izin + x.sakit + x.alfa;
      const pct = tot ? Math.round((x.hadir / tot) * 100) : 0;
      return `<tr><td>${esc(m.nim)}</td><td>${esc(m.nama)}</td><td>${x.hadir}</td><td>${x.izin}</td><td>${x.sakit}</td><td>${x.alfa}</td>
            <td><div class="kpi-row" style="margin:0"><div class="kpi-bar"><i style="width:${pct}%"></i></div><span>${pct}%</span></div></td></tr>`;
    }).join("")}
      </tbody></table></div></div>`;
    $("csvD").addEventListener("click", () => {
      let csv = "NIM,Nama,Hadir,Izin,Sakit,Alfa\n";
      mahasiswa.forEach((m) => { const x = r[m.nim]; csv += `"${m.nim}","${m.nama}",${x.hadir},${x.izin},${x.sakit},${x.alfa}\n`; });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
      a.download = "rekap-kelas.csv"; a.click();
      toast("Rekap diunduh", "ok");
    });
  }
}

/* ============ DASHBOARD MAHASISWA ============ */
function renderMhs(page, c) {
  const tgl = todayISO();
  const nimSaya = "211002"; // Bunga (akun demo)
  const riwayat = (JSON.parse(localStorage.getItem(RIWAYAT_KEY) || "{}")[nimSaya] || []);
  const tot = { hadir: 0, izin: 0, sakit: 0, alfa: 0 };
  riwayat.forEach((r) => tot[r.status] !== undefined && tot[r.status]++);
  const totalPertemuan = tot.hadir + tot.izin + tot.sakit + tot.alfa || 8;
  const pct = Math.round((tot.hadir / totalPertemuan) * 100);

  if (page === "dashboard") {
    c.innerHTML = `
      <div class="welcome">
        ${waveIlustrasi()}
        <h2>Hai, Bunga! 🌸</h2>
        <p>Jangan lupa absen kuliah hari ini. Kehadiranmu saat ini <b>${pct}%</b> — ${pct >= 75 ? "pertahankan!" : "ayo tingkatkan!"}</p>
        <div class="pill-row">
          <span class="pill">📅 ${fmtTgl(tgl)}</span>
          <span class="pill">🎯 Target kehadiran minimal 75%</span>
        </div>
      </div>

      <div class="grid cols-2" style="margin-bottom:18px">
        <div class="card">
          <div class="card-head"><h3>Persentase Kehadiran</h3></div>
          <div class="ring-card">
            <div class="ring" id="ringM"></div>
            <div class="donut-legend">
              <div class="row"><i style="background:#10b981"></i>Hadir<b>${tot.hadir}</b></div>
              <div class="row"><i style="background:#f59e0b"></i>Izin<b>${tot.izin}</b></div>
              <div class="row"><i style="background:#8b5cf6"></i>Sakit<b>${tot.sakit}</b></div>
              <div class="row"><i style="background:#ef4444"></i>Alfa<b>${tot.alfa}</b></div>
            </div>
          </div>
          <div class="kpi-row"><div class="kpi-bar"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Absensi Hari Ini</h3><span class="mini-stat">${fmtTgl(tgl)}</span></div>
          <div style="text-align:center;padding:12px 0 20px">
            <div style="font-size:14px;color:var(--txt-2);font-weight:600;margin-bottom:14px">Pemrograman Web · 07:30 · Lab 2</div>
            <button class="cta-big" id="btnAbsenSekarang">
              <svg viewBox="0 0 24 24" style="width:20px;height:20px"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
              Lakukan Absensi</button>
            <p class="muted" style="font-size:12.5px;margin-top:12px">Buka sebelum sesi ditutup pukul 09:10</p>
          </div>
        </div>
      </div>

      <div class="grid cols-2">
        <div class="card">
          <div class="card-head"><h3>Jadwal Kuliah Hari Ini</h3></div>
          <div class="timeline">
            ${JADWAL.map((j, i) => `<div class="tl-item ${i < 2 ? "done" : ""}">
              <div class="tl-time">${j.jam} – ${j.selesai}</div>
              <b>${j.mk}</b><span>${j.kelas}</span></div>`).join("")}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Riwayat Absensi Terakhir</h3><button class="btn-ghost" id="goRiwayat">Lihat Semua</button></div>
          <div class="table-scroll"><table class="tbl"><thead>
            <tr><th>Tanggal</th><th>Mata Kuliah</th><th>Status</th></tr></thead><tbody>
            ${riwayat.slice(0, 5).map((r) => `<tr><td>${r.tgl}</td><td>${esc(r.mk)}</td><td>${badge(r.status)}</td></tr>`).join("") || `<tr><td colspan="3" class="empty">Belum ada riwayat</td></tr>`}
          </tbody></table></div>
        </div>
      </div>`;

    ring($("ringM"), pct, pct >= 75 ? "#10b981" : "#f59e0b");
    $("btnAbsenSekarang").addEventListener("click", () => goto("absen"));
    $("goRiwayat").addEventListener("click", () => goto("riwayat"));
  }

  if (page === "absen") {
    c.innerHTML = `<div class="card" style="max-width:520px;margin:0 auto;text-align:center">
      <div class="ic green" style="width:64px;height:64px;margin:0 auto 18px;border-radius:20px">
        <svg viewBox="0 0 24 24" style="width:28px;height:28px"><path d="M20 6 9 17l-5-5"/></svg></div>
      <h3 style="font-size:20px;font-weight:800">Absensi Pemrograman Web</h3>
      <p class="muted" style="margin:6px 0 22px">${fmtTgl(tgl)} · 07:30 – 09:10 · Lab 2</p>
      <div class="grid cols-2eq" style="gap:12px" id="opsiAbsen">
        ${[["hadir", "Hadir", "#e7f8f1", "#059669"], ["izin", "Izin", "#fef4e2", "#b45309"], ["sakit", "Sakit", "#f1ecfe", "#7c3aed"], ["alfa", "Alfa", "#fdeaea", "#dc2626"]]
        .map(([v, l, bg, col]) => `<button class="card hover" data-st="${v}"
            style="padding:18px;font-weight:800;font-size:15px;color:${col};background:${bg};border:2px solid transparent">
            ${l[0].toUpperCase() + l.slice(1)}</button>`).join("")}
      </div></div>`;
    c.querySelectorAll("[data-st]").forEach((b) => b.addEventListener("click", () => {
      const st = b.dataset.st;
      const riwayatAll = JSON.parse(localStorage.getItem(RIWAYAT_KEY) || "{}");
      (riwayatAll[nimSaya] = riwayatAll[nimSaya] || []).unshift({ tgl, mk: "Pemrograman Web", status: st });
      localStorage.setItem(RIWAYAT_KEY, JSON.stringify(riwayatAll));
      modal(`<h3>Absensi terkirim 🎉</h3><p>Kamu tercatat <b>${st.toUpperCase()}</b> pada mata kuliah Pemrograman Web hari ini.</p>`,
        [{ label: "Lihat Riwayat", cls: "btn-primary", act: () => goto("riwayat") }]);
      toast(`Absensi ${st} berhasil dikirim`, "ok");
    }));
  }

  if (page === "riwayat") {
    c.innerHTML = `<div class="card">
      <div class="card-head"><h3>Riwayat Absensi Saya</h3><span class="mini-stat">${riwayat.length} pertemuan</span></div>
      <div class="table-scroll"><table class="tbl"><thead>
        <tr><th>Tanggal</th><th>Mata Kuliah</th><th>Status</th></tr></thead><tbody>
        ${riwayat.map((r) => `<tr><td>${fmtTgl(r.tgl)}</td><td>${esc(r.mk)}</td><td>${badge(r.status)}</td></tr>`).join("") || `<tr><td colspan="3" class="empty">Belum ada riwayat absensi</td></tr>`}
      </tbody></table></div></div>`;
  }
}

/* ============ Jam real-time ============ */
setInterval(() => {
  const el = $("clock");
  if (el) el.textContent = new Date().toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" }) + " · " +
    new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}, 1000);

/* ============ Init ============ */
if (sesi) masukApp();
