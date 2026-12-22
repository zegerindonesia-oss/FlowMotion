"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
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
import { STYLE_PRESETS } from "@/engine/styles.presets";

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
    title: "5 Preset Gaya Visual",
    desc: "Editorial Serif, Galeri Seni, Y2K Pop, Pastel Manis, Jalanan Kinetik.",
    href: "#gaya",
  },
  {
    title: "Aktivasi Lisensi Pro",
    desc: "Redeem kode lisensi sekali bayar tanpa langganan bulanan.",
    href: "/login",
  },
];

const FAQS = [
  {
    q: "Apakah benar tanpa biaya langganan bulanan?",
    a: "Benar. Paket Pro menggunakan sistem sekali bayar untuk membuka fitur penuh, 5+ gaya visual premium, tanpa watermark, dan render 1080p tanpa batas di browser. Kuota kredit AI langsung diberikan dan bisa di-top-up kapan saja jika butuh lebih.",
  },
  {
    q: "Apakah hasil videonya boleh dipakai untuk jualan & klien?",
    a: "Sepenuhnya boleh. Semua video MP4 yang kamu render di FlowMotion menjadi hak milik komersial kamu — bebas dipakai untuk akun pribadi, jualan UMKM, affiliate, maupun jasa edit klien.",
  },
  {
    q: "Perlu laptop spek tinggi atau install aplikasi?",
    a: "Tidak perlu. FlowMotion berjalan langsung di browser Chrome, Edge, atau Safari baik di HP maupun laptop. Untuk hasil paling lancar, gunakan video 720p/1080p 30fps di bawah 30 MB (HP) atau 80 MB (laptop).",
  },
  {
    q: "Bagaimana jika saya tidak punya video ngomong?",
    a: "Gunakan Mode Tanpa Video Orang. Cukup tulis topik atau deskripsi produk, AI Director otomatis menyusun scene motion graphics, tipografi kinetik, dan visual B-roll siap render MP4.",
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-950 transition-colors dark:bg-[#09090b] dark:text-zinc-50 saas-grid-bg">
      {/* Effect 8: Custom Cursor (Desktop pointer-fine only) */}
      <CustomCursor />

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
                PRO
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
              Gaya Visual
            </a>
            <a
              href="#harga"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Harga
            </a>
            <a
              href="#faq"
              className="text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggleButton />
            <Link
              href="/login"
              className="hidden rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rose-500/40 hover:text-rose-600 active:scale-[0.98] dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-rose-500/40 sm:inline-flex sm:text-sm"
            >
              Lisensi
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
                AI Motion Graphics Engine • Render HD 1080p di Browser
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
                , latar blur portrait, B-roll AI, hingga ekspor{" "}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  MP4 1080p siap posting
                </strong>
                .
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <MagneticButton>
                  <Link
                    href="/studio"
                    className="group inline-flex items-center gap-2 rounded-2xl bg-red-gradient px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98] sm:text-base"
                  >
                    Coba Studio Gratis Sekarang
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </MagneticButton>

                <a
                  href="#harga"
                  className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-6 py-3.5 text-sm font-bold text-zinc-900 shadow-sm transition hover:border-rose-500/40 hover:text-rose-600 active:scale-[0.98] dark:border-white/12 dark:bg-zinc-900/80 dark:text-zinc-100 dark:hover:border-rose-500/40 sm:text-base"
                >
                  Lihat Paket Sekali Bayar
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-rose-500" /> Tanpa Langganan Bulanan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-rose-500" /> Render MP4 1080p di Browser
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-rose-500" /> Lisensi Komersial Penuh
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

      {/* Anti-Slop Asymmetric Bento Grid Features (Effect 2: Spotlight Card + Effect 4: Scroll Reveal) */}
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
            {/* Large Primary Bento Card (7 cols) */}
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

            {/* Secondary Bento Card (5 cols) */}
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

            {/* Row 2: 4 + 4 + 4 asymmetric emphasis */}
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

            {/* Full-width Bottom Highlight Strip */}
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

      {/* 5 Style Presets Showcase */}
      <section id="gaya" className="border-t border-zinc-200/80 py-20 dark:border-white/8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <ScrollReveal>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400">
                Preset Gaya Siap Pakai
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-4xl">
                1 Klik Ganti Mood & Tipografi Video
              </h2>
            </ScrollReveal>
            <Link
              href="/studio"
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-rose-600 hover:text-rose-500 dark:text-rose-400"
            >
              Coba semua gaya di Studio
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STYLE_PRESETS.map((style, idx) => (
              <ScrollReveal key={style.id} delayMs={idx * 60}>
                <SpotlightCard className="h-full overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#111114]">
                  <div
                    className="flex h-36 flex-col justify-between p-4"
                    style={{ background: style.previewGradient }}
                  >
                    <span
                      className="w-fit rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                      style={{
                        backgroundColor: "rgba(0,0,0,0.48)",
                        color: style.accentColor,
                      }}
                    >
                      {style.isPro ? "PRO" : "GRATIS"}
                    </span>
                    <p
                      className="text-xl font-extrabold leading-tight"
                      style={{
                        fontFamily: style.giantFontFamily,
                        color: style.textColor,
                      }}
                    >
                      Konten{" "}
                      <span style={{ color: style.accentColor }}>Hidup</span>
                    </p>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-zinc-950 dark:text-white">
                      {style.name}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      {style.tagline}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                      Cocok: {style.bestFor}
                    </p>
                  </div>
                </SpotlightCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Commercial Pricing Section */}
      <section
        id="harga"
        className="border-t border-zinc-200/80 bg-white/75 py-20 dark:border-white/8 dark:bg-[#0d0d10]/90"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <ScrollReveal className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 font-mono text-xs font-bold text-rose-600 dark:text-rose-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              TANPA LANGGANAN BULANAN
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-4xl">
              Sekali Bayar, Pakai Terus Untuk Bisnis & Klien
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Mulai gratis dulu untuk tes alur kerjanya, upgrade kapan saja pakai License Key.
            </p>
          </ScrollReveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {/* Free */}
            <SpotlightCard className="flex flex-col rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111114]">
              <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                Starter Trial
              </h3>
              <p className="mt-1 text-xs text-zinc-500">Coba langsung di browser</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                  Rp 0
                </span>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-300">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> 25 Kredit AI Uji Coba
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> 2 Gaya Visual (Editorial & Galeri)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Render MP4 720p/1080p (watermark)
                </li>
              </ul>
              <Link
                href="/studio"
                className="mt-6 block rounded-xl border border-zinc-200 bg-zinc-50 py-3 text-center text-sm font-bold text-zinc-900 transition hover:border-rose-500/40 hover:text-rose-600 active:scale-[0.98] dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                Coba Gratis
              </Link>
            </SpotlightCard>

            {/* Pro One-Time */}
            <SpotlightCard className="relative flex flex-col rounded-3xl border-2 border-rose-500 bg-gradient-to-b from-rose-500/10 via-white to-white p-6 shadow-2xl shadow-rose-600/15 dark:from-rose-600/15 dark:via-[#111114] dark:to-[#111114]">
              <span className="mb-3 inline-flex w-fit rounded-full bg-red-gradient px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-white">
                Paling Laris • Sekali Bayar
              </span>
              <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                FlowMotion Pro
              </h3>
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-300/90">
                Untuk Kreator, Affiliate & UMKM
              </p>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                  Rp 199rb
                </span>
                <span className="text-xs text-zinc-400 line-through">Rp 499rb</span>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-200">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" />{" "}
                  <strong>Tanpa Watermark</strong> selamanya
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Semua 5+ Gaya Visual Premium
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Render MP4 1080p Unlimited
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Bonus 150 Kredit AI Director & B-Roll
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Lisensi Komersial Jualan & Klien
                </li>
              </ul>
              <Link
                href="/login"
                className="mt-6 block rounded-xl bg-red-gradient py-3 text-center text-sm font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98]"
              >
                Aktifkan FlowMotion Pro
              </Link>
            </SpotlightCard>

            {/* Agency */}
            <SpotlightCard className="flex flex-col rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111114]">
              <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                Agency Studio
              </h3>
              <p className="mt-1 text-xs text-zinc-500">Untuk Tim Konten & Agensi</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                  Rp 499rb
                </span>
                <span className="text-xs text-zinc-400">/ sekali bayar</span>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-300">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Semua fitur FlowMotion Pro
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Bonus 500 Kredit AI Director & B-Roll
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Mode Tanpa Video Orang Prioritas
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-rose-500" /> Hak Komersial Multi-Klien
                </li>
              </ul>
              <Link
                href="/login"
                className="mt-6 block rounded-xl border border-zinc-200 bg-zinc-50 py-3 text-center text-sm font-bold text-zinc-900 transition hover:border-rose-500/40 hover:text-rose-600 active:scale-[0.98] dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                Aktifkan Agency
              </Link>
            </SpotlightCard>
          </div>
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
