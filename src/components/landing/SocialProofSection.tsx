"use client";

import { CheckCircle2, Star, TrendingUp } from "lucide-react";
import { ScrollReveal, SpotlightCard } from "@/components/MotionPrimitives";

const COMPARISON_CARDS = [
  {
    metric: "Waktu Edit 1 Video",
    manual: "45 - 90 menit manual",
    flowmotion: "< 2 menit otomatis AI",
    badge: "HEMAT 95% WAKTU",
  },
  {
    metric: "Teks di Belakang Kepala",
    manual: "Masking frame-by-frame / After Effects",
    flowmotion: "1 klik otomatis di browser",
    badge: "TANPA GREEN SCREEN",
  },
  {
    metric: "Biaya Software / Bulan",
    manual: "Rp 150rb - 400rb tiap bulan",
    flowmotion: "Rp 99.000 sekali bayar selamanya",
    badge: "LIFETIME ACCESS",
  },
  {
    metric: "Pilihan Gaya Visual",
    manual: "Bikin template manual satu-satu",
    flowmotion: "99 Gaya Video siap pakai & custom",
    badge: "99 GAYA VIDEO",
  },
  {
    metric: "Perangkat yang Dipakai",
    manual: "Harus laptop/PC spek tinggi",
    flowmotion: "Langsung dari browser HP & laptop",
    badge: "RINGAN & CEPAT",
  },
  {
    metric: "Potong Jeda & 'Eee'",
    manual: "Potong manual di timeline audio",
    flowmotion: "Deteksi & auto-cut otomatis",
    badge: "RETENSI NAIK",
  },
];

const TESTIMONIALS_ROW_1 = [
  {
    name: "Bima Saputra",
    role: "Owner Brand Parfum Lokal",
    city: "Jakarta",
    initials: "BS",
    quote:
      "Biasanya edit 1 video Reels butuh sejam lebih. Pakai FlowMotion tinggal upload rekaman HP polos, langsung jadi ada teks raksasa di belakang kepala & latar blur. Closingan langsung kerasa naik!",
  },
  {
    name: "Siska Rahmawati",
    role: "Affiliate TikTok Shop",
    city: "Bandung",
    initials: "SR",
    quote:
      "99 gaya videonya beneran kepake banget buat beda-bedain akun affiliate saya. Cuma bayar 99 ribu sekali seumur hidup, udah balik modal dari 1 video yang FYP.",
  },
  {
    name: "Reza Mahendra",
    role: "Founder Agensi Konten UMKM",
    city: "Surabaya",
    initials: "RM",
    quote:
      "Tim saya sekarang bisa kerjain 10 video klien dalam sehari. Fitur auto-cut jeda 'eee' dan B-roll AI-nya bikin hasil akhir kelihatan kayak diedit editor mahal.",
  },
  {
    name: "Dewi Kusuma",
    role: "Owner Kue Kering & Hampers",
    city: "Yogyakarta",
    initials: "DK",
    quote:
      "Saya gaptek banget soal aplikasi edit video. Di sini beneran tinggal upload, pilih gaya Pastel Manis, render MP4 1080p langsung dari HP. Praktis parah!",
  },
];

const TESTIMONIALS_ROW_2 = [
  {
    name: "Arif Hidayat",
    role: "Kreator Edukasi Bisnis",
    city: "Semarang",
    initials: "AH",
    quote:
      "Suka banget sama mode Tanpa Video Orang. Kalau lagi males syuting depan kamera, tinggal paste skrip, langsung jadi motion graphics rapi siap posting.",
  },
  {
    name: "Nadia Khairunnisa",
    role: "Brand Skincare Lokal",
    city: "Medan",
    initials: "NK",
    quote:
      "Gaya Editorial Serif & Velvet Rose-nya estetik banget, nggak kelihatan murahan. Yang paling mantap nggak ada tagihan bulanan lagi.",
  },
  {
    name: "Kevin Wijaya",
    role: "Digital Marketer & Ads",
    city: "Tangerang",
    initials: "KW",
    quote:
      "Buat testing creative Facebook & TikTok Ads ini game changer. Bikin 5 variasi hook dengan gaya berbeda cuma butuh beberapa menit aja.",
  },
  {
    name: "Putri Maharani",
    role: "Content Creator F&B",
    city: "Denpasar",
    initials: "PM",
    quote:
      "Caption karaokenya akurat banget buat Bahasa Indonesia, posisinya pas di layar 9:16 dan gampang diedit kalau mau ganti kata. Worth it banget 99rb!",
  },
];

