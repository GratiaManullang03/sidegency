# PLAN: Migrasi SideGency ke Astro

Mengubah situs statis SideGency (`index.html`, `style.css`, `script.js`, `404.html`, `404.js`) menjadi project Astro yang siap deploy, dengan tampilan dan perilaku **identik**, responsif penuh, dan SEO yang rapi. Pekerjaan dibagi menjadi task yang bisa dikerjakan beberapa agen secara paralel **tanpa menulis file yang sama**.

**Wajib dibaca setiap agen sebelum mulai:** [`CODE_PRINCIPLES.md`](CODE_PRINCIPLES.md). Semua task di sini tunduk padanya. Kalau PLAN.md dan CODE_PRINCIPLES.md tampak bertentangan, berhenti dan tanyakan ke orkestrator.

---

## 1. Ringkasan keputusan

| Hal | Keputusan |
| --- | --- |
| Framework | Astro 7, `output: 'static'`, tanpa framework UI |
| Styling | CSS hasil port + token CSS; Tailwind 4 lewat `@tailwindcss/vite` untuk utilitas |
| Animasi | GSAP 3 (ScrollTrigger, Draggable) + Lenis, dari npm (bukan CDN) |
| Font | Fontsource self-host: Archivo variable (`wdth` + `wght`), Space Mono 400/700 |
| Strategi port | **Faithful port**: markup, class, ID, CSS, dan perilaku dipindah apa adanya lalu dirapikan. Bukan redesign. |
| Acuan | `archive/legacy/index.html`, `style.css`, `script.js`, `404.html`, `404.js` |
| Arsip | `archive/legacy/` berisi enam file lama, termasuk `SideGency.html` (versi single-file lama, hanya arsip) |
| Bahasa konten | Inggris (sesuai situs lama) |
| Package manager | pnpm 9, Node 24 (LTS aktif; Node 22 sudah maintenance) |
| Deploy | Statis, output `dist/` (default Vercel; `dist/404.html` otomatis dipakai untuk halaman tidak ditemukan) |

Versi yang terverifikasi di npm saat plan ditulis (2026-12-18): `astro` 7.5.2, `tailwindcss` / `@tailwindcss/vite` 4.3.5, `gsap` 3.15.1, `lenis` 1.3.31, `@astrojs/sitemap` 3.7.8, `vitest` 5.1.2, `@astrojs/check` 0.9.12, `@fontsource-variable/archivo` 5.3.1, `@fontsource/space-mono` 5.3.1.

---

## 2. Cara kerja multi-agen

### 2.1 Fase dan gelombang

```text
Phase 0  Fondasi (1 agen, berurutan)        T0.1 → T0.2 → T0.3
            │
Phase 1  Sistem bersama (3 agen paralel)    T1.1  T1.2  T1.3
            │
Phase 2  Section (6 agen paralel)           T2.1  T2.2  T2.3  T2.4  T2.5  T2.6
            │
Phase 3  Integrasi lalu audit               T3.1 → (T3.2 ‖ T3.3)
            │
Phase 4  Penutup                            T4.1 ‖ T4.2  →  rilis
```

Satu fase baru dimulai setelah **semua** task fase sebelumnya sudah di-merge ke `main` dan gerbang verifikasi lulus.

### 2.2 Aturan anti tumpang tindih

1. **Setiap task punya daftar "Menulis".** Agen hanya boleh membuat, mengubah, atau menghapus file di daftar itu. File lain hanya boleh dibaca.
2. **Fondasi membuat stub untuk semua file** (komponen, modul script, file data) beserta signature final di Phase 0. Agen berikutnya mengisi stub, bukan membuat file baru di luar wilayahnya.
3. **`package.json` dan `pnpm-lock.yaml` hanya diubah di Phase 0.** Semua dependency (termasuk Playwright dan happy-dom) sudah dipasang di sana. Butuh dependency baru? Tulis permintaan, jangan pasang.
4. **`src/pages/index.astro` dan `src/scripts/main.ts` milik fondasi (Phase 0) dan integrator (T3.1).** Agen section tidak menyentuhnya; wiring sudah disiapkan.
5. **Permintaan perubahan kontrak.** Kalau agen butuh perubahan di file milik orang lain (signature, class global, data bersama), tulis di laporan akhir dengan format:
   `CONTRACT-REQUEST: <file> — <perubahan> — <alasan>`. Integrator (T3.1) yang mengeksekusinya.
6. **Worktree terpisah.** Agen paralel bekerja di git worktree sendiri dengan branch `migrate/<task-id>` (misalnya `migrate/t2-3`). Orkestrator me-merge sesuai urutan nomor task. Karena wilayah file tidak beririsan, merge tidak boleh konflik; kalau konflik, berarti ada pelanggaran aturan 1.
7. **Commit kecil** dengan Conventional Commits (`CODE_PRINCIPLES.md` §19). Setiap commit lulus gerbang §2.4.

### 2.3 Template prompt untuk agen

```text
Kamu mengerjakan task <ID> dari PLAN.md di repo /home/graxya/Documents/sidegency,
di branch migrate/<id> (worktree sendiri).
1. Baca CODE_PRINCIPLES.md seluruhnya, lalu PLAN.md bagian 1–3 dan bagian task <ID>.
2. Kamu HANYA boleh menulis file di daftar "Menulis" task ini.
3. Acuan perilaku dan visual: archive/legacy/. Port apa adanya, lalu rapikan.
4. Untuk pekerjaan UI, pakai skill global sesuai PLAN.md §2.5 (unslop, hallmark)
   lewat tool Skill. Brand SideGency menang atas saran skill (CODE_PRINCIPLES §6.3).
5. Jalankan gerbang verifikasi (PLAN.md §2.4) sebelum setiap commit.
6. Laporan akhir: apa yang dikerjakan, perbedaan yang disengaja dari situs lama,
   hasil verifikasi, temuan skill (diperbaiki / waived: brand locked),
   dan CONTRACT-REQUEST bila ada.
```

### 2.4 Gerbang verifikasi

```bash
pnpm check          # astro check (tipe + template)
pnpm lint           # ESLint, 0 warning
pnpm format:check   # Prettier
pnpm test           # Vitest
pnpm build          # output statis ke dist/
```

Untuk task UI, tambahan wajib: bandingkan `pnpm dev` (port 4321) dengan `pnpm legacy` (port 4322) di matriks responsif `CODE_PRINCIPLES.md` §8.1, dan pastikan console bersih.

### 2.5 Skill anti-slop

Skill Claude yang terpasang global (`~/.claude/skills/`, plugin `unslop`) wajib dipakai sesuai `CODE_PRINCIPLES.md` §6.3. Ringkasnya:

