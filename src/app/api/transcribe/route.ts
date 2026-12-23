import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { CutSegment, WordToken } from "@/engine/timeline.types";

const FILLER_WORDS = new Set([
  "eee",
  "ee",
  "emm",
  "em",
  "hmm",
  "hm",
  "umm",
  "um",
  "uh",
  "anu",
  "aaa",
]);

function detectCutsFromWords(
  words: WordToken[],
  duration: number,
  silenceThreshold = 1.0
): CutSegment[] {
  const cuts: CutSegment[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const clean = w.text.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (FILLER_WORDS.has(clean)) {
      w.isFiller = true;
      cuts.push({
        id: `cut-filler-${i}`,
        start: w.start,
        end: w.end,
        reason: "filler",
        enabled: true,
      });
    }
    if (i > 0) {
      const gap = w.start - words[i - 1].end;
      if (gap >= silenceThreshold) {
        cuts.push({
          id: `cut-silence-${i}`,
          start: Number((words[i - 1].end + 0.12).toFixed(2)),
          end: Number((w.start - 0.12).toFixed(2)),
          reason: "silence",
          enabled: true,
        });
      }
    }
  }
  if (words.length > 0 && duration - words[words.length - 1].end > 1.2) {
    cuts.push({
      id: "cut-tail",
      start: Number((words[words.length - 1].end + 0.25).toFixed(2)),
      end: Number(duration.toFixed(2)),
      reason: "silence",
      enabled: true,
    });
  }
  return cuts;
}

function buildDemoTranscript(duration: number): WordToken[] {
  const sampleText =
    "Ini rahasia bikin video jualan kamu langsung naik kelas tanpa ribet edit manual tinggal upload pilih gaya lalu render HD langsung dari browser siap posting";
  const rawWords = sampleText.split(" ");
  const safeDur = Math.max(4, Math.min(duration || 12, 30));
  const step = (safeDur - 0.8) / rawWords.length;
  return rawWords.map((word, idx) => ({
    id: `w-${idx}`,
    text: word,
    start: Number((0.3 + idx * step).toFixed(2)),
    end: Number((0.3 + (idx + 0.92) * step).toFixed(2)),
    highlight: idx % 5 === 1 || idx % 7 === 0,
  }));
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File | null;
    const durationRaw = Number(formData.get("duration") || 12);
    const language = String(formData.get("language") || "id");

    if (!audioFile) {
      return NextResponse.json(
        { error: "File audio tidak ditemukan." },
        { status: 400 }
      );
    }

    const userGroqKey = req.headers.get("x-user-groq-key")?.trim() || "";
    const userGeminiKey = req.headers.get("x-user-gemini-key")?.trim() || "";
    const groqKey = userGroqKey || process.env.GROQ_API_KEY;
    const geminiKey = userGeminiKey || process.env.GEMINI_API_KEY;
    const usedByok = Boolean(userGroqKey || userGeminiKey);

    // 1. Primary: Groq Whisper (word-level timestamps, super fast & cheap)
    if (groqKey) {
      const groqForm = new FormData();
      groqForm.append("file", audioFile, audioFile.name || "audio.wav");
      groqForm.append("model", "whisper-large-v3-turbo");
      groqForm.append("language", language);
      groqForm.append("response_format", "verbose_json");
      groqForm.append("timestamp_granularities[]", "word");

      const groqRes = await fetch(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${groqKey}` },
          body: groqForm,
        }
      );

      if (groqRes.ok) {
        const data = await groqRes.json();
        const rawWords: Array<{ word: string; start: number; end: number }> =
          data.words || [];
        const words: WordToken[] = rawWords.map((w, idx) => ({
          id: `w-${idx}`,
          text: String(w.word || "").trim(),
          start: Number((w.start || 0).toFixed(2)),
          end: Number((w.end || (w.start || 0) + 0.25).toFixed(2)),
        }));
        const cuts = detectCutsFromWords(words, durationRaw);
        return NextResponse.json({
          provider: "groq-whisper",
          demoMode: false,
          usedByok: Boolean(userGroqKey),
          text: data.text || words.map((w) => w.text).join(" "),
          words,
          cuts,
        });
      }
    }

    // 2. Fallback: Gemini 2.5 Flash Audio Transcription
    if (geminiKey) {
      const arrayBuf = await audioFile.arrayBuffer();
      const base64Audio = Buffer.from(arrayBuf).toString("base64");
      const ai = new GoogleGenAI({ apiKey: geminiKey });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: audioFile.type || "audio/wav",
                  data: base64Audio,
                },
              },
              {
                text: `Transkrip audio berbahasa Indonesia ini secara akurat per kata dengan timestamp detik (start, end).
Kembalikan HANYA JSON valid dengan format:
{"text": "kalimat lengkap", "words": [{"text": "kata", "start": 0.12, "end": 0.45}]}
Pastikan semua timestamp berurutan dan tidak melebihi ${durationRaw.toFixed(1)} detik.`,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      const rawWords: Array<{ text: string; start: number; end: number }> =
        parsed.words || [];
      if (rawWords.length > 0) {
        const words: WordToken[] = rawWords.map((w, idx) => ({
          id: `w-${idx}`,
          text: String(w.text || "").trim(),
          start: Number(w.start || 0),
          end: Number(w.end || Number(w.start || 0) + 0.28),
        }));
        const cuts = detectCutsFromWords(words, durationRaw);
        return NextResponse.json({
          provider: "gemini-audio",
          demoMode: false,
          usedByok,
          text: parsed.text || words.map((w) => w.text).join(" "),
          words,
          cuts,
        });
      }
    }

    // 3. Local Demo Fallback (when no API keys are set yet)
    const words = buildDemoTranscript(durationRaw);
    const cuts = detectCutsFromWords(words, durationRaw);
    return NextResponse.json({
      provider: "demo-local",
      demoMode: true,
      notice:
        "GROQ_API_KEY & GEMINI_API_KEY belum diisi di .env.local — menggunakan transkrip demo agar Studio tetap bisa diuji penuh.",
      text: words.map((w) => w.text).join(" "),
      words,
      cuts,
    });
  } catch (error) {
    console.error("[/api/transcribe] error:", error);
    return NextResponse.json(
      { error: "Gagal memproses transkripsi audio." },
      { status: 500 }
    );
  }
}
