"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";

interface FrameManifest {
  hasVideo: boolean;
  frameCount: number;
  cuts?: {
    sizzleStart: number;
    serveStart: number;
  };
  frames: string[];
}

const DEFAULT_CUTS = {
  sizzleStart: 0.415,
  serveStart: 0.73,
};

const STAGES = [
  {
    word: "GRIND",
    ghost: "WHOLE SPICES",
    caption: "Whole star anise, cardamom, and chilli crushed fresh in stone.",
  },
  {
    word: "SIZZLE",
    ghost: "HOT TEMPERING",
    caption: "Crackling curry leaves and slow-simmered tomato masala in cast iron.",
  },
  {
    word: "SERVE",
    ghost: "MODERN TABLE",
    caption: "Velvet butter chicken finished with cream and fresh coriander.",
  },
];

const subscribeViewport = (cb: () => void) => {
  window.addEventListener("resize", cb);
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => {
    window.removeEventListener("resize", cb);
    mq.removeEventListener("change", cb);
  };
};

const getReducedMotionSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const getServerReducedMotionSnapshot = () => false;

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight || 16 / 9;
  const canvasRatio = width / height;
  let drawW = width;
  let drawH = height;
  let dx = 0;
  let dy = 0;

  if (canvasRatio > imgRatio) {
    drawH = width / imgRatio;
    dy = (height - drawH) * 0.58; // Slight downward bias keeps bowl/skillet centered below top headline
  } else {
    drawW = height * imgRatio;
    dx = (width - drawW) / 2;
  }

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function findNearestLoadedFrame(
  images: (HTMLImageElement | undefined)[],
  targetIdx: number
): HTMLImageElement | null {
  const exact = images[targetIdx];
  if (exact?.complete && exact.naturalWidth > 0) return exact;

  for (let offset = 1; offset < images.length; offset++) {
    const prev = images[targetIdx - offset];
    if (prev?.complete && prev.naturalWidth > 0) return prev;
    const next = images[targetIdx + offset];
    if (next?.complete && next.naturalWidth > 0) return next;
  }
  return null;
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeViewport,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    let cancelled = false;
    const images: (HTMLImageElement | undefined)[] = [];
    let frameCount = 0;
    let progressValue = 0;
    let cuts = DEFAULT_CUTS;
    let rafPending = false;
    let lastDrawnIndex = -1;

    const getStageForProgress = (p: number) => {
      if (p < cuts.sizzleStart) return 0;
      if (p < cuts.serveStart) return 1;
      return 2;
    };

    const drawCurrentFrame = (force = false) => {
      const canvas = canvasRef.current;
      if (!canvas || frameCount === 0) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.25);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        force = true;
      }

      const targetIdx = Math.min(
        frameCount - 1,
        Math.max(0, Math.round(progressValue * (frameCount - 1)))
      );

      if (!force && targetIdx === lastDrawnIndex) return;

      const img = findNearestLoadedFrame(images, targetIdx);
      if (img) {
        drawCoverImage(ctx, img, targetW, targetH);
        lastDrawnIndex = targetIdx;
      }
    };

    const scheduleDraw = (force = false) => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        if (!cancelled) drawCurrentFrame(force);
      });
    };

    const loadFrame = (idx: number, src: string) =>
      new Promise<void>((resolve) => {
        if (images[idx]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (!cancelled && (idx === 0 || idx === lastDrawnIndex)) {
            scheduleDraw(true);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
        images[idx] = img;
      });

    const loadManifest = async () => {
      try {
        const res = await fetch("/hero-frames/manifest.json", { cache: "no-store" });
        if (!res.ok) return;
        const manifest = (await res.json()) as FrameManifest;
        if (!manifest.frames || manifest.frames.length === 0 || cancelled) return;

        frameCount = manifest.frames.length;
        if (manifest.cuts) {
          cuts = manifest.cuts;
        }

        if (reducedMotion) {
          await loadFrame(0, manifest.frames[0]);
          scheduleDraw(true);
          return;
        }

        // Wave 1: keyframe stride for immediate smooth scrubbing
        const priorityIndices = new Set<number>([0, frameCount - 1]);
        for (let i = 0; i < frameCount; i += 4) {
          priorityIndices.add(i);
        }
        priorityIndices.add(Math.round(cuts.sizzleStart * (frameCount - 1)));
        priorityIndices.add(Math.round(cuts.serveStart * (frameCount - 1)));

        await Promise.all(
          Array.from(priorityIndices).map((idx) =>
            loadFrame(idx, manifest.frames[idx])
          )
        );
        if (!cancelled) scheduleDraw(true);

        // Wave 2: on desktop/laptop load remaining frames in small batches; on mobile skip half to save RAM
        const isMobile = window.innerWidth < 768;
        const step = isMobile ? 2 : 1;
        const remaining: number[] = [];
        for (let i = 0; i < frameCount; i += step) {
          if (!priorityIndices.has(i)) remaining.push(i);
        }
        const batchSize = isMobile ? 4 : 6;
        for (let i = 0; i < remaining.length; i += batchSize) {
          if (cancelled) return;
          const chunk = remaining.slice(i, i + batchSize);
          await Promise.all(
            chunk.map((idx) => loadFrame(idx, manifest.frames[idx]))
          );
        }
      } catch {
        // Manifest fetch failed silently
      }
    };

    loadManifest();

    const onResize = () => scheduleDraw(true);
    window.addEventListener("resize", onResize, { passive: true });

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          progressValue = self.progress;
          const nextStage = getStageForProgress(self.progress);
          setStageIndex((prev) => (prev === nextStage ? prev : nextStage));
          scheduleDraw();
        },
      });
      return () => trigger.kill();
    });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      mm.revert();
    };
  }, [reducedMotion]);

  const activeStage = STAGES[stageIndex];

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Masala Theory culinary showcase"
      className="relative z-20 h-[260vh] bg-[#efe5d5] md:h-[320vh]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Scroll-scrubbed WebP frame canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-10 h-full w-full"
          aria-hidden="true"
        />

        {/* Subtle bottom scrim for bottom CTA legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-44 bg-gradient-to-t from-cream/95 via-cream/55 to-transparent md:h-32 md:from-cream/90 md:via-cream/40"
        />

        {/* Vertically centered stage headline + caption, with bottom CTA row cleared above mobile bar */}
        <div className="pointer-events-none relative z-30 flex h-full flex-col justify-between px-4 pb-20 pt-20 sm:px-8 sm:pb-20 md:pb-7 md:pt-24">
          <div className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center">
            <div className="flex w-full max-w-[300px] flex-col items-center px-2 py-1 text-center sm:max-w-lg">
              <h1 className="font-display text-4xl leading-none text-terracotta-dark transition-all duration-300 [text-shadow:0_0_26px_#F6EFE4,0_0_14px_#F6EFE4,0_2px_4px_#F6EFE4] sm:text-5xl md:text-6xl">
                {activeStage.word}
              </h1>
              <p className="mt-2.5 text-xs font-semibold leading-snug text-espresso [text-shadow:0_0_18px_#F6EFE4,0_0_10px_#F6EFE4,0_1px_2px_#F6EFE4] sm:text-base">
                {activeStage.caption}
              </p>
            </div>
          </div>

          {/* Bottom Safe Band */}
          <div className="pointer-events-auto mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="#menu"
                className="rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-cream shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:bg-espresso-soft sm:px-6 sm:py-3 sm:text-sm"
              >
                Explore Menu
              </a>
              <a
                href="#book"
                className="rounded-full bg-terracotta px-5 py-2.5 text-xs font-semibold text-cream shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:bg-terracotta-dark sm:px-6 sm:py-3 sm:text-sm"
              >
                Book a Table
              </a>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-espresso/12 bg-cream/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-espresso backdrop-blur-sm md:mr-32">
              <span>{reducedMotion ? "Scroll down" : "Scroll to scrub"}</span>
              <ChevronDown className="h-3.5 w-3.5 animate-bounce text-terracotta" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
