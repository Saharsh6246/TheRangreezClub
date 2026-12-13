import React from "react";

interface CrestProps {
  className?: string;
  compact?: boolean;
}

/**
 * Full brand crest echoing The Rangrez Club's Instagram reveal:
 * EST. 2026 arc, groovy display wordmark, palette, paintbrush, splashes & sparkles.
 */
export function RangrezCrest({ className = "", compact = false }: CrestProps) {
  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {!compact && (
        <div className="mb-2 flex items-center gap-3 text-xs tracking-[0.28em] uppercase font-semibold text-parchment/90">
          <span className="h-[1px] w-7 bg-parchment/60" />
          <span>EST. 2026</span>
          <span className="h-[1px] w-7 bg-parchment/60" />
        </div>
      )}

      <div className="relative px-8 py-2">
        <SparkleIcon
          className="absolute -left-1 top-3 w-5 h-5 text-parchment paper-boil-idle"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 64 80"
          className="absolute -right-3 -top-2 w-10 h-12 text-parchment paper-shake-slow"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M48 6C51 12 45 20 39 24C34 27 30 23 32 18C35 12 43 8 48 6Z"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M35 23L16 64C14.8 66.5 17.5 68.5 19.6 66.8L40 27"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="M31 32L37 35" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>

        <svg
          viewBox="0 0 56 56"
          className="hidden sm:block absolute -left-8 top-12 w-11 h-11 text-parchment/95 paper-shake-hover"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M40 28C29 20 18 11 10 12C5 13 9 20 18 24C27 28 36 30 40 28Z" />
          <path d="M36 34C24 33 13 33 8 38C5 41 11 45 19 42C27 39 33 36 36 34Z" />
          <circle cx="14" cy="28" r="2.6" />
          <circle cx="28" cy="14" r="2.2" />
        </svg>

        <svg
          viewBox="0 0 56 56"
          className="hidden sm:block absolute -right-9 top-14 w-11 h-11 text-parchment/95 paper-shake-hover"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 28C23 20 35 12 43 13C48 14 44 21 35 25C26 29 17 30 12 28Z" />
          <path d="M16 35C28 35 39 36 44 41C47 44 40 47 33 44C25 41 19 37 16 35Z" />
          <circle cx="38" cy="29" r="2.5" />
        </svg>

        {!compact && (
          <svg
            viewBox="0 0 88 64"
            className="hidden sm:block absolute -left-8 bottom-0 w-14 h-11 text-parchment paper-shake-slow"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M44 10C23 10 8 22 10 36C12 48 25 54 37 52C44 51 46 46 43 42C40 38 45 35 51 37C58 39 67 45 74 39C81 33 77 10 44 10Z"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            <circle cx="27" cy="27" r="3.4" fill="currentColor" />
            <circle cx="40" cy="21" r="3.4" fill="currentColor" />
            <circle cx="54" cy="23" r="3.4" fill="currentColor" />
            <circle cx="24" cy="39" r="3.4" fill="currentColor" />
            <circle cx="62" cy="32" r="4" stroke="currentColor" strokeWidth="2.2" />
          </svg>
        )}

        <div className="text-center leading-[0.9] font-display text-parchment drop-shadow-[0_4px_14px_rgba(32,2,3,0.55)]">
          <div className={compact ? "text-2xl sm:text-3xl italic" : "text-3xl sm:text-5xl italic"}>
            The
          </div>
          <div
            className={
              compact
                ? "text-4xl sm:text-5xl -mt-1 tracking-tight"
                : "text-5xl sm:text-7xl md:text-[5.25rem] -mt-1 tracking-tight"
            }
          >
            Rangrez
          </div>
          <div
            className={
              compact
                ? "text-3xl sm:text-4xl -mt-1"
                : "text-4xl sm:text-6xl md:text-[4.25rem] -mt-1"
            }
          >
            Club
          </div>
        </div>

        <SparkleIcon
          className="absolute right-2 bottom-1 w-6 h-6 text-parchment paper-boil-idle"
          aria-hidden="true"
        />
      </div>

      {!compact && (
        <>
          <div className="mt-3 text-center">
            <p className="font-hand text-lg sm:text-xl tracking-[0.14em] uppercase text-parchment font-bold">
              CREATE. CONNECT. COLOUR OUTSIDE.
            </p>
            <svg
              viewBox="0 0 280 14"
              className="mx-auto mt-0.5 w-52 sm:w-64 h-3 text-parchment/85"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 8C42 2 84 12 138 6C192 1 236 11 276 5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <SparkleIcon className="w-4 h-4 text-parchment" />
            <div className="rounded-full border-[1.5px] border-parchment/85 px-5 py-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-parchment">
              ART WORKSHOPS &bull; CREATIVE EXPERIENCES
            </div>
            <SparkleIcon className="w-4 h-4 text-parchment" />
          </div>
        </>
      )}
    </div>
  );
}

