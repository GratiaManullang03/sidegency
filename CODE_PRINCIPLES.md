# Prinsip Pemrograman SideGency

Standar kode untuk landing page / company profile SideGency: satu situs statis Astro dengan tema kaset neo-brutalist (Side A membangun, Side B menjual). Berlaku untuk developer manusia maupun agen AI. Rencana migrasi ada di [`PLAN.md`](PLAN.md).

---

## 0. Cara memakai dokumen ini

**Tingkat aturan.**

| Tanda | Arti |
| --- | --- |
| **WAJIB** | Tidak boleh dilanggar tanpa pengecualian tertulis. |
| **SEBAIKNYA** | Default yang diharapkan. Boleh menyimpang dengan alasan jelas di kode atau di commit. |
| **HINDARI** | Pola yang hampir selalu menimbulkan masalah. |

**Urutan prioritas sumber aturan** (paling kuat di atas):

1. Keputusan yang tercatat di `CLAUDE.md` project.
2. Dokumen ini.
3. Konvensi resmi Astro, GSAP, Lenis, dan Tailwind.

**Pengecualian.** Kalau aturan WAJIB terpaksa dilanggar, tulis alasannya di komentar dekat kodenya dan di body commit. Pengecualian permanen dicatat di `CLAUDE.md`.

**Referensi perilaku.** Situs lama yang diarsipkan di `archive/legacy/` (`index.html`, `style.css`, `script.js`, `404.html`, `404.js`) adalah **sumber kebenaran visual dan perilaku**. `archive/legacy/SideGency.html` adalah versi single-file yang lebih lama, hanya untuk arsip, bukan acuan.

---

## 1. Tujuan dan prioritas

Kalau dua prinsip bertabrakan, ikuti urutan ini:

| # | Prioritas | Alasan |
| --- | --- | --- |
| 1 | Fidelity brand: palet, gaya neo-brutalist, motion language | Identitas SideGency; palet dikunci pemilik |
| 2 | Aksesibilitas dan responsif | Semua orang, semua layar, harus bisa memakai situs ini |
| 3 | Konten tetap terbaca tanpa JavaScript (progressive enhancement) | SEO dan ketahanan |
| 4 | Kejelasan kode: mudah dibaca dan dilacak | Kode lebih sering dibaca daripada ditulis |
| 5 | Performa | Penting, tapi diukur, bukan ditebak |
| 6 | Keringkasan | Paling rendah; jangan korbankan poin 1–5 |

---

## 2. Prinsip inti

### 2.1 Separation of concerns — WAJIB

Pisahkan **konten** (`src/data/`), **markup** (`.astro`), **gaya** (CSS), dan **perilaku** (`src/scripts/`). Satu modul punya satu alasan untuk berubah.

**Tes cepat:** kalau deskripsi sebuah fungsi butuh kata "dan", pecah fungsinya.

### 2.2 KISS dan YAGNI — WAJIB

- Bangun yang dibutuhkan sekarang, dengan cara paling sederhana yang benar.
- HINDARI abstraksi untuk kebutuhan yang belum ada: CMS, i18n multi-bahasa, theme switcher, framework UI.
- HINDARI helper untuk logika yang dipakai sekali dan pendek.
- SEBAIKNYA pakai early return daripada kondisi bersarang.

### 2.3 DRY dengan rule of three — SEBAIKNYA

Pengetahuan (palet, breakpoint, ID section, kurva easing, data brand) punya **satu sumber**. Kode yang kebetulan mirip boleh dibiarkan sampai muncul ketiga kalinya. Dua potong kode yang berubah karena alasan berbeda **bukan** duplikasi.

### 2.4 Explicit over implicit — SEBAIKNYA

- Dependency diterima sebagai parameter (misalnya `MotionContext`), bukan diambil diam-diam dari global.
- HINDARI side effect saat modul di-import. Modul mengekspor fungsi `init*()`; hanya `src/scripts/main.ts` yang memanggilnya.
- Nama menjelaskan maksud: `isFinePointer`, bukan `check`.
- HINDARI angka ajaib. Beri nama konstanta beserta satuannya: `const SEAM_MIN_PCT = 4`, `const PRELOAD_MS = 1100`.

### 2.5 Fail fast — WAJIB

- Environment variable divalidasi saat build lewat skema `astro:env` (§15.3).
- Data yang tidak konsisten (ID track ganda, mixtape merujuk track yang tidak ada, link nav ke section yang tidak ada) membuat `pnpm test` gagal.
- Elemen DOM yang wajib ada diambil lewat helper yang melempar error dengan pesan jelas (`mustGet('#knob')`), bukan `?.` yang diam-diam tidak melakukan apa-apa.

### 2.6 Progressive enhancement — WAJIB

