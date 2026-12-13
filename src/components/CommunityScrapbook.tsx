"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { Instagram, Sparkles } from "lucide-react";
import { SCRAPBOOK_MEMORIES } from "@/data/workshops";
import { PaperFlowerSticker } from "./RangrezArtwork";

gsap.registerPlugin(Draggable);

export function CommunityScrapbook() {
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      Draggable.create(".draggable-polaroid", {
        type: "x,y",
        bounds: boardRef.current,
        inertia: false,
        edgeResistance: 0.75,
        onPress() {
          gsap.to(this.target, { scale: 1.04, zIndex: 30, duration: 0.2 });
        },
        onRelease() {
          gsap.to(this.target, { scale: 1, zIndex: 10, duration: 0.25 });
        },
      });
    }, boardRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="scrapbook"
      className="relative bg-paper-cream text-espresso py-20 sm:py-28 overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="ink-pill inline-flex items-center gap-2 rounded-full bg-paper-ivory px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-ink">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-oxblood text-[10px] text-parchment">
                06
              </span>
              <span>Studio Scrapbook</span>
            </span>
            <h2 className="mt-4 font-serif-editorial italic text-4xl sm:text-5xl md:text-6xl font-extrabold text-oxblood leading-[1.02]">
              Colour belongs everywhere.
            </h2>
          </div>

          <p className="max-w-md text-sm sm:text-base font-medium text-espresso/85">
            Drag and toss our taped Polaroids across the paper board—just like swapping
            snapshots across a crowded cafe table in Hyderabad.
          </p>
        </div>

        {/* Interactive Paper Corkboard */}
        <div
          ref={boardRef}
          className="relative grid gap-8 md:grid-cols-3 rounded-xl border-2 border-dashed border-ink/40 bg-paper-ivory/75 p-6 sm:p-10 paper-card-shadow"
        >
          <PaperFlowerSticker
            petalColor="#E6648B"
            centerColor="#FAF6F0"
            className="hidden sm:block absolute -top-7 -right-5 z-20 w-16 h-16"
          />

          {SCRAPBOOK_MEMORIES.map((mem) => (
            <article
              key={mem.id}
              style={{ transform: `rotate(${mem.rotation}deg)` }}
              className="draggable-polaroid group relative cursor-grab active:cursor-grabbing rounded-xs bg-white p-3.5 pb-6 border-2 border-ink/85 paper-card-shadow select-none paper-shake-hover"
            >
              <div
                className={`absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-24 rotate-[-2deg] shadow-xs ${
                  mem.tapeColor === "crimson"
                    ? "bg-oxblood/90"
                    : mem.tapeColor === "gold"
                      ? "bg-gold/85"
                      : "masking-tape"
                }`}
              />

              <div className="relative aspect-[4/3] overflow-hidden rounded-xs bg-parchment-warm border border-ink/20">
                <img
                  src={mem.image}
                  alt={mem.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105 pointer-events-none"
                />
                <span className="absolute bottom-2 left-2 rounded-full border border-ink bg-paper-cream px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink">
                  {mem.tag}
                </span>
              </div>

              <div className="mt-4 px-1">
                <h3 className="font-display text-xl text-oxblood">{mem.title}</h3>
                <p className="mt-1 font-hand text-xl leading-tight text-ink">
                  {mem.caption}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Paper Cutout Instagram Callout */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-ink bg-paper-ivory px-6 py-5 paper-card-shadow -rotate-[0.4deg]">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-oxblood text-parchment paper-shake-hover">
              <Instagram className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-oxblood flex items-center gap-1.5">
                @therangrezclub <Sparkles className="w-3.5 h-3.5 text-gold" />
              </p>
              <p className="text-xs font-medium text-espresso/80">
                Follow behind-the-scenes drops, Hyderabad pop-ups &amp; seat alerts.
              </p>
            </div>
          </div>

          <a
            href="https://instagram.com/therangrezclub"
            target="_blank"
            rel="noreferrer"
            className="ink-pill inline-flex items-center gap-2 rounded-full bg-oxblood px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-parchment paper-shake-hover"
          >
            <span>Follow on Instagram</span>
            <span>&rarr;</span>
          </a>
        </div>
      </div>
    </section>
  );
}
