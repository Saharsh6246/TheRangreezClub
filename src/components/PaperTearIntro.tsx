"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Sparkles } from "lucide-react";
import {
  ORGANIC_TORN_LOWER_PATH,
  PaperCurlyArrow,
  PaperFlowerSticker,
  RangrezCrest,
  SparkleIcon,
} from "./RangrezArtwork";

gsap.registerPlugin(ScrollTrigger);

interface PaperTearIntroProps {
  onBookFeatured: () => void;
  onExploreWorkshops: () => void;
}

const TOP_ORGANIC_TEAR_PATH =
  "M0,0 L1200,0 L1200,52 L1182,63 L1164,49 L1145,67 L1126,53 L1108,71 L1088,56 L1069,69 L1050,50 L1031,64 L1012,46 L993,61 L974,48 L955,66 L936,52 L917,68 L898,54 L879,72 L860,57 L841,69 L822,49 L803,63 L784,45 L765,59 L746,44 L727,62 L708,47 L689,65 L670,51 L651,69 L632,54 L613,71 L594,55 L575,67 L556,48 L537,62 L518,45 L499,60 L479,47 L460,65 L441,50 L422,68 L403,53 L384,70 L365,56 L346,68 L327,49 L308,64 L289,46 L270,61 L251,48 L232,66 L213,52 L194,69 L175,55 L156,72 L137,57 L118,69 L99,51 L80,65 L61,48 L42,63 L22,50 L0,60 Z";