- **Markup menyimpan state akhir.** HTML yang dirender berisi konten final (teks lengkap, angka komisi `Rp 2.450.000`, jawaban FAQ). JavaScript yang menyetel state awal sebelum animasi (`gsap.from` / `fromTo`).
- Tanpa JavaScript: preloader tidak tampil, semua section dan teks terbaca, link anchor bekerja, jawaban FAQ terlihat.
- `<html>` dirender dengan class `no-js`. Script inline pertama di `<head>` menggantinya menjadi `js`. CSS fallback memakai `.no-js`.

---

## 3. Stack dan versi

| Bagian | Pilihan | Catatan |
| --- | --- | --- |
| Framework | Astro 7 (`output: 'static'`) | Tanpa adapter server |
| Bahasa | TypeScript strict | |
| Styling | CSS custom properties + Tailwind CSS 4 lewat `@tailwindcss/vite` | Tanpa `tailwind.config.js`; konfigurasi di CSS (`@theme`) |
| Animasi | GSAP 3 (core, ScrollTrigger, Draggable) dari npm | Bukan CDN |
| Smooth scroll | Lenis 1.x dari npm | Satu instance untuk seluruh halaman |
| Font | Self-host lewat Fontsource: Archivo variable (sumbu `wdth` + `wght`), Space Mono 400/700 | Tanpa Google Fonts |
| SEO | `@astrojs/sitemap`, meta di `Base.astro` | |
| Test | Vitest (unit), Playwright (e2e + responsif) | |
| Kualitas | `astro check`, ESLint (flat config), Prettier | |
| Package manager | pnpm 9, Node 24 LTS | Commit `pnpm-lock.yaml` |
| Deploy | Host statis (Vercel / Netlify / Cloudflare Pages); output `dist/` | |

- **WAJIB:** tidak ada framework UI (React, Vue, Svelte, Solid). Komponen adalah `.astro`; interaktivitas memakai TypeScript vanilla + GSAP.
- **WAJIB:** dependency baru hanya ditambahkan oleh pemilik fondasi (lihat PLAN.md, Phase 0) atau dengan persetujuan pemilik project. Agen paralel tidak menyentuh `package.json` / `pnpm-lock.yaml`.
- **SEBAIKNYA:** sebelum menambah dependency, cek lisensi, aktivitas pemeliharaan, dan ukuran bundle.

---

## 4. Struktur project

```text
archive/legacy/            # situs lama, read-only, acuan visual dan perilaku
public/                    # file statis apa adanya (favicon.svg, og.png)
src/
├── pages/
│   ├── index.astro        # komposisi section, urutan halaman
│   ├── 404.astro
│   └── robots.txt.ts      # robots.txt dibangun dari `site`
├── layouts/
│   └── Base.astro         # <html>, <head>, SEO, font, script utama
├── components/
│   ├── shell/             # Nav, MobileMenu, Preloader, Cursor, TapeCounter, ScrollProgress, Footer
│   ├── sections/          # Hero, Tapes, Manifesto, TracksA, Flip, TracksB, Mixtapes, Process, Work, Team, Faq, Contact
│   ├── ui/                # Button, Box, Tag, SectionHeading, Sticker, Reel, Stamp
│   └── svg/               # LogoSymbol, ikon sosial
├── data/                  # konten dan konfigurasi brand (TypeScript, `as const`)
├── lib/                   # fungsi murni tanpa DOM: palette, breakpoints, format, validasi
├── scripts/
│   ├── main.ts            # entry halaman utama; memanggil semua init* sesuai urutan halaman
│   ├── not-found.ts       # entry halaman 404 (cursor + spotlight, tanpa GSAP)
│   ├── core/              # env, context (GSAP + Lenis), motion presets, split text, dom helpers
│   └── sections/          # satu modul per section/shell: hero.ts, nav.ts, faq.ts, ...
└── styles/
    ├── tokens.css         # palet mentah, role token per side, font, easing, ukuran
    ├── global.css         # Tailwind, reset, base, utilitas bersama, fallback no-js
    └── components.css     # gaya bersama lintas section (.box, .btn, .tag, .stk, .reel, .stamp)
e2e/                       # test Playwright (smoke, responsif, no-JS, form)
tools/                     # skrip build pendukung (mis. pembuat og.png)
```

- **WAJIB:** ID section dipertahankan persis seperti situs lama (`hero`, `man`, `tA`, `flip`, `bt`, `mix`, `proc`, `work`, `team`, `faq`, `contact`). Nav, anchor, dan ScrollTrigger bergantung padanya. Sumbernya `src/data/nav.ts` (`SECTION_IDS`).
- **WAJIB:** nama file modul TS kebab-case, komponen Astro PascalCase (§18).

---

## 5. Aturan Astro

### 5.1 Komponen — WAJIB

- Komponen `.astro` menerima props bertipe (`interface Props`) dan merender HTML. Tidak ada state di komponen.
- Konten diambil dari `src/data/` di frontmatter, bukan diketik di markup (§13).
- **Composition over configuration.** Pakai `<slot />` untuk variasi isi. HINDARI komponen dengan banyak boolean props (`isBig`, `hasIcon`, `isDark`).
- Variasi Side A / Side B lewat satu prop `side: 'A' | 'B'` yang menyetel class tema `.A` / `.B`, bukan dua komponen kembar.

