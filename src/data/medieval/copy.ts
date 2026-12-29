// Every visible text of the medieval style, in English and Indonesian. The page is rendered in
// English; core/language.ts swaps the strings marked with `data-i` when the visitor picks Indonesian.
// `{name}` marks a value that is filled in (lib/template.ts).
import type { Lang } from './types';

const EN = {
  skip: 'Skip to services',
  navDigital: 'Digital',
  navMarketing: 'Marketing',
  navBundles: 'Bundles',
  navContact: 'Contact',
  menu: 'Menu',
  toCassette: 'Cassette style',
  toCassetteShort: 'Cassette',
  toCassetteName: 'Cassette style: switch the look of this site',

  heroLine1: 'Websites that move.',
  heroLine2: 'Brands that land',
  heroLine3: 'in Indonesia.',
  heroLead:
    'SideGency is two people in Indonesia. Gratia builds websites, products and AI assistants. Piere gets foreign brands selling here.',
  heroStart: 'Start a project',
  heroServices: 'See what we do',
  heroFire: 'Make the dragon breathe fire',
  heroStatement: 'A SideGency project has two sides. One builds the thing. The other gets it sold.',

  gratiaRole: 'Digital',
  gratiaLead: 'Designs and builds what your customers click, use and talk to.',
  piereRole: 'Marketing',
  piereLead: 'Puts your product in front of Indonesian shoppers, and the people they trust.',
  serviceWebsites: 'Animated websites',
  serviceApps: 'MVPs and web apps',
  serviceAssistants: 'AI chatbots and assistants',
  serviceSelling: 'Selling in Indonesia',
  serviceCreators: 'Creators, affiliates and KOLs',

  websitesLead:
    'Landing pages and sites with high-end animation, for brands, startups and businesses that want to look like nobody else and still load fast.',
  websitesStory:
    'Pixels are not new. Weavers have been building pictures one small square at a time since the Middle Ages. This one is made in your browser.',
  websitesAsk: 'Ask about a website',
  websitesAgain: 'Weave it again',
  websitesCaption: '22,816 stitches. Drag across them, or click to send a wave.',
  websitesCaptionMore: 'Keep scrolling and they become a painting.',

  appsLead:
    "Your digital product, built from zero. For startups, and for founders who don't write code and don't want to learn it first.",
  appsSketch: 'Sketch',
  appsPrototype: 'Prototype',
  appsLive: 'Live',
  appsAsk: 'Ask about a product',
  appsCaption: "A sample product. Once it's live, the buttons work: book a seat.",
  appName: 'Island Boats',
  appFull: 'Full',
  appBook: 'Book',
  appSeatLeft: '1 seat left',
  appSeatsLeft: '{count} seats left',
  appTotal: '{count} booked',
  appIdle: 'Pick a trip to hold a seat.',
  appBooked: 'Your seat is held. That was a working button.',

  assistantsLead:
    "Chatbots for customer service and bookings, or an assistant that answers questions from your company's own data.",
  assistantsAsk: 'Ask about an assistant',
  assistantsCaption:
    'A scripted demo about us. Yours would read your documents, and show where each answer came from.',
  chatNotes: 'The notes it reads',
  chatLabel: 'Ask your own question',
  chatPlaceholder: 'Or type your own question',
  chatSend: 'Ask',
  chatSource: 'From note {number}',
  chatNoSource: 'Not in the notes',

  tradeTitle: 'From your warehouse to Indonesian phones',
  sellingLead:
    'For brands abroad. Piere runs your TikTok Shop and marketplace stores, writes the product listings and handles coordination on the ground.',
  creatorsLead:
    'Piere finds the right creators, contacts them and manages them while they promote your product.',
  tradeAsk: 'Ask about selling here',
  tradeHint: 'Click near a city to send it a parcel.',

  bundlesTitle: 'Better as a set',
  bundlesLead: "Two combinations we'd suggest first, because each one needs both of us.",
  enterWho: 'For brands abroad',
  enterTitle: 'Enter Indonesia',
  enterWebsite: 'A website for the local market',
  enterStore: 'Your store, set up and run',
  enterCreators: 'Creators who promote it',
  enterAsk: 'Plan our entry',
  sellWho: 'For businesses going online',
  sellTitle: 'Sell online',
  sellApp: 'A web app to sell through',
  sellChatbot: 'Or a chatbot that takes the orders',
  sellCreators: 'Creators and affiliates to bring buyers',
  sellAsk: 'Plan our launch',

  letterTitle: 'Send us a letter',
  letterName: 'Hello SideGency, my name is',
  letterFrom: "and I'm writing from",
  letterTopic: "I'd like to talk about",
  letterMessage: 'Here is what we have in mind:',
  letterReply: 'You can reach me at',
  letterNamePlaceholder: 'your name',
  letterFromPlaceholder: 'company or country',
  letterEmailPlaceholder: 'your email',
  letterSendEmail: 'Send by email',
  letterSendWhatsapp: 'Send on WhatsApp',
  letterCopy: 'Copy the letter',
  letterNoName: 'Please add your name.',
  letterNoMessage: 'Please write a line about your project.',
  letterNoEmail: 'Please add an email address we can reply to.',
  letterDoneEmail: 'Your email app is opening with the letter in it.',
  letterDoneWhatsapp: 'WhatsApp is opening with the letter in it.',
  letterDoneCopy: 'Copied. You can paste the letter anywhere.',
  letterCopyFailed: 'Your browser blocked copying. Select the text and copy it by hand.',
  letterSubject: 'Project: {topic}',
  letterBody:
    "Hello SideGency,\n\nMy name is {name}{origin}. I'd like to talk about {topic}.\n\n{message}\n\nYou can reach me at {email}.",
  letterOrigin: " and I'm writing from {from}",

  footerCredit: 'Digital by Gratia, marketing by Piere. Made in Indonesia.',

  error403Title: 'The dragon guards this one.',
  error403Lead: 'This part of the castle is not open to visitors.',
  error404Title: 'This hall is empty.',
  error404Lead: 'There is no page at this address. It may have moved, or it was never built.',
  error500Title: 'Something broke in the workshop.',
  error500Lead: 'The mistake is ours, not yours. Give it a minute and try again.',
  error503Title: 'The ship is still in harbour.',
  error503Lead: "We're working on the site. It will sail again shortly.",
  errorHome: 'Back to the castle',
  errorRetry: 'Try again',
  errorReport: 'Tell us what broke',
} as const;