| Task | Skill | Cara pakai |
| --- | --- | --- |
| T1.1, T2.1–T2.6 | `unslop` | Setelah port selesai dan sebelum commit terakhir: jalankan checklist `unslop` pada komponen milik task. Lewati langkah "Direction" (arah sudah dikunci). Perbaiki temuan yang tidak bertentangan dengan brand. |
| T3.2 | `hallmark` (build) | Untuk template `og.png`, satu-satunya UI yang benar-benar baru. Beri input: tone brutalist, palet sepuluh warna, Archivo + Space Mono, motif kaset Side A / Side B. |
| T3.3 | `hallmark` (audit) + `unslop` | `/hallmark audit` pada halaman hasil build (`/` dan `/404`) di 390 px dan 1440 px, lalu satu putaran `unslop` lintas section untuk konsistensi spacing, hierarki, dan state. |
| T4.1 | `security-audit` (guidance mode) | Review form kontak, `astro:env`, link eksternal, dan dependency. Tanpa membuat file atau direktori audit. |

**Brand menang.** Saran untuk mengubah palet, menghapus label Space Mono uppercase, mengganti font, melembutkan sudut atau shadow, menurunkan bobot huruf, atau mengganti motion `steps()` ditolak dan dicatat `waived: brand locked (§6)`. `/hallmark redesign` dan plugin `frontend-design` tidak dipakai.

---

## 3. Kontrak bersama

Dibuat di Phase 0 sebagai stub, diisi di Phase 1–2. **Signature tidak boleh diubah tanpa CONTRACT-REQUEST.**

### 3.1 Runtime motion (`src/scripts/core/`)

```ts
// core/context.ts
import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger';
import type { Draggable as Drag } from 'gsap/Draggable';
import type Lenis from 'lenis';

export interface MotionContext {
  gsap: typeof Gsap;
  ScrollTrigger: typeof ST;
  Draggable: typeof Drag;
  lenis: Lenis;
  isReducedMotion: boolean;
  isFinePointer: boolean;
  /** Smooth-scroll ke selector, elemen, atau offset (0 = atas). */
  go: (target: string | HTMLElement | number) => void;
}

/** Register plugin, buat Lenis (dalam keadaan stop), sambungkan ke gsap.ticker. */
export function createMotionContext(): MotionContext;
```

| Modul | Ekspor |
| --- | --- |
| `core/env.ts` | `isReducedMotion(): boolean`, `isFinePointer(): boolean` |
| `core/dom.ts` | `$<T>(sel, root?)`, `$$<T>(sel, root?)`, `mustGet<T>(sel, root?)` (melempar error bila tidak ada) |
| `core/split-text.ts` | `splitText(el: HTMLElement, mode: 'word' \| 'char'): HTMLElement[]` (port `split()` legacy, termasuk salinan `.sr`) |
| `core/motion.ts` | `INT`, `M`, `once(trigger, start?)`, `drop(targets, trigger?, vars?)`, `cut(targets, trigger?)`, `kin(el, trigger?, start?)` |
| `core/anchors.ts` | `wireAnchors(ctx, opts: { beforeNavigate: () => void }): void` |
| `core/headings.ts` | `initHeadings(ctx): void` (kinetic `.h2x .ln`, cut `.sh`, skew `.h2x` mengikuti kecepatan scroll) |
| `core/reveal.ts` | `playWhenVisible(selector: string): void` (port IntersectionObserver `.wait`) |
| `core/run-safely.ts` | `runSafely(name: string, fn: () => void): void` |

### 3.2 Modul section (`src/scripts/sections/`)

| Modul | Signature | Pemilik |
| --- | --- | --- |
| `nav.ts` | `initNav(ctx): { closeMenu(): void }` | T2.1 |
| `preloader.ts` | `initPreloader(ctx, opts: { onReveal: () => void }): void` | T2.1 |
| `cursor.ts` | `initCursor(ctx): void` | T2.1 |
| `progress.ts` | `initProgress(ctx): void` (bar `#sp` + counter `#cn`) | T2.1 |
| `effects.ts` | `initEffects(ctx): void` (spotlight `.spot` + magnetic `.btn`) | T2.1 |
| `footer.ts` | `initFooter(ctx): void` | T2.1 |
| `hero.ts` | `initHero(ctx): { playIntro(): void }` | T2.2 |
| `tapes.ts` | `initTapes(ctx): void` | T2.2 |
| `manifesto.ts` | `initManifesto(ctx): void` | T2.3 |
| `tracks-a.ts` | `initTracksA(ctx): void` | T2.3 |
| `flip.ts` | `initFlip(ctx): void` | T2.3 |
| `tracks-b.ts` | `initTracksB(ctx): void` | T2.4 |
| `mixtapes.ts` | `initMixtapes(ctx): void` | T2.4 |
| `process.ts` | `initProcess(ctx): void` | T2.4 |
| `work.ts` | `initWork(ctx): void` (termasuk tilt 3D poster) | T2.5 |
| `team.ts` | `initTeam(ctx): void` (termasuk split `.nm2`) | T2.5 |
| `faq.ts` | `initFaq(ctx): void` | T2.5 |
| `contact.ts` | `initContact(ctx): void` (form + animasi + kinetic `#ch`) | T2.6 |

### 3.3 Urutan di `main.ts` (meniru `archive/legacy/script.js` baris 204–208)

```ts
const ctx = createMotionContext();
const nav = initNav(ctx);
wireAnchors(ctx, { beforeNavigate: nav.closeMenu });
const hero = initHero(ctx);
runSafely('cursor', () => initCursor(ctx));
runSafely('progress', () => initProgress(ctx));
runSafely('effects', () => initEffects(ctx));
runSafely('tapes', () => initTapes(ctx));
runSafely('headings', () => initHeadings(ctx));
runSafely('manifesto', () => initManifesto(ctx));
runSafely('tracks-a', () => initTracksA(ctx));
runSafely('flip', () => initFlip(ctx));
runSafely('tracks-b', () => initTracksB(ctx));
runSafely('mixtapes', () => initMixtapes(ctx));
runSafely('process', () => initProcess(ctx));
runSafely('work', () => initWork(ctx));
runSafely('team', () => initTeam(ctx));
runSafely('faq', () => initFaq(ctx));
runSafely('contact', () => initContact(ctx));
runSafely('footer', () => initFooter(ctx));
document.fonts?.ready.then(() => ctx.ScrollTrigger.refresh());
addEventListener('load', () => ctx.ScrollTrigger.refresh());
initPreloader(ctx, { onReveal: hero.playIntro });
```

### 3.4 Kontrak DOM

