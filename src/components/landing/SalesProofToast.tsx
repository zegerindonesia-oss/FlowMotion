"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Volume2, VolumeX, X } from "lucide-react";

const RECENT_BUYERS = [
  { name: "Budi Santoso", city: "Surabaya", niche: "UMKM Parfum", time: "Baru saja" },
  { name: "Rina Amelia", city: "Bandung", niche: "Affiliate TikTok", time: "1 menit lalu" },
  { name: "Dimas Pratama", city: "Jakarta Selatan", niche: "Agensi Konten", time: "2 menit lalu" },
  { name: "Siti Nurhaliza", city: "Yogyakarta", niche: "Owner Kue Kering", time: "3 menit lalu" },
  { name: "Fajar Nugroho", city: "Semarang", niche: "Kreator Edukasi", time: "4 menit lalu" },
  { name: "Nadia Putri", city: "Medan", niche: "Brand Skincare", time: "5 menit lalu" },
  { name: "Rizky Ramadhan", city: "Tangerang", niche: "Seller Shopee", time: "6 menit lalu" },
  { name: "Ayu Lestari", city: "Denpasar", niche: "Owner F&B", time: "7 menit lalu" },
  { name: "Hendra Wijaya", city: "Bekasi", niche: "Freelance Editor", time: "8 menit lalu" },
  { name: "Clara Tan", city: "Makassar", niche: "Personal Brand", time: "9 menit lalu" },
];

/**
 * Synthesizes a crisp, pleasant "cekling / ka-ching" chime using Web Audio API
 * (zero external audio file dependency).
 */
function playCeklingChime(audioCtxRef: React.MutableRefObject<AudioContext | null>) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (ctx.state !== "running") return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 1318.5, start: 0, dur: 0.16, peak: 0.08 }, // E6
      { freq: 1975.5, start: 0.085, dur: 0.34, peak: 0.09 }, // B6 (sparkling bell)
    ];

    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      gain.gain.setValueAtTime(0.0001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(n.peak, now + n.start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    });
  } catch {
    // Ignore autoplay restriction until user interacts
  }
}

export function SalesProofToast() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [buyerIdx, setBuyerIdx] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Unlock Web Audio on first user interaction so "cekling" plays smoothly
  useEffect(() => {
    const unlock = () => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx && !audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current?.state === "suspended") {
          audioCtxRef.current.resume().catch(() => {});
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    if (dismissed) return;

    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    let nextTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerToast = (idx: number) => {
      setBuyerIdx(idx);
      setVisible(true);
      if (!mutedRef.current) {
        playCeklingChime(audioCtxRef);
      }

      hideTimer = setTimeout(() => {
        setVisible(false);
        nextTimer = setTimeout(() => {
          triggerToast((idx + 1) % RECENT_BUYERS.length);
        }, 5500);
      }, 5200);
    };

    const initialTimer = setTimeout(() => {
      triggerToast(0);
    }, 3200);

    return () => {
      clearTimeout(initialTimer);
      if (hideTimer) clearTimeout(hideTimer);
      if (nextTimer) clearTimeout(nextTimer);
    };
  }, [dismissed]);

  if (dismissed) return null;

  const buyer = RECENT_BUYERS[buyerIdx];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 left-4 z-50 max-w-[320px] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:left-6 ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <div className="flex items-start gap-3 rounded-2xl border border-zinc-200/90 bg-white/95 p-3.5 shadow-2xl shadow-black/15 backdrop-blur-xl dark:border-white/12 dark:bg-[#111114]/95 dark:shadow-black/60">
        <div className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-gradient text-white shadow-md shadow-rose-600/25">
          <CheckCircle2 className="h-4.5 w-4.5" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#111114]" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold leading-snug text-zinc-950 dark:text-white">
            {buyer.name}{" "}
            <span className="font-normal text-zinc-500 dark:text-zinc-400">
              ({buyer.city})
            </span>
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-zinc-600 dark:text-zinc-300">
            Baru saja membeli{" "}
            <span className="font-bold text-rose-600 dark:text-rose-400">
              Lifetime Access Rp 99rb
            </span>
          </p>
          <p className="mt-1 font-mono text-[10px] text-zinc-400">
            {buyer.niche} • {buyer.time}
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => {
              const nextMuted = !muted;
              setMuted(nextMuted);
              if (!nextMuted) playCeklingChime(audioCtxRef);
            }}
            title={muted ? "Aktifkan suara notifikasi" : "Bisukan suara notifikasi"}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-rose-500" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            title="Tutup notifikasi"
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
