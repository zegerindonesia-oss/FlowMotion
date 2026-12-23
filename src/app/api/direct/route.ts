import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  AspectRatio,
  BackgroundEvent,
  BRollEvent,
  FlowMotionTimeline,
  GiantTextEvent,
  NoVideoScene,
  PersonPositionEvent,
  ProjectMode,
  SfxEvent,
  StyleId,
  WordToken,
  ZoomEvent,
} from "@/engine/timeline.types";

interface DirectRequestBody {
  mode: ProjectMode;
  styleId: StyleId;
  aspectRatio?: AspectRatio;
  duration: number;
  words?: WordToken[];
  script?: string;
  topic?: string;
  maxBrolls?: number;
  enableBehindHead?: boolean;
}

function buildSmartFallbackTimeline(body: DirectRequestBody): Partial<FlowMotionTimeline> {
  const duration = Math.max(4, body.duration || 12);
  const words = body.words || [];

  if (body.mode === "no_video") {
    const rawText = (
      body.script ||
      body.topic ||
      "Tingkatkan omzet jualanmu dengan video motion graphics otomatis. Tanpa jago edit, cukup tulis ide, pilih gaya visual, dan render HD 1080p langsung dari browser."
    ).trim();
    const sentences = rawText
      .split(/[.!?\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const sceneList = sentences.length > 0 ? sentences : [rawText];
    const sceneDur = Math.max(2.6, duration / Math.max(1, sceneList.length));
    const totalDur = Number((sceneDur * sceneList.length).toFixed(2));

    const layouts: NoVideoScene["layout"][] = [
      "hero-kinetic",
      "split-card",
      "stat-impact",
      "quote-editorial",
    ];

    const noVideoScenes: NoVideoScene[] = sceneList.map((sentence, idx) => {
      const tokens = sentence.split(/\s+/);
      const headline = tokens.slice(0, 3).join(" ").toUpperCase();
      const accentWord = tokens[Math.min(1, tokens.length - 1)] || headline;
      return {
        id: `scene-${idx}`,
        start: Number((idx * sceneDur).toFixed(2)),
        end: Number(((idx + 1) * sceneDur).toFixed(2)),
        headline,
        subtext: sentence,
        accentWord,
        visualPrompt: `Cinematic commercial studio product photography representing ${sentence}, dramatic softbox lighting, ultra crisp 8k`,
        layout: layouts[idx % layouts.length],
      };
    });

    // Generate timed words for kinetic captions
    const generatedWords: WordToken[] = [];
    noVideoScenes.forEach((sc, sIdx) => {
      const scWords = sc.subtext.split(/\s+/).filter(Boolean);
      const step = (sc.end - sc.start - 0.3) / Math.max(1, scWords.length);
      scWords.forEach((w, wIdx) => {
        generatedWords.push({
          id: `nv-${sIdx}-${wIdx}`,
          text: w,
          start: Number((sc.start + 0.15 + wIdx * step).toFixed(2)),
          end: Number((sc.start + 0.15 + (wIdx + 0.9) * step).toFixed(2)),
          highlight: wIdx % 4 === 1,
        });
      });
    });

    const sfx: SfxEvent[] = noVideoScenes.map((sc, idx) => ({
      id: `sfx-nv-${idx}`,
      time: sc.start,
      type: idx === 0 ? "hit" : "whoosh",
      volume: 0.65,
    }));

    return {
      duration: totalDur,
      words: generatedWords,
      noVideoScenes,
      sfx,
      zooms: noVideoScenes.map((sc, idx) => ({
        id: `z-nv-${idx}`,
        start: sc.start,
        end: sc.end,
        scale: idx % 2 === 0 ? 1.08 : 1.04,
        style: "smooth-in",
      })),
    };
  }

  // Talking head smart deterministic motion plan
  const third = duration / 3;
  const pickWord = (ratio: number, fallback: string) => {
    if (words.length === 0) return fallback;
    const idx = Math.min(words.length - 1, Math.floor(words.length * ratio));
    const chosen = words[idx]?.text.replace(/[^a-zA-Z0-9\s]/g, "").toUpperCase();
    return chosen && chosen.length >= 3 ? chosen : fallback;
  };

  const giantTexts: GiantTextEvent[] = [
    {
      id: "gt-1",
      text: pickWord(0.12, "RAHASIA"),
      smallLabel: "HOOK UTAMA",
      start: 0.25,
      end: Number(Math.min(2.6, third).toFixed(2)),
      behindSubject: body.enableBehindHead !== false,
      yOffset: -0.22,
      xOffset: 0,
      scale: 1.15,
      sfx: "hit",
    },
    {
      id: "gt-2",
      text: pickWord(0.55, "OTOMATIS"),
      smallLabel: "FLOWMOTION",
      start: Number((third + 0.4).toFixed(2)),
      end: Number(Math.min(duration - 1.2, third * 2).toFixed(2)),
      behindSubject: body.enableBehindHead !== false,
      yOffset: -0.2,
      xOffset: 0,
      scale: 1.1,
      sfx: "whoosh",
    },
  ];

  const zooms: ZoomEvent[] = [
    {
      id: "zm-1",
      start: 0.2,
      end: Number(Math.min(2.2, third).toFixed(2)),
      scale: 1.13,
      style: "punch",
    },
    {
      id: "zm-2",
      start: Number((third * 1.4).toFixed(2)),
      end: Number(Math.min(duration - 0.5, third * 2.2).toFixed(2)),
      scale: 1.11,
      style: "punch",
    },
  ];

  const backgrounds: BackgroundEvent[] = [
    {
      id: "bg-1",
      start: Number((third * 0.85).toFixed(2)),
      end: Number(Math.min(duration - 0.6, third * 2.1).toFixed(2)),
      type: "portrait-blur",
      intensity: 0.85,
    },
  ];

  const personPositions: PersonPositionEvent[] = [
    {
      id: "pp-1",
      start: Number((third * 1.8).toFixed(2)),
      end: Number(Math.min(duration - 0.3, third * 2.75).toFixed(2)),
      position: "right",
    },
  ];

  const maxBrolls = body.maxBrolls ?? 2;
  const brolls: BRollEvent[] =
    maxBrolls > 0
      ? [
          {
            id: "br-1",
            title: "Visual Produk Utama",
            prompt:
              "Clean commercial studio close-up product photography, dramatic softbox lighting, sleek dark minimal background, ultra sharp 8k",
            start: Number((third * 1.1).toFixed(2)),
            end: Number(Math.min(duration - 0.8, third * 1.85).toFixed(2)),
            placement: "behind-subject",
            status: "idle",
          },
        ]
      : [];

  const sfx: SfxEvent[] = [
    { id: "sfx-1", time: 0.25, type: "hit", volume: 0.7 },
    { id: "sfx-2", time: Number((third + 0.4).toFixed(2)), type: "whoosh", volume: 0.6 },
  ];

  return {
    giantTexts,
    zooms,
    backgrounds,
    personPositions,
    brolls,
    sfx,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as DirectRequestBody;
    const userGeminiKey = req.headers.get("x-user-gemini-key")?.trim() || "";
    const geminiKey = userGeminiKey || process.env.GEMINI_API_KEY;
    const usedByok = Boolean(userGeminiKey);

    if (!geminiKey) {
      const fallback = buildSmartFallbackTimeline(body);
      return NextResponse.json({
        provider: "demo-director",
        demoMode: true,
        notice:
          "GEMINI_API_KEY belum diisi di .env.local — menggunakan AI Director preset lokal.",
        plan: fallback,
      });
    }

    const ai = new GoogleGenAI({ apiKey: geminiKey });

    if (body.mode === "no_video") {
      const prompt = `Kamu adalah Creative Director motion graphics profesional untuk konten Reels/TikTok/Shorts Indonesia (gaya: ${body.styleId}).
User ingin membuat video TANPA video orang dari input berikut:
Topik/Skrip: "${body.script || body.topic || "Promosi produk UMKM modern"}"
Target durasi: ${body.duration || 15} detik.

Buat storyboard 3 hingga 5 scene motion graphics yang punchy dan jualan.
Kembalikan HANYA JSON valid dengan struktur:
{
  "duration": 15,
  "noVideoScenes": [
    {
      "id": "scene-1",
      "start": 0,
      "end": 3.5,
      "headline": "MAKS 3 KATA KAPITAL",
      "subtext": "Narasi singkat 1 kalimat bahasa Indonesia natural",
      "accentWord": "1 kata kunci",
      "visualPrompt": "Detailed English commercial photography/3D visual prompt for background B-roll",
      "layout": "hero-kinetic" | "split-card" | "stat-impact" | "quote-editorial"
    }
  ],
  "sfx": [{"id": "sfx-1", "time": 0.1, "type": "hit" | "whoosh" | "pop", "volume": 0.7}]
}`;

      const res = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });

      const parsed = JSON.parse(res.text || "{}");
      const scenes: NoVideoScene[] = parsed.noVideoScenes || [];
      const generatedWords: WordToken[] = [];
      scenes.forEach((sc, sIdx) => {
        const scWords = String(sc.subtext || "").split(/\s+/).filter(Boolean);
        const step = Math.max(0.18, (sc.end - sc.start - 0.25) / Math.max(1, scWords.length));
        scWords.forEach((w, wIdx) => {
          generatedWords.push({
            id: `nv-${sIdx}-${wIdx}`,
            text: w,
            start: Number((sc.start + 0.12 + wIdx * step).toFixed(2)),
            end: Number((sc.start + 0.12 + (wIdx + 0.88) * step).toFixed(2)),
            highlight: w.toLowerCase().includes(String(sc.accentWord || "").toLowerCase()),
          });
        });
      });

      return NextResponse.json({
        provider: "gemini-2.5-flash",
        demoMode: false,
        usedByok,
        plan: {
          duration: parsed.duration || body.duration || 15,
          noVideoScenes: scenes,
          words: generatedWords,
          sfx: parsed.sfx || [],
          zooms: scenes.map((sc, idx) => ({
            id: `z-nv-${idx}`,
            start: sc.start,
            end: sc.end,
            scale: idx % 2 === 0 ? 1.07 : 1.03,
            style: "smooth-in",
          })),
        },
      });
    }

    // Talking-head AI Director
    const transcriptSummary = (body.words || [])
      .map((w) => `[${w.start.toFixed(1)}s] ${w.text}`)
      .join(" ");

    const prompt = `Kamu adalah sutradara video motion graphics profesional ala Auto Motion untuk Reels/TikTok/Shorts Indonesia.
Gaya visual: ${body.styleId}
Durasi video: ${body.duration.toFixed(1)} detik
Maksimal B-roll: ${body.maxBrolls ?? 2}
Teks di belakang kepala: ${body.enableBehindHead !== false ? "AKTIF" : "MATI"}

Transkrip bertimestamp:
${transcriptSummary || "Video promosi produk berbahasa Indonesia."}

Rancang timeline motion graphics yang dinamis, tidak berlebihan, dan tepat di kata kunci!
Aturan:
1. "giantTexts": 2-4 teks raksasa super singkat (1-2 kata KAPITAL, maks 14 karakter) muncul di kata kunci penting, dengan behindSubject: ${body.enableBehindHead !== false}.
2. "zooms": 2-4 punch zoom (scale 1.09 - 1.15) saat penekanan kalimat.
3. "backgrounds": 1-2 momen portrait-blur untuk fokus ke pembicara.
4. "personPositions": 1-2 momen geser pembicara ("right", "left", atau "shrink-bottom") untuk memberi ruang visual.
5. "brolls": 0 hingga ${body.maxBrolls ?? 2} momen B-roll dengan prompt bahasa Inggris fotorealistik.
6. "sfx": efek suara ("hit", "whoosh", "pop") sinkron dengan munculnya teks raksasa/B-roll.

Kembalikan HANYA JSON valid:
{
  "giantTexts": [{"id":"gt-1","text":"RACIKAN","smallLabel":"PARFUM","start":0.3,"end":2.4,"behindSubject":true,"yOffset":-0.22,"xOffset":0,"scale":1.15,"sfx":"hit"}],
  "zooms": [{"id":"zm-1","start":0.2,"end":2.0,"scale":1.13,"style":"punch"}],
  "backgrounds": [{"id":"bg-1","start":3.0,"end":6.0,"type":"portrait-blur","intensity":0.85}],
  "personPositions": [{"id":"pp-1","start":6.5,"end":9.0,"position":"right"}],
  "brolls": [{"id":"br-1","title":"Botol Parfum","prompt":"Close-up luxury amber perfume bottle on wooden cafe table, warm sunlight, shallow depth of field, 8k","start":4.0,"end":6.2,"placement":"behind-subject"}],
  "sfx": [{"id":"sfx-1","time":0.3,"type":"hit","volume":0.7}]
}`;

    const res = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });

    const parsed = JSON.parse(res.text || "{}");
    return NextResponse.json({
      provider: "gemini-2.5-flash",
      demoMode: false,
      usedByok,
      plan: {
        giantTexts: parsed.giantTexts || [],
        zooms: parsed.zooms || [],
        backgrounds: parsed.backgrounds || [],
        personPositions: parsed.personPositions || [],
        brolls: (parsed.brolls || []).map((b: BRollEvent) => ({
          ...b,
          status: "idle",
        })),
        sfx: parsed.sfx || [],
      },
    });
  } catch (error) {
    console.error("[/api/direct] error:", error);
    return NextResponse.json(
      { error: "AI Director gagal menyusun timeline." },
      { status: 500 }
    );
  }
}
