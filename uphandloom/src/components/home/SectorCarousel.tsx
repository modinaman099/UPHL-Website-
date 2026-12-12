"use client";
/* eslint-disable @next/next/no-img-element -- plain <img>: slides resize with CSS transitions */

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { sectors, sectorsFeature } from "@/data/company";

const SWIPE_PX = 40;

export default function SectorCarousel() {
  const [active, setActive] = useState(() => sectors.findIndex((s) => s.title === "CORPORATE WORKPLACE"));
  const down = useRef<number | null>(null);
  const go = (i: number) => setActive(Math.max(0, Math.min(sectors.length - 1, i)));
  const credit = sectors[active].credit;

  return (
    <section id="projects" className="sectors-section" aria-roledescription="carousel" aria-label="Where we work">
      <div className="sectors-heading">
        <h2>Built for<br /><em>critical spaces.</em></h2>
        <p>From patient care and mission-critical operations to workplaces and institutions, each environment needs its own balance of performance, comfort and durability.</p>
      </div>

      <div
        className="sector-stage"
        onPointerDown={(e) => { down.current = e.clientX; }}
        onPointerUp={(e) => {
          if (down.current !== null && Math.abs(e.clientX - down.current) > SWIPE_PX) go(active + (e.clientX < down.current ? 1 : -1));
          down.current = null;
        }}
        onPointerCancel={() => { down.current = null; }}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") go(active - 1); if (e.key === "ArrowRight") go(active + 1); }}
      >
        {sectors.map((sector, i) => {
          const offset = Math.max(-3, Math.min(3, i - active));
          return (
            <button
              key={sector.title}
              type="button"
              className="sector-slide"
              data-offset={offset}
              aria-current={offset === 0}
              aria-label={`${i + 1} of ${sectors.length}: ${sector.title}`}
              tabIndex={Math.abs(offset) > 2 ? -1 : 0}
              onClick={() => go(i)}
            >
              <img src={sector.image} alt={`${sector.title.toLowerCase()} interior (placeholder photograph)`} draggable={false} />
              <span className="sector-label">{sector.title}</span>
            </button>
          );
        })}
      </div>

      <div className="carousel-controls">
        <button onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous"><ArrowLeft size={17} /></button>
        <span aria-live="polite">{String(active + 1).padStart(2, "0")} / {String(sectors.length).padStart(2, "0")}</span>
        <button onClick={() => go(active + 1)} disabled={active === sectors.length - 1} aria-label="Next"><ArrowRight size={17} /></button>
      </div>
      {credit && <p className="sector-credit">{credit}</p>}

      <div className="sector-feature">
        <h3>{sectorsFeature.heading}</h3>
        <p>{sectorsFeature.text}</p>
      </div>
    </section>
  );
}