### 5.2 Script — WAJIB

- **`client:*` directive tidak berlaku untuk komponen `.astro`.** Jangan menulisnya. Direktif itu hanya untuk komponen framework UI, yang tidak kita pakai.
- Setiap halaman punya **satu** entry script yang di-import lewat `<script>` di halaman itu (diproses dan di-bundle Astro sebagai module): `src/scripts/main.ts` untuk `index.astro`, `src/scripts/not-found.ts` untuk `404.astro`. `Base.astro` tidak meng-import script perilaku.
- Urutan pemanggilan `init*()` di `main.ts` mengikuti urutan section di halaman, karena ScrollTrigger yang memakai `pin` harus dibuat dari atas ke bawah.
- Modul section mengekspor `init<Nama>(ctx: MotionContext)` dan tidak menjalankan apa pun saat di-import. Hanya entry (`main.ts`, `not-found.ts`) yang boleh berisi kode tingkat atas.
- `<script is:inline>` hanya untuk hal yang harus jalan sebelum render pertama (pergantian `no-js` → `js`). Satu baris, tanpa import.
- Data dari server ke script lewat atribut `data-*` di markup. HINDARI `define:vars` (memaksa script menjadi inline dan tidak di-bundle).

### 5.3 Gaya di komponen — WAJIB

- `<style>` di komponen Astro bersifat **scoped**: selektornya hanya mengenai elemen yang dirender komponen itu sendiri.
- Elemen yang **dibuat oleh JavaScript** (span hasil split text `.w`, `.ch`, `.sr`) dan elemen di **komponen anak** tidak mendapat atribut scope. Gayanya harus global: taruh di `global.css` / `components.css`, atau pakai `:global(...)` di dalam selektor yang tetap berakar di komponen (`.big :global(.w)`).
- Gaya yang dipakai lebih dari satu section (`.box`, `.btn`, `.tag`, `.mono`, `.stk`, `.reel`, `.stamp`, `.A`, `.B`) hanya ada di `components.css` / `global.css`.

### 5.4 Output — WAJIB

- `output: 'static'`. Semua halaman pre-render saat build; tidak ada runtime server.
- `site` di `astro.config.mjs` diisi URL produksi; canonical, sitemap, OG, dan robots.txt dibangun darinya.
- HINDARI `set:html` dan `innerHTML` untuk apa pun yang bukan konstanta milik kita sendiri.

---

## 6. Brand dan design system (dikunci)

### 6.1 Palet — WAJIB

Hanya sepuluh warna ini. **Tidak boleh diubah, ditambah, atau diganti**, termasuk saat skill desain menyarankan ramp lain.

| Side A (Coolors) | | Side B (Nusantara Warm) | |
| --- | --- | --- | --- |
| `--a-bg` | `#0B1020` | `--b-teal` | `#0F3D3E` |
| `--a-surface` | `#151B33` | `--b-saffron` | `#F2A900` |
| `--a-primary` | `#5B5FFF` | `--b-terracotta` | `#D9593D` |
| `--a-accent` | `#00E5C3` | `--b-sand` | `#F6EBDD` |
| `--a-text` | `#F2F4FF` | `--b-charcoal` | `#1F2326` |

Aturan kontras (WCAG AA), dari situs lama:

- Teks kecil hanya di: navy/surface (ice atau accent), sand (charcoal atau teal), teal (sand atau saffron), accent (navy), saffron (charcoal atau navy).
- `#5B5FFF` dan `#D9593D` adalah mid-tone: hanya untuk shadow, border, art, dan tipe display raksasa.

Literal hex **hanya** boleh muncul di `src/styles/tokens.css` dan `src/lib/palette.ts` (dipakai JS, meta `theme-color`, favicon, OG). Test unit memastikan keduanya sama.

### 6.2 Gaya — WAJIB

- Neo-brutalist kaset: Archivo heavy uppercase (`font-stretch` 112–125%), label Space Mono uppercase, blok warna datar, border tebal (`--bw: 3px`), hard offset shadow tanpa blur.
- HINDARI ciri "AI slop": gradient dekoratif baru, glow, blur, glassmorphism, emoji sebagai label, sudut membulat lembut, shadow lembut.
- Tekstur cetak (grid garis, titik) dan spotlight kursor yang sudah ada di situs lama adalah bagian dari brand: dipertahankan, tidak ditambah variasinya.
### 6.3 Skill anti-slop — WAJIB

Skill Claude yang terpasang global di mesin ini **wajib** dipakai untuk menjaga kualitas desain. Agen memanggilnya lewat tool `Skill`.

