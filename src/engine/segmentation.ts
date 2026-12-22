"use client";

import type { ImageSegmenter } from "@mediapipe/tasks-vision";

let segmenterPromise: Promise<ImageSegmenter | null> | null = null;
let segmenterFailed = false;

/**
 * Lazy-load MediaPipe Selfie Segmenter di browser (WebGL/WASM).
 * Menghasilkan alpha mask pembicara untuk efek:
 * - Teks Raksasa di Belakang Kepala
 * - Latar Blur (Portrait)
 * - B-Roll di Belakang Orang
 * - Posisi Orang (Geser kiri/kanan, mengecil di bawah)
 */
export async function getPersonSegmenter(): Promise<ImageSegmenter | null> {
  if (segmenterFailed || typeof window === "undefined") return null;
  if (segmenterPromise) return segmenterPromise;

  segmenterPromise = (async () => {
    try {
      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm"
      );

      const segmenter = await vision.ImageSegmenter.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite",
          delegate: "GPU",
        },
        runningMode: "IMAGE",
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });

      return segmenter;
    } catch (err) {
      console.warn("[FlowMotion Segmentation] Unavailable, falling back:", err);
      segmenterFailed = true;
      return null;
    }
  })();

  return segmenterPromise;
}

/**
 * Membuat cutout pembicara (background transparan) ke targetCanvas.
 * Mengembalikan true jika segmentasi berhasil.
 */
export async function extractPersonCutout(
  source: HTMLVideoElement | HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  width: number,
  height: number
): Promise<boolean> {
  const segmenter = await getPersonSegmenter();
  if (!segmenter) return false;

  // Downscale input for fast, smooth real-time masking (256px width)
  const maskW = 256;
  const maskH = Math.max(144, Math.round((height / width) * maskW));

  const tempIn = document.createElement("canvas");
  tempIn.width = maskW;
  tempIn.height = maskH;
  const inCtx = tempIn.getContext("2d");
  if (!inCtx) return false;
  inCtx.drawImage(source, 0, 0, maskW, maskH);

  const result = segmenter.segment(tempIn);
  const confidenceMask = result.confidenceMasks?.[0];
  if (!confidenceMask) return false;

  const maskData = confidenceMask.getAsFloat32Array();
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = maskW;
  maskCanvas.height = maskH;
  const maskCtx = maskCanvas.getContext("2d");
  if (!maskCtx) return false;

  const imgData = maskCtx.createImageData(maskW, maskH);
  const px = imgData.data;
  for (let i = 0; i < maskData.length; i++) {
    // Soft feathering around person edge for clean cinema-grade cutout
    const c = maskData[i];
    const alpha = c > 0.55 ? 255 : c < 0.25 ? 0 : Math.round(((c - 0.25) / 0.3) * 255);
    const p = i * 4;
    px[p] = 255;
    px[p + 1] = 255;
    px[p + 2] = 255;
    px[p + 3] = alpha;
  }
  maskCtx.putImageData(imgData, 0, 0);
  confidenceMask.close();
  result.close();

  targetCanvas.width = width;
  targetCanvas.height = height;
  const outCtx = targetCanvas.getContext("2d");
  if (!outCtx) return false;

  outCtx.clearRect(0, 0, width, height);
  outCtx.drawImage(source, 0, 0, width, height);
  outCtx.globalCompositeOperation = "destination-in";
  outCtx.filter = "blur(2px)";
  outCtx.drawImage(maskCanvas, 0, 0, width, height);
  outCtx.filter = "none";
  outCtx.globalCompositeOperation = "source-over";

  return true;
}
