"use client";

import { useEffect, useRef, useState } from "react";
import { ByokModal } from "@/components/studio/ByokModal";
import { InspectorPanel } from "@/components/studio/InspectorPanel";
import { MultiTrackTimeline } from "@/components/studio/MultiTrackTimeline";
import { PreviewStage } from "@/components/studio/PreviewStage";
import { RenderModal } from "@/components/studio/RenderModal";
import { StudioHeader } from "@/components/studio/StudioHeader";
import { hasActiveByok } from "@/lib/byok";
import { useStudioStore } from "@/store/studio.store";

export default function StudioPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const brollImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const [renderOpen, setRenderOpen] = useState(false);
  const [byokOpen, setByokOpen] = useState(false);
  const [byokActive, setByokActive] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { hydrateAccount } = useStudioStore();

  useEffect(() => {
    setMounted(true);
    hydrateAccount();
    setByokActive(hasActiveByok());
  }, [hydrateAccount]);

  function handleRegisterBRollImage(id: string, url: string) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    brollImagesRef.current.set(id, img);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] text-zinc-950 transition-colors dark:bg-[#09090b] dark:text-zinc-50">
      <StudioHeader
        onOpenRender={() => setRenderOpen(true)}
        onOpenByok={() => setByokOpen(true)}
        byokActive={byokActive}
      />

      <main className="mx-auto grid w-full max-w-[1600px] flex-1 gap-4 p-3 sm:p-5 lg:grid-cols-12">
        {/* Left & Center: Live Stage + 8-Track Timeline */}
        <section className="flex flex-col gap-4 lg:col-span-7 xl:col-span-8">
          <div className="flex flex-1 items-center justify-center rounded-2xl border border-zinc-200 bg-white/80 p-4 shadow-sm dark:border-white/8 dark:bg-[#101014] saas-grid-bg">
            {mounted ? (
              <PreviewStage videoRef={videoRef} brollImagesRef={brollImagesRef} />
            ) : (
              <div className="h-[440px] w-[260px] animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-900" />
            )}
          </div>

          <MultiTrackTimeline />
        </section>

        {/* Right: 6-Tab Commercial Studio Inspector */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:max-h-[calc(100vh-88px)]">
          <InspectorPanel onRegisterBRollImage={handleRegisterBRollImage} />
        </aside>
      </main>

      <RenderModal
        open={renderOpen}
        onClose={() => setRenderOpen(false)}
        videoRef={videoRef}
        brollImagesRef={brollImagesRef}
      />

      <ByokModal
        open={byokOpen}
        onClose={() => setByokOpen(false)}
        onChanged={() => setByokActive(hasActiveByok())}
      />
    </div>
  );
}