| Skill | Kapan dipakai | Mode di project ini |
| --- | --- | --- |
| `hallmark` | (1) Membangun UI yang **benar-benar baru** dan tidak ada di situs lama (mis. template `og.png`). (2) Audit kualitas halaman jadi. | Build biasa untuk UI baru, dengan arahan brand §6 sebagai input (tone: brutalist, palet terkunci). Audit: `/hallmark audit <path>` (laporan saja). **Jangan** pakai `/hallmark redesign` (akan merombak desain yang sudah final). |
| `unslop` | Memeriksa dan merapikan bagian yang terasa generik setelah port, atau UI baru sebelum di-merge. | Pakai checklist dan langkah perbaikannya, tetapi arah desain sudah ditetapkan (§6.1, §6.2, §6.4), jadi langkah "Direction" dilewati. |
| `security-audit` | Review form kontak, env, header, dependency sebelum rilis. | Guidance mode (review terfokus, tanpa membuat file laporan). Full audit hanya bila pemilik memintanya. |
| `video-demo` | Opsional: rekaman demo atau screenshot situs untuk portofolio setelah rilis. | Tidak termasuk gerbang rilis. |

Aturan saat memakai skill:

- **Brand menang atas saran skill.** Rekomendasi yang bertentangan dengan §6 (mengubah atau menambah warna, menghapus label Space Mono uppercase, mengganti Archivo, melembutkan sudut atau shadow, mengganti motion `steps()` dengan easing halus, menurunkan bobot huruf) **ditolak**, lalu dicatat sebagai `waived: brand locked (§6)` di laporan. Label uppercase bertracking, tipe display berat, dan border tebal adalah identitas SideGency, bukan slop.
- Temuan yang **tidak** bertentangan dengan brand (spacing tidak konsisten, hierarki lemah, copy generik, state hilang, ikon tidak konsisten, efek yang tidak punya alasan) wajib diperbaiki atau dicatat alasannya.
- Plugin `frontend-design` **tidak** dipakai di project ini; `hallmark` yang menjadi acuan desain. `motionmaxxing` hanya untuk film motion graphic, bukan untuk animasi situs.

### 6.4 Motion language — WAJIB

Keras, fisik, stop-motion. Tidak ada fade lembut berdiri sendiri.

| Nama | Arti | Implementasi |
| --- | --- | --- |
| SNAP | Datang cepat, berhenti mati | `expo.out`, ±0.55 s |
| DROP | Kartu jatuh, hard shadow "mendarat" | `back.out(2.4)`, `--o` 0 → 8px |
| CUT | Muncul dengan wipe bertahap seperti counter kaset | `clipPath` + `steps(n)` |
| KINETIC | Huruf naik satu per satu dan melebar | `yPercent` + `--w` 62 → 112, stagger ±25 ms |
| LOOP | Loop (reel, stamp, mock) berdetak seperti mesin | `steps()` |

Preset ini didefinisikan sekali di `src/scripts/core/motion.ts` (`M`, `drop`, `cut`, `kin`, `once`). Modul section memakai preset itu, bukan menulis easing sendiri.

---

## 7. Styling

### 7.1 Token tiga tingkat — WAJIB

1. **Raw:** `--a-*`, `--b-*`, font (`--d`, `--m`, `--s`), easing (`--snap`, `--pop`), `--bw`.
2. **Role** (berganti per tema lewat `.A` / `.B`): `--bg`, `--sf`, `--tx`, `--c1`, `--c2`, `--c3`, `--on1`, `--cta`, `--ctx`, `--ink`, `--big`, `--fc`.
3. **Component:** variabel lokal komponen (`--o` offset shadow, `--sh` warna shadow, `--x` posisi seam).

Komponen memakai token role, bukan raw, kecuali memang sengaja mengunci satu side (misalnya seam selalu saffron).

### 7.2 Tailwind — WAJIB

- Tailwind 4 di-import di `global.css` (`@import 'tailwindcss';`).
- Palet default Tailwind dimatikan dan diganti token brand dengan `@theme inline` (`--color-*: initial;` lalu `--color-a-bg: var(--a-bg);` dan seterusnya, termasuk role: `--color-bg: var(--bg);`). Akibatnya kelas warna yang tidak ada di palet tidak bisa dipakai.
- Breakpoint Tailwind disetel ke breakpoint kanonik (§8.2).
- Tailwind untuk utilitas layout dan spacing. Warna, tipografi display, border, dan shadow brand lewat kelas komponen (`.box`, `.btn`) atau token.
- HINDARI mencampur utilitas Tailwind dan CSS komponen untuk **properti yang sama** di elemen yang sama; urutan cascade layer akan membingungkan.

### 7.3 Aturan umum — SEBAIKNYA

- Animasi CSS dan GSAP hanya pada `transform`, `opacity`, `clip-path`, dan custom property ringan. HINDARI animasi `width`, `height`, `top`, `left` (kecuali tinggi akordeon FAQ, warisan legacy).
- Gaya hasil port dirapikan agar terbaca (satu deklarasi per baris lewat Prettier), tetapi nilainya tidak diubah tanpa alasan.

