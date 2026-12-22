"use client";

import { useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Film, Loader2, X } from "lucide-react";
import { exportTimelineToMp4, ExportProgress } from "@/engine/mp4-exporter";
import { useStudioStore } from "@/store/studio.store";

interface RenderModalProps {
  open: boolean;
  onClose: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  brollImagesRef: React.MutableRefObject<Map<string, HTMLImageElement>>;
}

export function RenderModal({
  open,
  onClose,
  videoRef,
  brollImagesRef,
}: RenderModalProps) {
  const { account, timeline, segmentationEnabled, setIsPlaying } = useStudioStore();
  const [resolution, setResolution] = useState<"1080p" | "720p">("1080p");
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputSizeMb, setOutputSizeMb] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  if (!open) return null;

  async function startRender() {
    setIsPlaying(false);
    setRendering(true);
    setErrorMsg(null);
    if (outputUrl) {
      URL.revokeObjectURL(outputUrl);
      setOutputUrl(null);
    }

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const blob = await exportTimelineToMp4({
        timeline,
        videoEl: videoRef.current,
        brollImages: brollImagesRef.current,
        resolution,
        fps: 30,
        useSegmentation: segmentationEnabled,
        showWatermark: account.plan === "free",
        onProgress: (p) => setProgress(p),
        signal: controller.signal,
      });

      const url = URL.createObjectURL(blob);
      setOutputUrl(url);
      setOutputSizeMb((blob.size / (1024 * 1024)).toFixed(1));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal merender MP4.");
    } finally {
      setRendering(false);
    }
  }

  function cancelRender() {
    abortRef.current?.abort();
    setRendering(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 text-zinc-950 shadow-2xl dark:border-white/12 dark:bg-[#111114] dark:text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-rose-500" />
            <h2 className="text-lg font-extrabold tracking-tight">
              Render Video MP4
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (rendering) cancelRender();
              onClose();
            }}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!rendering && !outputUrl && (
          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-zinc-300">
                Resolusi Output
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setResolution("1080p")}
                  className={`rounded-xl border p-3 text-left transition ${
                    resolution === "1080p"
                      ? "border-orange-500 bg-orange-500/15"
                      : "border-white/10 bg-[#0b0b0e]"
                  }`}
                >
                  <p className="text-sm font-extrabold text-white">1080p HD</p>
                  <p className="text-[11px] text-zinc-400">Tajam untuk Reels/TikTok</p>
                </button>
                <button
                  type="button"
                  onClick={() => setResolution("720p")}
                  className={`rounded-xl border p-3 text-left transition ${
                    resolution === "720p"
                      ? "border-orange-500 bg-orange-500/15"
                      : "border-white/10 bg-[#0b0b0e]"
                  }`}
                >
                  <p className="text-sm font-extrabold text-white">720p Cepat</p>
                  <p className="text-[11px] text-zinc-400">Ukuran kecil & lebih cepat</p>
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-[11px] text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Render berjalan langsung di browser perangkat kamu (tanpa biaya server).{" "}
                <strong>Jangan kunci layar atau pindah tab</strong> sampai selesai.
              </span>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={startRender}
              className="w-full rounded-xl bg-red-gradient py-3.5 text-sm font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              Mulai Render {resolution} (30 fps)
            </button>
          </div>
        )}

        {rendering && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-2 text-orange-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                {progress?.stage === "preparing"
                  ? "1/3 Mempersiapkan..."
                  : progress?.stage === "finalizing"
                    ? "3/3 Menyelesaikan file MP4..."
                    : `2/3 Merender frame (${progress?.currentFrame || 0}/${progress?.totalFrames || 0})`}
              </span>
              <span className="font-mono text-white">{progress?.percent || 0}%</span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-[#0b0b0e]">
              <div
                style={{ width: `${progress?.percent || 4}%` }}
                className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-200"
              />
            </div>

            <p className="text-center text-[11px] text-zinc-400">
              Estimasi sisa ±{progress?.etaSeconds ?? 15} detik • Jangan tutup halaman ini
            </p>

            <button
              type="button"
              onClick={cancelRender}
              className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold text-zinc-300 hover:bg-white/10"
            >
              Batalkan Render
            </button>
          </div>
        )}

        {outputUrl && !rendering && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Video siap diunduh! ({outputSizeMb} MB • MP4 {resolution})</span>
            </div>

            <video
              src={outputUrl}
              controls
              playsInline
              className="mx-auto max-h-64 rounded-xl border border-white/10 bg-black"
            />

            <a
              href={outputUrl}
              download={`flowmotion-${timeline.styleId}-${resolution}.mp4`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-gradient py-3.5 text-sm font-extrabold text-white shadow-lg shadow-rose-600/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              Unduh MP4 ({outputSizeMb} MB)
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