ID berikut dipakai lintas modul dan **tidak boleh diganti**: section `hero`, `man`, `tA`, `flip`, `bt`, `mix`, `proc`, `work`, `team`, `faq`, `contact`; elemen `#nav`, `#menu`, `#bg`, `#goA`, `#goB`, `#sp`, `#cn`, `#pre`, `#pn`, `#seam`, `#knob`, `#mp`, `#stA`, `#cs`, `#cr`, `#cl`, `#cm`, `#trk`, `#tp`, `#f`, `#ok`, `#ferr`, `#ch`, `#wm`, `#ej`, `#yr`, `#h1`. Class tema `.A` / `.B`, `.spot`, `.box`, `.btn`, `.tag`, `.mono`, `.h2x`, `.kt`, `.ln`, `.sh`, `.stk`, `.reel`, `.stamp`, `.lift` juga kontrak.

### 3.5 Peta port: dari mana tiap bagian berasal

Nomor baris mengacu ke file di `archive/legacy/` (isinya sama persis dengan file root sebelum diarsipkan).

| Task | `style.css` | `script.js` | `index.html` |
| --- | --- | --- | --- |
| T1.1 | 1–46, 52–53 (`.reel`), 115–116 (`.sh`), 132–133 (`.stamp`), 225–231, 241–249, 259, 295–296 | — | baris 22 (logo symbol), ikon sosial 140–142 |
| T1.2 | — | 5–17, 38–39, 49–72, 80–84 (bagian skew heading), 148–149 (bagian generik) | — |
| T1.3 | — | 1–4 (BRAND) | semua teks |
| T2.1 | 47–51, 54–64, 215–219, 221, 233, 273, 275–294 | 73–79, 85–101, 199–203, 211–232 | 23–35, 137 (bukan tapes), 138–143; `404.html`, `404.js` |
| T2.2 | 65–107, 224, 235–236, 262–272; bagian hero/tapes di 223 | 18–23, 80–84 (loop tapes), 102–140 | 37–67, 137 |
| T2.3 | 108–114, 117–131, 134–146, 238–239, 250–256, 274; bagian terkait di 223 | 141–147, 150–166 | 69–86 |
| T2.4 | 147–184, 240 (`#bt`, `#mix`), 260–261; bagian terkait di 223 | 167–187 | 88–105 |
| T2.5 | 185–203, 240 (`#work`), 258, 300; bagian terkait di 223 | 188–195, 233–236 | 107–124 |
| T2.6 | 204–214, 297–298; bagian `#contact` di 223 | 24–37, 196–198 | 126–134 |

Baris 223 (`@media (max-width:900px)`) dan 227 (reduced motion) berisi aturan banyak section: setiap pemilik mengambil selektor miliknya, mengubahnya ke sintaks range kanonik (`(width < 900px)`), dan menaruhnya di file miliknya. Baris 227 bagian global (`*{animation:none}`) milik T1.1; `.typ` milik T2.3; `.blinds` milik T2.3.

---

## Phase 0: Fondasi

Satu agen, berurutan, langsung di `main`. Tidak memindahkan konten atau gaya section; hanya kerangka, tooling, dan stub.

### T0.1 Arsipkan situs lama

**Menulis:** `archive/legacy/*`, `archive/README.md`, file root yang dipindah.

1. `git mv index.html style.css script.js 404.html 404.js SideGency.html archive/legacy/`. Pakai `git mv` agar riwayat file terjaga.
2. Buat `archive/README.md`: isi folder, bahwa `index.html` + `style.css` + `script.js` + `404.*` adalah acuan perilaku, `SideGency.html` versi single-file yang lebih lama, folder ini read-only, dan cara menjalankannya (`pnpm legacy`).
3. Pastikan `python3 -m http.server 4322 -d archive/legacy` menampilkan situs lama dengan benar, termasuk `/404.html` (pakai path absolut `/style.css`).

**Commit:** `chore(archive): move legacy static site to archive/legacy`

### T0.2 Scaffold Astro dan tooling

**Menulis:** `package.json`, `pnpm-lock.yaml`, `astro.config.mjs`, `tsconfig.json`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `.env.example`, `.nvmrc`, `.gitattributes`, `src/env.d.ts`.

Scaffold dibuat **manual di root repo** (bukan `create-astro` ke subfolder, karena root tidak kosong).

1. `package.json`: `"type": "module"`, `"packageManager": "pnpm@9.15.9"`, `"engines": { "node": ">=24" }`, dan script:

   ```json
   {
     "dev": "astro dev",
     "build": "astro build",
     "preview": "astro preview",
     "check": "astro check",
     "lint": "eslint . --max-warnings 0",
     "format": "prettier --write .",
     "format:check": "prettier --check .",
     "test": "vitest run --passWithNoTests",
     "test:e2e": "playwright test",
     "legacy": "python3 -m http.server 4322 -d archive/legacy"
   }
   ```

2. Pasang dependency:

   ```bash
   pnpm add astro gsap lenis @astrojs/sitemap @fontsource-variable/archivo @fontsource/space-mono
   pnpm add -D typescript @astrojs/check tailwindcss @tailwindcss/vite \
     vitest happy-dom @playwright/test \
     eslint @eslint/js typescript-eslint eslint-plugin-astro globals \
     prettier prettier-plugin-astro prettier-plugin-tailwindcss
   pnpm exec playwright install chromium
   ```

3. `astro.config.mjs`:

   ```js
   import { defineConfig, envField } from 'astro/config';
   import sitemap from '@astrojs/sitemap';
   import tailwindcss from '@tailwindcss/vite';

   export default defineConfig({
     site: 'https://sidegency.example', // PLACEHOLDER: domain produksi (CODE_PRINCIPLES §21)
     output: 'static',
     integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
     vite: { plugins: [tailwindcss()] },
     env: {
       schema: {
         PUBLIC_FORM_ENDPOINT: envField.string({
           context: 'client',
           access: 'public',
           optional: true,
           url: true,
         }),
       },
     },
   });
   ```

   Kalau ada API yang berbeda di Astro 7 (misalnya opsi `envField`), ikuti dokumentasi resmi docs.astro.build, lalu catat perbedaannya di laporan.