---

## 8. Responsif — WAJIB

**Semua tampilan harus responsif.** Tidak ada halaman, section, komponen, atau state (menu terbuka, form error, FAQ terbuka, preloader) yang hanya benar di desktop.

### 8.1 Rentang yang didukung

- Lebar **320 px sampai 2560 px**, orientasi portrait dan landscape.
- Matriks uji wajib: `320×640`, `375×667`, `390×844`, `414×896`, `667×375` (ponsel landscape), `768×1024`, `820×1180`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `2560×1440`.

### 8.2 Breakpoint kanonik

| Nama | Kondisi | Dipakai untuk |
| --- | --- | --- |
| `sm` | `width >= 480px` | ponsel besar |
| `md` | `width >= 760px` | tablet portrait; seal manifesto pindah |
| `lg` | `width >= 900px` | desktop ringkas; pin GSAP (tracks A, process) aktif |
| `xl` | `width >= 1024px` | nav penuh (tanpa burger), mock terminal/receipt di hero |
| `2xl` | `width >= 1440px` | layar lebar |

- Breakpoint hanya dari tabel ini. Nilainya ada di satu tempat: `@theme` (CSS) dan `src/lib/breakpoints.ts` (JS, string media query untuk `gsap.matchMedia`).
- Pakai **sintaks range** (`@media (width < 900px)`, `(width >= 900px)`) supaya batas atas dan bawah tidak tumpang tindih. Situs lama memakai `max-width: 900px` / `min-width: 901px`; selisih 1 px dari standardisasi ini disengaja.
- Kode baru ditulis mobile-first. CSS hasil port boleh tetap berarah `width <` asalkan memakai nilai kanonik.

### 8.3 Layout dan tipografi

- **Tidak ada scroll horizontal** di lebar mana pun: `document.documentElement.scrollWidth <= innerWidth`. Diuji otomatis (§17.2).
- Elemen yang sengaja keluar tepi (pita tapes miring, teks ghost) dipotong di kontainernya dengan `overflow-x: clip`. HINDARI mengandalkan `overflow-x: hidden` di `body` untuk menutupi bug overflow.
- Tipe display memakai `clamp()` dan harus muat di 320 px tanpa terpotong. Kata panjang diberi `overflow-wrap: anywhere` bila perlu.
- Teks body minimal 16 px di ponsel. Input form minimal 16 px (mencegah zoom otomatis iOS).
- Tinggi layar penuh memakai `svh`/`dvh` dengan fallback `vh`. Section setinggi layar harus tetap benar di ponsel landscape (tinggi ±375 px): konten tidak saling tumpuk dan CTA tetap terjangkau.
- Elemen `position: fixed` (nav, tape counter, cursor) menghormati `env(safe-area-inset-*)`.
- Media (gambar, SVG) skalanya mengikuti kontainer; gambar raster memakai `<Image>` / `<Picture>` Astro dengan `widths` dan `sizes`.

### 8.4 Input dan interaksi

- Target sentuh minimal **44×44 px** (knob seam, burger, tombol FAQ, link nav mobile, ikon sosial).
- Interaksi yang hanya hover punya padanan untuk sentuh dan keyboard: highlight mixtape saat `focus`/tap, cursor kustom hanya di `(hover: hover) and (pointer: fine)`, seam mengikuti mouse hanya di pointer halus, dan knob tetap bisa di-drag dengan sentuhan.
- Animasi berat yang di-pin (tracks A, flip, process) punya versi ringkas di bawah `lg` lewat `gsap.matchMedia()`, sama seperti situs lama.
- Perubahan ukuran jendela dan rotasi tidak merusak layout: ScrollTrigger memakai `invalidateOnRefresh` untuk nilai yang bergantung ukuran layar, dan `ScrollTrigger.refresh()` dipanggil setelah font siap.

---

## 9. Motion dan interaktivitas

### 9.1 GSAP — WAJIB

- Plugin (`ScrollTrigger`, `Draggable`) di-register **sekali** di `core/context.ts`.
- Animasi yang bergantung breakpoint atau reduced motion dibungkus `gsap.matchMedia()`, dengan fungsi cleanup.
- Nilai yang bergantung ukuran layar ditulis sebagai fungsi (`x: () => -distance()`) plus `invalidateOnRefresh: true`.
- Animasi yang mengikuti pointer memakai `gsap.quickTo` dan batching `requestAnimationFrame`; baca layout (`getBoundingClientRect`) sekali per frame, lalu tulis.
- Warna di JS diambil dari `src/lib/palette.ts`, bukan literal hex.
- HINDARI `setInterval` / `setTimeout` untuk animasi.

### 9.2 Lenis — WAJIB

