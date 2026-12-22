"use client";

import { getStylePreset } from "./styles.presets";
import {
  AspectRatio,
  FlowMotionTimeline,
  GiantTextEvent,
  StylePreset,
  WordToken,
} from "./timeline.types";

export interface RenderFrameOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  timeline: FlowMotionTimeline;
  videoEl?: HTMLVideoElement | null;
  personCutoutCanvas?: HTMLCanvasElement | null;
  brollImages?: Map<string, HTMLImageElement>;
  showWatermark?: boolean;
}

export function getResolutionForAspect(
  aspect: AspectRatio,
  scale = 1
): { width: number; height: number } {
  if (aspect === "16:9") {
    return { width: Math.round(1920 * scale), height: Math.round(1080 * scale) };
  }
  if (aspect === "1:1") {
    return { width: Math.round(1080 * scale), height: Math.round(1080 * scale) };
  }
  return { width: Math.round(1080 * scale), height: Math.round(1920 * scale) };
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
  dstX: number,
  dstY: number,
  dstW: number,
  dstH: number
) {
  const srcW =
    source instanceof HTMLVideoElement
      ? source.videoWidth
      : source instanceof HTMLImageElement
        ? source.naturalWidth
        : source.width;
  const srcH =
    source instanceof HTMLVideoElement
      ? source.videoHeight
      : source instanceof HTMLImageElement
        ? source.naturalHeight
        : source.height;

  if (!srcW || !srcH) return;

  const srcRatio = srcW / srcH;
  const dstRatio = dstW / dstH;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) / 2;
  }

  ctx.drawImage(source, sx, sy, sw, sh, dstX, dstY, dstW, dstH);
}

function getZoomScaleAtTime(timeline: FlowMotionTimeline, time: number): number {
  const active = timeline.zooms.find((z) => time >= z.start && time <= z.end);
  if (!active) return 1;
  const dur = Math.max(0.05, active.end - active.start);
  const progress = Math.min(1, Math.max(0, (time - active.start) / dur));

  if (active.style === "punch") {
    const enter = Math.min(1, (time - active.start) / 0.16);
    const exit = Math.min(1, (active.end - time) / 0.16);
    const env = Math.min(easeOutCubic(enter), easeOutCubic(exit));
    return 1 + (active.scale - 1) * env;
  }
  if (active.style === "smooth-out") {
    return active.scale - (active.scale - 1) * progress;
  }
  return 1 + (active.scale - 1) * progress;
}

function drawGiantText(
  ctx: CanvasRenderingContext2D,
  event: GiantTextEvent,
  preset: StylePreset,
  width: number,
  height: number,
  time: number
) {
  const enterT = Math.min(1, Math.max(0, (time - event.start) / 0.24));
  const exitT = Math.min(1, Math.max(0, (event.end - time) / 0.18));
  const pop = easeOutBack(enterT) * Math.min(1, exitT * 1.4);

  ctx.save();
  const cx = width * (0.5 + event.xOffset);
  const cy = height * (0.5 + event.yOffset);
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Small eyebrow label
  if (event.smallLabel) {
    const labelSize = Math.round(width * 0.036 * event.scale);
    ctx.font = `700 ${labelSize}px ${preset.captionFontFamily}`;
    ctx.fillStyle = preset.accentColor;
    ctx.globalAlpha = 0.95;
    ctx.fillText(event.smallLabel.toUpperCase(), 0, -width * 0.125 * event.scale);
  }

  // Giant bold headline
  const text = event.text.toUpperCase();
  const baseFont = Math.round(width * (text.length > 8 ? 0.145 : 0.19) * event.scale);
  ctx.font = `800 ${baseFont}px ${preset.giantFontFamily}`;
  ctx.globalAlpha = preset.giantTextOpacity;

  // Soft cinematic shadow
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = Math.round(width * 0.03);
  ctx.shadowOffsetY = Math.round(width * 0.01);

  ctx.fillStyle = preset.giantTextColor;
  ctx.fillText(text, 0, 0, width * 0.92);

  ctx.restore();
}

