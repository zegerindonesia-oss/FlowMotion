"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  Palette,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Wand2,
} from "lucide-react";
import { extractAudioWavFromVideo } from "@/engine/audio-extractor";
import { STYLE_CATEGORIES, STYLE_PRESETS } from "@/engine/styles.presets";
import { AspectRatio, BRollEvent, StyleId } from "@/engine/timeline.types";
import { getByokHeaders } from "@/lib/byok";
import { CREDIT_COSTS } from "@/lib/credits";
import { EditorTab, useStudioStore } from "@/store/studio.store";

interface InspectorPanelProps {
  onRegisterBRollImage: (id: string, url: string) => void;
}

const TABS: { id: EditorTab; label: string; icon: typeof Sparkles }[] = [
  { id: "ai", label: "AI", icon: Sparkles },
  { id: "motion", label: "Motion", icon: Layers },
  { id: "caption", label: "Caption", icon: Type },
  { id: "potong", label: "Potong", icon: Scissors },
  { id: "gaya", label: "Gaya", icon: Palette },
  { id: "broll", label: "B-Roll", icon: ImageIcon },
];

export function InspectorPanel({ onRegisterBRollImage }: InspectorPanelProps) {
  const {
    account,
    deductLocalCredits,
    activeTab,
    setActiveTab,
    timeline,
    videoFile,
    setVideoSource,
    isProcessingAI,
    processingStage,
    processingProgress,
    setProcessingState,
    updateTimeline,
    setStyleId,
    setMode,
    addGiantText,
    updateGiantText,
    removeGiantText,
    updateBRoll,
    currentTime,
  } = useStudioStore();

  const [enableBehindHead, setEnableBehindHead] = useState(true);
  const [maxBrolls, setMaxBrolls] = useState(2);
  const [noVideoTopic, setNoVideoTopic] = useState(
    "Parfum racikan lokal wangi kalem ada vanilanya. Tahan lama dari pagi sampai malam, botol ringkas masuk tas, cocok banget buat nongkrong atau kado."
  );
  const [noVideoDuration, setNoVideoDuration] = useState(12);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [styleSearch, setStyleSearch] = useState("");
  const [styleCategory, setStyleCategory] = useState<string>("Semua");

  const filteredStudioStyles = STYLE_PRESETS.filter((s) => {
    const matchCat = styleCategory === "Semua" || s.category === styleCategory;
    const q = styleSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.tagline.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  function handleVideoUpload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("video/") && !/\.(mp4|mov|webm|m4v|mkv)$/i.test(file.name)) {
      setStatusNotice("Format file harus berupa video (MP4, MOV, atau WebM).");
      return;
    }

    const url = URL.createObjectURL(file);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);

    // Set video source IMMEDIATELY so PreviewStage loads & decodes right away
    setVideoSource(file, url, { width: 1080, height: 1920, duration: 10 });
    updateTimeline(
      (prev) => ({
        ...prev,
        mode: "talking_head",
      }),
      false
    );
    setStatusNotice(
      `Video "${file.name}" (${sizeMb} MB) dimuat! Klik "Susun Otomatis dengan AI" atau tekan Play.`
    );

    // Probe metadata in background for exact aspect ratio & duration
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.muted = true;
    probe.src = url;
    probe.onloadedmetadata = () => {
      const w = probe.videoWidth || 1080;
      const h = probe.videoHeight || 1920;
      const rawDur = probe.duration;
      const dur =
        Number.isFinite(rawDur) && rawDur > 0 ? Math.max(1, rawDur) : 10;
      const detectedAspect: AspectRatio =
        w > h * 1.15 ? "16:9" : Math.abs(w - h) < 120 ? "1:1" : "9:16";

      setVideoSource(file, url, { width: w, height: h, duration: dur });
      updateTimeline(
        (prev) => ({
          ...prev,
          mode: "talking_head",
          aspectRatio: detectedAspect,
          duration: dur,
        }),
        false
      );
      setStatusNotice(
        `Video siap (${w}×${h} • ${dur.toFixed(1)} dtk • ${sizeMb} MB). Klik "Susun Otomatis dengan AI"!`
      );
    };
    probe.onerror = () => {
      setStatusNotice(
        `Video "${file.name}" (${sizeMb} MB) diunggah, namun codec browser mungkin tidak mendukung preview format ini. Disarankan MP4 (H.264).`
      );
    };
    probe.load();
  }

  async function runAutoMotionTalkingHead() {
    if (!videoFile) {
      setStatusNotice("Upload video mentah terlebih dahulu.");
      return;
    }

    setStatusNotice(null);
    setProcessingState(true, "Membaca video & mengambil audio...", 18);

    try {
      let audioBlob: Blob;
      try {
        audioBlob = await extractAudioWavFromVideo(videoFile);
      } catch {
        // If audio decoding fails & file is small enough (<4MB), send raw file; otherwise send tiny silent wav fallback
        audioBlob =
          videoFile.size <= 3_800_000
            ? videoFile
            : new Blob([new Uint8Array(44)], { type: "audio/wav" });
      }

      setProcessingState(true, "AI mendengarkan & mentranskrip kata-per-kata...", 45);
      const formData = new FormData();
      formData.append("audio", audioBlob, "audio.wav");
      formData.append("duration", String(timeline.duration));
      formData.append("language", "id");

      const trRes = await fetch("/api/transcribe", {
        method: "POST",
        headers: getByokHeaders(),
        body: formData,
      });
      const trText = await trRes.text();
      let trData: { words?: typeof timeline.words; cuts?: typeof timeline.cuts; error?: string } = {};
      try {
        trData = JSON.parse(trText);
      } catch {
        throw new Error(
          trRes.status === 413
            ? "Ukuran audio terlalu besar (>4.5 MB). Kompres video ke 720p lalu coba lagi."
            : "Server transkripsi mengembalikan respons tidak valid."
        );
      }
      if (!trRes.ok) throw new Error(trData.error || "Transkripsi gagal.");

      setProcessingState(
        true,
        "AI menyusun teks raksasa, zoom, latar blur & B-roll...",
        76
      );

      const dirRes = await fetch("/api/direct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getByokHeaders(),
        },
        body: JSON.stringify({
          mode: "talking_head",
          styleId: timeline.styleId,
          aspectRatio: timeline.aspectRatio,
          duration: timeline.duration,
          words: trData.words || [],
          maxBrolls,
          enableBehindHead,
        }),
      });
      const dirData = await dirRes.json();
      if (!dirRes.ok) throw new Error(dirData.error || "AI Director gagal.");

      const plan = dirData.plan || {};
      updateTimeline((prev) => ({
        ...prev,
        words: trData.words || prev.words,
        cuts: trData.cuts || prev.cuts,
        giantTexts: plan.giantTexts || [],
        zooms: plan.zooms || [],
        backgrounds: plan.backgrounds || [],
        personPositions: plan.personPositions || [],
        brolls: plan.brolls || [],
        sfx: plan.sfx || [],
      }));

      if (!dirData.usedByok) {
        deductLocalCredits(CREDIT_COSTS.transcribe + CREDIT_COSTS.direct);
      }

      setProcessingState(false, "", 100);
      setStatusNotice(
        dirData.usedByok
          ? "Motion graphics selesai disusun dengan API Key pribadi kamu (0 kredit terpotong)!"
          : dirData.demoMode
            ? "Motion siap (Mode Demo — masukkan API Key Gemini gratis di tombol 'API Key' pojok kanan atas untuk AI penuh)."
            : "Motion graphics otomatis selesai disusun! Tekan Play untuk preview."
      );
    } catch (err) {
      setProcessingState(false, "", 0);
      setStatusNotice(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyusun motion."
      );
    }
  }

  async function runAutoMotionNoVideo() {
    setStatusNotice(null);
    setProcessingState(true, "AI merancang storyboard & motion graphics...", 45);
    try {
      const res = await fetch("/api/direct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getByokHeaders(),
        },
        body: JSON.stringify({
          mode: "no_video",
          styleId: timeline.styleId,
          aspectRatio: timeline.aspectRatio,
          duration: noVideoDuration,
          script: noVideoTopic,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat motion graphics.");

      const plan = data.plan || {};
      updateTimeline((prev) => ({
        ...prev,
        mode: "no_video",
        duration: plan.duration || noVideoDuration,
        words: plan.words || [],
        noVideoScenes: plan.noVideoScenes || [],
        zooms: plan.zooms || [],
        sfx: plan.sfx || [],
      }));

      if (!data.usedByok) {
        deductLocalCredits(CREDIT_COSTS.direct);
      }
      setProcessingState(false, "", 100);
      setStatusNotice(
        data.usedByok
          ? "Motion Graphics selesai dibuat dengan API Key pribadi kamu (0 kredit terpotong)!"
          : data.demoMode
            ? "Storyboard Motion Graphics siap (Mode Demo — klik tombol 'API Key' di atas untuk memakai Gemini gratis pribadi)."
            : "Motion Graphics dari teks selesai disusun oleh Gemini! Tekan Play untuk preview."
      );
    } catch (err) {
      setProcessingState(false, "", 0);
      setStatusNotice(err instanceof Error ? err.message : "Gagal memproses teks.");
    }
  }

  async function handleGenerateBRoll(broll: BRollEvent) {
    updateBRoll(broll.id, { status: "generating" });
    try {
      const res = await fetch("/api/broll", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getByokHeaders(),
        },
        body: JSON.stringify({ prompt: broll.prompt, title: broll.title }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal generate B-roll");
      if (data.imageUrl) {
        onRegisterBRollImage(broll.id, data.imageUrl);
        updateBRoll(broll.id, { imageUrl: data.imageUrl, status: "ready" });
        if (!data.usedByok) {
          deductLocalCredits(CREDIT_COSTS.broll);
        }
      }
    } catch {
      updateBRoll(broll.id, { status: "error" });
    }
  }

  function handleSelectStyle(id: StyleId, isPro: boolean) {
    if (isPro && account.plan === "free") {
      setStatusNotice(
        "Gaya ini khusus paket Pro. Aktifkan kode demo FLOW-PRO-2026-DEMO di halaman Lisensi untuk membukanya!"
      );
      return;
    }
    setStyleId(id);
  }

  return (
    <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/8 dark:bg-[#111114]">
      {/* Tab Bar */}
      <div className="grid grid-cols-6 gap-1 border-b border-zinc-200 p-1.5 dark:border-white/8">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-bold transition ${
              activeTab === t.id
                ? "bg-red-gradient text-white shadow-md shadow-rose-600/20"
                : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-200"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {statusNotice && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
            {statusNotice}
          </div>
        )}

        {/* TAB 1: AI PIPELINE */}
        {activeTab === "ai" && (
          <div className="space-y-4">
            {/* Mobile Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0b0b0e] p-1 md:hidden">
              <button
                type="button"
                onClick={() => setMode("talking_head")}
                className={`rounded-lg py-2 text-xs font-bold ${
                  timeline.mode === "talking_head"
                    ? "bg-orange-500 text-white"
                    : "text-zinc-400"
                }`}
              >
                Video Ngomong
              </button>
              <button
                type="button"
                onClick={() => setMode("no_video")}
                className={`rounded-lg py-2 text-xs font-bold ${
                  timeline.mode === "no_video"
                    ? "bg-orange-500 text-white"
                    : "text-zinc-400"
                }`}
              >
                Tanpa Video
              </button>
            </div>

            {timeline.mode === "talking_head" ? (
              <>
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleVideoUpload(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                    isDragging
                      ? "border-rose-500 bg-rose-500/15"
                      : "border-rose-500/40 bg-zinc-50 hover:border-rose-500 hover:bg-rose-500/5 dark:bg-[#09090b]"
                  }`}
                >
                  <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                    <Upload className="h-5 w-5" />
                  </div>
                  <span className="max-w-full truncate text-sm font-bold text-zinc-900 dark:text-white">
                    {videoFile ? videoFile.name : "Tarik & lepas atau klik pilih video mentah"}
                  </span>
                  <span className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    Paling lancar: MP4/MOV 720p/1080p 30fps (≤ 30 MB di HP, ≤ 80 MB di laptop)
                  </span>
                  <input
                    type="file"
                    accept="video/*,.mp4,.mov,.webm"
                    className="hidden"
                    onClick={(e) => {
                      e.currentTarget.value = "";
                    }}
                    onChange={(e) => handleVideoUpload(e.target.files?.[0])}
                  />
                </label>

                <div className="space-y-3 rounded-xl border border-white/8 bg-[#0b0b0e] p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-zinc-200">Teks Raksasa di Belakang Kepala</p>
                      <p className="text-[11px] text-zinc-500">
                        Memotong siluet pembicara otomatis di browser
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={enableBehindHead}
                      onChange={(e) => setEnableBehindHead(e.target.checked)}
                      className="h-4 w-4 accent-orange-500"
                    />
                  </div>

                  <div className="flex items-center justify-between border-t border-white/8 pt-3">
                    <span className="font-bold text-zinc-200">Rekomendasi B-Roll AI</span>
                    <select
                      value={maxBrolls}
                      onChange={(e) => setMaxBrolls(Number(e.target.value))}
                      className="rounded-lg border border-white/10 bg-[#131318] px-2.5 py-1 text-xs text-white"
                    >
                      <option value={0}>Mati</option>
                      <option value={1}>Maksimal 1 gambar</option>
                      <option value={2}>Maksimal 2 gambar</option>
                      <option value={3}>Maksimal 3 gambar</option>
                    </select>
                  </div>
                </div>

                {isProcessingAI ? (
                  <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-orange-300">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{processingStage}</span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/50">
                      <div
                        style={{ width: `${processingProgress}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-300"
                      />
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={runAutoMotionTalkingHead}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-gradient py-3.5 text-sm font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98]"
                  >
                    <Wand2 className="h-4 w-4" />
                    Susun Otomatis dengan AI ({CREDIT_COSTS.transcribe + CREDIT_COSTS.direct} kr)
                  </button>
                )}
              </>
            ) : (
              /* MODE 2: TANPA VIDEO ORANG */
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-zinc-200">
                    Tulis Ide / Skrip Produk (Mode Tanpa Video Orang)
                  </label>
                  <textarea
                    rows={5}
                    value={noVideoTopic}
                    onChange={(e) => setNoVideoTopic(e.target.value)}
                    placeholder="Contoh: Jualan kue nastar premium buatan rumah, dipanggang tiap pesanan, toples kaca rapat, sampainya tetap utuh..."
                    className="w-full rounded-xl border border-white/10 bg-[#0b0b0e] p-3 text-xs leading-relaxed text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/8 bg-[#0b0b0e] p-3 text-xs">
                  <span className="font-bold text-zinc-200">Target Durasi</span>
                  <select
                    value={noVideoDuration}
                    onChange={(e) => setNoVideoDuration(Number(e.target.value))}
                    className="rounded-lg border border-white/10 bg-[#131318] px-2.5 py-1 text-xs text-white"
                  >
                    <option value={10}>10 detik (Hook Cepat)</option>
                    <option value={15}>15 detik (Reels / TikTok)</option>
                    <option value={25}>25 detik (Explainer)</option>
                  </select>
                </div>

                <button
                  type="button"
                  disabled={isProcessingAI}
                  onClick={runAutoMotionNoVideo}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-gradient py-3.5 text-sm font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
                >
                  {isProcessingAI ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> {processingStage}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Buat Motion Graphics ({CREDIT_COSTS.direct} kr)
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MOTION (Teks Raksasa, Latar Blur, Posisi Orang) */}
        {activeTab === "motion" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-300">
                Teks Raksasa ({timeline.giantTexts.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  addGiantText({
                    id: `gt-${Date.now()}`,
                    text: "BARU",
                    smallLabel: "HIGHLIGHT",
                    start: Number(currentTime.toFixed(1)),
                    end: Number(Math.min(timeline.duration, currentTime + 2.2).toFixed(1)),
                    behindSubject: true,
                    yOffset: -0.2,
                    xOffset: 0,
                    scale: 1.15,
                    sfx: "hit",
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-2.5 py-1 text-[11px] font-bold text-orange-300 hover:bg-orange-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Teks
              </button>
            </div>

            {timeline.giantTexts.length === 0 ? (
              <p className="rounded-xl border border-white/8 bg-[#0b0b0e] p-4 text-center text-xs text-zinc-500">
                Belum ada teks raksasa. Klik &ldquo;Tambah Teks&rdquo; atau jalankan AI Director.
              </p>
            ) : (
              <div className="space-y-3">
                {timeline.giantTexts.map((gt) => (
                  <div
                    key={gt.id}
                    className="space-y-2.5 rounded-xl border border-white/8 bg-[#0b0b0e] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={gt.text}
                        onChange={(e) => updateGiantText(gt.id, { text: e.target.value })}
                        className="flex-1 rounded-lg border border-white/10 bg-[#131318] px-2.5 py-1.5 font-extrabold uppercase text-white outline-none focus:border-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeGiantText(gt.id)}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={gt.smallLabel || ""}
                        placeholder="Label kecil (opsional)"
                        onChange={(e) =>
                          updateGiantText(gt.id, { smallLabel: e.target.value })
                        }
                        className="rounded-lg border border-white/10 bg-[#131318] px-2 py-1 text-[11px] text-zinc-200"
                      />
                      <label className="flex items-center justify-between rounded-lg border border-white/10 bg-[#131318] px-2 py-1 text-[11px] text-zinc-200">
                        <span>Di belakang kepala</span>
                        <input
                          type="checkbox"
                          checked={gt.behindSubject}
                          onChange={(e) =>
                            updateGiantText(gt.id, { behindSubject: e.target.checked })
                          }
                          className="accent-orange-500"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
                      <label>
                        Mulai (dtk)
                        <input
                          type="number"
                          step={0.1}
                          value={gt.start}
                          onChange={(e) =>
                            updateGiantText(gt.id, { start: Number(e.target.value) })
                          }
                          className="mt-1 w-full rounded border border-white/10 bg-[#131318] px-2 py-1 text-white"
                        />
                      </label>
                      <label>
                        Selesai (dtk)
                        <input
                          type="number"
                          step={0.1}
                          value={gt.end}
                          onChange={(e) =>
                            updateGiantText(gt.id, { end: Number(e.target.value) })
                          }
                          className="mt-1 w-full rounded border border-white/10 bg-[#131318] px-2 py-1 text-white"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Portrait Blur & Person Position */}
            <div className="space-y-2.5 rounded-xl border border-white/8 bg-[#0b0b0e] p-3 text-xs">
              <p className="font-bold text-zinc-200">Efek Cepat di Playhead ({currentTime.toFixed(1)}s)</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateTimeline((prev) => ({
                      ...prev,
                      backgrounds: [
                        ...prev.backgrounds,
                        {
                          id: `bg-${Date.now()}`,
                          start: Number(currentTime.toFixed(1)),
                          end: Number(Math.min(prev.duration, currentTime + 2.5).toFixed(1)),
                          type: "portrait-blur",
                          intensity: 0.85,
                        },
                      ],
                    }))
                  }
                  className="rounded-lg border border-violet-500/30 bg-violet-500/15 py-2 text-[11px] font-bold text-violet-200 hover:bg-violet-500/25"
                >
                  + Latar Blur Portrait
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateTimeline((prev) => ({
                      ...prev,
                      personPositions: [
                        ...prev.personPositions,
                        {
                          id: `pp-${Date.now()}`,
                          start: Number(currentTime.toFixed(1)),
                          end: Number(Math.min(prev.duration, currentTime + 2.5).toFixed(1)),
                          position: "right",
                        },
                      ],
                    }))
                  }
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 py-2 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                >
                  + Geser Orang ke Kanan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CAPTION */}
        {activeTab === "caption" && (
          <div className="space-y-4 text-xs">
            <div className="space-y-3 rounded-xl border border-white/8 bg-[#0b0b0e] p-3.5">
              <label className="flex items-center justify-between font-bold text-zinc-200">
                <span>Tampilkan Caption Karaoke</span>
                <input
                  type="checkbox"
                  checked={timeline.captionSettings.enabled}
                  onChange={(e) =>
                    updateTimeline((prev) => ({
                      ...prev,
                      captionSettings: {
                        ...prev.captionSettings,
                        enabled: e.target.checked,
                      },
                    }))
                  }
                  className="h-4 w-4 accent-orange-500"
                />
              </label>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                  <span>Posisi Vertikal</span>
                  <span>{Math.round(timeline.captionSettings.yPosition * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.18}
                  max={0.88}
                  step={0.01}
                  value={timeline.captionSettings.yPosition}
                  onChange={(e) =>
                    updateTimeline(
                      (prev) => ({
                        ...prev,
                        captionSettings: {
                          ...prev.captionSettings,
                          yPosition: Number(e.target.value),
                        },
                      }),
                      false
                    )
                  }
                  className="w-full accent-orange-500"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                  <span>Ukuran Huruf</span>
                  <span>{Math.round(timeline.captionSettings.fontSize * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.45}
                  step={0.05}
                  value={timeline.captionSettings.fontSize}
                  onChange={(e) =>
                    updateTimeline(
                      (prev) => ({
                        ...prev,
                        captionSettings: {
                          ...prev.captionSettings,
                          fontSize: Number(e.target.value),
                        },
                      }),
                      false
                    )
                  }
                  className="w-full accent-orange-500"
                />
              </div>
            </div>

            <div>
              <p className="mb-2 font-bold text-zinc-300">
                Edit Kata Transkrip ({timeline.words.length} kata)
              </p>
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/8 bg-[#0b0b0e] p-3">
                {timeline.words.length === 0 ? (
                  <span className="text-zinc-500">Belum ada transkrip kata.</span>
                ) : (
                  timeline.words.map((w) => (
                    <input
                      key={w.id}
                      type="text"
                      value={w.text}
                      onChange={(e) =>
                        updateTimeline((prev) => ({
                          ...prev,
                          words: prev.words.map((item) =>
                            item.id === w.id ? { ...item, text: e.target.value } : item
                          ),
                        }))
                      }
                      style={{ width: `${Math.max(4, w.text.length + 2)}ch` }}
                      className="rounded-md border border-white/10 bg-[#131318] px-1.5 py-1 text-center text-[11px] text-zinc-100 focus:border-orange-500 focus:outline-none"
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: POTONG (Auto-Cut Jeda & Filler) */}
        {activeTab === "potong" && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-white/8 bg-[#0b0b0e] p-3.5">
              <p className="font-bold text-zinc-200">Potong Jeda Diam & &ldquo;eee&rdquo;</p>
              <p className="mt-1 text-[11px] text-zinc-400">
                Segmen yang aktif akan otomatis dilewati saat preview maupun saat render MP4.
              </p>
            </div>

            {timeline.cuts.length === 0 ? (
              <p className="rounded-xl border border-white/8 bg-[#0b0b0e] p-4 text-center text-zinc-500">
                Tidak ada jeda panjang atau filler terdeteksi.
              </p>
            ) : (
              timeline.cuts.map((c) => (
                <label
                  key={c.id}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-white/8 bg-[#0b0b0e] p-3"
                >
                  <div>
                    <span className="font-bold text-white">
                      {c.reason === "filler" ? "Filler ('eee/emm')" : "Jeda Diam"}
                    </span>
                    <p className="font-mono text-[11px] text-zinc-400">
                      {c.start.toFixed(2)}s → {c.end.toFixed(2)}s
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={c.enabled}
                    onChange={(e) =>
                      updateTimeline((prev) => ({
                        ...prev,
                        cuts: prev.cuts.map((item) =>
                          item.id === c.id ? { ...item, enabled: e.target.checked } : item
                        ),
                      }))
                    }
                    className="h-4 w-4 accent-orange-500"
                  />
                </label>
              ))
            )}
          </div>
        )}

        {/* TAB 5: GAYA (99 Filterable Commercial Presets) */}
        {activeTab === "gaya" && (
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-zinc-700 dark:text-zinc-200">
                  99 Gaya Video ({filteredStudioStyles.length} tampil)
                </span>
                <span className="font-mono text-[10px] text-rose-500">
                  Klik untuk ganti
                </span>
              </div>
              <input
                type="text"
                value={styleSearch}
                onChange={(e) => setStyleSearch(e.target.value)}
                placeholder="Cari gaya (misal: Parfum, Pedas, Viral, SaaS)..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-rose-500 dark:border-white/10 dark:bg-[#09090b] dark:text-white"
              />
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {STYLE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStyleCategory(cat)}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
                      styleCategory === cat
                        ? "border-rose-500 bg-red-gradient text-white"
                        : "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-white/10 dark:bg-[#09090b] dark:text-zinc-400"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid max-h-[390px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {filteredStudioStyles.map((style) => {
                const selected = timeline.styleId === style.id;
                const locked = style.isPro && account.plan === "free";
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => handleSelectStyle(style.id, style.isPro)}
                    className={`overflow-hidden rounded-2xl border text-left transition ${
                      selected
                        ? "border-rose-500 ring-2 ring-rose-500/30"
                        : "border-zinc-200 hover:border-rose-500/40 dark:border-white/10 dark:hover:border-white/25"
                    }`}
                  >
                    <div
                      className="flex h-16 flex-col justify-between p-2.5"
                      style={{ background: style.previewGradient }}
                    >
                      <span className="w-fit rounded bg-black/50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        {locked ? (
                          <span className="inline-flex items-center gap-1 text-rose-300">
                            <Lock className="h-2.5 w-2.5" /> LIFETIME
                          </span>
                        ) : selected ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <Check className="h-2.5 w-2.5" /> AKTIF
                          </span>
                        ) : (
                          "SIAP"
                        )}
                      </span>
                      <p
                        className="truncate text-sm font-extrabold"
                        style={{
                          fontFamily: style.giantFontFamily,
                          color: style.accentColor,
                        }}
                      >
                        {style.name}
                      </p>
                    </div>
                    <div className="bg-zinc-50 p-2 dark:bg-[#09090b]">
                      <p className="truncate text-[10px] text-zinc-500 dark:text-zinc-400">
                        {style.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {account.plan === "free" && (
              <Link
                href="/login"
                className="block rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-center text-xs font-bold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
              >
                Buka semua 99 gaya video (Rp 99rb Lifetime) → Aktivasi Lisensi
              </Link>
            )}
          </div>
        )}

        {/* TAB 6: B-ROLL AI */}
        {activeTab === "broll" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <p className="font-bold text-zinc-200">Aset B-Roll ({timeline.brolls.length})</p>
              <button
                type="button"
                onClick={() =>
                  updateTimeline((prev) => ({
                    ...prev,
                    brolls: [
                      ...prev.brolls,
                      {
                        id: `br-${Date.now()}`,
                        title: "B-Roll Baru",
                        prompt:
                          "Commercial studio product close-up, warm softbox lighting, shallow depth of field, 8k",
                        start: Number(currentTime.toFixed(1)),
                        end: Number(Math.min(prev.duration, currentTime + 2.2).toFixed(1)),
                        placement: "behind-subject",
                        status: "idle",
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-2.5 py-1 text-[11px] font-bold text-sky-300 hover:bg-sky-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah B-Roll
              </button>
            </div>

            {timeline.brolls.length === 0 ? (
              <p className="rounded-xl border border-white/8 bg-[#0b0b0e] p-4 text-center text-zinc-500">
                Belum ada slot B-roll. Tambah manual atau jalankan AI Director.
              </p>
            ) : (
              timeline.brolls.map((br) => (
                <div
                  key={br.id}
                  className="space-y-2.5 rounded-xl border border-white/8 bg-[#0b0b0e] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{br.title}</span>
                    <select
                      value={br.placement}
                      onChange={(e) =>
                        updateBRoll(br.id, {
                          placement: e.target.value as BRollEvent["placement"],
                        })
                      }
                      className="rounded-lg border border-white/10 bg-[#131318] px-2 py-1 text-[11px] text-zinc-200"
                    >
                      <option value="behind-subject">Di belakang orang</option>
                      <option value="fullscreen">Layar penuh</option>
                    </select>
                  </div>

                  <textarea
                    rows={2}
                    value={br.prompt}
                    onChange={(e) => updateBRoll(br.id, { prompt: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-[#131318] p-2 text-[11px] text-zinc-300"
                  />

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={br.status === "generating"}
                      onClick={() => handleGenerateBRoll(br)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-500 py-2 text-[11px] font-extrabold text-white hover:bg-sky-400 disabled:opacity-50"
                    >
                      {br.status === "generating" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      Buat Gambar AI ({CREDIT_COSTS.broll} kr)
                    </button>

                    <label className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-bold text-zinc-200 hover:bg-white/10">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = URL.createObjectURL(f);
                          onRegisterBRollImage(br.id, url);
                          updateBRoll(br.id, { imageUrl: url, status: "ready" });
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
