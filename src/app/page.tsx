"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Logo } from "@/components/Logo";
import { Flicks, Icon, Sheet, Sparkle } from "@/components/Paper";
import { INSTAGRAM_URL, SAMPLE, WEBSITE_CSV_URL, loadWorkshop, type Workshop } from "@/lib/workshop";

export default function Home() {
  // undefined = still loading, null = nothing to show.
  const [workshop, setWorkshop] = useState<Workshop | null | undefined>(
    WEBSITE_CSV_URL ? undefined : SAMPLE
  );
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    loadWorkshop().then(setWorkshop);
  }, []);

  const registerRef = useRef<HTMLAnchorElement>(null);
  const pinned = usePinnedButton(registerRef, workshop);
  const introRef = useRef<HTMLDivElement>(null);
  useTearOnScroll(introRef);

  const photo = workshop?.photo && !photoFailed ? workshop.photo : "";

  return (
    <main className="overflow-x-clip">
      {/* Torn paper that pulls apart as you scroll, showing the logo */}
      <div ref={introRef} className="intro">
        <div className="intro-view">
          <h1 className="intro-logo">
            <Logo />
          </h1>
          <div className="half half-top" aria-hidden="true">
            <div className="half-open">
              <Sheet bottom className="shake" />
            </div>
          </div>
          <div className="half half-bottom" aria-hidden="true">
            <div className="half-open">
              <Sheet top className="shake shake-b" />
              <div className="hint">
                <div className="brush-label wobble">
                  Scroll to reveal <span className="hint-arrow">↓</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 -mt-[7svh]">
        <Sheet top bottom className="shake shake-b" />
        <section
          aria-live="polite"
          aria-busy={workshop === undefined}
          className={`relative mx-auto grid min-h-[30rem] max-w-6xl items-center gap-14 px-6 pb-40 pt-36 md:pb-64 md:pt-64 ${
            photo ? "md:grid-cols-[1.1fr_1fr] md:gap-16" : "justify-items-center"
          }`}
        >
          {workshop && (
            <div className="relative min-w-0 text-center">
              <Reveal>
                <p className="font-script text-2xl text-crimson md:text-3xl">Please join us at our</p>
              </Reveal>
              <div className="relative mt-3">
                <Sparkle className="twinkle absolute -top-9 left-1 w-7 text-gold md:w-10" />
                <Sparkle className="twinkle absolute -bottom-8 right-2 w-6 text-crimson md:w-9" />
                <WobblyTitle text={workshop.title} />
              </div>
              {workshop.about && (
                <Reveal>
                  <p className="mx-auto mt-7 max-w-md whitespace-pre-line text-lg leading-relaxed">{workshop.about}</p>
                </Reveal>
              )}
              <ul className="mx-auto mt-8 w-fit max-w-full space-y-4 text-left text-lg font-bold text-crimson">
                {(["date", "time", "venue"] as const).map(
                  (key, i) =>
                    workshop[key] && (
                      <li key={key}>
                        <Reveal delay={i * 0.12}>
                          <span className="flex items-center gap-4">
                            <span className="wobble" style={{ animationDelay: `${-i * 0.35}s` }}>
                              <Icon name={key} />
                            </span>
                            {workshop[key]}
                          </span>
                        </Reveal>
                      </li>
                    )
                )}
              </ul>
              <div className="mt-12">
                {workshop.status === "open" ? (
                  <Reveal>
                    <span className="relative inline-block">
                      <Flicks className="splash absolute -left-9 -top-5 w-9 text-crimson max-sm:-left-3 max-sm:-top-8" />
                      <Flicks className="splash-flip absolute -right-9 -top-5 w-9 text-crimson max-sm:-right-3 max-sm:-top-8" />
                      <a
                        ref={registerRef}
                        href={workshop.formUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="brush-label register"
                      >
                        Click here to register
                      </a>
                    </span>
                  </Reveal>
                ) : (
                  <p className="text-lg">
                    <strong>
                      {workshop.status === "full" ? "This one is full." : "Registrations are closed right now."}
                    </strong>{" "}
                    <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="link text-crimson">
                      Follow us for the next one
                    </a>
                  </p>
                )}
              </div>
            </div>
          )}

          {workshop === null && (
            <div className="text-center">
              <WobblyTitle text="Something new is coming" />
              <p className="mt-7 text-lg">
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="link text-crimson">
                  Follow us on Instagram
                </a>{" "}
                for the next workshop.
              </p>
            </div>
          )}

          {photo && (
            <Reveal kind="drop">
              <figure className="print relative mx-auto w-full max-w-sm md:max-w-none">
                <span className="tape" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt={workshop?.title ?? ""}
                  className="aspect-[4/3] w-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                />
              </figure>
            </Reveal>
          )}
        </section>
      </div>

      <Ribbon />

      <section className="relative overflow-hidden">
        <Sheet top bottom className="shake">
          {/* Cut by the same tear as the paper it is printed on */}
          <div className="hand-layer cut-bottom">
            <div className="hand">
              <Reveal kind="slide">
                <div className="pinch relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/art/hand.webp" alt="" width={988} height={998} loading="lazy" className="block w-full" />
                  <p className="hand-label">making art</p>
                </div>
              </Reveal>
            </div>
          </div>
        </Sheet>
        <div className="hand-text relative mx-auto max-w-5xl px-6 pt-40 md:pt-64">
          <Reveal>
            <h2 className="font-bold uppercase leading-[1.02] tracking-tight text-crimson">
              <span className="block text-3xl lg:text-5xl">You are this</span>
              <span className="block text-[3.2rem] md:text-6xl lg:text-8xl">close to&hellip;</span>
            </h2>
          </Reveal>
        </div>
      </section>

      <footer className="relative px-6 pb-28 pt-14 text-center text-cream md:pb-24">
        <Sparkle className="twinkle absolute left-[10%] top-4 w-6" />
        <Sparkle className="twinkle absolute bottom-24 right-[10%] w-8" />
        <Reveal>
          <p className="mx-auto max-w-lg text-balance text-xl leading-relaxed">
            We&rsquo;re here to bring art out of the studio and into the open. Colour belongs everywhere.
          </p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="insta wobble">
            @therangrezclub
          </a>
        </Reveal>
      </footer>

      {workshop?.status === "open" && pinned && (
        <a href={workshop.formUrl} target="_blank" rel="noreferrer" className="pinned-register">
          Click here to register
        </a>
      )}
    </main>
  );
}

