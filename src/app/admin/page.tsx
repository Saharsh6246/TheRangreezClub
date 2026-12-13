"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  LogOut,
  MapPin,
  PlusCircle,
  QrCode,
  Sparkles,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import type { Workshop, WorkshopStatus } from "@/data/workshops";
import type { ClubPaymentSettings } from "@/lib/settings-store";
import { compressImageForUpload } from "@/lib/compress-image";
import {
  PaperCurlyArrow,
  PaperFlowerSticker,
  RangrezCrest,
  TornDivider,
} from "@/components/RangrezArtwork";

interface AdminRegistration {
  passId: string;
  createdAt: string;
  workshopId: string;
  workshopTitle: string;
  fullName: string;
  email: string;
  phone: string;
  instagramHandle: string;
  seats: number;
  itemMode: "studio_canvas" | "own_item";
  ownItemDescription: string;
  gemPaletteId: string;
  notes: string;
  photoUrl: string | null;
  totalAmountInr: number;
  utrNumber?: string;
  paymentStatus?: "pending_verification" | "verified" | "rejected";
}

const PRESET_IMAGES = [
  { label: "Canvas Bedazzling", path: "/images/workshop-bedazzle.jpg" },
  { label: "Cafe Workshop Table", path: "/images/cafe-table.jpg" },
  { label: "Tote & Denim Craft", path: "/images/tote-bedazzle.jpg" },
];

