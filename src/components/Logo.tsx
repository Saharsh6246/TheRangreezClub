import { LOGO_PARTS, LOGO_VIEWBOX } from "@/lib/logo-art";

type Part = keyof typeof LOGO_PARTS;

/** One piece of the logo. Three drawings shown in turn make its lines shake. */
function Piece({ name, move = "", late = 0 }: { name: Part; move?: string; late?: number }) {
  const frames = LOGO_PARTS[name];
  return (
    <g className={`piece ${move}`} style={late ? { animationDelay: `${-late}s` } : undefined}>
      {frames.map((d, i) => (
        <path key={i} d={d} className={frames.length > 1 ? `frame frame-${i}` : undefined} />
      ))}
    </g>
  );
}

export function Logo() {
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      className="logo"
      fill="#fbeee0"
      fillRule="evenodd"
      role="img"
      aria-label="The Rangrez Club. Create. Connect. Colour outside."
    >
      <Piece name="estLines" />
      <Piece name="est" move="jitter" />
      <Piece name="palette" move="rock" />
      <Piece name="splashL" move="splash" />
      <Piece name="splashR" move="splash splash-r" late={0.3} />
      <Piece name="brush" move="paint" />
      <Piece name="dots" move="jitter" late={0.4} />
      <Piece name="star1" move="twinkle" />
      <Piece name="star2" move="twinkle" late={0.7} />
      <Piece name="star3" move="twinkle" late={1.3} />
      <Piece name="star4" move="twinkle" late={1.8} />
      <Piece name="star5" move="twinkle" late={0.4} />
      <Piece name="star6" move="twinkle" late={1.1} />
      <Piece name="word" move="jitter" late={0.2} />
      <Piece name="tagline" move="jitter" late={0.5} />
      <Piece name="swoosh" />
      <Piece name="pill" />
      <Piece name="pillText" move="jitter" late={0.15} />
    </svg>
  );
}
