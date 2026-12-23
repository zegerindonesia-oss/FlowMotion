import { StyleId, StylePreset } from "./timeline.types";

export const STYLE_CATEGORIES = [
  "Semua",
  "Editorial & Luxury",
  "Kinetik & Viral",
  "Bisnis & Edukasi",
  "Kuliner & UMKM",
  "Gen-Z & Pop",
  "Sinematik Gelap",
  "Pastel & Estetik",
  "Tech & SaaS",
  "Affiliate & Promo",
] as const;

type CategorySeed = {
  category: (typeof STYLE_CATEGORIES)[number];
  bestFor: string;
  captionFontFamily: string;
  giantFontFamily: string;
  highlightStyles: StylePreset["captionHighlightStyle"][];
  items: {
    id: string;
    name: string;
    tagline: string;
    accent: string;
    secondary: string;
    grad: [string, string, string];
  }[];
};

const CATEGORY_SEEDS: CategorySeed[] = [
  {
    category: "Editorial & Luxury",
    bestFor: "Parfum, skincare, fashion, personal branding",
    captionFontFamily: "Georgia, 'Instrument Serif', serif",
    giantFontFamily: "'Instrument Serif', Georgia, serif",
    highlightStyles: ["color", "underline"],
    items: [
      { id: "editorial-serif", name: "Editorial Serif", tagline: "Elegan hangat ala majalah luxury", accent: "#f5c27b", secondary: "#e68a3e", grad: ["#27201a", "#5c3d28", "#12100e"] },
      { id: "crimson-vogue", name: "Crimson Vogue", tagline: "Merah marun dramatis high-fashion", accent: "#fb7185", secondary: "#e11d48", grad: ["#2a0e16", "#6b182c", "#0f090c"] },
      { id: "champagne-noir", name: "Champagne Noir", tagline: "Emas lembut di atas obsidian gelap", accent: "#fde68a", secondary: "#d97706", grad: ["#1c1914", "#473b24", "#0c0b09"] },
      { id: "ivory-atelier", name: "Ivory Atelier", tagline: "Krem hangat bersih untuk brand butik", accent: "#f3d5b5", secondary: "#bc8a5f", grad: ["#261f1b", "#59483d", "#14110f"] },
      { id: "velvet-rose", name: "Velvet Rose", tagline: "Mawar lembut berkelas & feminin", accent: "#fda4af", secondary: "#f43f5e", grad: ["#2b141c", "#69283c", "#120a0d"] },
      { id: "espresso-gold", name: "Espresso Gold", tagline: "Kopi pekat dengan aksen emas tipis", accent: "#fbbf24", secondary: "#b45309", grad: ["#1f1510", "#4a2e1d", "#0e0a08"] },
      { id: "emerald-maison", name: "Emerald Maison", tagline: "Zamrud mewah untuk jam & perhiasan", accent: "#34d399", secondary: "#059669", grad: ["#0c1f1a", "#174738", "#08120f"] },
      { id: "midnight-silk", name: "Midnight Silk", tagline: "Biru malam halus & kontras tajam", accent: "#93c5fd", secondary: "#3b82f6", grad: ["#0f172a", "#1e3a5f", "#090d16"] },
      { id: "terracotta-muse", name: "Terracotta Muse", tagline: "Nuansa tanah liat artistik & natural", accent: "#fdba74", secondary: "#ea580c", grad: ["#2b1812", "#693524", "#120b09"] },
      { id: "obsidian-pearl", name: "Obsidian Pearl", tagline: "Monokrom mutiara super eksklusif", accent: "#e4e4e7", secondary: "#a1a1aa", grad: ["#18181b", "#3f3f46", "#09090b"] },
      { id: "burgundy-royal", name: "Burgundy Royal", tagline: "Anggur gelap untuk storytelling mahal", accent: "#fda4af", secondary: "#be123c", grad: ["#290d14", "#5c1627", "#11070a"] },
    ],
  },
  {
    category: "Kinetik & Viral",
    bestFor: "Hook 3 detik, motivasi, affiliate cepat, Reels",
    captionFontFamily: "'Geist', system-ui, sans-serif",
    giantFontFamily: "'Geist', Impact, sans-serif",
    highlightStyles: ["pill", "glow"],
    items: [
      { id: "jalanan-kinetik", name: "Jalanan Kinetik", tagline: "Hentakan cepat lime-hitam super punchy", accent: "#a3e635", secondary: "#facc15", grad: ["#11130e", "#365314", "#09090b"] },
      { id: "red-pulse", name: "Red Pulse", tagline: "Merah menyala pemecah scroll cepat", accent: "#f43f5e", secondary: "#dc2626", grad: ["#24090e", "#7f1d1d", "#09090b"] },
      { id: "volt-rush", name: "Volt Rush", tagline: "Kuning elektrik untuk hook agresif", accent: "#facc15", secondary: "#eab308", grad: ["#1f1a09", "#544510", "#0a0905"] },
      { id: "hyper-punch", name: "Hyper Punch", tagline: "Tipografi raksasa tempo super cepat", accent: "#fb7185", secondary: "#f97316", grad: ["#260f14", "#6e212d", "#0d090a"] },
      { id: "neon-sprint", name: "Neon Sprint", tagline: "Cyan-hijau segar penuh energi", accent: "#22d3ee", secondary: "#10b981", grad: ["#082026", "#134e5e", "#061114"] },
      { id: "blaze-hook", name: "Blaze Hook", tagline: "Api oranye-merah untuk CTA keras", accent: "#fb923c", secondary: "#ef4444", grad: ["#291209", "#7c2d12", "#0f0907"] },
      { id: "turbo-white", name: "Turbo White", tagline: "Putih kontras ekstrem di latar pekat", accent: "#ffffff", secondary: "#f43f5e", grad: ["#18181b", "#27272a", "#09090b"] },
      { id: "acid-drop", name: "Acid Drop", tagline: "Hijau stabilo gaya kreator FYP", accent: "#bef264", secondary: "#84cc16", grad: ["#121c09", "#365314", "#090d05"] },
      { id: "magma-impact", name: "Magma Impact", tagline: "Efek hentak lava merah menyala", accent: "#ef4444", secondary: "#f59e0b", grad: ["#240a0a", "#7f1d1d", "#0c0707"] },
      { id: "flash-cut", name: "Flash Cut", tagline: "Transisi kilat untuk video 15 detik", accent: "#38bdf8", secondary: "#0284c7", grad: ["#0c1a26", "#164e63", "#070e14"] },
      { id: "viral-alert", name: "Viral Alert", tagline: "Badge berita viral merah-putih tegas", accent: "#fb7185", secondary: "#dc2626", grad: ["#290c10", "#881337", "#0d080a"] },
    ],
  },
  {
    category: "Bisnis & Edukasi",
    bestFor: "Edukasi, coaching, konsultan, B2B, review",
    captionFontFamily: "'Geist', system-ui, sans-serif",
    giantFontFamily: "'Geist', system-ui, sans-serif",
    highlightStyles: ["color", "pill"],
    items: [
      { id: "galeri-seni", name: "Galeri Seni", tagline: "Minimalis modern, bersih & profesional", accent: "#60a5fa", secondary: "#f97316", grad: ["#12151c", "#263147", "#0d0f14"] },
      { id: "founder-brief", name: "Founder Brief", tagline: "Gaya CEO SaaS tajam & kredibel", accent: "#f43f5e", secondary: "#e11d48", grad: ["#141418", "#2d1a20", "#09090b"] },
      { id: "wallstreet-clean", name: "Finance Clean", tagline: "Hijau profit bersih untuk konten cuan", accent: "#4ade80", secondary: "#16a34a", grad: ["#0d1b14", "#1b4332", "#08100c"] },
      { id: "boardroom-slate", name: "Boardroom Slate", tagline: "Abu-abu arsitektural super rapi", accent: "#cbd5e1", secondary: "#64748b", grad: ["#151922", "#334155", "#0b0e14"] },
      { id: "podcast-clip", name: "Podcast Clip", tagline: "Caption jelas gaya klip podcast viral", accent: "#fbbf24", secondary: "#f59e0b", grad: ["#1c1710", "#423318", "#0d0b08"] },
      { id: "mentor-navy", name: "Mentor Navy", tagline: "Biru korporat terpercaya & tenang", accent: "#93c5fd", secondary: "#2563eb", grad: ["#0f172a", "#1e3a8a", "#080d1a"] },
      { id: "keynote-minimal", name: "Keynote Minimal", tagline: "Tipografi bersih ala presentasi Apple", accent: "#f8fafc", secondary: "#94a3b8", grad: ["#18181b", "#3f3f46", "#09090b"] },
      { id: "academy-crimson", name: "Academy Crimson", tagline: "Merah akademis untuk tips & tutorial", accent: "#fda4af", secondary: "#e11d48", grad: ["#210e13", "#571b29", "#0d080a"] },
      { id: "insight-amber", name: "Insight Amber", tagline: "Highlight poin penting warna amber", accent: "#fcd34d", secondary: "#d97706", grad: ["#1f190e", "#4d3815", "#0e0b07"] },
      { id: "data-ledger", name: "Data Ledger", tagline: "Gaya laporan data & metrik bisnis", accent: "#38bdf8", secondary: "#0ea5e9", grad: ["#0d1b26", "#1e3a52", "#081017"] },
      { id: "executive-mono", name: "Executive Mono", tagline: "Hitam-putih tegas tanpa distraksi", accent: "#e4e4e7", secondary: "#71717a", grad: ["#141417", "#2e2e36", "#09090b"] },
    ],
  },
  {
    category: "Kuliner & UMKM",
    bestFor: "Makanan, kue, minuman, produk lokal, reseller",
    captionFontFamily: "'Geist', system-ui, sans-serif",
    giantFontFamily: "'Geist', system-ui, sans-serif",
    highlightStyles: ["pill", "color"],
    items: [
      { id: "pastel-manis", name: "Pastel Manis", tagline: "Lembut, ramah, manis aksen peach-pink", accent: "#fda4af", secondary: "#fde68a", grad: ["#3b242a", "#8a4859", "#170e11"] },
      { id: "kopi-senja", name: "Kopi Senja", tagline: "Hangat karamel cocok untuk F&B & kafe", accent: "#fdba74", secondary: "#c2410c", grad: ["#291910", "#61361e", "#120b07"] },
      { id: "pedas-nampol", name: "Pedas Nampol", tagline: "Merah cabai menggugah selera makan", accent: "#f87171", secondary: "#dc2626", grad: ["#2b0d0d", "#7f1d1d", "#120707"] },
      { id: "matcha-fresh", name: "Matcha Fresh", tagline: "Hijau teh segar untuk minuman kekinian", accent: "#86efac", secondary: "#16a34a", grad: ["#102418", "#235938", "#09120c"] },
      { id: "bakery-warm", name: "Bakery Warm", tagline: "Kuning mentega hangat untuk roti & kue", accent: "#fde047", secondary: "#ca8a04", grad: ["#29210d", "#634c18", "#120e07"] },
      { id: "warung-laris", name: "Warung Laris", tagline: "Tegas, jelas, langsung bikin lapar", accent: "#fb923c", secondary: "#ea580c", grad: ["#29150b", "#6e3112", "#120a06"] },
      { id: "boba-cream", name: "Boba Cream", tagline: "Cokelat susu creamy untuk minuman manis", accent: "#f3d5b5", secondary: "#a47148", grad: ["#261c15", "#593e2b", "#120d0a"] },
      { id: "sambal-bara", name: "Sambal Bara", tagline: "Kontras bara api untuk kuliner nusantara", accent: "#fb7185", secondary: "#b91c1c", grad: ["#290c0f", "#6e1921", "#120708"] },
      { id: "herbal-alami", name: "Herbal Alami", tagline: "Hijau daun organik untuk madu & herbal", accent: "#6ee7b7", secondary: "#059669", grad: ["#0d2119", "#1d523e", "#08120e"] },
      { id: "frozen-praktis", name: "Frozen Praktis", tagline: "Biru es segar untuk frozen food UMKM", accent: "#7dd3fc", secondary: "#0284c7", grad: ["#0c1e2b", "#184766", "#071017"] },
      { id: "camilan-hits", name: "Camilan Hits", tagline: "Ceria & kontras tinggi untuk snack viral", accent: "#fcd34d", secondary: "#f97316", grad: ["#26190c", "#633c14", "#120c06"] },
    ],
  },
  {
    category: "Gen-Z & Pop",
    bestFor: "Lifestyle, OOTD, konten harian, beauty Gen-Z",
    captionFontFamily: "'Geist', system-ui, sans-serif",
    giantFontFamily: "'Geist', Impact, sans-serif",
    highlightStyles: ["glow", "pill"],
    items: [
      { id: "y2k-pop", name: "Y2K Pop", tagline: "Vibrant pink-cyan penuh energi Gen-Z", accent: "#f472b6", secondary: "#22d3ee", grad: ["#2e1036", "#831843", "#0f0914"] },
      { id: "cherry-soda", name: "Cherry Soda", tagline: "Merah ceri glossy super catchy", accent: "#fb7185", secondary: "#e11d48", grad: ["#2e0d18", "#881337", "#12070b"] },
      { id: "bubblegum-beat", name: "Bubblegum Beat", tagline: "Pink permen karet ceria & playful", accent: "#f9a8d4", secondary: "#ec4899", grad: ["#301226", "#7a2359", "#140910"] },
      { id: "sunset-vibe", name: "Sunset Vibe", tagline: "Gradasi senja koral untuk vlog santai", accent: "#fda4af", secondary: "#fb923c", grad: ["#2e1518", "#7c2d36", "#140a0b"] },
      { id: "mint-pop", name: "Mint Pop", tagline: "Mint segar & modern untuk daily vlog", accent: "#5eead4", secondary: "#14b8a6", grad: ["#0c2624", "#185952", "#071211"] },
      { id: "disco-flash", name: "Disco Flash", tagline: "Highlight berkilau gaya reels tren", accent: "#fde047", secondary: "#f43f5e", grad: ["#261421", "#6b234e", "#10090e"] },
      { id: "strawberry-milk", name: "Strawberry Milk", tagline: "Stroberi manis untuk review skincare", accent: "#fda4af", secondary: "#f43f5e", grad: ["#33161e", "#7d293e", "#14090c"] },
      { id: "lemon-zest", name: "Lemon Zest", tagline: "Kuning segar penuh semangat pagi", accent: "#fef08a", secondary: "#eab308", grad: ["#26220c", "#5e5316", "#100e06"] },
      { id: "coral-crush", name: "Coral Crush", tagline: "Koral trendi cocok untuk fashion lookbook", accent: "#fb7185", secondary: "#fb923c", grad: ["#2e1416", "#7a292f", "#14090a"] },
      { id: "cyber-candy", name: "Cyber Candy", tagline: "Aksen neon manis gaya Tokyo pop", accent: "#67e8f9", secondary: "#f472b6", grad: ["#16142e", "#3c266e", "#0b0a14"] },
      { id: "retro-tape", name: "Retro Tape", tagline: "Sentuhan nostalgia VHS warna hangat", accent: "#fdba74", secondary: "#ef4444", grad: ["#261612", "#632e22", "#120a08"] },
    ],
  },
  {
    category: "Sinematik Gelap",
    bestFor: "Storytelling, otomotif, film pendek, dokumenter",
    captionFontFamily: "Georgia, 'Instrument Serif', serif",
    giantFontFamily: "'Instrument Serif', Georgia, serif",
    highlightStyles: ["color", "glow"],
    items: [
      { id: "cinema-crimson", name: "Cinema Crimson", tagline: "Atmosfer film thriller merah gelap", accent: "#ef4444", secondary: "#991b1b", grad: ["#170709", "#450a0a", "#070709"] },
      { id: "noir-detective", name: "Noir Detective", tagline: "Hitam-putih sinematik kontras tinggi", accent: "#f4f4f5", secondary: "#a1a1aa", grad: ["#111114", "#27272a", "#070709"] },
      { id: "teal-orange", name: "Teal & Amber", tagline: "Color grading Hollywood klasik", accent: "#fb923c", secondary: "#0d9488", grad: ["#0c1d21", "#1d4047", "#080f12"] },
      { id: "midnight-drive", name: "Midnight Drive", tagline: "Lampu jalan malam untuk konten otomotif", accent: "#f87171", secondary: "#dc2626", grad: ["#140a0c", "#3d151b", "#080709"] },
      { id: "shadow-doc", name: "Shadow Doc", tagline: "Gaya dokumenter investigasi serius", accent: "#e2e8f0", secondary: "#64748b", grad: ["#0f131a", "#263040", "#07090d"] },
      { id: "amber-film", name: "Amber Film", tagline: "Hangat proyektor bioskop 35mm", accent: "#fbbf24", secondary: "#b45309", grad: ["#1a140b", "#453114", "#0a0805"] },
      { id: "steel-cold", name: "Steel Cold", tagline: "Biru baja dingin untuk tech & sci-fi", accent: "#93c5fd", secondary: "#1d4ed8", grad: ["#0c1321", "#1e3254", "#070a12"] },
      { id: "blood-moon", name: "Blood Moon", tagline: "Merah bulan gerhana super dramatis", accent: "#fb7185", secondary: "#be123c", grad: ["#1c080d", "#521022", "#090608"] },
      { id: "smoke-velvet", name: "Smoke Velvet", tagline: "Asap kelabu halus untuk monolog dalam", accent: "#d4d4d8", secondary: "#71717a", grad: ["#16161a", "#32323b", "#09090b"] },
      { id: "golden-hour-dark", name: "Golden Shadow", tagline: "Cahaya emas tipis di ruang gelap", accent: "#fcd34d", secondary: "#d97706", grad: ["#1a150c", "#423316", "#090806"] },
      { id: "forest-mystery", name: "Forest Mystery", tagline: "Hijau gelap misterius untuk travel alam", accent: "#6ee7b7", secondary: "#047857", grad: ["#091712", "#14382c", "#060d0a"] },
    ],
  },
  {
    category: "Pastel & Estetik",
    bestFor: "Parenting, dekorasi rumah, journaling, wellness",
    captionFontFamily: "'Geist', system-ui, sans-serif",
    giantFontFamily: "'Instrument Serif', Georgia, serif",
    highlightStyles: ["color", "underline"],
    items: [
      { id: "rose-cloud", name: "Rose Cloud", tagline: "Awan merah muda lembut & menenangkan", accent: "#fecdd3", secondary: "#fb7185", grad: ["#2e1c21", "#663c48", "#140d0f"] },
      { id: "sage-calm", name: "Sage Calm", tagline: "Hijau sage estetik untuk home living", accent: "#bbf7d0", secondary: "#4ade80", grad: ["#17241c", "#345440", "#0c120e"] },
      { id: "oat-latte", name: "Oat Latte", tagline: "Krem oat lembut untuk konten harian", accent: "#fde68a", secondary: "#d97706", grad: ["#262119", "#574936", "#120f0b"] },
      { id: "blush-diary", name: "Blush Diary", tagline: "Gaya buku harian estetik & hangat", accent: "#fbcfe8", secondary: "#ec4899", grad: ["#2b1a24", "#613850", "#140c11"] },
      { id: "sky-whisper", name: "Sky Whisper", tagline: "Biru langit pagi bersih & ramah", accent: "#bae6fd", secondary: "#38bdf8", grad: ["#13212b", "#2a4c63", "#0a1014"] },
      { id: "peach-bloom", name: "Peach Bloom", tagline: "Persik lembut untuk skincare & beauty", accent: "#fed7aa", secondary: "#fb923c", grad: ["#2e1e17", "#694130", "#140d0a"] },
      { id: "linen-soft", name: "Linen Soft", tagline: "Tekstur kain linen natural minimalis", accent: "#f5f5f4", secondary: "#a8a29e", grad: ["#211f1d", "#4a4540", "#100f0e"] },
      { id: "pistachio-day", name: "Pistachio Day", tagline: "Hijau pistachio segar & menenangkan", accent: "#d9f99d", secondary: "#84cc16", grad: ["#1a2412", "#3d5428", "#0d1209"] },
      { id: "apricot-glow", name: "Apricot Glow", tagline: "Cahaya aprikot manis untuk unboxing", accent: "#fdba74", secondary: "#f97316", grad: ["#2b1b12", "#633b24", "#120c08"] },
      { id: "mist-pearl", name: "Mist Pearl", tagline: "Abu mutiara sejuk & elegan", accent: "#e2e8f0", secondary: "#94a3b8", grad: ["#181c24", "#384254", "#0b0d12"] },
      { id: "honey-dew", name: "Honey Dew", tagline: "Madu manis lembut untuk produk ibu & anak", accent: "#fef08a", secondary: "#eab308", grad: ["#262312", "#595225", "#121008"] },
    ],
  },
  {
    category: "Tech & SaaS",
    bestFor: "Demo aplikasi, AI tools, review gadget, coding",
    captionFontFamily: "'Geist', system-ui, sans-serif",
    giantFontFamily: "'Geist', monospace",
    highlightStyles: ["pill", "glow"],
    items: [
      { id: "vercel-mono", name: "SaaS Mono", tagline: "Presisi monokrom merah ala produk tech", accent: "#f43f5e", secondary: "#ffffff", grad: ["#111114", "#27272a", "#09090b"] },
      { id: "terminal-emerald", name: "Terminal Dev", tagline: "Hijau matriks modern untuk konten coding", accent: "#34d399", secondary: "#10b981", grad: ["#091712", "#143d2f", "#050b09"] },
      { id: "silicon-red", name: "Silicon Red", tagline: "Merah laser untuk peluncuran produk AI", accent: "#ef4444", secondary: "#f43f5e", grad: ["#1f090d", "#5c141f", "#09090b"] },
      { id: "quantum-cyan", name: "Quantum Cyan", tagline: "Biru futuristik untuk review gadget", accent: "#22d3ee", secondary: "#06b6d4", grad: ["#081b21", "#134757", "#050d10"] },
      { id: "linear-slate", name: "Linear Slate", tagline: "Tipografi rapat presisi tinggi", accent: "#e4e4e7", secondary: "#f43f5e", grad: ["#121318", "#282b36", "#09090c"] },
      { id: "gpu-amber", name: "Hardware Amber", tagline: "Aksen tembaga untuk benchmark hardware", accent: "#fbbf24", secondary: "#ea580c", grad: ["#1c150c", "#473216", "#0a0805"] },
      { id: "cloud-blue", name: "Cloud Native", tagline: "Biru langit modern untuk tutorial software", accent: "#60a5fa", secondary: "#2563eb", grad: ["#0c1729", "#1d3866", "#070c14"] },
      { id: "ai-spark", name: "AI Spark", tagline: "Kilau merah-koral untuk demo AI agent", accent: "#fb7185", secondary: "#fb923c", grad: ["#210e14", "#571d2c", "#0a0709"] },
      { id: "carbon-pro", name: "Carbon Pro", tagline: "Serat karbon gelap untuk gadget flagship", accent: "#d4d4d8", secondary: "#ef4444", grad: ["#141417", "#2c2c33", "#08080a"] },
      { id: "matrix-lime", name: "Matrix Lime", tagline: "Lime tajam untuk demo kecepatan tools", accent: "#a3e635", secondary: "#65a30d", grad: ["#101a09", "#2c4714", "#070b05"] },
      { id: "optics-white", name: "Optics White", tagline: "Bersih presisi ala kamera & lensa pro", accent: "#f8fafc", secondary: "#38bdf8", grad: ["#141820", "#2f394a", "#090b0f"] },
    ],
  },
  {
    category: "Affiliate & Promo",
    bestFor: "Flash sale, keranjang kuning, TikTok Shop, Shopee",
    captionFontFamily: "'Geist', system-ui, sans-serif",
    giantFontFamily: "'Geist', Impact, sans-serif",
    highlightStyles: ["pill", "color"],
    items: [
      { id: "flash-sale-red", name: "Flash Sale Red", tagline: "Merah promo bikin klik keranjang kuning", accent: "#f43f5e", secondary: "#facc15", grad: ["#2e0910", "#881337", "#120608"] },
      { id: "diskon-kilat", name: "Diskon Kilat", tagline: "Kuning-merah super mencolok untuk iklan", accent: "#facc15", secondary: "#dc2626", grad: ["#291108", "#7c2d12", "#120805"] },
      { id: "keranjang-kuning", name: "Keranjang Kuning", tagline: "Dioptimalkan khusus affiliate TikTok Shop", accent: "#fde047", secondary: "#f59e0b", grad: ["#241c08", "#5c4610", "#0f0c05"] },
      { id: "spill-racun", name: "Spill Racun", tagline: "Caption punchy untuk racun belanja harian", accent: "#fb7185", secondary: "#ec4899", grad: ["#2b0f1b", "#701f42", "#12070c"] },
      { id: "harga-coret", name: "Harga Coret", tagline: "Fokus penekanan angka promo & hemat", accent: "#4ade80", secondary: "#16a34a", grad: ["#0c2114", "#1b5431", "#07100a"] },
      { id: "best-seller", name: "Best Seller", tagline: "Emas-merah untuk produk terlaris toko", accent: "#fbbf24", secondary: "#dc2626", grad: ["#29150c", "#6e2e16", "#120906"] },
      { id: "live-promo", name: "Live Promo", tagline: "Nuansa siaran langsung penuh urgensi", accent: "#ef4444", secondary: "#f43f5e", grad: ["#2b0a0d", "#7f1d1d", "#120607"] },
      { id: "review-jujur", name: "Review Jujur", tagline: "Natural & meyakinkan untuk testimoni produk", accent: "#38bdf8", secondary: "#0284c7", grad: ["#0c1c29", "#1a4263", "#070e14"] },
      { id: "unboxing-pro", name: "Unboxing Pro", tagline: "Bersih & tajam untuk video buka paket", accent: "#f8fafc", secondary: "#f43f5e", grad: ["#18181b", "#3f3f46", "#09090b"] },
      { id: "bundle-hemat", name: "Bundle Hemat", tagline: "Tegas untuk penawaran paket bundling", accent: "#fb923c", secondary: "#ea580c", grad: ["#29140a", "#6e3214", "#120906"] },
      { id: "cta-maksimal", name: "CTA Maksimal", tagline: "Penutup video dengan dorongan checkout kuat", accent: "#f43f5e", secondary: "#dc2626", grad: ["#260910", "#7a142c", "#0f0608"] },
    ],
  },
];