4. `tsconfig.json` extends `astro/tsconfigs/strictest`, `include: [".astro/types.d.ts", "**/*"]`, `exclude: ["dist", "archive"]`.
5. ESLint flat config: `@eslint/js` recommended, `typescript-eslint` recommended, `eslint-plugin-astro` recommended; abaikan `dist/`, `.astro/`, `archive/`, `node_modules/`, `test-results/`, `playwright-report/`.
6. Prettier: `singleQuote: true`, `semi: true`, `printWidth: 100`, plugin `prettier-plugin-astro` dan `prettier-plugin-tailwindcss`. `.prettierignore` memuat `archive/`, `dist/`, `.astro/`, `pnpm-lock.yaml`.
7. `vitest.config.ts` memakai `getViteConfig` dari `astro/config`; environment default `node`, file test DOM boleh memakai `// @vitest-environment happy-dom`.
8. `playwright.config.ts`: Chromium saja, `use.reducedMotion: 'reduce'`, `webServer` menjalankan `pnpm build && pnpm preview --port 4321`, `testDir: 'e2e'`.
9. `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `.env`, `.env.*` (kecuali `!.env.example`), `test-results/`, `playwright-report/`.
10. `.env.example`: `PUBLIC_FORM_ENDPOINT=` dengan komentar bahwa kosong berarti form memakai `mailto:`.
11. `.nvmrc`: `24`.
12. `.gitattributes`: `* text=auto eol=lf` (hindari diff CRLF lintas OS), file biner (`*.png`, `*.jpg`, `*.webp`, `*.ico`, `*.woff2`) ditandai `binary`, `pnpm-lock.yaml` ditandai `-diff linguist-generated`.

**Commit:** `build: scaffold astro 7 with tailwind, gsap, lenis and tooling`

### T0.3 Kerangka dan stub kontrak

**Menulis:** semua file di `src/` (sebagai stub), `e2e/smoke.spec.ts`.

1. Buat struktur folder sesuai `CODE_PRINCIPLES.md` §4.
2. `src/layouts/Base.astro` dengan props `title`, `description`, `noindex?: boolean`, `bodyClass?: string`:
   - `<html lang="en" class="no-js">` plus `<script is:inline>` satu baris yang mengganti `no-js` menjadi `js`.
   - Semua meta dari `archive/legacy/index.html` baris 5–14 (termasuk `claude:search`), favicon dipindah ke `public/favicon.svg`.
   - Import `../styles/global.css`.
   - `<slot />` di dalam `<body class={bodyClass}>`.
3. `src/styles/tokens.css`, `global.css`, `components.css`: stub dengan komentar kepemilikan (diisi T1.1). `global.css` sudah berisi `@import 'tailwindcss';` dan import kedua file lainnya agar build jalan.
4. Stub semua komponen di `src/components/{shell,sections,ui,svg}/` sesuai daftar di Phase 1–2. Komponen section minimal merender elemen akarnya dengan **ID dan class tema final**, misalnya `<section id="tA" class="A spot"></section>`, supaya anchor dan ScrollTrigger tersedia sejak awal.
5. `src/pages/index.astro` menyusun halaman dengan urutan final (meniru `archive/legacy/index.html`):
   `ScrollProgress`, `Cursor`, `TapeCounter`, `LogoSymbol`, `Preloader`, `Nav`, `MobileMenu`, `<main>` (`Hero`, `Tapes variant="start"`, `Manifesto`, `TracksA`, `Flip`, `TracksB`, `Mixtapes`, `Process`, `Work`, `Team`, `Faq`, `Contact`), `Tapes variant="end"`, `Footer`, lalu `<script>import '../scripts/main.ts';</script>`. `Base` dipanggil dengan `bodyClass="A"`.
6. `src/pages/404.astro`: stub dengan `noindex`, `bodyClass="A err-page"`, dan `<script>import '../scripts/not-found.ts';</script>`.
7. `src/pages/robots.txt.ts`: stub endpoint (diisi T3.2).
8. Semua modul di §3.1 dan §3.2 dibuat dengan signature final dan body kosong yang aman (mengembalikan objek no-op bila perlu), diberi komentar `// TODO(T2.x): port <fungsi> from archive/legacy/script.js`. `core/context.ts` dan `core/run-safely.ts` langsung diimplementasikan penuh (tidak bergantung konten).
9. `src/scripts/main.ts` persis seperti §3.3. `src/scripts/not-found.ts` stub.
10. Stub semua file data `src/data/*.ts` (§Phase 1, T1.3) dengan tipe kosong yang kompatibel.
11. `src/lib/palette.ts`, `breakpoints.ts`, `format.ts`, `contact.ts`, `seam.ts`: stub ekspor.
12. `e2e/smoke.spec.ts`: halaman `/` dan `/404` mengembalikan status 200 dan punya `<title>`.

**Kriteria selesai T0:**
- [ ] Gerbang §2.4 lulus; `pnpm test:e2e` lulus.
- [ ] `pnpm dev` menampilkan halaman kosong tanpa error console; semua ID section ada di DOM.
- [ ] Root repo hanya berisi `archive/`, file konfigurasi, `src/`, `e2e/`, `public/`, dokumen `.md`.

**Commit:** `feat(skeleton): page composition and module contracts as stubs`

---

## Phase 1: Sistem bersama (3 agen paralel)

### T1.1 Design system: token, gaya global, komponen UI

**Menulis:** `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/components.css`, `src/components/ui/*`, `src/components/svg/*`, `src/lib/palette.ts`, `src/lib/palette.test.ts`, `src/lib/breakpoints.ts`, `public/favicon.svg`.

1. **tokens.css:** port baris 1–16 (palet, font, easing, `--bw`, tema `.A` / `.B`) dengan komentar aturan kontras. Font diganti ke Fontsource: `--d: 'Archivo Variable', 'Arial Black', sans-serif`, `--s: 'Archivo Variable', system-ui, sans-serif`, `--m: 'Space Mono', ui-monospace, monospace`.
2. **global.css:**
   - `@import 'tailwindcss';`, import font (`@fontsource-variable/archivo/wdth.css`, `@fontsource/space-mono/400.css`, `@fontsource/space-mono/700.css`), `lenis/dist/lenis.css`, `tokens.css`, `components.css`. Verifikasi nama file di `node_modules/@fontsource-variable/archivo/` dan pastikan `font-stretch` 62–125% benar-benar berubah di browser.
   - `@theme inline`: `--color-*: initial;`, lalu sepuluh warna raw (`--color-a-bg: var(--a-bg)` dst.) dan warna role (`--color-bg: var(--bg)`, `--color-tx: var(--tx)`, `--color-sf`, `--color-c1`, `--color-c2`, `--color-c3`, `--color-cta`, `--color-ctx`, `--color-ink`). `--breakpoint-*: initial;` lalu `sm 480px`, `md 760px`, `lg 900px`, `xl 1024px`, `2xl 1440px`. Font: `--font-display`, `--font-mono`, `--font-sans`.
   - Base dari baris 17–31 (reset, `html`, `body`, `h1–h3`, `.mono`, `:focus-visible`, `section`, `.sr`, `.h2x`, `.w`, `.ch`, `.kt .ln`).
   - Cursor `.cur` / `.cnt` (42–46), fallback `.no-js` (225–226) ditambah: `.no-js #pre { display: none }`, `.no-js .burger { display: none }`.
   - Reduced motion global (bagian `*` dari baris 227), `::selection` dan scrollbar (229–231), spotlight `.spot` (241–249), `.wait` (295–296).