export function SparkleIcon({
  className = "w-5 h-5",
  ...props
}: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M12 1C12.9 7.6 16.4 11.1 23 12C16.4 12.9 12.9 16.4 12 23C11.1 16.4 7.6 12.9 1 12C7.6 11.1 11.1 7.6 12 1Z" />
    </svg>
  );
}

/**
 * Irregular, multi-frequency hand-torn paper path (0..1200 x 0..90)
 * mimicking real ripped construction paper rather than uniform zigzags.
 */
export const ORGANIC_TORN_LOWER_PATH =
  "M0,44 L14,38 L29,47 L46,35 L60,41 L73,29 L91,34 L106,24 L123,32 L139,21 L157,28 L174,36 L191,25 L209,33 L228,19 L247,26 L263,37 L282,29 L298,40 L317,31 L336,44 L354,35 L371,48 L389,39 L406,51 L425,42 L443,53 L461,44 L479,32 L498,41 L516,27 L535,36 L553,22 L572,30 L590,18 L609,28 L628,21 L646,31 L664,17 L683,26 L702,15 L721,24 L740,18 L758,29 L777,22 L795,35 L814,27 L832,39 L850,31 L869,43 L887,36 L906,49 L924,41 L942,52 L960,44 L979,34 L997,43 L1016,30 L1035,39 L1054,26 L1073,35 L1091,23 L1110,33 L1128,25 L1147,36 L1165,28 L1183,38 L1200,31 L1200,90 L0,90 Z";

export const ORGANIC_TORN_LOWER_CLIP =
  "polygon(0% 49%, 1.2% 42%, 2.4% 52%, 3.8% 39%, 5% 46%, 6.1% 32%, 7.6% 38%, 8.8% 27%, 10.2% 36%, 11.6% 23%, 13.1% 31%, 14.5% 40%, 15.9% 28%, 17.4% 37%, 19% 21%, 20.6% 29%, 21.9% 41%, 23.5% 32%, 24.8% 44%, 26.4% 34%, 28% 49%, 29.5% 39%, 30.9% 53%, 32.4% 43%, 33.8% 57%, 35.4% 47%, 36.9% 59%, 38.4% 49%, 39.9% 36%, 41.5% 46%, 43% 30%, 44.6% 40%, 46.1% 24%, 47.7% 33%, 49.2% 20%, 50.8% 31%, 52.3% 23%, 53.8% 34%, 55.3% 19%, 56.9% 29%, 58.5% 17%, 60.1% 27%, 61.7% 20%, 63.2% 32%, 64.8% 24%, 66.3% 39%, 67.8% 30%, 69.3% 43%, 70.8% 34%, 72.4% 48%, 73.9% 40%, 75.5% 54%, 77% 46%, 78.5% 58%, 80% 49%, 81.6% 38%, 83.1% 48%, 84.7% 33%, 86.2% 43%, 87.8% 29%, 89.4% 39%, 90.9% 26%, 92.5% 37%, 94% 28%, 95.6% 40%, 97.1% 31%, 98.6% 42%, 100% 34%, 100% 100%, 0% 100%)";

/**
 * Physical torn paper seam between sections:
 * Top surface uses real crumpled paper class, and bottom surface rises with
 * a jagged hand-torn fibrous rim + drop shadow + real crumpled paper texture.
 */
