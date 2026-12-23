"use client";

import Link from "next/link";
import {
  Crown,
  Download,
  Film,
  KeyRound,
  Play,
  Redo2,
  Sparkles,
  Undo2,
  Video,
} from "lucide-react";
import { ThemeToggleButton } from "@/components/ThemeProvider";
import { useStudioStore } from "@/store/studio.store";

interface StudioHeaderProps {
  onOpenRender: () => void;
  onOpenByok: () => void;
  byokActive: boolean;
}

export function StudioHeader({
  onOpenRender,
  onOpenByok,
  byokActive,
}: StudioHeaderProps) {
  const { account, timeline, setMode, undo, redo, past, future } = useStudioStore();

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 backdrop-blur-xl dark:border-white/8 dark:bg-[#09090b]/90">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-gradient shadow-md shadow-rose-600/25">
              <Play className="ml-0.5 h-3.5 w-3.5 fill-white text-white" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-zinc-950 dark:text-white">
              FlowMotion
            </span>
          </Link>

          {/* Mode Switcher */}
          <div className="hidden items-center rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-white/8 dark:bg-[#111114] md:flex">
            <button
              type="button"
              onClick={() => setMode("talking_head")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                timeline.mode === "talking_head"
                  ? "bg-red-gradient text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <Video className="h-3.5 w-3.5" /> Video Ngomong
            </button>
            <button
              type="button"
              onClick={() => setMode("no_video")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                timeline.mode === "no_video"
                  ? "bg-red-gradient text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <Film className="h-3.5 w-3.5" /> Tanpa Video Orang
            </button>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <ThemeToggleButton className="h-8 w-8" />

          {/* Undo / Redo */}
          <div className="flex items-center rounded-xl border border-zinc-200 bg-zinc-100 p-0.5 dark:border-white/8 dark:bg-[#111114]">
            <button
              type="button"
              onClick={undo}
              disabled={past.length === 0}
              title="Urungkan (Undo)"
              className="rounded-lg p-1.5 text-zinc-700 transition hover:bg-white disabled:opacity-30 dark:text-zinc-300 dark:hover:bg-white/10"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.length === 0}
              title="Ulangi (Redo)"
              className="rounded-lg p-1.5 text-zinc-700 transition hover:bg-white disabled:opacity-30 dark:text-zinc-300 dark:hover:bg-white/10"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>

          {/* BYOK API Key Button */}
          <button
            type="button"
            onClick={onOpenByok}
            title="Masukkan API Key Gemini / Groq pribadi (0 kredit)"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition active:scale-95 ${
              byokActive
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-zinc-200 bg-white text-zinc-700 hover:border-rose-500/40 dark:border-white/10 dark:bg-[#111114] dark:text-zinc-300"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {byokActive ? "BYOK Aktif" : "API Key"}
            </span>
          </button>

          {/* Account & Credits Pill */}
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:border-rose-500/40 dark:border-white/10 dark:bg-[#111114] dark:text-zinc-200"
          >
            {account.plan === "free" ? (
              <Sparkles className="h-3.5 w-3.5 text-rose-500" />
            ) : (
              <Crown className="h-3.5 w-3.5 text-rose-500" />
            )}
            <span className="uppercase">{account.plan}</span>
            <span className="text-zinc-400">•</span>
            <span className="font-mono text-rose-600 dark:text-rose-400">
              {account.credits} kr
            </span>
          </Link>

          {/* Render CTA */}
          <button
            type="button"
            onClick={onOpenRender}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-gradient px-3.5 py-2 text-xs font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98] sm:px-4"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Render MP4</span>
          </button>
        </div>
      </div>
    </header>
  );
}
