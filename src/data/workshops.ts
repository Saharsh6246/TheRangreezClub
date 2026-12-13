export type WorkshopStatus = "open" | "coming_soon";

export interface Workshop {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: WorkshopStatus;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  city: string;
  priceInr: number;
  totalSeats: number;
  seatsLeft: number;
  tag: string;
  image: string;
  accentNote: string;
  highlights: string[];
  allowsCustomItem: boolean;
}

export interface GemPalette {
  id: string;
  name: string;
  description: string;
  swatches: string[];
}

export interface ScrapbookMemory {
  id: string;
  title: string;
  caption: string;
  tag: string;
  image: string;
  rotation: number;
  tapeColor: "cream" | "crimson" | "gold";
}

export const WORKSHOPS: Workshop[] = [
  {
    id: "canvas-bedazzling-dec27",
    slug: "canvas-bedazzling-workshop",
    title: "Canvas Bedazzling Workshop",
    subtitle: "Our inaugural sparkle-on-canvas afternoon in Hyderabad",
    status: "open",
    dateLabel: "Sunday, 27 December 2026",
    timeLabel: "2:00 PM – 5:00 PM",
    venue: "Venissa Cafe & Kitchen",
    city: "Hyderabad",
    priceInr: 1299,
    totalSeats: 20,
    seatsLeft: 7,
    tag: "Inaugural Edition",
    image: "/images/workshop-bedazzle.jpg",
    accentNote: "Customisations available — bring a reference or your own piece!",
    highlights: [
      "Pre-primed artist canvas & mini wooden tabletop easel included",
      "Curated tray of champagne gold, ruby, pearl & crystal rhinestones",
      "Precision gold tweezers, studio adhesive & sealing coat",
      "Guided placement layout + customisation tips for beginners",
    ],
    allowsCustomItem: true,
  },
  {
    id: "denim-tote-bedazzle-jan",
    slug: "tote-and-denim-bedazzling",
    title: "Tote & Denim Bedazzling",
    subtitle: "Turn everyday fabric, jackets, or canvas totes into wearable sparkle",
    status: "coming_soon",
    dateLabel: "January 2027 · Date Dropping Soon",
    timeLabel: "3:00 PM – 6:00 PM",
    venue: "Outdoor Courtyard · Hyderabad",
    city: "Hyderabad",
    priceInr: 1499,
    totalSeats: 18,
    seatsLeft: 18,
    tag: "Series 02 · Waitlist Open",
    image: "/images/tote-bedazzle.jpg",
    accentNote: "Upload a photo of the jacket, tote, or sneakers you want to gem!",
    highlights: [
      "Heavy-weight canvas tote provided or bring your own denim piece",
      "Wash-safe textile bonding & mixed-cut glass crystal packs",
      "Custom motif stencils & monogram lettering support",
    ],
    allowsCustomItem: true,
  },
  {
    id: "textured-palette-cafe-feb",
    slug: "textured-canvas-and-coffee",
    title: "Textured Canvas & Coffee",
    subtitle: "Palette knives, impasto peaks & warm cafe conversations",
    status: "coming_soon",
    dateLabel: "February 2027 · Date Dropping Soon",
    timeLabel: "11:00 AM – 2:00 PM",
    venue: "Partner Cafe · Jubilee Hills",
    city: "Hyderabad",
    priceInr: 1399,
    totalSeats: 22,
    seatsLeft: 22,
    tag: "Series 03 · Waitlist Open",
    image: "/images/cafe-table.jpg",
    accentNote: "Share your moodboard or colour inspo ahead of the session.",
    highlights: [
      "Textured modeling paste, palette knives & stretched cotton canvas",
      "Warm community table setup with zero prior painting experience needed",
      "Take home a framed sculptural piece ready to hang",
    ],
    allowsCustomItem: true,
  },
];

export const GEM_PALETTES: GemPalette[] = [
  {
    id: "champagne-pearl",
    name: "Champagne Gold & Pearl",
    description: "Warm golden seed beads, ivory pearls & honey topaz stones",
    swatches: ["#D9A441", "#FAF6F0", "#E8C97A", "#C48A2B"],
  },
  {
    id: "rangrez-ruby",
    name: "Rangrez Ruby & Rose",
    description: "Oxblood garnet, blush emerald-cuts & warm rose crystals",
    swatches: ["#8B0E11", "#E6648B", "#F5B8C8", "#D9A441"],
  },
  {
    id: "midnight-amethyst",
    name: "Amethyst & Aurora",
    description: "Deep plum gems, iridescent AB crystals & champagne flecks",
    swatches: ["#6E2C6B", "#B983C7", "#FAF6F0", "#E6648B"],
  },
  {
    id: "custom-match",
    name: "Match My Uploaded Photo",
    description: "Our studio team curates stones to match your uploaded piece",
    swatches: ["#7A0B0D", "#F4EDE2", "#D9A441", "#E6648B"],
  },
];

export const SCRAPBOOK_MEMORIES: ScrapbookMemory[] = [
  {
    id: "mem-1",
    title: "Easel Sparkle Study",
    caption: "Cascading champagne & ruby stones dripping off raw cream canvas.",
    tag: "Canvas Bedazzling",
    image: "/images/workshop-bedazzle.jpg",
    rotation: -3.5,
    tapeColor: "cream",
  },
  {
    id: "mem-2",
    title: "Venissa Cafe Table",
    caption: "Sunday sunlight, mini wooden easels, palettes & iced coffee.",
    tag: "Hyderabad Meetups",
    image: "/images/cafe-table.jpg",
    rotation: 2.5,
    tapeColor: "gold",
  },
  {
    id: "mem-3",
    title: "Customise Your Own Piece",
    caption: "Bring denim, totes, phone cases, or paint a canvas from scratch.",
    tag: "Custom Studio",
    image: "/images/tote-bedazzle.jpg",
    rotation: -2,
    tapeColor: "crimson",
  },
];
