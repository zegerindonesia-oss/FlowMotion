"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Crown,
  Layers,
  Play,
  Scissors,
  ShieldCheck,
  Sparkles,
  Type,
  Wand2,
  Zap,
} from "lucide-react";
import {
  AnimatedDropdown,
  BackToTop,
  CustomCursor,
  MagneticButton,
  ScrollReveal,
  SpotlightCard,
} from "@/components/MotionPrimitives";
import { ThemeToggleButton } from "@/components/ThemeProvider";
import { IPhoneMockup } from "@/components/landing/IPhoneMockup";
import { SalesProofToast } from "@/components/landing/SalesProofToast";
import { SocialProofSection } from "@/components/landing/SocialProofSection";
import { STYLE_CATEGORIES, STYLE_PRESETS } from "@/engine/styles.presets";

const PRODUCT_MENU = [
  {
    title: "Mode Video Ngomong",
    desc: "Upload rekaman polos → caption, teks belakang kepala, blur & zoom.",
    href: "/studio",
  },
  {
    title: "Mode Tanpa Video Orang",
    desc: "Cukup tulis skrip/ide produk → storyboard motion graphics utuh.",
    href: "/studio",
  },
  {
    title: "99 Gaya Video Siap Diatur",
    desc: "9 kategori visual lengkap dari Editorial Luxury hingga Affiliate Promo.",
    href: "#gaya",
  },
  {
    title: "Aktivasi Lifetime Access",
    desc: "Redeem kode lisensi sekali bayar Rp 99.000 selamanya.",
    href: "/login",
  },
];

const LIFETIME_BENEFITS = [
  "Akses Lifetime — Bayar sekali Rp 99.000, tanpa tagihan bulanan selamanya",
  "Buka seluruh 99 Gaya Video profesional lintas 9 kategori (bisa diatur bebas)",
  "Tanpa Watermark selamanya pada semua hasil render MP4",
  "Render MP4 Full HD 1080p 30fps Unlimited langsung di browser HP & laptop",
  "Teks Raksasa di Belakang Kepala + Latar Blur Portrait otomatis tanpa green screen",
  "Auto-Cut Jeda & 'Eee' + Caption Karaoke Bahasa Indonesia presisi per kata",
  "Mode Video Ngomong + Mode Tanpa Video Orang (Text-to-Motion Graphics)",
  "Hak Komersial Penuh — bebas dipakai untuk jualan pribadi, UMKM, affiliate & klien",
];