3. **components.css:** `.box`, `.lift`, `.btn`, `.tag` (+ shadow baris 259), `.stk`, `.reel` + `@keyframes spin`, `.stamp` + `@keyframes st`, `.sh`, `.bar`.
4. **Komponen UI** (props bertipe, tanpa script):
   - `Button.astro`: `href?` (render `<a>`) atau `type` (render `<button>`), slot isi, class `btn`.
   - `Box.astro`: `as?` (`div` / `article` / `form`), `shadow?` (nilai `--sh`), `lift?`, slot.
   - `Tag.astro`, `Reel.astro`, `Stamp.astro`, `Sticker.astro` (`text`, `variant: 's1' | 's2' | 's3'`, posisi via `style`, `depth`).
   - `SectionHeading.astro`: props `tag`, `label`, `count?`, `title`, `id?`, `size?`; merender `<p class="mono sh">` dan `<h2 class="h2x kt"><span class="ln">…</span></h2>` (mask `.ln` dibuat di markup, bukan JS).
   - `svg/LogoSymbol.astro` (baris 22), `svg/SocialIcon.astro` (`name: 'instagram' | 'linkedin' | 'github'`).
5. **palette.ts:** konstanta `PALETTE` sepuluh warna. `palette.test.ts` membaca `tokens.css` dan memastikan nilainya identik.
6. **breakpoints.ts:** `BP` (angka px) dan `MQ` (string media query range, misalnya `MQ.desktop = '(width >= 900px)'`, `MQ.compact = '(width < 900px)'`, `MQ.fine = '(hover: hover) and (pointer: fine)'`).
7. Halaman uji sementara tidak boleh dibuat di `src/pages/`; verifikasi lewat stub section yang memakai komponen di worktree sendiri, lalu kembalikan stub section seperti semula sebelum commit.

**Kriteria selesai:**
- [ ] Tidak ada literal hex di luar `tokens.css` dan `palette.ts` (`grep -rnE '#[0-9a-fA-F]{3,6}\b' src --include=*.css --include=*.astro` hanya menemukan dua file itu).
- [ ] Kelas Tailwind warna default (`bg-red-500`) tidak menghasilkan CSS.
- [ ] Tombol, box, dan tag terlihat identik dengan legacy di 375 px dan 1440 px.
- [ ] Target sentuh `.btn` ≥ 44 px.
- [ ] Checklist `unslop` dijalankan untuk primitive UI (§2.5).

**Commit:** `feat(styles): tokens, global styles and ui primitives`

### T1.2 Runtime motion

**Menulis:** `src/scripts/core/*` (kecuali `context.ts` dan `run-safely.ts` yang sudah jadi; boleh diperbaiki bila ada bug), `src/lib/seam.ts`, `src/lib/seam.test.ts`, `src/scripts/core/split-text.test.ts`.

1. `env.ts`, `dom.ts`: sesuai kontrak §3.1.
2. `split-text.ts`: port `split()` (legacy 15–17), tetap mempertahankan anak `<i>` dan `.sr`, span `aria-hidden`, salinan `.sr` utuh. Test dengan happy-dom: teks utuh tetap terbaca dari `.sr`, jumlah `.ch` sama dengan jumlah huruf.
3. `motion.ts`: port `INT`, `M`, `gsap.defaults`, `once`, `cut`, `drop`, `kin` (legacy 59–65). Semua menghormati `isReducedMotion`.
4. `anchors.ts`: port legacy 71–72 (`a[href^="#"]` → `ctx.go`, memanggil `beforeNavigate`). `go` di `context.ts` memakai `lenis.scrollTo` dengan durasi 1.1 s dan easing `1 - (1 - t)^4` (0 bila reduced motion).
5. `headings.ts`: kinetic untuk setiap `.h2x .ln` dengan trigger section terdekat, `cut` untuk `.sh`, dan skew `.h2x` mengikuti `velocity` Lenis (legacy 83–84, bagian heading). Bukan untuk `#ch` dan `.nm2` (milik T2.6 dan T2.5).
6. `reveal.ts`: port legacy 39.
7. `lib/seam.ts` (fungsi murni): `clampSeam(v)` 4–96, `seamValueText(v)` ("Mostly Side A" / "Mostly Side B" / "Half Side A, half Side B"), konstanta `SEAM_MIN_PCT`, `SEAM_MAX_PCT`, `SEAM_KEY_STEP_PCT = 6`. Test unit.

**Kriteria selesai:**
- [ ] Tidak ada side effect saat import (kecuali `gsap.defaults` di dalam `createMotionContext`).
- [ ] Unit test lulus; `pnpm check` tanpa `any`.

**Commit:** `feat(motion): core runtime, presets and text splitting`

### T1.3 Konten dan data

**Menulis:** `src/data/*`, `src/data/data.test.ts`, `src/lib/format.ts`, `src/lib/format.test.ts`.

1. Ekstrak **semua** teks dari `archive/legacy/index.html` dan `404.html` ke file data (`as const`, tipe turunan):
   - `site.ts`: `name`, `tagline`, `description`, `ogDescription`, `email`, `whatsapp`, `url` (dari `site`), `socials` (Instagram, LinkedIn, GitHub dengan `href: '#'` bertanda `// PLACEHOLDER:`), `locale: 'en'`.
   - `nav.ts`: `SECTION_IDS`, `NAV_LINKS` (urutan legacy baris 30), `FOOTER_LINKS`, `NOT_FOUND_LINKS`.
   - `hero.ts`: eyebrow A/B, kata besar, isi terminal, isi receipt, subjudul, CTA, stiker (teks, varian, posisi, depth), hint.
   - `tracks.ts`: A1–A3 dan B1–B2 (judul, durasi, deskripsi, data mock), `TrackId`.
   - `mixtapes.ts`, `process.ts`, `work.ts` (studi kasus PLACEHOLDER), `team.ts` (PLACEHOLDER), `faq.ts`, `contact.ts` (label field, pesan error per field, opsi project type, teks sukses/gagal), `footer.ts`, `not-found.ts`, `manifesto.ts`, `flip.ts`, `tapes.ts` (teks marquee start/end).
2. `format.ts`: `formatRupiah(n)` (locale `id-ID`, hasil `Rp 2.450.000`), `padCounter(n, digits = 3)`.
3. `data.test.ts`: ID track unik; setiap referensi mixtape ada di `tracks`; setiap `href` di `NAV_LINKS` / `FOOTER_LINKS` menunjuk ke `SECTION_IDS`; opsi project type di `contact.ts` sama dengan ID track.
4. Jangan mengarang data asli. Semua placeholder diberi komentar `// PLACEHOLDER:`.

