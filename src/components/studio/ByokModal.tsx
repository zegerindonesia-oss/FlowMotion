"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  clearByokKeys,
  loadByokKeys,
  saveByokKeys,
} from "@/lib/byok";

interface ByokModalProps {
  open: boolean;
  onClose: () => void;
  onChanged?: () => void;
}

export function ByokModal({ open, onClose, onChanged }: ByokModalProps) {
  const [geminiKey, setGeminiKey] = useState("");
  const [groqKey, setGroqKey] = useState("");
  const [showKeys, setShowKeys] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      const existing = loadByokKeys();
      setGeminiKey(existing.geminiKey);
      setGroqKey(existing.groqKey);
      setSavedMsg(null);
    }
  }, [open]);

  if (!open) return null;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    saveByokKeys({ geminiKey, groqKey });
    onChanged?.();
    setSavedMsg(
      geminiKey.trim() || groqKey.trim()
        ? "API Key pribadi tersimpan! Generate AI sekarang 0 kredit (unlimited)."
        : "API Key dikosongkan. Kembali menggunakan kuota kredit platform."
    );
  }

  function handleClear() {
    clearByokKeys();
    setGeminiKey("");
    setGroqKey("");
    onChanged?.();
    setSavedMsg("API Key pribadi dihapus dari browser ini.");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 text-zinc-950 shadow-2xl dark:border-white/12 dark:bg-[#111114] dark:text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-gradient text-white shadow-md shadow-rose-600/25">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">
                API Key Pribadi (BYOK)
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Pakai key gratis sendiri → 0 kredit terpotong
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-[11px] text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Key hanya disimpan di <strong>browser perangkat kamu sendiri</strong>{" "}
            (localStorage), tidak pernah disimpan di server kami.
          </span>
        </div>

        {savedMsg && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-semibold text-rose-700 dark:text-rose-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="font-bold text-zinc-800 dark:text-zinc-200">
                Gemini API Key (AI Director, Audio & B-Roll)
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline dark:text-rose-400"
              >
                Ambil Gratis <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type={showKeys ? "text" : "password"}
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 font-mono text-xs text-zinc-950 outline-none focus:border-rose-500 dark:border-white/12 dark:bg-[#09090b] dark:text-white"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="font-bold text-zinc-800 dark:text-zinc-200">
                Groq API Key{" "}
                <span className="font-normal text-zinc-400">(Opsional — Whisper cepat)</span>
              </label>
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline dark:text-rose-400"
              >
                Ambil Gratis <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type={showKeys ? "text" : "password"}
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              placeholder="gsk_..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 font-mono text-xs text-zinc-950 outline-none focus:border-rose-500 dark:border-white/12 dark:bg-[#09090b] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowKeys((s) => !s)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
              {showKeys ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" /> Sembunyikan Key
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" /> Tampilkan Key
                </>
              )}
            </button>

            {(geminiKey || groqKey) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" /> Hapus Key
              </button>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-red-gradient py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98]"
          >
            Simpan API Key Pribadi
          </button>
        </form>
      </div>
    </div>
  );
}
