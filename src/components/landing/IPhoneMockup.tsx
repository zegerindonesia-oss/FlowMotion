"use client";

import { useState } from "react";
import { Film, Sparkles, Wifi } from "lucide-react";
import { TiltCard } from "@/components/MotionPrimitives";

const DEMO_SCENES = [
  {
    id: "editorial",
    badge: "EDITORIAL SERIF",
    eyebrow: "PARFUM SIGNATURE",
    giant: "RACIKAN",
    captionPrefix: "WANGINYA",
    captionHighlight: "KALEM",
    captionSuffix: "TAHAN LAMA",
    accent: "#fda4af",
    bg: "linear-gradient(180deg, #271217 0%, #160c0f 55%, #09090b 100%)",
  },
  {
    id: "kinetic",
    badge: "JALANAN KINETIK",
    eyebrow: "AUTO MOTION",
    giant: "OMZET",
    captionPrefix: "EDIT VIDEO",
    captionHighlight: "OTOMATIS",
    captionSuffix: "DALAM DETIK",
    accent: "#fb7185",
    bg: "linear-gradient(180deg, #2b0f14 0%, #150a0d 55%, #09090b 100%)",
  },
  {
    id: "gallery",
    badge: "GALERI SENI",
    eyebrow: "STUDIO HP",
    giant: "TAJAM",
    captionPrefix: "RENDER",
    captionHighlight: "1080P HD",
    captionSuffix: "DI BROWSER",
    accent: "#f43f5e",
    bg: "linear-gradient(180deg, #1f1218 0%, #120d11 55%, #09090b 100%)",
  },
];

export function IPhoneMockup() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = DEMO_SCENES[sceneIdx];

  return (
    <TiltCard maxDeg={8} className="mx-auto w-full max-w-[318px]">
      <div className="relative">
        {/* Subtle Red Ambient Backlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-[56px] bg-gradient-to-tr from-red-600/25 via-rose-500/20 to-transparent blur-3xl dark:from-red-600/35 dark:via-rose-500/25"
        />

        {/* iPhone 16 Pro Titanium Outer Chassis */}
        <div className="relative rounded-[50px] border-[3px] border-zinc-400/70 bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950 p-[10px] shadow-[0_30px_80px_-15px_rgba(0,0,0,0.55)] dark:border-zinc-600/70">
          {/* Hardware Side Buttons (Left: Action + Volume) */}
          <div
            aria-hidden="true"
            className="absolute -left-[5px] top-24 h-7 w-[3px] rounded-l bg-zinc-500"
          />
          <div
            aria-hidden="true"
            className="absolute -left-[5px] top-36 h-12 w-[3px] rounded-l bg-zinc-500"
          />
          <div
            aria-hidden="true"
            className="absolute -left-[5px] top-52 h-12 w-[3px] rounded-l bg-zinc-500"
          />
          {/* Hardware Side Button (Right: Power) */}
          <div
            aria-hidden="true"
            className="absolute -right-[5px] top-40 h-16 w-[3px] rounded-r bg-zinc-500"
          />

          {/* Inner OLED Display */}
          <div
            className="relative flex aspect-[9/19.2] flex-col justify-between overflow-hidden rounded-[40px] border border-white/10 text-white"
            style={{ background: scene.bg }}
          >
            {/* iOS Status Bar + Dynamic Island */}
            <div className="relative z-20 flex items-center justify-between px-6 pt-3.5 text-[11px] font-semibold tracking-tight text-white/90">
              <span>12:24</span>
              {/* Dynamic Island */}
              <div className="flex h-[24px] w-[96px] items-center justify-between rounded-full bg-black px-2.5 ring-1 ring-white/10">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-800 ring-1 ring-zinc-700" />
              </div>
              <div className="flex items-center gap-1.5">
                <Wifi className="h-3 w-3" />
                <div className="flex h-3 w-5 items-center rounded-[3px] border border-white/60 p-[1.5px]">
                  <div className="h-full w-3/4 rounded-[1px] bg-white" />
                </div>
              </div>
            </div>

            {/* Top Studio Badge inside screen */}
            <div className="relative z-10 flex items-center justify-between px-4 pt-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/20 px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-rose-200 backdrop-blur-md">
                <Sparkles className="h-2.5 w-2.5" />
                {scene.badge}
              </span>
              <span className="rounded-md bg-black/50 px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">
                1080p • 30fps
              </span>
            </div>

            {/* Main Motion Stage (Giant Text Behind Speaker Silhouette) */}
            <div className="relative flex flex-1 flex-col items-center justify-center px-4 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-rose-300">
                {scene.eyebrow}
              </p>

              {/* Giant Text Behind Subject */}
              <p className="mt-0.5 font-serif text-[54px] italic leading-none tracking-tight text-white/95 drop-shadow-[0_8px_24px_rgba(225,29,72,0.45)]">
                {scene.giant}
              </p>

              {/* Stylized Foreground Subject Cutout Indicator */}
              <div className="relative -mt-4 flex flex-col items-center">
                <div className="h-14 w-14 rounded-full border border-white/20 bg-gradient-to-b from-zinc-700 to-zinc-900 shadow-2xl" />
                <div className="-mt-2 h-20 w-32 rounded-t-[44px] border-x border-t border-white/15 bg-gradient-to-b from-zinc-800 to-zinc-950 shadow-2xl" />
                <span className="absolute bottom-2 rounded-full border border-white/15 bg-black/75 px-2.5 py-0.5 text-[9px] font-semibold text-zinc-200 backdrop-blur-md">
                  Cutout Orang Otomatis
                </span>
              </div>

              {/* Karaoke Caption */}
              <p className="mt-4 text-base font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                {scene.captionPrefix}{" "}
                <span style={{ color: scene.accent }}>{scene.captionHighlight}</span>{" "}
                {scene.captionSuffix}
              </p>
            </div>

            {/* Bottom Interactive Style Switcher + Mini Timeline */}
            <div className="relative z-10 space-y-2 bg-black/65 px-3.5 pb-3 pt-2.5 backdrop-blur-md">
              <div className="flex items-center justify-between text-[9px] text-zinc-400">
                <span className="inline-flex items-center gap-1 font-semibold text-zinc-200">
                  <Film className="h-2.5 w-2.5 text-rose-400" />
                  Klik ganti gaya preview:
                </span>
                <div className="flex gap-1">
                  {DEMO_SCENES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSceneIdx(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === sceneIdx
                          ? "w-5 bg-rose-500"
                          : "w-2 bg-white/25 hover:bg-white/50"
                      }`}
                      aria-label={`Preview ${s.badge}`}
                    />
                  ))}
                </div>
              </div>

              {/* Mini Track Strips */}
              <div className="space-y-1 font-mono text-[8px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-10 text-zinc-500">TEKS</span>
                  <div className="h-3 flex-1 rounded bg-rose-500/30 border border-rose-400/50 px-1 text-rose-100 leading-3">
                    {scene.giant} (belakang)
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-10 text-zinc-500">LATAR</span>
                  <div className="ml-4 h-3 w-3/4 rounded bg-red-500/25 border border-red-400/40 px-1 text-red-100 leading-3">
                    Portrait Blur 85%
                  </div>
                </div>
              </div>

              {/* iOS Home Indicator */}
              <div className="pt-1.5 flex justify-center">
                <div className="h-1 w-28 rounded-full bg-white/40" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