**Kriteria selesai:**
- [ ] Setiap string terlihat di legacy punya rumah di `src/data/` (cek sambil membaca legacy dari atas ke bawah).
- [ ] Test lulus.

**Commit:** `feat(data): extract site content into typed data modules`

---

## Phase 2: Section (6 agen paralel)

Aturan bersama untuk semua task Phase 2:

- Markup dipindah dari legacy ke komponen milik task, teks diambil dari `src/data/`, primitive dari `src/components/ui/`.
- CSS section dipindah ke `<style>` komponen (scoped). Selektor untuk elemen buatan JS (`.w`, `.ch`) atau elemen milik komponen anak memakai `:global()` di bawah akar komponen (`CODE_PRINCIPLES.md` §5.3).
- Media query dari blok legacy 221–224 dan 272–274 diubah ke breakpoint kanonik dengan sintaks range.
- Script dipindah ke modul `src/scripts/sections/*.ts` milik task. Warna di JS dari `PALETTE`, breakpoint dari `MQ`.
- **Responsif wajib:** cek setiap section di seluruh matriks `CODE_PRINCIPLES.md` §8.1, termasuk `667×375` landscape. Tidak ada overflow horizontal, target sentuh ≥ 44 px, interaksi hover punya padanan sentuh/keyboard.
- Konten final ada di markup (progressive enhancement); JS hanya menyetel state awal animasi.
- File data milik task boleh diubah bentuknya selama `data.test.ts` tetap lulus. `site.ts` dan `nav.ts` tidak boleh diubah (bersama).
- **Anti-slop:** sebelum commit terakhir, jalankan checklist skill `unslop` pada komponen milik task (§2.5). Tulis temuan dan tindakannya (diperbaiki / `waived: brand locked`) di laporan akhir.

### T2.1 Shell: nav, menu, preloader, cursor, progress, footer, 404

**Menulis:** `src/components/shell/*` (`Nav`, `MobileMenu`, `Preloader`, `Cursor`, `TapeCounter`, `ScrollProgress`, `Footer`), `src/scripts/sections/{nav,preloader,cursor,progress,effects,footer}.ts`, `src/scripts/not-found.ts`, `src/pages/404.astro`, `src/data/footer.ts`, `src/data/not-found.ts`.

- **Nav + MobileMenu:** sembunyi saat scroll turun setelah 200 px, tombol A/B (`#goA` → `#hero`, `#goB` → `#bt`, `aria-pressed`), warna nav berganti ke `.B` antara `#bt` dan `#contact`, burger membuka menu penuh (Lenis stop, animasi cut). Tambahan wajib: `Escape` menutup menu dan fokus kembali ke burger; fokus terkunci di menu saat terbuka. Tanpa JS, burger disembunyikan (navigasi lewat footer).
- **Preloader:** counter 000–100 `steps(20)` selama 1.1 s, kartu mengecil, dua panel terbuka; memanggil `onReveal` sebelum panel terbuka, lalu `lenis.start()` dan `ScrollTrigger.refresh()`. Reduced motion: langsung selesai. Tanpa JS: tersembunyi lewat CSS.
- **Cursor:** hanya pointer halus; label `PLAY` / `DRAG` / `◀ A|B ▶` / `VIEW` / `FLIP` sesuai legacy 78–79.
- **Progress:** bar `#sp` (legacy 214–216) dan counter `TAPE 000` `#cn` (legacy 101).
- **Effects:** spotlight `.spot` dan magnetic `.btn` (legacy 217–232), hanya pointer halus dan tanpa reduced motion; gagal diam-diam boleh.
- **Footer:** wordmark `#wm` dengan kinetic mengikuti cursor, tombol eject `#ej` → `ctx.go(0)`, tahun `#yr` dari `new Date()` (markup berisi tahun saat build sebagai fallback), ikon sosial.
- **404:** port `404.html` + gaya 275–294 + `404.js` (cursor + spotlight tanpa GSAP) ke `404.astro` dan `not-found.ts`. Nav versi ringkas dengan link `/#tA`, `/#work`, `/#contact`.

**Kriteria selesai:** menu mobile berfungsi dengan keyboard dan sentuhan di 320–1023 px; nav penuh di ≥ 1024 px tanpa overflow; 404 responsif (satu kolom di < 900 px); preloader tidak muncul tanpa JS atau dengan reduced motion.

**Commit:** `feat(shell): nav, menu, preloader, cursor, progress, footer and 404`

### T2.2 Hero dan pita tapes

**Menulis:** `src/components/sections/Hero.astro`, `src/components/sections/Tapes.astro`, `src/scripts/sections/{hero,tapes}.ts`, `src/data/hero.ts`, `src/data/tapes.ts`.

- **Hero:** dua lapisan `.hz.hA` / `.hz.hB`, `clip-path` dari `--x`, terminal (A), receipt (B), seam + knob `role="slider"` (pakai `lib/seam.ts`), CTA, tiga stiker yang bisa di-drag (`Draggable`, bounds `#hero`), hint, `<h1 id="h1" class="sr">`.
- **Perilaku** (legacy 102–140): intro timeline (`playIntro`), demo sweep seam sekali, seam mengikuti mouse di pointer halus, drag knob dengan pointer capture, keyboard (panah ±6, `Home` 4, `End` 96), kinetic huruf mengikuti cursor, parallax keluar saat scroll, parallax stiker berdasarkan `data-depth`.
- `setSeam` juga memperbarui `--x` / `--xn` di `.tapes` (pita bawah hero mengikuti seam).
- **Tapes:** prop `variant: 'start' | 'end'`. Pengulangan kata sampai cukup lebar (legacy 20) dan loop marquee yang kecepatannya mengikuti `velocity` Lenis (legacy 82–84, bagian loop).
- **Responsif:** di < 1024 px terminal/receipt disembunyikan, `.hx-sub2` tampil, posisi stiker berubah (legacy 224). Uji khusus `667×375` dan `320×640`: kata besar, knob, dan CTA tidak saling tumpuk. Knob ≥ 44 px dan tetap bisa di-drag dengan sentuhan.

**Kriteria selesai:** seam bekerja dengan mouse, sentuhan, dan keyboard; tanpa JS hero tetap terbaca (seam diam di 50%).

**Commit:** `feat(hero): split hero with draggable seam and tape strips`

### T2.3 Manifesto, Tracks A, Flip

