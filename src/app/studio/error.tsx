"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function StudioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] p-6 text-zinc-950 dark:bg-[#09090b] dark:text-white">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-xl dark:border-white/10 dark:bg-[#111114]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-extrabold">Studio Mengalami Kendala</h2>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          {error?.message || "Terjadi kesalahan saat memuat workspace Studio."}
        </p>
        <div className="mt-5 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-gradient px-4 py-2.5 text-xs font-bold text-white shadow-md"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Muat Ulang Studio
          </button>
          <Link
            href="/"
            className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-bold text-zinc-700 dark:border-white/10 dark:text-zinc-300"
          >
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
