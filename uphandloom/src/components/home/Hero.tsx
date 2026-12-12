"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // The background is a timeline, not a decoration: 0% scroll is the wide view
  // and 100% scroll has pushed into a close-up of the space.
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.22]);
  const textY = useTransform(scrollYProgress, [0, 0.5], [0, -60]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative h-[200vh]"
      style={{ isolation: "isolate" }}
    >
      {/* Sticky viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Scroll-driven background zoom */}
        <motion.div
          style={{ scale: bgScale }}
          className="absolute inset-0 origin-[55%_45%] will-change-transform"
        >
          <Image
            src="/images/hero.png"
            alt="Completed UP Handloom reception interior"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>

        {/* Single layered scrim — keeps the headline legible without muddying the photograph */}
        <div className="hero-scrim" />

        {/* Hero text, aligned to the same gutter as every section below */}
        <motion.div style={{ y: textY, opacity: textOpacity }} className="hero-copy u-gutter">
          <span className="rule-mark" aria-hidden="true" />

          <h1 className="hero-title">
            We don&apos;t just <span>design spaces.</span>
            <br />
            We engineer experiences.
          </h1>

          <p className="hero-lede">
            From bare shell to a fully furnished floor, we coordinate design, civil work, services, furniture and handover as one complete delivery.
          </p>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          style={{ opacity: textOpacity }}
          className="hero-scroll"
        >
          <span>Scroll</span>
          <i aria-hidden="true" />
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown size={13} className="text-[#B58A60]" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
