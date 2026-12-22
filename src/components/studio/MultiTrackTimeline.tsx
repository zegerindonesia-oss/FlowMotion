"use client";

import { useRef } from "react";
import { useStudioStore } from "@/store/studio.store";

export function MultiTrackTimeline() {
  const trackAreaRef = useRef<HTMLDivElement | null>(null);
  const { timeline, currentTime, setCurrentTime, setActiveTab } = useStudioStore();
  const duration = Math.max(1, timeline.duration);

  function handleScrub(e: React.MouseEvent<HTMLDivElement>) {
    const el = trackAreaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setCurrentTime(Number((ratio * duration).toFixed(2)));
  }

  const pct = (t: number) => `${Math.min(100, Math.max(0, (t / duration) * 100))}%`;
  const widthPct = (s: number, e: number) =>
    `${Math.max(2, Math.min(100, ((e - s) / duration) * 100))}%`;

  const tracks = [
    {
      label: "CAPTION",
      tab: "caption" as const,
      color: "bg-rose-500/25 border-rose-500/50 text-rose-900 dark:text-rose-100",
      items:
        timeline.words.length > 0
          ? [
              {
                id: "cap-span",
                start: timeline.words[0].start,
                end: timeline.words[timeline.words.length - 1].end,
                title: `${timeline.words.length} kata tersinkron`,
              },
            ]
          : [],
    },
    {
      label: "TEKS",
      tab: "motion" as const,
      color: "bg-pink-500/30 border-pink-400/50 text-pink-100",
      items: timeline.giantTexts.map((g) => ({
        id: g.id,
        start: g.start,
        end: g.end,
        title: `${g.text}${g.behindSubject ? " (belakang)" : ""}`,
      })),
    },
    {
      label: "ZOOM",
      tab: "motion" as const,
      color: "bg-amber-500/30 border-amber-400/50 text-amber-100",
      items: timeline.zooms.map((z) => ({
        id: z.id,
        start: z.start,
        end: z.end,
        title: `Punch ×${z.scale}`,
      })),
    },
    {
      label: "B-ROLL",
      tab: "broll" as const,
      color: "bg-sky-500/30 border-sky-400/50 text-sky-100",
      items: timeline.brolls.map((b) => ({
        id: b.id,
        start: b.start,
        end: b.end,
        title: b.title,
      })),
    },
    {
      label: "LATAR",
      tab: "motion" as const,
      color: "bg-violet-500/30 border-violet-400/50 text-violet-100",
      items: timeline.backgrounds.map((bg) => ({
        id: bg.id,
        start: bg.start,
        end: bg.end,
        title: bg.type === "portrait-blur" ? "Latar Blur" : bg.type,
      })),
    },
    {
      label: "ANIMASI",
      tab: "motion" as const,
      color: "bg-emerald-500/30 border-emerald-400/50 text-emerald-100",
      items: timeline.personPositions.map((p) => ({
        id: p.id,
        start: p.start,
        end: p.end,
        title: `Orang: ${p.position}`,
      })),
    },
    {
      label: "POTONG",
      tab: "potong" as const,
      color: "bg-red-500/30 border-red-400/50 text-red-100",
      items: timeline.cuts
        .filter((c) => c.enabled)
        .map((c) => ({
          id: c.id,
          start: c.start,
          end: c.end,
          title: c.reason === "filler" ? "Filler" : "Jeda",
        })),
    },
  ];

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-white/8 dark:bg-[#111114]">
      <div className="mb-2 flex items-center justify-between text-[11px]">
        <span className="font-bold text-zinc-800 dark:text-zinc-200">
          Timeline Multi-Track
        </span>
        <span className="font-mono text-zinc-500 dark:text-zinc-400">
          Klik bar untuk lompat waktu • {duration.toFixed(1)} dtk
        </span>
      </div>

      <div className="flex gap-2">
        {/* Track Labels */}
        <div className="w-16 shrink-0 space-y-1.5 pt-1">
          {tracks.map((tr) => (
            <button
              key={tr.label}
              type="button"
              onClick={() => setActiveTab(tr.tab)}
              className="flex h-6 w-full items-center font-mono text-[10px] font-bold text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400"
            >
              {tr.label}
            </button>
          ))}
        </div>

        {/* Scrubbable Track Lanes */}
        <div
          ref={trackAreaRef}
          onClick={handleScrub}
          className="relative flex-1 cursor-pointer space-y-1.5 rounded-xl bg-zinc-100 p-1.5 dark:bg-[#09090b]"
        >
          {tracks.map((tr) => (
            <div
              key={tr.label}
              className="relative h-6 w-full overflow-hidden rounded-md bg-zinc-200/70 dark:bg-white/[0.03]"
            >
              {tr.items.map((item) => (
                <div
                  key={item.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentTime(item.start);
                    setActiveTab(tr.tab);
                  }}
                  style={{
                    left: pct(item.start),
                    width: widthPct(item.start, item.end),
                  }}
                  className={`absolute top-0.5 bottom-0.5 flex items-center truncate rounded border px-1.5 text-[10px] font-semibold ${tr.color}`}
                >
                  {item.title}
                </div>
              ))}
            </div>
          ))}

          {/* Playhead Needle */}
          <div
            style={{ left: pct(currentTime) }}
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-rose-500 shadow-[0_0_8px_#e11d48]"
          >
            <div className="absolute -top-1 -left-1.5 h-3 w-3 rounded-full bg-rose-600 ring-2 ring-white dark:ring-[#09090b]" />
          </div>
        </div>
      </div>
    </div>
  );
}