export default function AdminPortalPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<"workshops" | "registrations" | "payment">(
    "workshops"
  );
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Payment settings state
  const [upiId, setUpiId] = useState("therangrezclub@upi");
  const [payeeName, setPayeeName] = useState("The Rangrez Club");
  const [supportNote, setSupportNote] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  // Create Workshop Form
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [status, setStatus] = useState<WorkshopStatus>("open");
  const [dateLabel, setDateLabel] = useState("");
  const [timeLabel, setTimeLabel] = useState("2:00 PM – 5:00 PM");
  const [venue, setVenue] = useState("Venissa Cafe & Kitchen");
  const [city, setCity] = useState("Hyderabad");
  const [priceInr, setPriceInr] = useState("1299");
  const [totalSeats, setTotalSeats] = useState("20");
  const [tag, setTag] = useState("Seats Open");
  const [accentNote, setAccentNote] = useState("");
  const [highlights, setHighlights] = useState("");
  const [presetImage, setPresetImage] = useState(PRESET_IMAGES[0].path);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const posterInputRef = useRef<HTMLInputElement>(null);

  const loadStudioData = async () => {
    const [wRes, rRes, sRes] = await Promise.all([
      fetch("/api/workshops"),
      fetch("/api/admin/registrations"),
      fetch("/api/settings"),
    ]);
    if (wRes.ok) {
      const wData = await wRes.json();
      setWorkshops(wData.workshops ?? []);
    }
    if (rRes.ok) {
      const rData = await rRes.json();
      setRegistrations(rData.registrations ?? []);
    }
    if (sRes.ok) {
      const sData: { settings?: ClubPaymentSettings } = await sRes.json();
      if (sData.settings) {
        setUpiId(sData.settings.upiId);
        setPayeeName(sData.settings.payeeName);
        setSupportNote(sData.settings.supportNote);
      }
    }
  };

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((res) => res.json())
      .then(async (data) => {
        if (data?.authenticated) {
          setAuthenticated(true);
          await loadStudioData();
        }
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    return () => {
      if (posterPreview) URL.revokeObjectURL(posterPreview);
    };
  }, [posterPreview]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid password.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadStudioData();
    } catch {
      setLoginError("Could not reach server.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setRegistrations([]);
  };

  const handleCreateWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("subtitle", subtitle);
      fd.append("status", status);
      fd.append("dateLabel", dateLabel);
      fd.append("timeLabel", timeLabel);
      fd.append("venue", venue);
      fd.append("city", city);
      fd.append("priceInr", priceInr);
      fd.append("totalSeats", totalSeats);
      fd.append("tag", tag);
      fd.append("accentNote", accentNote);
      fd.append("highlights", highlights);
      fd.append("presetImage", presetImage);
      if (posterFile) fd.append("poster", posterFile);

      const res = await fetch("/api/workshops", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Failed to add workshop.");
        return;
      }

      setWorkshops((prev) => [...prev, data.workshop]);
      setTitle("");
      setSubtitle("");
      setDateLabel("");
      setAccentNote("");
      setHighlights("");
      setPosterFile(null);
      if (posterPreview) URL.revokeObjectURL(posterPreview);
      setPosterPreview(null);
      setFeedback(`Added "${data.workshop.title}" to the live workshops list!`);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (w: Workshop) => {
    const nextStatus: WorkshopStatus = w.status === "open" ? "coming_soon" : "open";
    const res = await fetch(`/api/workshops/${w.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        tag: nextStatus === "open" ? "Seats Open" : "Waitlist Open",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setWorkshops((prev) => prev.map((item) => (item.id === w.id ? data.workshop : item)));
    }
  };

  const handleDeleteWorkshop = async (id: string, name: string) => {
    if (!window.confirm(`Remove "${name}" from the workshops list?`)) return;
    const res = await fetch(`/api/workshops/${id}`, { method: "DELETE" });
    if (res.ok) {
      setWorkshops((prev) => prev.filter((item) => item.id !== id));
      setFeedback(`Removed "${name}".`);
    }
  };

  const handleUpdatePaymentStatus = async (
    passId: string,
    paymentStatus: "verified" | "rejected" | "pending_verification"
  ) => {
    const res = await fetch(`/api/admin/registrations/${passId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setRegistrations((prev) =>
        prev.map((r) => (r.passId === passId ? data.registration : r))
      );
      setFeedback(`Pass ${passId} marked as ${paymentStatus}.`);
    }
  };

  const handleSavePaymentSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upiId, payeeName, supportNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not update UPI settings.");
        return;
      }
      setFeedback("UPI payment settings updated!");
    } finally {
      setSavingSettings(false);
    }
  };

  const totalSeatsBooked = registrations
    .filter((r) => r.paymentStatus !== "rejected")
    .reduce((sum, r) => sum + r.seats, 0);

  return (
    <div className="min-h-screen bg-paper-crimson text-parchment flex flex-col">
      <header className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 pt-8 pb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="ink-pill inline-flex items-center gap-2 rounded-full bg-paper-ivory px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Public Site</span>
          </Link>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-gold-bright">
              The Rangrez Club
            </p>
            <h1 className="font-display text-2xl sm:text-3xl text-parchment">
              Studio Admin Vault
            </h1>
          </div>
        </div>

        {authenticated && (
          <button
            type="button"
            onClick={handleLogout}
            className="ink-pill inline-flex items-center gap-2 rounded-full bg-paper-cream px-5 py-2 text-xs font-bold uppercase tracking-wider text-oxblood cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        )}
      </header>

      <TornDivider
        topPaper="crimson"
        bottomPaper="cream"
        stickerLeft={<PaperCurlyArrow color="#E6648B" />}
        stickerRight={<PaperFlowerSticker petalColor="#D9A441" centerColor="#FAF6F0" />}
      />

      <main className="relative flex-1 bg-paper-cream text-ink py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {checkingAuth ? (
            <div className="mx-auto max-w-md rounded-xl border-2 border-ink bg-paper-ivory p-8 text-center paper-card-shadow">
              <p className="font-hand text-2xl font-bold text-oxblood">
                Checking studio pass...
              </p>
            </div>
          ) : !authenticated ? (
            <div className="mx-auto max-w-md relative rounded-xl border-2 border-ink bg-paper-ivory p-7 sm:p-9 paper-card-shadow -rotate-[0.5deg]">
              <div className="masking-tape absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-28 rotate-1" />

              <div className="text-center mb-6">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-oxblood text-parchment">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="font-display text-3xl text-oxblood">Admin Access Only</h2>
                <p className="mt-1.5 text-sm font-medium text-espresso/80">
                  Enter your unique studio password to manage workshops, UPI settings, and
                  guest uploads.
                </p>
              </div>

              {loginError && (
                <div className="mb-4 rounded-lg border-2 border-scarlet bg-scarlet/10 px-4 py-2.5 text-xs font-bold text-oxblood">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-espresso/80 mb-1.5">
                    Studio Admin Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full rounded-xl border-2 border-ink bg-white px-4 py-3 pr-11 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-oxblood"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-3 text-espresso/70 hover:text-oxblood cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="ink-pill w-full rounded-full bg-oxblood py-3.5 text-sm font-bold uppercase tracking-wider text-parchment cursor-pointer disabled:opacity-60"
                >
                  {loggingIn ? "Unlocking Vault..." : "Unlock Admin Portal →"}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Tabs + Feedback */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("workshops")}
                    className={`ink-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                      activeTab === "workshops"
                        ? "bg-oxblood text-parchment"
                        : "bg-paper-ivory text-ink"
                    }`}
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Workshops ({workshops.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("registrations")}
                    className={`ink-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                      activeTab === "registrations"
                        ? "bg-oxblood text-parchment"
                        : "bg-paper-ivory text-ink"
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>
                      Registrations ({registrations.length} &bull; {totalSeatsBooked} seats)
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("payment")}
                    className={`ink-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                      activeTab === "payment"
                        ? "bg-oxblood text-parchment"
                        : "bg-paper-ivory text-ink"
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>UPI Settings</span>
                  </button>
                </div>

                {feedback && (
                  <span className="rounded-full border-2 border-ink bg-gold/25 px-4 py-1.5 text-xs font-bold text-ink">
                    {feedback}
                  </span>
                )}
              </div>

              {activeTab === "workshops" && (
                <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] items-start">
                  <form
                    onSubmit={handleCreateWorkshop}
                    className="relative rounded-xl border-2 border-ink bg-paper-ivory p-6 sm:p-8 paper-card-shadow space-y-5"
                  >
                    <div className="masking-tape absolute -top-3 left-10 h-5 w-24 -rotate-2" />
                    <div className="flex items-center justify-between border-b border-dashed border-ink/25 pb-3">
                      <h2 className="font-display text-2xl text-oxblood">
                        Add New Workshop
                      </h2>
                      <Sparkles className="w-5 h-5 text-gold" />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Workshop Title *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Pearl & Mirror Frame Bedazzling"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Subtitle
                        </label>
                        <input
                          type="text"
                          placeholder="Short catchy line shown on spotlight"
                          value={subtitle}
                          onChange={(e) => setSubtitle(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Date *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Sunday, 18 January 2027"
                          value={dateLabel}
                          onChange={(e) => setDateLabel(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Time
                        </label>
                        <input
                          type="text"
                          value={timeLabel}
                          onChange={(e) => setTimeLabel(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Venue *
                        </label>
                        <input
                          type="text"
                          required
                          value={venue}
                          onChange={(e) => setVenue(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Price (₹ INR) *
                        </label>
                        <input
                          type="number"
                          min={0}
                          required
                          value={priceInr}
                          onChange={(e) => setPriceInr(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm font-mono font-bold focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Total Seats *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          required
                          value={totalSeats}
                          onChange={(e) => setTotalSeats(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm font-mono font-bold focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Booking Status
                        </label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as WorkshopStatus)}
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-oxblood focus:outline-none"
                        >
                          <option value="open">Open for Registration</option>
                          <option value="coming_soon">Coming Soon (Waitlist)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Badge Tag
                        </label>
                        <input
                          type="text"
                          value={tag}
                          onChange={(e) => setTag(e.target.value)}
                          placeholder="e.g. New Drop"
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          Card Note / Customisation Prompt
                        </label>
                        <input
                          type="text"
                          value={accentNote}
                          onChange={(e) => setAccentNote(e.target.value)}
                          placeholder="e.g. Upload your mirror or phone case photo to plan your gem layout!"
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                          What&apos;s Included (one bullet per line)
                        </label>
                        <textarea
                          rows={3}
                          value={highlights}
                          onChange={(e) => setHighlights(e.target.value)}
                          placeholder={
                            "All crystals, pearls & glue included\nGuided beginner-friendly design\nCafe beverage voucher"
                          }
                          className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-widest">
                          Workshop Poster Photo
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {PRESET_IMAGES.map((preset) => (
                            <button
                              key={preset.path}
                              type="button"
                              onClick={() => {
                                setPresetImage(preset.path);
                                setPosterFile(null);
                                if (posterPreview) URL.revokeObjectURL(posterPreview);
                                setPosterPreview(null);
                              }}
                              className={`rounded-full border border-ink px-3 py-1 text-xs font-bold cursor-pointer ${
                                !posterFile && presetImage === preset.path
                                  ? "bg-oxblood text-parchment"
                                  : "bg-white text-ink"
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                          <input
                            ref={posterInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const raw = e.target.files?.[0];
                              if (!raw) return;
                              const compressed = await compressImageForUpload(raw, 1280, 0.84);
                              if (posterPreview) URL.revokeObjectURL(posterPreview);
                              setPosterFile(compressed);
                              setPosterPreview(URL.createObjectURL(compressed));
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => posterInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink bg-gold/20 px-3.5 py-1 text-xs font-bold text-ink cursor-pointer"
                          >
                            <ImagePlus className="w-3.5 h-3.5" />
                            <span>{posterFile ? posterFile.name : "Upload Custom Poster"}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={creating}
                      className="ink-pill w-full rounded-full bg-oxblood py-3.5 text-sm font-bold uppercase tracking-wider text-parchment cursor-pointer disabled:opacity-60"
                    >
                      {creating ? "Publishing Workshop..." : "Publish Workshop To Site →"}
                    </button>
                  </form>

                  <div className="space-y-4">
                    <h2 className="font-display text-2xl text-oxblood">
                      Published Workshops ({workshops.length})
                    </h2>

                    {workshops.map((w) => (
                      <div
                        key={w.id}
                        className="flex flex-col sm:flex-row gap-4 rounded-xl border-2 border-ink bg-paper-ivory p-4 paper-card-shadow"
                      >
                        <img
                          src={w.image}
                          alt={w.title}
                          className="h-28 w-full sm:w-28 shrink-0 rounded border border-ink/30 object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-xl text-oxblood leading-tight">
                              {w.title}
                            </h3>
                            <span className="font-mono text-sm font-bold text-ink shrink-0">
                              ₹{w.priceInr}
                            </span>
                          </div>
                          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-espresso/80">
                            <Calendar className="w-3.5 h-3.5 text-oxblood" />
                            <span>{w.dateLabel}</span>
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-espresso/75">
                            <MapPin className="w-3.5 h-3.5 text-oxblood" />
                            <span>
                              {w.venue}, {w.city} &bull; {w.seatsLeft}/{w.totalSeats} seats
                            </span>
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(w)}
                              className={`rounded-full border border-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                                w.status === "open"
                                  ? "bg-oxblood text-parchment"
                                  : "bg-gold/30 text-ink"
                              }`}
                            >
                              {w.status === "open" ? "Status: Open" : "Status: Waitlist"}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteWorkshop(w.id, w.title)}
                              className="inline-flex items-center gap-1 rounded-full border border-scarlet/40 px-3 py-1 text-[11px] font-bold text-scarlet hover:bg-scarlet/10 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "registrations" && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl text-oxblood">
                    Guest Registrations, UTRs &amp; Uploaded Items ({registrations.length})
                  </h2>

                  {registrations.length === 0 ? (
                    <div className="rounded-xl border-2 border-dashed border-ink/35 bg-paper-ivory p-8 text-center">
                      <p className="font-hand text-2xl font-bold text-oxblood">
                        No registrations yet!
                      </p>
                      <p className="mt-1 text-sm text-espresso/75">
                        When guests reserve a seat, pay via UPI, and upload what they want to
                        bedazzle, their passes and UTRs will appear right here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {registrations.map((reg) => {
                        const statusVal = reg.paymentStatus ?? "pending_verification";
                        return (
                          <div
                            key={reg.passId}
                            className="flex gap-4 rounded-xl border-2 border-ink bg-paper-ivory p-4 paper-card-shadow"
                          >
                            {reg.photoUrl ? (
                              <a
                                href={reg.photoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="shrink-0 w-24 rounded bg-white p-1 pb-3 border border-ink/25 shadow-xs -rotate-2 self-start"
                              >
                                <img
                                  src={reg.photoUrl}
                                  alt={`${reg.fullName} bedazzle item`}
                                  className="h-20 w-full object-cover"
                                />
                                <span className="block text-center font-hand text-xs font-bold text-oxblood mt-1">
                                  View Photo
                                </span>
                              </a>
                            ) : (
                              <div className="shrink-0 w-24 h-24 rounded border border-dashed border-ink/30 bg-parchment-warm/50 flex items-center justify-center text-[10px] font-bold uppercase text-espresso/60 text-center p-2">
                                No Photo
                              </div>
                            )}

                            <div className="flex-1 text-xs space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono font-bold text-oxblood">
                                  {reg.passId}
                                </span>
                                <span
                                  className={`rounded-full border border-ink/40 px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                    statusVal === "verified"
                                      ? "bg-emerald-100 text-emerald-900"
                                      : statusVal === "rejected"
                                        ? "bg-scarlet/15 text-scarlet"
                                        : "bg-gold/30 text-ink"
                                  }`}
                                >
                                  {statusVal === "verified"
                                    ? "Verified Paid"
                                    : statusVal === "rejected"
                                      ? "Rejected"
                                      : "Pending UTR Check"}
                                </span>
                              </div>

                              <p className="text-sm font-bold text-ink">{reg.fullName}</p>
                              <p className="text-espresso/80">
                                {reg.phone} &bull; {reg.email}
                                {reg.instagramHandle ? ` • @${reg.instagramHandle}` : ""}
                              </p>
                              <p className="font-semibold text-oxblood">
                                {reg.workshopTitle} ({reg.seats}{" "}
                                {reg.seats === 1 ? "seat" : "seats"} &bull; ₹
                                {reg.totalAmountInr})
                              </p>
                              {reg.utrNumber && (
                                <p className="font-mono text-xs font-bold text-ink bg-paper-cream inline-block px-2 py-0.5 rounded border border-ink/25">
                                  UTR: {reg.utrNumber}
                                </p>
                              )}
                              <p className="text-espresso/80">
                                Mode:{" "}
                                {reg.itemMode === "own_item"
                                  ? `Own item (${reg.ownItemDescription || "not specified"})`
                                  : "Studio Canvas"}{" "}
                                &bull; Palette: {reg.gemPaletteId}
                              </p>
                              {reg.notes && (
                                <p className="italic text-espresso/75">
                                  &ldquo;{reg.notes}&rdquo;
                                </p>
                              )}

                              <div className="pt-1 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdatePaymentStatus(reg.passId, "verified")
                                  }
                                  className="inline-flex items-center gap-1 rounded-full border border-ink bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-950 hover:bg-emerald-200 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Mark Paid
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdatePaymentStatus(reg.passId, "rejected")
                                  }
                                  className="inline-flex items-center gap-1 rounded-full border border-scarlet/40 px-3 py-1 text-[11px] font-bold text-scarlet hover:bg-scarlet/10 cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Reject
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "payment" && (
                <form
                  onSubmit={handleSavePaymentSettings}
                  className="mx-auto max-w-xl relative rounded-xl border-2 border-ink bg-paper-ivory p-6 sm:p-8 paper-card-shadow space-y-5"
                >
                  <div className="masking-tape absolute -top-3 left-10 h-5 w-24 -rotate-2" />
                  <h2 className="font-display text-2xl text-oxblood">
                    In-Website UPI Payment Settings (₹0 Fee)
                  </h2>
                  <p className="text-xs text-espresso/80 leading-relaxed">
                    Every guest registration generates a live scannable UPI QR code using
                    this UPI ID and collects their 12-digit UTR transaction number right
                    inside the checkout modal.
                  </p>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                      Club UPI ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. therangrezclub@okaxis"
                      className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 font-mono text-sm font-bold focus:border-oxblood focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                      Payee Display Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={payeeName}
                      onChange={(e) => setPayeeName(e.target.value)}
                      className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-oxblood focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-1">
                      Checkout Instruction Note
                    </label>
                    <textarea
                      rows={2}
                      value={supportNote}
                      onChange={(e) => setSupportNote(e.target.value)}
                      className="w-full rounded-lg border-2 border-ink/70 bg-white px-3.5 py-2 text-sm focus:border-oxblood focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="ink-pill w-full rounded-full bg-oxblood py-3.5 text-sm font-bold uppercase tracking-wider text-parchment cursor-pointer disabled:opacity-60"
                  >
                    {savingSettings ? "Saving UPI Settings..." : "Save UPI Settings"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-oxblood-deep text-parchment/80 py-6 text-center text-xs">
        <div className="mx-auto max-w-6xl px-5 flex flex-wrap items-center justify-between gap-3">
          <RangrezCrest compact className="scale-75 origin-left" />
          <span>Admin Portal &bull; The Rangrez Club</span>
        </div>
      </footer>
    </div>
  );
}