export function TornDivider({
  topPaper = "crimson",
  bottomPaper = "cream",
  flip = false,
  stickerLeft,
  stickerRight,
  className = "",
}: {
  topPaper?: "cream" | "crimson" | "deep";
  bottomPaper?: "cream" | "crimson" | "deep";
  flip?: boolean;
  stickerLeft?: React.ReactNode;
  stickerRight?: React.ReactNode;
  className?: string;
}) {
  const topClass =
    topPaper === "cream"
      ? "bg-paper-cream"
      : topPaper === "deep"
        ? "bg-oxblood-deep"
        : "bg-paper-crimson";

  const bottomClass =
    bottomPaper === "cream"
      ? "bg-paper-cream"
      : bottomPaper === "deep"
        ? "bg-oxblood-deep"
        : "bg-paper-crimson";

  return (
    <div
      className={`relative w-full h-14 sm:h-20 select-none ${topClass} ${className}`}
    >
      {/* White fibrous deckled under-edge + realistic cast shadow */}
      <svg
        viewBox="0 0 1200 90"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          flip ? "scale-x-[-1]" : ""
        }`}
        style={{ filter: "drop-shadow(0 -5px 7px rgba(24, 2, 3, 0.34))" }}
        aria-hidden="true"
      >
        <path d={ORGANIC_TORN_LOWER_PATH} fill="#FAF6F0" transform="translate(0, -4)" />
      </svg>

      {/* Clipped crumpled-paper bottom sheet overlapping cleanly */}
      <div
        className={`pointer-events-none absolute inset-0 h-full w-full ${bottomClass} ${
          flip ? "scale-x-[-1]" : ""
        }`}
        style={{ clipPath: ORGANIC_TORN_LOWER_CLIP }}
        aria-hidden="true"
      />

      {/* Optional cut-out felt/paper stickers sitting right on the torn seam */}
      {stickerLeft && (
        <div className="pointer-events-none absolute -top-5 left-4 sm:left-14 z-20">
          {stickerLeft}
        </div>
      )}
      {stickerRight && (
        <div className="pointer-events-none absolute -top-6 right-4 sm:right-16 z-20">
          {stickerRight}
        </div>
      )}
    </div>
  );
}

/**
 * Cut-out construction-paper flower sticker (inspired by the felt/paper flower
 * sitting on the torn seam in the user's reference slide).
 */
export function PaperFlowerSticker({
  petalColor = "#D9A441",
  centerColor = "#FAF6F0",
  className = "w-14 h-14 sm:w-16 sm:h-16",
}: {
  petalColor?: string;
  centerColor?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} paper-cutout-shadow paper-boil-idle`}
      aria-hidden="true"
    >
      <defs>
        <filter id="feltTooth" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
          <feBlend in="SourceGraphic" in2="gray" mode="multiply" />
        </filter>
      </defs>
      <g filter="url(#feltTooth)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <circle
            key={deg}
            cx={50 + 22 * Math.cos((deg * Math.PI) / 180)}
            cy={50 + 22 * Math.sin((deg * Math.PI) / 180)}
            r="19"
            fill={petalColor}
          />
        ))}
        <circle cx="50" cy="50" r="15" fill={centerColor} />
      </g>
    </svg>
  );
}

/**
 * Cut-out curly paper arrow sticker (inspired by the pink felt curly arrow
 * crossing the torn paper seam in the user's reference slide).
 */
export function PaperCurlyArrow({
  color = "#E6648B",
  className = "w-24 h-14 sm:w-28 sm:h-16",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 140 80"
      fill="none"
      className={`${className} paper-cutout-shadow paper-boil-idle`}
      aria-hidden="true"
    >
      <path
        d="M12 14 C16 44, 44 54, 52 34 C58 19, 38 15, 36 32 C34 50, 66 60, 82 40 C90 28, 72 24, 72 39 C72 56, 98 62, 122 48"
        stroke={color}
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M106 34 L128 46 L112 65"
        stroke={color}
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Halftone-dot illustrated pinching hand inspired by "@therangrezclub" teaser post.
 */
export function HalftonePinchHand({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 300" className={className} fill="none" aria-hidden="true">
      <defs>
        <pattern id="rangrezHalftone" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="2.1" fill="#7A0B0D" />
        </pattern>
        <pattern id="rangrezHalftoneDense" width="5.5" height="5.5" patternUnits="userSpaceOnUse">
          <circle cx="2.75" cy="2.75" r="2.1" fill="#4A0809" />
        </pattern>
      </defs>

      <path
        d="M350 296 L216 296 C198 250 184 226 154 208 C122 190 92 178 72 162 C55 148 64 128 84 132 C108 137 132 152 158 164 C166 146 158 122 142 104 C126 86 100 84 82 78 C64 72 64 52 86 48 C118 42 164 40 202 54 C242 68 274 100 306 144 C328 174 342 224 350 296 Z"
        fill="url(#rangrezHalftone)"
      />
      <path
        d="M210 112 C230 132 238 166 218 190 C200 210 176 196 178 168 C180 144 192 120 210 112 Z"
        fill="url(#rangrezHalftoneDense)"
        opacity="0.85"
      />
      <path
        d="M84 50 C118 43 162 42 200 55 M74 162 C58 148 65 131 85 133"
        stroke="#4A0809"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
