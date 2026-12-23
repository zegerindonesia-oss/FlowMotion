import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

function createFallbackEditorialCard(title: string, prompt: string): string {
  const safeTitle = (title || "B-ROLL VISUAL").replace(/[<>&"]/g, "").slice(0, 32);
  const safeSub = (prompt || "Commercial studio visual").replace(/[<>&"]/g, "").slice(0, 72);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1b1410"/>
        <stop offset="50%" stop-color="#3b2314"/>
        <stop offset="100%" stop-color="#0d0d12"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="40%" r="45%">
        <stop offset="0%" stop-color="#f97316" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#g)"/>
    <rect width="1080" height="1920" fill="url(#glow)"/>
    <rect x="90" y="540" width="900" height="620" rx="40" fill="rgba(255,255,255,0.06)" stroke="rgba(249,115,22,0.45)" stroke-width="3"/>
    <text x="540" y="760" text-anchor="middle" fill="#fb923c" font-family="sans-serif" font-size="32" font-weight="700" letter-spacing="6">AI B-ROLL PREVIEW</text>
    <text x="540" y="860" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="64" font-weight="800">${safeTitle}</text>
    <text x="540" y="950" text-anchor="middle" fill="#d4d4d8" font-family="sans-serif" font-size="28">${safeSub}</text>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, title } = (await req.json()) as {
      prompt: string;
      title?: string;
    };

    if (!prompt) {
      return NextResponse.json({ error: "Prompt gambar wajib diisi." }, { status: 400 });
    }

    const userGeminiKey = req.headers.get("x-user-gemini-key")?.trim() || "";
    const geminiKey = userGeminiKey || process.env.GEMINI_API_KEY;
    const usedByok = Boolean(userGeminiKey);
    if (!geminiKey) {
      return NextResponse.json({
        provider: "demo-svg",
        demoMode: true,
        imageUrl: createFallbackEditorialCard(title || "AI B-Roll", prompt),
      });
    }

    const ai = new GoogleGenAI({ apiKey: geminiKey });

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: `${prompt}. Vertical 9:16 composition, commercial grade lighting, no text, no watermark.`,
        config: {
          responseModalities: ["IMAGE"],
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || "image/png";
          return NextResponse.json({
            provider: "gemini-2.5-flash-image",
            demoMode: false,
            usedByok,
            imageUrl: `data:${mime};base64,${part.inlineData.data}`,
          });
        }
      }
    } catch (imgErr) {
      console.warn("[/api/broll] Gemini image model fallback:", imgErr);
    }

    return NextResponse.json({
      provider: "fallback-editorial",
      demoMode: true,
      imageUrl: createFallbackEditorialCard(title || "AI B-Roll", prompt),
    });
  } catch (error) {
    console.error("[/api/broll] error:", error);
    return NextResponse.json(
      { error: "Gagal membuat gambar B-roll." },
      { status: 500 }
    );
  }
}
