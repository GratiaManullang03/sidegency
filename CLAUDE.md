# SideGency: instruksi project

Situs statis Astro 7 (landing page + company profile) dengan **dua gaya**: kaset neo-brutalist
(Side A membangun, Side B menjual; _faithful port_ dari `archive/legacy/`) dan medieval (lihat
"Dua gaya"). Bagian lain file ini berlaku untuk gaya kaset kecuali disebut lain.

**Baca dulu [`docs/CODE_PRINCIPLES.md`](docs/CODE_PRINCIPLES.md)** (standar lengkap). File ini hanya memuat
keputusan, pengecualian, dan hal yang mudah terlewat. Urutan prioritas: `CLAUDE.md` >
`CODE_PRINCIPLES.md` > konvensi resmi Astro/GSAP/Lenis/Tailwind. [`docs/PLAN.md`](docs/PLAN.md) adalah
catatan historis migrasi (sudah selesai), bukan aturan aktif.

## Dua gaya

Diminta pemilik (2026-12-29): gaya kaset tetap ada, gaya medieval ditambahkan, dan pengunjung bisa
berpindah di keduanya. Ini mengalahkan larangan theme switcher dan kunci neo-brutalist di
`docs/CODE_PRINCIPLES.md`.

- **Satu halaman per gaya**, bukan satu halaman yang berganti kulit: isi, layout, dan script-nya
  berbeda. Tombol ganti gaya adalah link biasa (header dan footer), jadi jalan tanpa JS.
- **Satu alamat untuk keduanya** (diminta pemilik): pengunjung selalu melihat `/`. `DEFAULT_STYLE` di
  `src/data/styles.ts` adalah file di `/`; gaya lain adalah file di `/<id>/`. `StyleMemory.astro`
  (inline, elemen pertama di `<head>`) menyimpan pilihan di `localStorage`, membuka file yang benar,
  lalu mengembalikan alamat publik. Karena itu canonical kedua gaya adalah `/` dan sitemap hanya
  berisi `/`. Ditolak: SSR/middleware (terikat satu host), satu HTML berisi dua halaman (CSS dan id
  bentrok, unduhan dobel).
- Route di-inject `astro.config.mjs`, maka halamannya ada di `src/views/`, bukan `src/pages/`. Tombol
  ganti gaya memakai `switchHref()` di landing page dan `switchErrorHref()` di halaman error; link lain
  memakai `stylePath()`.
- **Halaman error** (403, 404, 500, 503) ada di kedua gaya dan mengikuti gaya pengunjung. Kode baru =
  tambah di `data/errors.ts` dan `data/medieval/errors.ts`, plus ruangannya di `medieval-error.astro`.
- **Logo** sama di kedua gaya: `src/assets/logo/` (cream di latar gelap, green di latar terang).
- Tombol ganti gaya memakai warna gaya tujuannya supaya mencolok.
- Gaya kaset tidak boleh meng-import apa pun dari `medieval/`, dan sebaliknya. Yang dipakai bersama:
  `data/site.ts`, `data/styles.ts`, `lib/`, `scripts/core/`, `Seo.astro`, `StyleIcon.astro`,
  `styles/tokens.css`.

Pengecualian dari `docs/CODE_PRINCIPLES.md`, **hanya untuk gaya medieval**:

| Aturan                                 | Di gaya medieval                                                                                                                                                                                                        |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sepuluh warna saja (§6.1)              | Lima warna Side B + turunan langit malam, tinta, kertas, dan benang. Hex hanya di `styles/medieval/tokens.css` (`--m-*`) dan `MEDIEVAL_THREADS` (`lib/palette.ts`); shader menerima warna lewat uniform atau konstanta. |
| Gaya neo-brutalist, tanpa gradient     | Seni ukir bergaya grafir; gradient dipakai untuk keterbacaan teks di atas gambar; segel surat bulat.                                                                                                                    |
| Font Archivo dan Space Mono            | Jacquard 24 (judul) dan Schibsted Grotesk (teks), self-host di `src/assets/fonts/`.                                                                                                                                     |
| Konten bahasa Inggris saja             | Inggris dan Indonesia (`data/medieval/copy.ts`). HTML dirender Inggris; `core/language.ts` menukar teks `data-i`. Dua bahasa wajib punya key yang sama (dijaga tipe).                                                   |
| `<style>` scoped di komponen (§5.3)    | Satu file per section di `styles/medieval/`, karena banyak elemen dibuat atau diubah script dan status `.anim` ada di `<html>`.                                                                                         |
| Script inline satu baris (§5.2)        | `StyleMemory.astro` (kedua gaya) harus jalan sebelum render pertama. Script inline medieval juga memasang class `anim`, supaya layout tidak melompat setelah render pertama.                                            |
| JS <= 100 KB                           | Terlampaui: engine WebGL2 dan semua scene, di atas GSAP + Lenis.                                                                                                                                                        |
| Preset motion dan easing (`M`, `drop`) | Gerakan 3D mengikuti scroll dengan easing sendiri. Tetap: satu animasi kuat per section, tidak lebih (keputusan pemilik: terlalu ramai terlihat murahan).                                                               |

