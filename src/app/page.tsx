"use client";

import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Calendar,
  Clock,
  Instagram,
  MapPin,
  Palette,
  Sparkles,
  Ticket,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { WORKSHOPS, type Workshop } from "@/data/workshops";
import {
  HalftonePinchHand,
  PaperCurlyArrow,
  PaperFlowerSticker,
  RangrezCrest,
  SparkleIcon,
  TornDivider,
} from "@/components/RangrezArtwork";
import { PaperTearIntro } from "@/components/PaperTearIntro";
import { InteractiveBedazzleEasel } from "@/components/InteractiveBedazzleEasel";
import { WorkshopRegistrationModal } from "@/components/WorkshopRegistrationModal";
import { CommunityScrapbook } from "@/components/CommunityScrapbook";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const mainRef = useRef<HTMLDivElement>(null);
  const handRef = useRef<HTMLDivElement>(null);

  const [workshops, setWorkshops] = useState<Workshop[]>(WORKSHOPS);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedWorkshopId, setSelectedWorkshopId] = useState(WORKSHOPS[0].id);
  const [bookedByWorkshop, setBookedByWorkshop] = useState<Record<string, number>>({});
  const [showFloatingNav, setShowFloatingNav] = useState(false);

  useEffect(() => {
    fetch("/api/workshops")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.workshops) && data.workshops.length > 0) {
          setWorkshops(data.workshops);
        }
      })
      .catch(() => {});

    fetch("/api/registrations")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.bookedByWorkshop) {
          setBookedByWorkshop(data.bookedByWorkshop);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const lenis = prefersReduced
      ? null
      : new Lenis({
          duration: 1.15,
          smoothWheel: true,
        });

    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const handleScrollNav = () => {
        setShowFloatingNav(window.scrollY > 560);
      };
      window.addEventListener("scroll", handleScrollNav, { passive: true });

      const ctx = gsap.context(() => {
        if (handRef.current) {
          gsap.fromTo(
            handRef.current,
            { x: 48, rotate: 4 },
            {
              x: 0,
              rotate: 0,
              ease: "power2.out",
              scrollTrigger: {
                trigger: handRef.current,
                start: "top 85%",
                end: "center 55%",
                scrub: 0.6,
              },
            }
          );
        }
      }, mainRef);

      return () => {
        window.removeEventListener("scroll", handleScrollNav);
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    }

    const handleScrollNav = () => setShowFloatingNav(window.scrollY > 560);
    window.addEventListener("scroll", handleScrollNav, { passive: true });
    return () => window.removeEventListener("scroll", handleScrollNav);
  }, []);

  const openRegistration = (workshopId: string) => {
    setSelectedWorkshopId(workshopId);
    setModalOpen(true);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const featured = workshops.find((w) => w.status === "open") ?? workshops[0];
  const featuredSeatsLeft = Math.max(
    featured.seatsLeft - (bookedByWorkshop[featured.id] ?? 0),
    1
  );

  const deckTopics = [
    { num: "1", label: "Our Story", action: () => scrollToSection("manifesto") },
    { num: "2", label: "Dec 27 Bedazzling", action: () => scrollToSection("workshops") },
    { num: "3", label: "Play With Gems", action: () => scrollToSection("bedazzle-easel") },
    { num: "4", label: "Workshop Lineup", action: () => scrollToSection("lineup") },
    { num: "5", label: "Upload Your Piece", action: () => openRegistration(featured.id) },
    { num: "6", label: "Studio Scrapbook", action: () => scrollToSection("scrapbook") },
  ];

  return (
    <div ref={mainRef} className="relative min-h-screen bg-paper-crimson text-parchment">
      {/* FLOATING PAPER BOOKMARK NAV */}
      <header
        className={`fixed top-4 left-1/2 z-40 -translate-x-1/2 transition-all duration-300 ${
          showFloatingNav
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
      >
        <nav className="ink-pill flex items-center gap-2 sm:gap-5 rounded-full bg-paper-ivory px-4 sm:px-6 py-2 text-ink">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="font-display text-base sm:text-lg text-oxblood whitespace-nowrap cursor-pointer"
          >
            The Rangrez Club
          </button>

          <div className="hidden md:flex items-center gap-4 text-xs font-bold uppercase tracking-wider text-ink/80">
            <button
              type="button"
              onClick={() => scrollToSection("manifesto")}
              className="hover:text-oxblood cursor-pointer"
            >
              Our Vibe
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("workshops")}
              className="hover:text-oxblood cursor-pointer"
            >
              Workshops
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("scrapbook")}
              className="hover:text-oxblood cursor-pointer"
            >
              Scrapbook
            </button>
          </div>

          <button
            type="button"
            onClick={() => openRegistration(featured.id)}
            className="rounded-full border border-ink bg-oxblood px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-parchment transition hover:bg-scarlet whitespace-nowrap cursor-pointer"
          >
            Book Seat
          </button>
        </nav>
      </header>

      {/* 1. TORN PAPER INTRO & HERO CREST */}
      <PaperTearIntro
        onBookFeatured={() => openRegistration(featured.id)}
        onExploreWorkshops={() => scrollToSection("workshops")}
      />

      {/* Torn Paper Edge: Crimson Crumpled -> Cream Crumpled */}
      <TornDivider
        topPaper="crimson"
        bottomPaper="cream"
        stickerLeft={<PaperCurlyArrow color="#E6648B" />}
        stickerRight={<PaperFlowerSticker petalColor="#D9A441" centerColor="#FAF6F0" />}
      />

      {/* 2. PITCH-DECK TABLE OF CONTENT + MANIFESTO SPREAD */}
      <section
        id="manifesto"
        className="relative bg-paper-cream text-espresso py-14 sm:py-22 overflow-hidden"
      >
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          {/* Pitch-Deck Numbered Inked Pills Grid (Directly inspired by user's slide!) */}
          <div className="mb-16 border-b-2 border-dashed border-ink/20 pb-12">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-oxblood">
                  Inside The Zine
                </p>
                <h2 className="mt-1 font-hand text-4xl sm:text-5xl font-bold text-ink">
                  Table Of Content
                </h2>
              </div>
              <span className="font-hand text-xl sm:text-2xl text-oxblood -rotate-2">
                pick a page &amp; jump right in &rarr;
              </span>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {deckTopics.map((topic) => (
                <button
                  key={topic.num}
                  type="button"
                  onClick={topic.action}
                  className="ink-pill flex items-center gap-3.5 rounded-full bg-paper-ivory px-3 py-2.5 text-left cursor-pointer"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-parchment">
                    {topic.num}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-ink">
                    {topic.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] items-center">
            <div>
              <div className="ink-pill inline-flex items-center gap-2 rounded-full bg-paper-ivory px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-ink">
                <Palette className="w-3.5 h-3.5 text-oxblood" />
                Art Workshops, Made To Be Felt
              </div>

              <h2 className="mt-5 font-sans text-4xl sm:text-5xl md:text-6xl font-extrabold uppercase tracking-tight text-oxblood leading-[0.98]">
                We are this
                <span className="block text-5xl sm:text-6xl md:text-7xl mt-1">
                  close to...
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-ink/85 font-medium">
                We&apos;re <strong>The Rangrez Club</strong>, and we&apos;re here to bring art
                out of the studio and into the open. Think sunny cafe tables, sparkling
                rhinestone trays, tactile canvas work, and a Hyderabad community that believes
                colour belongs everywhere.
              </p>

              {/* 3 Tactile Paper Cutout Note Cards */}
              <div className="mt-8 grid gap-5 sm:grid-cols-3">
                {[
                  {
                    num: "01",
                    title: "Create",
                    desc: "Zero experience needed — guided paint, texture & bedazzling sessions.",
                    rot: "-rotate-1",
                  },
                  {
                    num: "02",
                    title: "Connect",
                    desc: "Hosted at warm Hyderabad cafes & creative open-air spaces.",
                    rot: "rotate-1",
                  },
                  {
                    num: "03",
                    title: "Customise",
                    desc: "Upload a photo of your piece or inspo & make it unmistakably yours.",
                    rot: "-rotate-1",
                  },
                ].map((pillar) => (
                  <div
                    key={pillar.title}
                    className={`relative rounded-md border-2 border-ink bg-paper-ivory p-4 paper-card-shadow paper-shake-hover ${pillar.rot}`}
                  >
                    <div className="masking-tape absolute -top-2.5 right-5 h-4 w-14 rotate-3" />
                    <span className="font-mono text-[11px] font-bold text-oxblood">
                      #{pillar.num}
                    </span>
                    <h3 className="font-display text-2xl text-oxblood">{pillar.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed font-medium text-ink/80">
                      {pillar.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Halftone Pinching Hand Paper Card */}
            <div className="relative flex flex-col items-center justify-center">
              <div className="relative w-full max-w-md rotate-1 rounded-md border-2 border-ink bg-paper-ivory p-6 sm:p-8 paper-card-shadow overflow-hidden">
                <div className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 h-5 w-24 -rotate-2" />

                <p className="relative z-10 font-serif-editorial italic text-2xl sm:text-3xl font-bold text-scarlet -rotate-2">
                  We are Finallyyyyy...
                </p>

                <div ref={handRef} className="relative z-10 mt-4 flex items-center justify-end">
                  <div className="ink-pill absolute left-3 top-[46%] z-20 rounded-md bg-paper-cream px-3 py-1.5 -rotate-3">
                    <span className="block text-[10px] font-extrabold uppercase tracking-[0.2em] text-oxblood">
                      OUR
                    </span>
                    <span className="block text-xs font-extrabold uppercase tracking-[0.16em] text-ink">
                      WORKSHOP
                    </span>
                  </div>
                  <HalftonePinchHand className="w-64 sm:w-72 h-auto ml-auto" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Torn Paper Edge: Cream Crumpled -> Crimson Crumpled */}
      <TornDivider
        topPaper="cream"
        bottomPaper="crimson"
        flip
        stickerLeft={<PaperFlowerSticker petalColor="#E6648B" centerColor="#FAF6F0" />}
        stickerRight={<PaperCurlyArrow color="#D9A441" className="w-24 h-14 -scale-x-100" />}
      />

      {/* 3. FEATURED WORKSHOP & INTERACTIVE BEDAZZLE TOYBOX */}
      <section
        id="workshops"
        className="relative bg-paper-crimson canvas-grid-bg text-parchment py-16 sm:py-24 overflow-hidden"
      >
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] items-center rounded-xl border-2 border-parchment/35 bg-oxblood/65 p-6 sm:p-10 shadow-[6px_8px_0px_rgba(24,2,3,0.45)]">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-parchment bg-paper-cream px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-oxblood paper-card-shadow -rotate-1">
                <SparkleIcon className="w-3.5 h-3.5 text-scarlet" />
                <span>Please Join Us At Our First</span>
              </div>

              <div>
                <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[0.98] text-parchment drop-shadow-[0_4px_10px_rgba(24,2,3,0.4)]">
                  Canvas Bedazzling
                </h2>
                <p className="mt-1 text-sm sm:text-base font-bold uppercase tracking-[0.34em] text-parchment/90">
                  W O R K S H O P
                </p>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-parchment/90">
                {featured.subtitle}. Spend a relaxed Sunday afternoon placing rhinestones,
                pearls, and gold accents onto your own canvas—or bring a piece from home and
                upload a photo ahead of time so we prep your custom kit!
              </p>

              {/* Poster Metadata Strip */}
              <div className="grid gap-3 sm:grid-cols-3 rounded-lg border-2 border-ink bg-paper-cream p-4 text-xs text-ink paper-card-shadow">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="uppercase tracking-wider text-espresso/65 font-bold">Date</p>
                    <p className="font-bold text-ink mt-0.5">{featured.dateLabel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="uppercase tracking-wider text-espresso/65 font-bold">Time</p>
                    <p className="font-bold text-ink mt-0.5">{featured.timeLabel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="uppercase tracking-wider text-espresso/65 font-bold">Venue</p>
                    <p className="font-bold text-ink mt-0.5">{featured.venue}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => openRegistration(featured.id)}
                  className="ink-pill inline-flex items-center gap-2.5 rounded-full bg-paper-cream px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-oxblood paper-shake-hover cursor-pointer"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Reserve Seat &bull; ₹{featured.priceInr}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openRegistration(featured.id)}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-parchment px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-parchment transition hover:bg-parchment/15 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-gold-bright" />
                  <span>Upload Item Photo</span>
                </button>

                <span className="text-xs font-bold uppercase tracking-widest text-gold-bright">
                  ✦ {featuredSeatsLeft} / {featured.totalSeats} seats left
                </span>
              </div>
            </div>

            <div id="bedazzle-easel">
              <InteractiveBedazzleEasel />
            </div>
          </div>

          {/* UPCOMING STUDIO PAPER TICKETS */}
          <div id="lineup" className="mt-16">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold-bright">
                  Studio Calendar
                </p>
                <h3 className="mt-2 font-display text-3xl sm:text-4xl text-parchment">
                  Upcoming Creative Sessions
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-parchment/85 max-w-md">
                Every session lets you upload a reference or personal piece to customise.
                Payment gateway arrives in Phase 2—book your spot now!
              </p>
            </div>

            <div className="grid gap-7 md:grid-cols-3">
              {workshops.map((w, idx) => {
                const left = Math.max(w.seatsLeft - (bookedByWorkshop[w.id] ?? 0), 1);
                const tiltClass =
                  idx === 0 ? "-rotate-[0.8deg]" : idx === 1 ? "rotate-[0.7deg]" : "-rotate-[0.5deg]";
                return (
                  <article
                    key={w.id}
                    className={`group relative flex flex-col rounded-md border-2 border-ink bg-paper-cream text-espresso paper-card-shadow overflow-hidden ticket-notches transition hover:-translate-y-1.5 ${tiltClass}`}
                  >
                    <div className="relative h-48 w-full overflow-hidden bg-parchment-warm border-b-2 border-dashed border-ink/30">
                      <img
                        src={w.image}
                        alt={w.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span
                        className={`absolute top-3 left-3 rounded-full border border-ink px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-xs ${
                          w.status === "open"
                            ? "bg-oxblood text-parchment"
                            : "bg-paper-ivory text-ink"
                        }`}
                      >
                        {w.tag}
                      </span>
                    </div>

                    <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-display text-2xl text-oxblood leading-tight">
                          {w.title}
                        </h4>
                        <span className="font-mono text-sm font-bold text-ink shrink-0">
                          ₹{w.priceInr}
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-bold text-espresso/80">
                        {w.dateLabel} &bull; {w.venue}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed font-medium text-ink/85">
                        {w.accentNote}
                      </p>

                      <ul className="mt-4 space-y-1.5 border-t border-dashed border-ink/25 pt-3 text-xs font-medium text-ink/80">
                        {w.highlights.slice(0, 3).map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-oxblood shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-oxblood">
                          {w.status === "open" ? `${left} seats left` : "Waitlist open"}
                        </span>
                        <button
                          type="button"
                          onClick={() => openRegistration(w.id)}
                          className="ink-pill rounded-full bg-oxblood px-5 py-2 text-xs font-bold uppercase tracking-wider text-parchment paper-shake-hover cursor-pointer"
                        >
                          {w.status === "open" ? "Register & Upload" : "Join Waitlist"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Torn Paper Edge: Crimson Crumpled -> Cream Crumpled */}
      <TornDivider
        topPaper="crimson"
        bottomPaper="cream"
        stickerLeft={<PaperCurlyArrow color="#D9A441" />}
        stickerRight={<PaperFlowerSticker petalColor="#7A0B0D" centerColor="#FAF6F0" />}
      />

      {/* 4. COMMUNITY SCRAPBOOK & DRAGGABLE POLAROIDS */}
      <CommunityScrapbook />

      {/* Torn Paper Edge: Cream Crumpled -> Deep Oxblood Footer */}
      <TornDivider topPaper="cream" bottomPaper="deep" flip />

      {/* 5. FOOTER & PRIVATE CAFE POP-UPS */}
      <footer className="relative bg-oxblood-deep text-parchment py-16 sm:py-20 overflow-hidden">
        <div className="paper-grain absolute inset-0 opacity-45 pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] items-center">
            <div>
              <RangrezCrest compact className="items-start" />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-parchment/85">
                Art workshops, canvas bedazzling, and tactile creative gatherings across
                Hyderabad. Planning a birthday table, cafe pop-up, or studio collab?
                Let&apos;s paint outside the lines together.
              </p>
            </div>

            <div className="relative rounded-md border-2 border-ink bg-paper-cream p-6 sm:p-8 text-ink paper-card-shadow rotate-[0.6deg] space-y-4">
              <div className="masking-tape absolute -top-3 right-8 h-5 w-24 rotate-2" />
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-oxblood">
                Hyderabad &bull; Est. 2026
              </p>
              <h3 className="font-display text-2xl sm:text-3xl text-oxblood">
                Next Stop: Venissa Cafe &amp; Kitchen
              </h3>
              <p className="text-sm font-medium text-espresso/85">
                Sunday, 27 December 2026 &bull; 2:00 PM – 5:00 PM. Reserve your seat and
                upload your bedazzle inspiration in under 2 minutes.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openRegistration(featured.id)}
                  className="ink-pill rounded-full bg-oxblood px-6 py-3 text-xs font-bold uppercase tracking-wider text-parchment paper-shake-hover cursor-pointer"
                >
                  Reserve Dec 27 Seat
                </button>
                <a
                  href="https://instagram.com/therangrezclub"
                  target="_blank"
                  rel="noreferrer"
                  className="ink-pill inline-flex items-center gap-2 rounded-full bg-paper-ivory px-5 py-3 text-xs font-bold uppercase tracking-wider text-ink"
                >
                  <Instagram className="w-4 h-4 text-oxblood" />
                  <span>@therangrezclub</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-parchment/20 pt-6 text-xs text-parchment/70">
            <p>&copy; 2026 The Rangrez Club. Create. Connect. Colour Outside.</p>
            <div className="flex items-center gap-4">
              <span>Phase 1 Studio Release &bull; Online Payments Arriving in Phase 2</span>
              <Link
                href="/admin"
                className="underline decoration-parchment/40 underline-offset-4 hover:text-parchment"
              >
                Studio Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <WorkshopRegistrationModal
        isOpen={modalOpen}
        workshops={workshops}
        initialWorkshopId={selectedWorkshopId}
        bookedByWorkshop={bookedByWorkshop}
        onClose={() => setModalOpen(false)}
        onRegistered={(wId, seatsBooked) => {
          setBookedByWorkshop((prev) => ({
            ...prev,
            [wId]: (prev[wId] ?? 0) + seatsBooked,
          }));
        }}
      />
    </div>
  );
}
