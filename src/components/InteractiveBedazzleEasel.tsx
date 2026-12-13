"use client";

import React, { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";

interface PlacedGem {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  shape: "round" | "emerald" | "pearl";
  rotation: number;
}

const GEM_SWATCHES = [
  { label: "Champagne Gold", color: "#D9A441", shape: "round" as const },
  { label: "Ruby Garnet", color: "#9C1216", shape: "emerald" as const },
  { label: "Rose Crystal", color: "#E6648B", shape: "emerald" as const },
  { label: "Ivory Pearl", color: "#FAF6F0", shape: "pearl" as const },
];

const INITIAL_CASCADE: PlacedGem[] = [
  { id: "g1", x: 58, y: 18, size: 16, color: "#E6648B", shape: "emerald", rotation: 14 },
  { id: "g2", x: 74, y: 24, size: 12, color: "#D9A441", shape: "round", rotation: 0 },
  { id: "g3", x: 64, y: 34, size: 14, color: "#FAF6F0", shape: "pearl", rotation: 0 },
  { id: "g4", x: 82, y: 38, size: 18, color: "#9C1216", shape: "emerald", rotation: -18 },
  { id: "g5", x: 52, y: 46, size: 10, color: "#D9A441", shape: "round", rotation: 0 },
  { id: "g6", x: 70, y: 52, size: 15, color: "#FAF6F0", shape: "pearl", rotation: 0 },
  { id: "g7", x: 85, y: 58, size: 13, color: "#E6648B", shape: "round", rotation: 10 },
  { id: "g8", x: 60, y: 66, size: 17, color: "#D9A441", shape: "emerald", rotation: 22 },
  { id: "g9", x: 76, y: 74, size: 12, color: "#9C1216", shape: "round", rotation: 0 },
  { id: "g10", x: 66, y: 83, size: 11, color: "#FAF6F0", shape: "pearl", rotation: 0 },
  { id: "g11", x: 86, y: 84, size: 14, color: "#D9A441", shape: "round", rotation: 0 },
  { id: "g12", x: 73, y: 92, size: 9, color: "#D9A441", shape: "round", rotation: 0 },
];

export function InteractiveBedazzleEasel() {
  const [gems, setGems] = useState<PlacedGem[]>(INITIAL_CASCADE);
  const [selectedSwatch, setSelectedSwatch] = useState(GEM_SWATCHES[2]);
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 50 });

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max(((e.clientX - rect.left) / rect.width) * 100, 6), 94);
    const y = Math.min(Math.max(((e.clientY - rect.top) / rect.height) * 100, 6), 94);

    const newGem: PlacedGem = {
      id: `gem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x,
      y,
      size: 11 + Math.floor(Math.random() * 8),
      color: selectedSwatch.color,
      shape: selectedSwatch.shape,
      rotation: Math.floor(Math.random() * 50) - 25,
    };

    setGems((prev) => [...prev.slice(-36), newGem]);
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Pinned Cream Paper Board Frame */}
      <div className="relative w-full rotate-[0.8deg] rounded-md border-2 border-ink bg-paper-cream p-5 sm:p-7 text-espresso paper-card-shadow">
        <div className="masking-tape absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-28 -rotate-2" />

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="ink-pill inline-flex items-center gap-1.5 rounded-full bg-paper-ivory px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
            <Sparkles className="w-3.5 h-3.5 text-oxblood" />
            Click Canvas To Bedazzle
          </span>
          <button
            type="button"
            onClick={() => setGems(INITIAL_CASCADE)}
            className="ink-pill inline-flex items-center gap-1 rounded-full bg-paper-ivory px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        {/* Easel + Clickable Canvas */}
        <div className="relative mx-auto w-64 sm:w-72 pt-2 pb-10">
          <div className="mx-auto h-3.5 w-8 rounded-t bg-[#9B6B3F] shadow-inner" />

          <div
            role="button"
            tabIndex={0}
            aria-label="Interactive bedazzle canvas — click anywhere to place a gemstone"
            onClick={handleCanvasClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setGems((prev) => [
                  ...prev.slice(-36),
                  {
                    id: `gem-${Date.now()}`,
                    x: 20 + Math.random() * 60,
                    y: 20 + Math.random() * 60,
                    size: 14,
                    color: selectedSwatch.color,
                    shape: selectedSwatch.shape,
                    rotation: 12,
                  },
                ]);
              }
            }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setPointerPos({
                x: ((e.clientX - rect.left) / rect.width) * 100,
                y: ((e.clientY - rect.top) / rect.height) * 100,
              });
            }}
            className="relative aspect-[4/3] w-full overflow-hidden rounded-xs border-2 border-espresso/30 bg-paper-ivory shadow-[3px_6px_0px_rgba(43,5,6,0.22)] cursor-crosshair select-none"
          >
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                background: `radial-gradient(circle 90px at ${pointerPos.x}% ${pointerPos.y}%, rgba(217,164,65,0.25), transparent 70%)`,
              }}
            />

            {gems.map((gem, idx) => (
              <span
                key={gem.id}
                style={{
                  left: `${gem.x}%`,
                  top: `${gem.y}%`,
                  width: `${gem.size}px`,
                  height: gem.shape === "emerald" ? `${gem.size * 1.25}px` : `${gem.size}px`,
                  backgroundColor: gem.color,
                  transform: `translate(-50%, -50%) rotate(${gem.rotation}deg)`,
                  animationDelay: `${(idx % 5) * 0.45}s`,
                }}
                className={`pointer-events-none absolute transition-transform duration-300 ${
                  gem.shape === "pearl"
                    ? "rounded-full shadow-[inset_-2px_-2px_4px_rgba(122,11,13,0.22),0_2px_4px_rgba(0,0,0,0.28)]"
                    : gem.shape === "emerald"
                      ? "rounded-[3px] border border-white/70 shadow-[inset_0_0_6px_rgba(255,255,255,0.75),0_3px_6px_rgba(0,0,0,0.35)] gem-glint"
                      : "rounded-full border border-white/75 shadow-[inset_0_0_5px_rgba(255,255,255,0.85),0_2px_5px_rgba(0,0,0,0.35)]"
                }`}
              />
            ))}
          </div>

          <div className="relative z-10 -mx-2 h-3 rounded-sm bg-[#8A5B32] shadow-md" />
          <div className="mx-auto flex w-44 justify-between px-4">
            <div className="h-9 w-2.5 -rotate-12 bg-[#754A25] rounded-b" />
            <div className="h-9 w-2.5 bg-[#663F1E] rounded-b" />
            <div className="h-9 w-2.5 rotate-12 bg-[#754A25] rounded-b" />
          </div>
        </div>

        {/* Inked Paper Gem Swatch Tray */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {GEM_SWATCHES.map((swatch) => {
            const active = swatch.label === selectedSwatch.label;
            return (
              <button
                key={swatch.label}
                type="button"
                onClick={() => setSelectedSwatch(swatch)}
                className={`ink-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                  active ? "bg-oxblood text-parchment" : "bg-paper-ivory text-ink"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-ink/40"
                  style={{ backgroundColor: swatch.color }}
                />
                <span>{swatch.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