- Satu instance Lenis, dibuat di `core/context.ts`, digerakkan oleh `gsap.ticker` (`lenis.raf(time * 1000)`, `lagSmoothing(0)`), dengan `lenis.on('scroll', ScrollTrigger.update)`.
- Gaya bawaan Lenis di-import dari paket (`lenis/dist/lenis.css`).
- Scroll ke anchor lewat satu fungsi `ctx.go(target)`; tanpa JS, anchor biasa tetap bekerja.
- Saat menu mobile terbuka atau preloader tampil, Lenis di-`stop()`, lalu `start()` lagi.

### 9.3 Reduced motion — WAJIB

- `prefers-reduced-motion: reduce` → tidak ada preloader, tidak ada pin, tidak ada loop, tidak ada parallax. Konten langsung di state akhir. Lenis memakai `lerp: 1`.
- Interaksi tetap berfungsi (seam bisa digeser, FAQ bisa dibuka), hanya tanpa animasi.

---

## 10. Aksesibilitas — WAJIB

- HTML semantik: `<button>` untuk aksi, `<a>` untuk navigasi, `<nav>`, `<main>`, `<footer>`, `<article>` untuk kartu, `<label>` untuk input.
- Satu `<h1>` per halaman; heading berurutan (`h2` → `h3`).
- Semua fungsi bisa dipakai dengan keyboard; fokus selalu terlihat (`:focus-visible`, ring `--fc`). `Escape` menutup menu mobile dan mengembalikan fokus ke burger.
- Knob seam: `role="slider"` dengan `aria-valuemin/max/now/valuetext`; panah, `Home`, dan `End` bekerja.
- Teks yang dipecah per huruf tetap utuh untuk screen reader (span huruf `aria-hidden`, salinan `.sr` utuh).
- Elemen dekoratif (`tapes`, `ghost`, stiker, cursor) diberi `aria-hidden="true"`.
- Error form terhubung lewat `aria-describedby` dan `aria-invalid`; pesan gagal kirim memakai `role="alert"`.
- Kontras memenuhi WCAG AA mengikuti aturan palet (§6.1).

---

## 11. SEO dan metadata — WAJIB

- `Base.astro` menerima props `title`, `description`, `noindex?`, dan merender: `<title>`, meta description, canonical, Open Graph (`og:title`, `og:description`, `og:type`, `og:url`, `og:image`), Twitter card, `theme-color`, favicon, dan `<html lang="en">`.
- JSON-LD `Organization` (nama, url, email, logo, area Indonesia). Tautan `sameAs` hanya diisi bila akun sosial asli sudah ada.
- `@astrojs/sitemap` menghasilkan sitemap; halaman 404 dikecualikan dan diberi `noindex`.
- `robots.txt` dibangun dari `site` (endpoint `src/pages/robots.txt.ts`) dan menunjuk ke sitemap.
- Semua konten penting ada di HTML hasil build, bukan disisipkan JS.

---

## 12. Performa — WAJIB

| Metrik | Target |
| --- | --- |
| JavaScript total halaman utama | ≤ 100 KB gzip |
| Lighthouse mobile | Performance ≥ 90 (target 95), Accessibility 100, Best Practices 100, SEO 100 |
| CLS | ≤ 0.05 |
| LCP (mobile, throttled) | ≤ 2.5 s |

- Font di-self-host; satu file woff2 Archivo (subset latin) di-preload.
- Tidak ada request ke pihak ketiga saat halaman dimuat (font, CDN, analytics) kecuali disetujui pemilik.
- Ukur dulu sebelum mengoptimasi; catat angka sebelum dan sesudah di body commit `perf:`.

---

## 13. Konten dan data — WAJIB

- Semua teks yang dilihat pengguna ada di `src/data/` sebagai TypeScript `as const` dengan tipe turunan. Satu file per area: `site.ts` (brand, kontak, URL, sosial), `nav.ts` (`SECTION_IDS`, link), `hero.ts`, `tracks.ts`, `mixtapes.ts`, `process.ts`, `work.ts`, `team.ts`, `faq.ts`, `contact.ts`, `footer.ts`, `not-found.ts`.
- **Bahasa konten mengikuti situs lama: Inggris** (`lang="en"`). Identifier kode dalam bahasa Inggris. Dokumentasi internal boleh bahasa Indonesia.
- Placeholder dari situs lama (email `hello@sidegency.example`, WhatsApp `+62 000 0000 0000`, studi kasus "PLACEHOLDER", tautan sosial `#`) dipertahankan apa adanya dan ditandai `// PLACEHOLDER:` sampai pemilik memberi data asli. **Jangan mengarang data.**
- Relasi antardata memakai ID bertipe (`TrackId = 'A1' | 'A2' | 'A3' | 'B1' | 'B2'`), bukan string bebas.

---

## 14. TypeScript — WAJIB