Cara kerja halaman medieval:

- **Dua versi:** CSS polos adalah halaman diam (reduced motion, tanpa JS, tanpa WebGL2); `html.anim`
  adalah versi bergerak. Aturan versi bergerak selalu berawalan `.anim`.
- Satu engine WebGL2 tersembunyi menggambar semua scene, lalu hasilnya disalin ke canvas 2D tiap
  section. Jangan membuat context WebGL kedua. Shader ada di `gl/shaders/*.glsl`.
- Pantangan pemilik: kastel tetap diam dan pengunjung yang berjalan; tidak ada layar putih polos di
  pintu; cakar sayap naga tidak boleh terdistorsi; awan tidak terpotong; naga tidak keluar dari
  lukisan; tidak ada naga di surat; tidak ada kembang api atau matahari di footer.
- Email, WhatsApp, dan akun sosial yang masih placeholder **disembunyikan** (`lib/channels.ts`);
  mengisi `data/site.ts` langsung memunculkan tombolnya. Selama kosong, surat hanya bisa disalin.
  Form ini tidak memakai `PUBLIC_FORM_ENDPOINT`.
- Scene baru dimuat saat section-nya kurang lebih dua setengah layar lagi (`core/scene-queue.ts`), dan
  3D baru mulai setelah halaman selesai dimuat. Jangan muat gambar atau shader di awal tanpa alasan.
- Gambar scene didaftarkan di `data/medieval/artwork.ts`; build membuat AVIF-nya, WebP jadi cadangan.
  `pnpm dev` memakai WebP langsung, karena dev server mengompres ulang gambar di setiap kunjungan.
- Semua objek WebGL dibuat lewat `engine` (`program`, `grid`, `mesh`, `texture`, `load`) supaya bisa
  dibuat ulang kalau browser mengambil context-nya. `MIN_QUALITY` di `gl/scene.ts` jangan diturunkan:
  di bawah itu dinding batu dekat gerbang jadi buram.
- Skill `hallmark`, `unslop`, dan `security-audit` (§6.3) tidak dijalankan untuk gaya ini: tidak
  tersedia di lingkungan yang membuatnya.

## Brand terkunci (tidak bisa ditawar)

Berlaku untuk gaya kaset, termasuk halaman error-nya.

- **Sepuluh warna saja**, tidak boleh diubah/ditambah. Side A: `#0B1020` `#151B33` `#5B5FFF`
  `#00E5C3` `#F2F4FF`. Side B: `#0F3D3E` `#F2A900` `#D9593D` `#F6EBDD` `#1F2326`. Literal hex hanya di
  `src/styles/tokens.css` dan `src/lib/palette.ts` (test menjaga keduanya sama). Di JS pakai
  `PALETTE`, di CSS pakai token role (`--bg`, `--tx`, `--c1`, ...). Aturan kontras: §6.1.
- **Gaya:** Archivo heavy uppercase (`font-stretch` 112–125%), label Space Mono uppercase, blok
  warna datar, border `--bw: 3px`, hard offset shadow tanpa blur. Tidak ada gradient dekoratif,
  glow, blur, glassmorphism, emoji label, sudut membulat, shadow lembut.
- **Motion:** preset di `src/scripts/core/motion.ts` (`M`, `drop`, `cut`, `kin`, `once`); jangan
  menulis easing sendiri. Loop memakai `steps()`.
- **Skill anti-slop** (§6.3): UI baru → `hallmark` (build); audit → `/hallmark audit <path>`;
  merapikan UI → `unslop` tanpa langkah "Direction"; review keamanan → `security-audit` guidance
  mode. **Jangan** `/hallmark redesign` atau `frontend-design`. Saran skill yang melanggar brand
  ditolak dan dicatat `waived: brand locked (§6)`.

## Arsitektur script

- Satu entry per halaman: `src/scripts/main.ts` (kaset), `src/scripts/medieval/main.ts` (medieval), `src/scripts/error-page.ts` dan `medieval/error-page.ts` (halaman error, tanpa
  GSAP/Lenis, hanya cursor + spotlight). `Base.astro` tidak meng-import script perilaku.