**Menulis:** `src/components/sections/{Manifesto,TracksA,Flip}.astro`, `src/components/sections/TrackCard.astro`, `src/scripts/sections/{manifesto,tracks-a,flip}.ts`, `src/data/{manifesto,flip}.ts`, `src/data/tracks.ts` (bagian A boleh diubah, B tidak).

- **Manifesto:** teks ghost, seal berputar saat scroll, kata muncul satu per satu (`steps(1)`), highlight `.hl` (warna akhir dari `PALETTE`), tekstur latar.
- **Tracks A:** kartu J-card dengan spine, tiga mock (layout, sprint board, chat). Di ≥ 900 px tanpa reduced motion: section di-pin, kartu jatuh menumpuk (legacy 151–156, class `.pinned`). Di < 900 px: `drop` biasa. Mock memakai `playWhenVisible('.tk .mock')`.
- **Flip:** venetian blinds, kaset 3D berputar `steps(9)`, judul berganti (legacy 159–166). Reduced motion: blinds disembunyikan, langsung state akhir.
- **Responsif:** kartu satu kolom di < 900 px; teks ghost dan seal tidak menimbulkan overflow; flip muat di landscape ponsel.

**Commit:** `feat(sections): manifesto, side a tracklist and tape flip`

### T2.4 Tracks B, Mixtapes, Process

**Menulis:** `src/components/sections/{TracksB,Mixtapes,Process}.astro`, `src/scripts/sections/{tracks-b,mixtapes,process}.ts`, `src/data/{mixtapes,process}.ts`, `src/data/tracks.ts` (bagian B saja).

- **Tracks B:** panel B1 (mock `.prc`, `playWhenVisible('.prc')`) dan B2 (kartu kreator, garis SVG, komisi). Markup komisi berisi nilai akhir `Rp 2.450.000`; JS mereset ke 0 lalu menghitung naik (`formatRupiah`) saat terlihat.
- **Mixtapes:** dua kartu; hover **dan** `focus-within` **dan** tap menyorot track yang termasuk (`data-t`), reel berputar saat aktif.
- **Process:** di ≥ 900 px tanpa reduced motion: pin horizontal, garis `#tp` digambar, kartu jatuh, angka menghitung (legacy 181–186, `containerAnimation`). Di < 900 px atau reduced motion: susunan vertikal (class `.mob` di body, sama seperti legacy).
- **Responsif:** grid satu kolom di < 900 px; process vertikal tidak overflow di 320 px.

**Commit:** `feat(sections): side b tracks, mixtapes and process`

### T2.5 Work, Team, FAQ

**Menulis:** `src/components/sections/{Work,Team,Faq}.astro`, `src/scripts/sections/{work,team,faq}.ts`, `src/data/{work,team,faq}.ts`.

- **Work:** tiga poster (PLACEHOLDER), muncul dengan clip-path bertahap, tilt 3D mengikuti pointer halus (legacy 233–236).
- **Team:** dua panel; klik / `Enter` / `Space` membesarkan panel (`.big2`), nama melebar saat hover (split `.nm2` dilakukan di modul ini). Panel bisa difokus (`tabindex="0"`) dengan peran dan label yang tepat.
- **FAQ:** tombol `aria-expanded` + `aria-controls`, tinggi animasi `steps(5)` lalu `ScrollTrigger.refresh()`. Tanpa JS: semua jawaban terlihat (`.no-js .fa2 { height: auto }`).
- **Responsif:** wall satu kolom dan panel tim bertumpuk di < 900 px; tombol FAQ ≥ 44 px dan teks pertanyaan panjang membungkus tanpa overflow.

**Commit:** `feat(sections): work wall, team and faq`

### T2.6 Contact

**Menulis:** `src/components/sections/Contact.astro`, `src/scripts/sections/contact.ts`, `src/lib/contact.ts`, `src/lib/contact.test.ts`, `src/data/contact.ts`.

- Markup form dari legacy 126–134 dengan label melayang, pesan error per field (`aria-describedby`, `aria-invalid` saat salah), `#ferr` `role="alert"`, `#ok`.
- `lib/contact.ts`: `validateContact(fields): ContactErrors` (murni) dan `buildMailto(fields, email): string`. Test unit untuk keduanya.
- Submit (`CODE_PRINCIPLES.md` §15.1): validasi, shake `steps(6)` pada field salah, tanpa endpoint buka `mailto:` lalu tampilkan "Mail ready", dengan endpoint `POST` lalu "Received" hanya bila `ok`, gagal tampilkan pesan fallback email, tombol nonaktif saat mengirim. Endpoint dari `astro:env/client`.
- Animasi: `drop('#f')`, `cut` label, kinetic `#ch`.
- **Responsif:** dua kolom menjadi satu di < 900 px; input font 16 px; form tidak melebihi lebar layar di 320 px.

**Commit:** `feat(contact): validated contact form with mailto fallback`

---

## Phase 3: Integrasi dan audit

### T3.1 Integrasi (1 agen, sebelum T3.2 dan T3.3)

**Menulis:** `src/scripts/main.ts`, `src/pages/index.astro`, dan file mana pun **hanya** untuk mengeksekusi CONTRACT-REQUEST dari Phase 1–2.

1. Kumpulkan dan eksekusi semua CONTRACT-REQUEST.
2. Pastikan urutan ScrollTrigger benar: scroll dari atas ke bawah di 1440×900, tidak ada lompatan atau spacer pin yang salah; ulangi setelah resize 1440 → 390 → 1440.
3. Bandingkan perilaku seluruh halaman dengan legacy (preloader, nav berganti side, semua animasi) dan catat sisa perbedaan.
4. Console bersih di dev dan di `pnpm preview`.

**Commit:** `fix(integration): wire sections and resolve contract requests`

### T3.2 SEO dan metadata (paralel dengan T3.3)

**Menulis:** `src/layouts/Base.astro`, `astro.config.mjs`, `src/pages/robots.txt.ts`, `public/*`, `tools/og-image.ts`, `e2e/seo.spec.ts`.

- `Base.astro` sesuai `CODE_PRINCIPLES.md` §11: canonical dari `Astro.site`, Open Graph lengkap (`og:url`, `og:image` 1200×630), Twitter card, JSON-LD `Organization` + `WebSite` (tanpa `sameAs` selama sosial masih placeholder).
- Preload satu woff2 Archivo (subset latin) lewat import `?url`.
- `tools/og-image.ts`: membuat `public/og.png` 1200×630 dari template HTML bergaya brand memakai Playwright (screenshot). Desain template dibuat dengan skill `hallmark` (build) sesuai §2.5, memakai palet dan tipografi terkunci, dijalankan manual (`pnpm exec tsx` atau `node --experimental-strip-types`), hasilnya di-commit.
- `robots.txt.ts`: `User-agent: *`, `Allow: /`, `Sitemap: <site>/sitemap-index.xml`.
- `e2e/seo.spec.ts`: satu `<h1>`, title dan description ada, canonical absolut, `og:image` bisa diakses, 404 punya `noindex`, sitemap tidak memuat 404.

