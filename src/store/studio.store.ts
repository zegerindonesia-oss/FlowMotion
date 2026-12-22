"use client";

import { create } from "zustand";
import {
  AspectRatio,
  BRollEvent,
  FlowMotionTimeline,
  GiantTextEvent,
  ProjectMode,
  StyleId,
} from "@/engine/timeline.types";
import {
  DEFAULT_DEMO_ACCOUNT,
  loadLocalAccount,
  saveLocalAccount,
  UserAccount,
} from "@/lib/credits";

export type EditorTab = "ai" | "motion" | "caption" | "potong" | "gaya" | "broll";

export function createInitialTimeline(
  mode: ProjectMode = "talking_head",
  styleId: StyleId = "editorial-serif",
  aspectRatio: AspectRatio = "9:16",
  duration = 10
): FlowMotionTimeline {
  return {
    version: "1.0",
    mode,
    styleId,
    aspectRatio,
    duration,
    captionSettings: {
      enabled: true,
      yPosition: 0.76,
      fontSize: 1.0,
      maxWordsPerLine: 4,
      uppercase: true,
    },
    musicSettings: {
      enabled: true,
      trackId: "upbeat-lofi",
      volume: 0.22,
      autoDucking: true,
    },
    autoCutSettings: {
      cutSilence: true,
      silenceThresholdSec: 1.0,
      cutFillers: true,
    },
    words: [],
    cuts: [],
    zooms: [],
    giantTexts: [],
    brolls: [],
    backgrounds: [],
    personPositions: [],
    sfx: [],
    noVideoScenes: [],
  };
}

interface StudioState {
  // User / Commercial state
  account: UserAccount;
  hydrateAccount: () => void;
  setAccount: (account: UserAccount) => void;
  deductLocalCredits: (amount: number) => void;

  // Media state
  videoFile: File | null;
  videoUrl: string | null;
  videoWidth: number;
  videoHeight: number;
  videoDuration: number;
  setVideoSource: (
    file: File | null,
    url: string | null,
    meta?: { width: number; height: number; duration: number }
  ) => void;

  // Segmentation & Processing state
  segmentationEnabled: boolean;
  setSegmentationEnabled: (enabled: boolean) => void;
  isProcessingAI: boolean;
  processingStage: string;
  processingProgress: number;
  setProcessingState: (active: boolean, stage?: string, progress?: number) => void;

  // Playback state
  currentTime: number;
  isPlaying: boolean;
  setCurrentTime: (t: number) => void;
  setIsPlaying: (playing: boolean) => void;

  // Editor UI state
  activeTab: EditorTab;
  setActiveTab: (tab: EditorTab) => void;
  selectedItemId: string | null;
  setSelectedItemId: (id: string | null) => void;

  // Timeline + Undo/Redo
  timeline: FlowMotionTimeline;
  past: FlowMotionTimeline[];
  future: FlowMotionTimeline[];
  setTimeline: (timeline: FlowMotionTimeline, recordHistory?: boolean) => void;
  updateTimeline: (
    updater: (prev: FlowMotionTimeline) => FlowMotionTimeline,
    recordHistory?: boolean
  ) => void;
  undo: () => void;
  redo: () => void;

  // Quick helpers
  setMode: (mode: ProjectMode) => void;
  setStyleId: (styleId: StyleId) => void;
  updateGiantText: (id: string, patch: Partial<GiantTextEvent>) => void;
  addGiantText: (event: GiantTextEvent) => void;
  removeGiantText: (id: string) => void;
  updateBRoll: (id: string, patch: Partial<BRollEvent>) => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  account: DEFAULT_DEMO_ACCOUNT,
  hydrateAccount: () => {
    const acc = loadLocalAccount();
    set({ account: acc });
  },
  setAccount: (account) => {
    saveLocalAccount(account);
    set({ account });
  },
  deductLocalCredits: (amount) => {
    const curr = get().account;
    const next: UserAccount = {
      ...curr,
      credits: Math.max(0, curr.credits - amount),
    };
    saveLocalAccount(next);
    set({ account: next });
  },

  videoFile: null,
  videoUrl: null,
  videoWidth: 1080,
  videoHeight: 1920,
  videoDuration: 10,
  setVideoSource: (file, url, meta) =>
    set((state) => {
      if (state.videoUrl && state.videoUrl.startsWith("blob:") && state.videoUrl !== url) {
        URL.revokeObjectURL(state.videoUrl);
      }
      const duration = meta?.duration ?? state.videoDuration;
      return {
        videoFile: file,
        videoUrl: url,
        videoWidth: meta?.width ?? state.videoWidth,
        videoHeight: meta?.height ?? state.videoHeight,
        videoDuration: duration,
        currentTime: 0,
        timeline: {
          ...state.timeline,
          duration,
        },
      };
    }),

  segmentationEnabled: true,
  setSegmentationEnabled: (enabled) => set({ segmentationEnabled: enabled }),

  isProcessingAI: false,
  processingStage: "",
  processingProgress: 0,
  setProcessingState: (active, stage = "", progress = 0) =>
    set({
      isProcessingAI: active,
      processingStage: stage,
      processingProgress: progress,
    }),

  currentTime: 0,
  isPlaying: false,
  setCurrentTime: (t) => set({ currentTime: Math.max(0, t) }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),

  activeTab: "ai",
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectedItemId: null,
  setSelectedItemId: (id) => set({ selectedItemId: id }),

  timeline: createInitialTimeline(),
  past: [],
  future: [],
  setTimeline: (timeline, recordHistory = true) =>
    set((state) => ({
      past: recordHistory ? [...state.past.slice(-24), state.timeline] : state.past,
      timeline,
      future: recordHistory ? [] : state.future,
    })),
  updateTimeline: (updater, recordHistory = true) =>
    set((state) => {
      const next = updater(state.timeline);
      return {
        past: recordHistory ? [...state.past.slice(-24), state.timeline] : state.past,
        timeline: next,
        future: recordHistory ? [] : state.future,
      };
    }),
  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        timeline: previous,
        future: [state.timeline, ...state.future],
      };
    }),
  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        past: [...state.past, state.timeline],
        timeline: next,
        future: state.future.slice(1),
      };
    }),

  setMode: (mode) =>
    set((state) => ({
      timeline: { ...state.timeline, mode },
    })),
  setStyleId: (styleId) =>
    set((state) => ({
      past: [...state.past.slice(-24), state.timeline],
      timeline: { ...state.timeline, styleId },
      future: [],
    })),
  updateGiantText: (id, patch) =>
    get().updateTimeline((prev) => ({
      ...prev,
      giantTexts: prev.giantTexts.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    })),
  addGiantText: (event) =>
    get().updateTimeline((prev) => ({
      ...prev,
      giantTexts: [...prev.giantTexts, event],
    })),
  removeGiantText: (id) =>
    get().updateTimeline((prev) => ({
      ...prev,
      giantTexts: prev.giantTexts.filter((g) => g.id !== id),
    })),
  updateBRoll: (id, patch) =>
    get().updateTimeline((prev) => ({
      ...prev,
      brolls: prev.brolls.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    })),
}));