export function PaperTearIntro({
  onBookFeatured,
  onExploreWorkshops,
}: PaperTearIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const topSheetRef = useRef<HTMLDivElement>(null);
  const bottomSheetRef = useRef<HTMLDivElement>(null);
  const crestRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [isFullyTorn, setIsFullyTorn] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setIsFullyTorn(true);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=1050",
          scrub: 0.75,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            setIsFullyTorn(self.progress > 0.78);
          },
        },
      });

      tl.to(
        topSheetRef.current,
        {
          yPercent: -105,
          rotate: -1.6,
          ease: "power2.inOut",
        },
        0
      )
        .to(
          bottomSheetRef.current,
          {
            yPercent: 105,
            rotate: 1.6,
            ease: "power2.inOut",
          },
          0
        )
        .to(
          hintRef.current,
          {
            opacity: 0,
            y: 18,
            scale: 0.94,
            ease: "power1.out",
          },
          0
        )
        .fromTo(
          crestRef.current,
          { scale: 0.88, opacity: 0.92 },
          { scale: 1, opacity: 1, ease: "power2.out" },
          0.1
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, ease: "power2.out" },
          0.55
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleRipOpenNow = () => {
    if (!containerRef.current) return;
    const targetY = containerRef.current.offsetTop + 1070;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <section
      ref={containerRef}
      className="relative h-screen w-full overflow-hidden bg-paper-crimson"
      aria-label="The Rangrez Club torn paper introduction"
    >
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-45" />

      {/* Cut-out paper stickers on the revealed crimson sheet */}
      <SparkleIcon className="absolute left-[9%] top-[18%] w-5 h-5 text-parchment/45 paper-boil-idle" />
      <PaperFlowerSticker
        petalColor="#D9A441"
        centerColor="#FAF6F0"
        className="hidden sm:block absolute right-[8%] top-[16%] w-16 h-16"
      />
      <SparkleIcon className="hidden sm:block absolute left-[16%] bottom-[22%] w-4 h-4 text-parchment/35 paper-boil-idle" />

      {/* Center Revealed Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 pt-14 pb-10">
        <div ref={crestRef} className="max-w-2xl text-center">
          <RangrezCrest />
        </div>

        <div
          ref={ctaRef}
          className={`mt-7 flex flex-wrap items-center justify-center gap-4 transition-opacity duration-300 ${
            isFullyTorn ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={onBookFeatured}
            className="ink-pill inline-flex items-center gap-2.5 rounded-full bg-paper-cream px-7 py-3.5 text-sm sm:text-base font-bold uppercase tracking-wider text-oxblood cursor-pointer paper-shake-hover"
          >
            <Sparkles className="w-4 h-4 text-scarlet" />
            <span>Book Dec 27 Workshop</span>
          </button>

          <button
            type="button"
            onClick={onExploreWorkshops}
            className="inline-flex items-center gap-2 rounded-full border-2 border-parchment px-6 py-3.5 text-sm sm:text-base font-semibold uppercase tracking-wider text-parchment transition hover:bg-parchment/15 cursor-pointer"
          >
            <span>Explore Workshops</span>
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TOP TORN CREAM PAPER SHEET */}
      <div
        ref={topSheetRef}
        className={`absolute inset-x-0 top-0 z-20 h-[40%] bg-paper-cream text-espresso ${
          isFullyTorn ? "pointer-events-none" : ""
        }`}
        style={{
          filter: "drop-shadow(0 12px 18px rgba(24, 2, 3, 0.45))",
        }}
      >
        <div className="relative z-10 flex h-full flex-col items-center justify-between px-6 pt-14 sm:pt-20 pb-8 text-center">
          <div className="ink-pill inline-flex items-center gap-2.5 rounded-full bg-paper-ivory px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-ink">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-oxblood text-[10px] text-parchment">
              01
            </span>
            <span>Hyderabad &bull; Est. 2026</span>
          </div>

          <p className="max-w-md font-hand text-2xl sm:text-3xl font-bold text-oxblood -rotate-1">
            Art out of the studio &amp; into the open...
          </p>
        </div>

        {/* Organic Hand-Torn Bottom Paper Lip */}
        <svg
          viewBox="0 0 1200 84"
          preserveAspectRatio="none"
          className="absolute -bottom-[58px] left-0 h-[60px] w-full pointer-events-none"
          aria-hidden="true"
        >
          <path d={TOP_ORGANIC_TEAR_PATH} fill="#FAF6F0" transform="translate(0, 5)" />
          <path d={TOP_ORGANIC_TEAR_PATH} fill="#F4EDE2" />
        </svg>

        {/* Cut-out curly paper arrow & flower sitting on the torn seam */}
        <PaperCurlyArrow
          color="#E6648B"
          className="absolute -bottom-11 left-4 sm:left-14 z-30 w-24 h-14 sm:w-28 sm:h-16 rotate-6"
        />
        <PaperFlowerSticker
          petalColor="#D9A441"
          centerColor="#FAF6F0"
          className="absolute -bottom-9 right-5 sm:right-16 z-30 w-14 h-14 sm:w-16 sm:h-16"
        />
      </div>

      {/* BOTTOM TORN CREAM PAPER SHEET */}
      <div
        ref={bottomSheetRef}
        className={`absolute inset-x-0 bottom-0 z-20 h-[39%] bg-paper-cream text-espresso ${
          isFullyTorn ? "pointer-events-none" : ""
        }`}
        style={{
          filter: "drop-shadow(0 -12px 18px rgba(24, 2, 3, 0.45))",
        }}
      >
        {/* Organic Hand-Torn Top Paper Lip */}
        <svg
          viewBox="0 0 1200 90"
          preserveAspectRatio="none"
          className="absolute -top-[62px] left-0 h-[64px] w-full pointer-events-none"
          aria-hidden="true"
        >
          <path d={ORGANIC_TORN_LOWER_PATH} fill="#FAF6F0" transform="translate(0, -5)" />
          <path d={ORGANIC_TORN_LOWER_PATH} fill="#F4EDE2" />
        </svg>

        <div
          ref={hintRef}
          className="relative z-10 flex h-full flex-col items-center justify-center gap-4 px-6 text-center"
        >
          <button
            type="button"
            onClick={handleRipOpenNow}
            className="group relative inline-flex items-center gap-3 rounded-[46%_54%_48%_52%/55%_45%_55%_45%] bg-paper-crimson px-8 py-3.5 font-hand text-2xl sm:text-3xl font-bold text-parchment shadow-[4px_6px_0px_rgba(43,5,6,0.3)] transition hover:scale-[1.03] paper-shake-hover cursor-pointer"
          >
            <span>Scroll or Tap to Tear</span>
            <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-espresso/75">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            <span>Rip open the paper cover</span>
          </div>
        </div>
      </div>

      {/* Floating Skip Control when sealed */}
      {!isFullyTorn && (
        <button
          type="button"
          onClick={handleRipOpenNow}
          className="ink-pill fixed bottom-5 right-5 z-30 rounded-full bg-paper-ivory px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink cursor-pointer"
        >
          Skip Tear &darr;
        </button>
      )}
    </section>
  );
}