export type CopyKey = keyof typeof EN;
export type Copy = Readonly<Record<CopyKey, string>>;

const ID = {
  skip: 'Lewati ke layanan',
  navDigital: 'Digital',
  navMarketing: 'Pemasaran',
  navBundles: 'Paket',
  navContact: 'Kontak',
  menu: 'Menu',
  toCassette: 'Gaya kaset',
  toCassetteShort: 'Kaset',
  toCassetteName: 'Gaya kaset: ganti tampilan situs ini',

  heroLine1: 'Website yang hidup.',
  heroLine2: 'Brand yang laku',
  heroLine3: 'di Indonesia.',
  heroLead:
    'SideGency adalah dua orang di Indonesia. Gratia membangun website, produk, dan asisten AI. Piere membantu brand luar negeri berjualan di sini.',
  heroStart: 'Mulai proyek',
  heroServices: 'Lihat layanan kami',
  heroFire: 'Suruh naganya menyembur api',
  heroStatement:
    'Proyek di SideGency punya dua sisi. Satu membangun produknya. Satu lagi membuatnya terjual.',

  gratiaRole: 'Digital',
  gratiaLead:
    'Merancang dan membangun apa yang diklik, dipakai, dan diajak bicara oleh pelanggan Anda.',
  piereRole: 'Pemasaran',
  piereLead:
    'Membawa produk Anda ke hadapan pembeli Indonesia, lewat orang-orang yang mereka percaya.',
  serviceWebsites: 'Website beranimasi',
  serviceApps: 'MVP dan web app',
  serviceAssistants: 'Chatbot dan asisten AI',
  serviceSelling: 'Berjualan di Indonesia',
  serviceCreators: 'Kreator, affiliate, dan KOL',

  websitesLead:
    'Landing page dan website dengan animasi tingkat tinggi, untuk brand, startup, dan bisnis yang ingin tampil beda dan tetap cepat dibuka.',
  websitesStory:
    'Piksel bukan hal baru. Sejak Abad Pertengahan, penenun sudah menyusun gambar dari kotak-kotak kecil. Yang ini ditenun di browser Anda.',
  websitesAsk: 'Tanya soal website',
  websitesAgain: 'Tenun ulang',
  websitesCaption: '22.816 tusukan. Geser kursor di atasnya, atau klik untuk mengirim gelombang.',
  websitesCaptionMore: 'Terus scroll, dan tusukannya menjadi lukisan.',

  appsLead:
    'Produk digital Anda, dibangun dari nol. Untuk startup, dan untuk founder yang tidak menulis kode.',
  appsSketch: 'Sketsa',
  appsPrototype: 'Prototipe',
  appsLive: 'Tayang',
  appsAsk: 'Tanya soal produk',
  appsCaption: 'Contoh produk. Setelah tayang, tombolnya berfungsi: coba pesan kursi.',
  appName: 'Island Boats',
  appFull: 'Penuh',
  appBook: 'Pesan',
  appSeatLeft: 'Sisa 1 kursi',
  appSeatsLeft: 'Sisa {count} kursi',
  appTotal: '{count} dipesan',
  appIdle: 'Pilih perjalanan untuk memesan kursi.',
  appBooked: 'Kursi Anda sudah dipesan. Tombolnya memang berfungsi.',

  assistantsLead:
    'Chatbot untuk layanan pelanggan dan booking, atau asisten yang menjawab pertanyaan dari data internal bisnis Anda.',
  assistantsAsk: 'Tanya soal asisten',
  assistantsCaption:
    'Demo dengan naskah, isinya tentang kami. Milik Anda akan membaca dokumen Anda dan menunjukkan asal setiap jawaban.',
  chatNotes: 'Catatan yang ia baca',
  chatLabel: 'Tulis pertanyaan Anda',
  chatPlaceholder: 'Atau ketik pertanyaan sendiri',
  chatSend: 'Tanya',
  chatSource: 'Dari catatan {number}',
  chatNoSource: 'Tidak ada di catatan',

  tradeTitle: 'Dari gudang Anda ke ponsel orang Indonesia',
  sellingLead:
    'Untuk brand luar negeri. Piere mengurus TikTok Shop dan toko marketplace Anda, listing produk, dan koordinasi lokal.',
  creatorsLead:
    'Piere mencari kreator yang cocok, menghubungi, dan mengelola mereka selama mempromosikan produk Anda.',
  tradeAsk: 'Tanya soal jualan di sini',
  tradeHint: 'Klik di dekat kota untuk mengirim paket.',

  bundlesTitle: 'Lebih kuat bersama',
  bundlesLead:
    'Dua kombinasi yang kami sarankan lebih dulu, karena masing-masing butuh kami berdua.',
  enterWho: 'Untuk brand luar negeri',
  enterTitle: 'Masuk Indonesia',
  enterWebsite: 'Website untuk pasar lokal',
  enterStore: 'Toko yang disiapkan dan dijalankan',
  enterCreators: 'Kreator yang mempromosikannya',
  enterAsk: 'Rencanakan masuk pasar',
  sellWho: 'Untuk bisnis yang mau online',
  sellTitle: 'Jualan online',
  sellApp: 'Web app untuk berjualan',
  sellChatbot: 'Atau chatbot yang menerima pesanan',
  sellCreators: 'Kreator dan affiliate untuk mendatangkan pembeli',
  sellAsk: 'Rencanakan peluncuran',

  letterTitle: 'Kirimi kami surat',
  letterName: 'Halo SideGency, nama saya',
  letterFrom: 'dan saya menulis dari',
  letterTopic: 'Saya ingin membahas',
  letterMessage: 'Ini yang ada di pikiran kami:',
  letterReply: 'Balas saya di',
  letterNamePlaceholder: 'nama Anda',
  letterFromPlaceholder: 'perusahaan atau negara',
  letterEmailPlaceholder: 'email Anda',
  letterSendEmail: 'Kirim lewat email',
  letterSendWhatsapp: 'Kirim lewat WhatsApp',
  letterCopy: 'Salin surat',
  letterNoName: 'Mohon isi nama Anda.',
  letterNoMessage: 'Mohon tulis sedikit tentang proyek Anda.',
  letterNoEmail: 'Mohon isi alamat email untuk balasan kami.',
  letterDoneEmail: 'Aplikasi email Anda terbuka dengan surat ini.',
  letterDoneWhatsapp: 'WhatsApp terbuka dengan surat ini.',
  letterDoneCopy: 'Tersalin. Surat bisa ditempel di mana saja.',
  letterCopyFailed: 'Browser menolak menyalin. Pilih teksnya lalu salin manual.',
  letterSubject: 'Proyek: {topic}',
  letterBody:
    'Halo SideGency,\n\nNama saya {name}{origin}. Saya ingin membahas {topic}.\n\n{message}\n\nBalas saya di {email}.',
  letterOrigin: ' dan saya menulis dari {from}',

  footerCredit: 'Digital oleh Gratia, pemasaran oleh Piere. Dibuat di Indonesia.',

  error403Title: 'Yang ini dijaga naga.',
  error403Lead: 'Bagian kastel ini tidak dibuka untuk pengunjung.',
  error404Title: 'Aula ini kosong.',
  error404Lead:
    'Tidak ada halaman di alamat ini. Mungkin sudah pindah, atau memang belum pernah dibuat.',
  error500Title: 'Ada yang rusak di bengkel.',
  error500Lead: 'Ini kesalahan kami, bukan Anda. Tunggu sebentar, lalu coba lagi.',
  error503Title: 'Kapalnya masih di pelabuhan.',
  error503Lead: 'Situs ini sedang kami perbarui dan akan segera berlayar lagi.',
  errorHome: 'Kembali ke kastel',
  errorRetry: 'Coba lagi',
  errorReport: 'Beri tahu kami masalahnya',
} as const satisfies Copy;

export const COPY: Readonly<Record<Lang, Copy>> = { en: EN, id: ID };