- `tsconfig` turunan `astro/tsconfigs/strictest` (atau `strict` + `noUncheckedIndexedAccess`).
- HINDARI `any`; pakai `unknown` lalu persempit.
- HINDARI `as` untuk membungkam compiler. `as const` boleh. Cast lain wajib diberi komentar alasan.
- HINDARI non-null assertion (`!`). Untuk elemen DOM wajib, pakai `mustGet<T>(selector)` dari `core/dom.ts`.
- `@ts-ignore` dilarang. `@ts-expect-error` boleh dengan alasan.

---

## 15. Form, keamanan, dan konfigurasi

### 15.1 Form kontak — WAJIB

- Field: `name`, `email`, `type` (A1–B2), `message`, semuanya wajib. Validasi di klien lewat fungsi murni `validateContact()` di `src/lib/contact.ts`, dengan pesan error dari situs lama.
- Tanpa endpoint: buka `mailto:` dengan subject dan body yang sudah diisi, lalu tampilkan "Mail ready".
- Dengan endpoint: `POST` `FormData` dengan header `Accept: application/json`; sukses ("Received") hanya ditampilkan setelah respons `ok`. Saat gagal, tampilkan "That didn't send. Email us at … instead." Tombol dinonaktifkan selama mengirim.
- Validasi sisi server menjadi tanggung jawab penyedia form. Proteksi spam (honeypot) mengikuti fitur penyedia yang dipilih (keputusan terbuka, §21).
- Data form tidak disimpan di `localStorage` dan tidak di-log.

### 15.2 Keamanan — WAJIB

- Tidak ada secret di repo. `.env*` di-ignore; `.env.example` berisi nama variabel tanpa nilai asli.
- Tidak ada `innerHTML` / `set:html` dengan data yang bisa diubah dari luar.
- Link eksternal yang membuka tab baru memakai `rel="noopener noreferrer"`.

### 15.3 Konfigurasi — WAJIB

- Environment variable dideklarasikan di `astro.config.mjs` lewat `env.schema` (`envField`) dan dibaca dari `astro:env/client`. Tidak ada `import.meta.env.X` yang tersebar.
- Variabel saat ini: `PUBLIC_FORM_ENDPOINT` (opsional, URL). URL situs ada di `site`, bukan env.

---

## 16. Penanganan error — WAJIB

- Error validasi ditampilkan inline di bawah field, bukan popup atau alert.
- Error jaringan menampilkan pesan ramah plus alternatif email; tidak pernah menampilkan kode status atau stack trace.
- HINDARI `catch` kosong. Tangani errornya, atau lempar ulang dengan konteks.
- Efek dekoratif (spotlight, magnetic button, tilt) boleh gagal diam-diam, tetapi tidak boleh mematikan fungsi inti (navigasi, seam, FAQ, form).
- Kegagalan satu modul section tidak boleh menghentikan modul lain: `main.ts` memanggil setiap `init*()` dalam pembungkus yang mencatat error ke `console.error` di development dan melanjutkan.

---

## 17. Testing dan verifikasi

### 17.1 Unit (Vitest) — WAJIB

Diletakkan berdampingan dengan kodenya (`contact.ts` → `contact.test.ts`):

- `validateContact` (kosong, email salah, valid).
- Fungsi seam murni: clamp 4–96 dan `aria-valuetext`.
- Format angka komisi (`Rp 2.450.000`, locale `id-ID`).
- Sinkronisasi `palette.ts` dengan `tokens.css`.
- Integritas data: ID track unik, mixtape hanya merujuk track yang ada, setiap link nav menunjuk ke `SECTION_IDS`.

### 17.2 E2E dan responsif (Playwright, Chromium) — WAJIB

- Halaman utama dan 404 dimuat tanpa error console / page error.
- Di setiap ukuran matriks §8.1: tidak ada scroll horizontal, nav atau burger terlihat, CTA hero terlihat.
- Tanpa JavaScript: preloader tidak menutupi halaman, `<h1>` dan semua `SECTION_IDS` ada, jawaban FAQ terlihat.
- Submit form kosong menampilkan empat error.
- Tes dijalankan dengan `reducedMotion: 'reduce'` agar stabil.

### 17.3 Verifikasi visual — WAJIB untuk pekerjaan UI

Bandingkan halaman baru (`pnpm dev`, port 4321) dengan situs lama (`pnpm legacy`, port 4322) di matriks §8.1. Perbedaan yang disengaja dicatat di body commit.

### 17.4 Gerbang sebelum commit — WAJIB

```bash
pnpm check && pnpm lint && pnpm format:check && pnpm test && pnpm build
```

---

## 18. Konvensi kode

### 18.1 Penamaan — WAJIB

