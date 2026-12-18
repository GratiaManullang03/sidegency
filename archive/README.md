# archive/

Situs statis SideGency sebelum migrasi ke Astro. **Folder ini read-only**: jangan diedit, hanya dibaca sebagai acuan.

## Isi `legacy/`

| File | Peran |
| --- | --- |
| `index.html`, `style.css`, `script.js` | Halaman utama. **Sumber kebenaran visual dan perilaku** untuk port Astro. |
| `404.html`, `404.js` | Halaman tidak ditemukan (cursor + spotlight tanpa GSAP). Juga acuan. |
| `SideGency.html` | Versi single-file yang lebih lama. Hanya arsip, **bukan** acuan. |

## Menjalankan

```bash
pnpm legacy   # python3 -m http.server 4322 -d archive/legacy
```

Lalu buka <http://localhost:4322/> dan <http://localhost:4322/404.html>. `404.html` memakai path absolut (`/style.css`, `/404.js`), jadi harus disajikan dari root `archive/legacy`.

Situs lama memuat font dari Google Fonts dan GSAP/Lenis dari CDN, jadi butuh koneksi internet.