function drawCaptions(
  ctx: CanvasRenderingContext2D,
  words: WordToken[],
  timeline: FlowMotionTimeline,
  preset: StylePreset,
  width: number,
  height: number,
  time: number
) {
  if (!timeline.captionSettings.enabled || words.length === 0) return;

  const activeIdx = words.findIndex((w) => time >= w.start && time <= w.end + 0.12);
  if (activeIdx === -1) return;

  const maxWords = Math.max(2, timeline.captionSettings.maxWordsPerLine || 4);
  const chunkIndex = Math.floor(activeIdx / maxWords);
  const chunkStart = chunkIndex * maxWords;
  const chunkWords = words.slice(chunkStart, chunkStart + maxWords);
  if (chunkWords.length === 0) return;

  let fontSize = Math.round(width * 0.054 * timeline.captionSettings.fontSize);
  ctx.save();
  ctx.font = `800 ${fontSize}px ${preset.captionFontFamily}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  let spaceWidth = ctx.measureText(" ").width * 1.15;
  let measured = chunkWords.map((w) => {
    const label = timeline.captionSettings.uppercase ? w.text.toUpperCase() : w.text;
    return {
      token: w,
      label,
      w: ctx.measureText(label).width,
    };
  });

  let totalWidth =
    measured.reduce((acc, m) => acc + m.w, 0) + spaceWidth * (measured.length - 1);

  // Auto-fit caption line so it never overflows 9:16 canvas edges
  const maxLineWidth = width * 0.88;
  if (totalWidth > maxLineWidth && totalWidth > 0) {
    const fitRatio = maxLineWidth / totalWidth;
    fontSize = Math.max(14, Math.floor(fontSize * fitRatio));
    ctx.font = `800 ${fontSize}px ${preset.captionFontFamily}`;
    spaceWidth = ctx.measureText(" ").width * 1.15;
    measured = chunkWords.map((w) => {
      const label = timeline.captionSettings.uppercase ? w.text.toUpperCase() : w.text;
      return {
        token: w,
        label,
        w: ctx.measureText(label).width,
      };
    });
    totalWidth =
      measured.reduce((acc, m) => acc + m.w, 0) + spaceWidth * (measured.length - 1);
  }
  let cursorX = (width - totalWidth) / 2;
  const centerY = height * timeline.captionSettings.yPosition;

  for (const item of measured) {
    const isCurrent =
      time >= item.token.start && time <= item.token.end + 0.08;
    const isEmphasized = isCurrent || Boolean(item.token.highlight);

    if (isCurrent && preset.captionHighlightStyle === "pill") {
      const padX = fontSize * 0.24;
      const padY = fontSize * 0.18;
      ctx.fillStyle = preset.accentColor;
      ctx.beginPath();
      ctx.roundRect(
        cursorX - padX,
        centerY - fontSize / 2 - padY,
        item.w + padX * 2,
        fontSize + padY * 2,
        fontSize * 0.22
      );
      ctx.fill();
    }

    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(4, fontSize * 0.16);
    ctx.strokeStyle = preset.captionStrokeColor;
    ctx.strokeText(item.label, cursorX, centerY);

    if (isCurrent && preset.captionHighlightStyle === "glow") {
      ctx.shadowColor = preset.accentColor;
      ctx.shadowBlur = fontSize * 0.45;
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle =
      isCurrent && preset.captionHighlightStyle === "pill"
        ? "#0b0b0e"
        : isEmphasized
          ? preset.accentColor
          : preset.textColor;

    ctx.fillText(item.label, cursorX, centerY);
    cursorX += item.w + spaceWidth;
  }

  ctx.restore();
}

function drawNoVideoScene(
  ctx: CanvasRenderingContext2D,
  timeline: FlowMotionTimeline,
  preset: StylePreset,
  width: number,
  height: number,
  time: number,
  brollImages?: Map<string, HTMLImageElement>
) {
  const scene =
    timeline.noVideoScenes.find((s) => time >= s.start && time <= s.end) ||
    timeline.noVideoScenes[0];

  // Rich animated dark studio background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#0c0c12");
  grad.addColorStop(0.5, "#191520");
  grad.addColorStop(1, "#09090d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Accent radial glow
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * (0.35 + Math.sin(time * 1.2) * 0.04),
    width * 0.05,
    width * 0.5,
    height * 0.4,
    width * 0.72
  );
  glow.addColorStop(0, `${preset.accentColor}38`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  if (!scene) return;

  const sceneDur = Math.max(0.5, scene.end - scene.start);
  const progress = Math.min(1, Math.max(0, (time - scene.start) / sceneDur));
  const enter = easeOutCubic(Math.min(1, (time - scene.start) / 0.35));

  // Optional AI B-Roll background image
  const img = brollImages?.get(scene.id);
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    const zoom = 1 + progress * 0.08;
    ctx.translate(width / 2, height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);
    drawCoverImage(ctx, img, 0, 0, width, height);
    ctx.restore();
  }

  // Subtle decorative grid
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1;
  const gridStep = Math.round(width / 10);
  for (let x = 0; x < width; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();

  // Kinetic card container
  ctx.save();
  const slideY = (1 - enter) * height * 0.045;
  ctx.translate(0, slideY);
  ctx.globalAlpha = enter;

  const cardW = width * 0.86;
  const cardH = height * 0.34;
  const cardX = (width - cardW) / 2;
  const cardY = height * 0.25;

  ctx.fillStyle = preset.cardBg;
  ctx.strokeStyle = preset.cardBorder;
  ctx.lineWidth = Math.max(2, width * 0.003);
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, width * 0.04);
  ctx.fill();
  ctx.stroke();

  // Badge pill
  ctx.font = `700 ${Math.round(width * 0.028)}px ${preset.captionFontFamily}`;
  ctx.fillStyle = preset.accentColor;
  ctx.textAlign = "center";
  ctx.fillText(
    `FLOWMOTION • ${preset.name.toUpperCase()}`,
    width / 2,
    cardY + cardH * 0.2
  );

  // Main Headline
  ctx.font = `800 ${Math.round(width * 0.085)}px ${preset.giantFontFamily}`;
  ctx.fillStyle = preset.textColor;
  ctx.fillText(scene.headline, width / 2, cardY + cardH * 0.48, cardW * 0.88);

  // Subtext wrapped
  ctx.font = `500 ${Math.round(width * 0.036)}px ${preset.captionFontFamily}`;
  ctx.fillStyle = "rgba(244,244,246,0.85)";
  const words = scene.subtext.split(" ");
  let line = "";
  let lineY = cardY + cardH * 0.68;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > cardW * 0.82) {
      ctx.fillText(line, width / 2, lineY);
      line = w;
      lineY += Math.round(width * 0.048);
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, width / 2, lineY);

  ctx.restore();
}

export function renderFrameToCanvas(opts: RenderFrameOptions) {
  const {
    ctx,
    width,
    height,
    time,
    timeline,
    videoEl,
    personCutoutCanvas,
    brollImages,
    showWatermark = false,
  } = opts;

  const preset = getStylePreset(timeline.styleId);
  ctx.clearRect(0, 0, width, height);

  if (timeline.mode === "no_video") {
    drawNoVideoScene(ctx, timeline, preset, width, height, time, brollImages);
    drawCaptions(ctx, timeline.words, timeline, preset, width, height, time);
  } else {
    // Talking-head compositing pipeline
    const zoom = getZoomScaleAtTime(timeline, time);
    const activeBg = timeline.backgrounds.find((b) => time >= b.start && time <= b.end);
    const activePos = timeline.personPositions.find(
      (p) => time >= p.start && time <= p.end
    );
    const activeBehindBRoll = timeline.brolls.find(
      (b) => b.placement === "behind-subject" && time >= b.start && time <= b.end
    );
    const activeFullBRoll = timeline.brolls.find(
      (b) => b.placement === "fullscreen" && time >= b.start && time <= b.end
    );
    const activeGiantTexts = timeline.giantTexts.filter(
      (g) => time >= g.start && time <= g.end
    );

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);

    // 1. Background layer (Original video, Portrait Blur, or Behind-Subject B-Roll)
    if (activeBehindBRoll && brollImages?.get(activeBehindBRoll.id)) {
      const bImg = brollImages.get(activeBehindBRoll.id)!;
      drawCoverImage(ctx, bImg, 0, 0, width, height);
    } else if (videoEl && videoEl.readyState >= 2) {
      if (activeBg?.type === "portrait-blur") {
        ctx.save();
        ctx.filter = `blur(${Math.round(14 * (activeBg.intensity || 0.85))}px) brightness(0.85)`;
        drawCoverImage(ctx, videoEl, 0, 0, width, height);
        ctx.restore();
      } else {
        drawCoverImage(ctx, videoEl, 0, 0, width, height);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#15151c");
      grad.addColorStop(1, "#0b0b0e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Giant Text BEHIND SUBJECT (Teks raksasa di belakang kepala!)
    for (const gt of activeGiantTexts.filter((g) => g.behindSubject)) {
      drawGiantText(ctx, gt, preset, width, height, time);
    }

    // 3. Segmented Person Cutout in Foreground (repositioned if activePos)
    const needsCutout =
      Boolean(personCutoutCanvas) &&
      (activeGiantTexts.some((g) => g.behindSubject) ||
        Boolean(activeBg) ||
        Boolean(activeBehindBRoll) ||
        Boolean(activePos));

    if (needsCutout && personCutoutCanvas) {
      ctx.save();
      if (activePos?.position === "right") {
        ctx.translate(width * 0.16, 0);
      } else if (activePos?.position === "left") {
        ctx.translate(-width * 0.16, 0);
      } else if (activePos?.position === "shrink-bottom") {
        ctx.translate(width * 0.15, height * 0.28);
        ctx.scale(0.7, 0.7);
      }
      ctx.drawImage(personCutoutCanvas, 0, 0, width, height);
      ctx.restore();
    }

    ctx.restore();

    // 4. Fullscreen B-Roll cutaway
    if (activeFullBRoll) {
      const bImg = brollImages?.get(activeFullBRoll.id);
      if (bImg && bImg.complete && bImg.naturalWidth > 0) {
        const bDur = Math.max(0.2, activeFullBRoll.end - activeFullBRoll.start);
        const bProg = (time - activeFullBRoll.start) / bDur;
        ctx.save();
        const kZoom = 1 + bProg * 0.08;
        ctx.translate(width / 2, height / 2);
        ctx.scale(kZoom, kZoom);
        ctx.translate(-width / 2, -height / 2);
        drawCoverImage(ctx, bImg, 0, 0, width, height);
        ctx.restore();
      }
    }

    // 5. Giant Text IN FRONT of subject
    for (const gt of activeGiantTexts.filter((g) => !g.behindSubject)) {
      drawGiantText(ctx, gt, preset, width, height, time);
    }

    // 6. Karaoke Word-Level Captions
    drawCaptions(ctx, timeline.words, timeline, preset, width, height, time);
  }

  // 7. Commercial Free-tier Watermark
  if (showWatermark) {
    ctx.save();
    ctx.font = `700 ${Math.round(width * 0.026)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.48)";
    ctx.textAlign = "right";
    ctx.fillText("FlowMotion.id", width - width * 0.04, height * 0.045);
    ctx.restore();
  }
}
