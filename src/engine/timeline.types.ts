export type ProjectMode = "talking_head" | "no_video";

export type StyleId =
  | "editorial-serif"
  | "y2k-pop"
  | "galeri-seni"
  | "pastel-manis"
  | "jalanan-kinetik";

export type AspectRatio = "9:16" | "16:9" | "1:1";

export interface WordToken {
  id: string;
  text: string;
  start: number; // seconds
  end: number; // seconds
  isFiller?: boolean; // "eee", "emm", "hmm"
  highlight?: boolean;
}

export interface CutSegment {
  id: string;
  start: number;
  end: number;
  reason: "silence" | "filler" | "manual";
  enabled: boolean;
}

export interface ZoomEvent {
  id: string;
  start: number;
  end: number;
  scale: number; // e.g. 1.13
  style: "punch" | "smooth-in" | "smooth-out";
}

export interface GiantTextEvent {
  id: string;
  text: string;
  smallLabel?: string;
  start: number;
  end: number;
  behindSubject: boolean; // Teks raksasa di belakang kepala!
  yOffset: number; // -0.5 to 0.5 normalized from center
  xOffset: number; // -0.5 to 0.5
  scale: number; // 0.6 to 1.8
  sfx?: "hit" | "whoosh" | "pop" | "none";
}

export interface BRollEvent {
  id: string;
  title: string;
  prompt: string; // English image generation prompt
  imageUrl?: string; // Data URL or remote URL
  start: number;
  end: number;
  placement: "fullscreen" | "behind-subject" | "floating-card";
  status?: "idle" | "generating" | "ready" | "error";
}

export interface BackgroundEvent {
  id: string;
  start: number;
  end: number;
  type: "portrait-blur" | "dim-spotlight" | "solid-accent";
  intensity: number; // 0 to 1
}

export interface PersonPositionEvent {
  id: string;
  start: number;
  end: number;
  position: "center" | "right" | "left" | "shrink-bottom";
}

export interface SfxEvent {
  id: string;
  time: number;
  type: "hit" | "whoosh" | "pop" | "riser";
  volume: number;
}

export interface NoVideoScene {
  id: string;
  start: number;
  end: number;
  headline: string;
  subtext: string;
  accentWord?: string;
  visualPrompt: string;
  imageUrl?: string;
  layout: "hero-kinetic" | "split-card" | "stat-impact" | "quote-editorial";
}

export interface FlowMotionTimeline {
  version: "1.0";
  mode: ProjectMode;
  styleId: StyleId;
  aspectRatio: AspectRatio;
  duration: number;
  captionSettings: {
    enabled: boolean;
    yPosition: number; // 0.15 to 0.88 (normalized height)
    fontSize: number; // relative multiplier 0.7 - 1.5
    maxWordsPerLine: number;
    uppercase: boolean;
  };
  musicSettings: {
    enabled: boolean;
    trackId: "upbeat-lofi" | "luxury-minimal" | "energetic-pop" | "none";
    volume: number; // 0 to 1
    autoDucking: boolean;
  };
  autoCutSettings: {
    cutSilence: boolean;
    silenceThresholdSec: 0.6 | 1.0 | 1.5;
    cutFillers: boolean;
  };
  words: WordToken[];
  cuts: CutSegment[];
  zooms: ZoomEvent[];
  giantTexts: GiantTextEvent[];
  brolls: BRollEvent[];
  backgrounds: BackgroundEvent[];
  personPositions: PersonPositionEvent[];
  sfx: SfxEvent[];
  noVideoScenes: NoVideoScene[];
}

export interface StylePreset {
  id: StyleId;
  name: string;
  tagline: string;
  bestFor: string;
  isPro: boolean;
  previewGradient: string;
  accentColor: string;
  secondaryColor: string;
  textColor: string;
  captionFontFamily: string;
  giantFontFamily: string;
  captionHighlightStyle: "color" | "pill" | "glow" | "underline";
  captionStrokeColor: string;
  giantTextColor: string;
  giantTextOpacity: number;
  cardBg: string;
  cardBorder: string;
}
