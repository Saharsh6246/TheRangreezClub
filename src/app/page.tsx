"use client";

import { useEffect, useRef, useState } from "react";
import { Flower, Sheet, Sparkle, Squiggle } from "@/components/Paper";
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

  // Phones: keep a Register button pinned until the one on the page is reached.
  const registerRef = useRef<HTMLAnchorElement>(null);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const button = registerRef.current;
    if (!button) {
      setPinned(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) =>
      setPinned(!entry.isIntersecting && entry.boundingClientRect.top > 0)
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, [workshop]);

  const photo = workshop?.photo && !photoFailed ? workshop.photo : "";
  const details = workshop
    ? [workshop.date, workshop.time, workshop.venue].filter(Boolean)
    : [];

  return (
    <main className="overflow-x-clip">
      {/* Cream cover that tears open once when the page loads */}
      <div className="cover" aria-hidden="true">
        <Sheet bottom className="cover-top" />
        <Sheet top className="cover-bottom" />
      </div>

      <header className="relative flex min-h-[44svh] flex-col items-center justify-center px-6 pb-12 pt-10 text-center md:min-h-[60svh]">
        <div className="relative font-display italic leading-[0.88] text-cream">
          <Sparkle className="absolute left-3 top-1 w-5 md:-left-12 md:w-7" />
          <Sparkle className="absolute bottom-2 right-3 w-4 md:-right-9 md:w-6" />
          <span className="block text-4xl md:text-6xl">The</span>
          <span className="block text-[4.1rem] md:text-9xl">Rangrez</span>
          <span className="block text-5xl md:text-7xl">Club</span>
        </div>
        <p className="mt-6 font-hand text-2xl font-bold text-cream md:text-3xl">
          Create. Connect. Colour outside.
        </p>
      </header>

      <Sheet top bottom>
        <Squiggle className="absolute left-5 top-9 w-20 rotate-6 md:left-[8%] md:top-14 md:w-32" />
        <Flower className="absolute right-5 top-2 w-14 -rotate-12 md:right-[9%] md:w-24" />

        <section
          aria-live="polite"
          aria-busy={workshop === undefined}
          className={`mx-auto grid min-h-[26rem] max-w-5xl items-center gap-12 px-6 pb-32 pt-[6.5rem] md:pb-52 md:pt-52 ${
            photo ? "md:grid-cols-2 md:gap-16" : "justify-items-center text-center"
          }`}
        >
          {workshop && (
            <div className="appear">
              <p className="font-hand text-2xl font-bold text-crimson">Our next workshop</p>
              <h1 className="mt-1 text-balance break-words font-display text-[2.6rem] leading-[1.02] text-crimson md:text-6xl">
                {workshop.title}
              </h1>
              {workshop.about && (
                <p className="mt-5 max-w-md whitespace-pre-line text-lg leading-relaxed">{workshop.about}</p>
              )}
              {details.length > 0 && (
                <ul className="mt-6 space-y-1 text-lg font-bold">
                  {details.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
              <div className="mt-9">
                {workshop.status === "open" ? (
                  <a ref={registerRef} href={workshop.formUrl} target="_blank" rel="noreferrer" className="register">
                    Click here to register
                  </a>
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
            <div className="appear">
              <h1 className="font-display text-4xl text-crimson md:text-6xl">Something new is coming</h1>
              <p className="mt-5 text-lg">
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="link text-crimson">
                  Follow us on Instagram
                </a>{" "}
                for the next workshop.
              </p>
            </div>
          )}

          {photo && (
            <figure className="appear print relative mx-auto w-full max-w-sm rotate-2 md:max-w-none">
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
          )}
        </section>
      </Sheet>

      <footer className="px-6 pb-16 pt-10 text-center text-cream md:pb-24">
        <p className="mx-auto max-w-md text-balance text-lg leading-relaxed">
          We bring art out of the studio and into Hyderabad&rsquo;s cafes and open spaces. Beginners welcome.
        </p>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="link mt-5 inline-block py-2 text-lg font-bold">
          @therangrezclub
        </a>
      </footer>

      {workshop?.status === "open" && pinned && (
        <a href={workshop.formUrl} target="_blank" rel="noreferrer" className="register register-pinned">
          Click here to register
        </a>
      )}
    </main>
  );
}
