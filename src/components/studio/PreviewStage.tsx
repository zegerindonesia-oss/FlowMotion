"use client";

import { useEffect, useRef } from "react";
import { Pause, Play, RotateCcw, Sparkles, UserCheck } from "lucide-react";
import { getResolutionForAspect, renderFrameToCanvas } from "@/engine/compositor";
import { extractPersonCutout } from "@/engine/segmentation";
import { getStylePreset } from "@/engine/styles.presets";
import { useStudioStore } from "@/store/studio.store";

interface PreviewStageProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  brollImagesRef: React.MutableRefObject<Map<string, HTMLImageElement>>;
}

export function PreviewStage({ videoRef, brollImagesRef }: PreviewStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cutoutCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const segBusyRef = useRef(false);
  const lastSegTimeRef = useRef(-1);

  const {
    account,
    timeline,
    videoUrl,
    currentTime,
    isPlaying,
    setCurrentTime,
    setIsPlaying,
    segmentationEnabled,
    setSegmentationEnabled,
  } = useStudioStore();

  const preset = getStylePreset(timeline.styleId);

  // Sync hidden video element safely when user scrubs while paused
  useEffect(() => {
    const vid = videoRef.current;
    if (
      !vid ||
      !videoUrl ||
      isPlaying ||
      timeline.mode !== "talking_head" ||
      vid.readyState < 1 ||
      !Number.isFinite(vid.duration) ||
      vid.duration <= 0 ||
      !Number.isFinite(currentTime)
    ) {
      return;
    }
    const safeTarget = Math.min(
      Math.max(0, currentTime),
      Math.max(0, vid.duration - 0.05)
    );
    if (Number.isFinite(safeTarget) && Math.abs(vid.currentTime - safeTarget) > 0.06) {
      try {
        vid.currentTime = safeTarget;
      } catch {
        // ignore seek before ready
      }
    }
  }, [currentTime, isPlaying, timeline.mode, videoRef, videoUrl]);

  // Playback loop (works for BOTH talking_head video and no_video motion graphics!)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      const state = useStudioStore.getState();
      const vid = videoRef.current;
      let t = state.currentTime;

      if (state.isPlaying) {
        if (
          state.timeline.mode === "talking_head" &&
          vid &&
          state.videoUrl &&
          vid.readyState >= 1 &&
          Number.isFinite(vid.duration) &&
          vid.duration > 0
        ) {
          if (vid.paused) {
            vid.play().catch(() => {});
          }
          t = Number.isFinite(vid.currentTime) ? vid.currentTime : 0;
          // Auto-skip enabled cut segments during playback!
          const activeCut = state.timeline.cuts.find(
            (c) => c.enabled && t >= c.start && t < c.end
          );
          if (activeCut && Number.isFinite(activeCut.end)) {
            const jumpTo = Math.min(activeCut.end + 0.02, Math.max(0, vid.duration - 0.05));
            if (Number.isFinite(jumpTo)) {
              vid.currentTime = jumpTo;
              t = jumpTo;
            }
          }
          if (vid.ended || t >= state.timeline.duration) {
            vid.pause();
            vid.currentTime = 0;
            state.setIsPlaying(false);
            state.setCurrentTime(0);
            t = 0;
          } else {
            state.setCurrentTime(t);
          }
        } else {
          t = t + dt;
          if (t >= state.timeline.duration) {
            state.setIsPlaying(false);
            state.setCurrentTime(0);
            t = 0;
          } else {
            state.setCurrentTime(t);
          }
        }
      } else if (vid && !vid.paused) {
        vid.pause();
      }

      // Draw frame to preview canvas (540x960 preview resolution for silky 60fps)
      const canvas = canvasRef.current;
      if (canvas) {
        const { width, height } = getResolutionForAspect(
          state.timeline.aspectRatio,
          0.5
        );
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          // Trigger async person segmentation when needed (throttled ~12fps in live preview)
          const needsSeg =
            state.segmentationEnabled &&
            state.timeline.mode === "talking_head" &&
            vid &&
            vid.readyState >= 2 &&
            (state.timeline.giantTexts.some(
              (g) => g.behindSubject && t >= g.start && t <= g.end
            ) ||
              state.timeline.backgrounds.some((b) => t >= b.start && t <= b.end) ||
              state.timeline.personPositions.some((p) => t >= p.start && t <= p.end) ||
              state.timeline.brolls.some(
                (b) => b.placement === "behind-subject" && t >= b.start && t <= b.end
              ));

          if (
            needsSeg &&
            vid &&
            !segBusyRef.current &&
            Math.abs(now - lastSegTimeRef.current) > 85
          ) {
            segBusyRef.current = true;
            lastSegTimeRef.current = now;
            if (!cutoutCanvasRef.current) {
              cutoutCanvasRef.current = document.createElement("canvas");
            }
            extractPersonCutout(vid, cutoutCanvasRef.current, width, height)
              .catch(() => {})
              .finally(() => {
                segBusyRef.current = false;
              });
          }

          try {
            renderFrameToCanvas({
              ctx,
              width,
              height,
              time: t,
              timeline: state.timeline,
              videoEl: vid,
              personCutoutCanvas: needsSeg ? cutoutCanvasRef.current : null,
              brollImages: brollImagesRef.current,
              showWatermark: state.account.plan === "free",
            });
          } catch {
            // keep animation loop alive even if browser canvas throws
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [brollImagesRef, videoRef]);

  function togglePlay() {
    if (timeline.mode === "talking_head" && videoRef.current && videoUrl) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        if (
          currentTime >= timeline.duration - 0.1 &&
          videoRef.current.readyState >= 1
        ) {
          videoRef.current.currentTime = 0;
          setCurrentTime(0);
        }
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    } else {
      if (currentTime >= timeline.duration - 0.1) setCurrentTime(0);
      setIsPlaying(!isPlaying);
    }
  }

  return (
    <div className="flex flex-col items-center">
      {/* Stage Status Bar */}
      <div className="mb-2.5 flex w-full max-w-[340px] items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-200">
          <Sparkles className="h-3.5 w-3.5 text-rose-500" />
          {preset.name}
        </span>
        <button
          type="button"
          onClick={() => setSegmentationEnabled(!segmentationEnabled)}
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition ${
            segmentationEnabled
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : "border-zinc-200 bg-zinc-100 text-zinc-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400"
          }`}
          title="Aktifkan/Matikan segmentasi pembicara (Teks di belakang kepala & Latar blur)"
        >
          <UserCheck className="h-3 w-3" />
          Mask Orang: {segmentationEnabled ? "ON" : "OFF"}
        </button>
      </div>

      {/* Offscreen source video element (avoid display:none so browser decodes frames immediately) */}
      <video
        ref={videoRef}
        src={videoUrl || undefined}
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          const w = v.videoWidth || 1080;
          const h = v.videoHeight || 1920;
          const dur =
            Number.isFinite(v.duration) && v.duration > 0 ? Math.max(1, v.duration) : 10;
          const detectedAspect =
            w > h * 1.15 ? "16:9" : Math.abs(w - h) < 120 ? "1:1" : "9:16";
          const st = useStudioStore.getState();
          st.updateTimeline(
            (prev) => ({
              ...prev,
              aspectRatio: detectedAspect,
              duration: dur,
            }),
            false
          );
          if (v.readyState >= 1 && v.currentTime === 0 && dur > 0.1) {
            try {
              v.currentTime = 0.05;
            } catch {
              // ignore
            }
          }
        }}
        className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px opacity-0"
      />

      {/* Canvas Preview Container */}
      <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-black shadow-2xl shadow-black/70">
        <canvas
          ref={canvasRef}
          onClick={togglePlay}
          className={`cursor-pointer bg-[#0e0e13] object-contain ${
            timeline.aspectRatio === "16:9"
              ? "w-full max-w-[560px] aspect-video"
              : timeline.aspectRatio === "1:1"
                ? "w-[320px] sm:w-[360px] aspect-square"
                : "h-[430px] sm:h-[490px] aspect-[9/16]"
          }`}
        />

        {timeline.mode === "talking_head" && !videoUrl && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-6 text-center">
            <p className="text-sm font-bold text-white">Belum ada video mentah</p>
            <p className="mt-1 text-xs text-zinc-400">
              Upload video di panel kanan (Tab AI) atau pindah ke mode{" "}
              <span className="text-orange-400">Tanpa Video Orang</span>.
            </p>
          </div>
        )}
      </div>

      {/* Transport Controls */}
      <div className="mt-3 flex w-full max-w-[340px] items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-3.5 py-2 shadow-sm dark:border-white/8 dark:bg-[#111114]">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-gradient text-white shadow-sm transition hover:brightness-110 active:scale-95"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-white" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 fill-white" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setCurrentTime(0);
            if (
              videoRef.current &&
              videoRef.current.readyState >= 1 &&
              Number.isFinite(videoRef.current.duration)
            ) {
              videoRef.current.currentTime = 0;
            }
          }}
          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
          title="Ulang dari awal"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <input
          type="range"
          min={0}
          max={Math.max(0.1, timeline.duration)}
          step={0.05}
          value={Math.min(currentTime, timeline.duration)}
          onChange={(e) => setCurrentTime(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer accent-rose-600"
        />

        <span className="shrink-0 font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
          {currentTime.toFixed(1)}s / {timeline.duration.toFixed(1)}s
        </span>
      </div>

      {account.plan === "free" && (
        <p className="mt-2 text-[10px] text-zinc-500">
          Mode Gratis menampilkan watermark kecil. Aktifkan Lisensi Pro untuk menghapusnya.
        </p>
      )}
    </div>
  );
}