- `main.ts`: `createMotionContext()` → `initNav` → `wireAnchors` → `initHero` → `init*()` lain
  **berurutan sesuai urutan section** (pin ScrollTrigger harus dibuat dari atas ke bawah) →
  `initPreloader(ctx, { onReveal: hero.playIntro })`. Section baru = tambah `init*` di posisi yang
  sesuai urutan halaman.
- Setiap `init*` selain nav/hero/preloader dibungkus `runSafely(name, fn)`: error satu section
  tidak mematikan yang lain (dicatat ke console hanya di dev).
- `MotionContext` (`core/context.ts`) adalah satu-satunya sumber `gsap`, `ScrollTrigger`,
  `Draggable`, **satu** instance `lenis`, `isReducedMotion`, `isFinePointer`, dan `go()`. Plugin
  di-register hanya di sana. Modul section mengekspor `init<Nama>(ctx)` tanpa side effect saat
  import.
- Breakpoint di JS dari `MQ` (`src/lib/breakpoints.ts`), dibungkus `gsap.matchMedia()`. Elemen DOM
  wajib lewat `mustGet()`, bukan `?.` atau `!`.
- **Performa boot (jangan dibongkar tanpa ukur ulang Lighthouse):**
  - Saat preloader tampil, `main.ts` menjalankan `initHero` dan tiap section di task sendiri
    (`yieldToMain`), supaya TBT rendah. Saat reduced motion tidak ada preloader, jadi boot tetap
    satu task: input selama boot mengantre, tidak hilang sebelum handler terpasang.
  - Preset `drop`/`cut`/`kin` menaruh ScrollTrigger di timeline (diukur di tick berikutnya, satu
    layout untuk seluruh halaman). Jangan kembali ke `scrollTrigger` di tween tunggal.
  - Draggable stiker hero dibuat saat `pointerover` pertama, bukan saat boot. Parallax keluar hero
    adalah satu timeline scrub.

## Gaya CSS

- `<style>` di `.astro` itu scoped. Elemen buatan JS (`.w`, `.ch`, `.sr` dari `splitText`) dan
  elemen milik komponen anak **tidak** kena scope: pakai `:global()` yang berakar di komponen
  (`.big :global(.w)`) atau taruh di `global.css` / `components.css`.
- Lapisan: `tokens.css` + base di layer `base`, kelas bersama (`.box`, `.btn`, `.tag`, `.tlink`,
  ...) di layer `components`, style section **tanpa layer** sehingga selalu menang (meniru urutan
  legacy). Aturan global yang harus mengalahkan style section (reduced motion, fallback no-js,
  cursor) terpaksa memakai `!important`; selain itu hindari, dan beri komentar alasan (contoh:
  posisi stiker hero yang berasal dari inline style data).
- Tailwind hanya punya token brand: warna, font, breakpoint default, radius, shadow, dan blur
  dihapus. `bg-red-500` atau `rounded-lg` tidak menghasilkan CSS, dan itu disengaja.
- `body` **tidak** memakai `overflow-x: hidden`. Elemen yang keluar tepi di-clip di kontainernya
  (`overflow-x: clip`) agar e2e tetap menangkap overflow asli.

## Keputusan (dan alternatif yang ditolak)

| Keputusan                                              | Alasan                                                           | Ditolak                                                              |
| ------------------------------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| Astro 7, `output: 'static'`, tanpa framework UI        | Situs konten tanpa state; HTML final saat build, JS minimal      | Next.js/React (runtime dan bundle tanpa manfaat), SSR adapter        |
| GSAP + Lenis dari npm                                  | Legacy memakainya; motion identik; tanpa CDN                     | Animasi CSS murni (pin, Draggable, scrub tidak setara), library lain |
| Fontsource self-host                                   | Tanpa request pihak ketiga; Archivo variable dengan sumbu `wdth` | Google Fonts (legacy)                                                |
| Faithful port                                          | Legacy adalah sumber kebenaran visual/perilaku                   | Redesign                                                             |
| Node 24 LTS (`.nvmrc` 24, `engines >=24`), pnpm 9.15.9 | Node 22 sudah maintenance; Astro 7.5.2 butuh >=22.23.4           | Node 22 (rencana awal)                                               |
| TypeScript `~6.0`                                      | `@astrojs/check` dan `typescript-eslint` belum mendukung TS 7    | TS 7                                                                 |
| Breakpoint kanonik range syntax 480/760/900/1024/1440  | Satu sumber (`@theme` + `breakpoints.ts`), tanpa tumpang tindih  | `max-width: 900px` / `min-width: 901px` legacy                       |

Perbedaan dari legacy yang disengaja (jangan "diperbaiki" balik):