**Commit:** `feat(seo): metadata, structured data, og image and robots`

### T3.3 Audit responsif dan aksesibilitas (paralel dengan T3.2)

**Menulis:** `src/components/**`, `src/styles/**`, `src/scripts/sections/**`, `e2e/responsive.spec.ts`, `e2e/a11y.spec.ts`, `e2e/no-js.spec.ts`.

1. `e2e/responsive.spec.ts`: untuk setiap ukuran di matriks `CODE_PRINCIPLES.md` §8.1, buka `/` dan `/404`, pastikan `scrollWidth <= innerWidth`, nav atau burger terlihat, CTA hero terlihat, dan simpan screenshot penuh ke `test-results/screens/<lebar>x<tinggi>.png`.
2. Periksa screenshot satu per satu (dan bandingkan dengan legacy di ukuran yang sama). Perbaiki: teks terpotong, elemen saling tumpuk, overflow, target sentuh < 44 px, hero di landscape ponsel.
3. `e2e/no-js.spec.ts` (`javaScriptEnabled: false`): preloader tidak terlihat, `<h1>` dan semua `SECTION_IDS` ada, jawaban FAQ terlihat, link anchor bekerja.
4. `e2e/a11y.spec.ts`: navigasi keyboard (Tab sampai form, `Escape` menutup menu, knob seam merespons panah), submit form kosong menampilkan empat error terhubung ke inputnya.
5. Audit manual: urutan heading, kontras sesuai aturan palet, fokus terlihat di semua elemen interaktif, reduced motion (emulasi) tidak menampilkan animasi.
6. Audit anti-slop (§2.5): jalankan `/hallmark audit` pada `/` dan `/404` (build lokal, 390 px dan 1440 px), lalu satu putaran `unslop` lintas section. Perbaiki temuan yang tidak bertentangan dengan brand; sisanya dicatat `waived: brand locked` di body commit.

**Commit:** `fix(a11y): responsive and accessibility audit fixes` (pecah bila perlu)

---

## Phase 4: Penutup

### T4.1 Performa dan QA akhir (1 agen, boleh menyentuh file mana pun untuk perbaikan)

1. Ukur ukuran JS: `find dist -name '*.js' -exec gzip -c {} \; | wc -c` ≤ 100 KB untuk halaman utama.
2. Lighthouse mobile di `pnpm preview` (Chrome DevTools, atau `pnpm dlx lighthouse` bila Chrome tersedia): Performance ≥ 90, Accessibility 100, Best Practices 100, SEO 100, CLS ≤ 0.05, LCP ≤ 2.5 s. Catat angka sebelum dan sesudah di body commit.
3. Kalau preloader menurunkan LCP di bawah target, laporkan pilihan ke pemilik (misalnya memperpendek durasi) sebelum mengubahnya. Preloader adalah bagian dari brand.
4. Review keamanan dengan skill `security-audit` dalam guidance mode (§2.5): form kontak, `astro:env`, link eksternal, dependency (`pnpm audit`). Perbaiki temuan, tanpa membuat file laporan.
5. Jalankan seluruh gerbang §2.4 plus `pnpm test:e2e`, lalu checklist `CODE_PRINCIPLES.md` §22.
6. Uji manual di perangkat sentuh nyata atau emulasi (iOS Safari dan Android Chrome), terutama drag seam, stiker, dan menu.

**Commit:** `perf: final performance pass` dan/atau `chore(release): v1.0.0`

### T4.2 Dokumentasi (paralel dengan T4.1)

**Menulis:** `README.md`, `CLAUDE.md` (project, di root repo).

- `README.md`: deskripsi, stack, prasyarat (Node 24, pnpm 9), perintah (`dev`, `build`, `preview`, `check`, `lint`, `test`, `test:e2e`, `legacy`), env (`PUBLIC_FORM_ENDPOINT`), deploy (Vercel / Netlify / Cloudflare Pages: build `pnpm build`, output `dist`), struktur folder.
- `CLAUDE.md`: palet terkunci dan gaya neo-brutalist, arsitektur script (`main.ts` + `init*` + `MotionContext`), aturan scoped style vs elemen buatan JS, keputusan (Astro vs Next.js, GSAP + Lenis, Fontsource, faithful port) beserta alasannya, keputusan terbuka (`CODE_PRINCIPLES.md` §21), aturan pemakaian skill anti-slop (§2.5), dan cara verifikasi.

**Commit:** `docs: readme and project claude.md`

---

## 4. Definition of Done (rilis)

- [ ] Semua task di-merge ke `main` dan root repo bersih (`git status` kosong).
- [ ] Gerbang §2.4 dan `pnpm test:e2e` lulus.
- [ ] Tampilan dan perilaku setara dengan `archive/legacy/` di seluruh matriks responsif; perbedaan yang disengaja tercatat.
- [ ] Tidak ada scroll horizontal di 320–2560 px, portrait dan landscape.
- [ ] Konten lengkap terbaca tanpa JavaScript dan dengan reduced motion.
- [ ] Target performa, aksesibilitas, dan SEO (`CODE_PRINCIPLES.md` §11–12) tercapai.
- [ ] Hanya sepuluh warna palet yang dipakai.
- [ ] Audit `hallmark` dan `unslop` sudah dijalankan; semua temuan diperbaiki atau dicatat `waived: brand locked`.
- [ ] `README.md` dan `CLAUDE.md` mutakhir; keputusan terbuka didaftar untuk pemilik.

## 5. Risiko yang diketahui

| Risiko | Mitigasi |
| --- | --- |
| Style scoped Astro tidak mengenai span buatan JS (`.w`, `.ch`) | Aturan `:global()` / gaya global (`CODE_PRINCIPLES.md` §5.3); dicek di T3.1 |
| Urutan pin ScrollTrigger salah sehingga posisi section bergeser | Urutan init dikunci di `main.ts` (§3.3); diuji di T3.1 dengan resize |
| Nama file Fontsource berbeda dari asumsi | T1.1 memverifikasi di `node_modules` sebelum menulis import |
| API Astro 7 berbeda dari contoh | T0.2 mengikuti docs resmi dan mencatat perbedaannya |
| Preloader menurunkan LCP | Diukur di T4.1; perubahan butuh persetujuan pemilik |
| Hero setinggi layar sempit di ponsel landscape | Diuji khusus di T2.2 dan T3.3 (`667×375`) |
