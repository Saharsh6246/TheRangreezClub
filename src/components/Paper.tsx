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
      {children}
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

/** The little paint flicks from the club's posters. */
export function Flicks({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" fill="currentColor" className={className} aria-hidden="true">
      <path d="M50 57C43 38 28 27 12 24C3 23 0 34 8 37C22 41 37 45 50 57Z" />
      <path d="M57 44C58 28 53 13 43 4C36 -1 28 6 32 13C39 24 50 31 57 44Z" />
    </svg>
  );
}

const ICONS = {
  date: "M5 8h30v27H5zM5 16h30M13 4v8M27 4v8M12 22h3M19 22h3M26 22h3M12 28h3M19 28h3",
  time: "M20 4a16 16 0 1 0 0 32a16 16 0 1 0 0-32M20 11v10l7 4",
  venue: "M20 37C11 26 7 21 7 15a13 13 0 0 1 26 0c0 6-4 11-13 22zM20 10a5 5 0 1 0 0 10a5 5 0 1 0 0-10",
  // A ticket
  fee: "M4 11h32v6a3.5 3.5 0 0 0 0 7v6H4v-6a3.5 3.5 0 0 0 0-7zM26 11v3M26 19v3M26 27v3",
};

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="block h-8 w-8 shrink-0"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
