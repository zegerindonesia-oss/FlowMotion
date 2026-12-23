"use client";

import { Muxer, ArrayBufferTarget } from "mp4-muxer";
import { getResolutionForAspect, renderFrameToCanvas } from "./compositor";
import { extractPersonCutout } from "./segmentation";
import { FlowMotionTimeline } from "./timeline.types";

export interface ExportProgress {
  stage: "preparing" | "rendering" | "finalizing" | "done";
  percent: number;
  currentFrame: number;
  totalFrames: number;
  etaSeconds: number;
}

export interface ExportOptions {
  timeline: FlowMotionTimeline;
  videoEl?: HTMLVideoElement | null;
  brollImages: Map<string, HTMLImageElement>;
  resolution?: "720p" | "1080p";
  fps?: number;
  useSegmentation?: boolean;
  showWatermark?: boolean;
  onProgress?: (p: ExportProgress) => void;
  signal?: AbortSignal;
}

function seekVideo(video: HTMLVideoElement, time: number): Promise<void> {
  if (
    video.readyState < 1 ||
    !Number.isFinite(video.duration) ||
    video.duration <= 0 ||
    !Number.isFinite(time)
  ) {
    return Promise.resolve();
  }
  const safeTime = Math.min(
    Math.max(0, time),
    Math.max(0, video.duration - 0.02)
  );
  if (Math.abs(video.currentTime - safeTime) < 0.005) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const onSeeked = () => {
      video.removeEventListener("seeked", onSeeked);
      resolve();
    };
    video.addEventListener("seeked", onSeeked, { once: true });
    video.currentTime = safeTime;
  });
}

/**
 * 100% Client-Side MP4 Exporter menggunakan WebCodecs + mp4-muxer.
 * Gratis tanpa biaya GPU server, dengan Screen Wake Lock agar layar HP tidak mati.
 */
export async function exportTimelineToMp4(opts: ExportOptions): Promise<Blob> {
  const {
    timeline,
    videoEl,
    brollImages,
    resolution = "1080p",
    fps = 30,
    useSegmentation = true,
    showWatermark = false,
    onProgress,
    signal,
  } = opts;

  const scale = resolution === "720p" ? 720 / 1080 : 1;
  const { width: rawW, height: rawH } = getResolutionForAspect(
    timeline.aspectRatio,
    scale
  );
  // H.264 requires even width/height
  const width = rawW % 2 === 0 ? rawW : rawW - 1;
  const height = rawH % 2 === 0 ? rawH : rawH - 1;

  // Keep mobile screen awake during client-side render
  let wakeLock: { release: () => Promise<void> } | null = null;
  try {
    const nav = navigator as unknown as {
      wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> };
    };
    if (nav.wakeLock) {
      wakeLock = await nav.wakeLock.request("screen");
    }
  } catch {
    // ignore wake lock permission error
  }

  const duration = Math.max(1, timeline.duration);
  const totalFrames = Math.ceil(duration * fps);
  const startedAt = performance.now();

  onProgress?.({
    stage: "preparing",
    percent: 0,
    currentFrame: 0,
    totalFrames,
    etaSeconds: Math.ceil(duration * 2),
  });

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context tidak tersedia.");

  const cutoutCanvas = document.createElement("canvas");
  const hasWebCodecs = typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined";

  try {
    if (!hasWebCodecs) {
      throw new Error(
        "Browser ini belum mendukung WebCodecs MP4 Encoder. Gunakan Chrome, Edge, atau Safari versi terbaru."
      );
    }

    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: {
        codec: "avc",
        width,
        height,
      },
      fastStart: "in-memory",
    });

    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (err) => console.error("[WebCodecs VideoEncoder]", err),
    });

    videoEncoder.configure({
      codec: "avc1.4d002a", // H.264 Main Profile Level 4.2 (kompatibel HP/IG/TikTok)
      width,
      height,
      bitrate: resolution === "1080p" ? 6_000_000 : 3_500_000,
      framerate: fps,
    });

    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
      if (signal?.aborted) {
        videoEncoder.close();
        throw new Error("Render dibatalkan oleh pengguna.");
      }

      const time = frameIdx / fps;

      // Skip cut segments if auto-cut is enabled
      const isCut = timeline.cuts.some(
        (c) => c.enabled && time >= c.start && time <= c.end
      );
      if (isCut) continue;

      if (timeline.mode === "talking_head" && videoEl) {
        await seekVideo(videoEl, time);
      }

      // Only run person segmentation on frames where behind-head/blur/reposition is active!
      let activeCutout: HTMLCanvasElement | null = null;
      if (useSegmentation && timeline.mode === "talking_head" && videoEl) {
        const needsSeg =
          timeline.giantTexts.some(
            (g) => g.behindSubject && time >= g.start && time <= g.end
          ) ||
          timeline.backgrounds.some((b) => time >= b.start && time <= b.end) ||
          timeline.personPositions.some((p) => time >= p.start && time <= p.end) ||
          timeline.brolls.some(
            (b) => b.placement === "behind-subject" && time >= b.start && time <= b.end
          );

        if (needsSeg) {
          const ok = await extractPersonCutout(videoEl, cutoutCanvas, width, height);
          if (ok) activeCutout = cutoutCanvas;
        }
      }

      renderFrameToCanvas({
        ctx,
        width,
        height,
        time,
        timeline,
        videoEl,
        personCutoutCanvas: activeCutout,
        brollImages,
        showWatermark,
      });

      const timestampUs = Math.round((frameIdx / fps) * 1_000_000);
      const frame = new VideoFrame(canvas, { timestamp: timestampUs });
      videoEncoder.encode(frame, { keyFrame: frameIdx % (fps * 2) === 0 });
      frame.close();

      // Throttle encoder queue to keep memory safe on mobile
      if (videoEncoder.encodeQueueSize > 8) {
        await videoEncoder.flush();
      }

      const elapsed = (performance.now() - startedAt) / 1000;
      const avgPerFrame = elapsed / (frameIdx + 1);
      const remaining = Math.ceil(avgPerFrame * (totalFrames - frameIdx - 1));

      if (frameIdx % 3 === 0 || frameIdx === totalFrames - 1) {
        onProgress?.({
          stage: "rendering",
          percent: Math.min(96, Math.round(((frameIdx + 1) / totalFrames) * 95)),
          currentFrame: frameIdx + 1,
          totalFrames,
          etaSeconds: remaining,
        });
      }
    }

    onProgress?.({
      stage: "finalizing",
      percent: 98,
      currentFrame: totalFrames,
      totalFrames,
      etaSeconds: 1,
    });

    await videoEncoder.flush();
    videoEncoder.close();
    muxer.finalize();

    const { buffer } = target;
    onProgress?.({
      stage: "done",
      percent: 100,
      currentFrame: totalFrames,
      totalFrames,
      etaSeconds: 0,
    });

    return new Blob([buffer], { type: "video/mp4" });
  } finally {
    await wakeLock?.release().catch(() => {});
  }
}
