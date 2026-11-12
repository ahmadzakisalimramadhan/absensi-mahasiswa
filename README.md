# 📋 SIAKAD Absensi

Aplikasi web absensi mahasiswa dengan desain premium modern (SaaS dashboard style).
Dibangun dengan **HTML + CSS + JavaScript murni** — tanpa framework, tanpa build step.

✨ **Live demo:** `https://username.github.io/absensi-mahasiswa/` *(ganti sesuai URL-mu setelah deploy)*

## Fitur

| Role | Fitur |
|---|---|
| 🔐 Umum | Halaman login split-screen dengan pilihan role (Admin / Dosen / Mahasiswa) |
| 🛠️ Admin | Dashboard statistik, kelola mahasiswa, input absensi harian, rekap & ekspor CSV |
| 👨‍🏫 Dosen | Jadwal mengajar, sesi absensi kelas dengan progress ring & donut chart, rekap kelas |
| 🎓 Mahasiswa | Persentase kehadiran (circular progress), timeline jadwal, absensi mandiri, riwayat |

## Teknologi

- HTML5 + CSS3 (glassmorphism, gradient, animasi, responsive)
- Vanilla JavaScript (SPA routing sederhana)
- Grafik SVG buatan sendiri (bar chart, donut, progress ring)
- Penyimpanan data: `localStorage` browser

## Menjalankan Lokal

Cukup buka `index.html` di browser, atau:

```bash
npx serve .
```

**Akun demo:** pilih role di halaman login → password bebas diisi apa saja.

## Deploy Gratis

Aplikasi ini 100% statis sehingga bisa di-hosting gratis di:

- **GitHub Pages** — push ke repo → Settings → Pages → deploy dari branch `main`
- **Netlify** — drag & drop folder ke [app.netlify.com/drop](https://app.netlify.com/drop)
- **Vercel / Cloudflare Pages** — import repo Git

> ⚠️ Catatan: data absensi tersimpan di `localStorage` browser masing-masing pengguna (bukan server).
> Untuk data bersama multi-user, integrasikan backend seperti Supabase (gratis).

## Struktur

```
├── index.html   # Halaman login + shell aplikasi (SPA)
├── style.css    # Desain premium (deep navy, gradient, glassmorphism)
└── app.js       # Logika aplikasi, chart, toast, modal, storage
```

## Lisensi

MIT — bebas digunakan untuk keperluan pembelajaran.
