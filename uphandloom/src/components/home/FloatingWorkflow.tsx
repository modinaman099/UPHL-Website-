"use client";
// Floating architectural workflow (18 execution activities). Isolated from the original
// Workflow.tsx (16 stages), which is left untouched; both use the same FrameSequence engine.

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, CornerUpLeft } from "lucide-react";
import { endToEndServices } from "@/data/company";
import { floatingStages } from "@/data/workflow-floating";
import sequence from "@/data/workflow-floating-sequence.json";
import { FrameSequence } from "./workflow/frameSequence";

const STAGE_SCROLL_VH = 90; // scroll distance each stage occupies while the section is pinned
const last = sequence.frameCount - 1;
const two = (n: number) => String(n).padStart(2, "0");
const stageOfFrame = (frame: number) => {
  let s = 0;
  while (s < sequence.stages.length - 1 && sequence.stages[s + 1].start <= frame) s++;
  return s;
};

export default function FloatingWorkflow() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const reducedRef = useRef(false);
  const [stage, setStage] = useState(0);
  // Where the visitor was standing before the last stage jump (exact progress, not just the stage).
  const [previous, setPrevious] = useState<{ progress: number; stage: number } | null>(null);

  // Scroll progress through the pinned track, 0..1. Scroll is the single source of truth.
  const readProgress = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0; // unmounted (e.g. a queued frame after route change)
    const rect = track.getBoundingClientRect();
    const span = rect.height - window.innerHeight;
    if (span <= 0) return 0; // not laid out yet / track no taller than the viewport
    return Math.max(0, Math.min(1, -rect.top / span));
  }, []);
  const scrollToProgress = useCallback((progress: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + rect.top + progress * (rect.height - window.innerHeight), behavior: reducedRef.current ? "instant" : "smooth" });
  }, []);

  useEffect(() => {
    const track = trackRef.current, canvas = canvasRef.current;
    if (!track || !canvas) return;
    const reduced = (reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const small = window.matchMedia("(max-width: 1023px)").matches;
    // Smallest frame set that still covers the canvas at this screen's pixel density.
    const need = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
    const width = [...sequence.widths].sort((a, b) => a - b).find((w) => w >= need) ?? Math.max(...sequence.widths);
    const rests = sequence.stages.map((s) => s.rest);
    const seq = new FrameSequence(
      canvas,
      sequence.frameCount,
      (i) => `${sequence.basePath}/${width}/frame-${String(i + 1).padStart(sequence.pad, "0")}.${sequence.ext}`,
      [0, ...rests],
      small ? 4 : 6,
      reduced || saveData ? new Set([0, ...rests]) : undefined,
    );

    let raf = 0;
    const update = () => {
      raf = 0;
      const progress = readProgress();
      const frame = Math.round(progress * last);
      const s = stageOfFrame(frame);
      // Reduced motion: step between completed stages instead of scrubbing the assembly.
      seq.show(reduced ? (frame === 0 ? 0 : sequence.stages[s].rest) : frame);
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      setStage(s);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    // Frames start downloading only once the section is approaching the viewport.
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { seq.start(); io.disconnect(); }
    }, { rootMargin: "150% 0px" });
    io.observe(track);

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
      seq.destroy();
    };
  }, [readProgress]);

  // Jump to a stage's completed state, remembering exactly where the visitor was.
  const goTo = useCallback((s: number) => {
    if (!trackRef.current || s < 0 || s >= sequence.stages.length) return;
    const progress = readProgress();
    setPrevious({ progress, stage: stageOfFrame(Math.round(progress * last)) });
    scrollToProgress(sequence.stages[s].rest / last);
  }, [readProgress, scrollToProgress]);

  const goBack = useCallback(() => {
    if (!previous || !trackRef.current) return;
    scrollToProgress(previous.progress);
    setPrevious(null);
  }, [previous, scrollToProgress]);

  const current = floatingStages[stage];
  const returnControl = previous && (
    <button type="button" onClick={goBack} className="flex cursor-pointer items-center gap-2 border-b border-[#9a6437] pb-1 text-left text-[0.7rem] text-[#211e1a]">
      <CornerUpLeft size={13} className="shrink-0 text-[#9a6437]" />
      <span>Return to where you were — {two(previous.stage + 1)} {floatingStages[previous.stage].title}</span>
    </button>
  );

  return (
    <section id="capabilities" className="workflow-section">
      <div className="workflow-header">
        <div>
          <h2>One floor.<br /><em>Every layer.</em></h2>
        </div>
        <p>From first drawing to final handover, one team coordinates every sequence, specialist and quality check behind a complete interior.</p>
      </div>

      <div ref={trackRef} className="relative mt-16 lg:mt-24" style={{ height: `calc(100svh + ${sequence.stages.length * STAGE_SCROLL_VH}vh)` }}>
        <div className="sticky top-0 flex h-svh flex-col gap-4 pb-6 pt-24 lg:grid lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.18fr)] lg:items-center lg:gap-4 lg:pb-10">
          {/* Stage text + navigation */}
          <div className="order-2 flex min-h-0 flex-col lg:order-1">
            <div aria-live="polite">
              <p className="flex items-baseline gap-3 text-[0.65rem] uppercase tracking-[0.26em] text-[#9a6437]">
                <span className="font-serif text-4xl tracking-normal lg:text-6xl">{two(stage + 1)}</span>
                <span className="font-serif text-4xl tracking-normal lg:text-6xl">/ {two(floatingStages.length)}</span>
              </p>
              <h3 className="mt-3 font-serif text-[2rem] leading-[1.05] text-[#211e1a] lg:mt-5 lg:text-[3.1rem]">{current.title}</h3>
              <p className="mt-2 text-[0.66rem] uppercase tracking-[0.16em] text-[#6b6358] lg:mt-3">{current.zone}</p>
              <p className="mt-3 min-h-[6.5rem] max-w-xl text-base leading-relaxed text-[#5a5248] lg:mt-5 lg:min-h-[7.5rem] lg:text-[1.16rem]">{current.text}</p>
            </div>

            <div className="mt-3 h-px w-full bg-[#211e1a]/15 lg:mt-6" aria-hidden="true">
              <div ref={barRef} className="h-px origin-left bg-[#9a6437]" style={{ transform: "scaleX(0)" }} />
            </div>

            {/* Desktop: two-column stage list */}
            <ol className="mt-6 hidden grid-cols-2 gap-x-6 lg:grid" aria-label="Construction stages">
              {floatingStages.map((item, i) => (
                <li key={item.title}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === stage ? "step" : undefined}
                    className={`flex w-full cursor-pointer gap-3 border-b py-[0.45rem] text-left text-[0.76rem] leading-snug transition-colors ${i === stage ? "border-[#9a6437] text-[#211e1a]" : i < stage ? "border-[#211e1a]/10 text-[#5a5248] hover:text-[#211e1a]" : "border-[#211e1a]/10 text-[#6b6358] hover:text-[#211e1a]"}`}
                  >
                    <span className="text-[#9a6437]">{two(i + 1)}</span>
                    <span>{item.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-5 hidden min-h-7 lg:block">{returnControl}</div>

            {/* Mobile: previous / stage picker / next */}
            <div className="mt-3 flex items-center gap-2 lg:hidden">
              <button type="button" onClick={() => goTo(stage - 1)} disabled={stage === 0} aria-label="Previous stage" className="grid h-11 w-11 shrink-0 place-items-center border border-[#211e1a]/25 text-[#211e1a] disabled:opacity-30">
                <ChevronLeft size={16} />
              </button>
              <select
                value={stage}
                onChange={(e) => goTo(Number(e.target.value))}
                aria-label="Jump to a construction stage"
                className="h-11 min-w-0 flex-1 border border-[#211e1a]/25 bg-transparent px-3 text-xs text-[#211e1a]"
              >
                {floatingStages.map((item, i) => <option key={item.title} value={i}>{two(i + 1)} · {item.title}</option>)}
              </select>
              <button type="button" onClick={() => goTo(stage + 1)} disabled={stage === floatingStages.length - 1} aria-label="Next stage" className="grid h-11 w-11 shrink-0 place-items-center border border-[#211e1a]/25 text-[#211e1a] disabled:opacity-30">
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="mt-3 min-h-7 lg:hidden">{returnControl}</div>
          </div>

          {/* Floating construction model: rendered on the page colour, so there is no frame around it */}
          <div className="relative order-1 w-full shrink-0 lg:order-2 lg:h-full lg:min-h-0 lg:shrink" style={{ aspectRatio: sequence.aspect }}>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Construction model, stage ${stage + 1} of ${floatingStages.length}: ${current.title}`}
              className="absolute inset-0 h-full w-full object-contain"
            />
          </div>
        </div>
      </div>

      <div className="service-scope">
        <p className="eyebrow">Full-spectrum delivery</p>
        <div>{endToEndServices.map((service) => <span key={service}>{service}</span>)}</div>
      </div>
    </section>
  );
}