const FAQS = [
  {
    q: "Apakah benar cuma bayar sekali Rp 99.000 untuk selamanya (Lifetime Access)?",
    a: "Benar! Tidak ada biaya langganan bulanan atau tahunan. Cukup bayar sekali Rp 99.000, kamu langsung mendapatkan akses penuh ke seluruh 99 gaya video, tanpa watermark, dan render MP4 1080p sepuasnya langsung dari browser.",
  },
  {
    q: "Apakah 99 gaya videonya bisa diatur dan disesuaikan sendiri?",
    a: "Bisa banget. Setiap dari 99 gaya video bisa langsung dipilih dalam 1 klik, lalu kamu bebas mengatur posisi teks raksasa (di belakang/depan kepala), ukuran & posisi caption, latar blur, B-roll AI, hingga auto-cut jeda.",
  },
  {
    q: "Apakah hasil videonya boleh dipakai untuk jualan & klien?",
    a: "100% boleh. Semua video MP4 yang kamu render di FlowMotion sepenuhnya milik kamu — bebas dipakai untuk akun pribadi, jualan UMKM, TikTok Shop Affiliate, maupun jasa edit video klien.",
  },
  {
    q: "Perlu laptop spek tinggi atau install aplikasi?",
    a: "Tidak perlu. FlowMotion berjalan langsung di browser Chrome, Edge, atau Safari baik di HP maupun laptop. Untuk hasil paling lancar, gunakan video 720p/1080p 30fps di bawah 30 MB (HP) atau 80 MB (laptop).",
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [showAllStyles, setShowAllStyles] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredStyles = useMemo(() => {
    if (activeCategory === "Semua") return STYLE_PRESETS;
    return STYLE_PRESETS.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const visibleStyles = showAllStyles
    ? filteredStyles
    : filteredStyles.slice(0, 10);

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-950 transition-colors dark:bg-[#09090b] dark:text-zinc-50 saas-grid-bg">
      {/* Effect 8: Custom Cursor (Desktop pointer-fine only) */}
      <CustomCursor />

      {/* Live Purchase Proof Toast + Automatic "Cekling" Bell Chime */}
      <SalesProofToast />

      {/* Effect 5: Scroll-Reactive Sticky Header */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? "border-zinc-200/80 bg-white/85 py-2.5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-[#09090b]/85"
            : "border-transparent bg-transparent py-4"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-gradient shadow-lg shadow-rose-600/25 transition-transform duration-200 group-hover:scale-105">
              <Play className="ml-0.5 h-4 w-4 fill-white text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-zinc-950 dark:text-white">
                FlowMotion
              </span>
              <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                99 GAYA
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
            {/* Effect 7: Animated Dropdown Menu */}
            <AnimatedDropdown label="Produk" items={PRODUCT_MENU} />
            <a
              href="#fitur"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Fitur
            </a>
            <a
              href="#gaya"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              99 Gaya
            </a>
            <a
              href="#testimoni"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Testimoni
            </a>
            <a
              href="#harga"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Harga 99rb
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggleButton />
            <Link
              href="/login"
              className="hidden rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rose-500/40 hover:text-rose-600 active:scale-[0.98] dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-rose-500/40 sm:inline-flex sm:text-sm"
            >
              Aktivasi
            </Link>
            {/* Effect 1: Magnetic Button + Effect 6: Hover Feedback */}
            <MagneticButton>
              <Link
                href="/studio"
                className="group inline-flex items-center gap-1.5 rounded-xl bg-red-gradient px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98] sm:text-sm"
              >
                Buka Studio
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </MagneticButton>
          </div>
        </div>
      </header>

      {/* Asymmetrical Hero Section + Realistic iPhone Mockup */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ScrollReveal>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300">
                <Sparkles className="h-3.5 w-3.5" />
                99 Gaya Video Siap Diatur • Sekali Bayar Rp 99rb Lifetime
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.06] tracking-[-0.035em] text-zinc-950 dark:text-white sm:text-5xl lg:text-6xl">
                Upload Video Mentah,{" "}
                <span className="text-red-gradient">Jadi Motion Graphics</span>{" "}
                <span className="font-serif font-normal italic">Otomatis.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
                Cukup unggah rekaman HP polos — atau masukkan teks promosimu.
                FlowMotion otomatis merakit caption karaoke per kata,{" "}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  teks raksasa di belakang kepala
                </strong>
                , latar blur portrait, B-roll AI, pilihan{" "}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  99 gaya video
                </strong>
                , hingga ekspor MP4 1080p siap posting.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <MagneticButton>
                  <a
                    href="#harga"
                    className="group inline-flex items-center gap-2 rounded-2xl bg-red-gradient px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98] sm:text-base"
                  >
                    Ambil Lifetime Access — Rp 99rb
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>
                </MagneticButton>

                <Link
                  href="/studio"
                  className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-6 py-3.5 text-sm font-bold text-zinc-900 shadow-sm transition hover:border-rose-500/40 hover:text-rose-600 active:scale-[0.98] dark:border-white/12 dark:bg-zinc-900/80 dark:text-zinc-100 dark:hover:border-rose-500/40 sm:text-base"
                >
                  Coba Studio Dulu
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-rose-500" /> Sekali Bayar Rp 99.000
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-rose-500" /> 99 Gaya Video Custom
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-rose-500" /> Render 1080p di Browser
                </span>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Realistic iPhone 16 Pro 3D Tilt Mockup */}
          <div className="lg:col-span-5">
            <ScrollReveal delayMs={120}>
              <IPhoneMockup />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Anti-Slop Asymmetric Bento Grid Features */}
      <section
        id="fitur"
        className="border-t border-zinc-200/80 bg-white/70 py-20 dark:border-white/8 dark:bg-[#0d0d10]/85"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <ScrollReveal>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400">
              Arsitektur Editing Otomatis
            </p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-4xl">
              Semua Elemen Video Viral, Tersusun Otomatis dalam Satu Workspace.
            </h2>
          </ScrollReveal>

          <div className="mt-10 grid gap-4 md:grid-cols-12">
            <ScrollReveal className="md:col-span-7">
              <SpotlightCard className="h-full rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm dark:border-white/10 dark:bg-[#111114]">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
                  <Type className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                  Teks Raksasa di Belakang Kepala — Tanpa Green Screen
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Engine MediaPipe Segmentation memisahkan siluet pembicara langsung di
                  browser. Judul besar muncul megah di belakang kepala, lengkap dengan
                  latar portrait blur dan posisi pembicara dinamis.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-rose-600 dark:text-rose-300">
                    Layer 1: Portrait Blur / B-Roll
                  </span>
                  <span className="rounded-lg border border-zinc-200 bg-zinc-100 px-2.5 py-1 text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300">
                    Layer 2: Teks Raksasa
                  </span>
                  <span className="rounded-lg border border-zinc-200 bg-zinc-100 px-2.5 py-1 text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300">
                    Layer 3: Cutout Orang
                  </span>
                </div>
              </SpotlightCard>
            </ScrollReveal>

            <ScrollReveal delayMs={80} className="md:col-span-5">
              <SpotlightCard className="h-full rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm dark:border-white/10 dark:bg-[#111114]">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                  Caption Karaoke Presisi Per Kata
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Transkripsi Bahasa Indonesia hingga milidetik dengan auto-fit agar teks
                  tidak pernah terpotong di layar 9:16.
                </p>
              </SpotlightCard>
            </ScrollReveal>

            <ScrollReveal delayMs={100} className="md:col-span-4">
              <SpotlightCard className="h-full rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111114]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
                  <Scissors className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
                  Auto-Cut Jeda & &ldquo;Eee&rdquo;
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Otomatis mendeteksi jeda diam dan filler words supaya ritme bicara
                  padat dan retensi penonton terjaga.
                </p>
              </SpotlightCard>
            </ScrollReveal>

            <ScrollReveal delayMs={160} className="md:col-span-4">
              <SpotlightCard className="h-full rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111114]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
                  B-Roll AI di Kata Kunci
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Generate gambar B-roll AI otomatis atau upload foto produk sendiri,
                  taruh penuh maupun di belakang pembicara.
                </p>
              </SpotlightCard>
            </ScrollReveal>

            <ScrollReveal delayMs={220} className="md:col-span-4">
              <SpotlightCard className="h-full rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111114]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
                  <Wand2 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
                  Mode Tanpa Video Orang
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Tidak sempat syuting? Cukup tulis skrip produk, AI membuat storyboard
                  motion graphics kinetik siap render.
                </p>
              </SpotlightCard>
            </ScrollReveal>

            <ScrollReveal delayMs={120} className="md:col-span-12">
              <SpotlightCard className="rounded-3xl border border-rose-500/25 bg-gradient-to-r from-rose-500/10 via-white to-white p-6 dark:from-rose-600/15 dark:via-[#111114] dark:to-[#111114]">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-gradient text-white shadow-lg shadow-rose-600/25">
                      <Zap className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-zinc-950 dark:text-white">
                        Render MP4 1080p 30fps Langsung di Browser (WebCodecs)
                      </h3>
                      <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                        Tanpa antre server cloud, tanpa install software berat — langsung
                        unduh file MP4 siap upload ke TikTok, Reels, & YouTube Shorts.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/studio"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
                  >
                    Uji di Studio <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </SpotlightCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 99 Video Styles Interactive Showcase */}
      <section id="gaya" className="border-t border-zinc-200/80 py-20 dark:border-white/8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <ScrollReveal>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400">
                Perpustakaan {STYLE_PRESETS.length} Gaya Video
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-4xl">
                99 Gaya Video Siap Pakai & Bisa Diatur Bebas
              </h2>
            </ScrollReveal>
            <Link
              href="/studio"
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-rose-600 hover:text-rose-500 dark:text-rose-400"
            >
              Atur 99 gaya di Studio
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-7 flex flex-wrap gap-2">
            {STYLE_CATEGORIES.map((cat) => {
              const count =
                cat === "Semua"
                  ? STYLE_PRESETS.length
                  : STYLE_PRESETS.filter((s) => s.category === cat).length;
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setShowAllStyles(false);
                  }}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                    active
                      ? "border-rose-500 bg-red-gradient text-white shadow-md shadow-rose-600/20"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-rose-500/40 dark:border-white/10 dark:bg-[#111114] dark:text-zinc-300"
                  }`}
                >
                  {cat}{" "}
                  <span className={active ? "text-rose-100" : "text-zinc-400"}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {visibleStyles.map((style) => (
              <SpotlightCard
                key={style.id}
                className="h-full overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#111114]"
              >
                <div
                  className="flex h-32 flex-col justify-between p-3.5"
                  style={{ background: style.previewGradient }}
                >
                  <span
                    className="w-fit rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase"
                    style={{
                      backgroundColor: "rgba(0,0,0,0.48)",
                      color: style.accentColor,
                    }}
                  >
                    {style.category}
                  </span>
                  <p
                    className="text-lg font-extrabold leading-tight"
                    style={{
                      fontFamily: style.giantFontFamily,
                      color: style.textColor,
                    }}
                  >
                    Konten{" "}
                    <span style={{ color: style.accentColor }}>Hidup</span>
                  </p>
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-bold text-zinc-950 dark:text-white">
                    {style.name}
                  </h3>
                  <p className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                    {style.tagline}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>

          {filteredStyles.length > 10 && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setShowAllStyles((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-xs font-bold text-zinc-900 shadow-sm transition hover:border-rose-500/40 hover:text-rose-600 dark:border-white/12 dark:bg-[#111114] dark:text-white"
              >
                {showAllStyles
                  ? "Tampilkan Lebih Ringkas"
                  : `Lihat Semua ${filteredStyles.length} Gaya di Kategori Ini`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Social Proof: Auto-Sliding Comparison Tables + Dual-Row Testimonial Marquees */}
      <SocialProofSection />

      {/* Single Commercial Offer: Rp 99.000 Sekali Bayar Lifetime Access */}
      <section
        id="harga"
        className="border-t border-zinc-200/80 py-20 dark:border-white/8"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <ScrollReveal className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 font-mono text-xs font-bold text-rose-600 dark:text-rose-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              PENAWARAN TUNGGAL • TANPA LANGGANAN BULANAN
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-4xl">
              Cukup Sekali Bayar, Akses Seumur Hidup
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Satu harga transparan. Langsung buka seluruh 99 gaya video & fitur komersial.
            </p>
          </ScrollReveal>

          <ScrollReveal delayMs={100} className="mt-10">
            <SpotlightCard className="relative overflow-hidden rounded-3xl border-2 border-rose-500 bg-gradient-to-b from-rose-500/10 via-white to-white p-7 shadow-2xl shadow-rose-600/15 dark:from-rose-600/15 dark:via-[#111114] dark:to-[#111114] sm:p-10">
              <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-7 dark:border-white/10 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-gradient px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-white">
                    <Crown className="h-3 w-3" /> Lifetime Access • All-In-One
                  </span>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                    FlowMotion Lifetime Access
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Untuk Kreator, Affiliate, UMKM, & Agensi Konten
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs font-semibold text-zinc-400 line-through">
                    Harga Normal Rp 499.000
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-1.5 sm:justify-end">
                    <span className="text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                      Rp 99rb
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400">
                    SEKALI BAYAR • LIFETIME ACCESS
                  </p>
                </div>
              </div>

              <ul className="mt-7 grid gap-3 text-sm text-zinc-700 dark:text-zinc-200 sm:grid-cols-2">
                {LIFETIME_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    <span className="leading-snug">{benefit}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <MagneticButton className="flex-1">
                  <Link
                    href="/login"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-gradient py-4 text-sm font-extrabold text-white shadow-xl shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98] sm:text-base"
                  >
                    Aktifkan Lifetime Access — Rp 99.000
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </MagneticButton>
                <Link
                  href="/studio"
                  className="rounded-2xl border border-zinc-200 bg-white px-6 py-4 text-center text-sm font-bold text-zinc-800 transition hover:border-rose-500/40 dark:border-white/12 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  Coba Studio
                </Link>
              </div>
            </SpotlightCard>
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-zinc-200/80 py-20 dark:border-white/8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <ScrollReveal>
            <h2 className="text-center text-3xl font-extrabold tracking-[-0.03em] text-zinc-950 dark:text-white">
              Pertanyaan yang Sering Ditanyakan
            </h2>
          </ScrollReveal>
          <div className="mt-8 space-y-3.5">
            {FAQS.map((item, idx) => (
              <ScrollReveal key={item.q} delayMs={idx * 50}>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-rose-500/35 dark:border-white/8 dark:bg-[#111114]">
                  <h3 className="font-bold text-zinc-950 dark:text-white">{item.q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.a}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 py-8 text-center text-xs text-zinc-500 dark:border-white/8">
        <div className="mx-auto max-w-6xl px-4">
          © {new Date().getFullYear()} FlowMotion Studio. Dibangun untuk kreator & UMKM Indonesia.
        </div>
      </footer>

      {/* Effect 10: Back to Top with SVG Scroll Progress Ring */}
      <BackToTop />
    </div>
  );
}