function TestimonialCard({
  item,
}: {
  item: (typeof TESTIMONIALS_ROW_1)[number];
}) {
  return (
    <div className="w-[320px] shrink-0 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-rose-500/40 dark:border-white/10 dark:bg-[#111114] sm:w-[360px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-gradient font-mono text-xs font-extrabold text-white">
            {item.initials}
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-950 dark:text-white">
              {item.name}
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {item.role} • {item.city}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-2.5 w-2.5" /> Verified
        </span>
      </div>

      <div className="mt-3 flex gap-0.5 text-rose-500">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="h-3.5 w-3.5 fill-rose-500" />
        ))}
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
        &ldquo;{item.quote}&rdquo;
      </p>
    </div>
  );
}

export function SocialProofSection() {
  return (
    <section
      id="testimoni"
      className="overflow-hidden border-t border-zinc-200/80 bg-white/75 py-20 dark:border-white/8 dark:bg-[#0c0c0f]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400">
                Perbandingan & Social Proof
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-4xl">
                Kenapa Kreator & UMKM Pindah ke FlowMotion
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200">
              <TrendingUp className="h-3.5 w-3.5 text-rose-500" />
              Dipakai Kreator, Affiliate & UMKM di Seluruh Indonesia
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Auto-Sliding Comparison Table Cards */}
      <div className="marquee-wrap relative mt-10 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#fafafa] to-transparent dark:from-[#0c0c0f]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#fafafa] to-transparent dark:from-[#0c0c0f]" />

        <div className="animate-marquee-fast gap-4 px-4">
          {[...COMPARISON_CARDS, ...COMPARISON_CARDS].map((row, idx) => (
            <SpotlightCard
              key={`${row.metric}-${idx}`}
              className="w-[300px] shrink-0 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#111114]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-zinc-950 dark:text-white">
                  {row.metric}
                </span>
                <span className="rounded-md bg-rose-500/12 px-2 py-0.5 font-mono text-[9px] font-bold text-rose-600 dark:text-rose-400">
                  {row.badge}
                </span>
              </div>
              <div className="mt-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between rounded-lg bg-zinc-100 px-2.5 py-1.5 text-zinc-500 dark:bg-white/[0.04] dark:text-zinc-400">
                  <span>Cara Lama</span>
                  <span className="font-medium line-through">{row.manual}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-rose-700 dark:text-rose-200">
                  <span className="font-bold">FlowMotion</span>
                  <span className="font-bold">{row.flowmotion}</span>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>

      {/* Auto-Scrolling Testimonials Marquee Row 1 (Left) */}
      <div className="marquee-wrap relative mt-10 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#fafafa] to-transparent dark:from-[#0c0c0f]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#fafafa] to-transparent dark:from-[#0c0c0f]" />

        <div className="animate-marquee-left gap-4 px-4">
          {[...TESTIMONIALS_ROW_1, ...TESTIMONIALS_ROW_1].map((item, idx) => (
            <TestimonialCard key={`r1-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* Auto-Scrolling Testimonials Marquee Row 2 (Right) */}
      <div className="marquee-wrap relative mt-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#fafafa] to-transparent dark:from-[#0c0c0f]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#fafafa] to-transparent dark:from-[#0c0c0f]" />

        <div className="animate-marquee-right gap-4 px-4">
          {[...TESTIMONIALS_ROW_2, ...TESTIMONIALS_ROW_2].map((item, idx) => (
            <TestimonialCard key={`r2-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
