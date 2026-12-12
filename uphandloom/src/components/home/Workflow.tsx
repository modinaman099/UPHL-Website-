"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { endToEndServices } from "@/data/company";
import { workflowStages } from "@/data/workflow";
import sequence from "@/data/workflow-sequence.json";
import { FrameSequence } from "./workflow/frameSequence";

const STAGE_SCROLL_VH = 60; // scroll distance each stage occupies while the section is pinned
const last = sequence.frameCount - 1;
const two = (n: number) => String(n).padStart(2, "0");
const stageOfFrame = (frame: number) => {
  let s = 0;
  while (s < sequence.stages.length - 1 && sequence.stages[s + 1].start <= frame) s++;
  return s;
};

export default function Workflow() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const reducedRef = useRef(false);
  const [stage, setStage] = useState(0);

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
      const rect = track.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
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
  }, []);

  // Stage navigation moves the page scroll, so scroll stays the single source of truth.
  const goTo = useCallback((s: number) => {
    const track = trackRef.current;
    if (!track || s < 0 || s >= sequence.stages.length) return;
    const rect = track.getBoundingClientRect();
    const top = window.scrollY + rect.top + (sequence.stages[s].rest / last) * (rect.height - window.innerHeight);
    window.scrollTo({ top, behavior: reducedRef.current ? "instant" : "smooth" });
  }, []);

  const current = workflowStages[stage];

  return (
    <section id="capabilities" className="workflow-section">
      <div className="workflow-header">
        <div>
          <p className="eyebrow">01 / From shell to handover</p>
          <h2>One floor.<br /><em>Every layer.</em></h2>
        </div>
        <p>From the first drawing to final handover, one team coordinates the sequence, specialists and quality checks behind a complete interior.</p>
      </div>

      <div ref={trackRef} className="relative mt-16 lg:mt-24" style={{ height: `calc(100svh + ${sequence.stages.length * STAGE_SCROLL_VH}vh)` }}>
        <div className="sticky top-0 flex h-svh flex-col gap-5 pb-6 pt-24 lg:grid lg:grid-cols-[minmax(0,0.5fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pb-10">
          {/* Stage text + navigation */}
          <div className="order-2 flex min-h-0 flex-col lg:order-1">
            <div aria-live="polite">
              <p className="flex items-baseline gap-3 text-[0.65rem] uppercase tracking-[0.26em] text-[#9a6437]">
                <span className="font-serif text-4xl tracking-normal lg:text-6xl">{two(stage + 1)}</span>
                <span>/ {two(workflowStages.length)} — Execution workflow</span>
              </p>
              <h3 className="mt-3 font-serif text-[1.7rem] leading-[1.05] text-[#211e1a] lg:mt-5 lg:text-[2.6rem]">{current.title}</h3>
              <p className="mt-3 min-h-[5.5rem] max-w-md text-sm leading-relaxed text-[#645d54] lg:mt-5 lg:min-h-[6.5rem] lg:text-[0.95rem]">{current.text}</p>
            </div>

            <div className="mt-4 h-px w-full bg-[#211e1a]/15 lg:mt-6" aria-hidden="true">
              <div ref={barRef} className="h-px origin-left bg-[#9a6437]" style={{ transform: "scaleX(0)" }} />
            </div>

            {/* Desktop: all 16 stages visible */}
            <ol className="mt-6 hidden grid-cols-2 gap-x-6 lg:grid" aria-label="Construction stages">
              {workflowStages.map((item, i) => (
                <li key={item.title}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === stage ? "step" : undefined}
                    className={`flex w-full cursor-pointer gap-3 border-b py-[0.45rem] text-left text-[0.7rem] leading-snug transition-colors ${i === stage ? "border-[#9a6437] text-[#211e1a]" : i < stage ? "border-[#211e1a]/10 text-[#645d54] hover:text-[#211e1a]" : "border-[#211e1a]/10 text-[#9b948a] hover:text-[#211e1a]"}`}
                  >
                    <span className="text-[#9a6437]">{two(i + 1)}</span>
                    <span>{item.title}</span>
                  </button>
                </li>
              ))}
            </ol>

            {/* Mobile: previous / stage picker / next */}
            <div className="mt-4 flex items-center gap-2 lg:hidden">
              <button type="button" onClick={() => goTo(stage - 1)} disabled={stage === 0} aria-label="Previous stage" className="grid h-11 w-11 shrink-0 place-items-center border border-[#211e1a]/25 text-[#211e1a] disabled:opacity-30">
                <ChevronLeft size={16} />
              </button>
              <select
                value={stage}
                onChange={(e) => goTo(Number(e.target.value))}
                aria-label="Jump to a construction stage"
                className="h-11 min-w-0 flex-1 border border-[#211e1a]/25 bg-transparent px-3 text-xs text-[#211e1a]"
              >
                {workflowStages.map((item, i) => <option key={item.title} value={i}>{two(i + 1)} · {item.title}</option>)}
              </select>
              <button type="button" onClick={() => goTo(stage + 1)} disabled={stage === workflowStages.length - 1} aria-label="Next stage" className="grid h-11 w-11 shrink-0 place-items-center border border-[#211e1a]/25 text-[#211e1a] disabled:opacity-30">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Construction visualisation */}
          <div className="relative order-1 w-full shrink-0 lg:order-2 lg:h-full lg:shrink" style={{ aspectRatio: sequence.aspect }}>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Construction visualisation, stage ${stage + 1} of ${workflowStages.length}: ${current.title}`}
              className="absolute inset-0 h-full w-full object-contain"
            />
            {sequence.temporary && (
              <span className="absolute left-0 top-0 border border-[#9a6437]/50 px-2 py-1 text-[0.55rem] uppercase tracking-[0.18em] text-[#9a6437]">
                Temporary previsualisation
              </span>
            )}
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
