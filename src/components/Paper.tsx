import type { ReactNode } from "react";

/**
 * A crumpled cream sheet with hand-torn edges. The paper photo itself is cut by
 * the torn mask, and the white fibres and shadow sit just underneath it.
 */
export function Sheet({
  top = false,
  bottom = false,
  className = "",
  children,
}: {
  top?: boolean;
  bottom?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const cut = top && bottom ? "cut-both" : top ? "cut-top" : "cut-bottom";
  return (
    <div className={`sheet ${className}`}>
      {top && <div className="rim rim-top" aria-hidden="true" />}
      {bottom && <div className="rim rim-bottom" aria-hidden="true" />}
      <div className={`face ${cut}`} aria-hidden="true" />
      {children && <div className="relative">{children}</div>}
    </div>
  );
}

export function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1C12.9 7.6 16.4 11.1 23 12C16.4 12.9 12.9 16.4 12 23C11.1 16.4 7.6 12.9 1 12C7.6 11.1 11.1 7.6 12 1Z" />
    </svg>
  );
}

/** Rough paper surface shared by the cut-out stickers. */
function Felt({ id }: { id: string }) {
  return (
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" result="n" />
      <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 -0.32" result="specks" />
      <feComposite in="specks" in2="SourceGraphic" operator="in" result="tooth" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="tooth" />
      </feMerge>
    </filter>
  );
}

export function Flower({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`cutout ${className}`} aria-hidden="true">
      <Felt id="felt-flower" />
      <g filter="url(#felt-flower)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse key={deg} cx="50" cy="26" rx="17" ry="20" fill="#d9a441" transform={`rotate(${deg} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="14" fill="#f6f0e6" />
      </g>
    </svg>
  );
}

export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 80" fill="none" className={`cutout ${className}`} aria-hidden="true">
      <Felt id="felt-squiggle" />
      <g filter="url(#felt-squiggle)" stroke="#e6648b" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 14C16 44 44 54 52 34C58 19 38 15 36 32C34 50 66 60 82 40C90 28 72 24 72 39C72 56 98 62 122 48" />
        <path d="M106 34L128 46L112 65" />
      </g>
    </svg>
  );
}