| Hal | Konvensi | Contoh |
| --- | --- | --- |
| Modul TS | kebab-case | `hero.ts`, `split-text.ts` |
| Komponen Astro | PascalCase | `Hero.astro`, `SectionHeading.astro` |
| Variabel, fungsi | camelCase, fungsi diawali kata kerja | `setSeam`, `validateContact` |
| Boolean | `is` / `has` / `can` / `should` | `isReducedMotion`, `hasEndpoint` |
| Tipe | PascalCase, tanpa prefiks `I` | `TrackId`, `MotionContext` |
| Konstanta | UPPER_SNAKE_CASE dengan satuan | `SEAM_MIN_PCT`, `PRELOAD_MS` |
| Class CSS | class lama dipertahankan saat port (`.tk`, `.hz`, `.fi`); class baru kebab-case | `.hero-cta` |

### 18.2 Gaya — WAJIB

- Prettier: 2 spasi, kutip tunggal, titik koma, `printWidth` 100, plugin Astro dan Tailwind.
- ESLint flat config (`@eslint/js`, `typescript-eslint`, `eslint-plugin-astro`) tanpa warning.
- Fungsi pendek dengan satu tingkat abstraksi.
- Komentar menjelaskan **mengapa**, bukan apa. Komentar "mengapa" yang bagus dari situs lama ikut dipindahkan (contoh: `// move the contents, not the layers, so the textured ground never opens a gap`).
- Tidak ada kode mati, kode yang di-comment-out, `console.log` yang ikut di-commit, atau `TODO` tanpa konteks.

---

## 19. Git dan kerja multi-agen — WAJIB

- **Conventional Commits:** `<type>(<scope>): <ringkasan huruf kecil tanpa titik>`. Type: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`, `build`, `style`. Scope opsional (`hero`, `nav`, `form`, `seo`).
- Satu commit, satu perubahan logis. Jangan mencampur refactor dengan perubahan perilaku.
- **Kepemilikan file.** Setiap task di PLAN.md mendaftar file yang boleh ditulis. Agen hanya menulis file miliknya. Perubahan yang dibutuhkan di file milik orang lain ditulis sebagai *permintaan perubahan kontrak* di laporan akhir, bukan dikerjakan sendiri.
- Agen paralel bekerja di git worktree dan branch terpisah (`migrate/<task-id>`), lalu di-merge oleh orkestrator sesuai urutan di PLAN.md.
- Tidak ada force push, `--no-verify`, atau rewrite history di `main`.

---

## 20. Dokumentasi — WAJIB

- `README.md`: apa project ini, stack, cara setup, perintah, deploy, struktur folder.
- `CLAUDE.md` (project): aturan brand terkunci, arsitektur script (`main.ts` + `init*`), keputusan penting beserta alternatif yang ditolak, perintah verifikasi, batasan yang diketahui.
- Keputusan baru atau pengecualian aturan dicatat di `CLAUDE.md`.

---

## 21. Keputusan yang masih terbuka

Harus ditanyakan ke pemilik project **sebelum** diimplementasikan. Sampai diputuskan, pakai placeholder dari situs lama.

| Keputusan | Berdampak pada |
| --- | --- |
| Domain produksi (nilai `site`) | canonical, sitemap, OG, robots.txt |
| Email dan nomor WhatsApp asli | `src/data/site.ts` |
| Penyedia form (Formspree, Web3Forms, lainnya) dan proteksi spam | `PUBLIC_FORM_ENDPOINT`, form |
| Akun sosial asli (Instagram, LinkedIn, GitHub) | footer, JSON-LD `sameAs` |
| Studi kasus dan data tim asli | `work.ts`, `team.ts` |
| Host deploy (default: Vercel) | dokumentasi deploy |
| Analytics (default: tidak ada) | performa, privasi |

---

## 22. Checklist sebelum merge

- [ ] Hanya file milik task yang diubah (§19).
- [ ] Visual dan perilaku sama dengan `archive/legacy/`, atau perbedaannya dicatat (§17.3).
- [ ] Responsif di seluruh matriks §8.1, tanpa scroll horizontal; target sentuh ≥ 44 px.
- [ ] Hanya sepuluh warna palet, lewat token; tidak ada gaya "AI slop" (§6).
- [ ] Pekerjaan UI sudah diperiksa dengan skill `unslop` (dan `hallmark` untuk UI baru); saran yang bertentangan dengan brand dicatat sebagai `waived: brand locked` (§6.3).
- [ ] Motion memakai preset `core/motion.ts`; reduced motion dihormati (§9.3).
- [ ] Konten dari `src/data/`; placeholder tidak diganti data karangan (§13).
- [ ] Konten terbaca tanpa JavaScript (§2.6).
- [ ] Keyboard, fokus, ARIA, dan kontras sesuai §10.
- [ ] Tidak ada `any`, cast tanpa alasan, `!`, `@ts-ignore` (§14).
- [ ] Tidak ada `client:*` di komponen `.astro`, tidak ada `define:vars`, tidak ada side effect saat import (§5).
- [ ] `pnpm check && pnpm lint && pnpm format:check && pnpm test && pnpm build` lulus (§17.4).
- [ ] Commit mengikuti Conventional Commits; keputusan baru tercatat di `CLAUDE.md`.