/** Each word lands one after another, then keeps wobbling like a paper cut-out. */
function WobblyTitle({ text }: { text: string }) {
  return (
    <h2 className="title" aria-label={text}>
      {text.split(/\s+/).map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true">
          <Reveal kind="pop" delay={i * 0.14}>
            <span className="wobble" style={{ animationDelay: `${-i * 0.4}s` }}>
              {word}
            </span>
          </Reveal>{" "}
        </span>
      ))}
    </h2>
  );
}

function Ribbon() {
  return (
    <div className="relative z-20 py-14 md:py-20" aria-hidden="true">
      <div className="ribbon">
        <div className="ribbon-track">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="flex shrink-0 items-center">
              <span className="px-5">Art workshops</span>
              <Sparkle className="w-4" />
              <span className="px-5">Creative experiences</span>
              <Sparkle className="w-4" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Plays its entrance the first time it scrolls into view. */
function Reveal({
  children,
  kind = "rise",
  delay = 0,
}: {
  children: ReactNode;
  kind?: "rise" | "pop" | "drop" | "slide";
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  // The outer box never moves, so it can be watched reliably.
  return (
    <div ref={ref} className={kind === "pop" ? "inline-block" : "min-w-0"}>
      <div
        className={`reveal reveal-${kind} ${seen ? "seen" : ""}`}
        style={{ "--late": `${delay}s` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}

/** Sets --p from 0 (torn slit) to 1 (fully open) as the intro is scrolled. */
function useTearOnScroll(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const intro = ref.current!;
    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = intro.offsetHeight - window.innerHeight;
      const p = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 1;
      intro.style.setProperty("--p", p.toFixed(4));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [ref]);
}

/** Phones: show a pinned Register button whenever the real one is off screen. */
function usePinnedButton(ref: RefObject<HTMLAnchorElement | null>, workshop: unknown) {
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const button = ref.current;
    if (!button) {
      setPinned(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setPinned(!entry.isIntersecting));
    observer.observe(button);
    return () => observer.disconnect();
  }, [ref, workshop]);
  return pinned;
}