export const STYLE_PRESETS: StylePreset[] = CATEGORY_SEEDS.flatMap((cat, catIdx) =>
  cat.items.map((item, idx) => {
    const highlightStyle = cat.highlightStyles[idx % cat.highlightStyles.length];
    return {
      id: item.id,
      name: item.name,
      category: cat.category,
      tagline: item.tagline,
      bestFor: cat.bestFor,
      // 3 gaya pertama gratis untuk uji coba, 96 lainnya terbuka otomatis di Lifetime Access
      isPro: !(catIdx === 0 && idx < 2) && !(catIdx === 2 && idx === 0),
      previewGradient: `linear-gradient(135deg, ${item.grad[0]} 0%, ${item.grad[1]} 52%, ${item.grad[2]} 100%)`,
      accentColor: item.accent,
      secondaryColor: item.secondary,
      textColor: "#ffffff",
      captionFontFamily: cat.captionFontFamily,
      giantFontFamily: cat.giantFontFamily,
      captionHighlightStyle: highlightStyle,
      captionStrokeColor: "rgba(9, 9, 11, 0.9)",
      giantTextColor: "#fafafa",
      giantTextOpacity: 0.93,
      cardBg: "rgba(17, 17, 20, 0.82)",
      cardBorder: `${item.accent}66`,
    };
  })
);

export function getStylePreset(id: StyleId): StylePreset {
  return STYLE_PRESETS.find((s) => s.id === id) ?? STYLE_PRESETS[0];
}
