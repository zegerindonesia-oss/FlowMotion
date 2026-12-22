"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, KeyRound, Play, Sparkles, User } from "lucide-react";
import { ThemeToggleButton } from "@/components/ThemeProvider";
import { useStudioStore } from "@/store/studio.store";
import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const { account, hydrateAccount, setAccount } = useStudioStore();
  const [tab, setTab] = useState<"account" | "redeem">("redeem");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [licenseCode, setLicenseCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  useEffect(() => {
    hydrateAccount();
  }, [hydrateAccount]);

  useEffect(() => {
    setEmail(account.email);
    setFullName(account.fullName);
  }, [account.email, account.fullName]);

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const supabase = getSupabaseBrowser();
      if (supabase && isSupabaseConfigured) {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { data: { full_name: fullName.trim() } },
        });
        if (error) throw error;
        setFeedback({
          type: "ok",
          text: "Link login Magic Link sudah dikirim ke email kamu!",
        });
      } else {
        setAccount({
          ...account,
          email: email.trim() || "creator@flowmotion.id",
          fullName: fullName.trim() || "Kreator FlowMotion",
        });
        setFeedback({
          type: "ok",
          text: "Profil lokal tersimpan! Mengarahkan ke Studio...",
        });
        setTimeout(() => router.push("/studio"), 650);
      }
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal masuk akun.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleRedeemLicense(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: licenseCode,
          userId: account.isDemoMode ? undefined : account.id,
          email: account.email,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Kode lisensi tidak valid.");
      }

      setAccount({
        ...account,
        plan: data.plan,
        credits: account.credits + (data.creditsGranted || 0),
      });
      setFeedback({
        type: "ok",
        text: data.message || "Lisensi Pro berhasil diaktifkan!",
      });
      setLicenseCode("");
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal aktivasi lisensi.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#fafafa] px-4 py-10 text-zinc-950 transition-colors dark:bg-[#09090b] dark:text-white saas-grid-bg">
      <div className="mx-auto max-w-md">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
          </Link>
          <ThemeToggleButton />
        </div>

        <div className="mt-6 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl shadow-black/5 dark:border-white/10 dark:bg-[#111114] dark:shadow-black/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-gradient shadow-md shadow-rose-600/25">
              <Play className="ml-0.5 h-4 w-4 fill-white text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">FlowMotion Access</h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Status saat ini:{" "}
                <span className="font-bold uppercase text-rose-600 dark:text-rose-400">
                  {account.plan}
                </span>{" "}
                • {account.credits} Kredit AI
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1 dark:bg-[#09090b]">
            <button
              type="button"
              onClick={() => {
                setTab("redeem");
                setFeedback(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                tab === "redeem"
                  ? "bg-red-gradient text-white shadow-sm"
                  : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" /> Aktivasi Lisensi
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("account");
                setFeedback(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                tab === "account"
                  ? "bg-red-gradient text-white shadow-sm"
                  : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <User className="h-3.5 w-3.5" /> Akun Kreator
            </button>
          </div>

          {feedback && (
            <div
              className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs ${
                feedback.type === "ok"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              }`}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
          )}

          {tab === "redeem" ? (
            <form onSubmit={handleRedeemLicense} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Masukkan Kode Lisensi (dari Mayar / Lynk.id / Email)
                </label>
                <input
                  type="text"
                  value={licenseCode}
                  onChange={(e) => setLicenseCode(e.target.value)}
                  placeholder="Contoh: FLOW-PRO-2026-DEMO"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 font-mono text-sm uppercase tracking-wider text-zinc-950 outline-none focus:border-rose-500 dark:border-white/12 dark:bg-[#09090b] dark:text-white"
                />
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-[11px] text-zinc-500 dark:border-white/8 dark:bg-[#09090b] dark:text-zinc-400">
                <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                  Kode Demo untuk Uji Coba:
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setLicenseCode("FLOW-PRO-2026-DEMO")}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 font-mono text-[10px] font-bold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                  >
                    FLOW-PRO-2026-DEMO
                  </button>
                  <button
                    type="button"
                    onClick={() => setLicenseCode("FLOW-AGENCY-2026")}
                    className="rounded-lg border border-zinc-300 bg-white px-2 py-1 font-mono text-[10px] font-bold text-zinc-700 hover:border-rose-500/40 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    FLOW-AGENCY-2026
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-red-gradient py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? "Memverifikasi..." : "Aktifkan Lisensi Sekarang"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSaveAccount} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Nama Kreator / Brand
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-950 outline-none focus:border-rose-500 dark:border-white/12 dark:bg-[#09090b] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-950 outline-none focus:border-rose-500 dark:border-white/12 dark:bg-[#09090b] dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-red-gradient py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
              >
                {loading
                  ? "Menyimpan..."
                  : isSupabaseConfigured
                    ? "Kirim Magic Link Login"
                    : "Simpan & Masuk ke Studio"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-zinc-200 pt-4 text-center dark:border-white/8">
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-500 dark:text-rose-400"
            >
              <Sparkles className="h-3.5 w-3.5" /> Lanjut ke FlowMotion Studio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