- Layout ringkas hero/nav berlaku di `width < 1024px`; 1024 px sudah tampilan desktop (legacy
  menganggap 1024 masih ringkas).
- `.h2x` minimum 34px (legacy 44px) agar "TRACKLIST:" muat utuh di 320 px.
- Target sentuh ≥ 44 px (burger, menu, nav, footer, knob, FAQ, ikon sosial); menu dua kolom di
  layar pendek landscape.
- Form, FAQ, process, dan komisi `Rp 2.450.000` tetap terbaca/berfungsi tanpa JS.
- Detail lain per section ada di body commit `feat(...)` dan `fix(...)` (`git log`).

## Perintah dan verifikasi

Lingkungan agen: awali perintah dengan Node 24 (`nvm use` atau PATH ke Node 24). Astro 7
otomatis menjalankan `astro dev`/`preview` di background bila mendeteksi agen AI: **selalu
tambahkan `--ignore-lock`** (`pnpm dev --ignore-lock`, `pnpm preview --ignore-lock`).
`playwright.config.ts` sudah memakainya. Matikan server yang kamu jalankan setelah selesai.

```bash
# gerbang wajib sebelum setiap commit
pnpm check && pnpm lint && pnpm format:check && pnpm test && pnpm build
# e2e (build + preview otomatis); E2E_PORT default 4321, pakai port lain bila paralel
E2E_PORT=4321 pnpm test:e2e
# bandingkan visual: pnpm dev (4321) vs pnpm legacy (4322) di matriks §8.1
```

- `pnpm format:check` juga memeriksa `.md` (kecuali dua dokumen di `docs/`).
- Di luar CI, Playwright memakai ulang server yang sudah hidup di `E2E_PORT`; matikan server
  basi dulu agar tidak menguji build lama.
- Pekerjaan UI: cek seluruh matriks §8.1 (320×640 sampai 2560×1440, termasuk 667×375), tanpa
  scroll horizontal, console bersih. Screenshot e2e ada di `test-results/screens/`.
- `public/og.png` dibuat oleh `node tools/og-image.ts` (Playwright, template hallmark, palet dari
  `palette.ts`). Jalankan manual setelah mengubah copy brand atau palet, lalu commit PNG-nya.

## Konten dan placeholder

- Semua teks di `src/data/*.ts` (`as const`); bahasa konten Inggris, dokumentasi internal boleh
  Indonesia.
- Placeholder legacy ditandai `// PLACEHOLDER:` dan **tidak boleh diganti data karangan**.
- `SITE.url` di `src/data/site.ts` adalah satu-satunya sumber domain (`astro.config.mjs` membaca
  `site` darinya).
- Env: `PUBLIC_FORM_ENDPOINT` (opsional, URL, divalidasi `astro:env`; kosong = form membuka
  `mailto:`). Deploy: statis, `pnpm build` → `dist/`, default Vercel (`dist/404.html` otomatis).

## Keputusan terbuka (tanya pemilik dulu)

- Domain produksi: `site` masih `https://sidegency.example` (canonical, sitemap, OG, robots).
- Email dan WhatsApp asli (`src/data/site.ts`).
- Penyedia form dan proteksi spam (`PUBLIC_FORM_ENDPOINT`).
- Akun sosial asli (footer; JSON-LD `sameAs` baru diisi setelah ada).
- Studi kasus dan data tim asli (`work.ts`, `team.ts`).
- Host deploy (default Vercel) dan analytics (default: tidak ada).
- Logo raster untuk JSON-LD `Organization.logo`: sekarang `favicon.svg`; mesin pencari lebih
  menyukai PNG/JPG persegi.
- Preloader vs skor Performance: Lighthouse mobile 88–90 (target 90). Sisa selisih ada di Speed
  Index (~3,6 s) karena preloader menutupi layar ±1,1 s. Memendekkan atau melewati preloader untuk
  kunjungan berulang adalah keputusan brand pemilik.
- Advisori `pnpm audit`: 3 moderate di `css-what` (lewat `astro` → `svgo`, hanya saat build, tidak
  menerima input luar). Diterima; hilang saat Astro memperbarui svgo.
- Header keamanan (CSP, dll.) adalah konfigurasi host, belum ada di repo.
- Copy baris tag/label untuk heading section Team, satu-satunya section tanpa baris itu (legacy
  juga tanpa; butuh copy baru, jangan dikarang).

## Batasan yang diketahui

- E2E hanya Chromium; perilaku sentuh nyata (iOS Safari, Android Chrome) diuji manual.
- `pnpm legacy` butuh internet (legacy memuat font Google dan GSAP/Lenis dari CDN).
- `set:html` hanya dipakai untuk JSON-LD dari konstanta sendiri (`Seo.astro`).
