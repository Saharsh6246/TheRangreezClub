"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Camera,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Instagram,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { GEM_PALETTES, WORKSHOPS, type Workshop } from "@/data/workshops";
import { compressImageForUpload } from "@/lib/compress-image";

interface ConfirmedPass {
  passId: string;
  workshopTitle: string;
  fullName: string;
  seats: number;
  totalAmountInr: number;
  photoUrl: string | null;
  gemPaletteId: string;
  itemMode: "studio_canvas" | "own_item";
  utrNumber: string;
  paymentStatus: string;
}

interface PaymentSettings {
  upiId: string;
  payeeName: string;
  supportNote: string;
}

interface WorkshopRegistrationModalProps {
  isOpen: boolean;
  workshops?: Workshop[];
  initialWorkshopId: string;
  bookedByWorkshop: Record<string, number>;
  onClose: () => void;
  onRegistered: (workshopId: string, seatsBooked: number) => void;
}

export function WorkshopRegistrationModal({
  isOpen,
  workshops = WORKSHOPS,
  initialWorkshopId,
  bookedByWorkshop,
  onClose,
  onRegistered,
}: WorkshopRegistrationModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [workshopId, setWorkshopId] = useState(initialWorkshopId);
  const [seats, setSeats] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");

  const [itemMode, setItemMode] = useState<"studio_canvas" | "own_item">("studio_canvas");
  const [ownItemDescription, setOwnItemDescription] = useState("");
  const [gemPaletteId, setGemPaletteId] = useState(GEM_PALETTES[0].id);
  const [notes, setNotes] = useState("");

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Payment settings & UPI QR
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    upiId: "therangrezclub@upi",
    payeeName: "The Rangrez Club",
    supportNote: "Scan with GPay, PhonePe, Paytm, or any UPI app and enter your 12-digit UTR.",
  });
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedPass, setConfirmedPass] = useState<ConfirmedPass | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setWorkshopId(initialWorkshopId || workshops[0]?.id || WORKSHOPS[0].id);
      setErrorMsg(null);
      fetch("/api/settings")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.settings?.upiId) {
            setPaymentSettings(data.settings);
          }
        })
        .catch(() => {});
    }
  }, [isOpen, initialWorkshopId, workshops]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const selectedWorkshop: Workshop =
    workshops.find((w) => w.id === workshopId) ?? workshops[0] ?? WORKSHOPS[0];
  const dynamicSeatsLeft = Math.max(
    selectedWorkshop.seatsLeft - (bookedByWorkshop[selectedWorkshop.id] ?? 0),
    1
  );
  const totalAmount = selectedWorkshop.priceInr * seats;

  const upiUri = `upi://pay?pa=${encodeURIComponent(paymentSettings.upiId)}&pn=${encodeURIComponent(
    paymentSettings.payeeName
  )}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(
    `${selectedWorkshop.title.slice(0, 26)} (${seats}x)`
  )}`;

  useEffect(() => {
    if (!isOpen || step !== 3) return;
    QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 1,
      color: { dark: "#2B0506", light: "#FAF6F0" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [isOpen, step, upiUri]);

  if (!isOpen) return null;

  const formatBytes = (bytes: number) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  const handleSelectPhoto = async (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please choose an image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg("Please pick a photo smaller than 15 MB.");
      return;
    }

    setErrorMsg(null);
    setCompressing(true);
    try {
      const compressed = await compressImageForUpload(file, 1280, 0.82);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoFile(compressed);
      setPhotoPreview(URL.createObjectURL(compressed));
      if (compressed.size < file.size) {
        setCompressionInfo(
          `Optimised: ${formatBytes(file.size)} → ${formatBytes(compressed.size)}`
        );
      } else {
        setCompressionInfo(`Ready (${formatBytes(compressed.size)})`);
      }
    } finally {
      setCompressing(false);
    }
  };

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
    setCompressionInfo(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const validateStep1 = () => {
    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return false;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return false;
    }
    if (phone.replace(/\D/g, "").length < 8) {
      setErrorMsg("Please enter a valid 10-digit WhatsApp / phone number.");
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!photoFile) {
      setErrorMsg("Please upload a photo of the art you want to make.");
      setStep(2);
      return;
    }
    const cleanUtr = utrNumber.trim().toUpperCase().replace(/\s+/g, "");
    if (!cleanUtr || !/^[A-Z0-9]{8,24}$/.test(cleanUtr)) {
      setErrorMsg(
        "Please enter your UPI Transaction / 12-digit UTR number after completing payment."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append("workshopId", selectedWorkshop.id);
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("instagramHandle", instagramHandle.trim());
      formData.append("seats", String(seats));
      formData.append("itemMode", itemMode);
      formData.append("ownItemDescription", ownItemDescription.trim());
      formData.append("gemPaletteId", gemPaletteId);
      formData.append("notes", notes.trim());
      formData.append("utrNumber", cleanUtr);

      formData.append("photo", photoFile);

      const res = await fetch("/api/registrations", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Something went wrong saving your seat.");
        return;
      }

      setConfirmedPass(data.registration);
      onRegistered(selectedWorkshop.id, seats);
    } catch {
      setErrorMsg("Network error while saving registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setConfirmedPass(null);
    setUtrNumber("");
    setStep(1);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-pass-modal-title"
    >
      <div className="relative my-auto w-full max-w-2xl rounded-xl border-2 border-ink bg-paper-cream text-espresso paper-card-shadow overflow-hidden">
        <div className="paper-grain absolute inset-0 pointer-events-none opacity-45" />

        <div className="masking-tape pointer-events-none mx-auto -mt-1 h-5 w-36 rotate-[-1.5deg] opacity-90" />

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between border-b border-dashed border-espresso/25 px-5 sm:px-8 pt-4 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-oxblood px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.2em] text-parchment">
              <Sparkles className="w-3 h-3 text-gold-bright" />
              Rangrez Studio Pass
            </span>
            <h3
              id="studio-pass-modal-title"
              className="mt-2 font-display text-2xl sm:text-3xl text-oxblood"
            >
              {confirmedPass ? "Pass & Payment Submitted!" : "Reserve, Upload & Pay"}
            </h3>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close registration modal"
            className="rounded-full border border-ink bg-paper-ivory p-2 text-ink transition hover:bg-oxblood hover:text-parchment cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="relative z-10 max-h-[78vh] overflow-y-auto px-5 sm:px-8 py-6">
          {confirmedPass ? (
            <div className="space-y-6">
              <div className="relative rounded-xl border-2 border-ink bg-paper-ivory p-5 sm:p-6 paper-card-shadow ticket-notches">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-espresso/25 pb-4">
                  <div className="flex items-center gap-2.5 text-oxblood">
                    <CheckCircle2 className="w-6 h-6 text-oxblood shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-espresso/65">
                        Pass Number
                      </p>
                      <p className="font-mono text-xl font-bold text-oxblood">
                        {confirmedPass.passId}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(confirmedPass.passId);
                      setCopiedId(true);
                      setTimeout(() => setCopiedId(false), 2000);
                    }}
                    className="ink-pill inline-flex items-center gap-1.5 rounded-full bg-paper-cream px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-ink cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedId ? "Copied!" : "Copy Pass ID"}
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] items-center">
                  <div className="space-y-1.5 text-sm">
                    <p className="font-serif-editorial text-lg font-bold text-oxblood">
                      {confirmedPass.workshopTitle}
                    </p>
                    <p>
                      <span className="font-semibold">Guest:</span> {confirmedPass.fullName} &bull;{" "}
                      <span className="font-semibold">{confirmedPass.seats}</span>{" "}
                      {confirmedPass.seats === 1 ? "seat" : "seats"}
                    </p>
                    <p>
                      <span className="font-semibold">Project:</span>{" "}
                      {confirmedPass.itemMode === "own_item"
                        ? "Bringing own item to bedazzle"
                        : "Studio Canvas + Easel"}
                    </p>
                    <p>
                      <span className="font-semibold">UPI Amount &amp; UTR:</span> ₹
                      {confirmedPass.totalAmountInr.toLocaleString("en-IN")} &bull;{" "}
                      <span className="font-mono font-bold text-oxblood">
                        {confirmedPass.utrNumber}
                      </span>
                    </p>
                  </div>

                  {photoPreview && (
                    <div className="relative w-28 rotate-2 rounded bg-white p-1.5 pb-4 shadow-md border border-ink/20 mx-auto">
                      <img
                        src={photoPreview}
                        alt="Uploaded bedazzle item"
                        className="h-24 w-full object-cover rounded-xs"
                      />
                      <span className="mt-1 block text-center font-hand text-xs font-bold text-oxblood">
                        My Inspo
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border-2 border-ink bg-gold/20 p-4 text-xs sm:text-sm text-ink">
                <strong className="text-oxblood">Payment Verification Queued:</strong> Our
                team will verify your UTR (<span className="font-mono">{confirmedPass.utrNumber}</span>)
                and drop a confirmation on WhatsApp / Instagram!
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="ink-pill rounded-full bg-oxblood px-7 py-3 text-sm font-bold uppercase tracking-wider text-parchment cursor-pointer"
                >
                  Back to Studio
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Step Indicator */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { num: 1, label: "1. Seat & You" },
                  { num: 2, label: "2. Bedazzle Photo" },
                  { num: 3, label: "3. Pay via UPI" },
                ].map((item) => {
                  const active = step === item.num;
                  const done = step > item.num;
                  return (
                    <button
                      key={item.num}
                      type="button"
                      onClick={() => {
                        if (item.num < step || (item.num === 2 && validateStep1())) {
                          setStep(item.num as 1 | 2 | 3);
                        }
                      }}
                      className={`ink-pill rounded-full px-3 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                        active
                          ? "bg-oxblood text-parchment"
                          : done
                            ? "bg-paper-ivory text-oxblood"
                            : "bg-parchment-warm/70 text-espresso/65"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {errorMsg && (
                <div className="rounded-xl border-2 border-scarlet bg-scarlet/10 px-4 py-3 text-sm font-semibold text-oxblood">
                  {errorMsg}
                </div>
              )}

              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-2">
                      Select Workshop
                    </label>
                    <select
                      value={workshopId}
                      onChange={(e) => setWorkshopId(e.target.value)}
                      className="w-full rounded-xl border-2 border-ink/70 bg-paper-ivory px-4 py-3 text-sm font-semibold text-oxblood focus:border-oxblood focus:outline-none"
                    >
                      {workshops.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.title} ({w.dateLabel}) — ₹{w.priceInr}
                          {w.status === "coming_soon" ? " [Early Waitlist]" : ""}
                        </option>
                      ))}
                    </select>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-espresso/80">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-oxblood" />
                        {selectedWorkshop.venue}, {selectedWorkshop.city} &bull;{" "}
                        {selectedWorkshop.timeLabel}
                      </span>
                      <span className="font-bold text-oxblood">
                        {dynamicSeatsLeft} seats left
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border-2 border-ink/70 bg-paper-ivory px-4 py-3">
                    <div>
                      <p className="text-sm font-bold text-oxblood">Number of Seats</p>
                      <p className="text-xs text-espresso/75">
                        ₹{selectedWorkshop.priceInr.toLocaleString("en-IN")} per person (all
                        gems &amp; supplies included)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSeats((s) => Math.max(1, s - 1))}
                        aria-label="Decrease seats"
                        className="rounded-full border border-ink p-1.5 hover:bg-parchment cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-6 text-center font-mono text-lg font-bold text-oxblood">
                        {seats}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSeats((s) => Math.min(6, dynamicSeatsLeft, s + 1))}
                        aria-label="Increase seats"
                        className="rounded-full border border-ink p-1.5 hover:bg-parchment cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ananya Rao"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border-2 border-ink/70 bg-paper-ivory px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border-2 border-ink/70 bg-paper-ivory px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-1.5">
                        WhatsApp / Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border-2 border-ink/70 bg-paper-ivory px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-1.5">
                        Instagram Handle (Optional)
                      </label>
                      <div className="relative">
                        <Instagram className="w-4 h-4 text-espresso/50 absolute left-3 top-3" />
                        <input
                          type="text"
                          placeholder="@yourhandle"
                          value={instagramHandle}
                          onChange={(e) => setInstagramHandle(e.target.value)}
                          className="w-full rounded-xl border-2 border-ink/70 bg-paper-ivory pl-9 pr-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: PHOTO UPLOADER WITH AUTO COMPRESSION */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-2">
                      What Will You Be Creating / Bedazzling?
                    </label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setItemMode("studio_canvas")}
                        className={`rounded-xl border-2 p-3.5 text-left transition cursor-pointer ${
                          itemMode === "studio_canvas"
                            ? "border-ink bg-paper-ivory paper-card-shadow"
                            : "border-ink/25 bg-parchment-warm/40 hover:bg-paper-ivory/60"
                        }`}
                      >
                        <p className="text-sm font-bold text-oxblood">
                          Studio Canvas + Easel
                        </p>
                        <p className="mt-1 text-xs text-espresso/75">
                          Use our pre-primed canvas &amp; mini easel — upload colour or art
                          inspo below!
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setItemMode("own_item")}
                        className={`rounded-xl border-2 p-3.5 text-left transition cursor-pointer ${
                          itemMode === "own_item"
                            ? "border-ink bg-paper-ivory paper-card-shadow"
                            : "border-ink/25 bg-parchment-warm/40 hover:bg-paper-ivory/60"
                        }`}
                      >
                        <p className="text-sm font-bold text-oxblood">
                          Bring My Own Item
                        </p>
                        <p className="mt-1 text-xs text-espresso/75">
                          Denim jacket, sneakers, tote, headphones, phone case or book cover!
                        </p>
                      </button>
                    </div>
                  </div>

                  {itemMode === "own_item" && (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-1.5">
                        Describe Your Item
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Vintage light-wash denim jacket collar / white canvas tote"
                        value={ownItemDescription}
                        onChange={(e) => setOwnItemDescription(e.target.value)}
                        className="w-full rounded-xl border-2 border-ink/70 bg-paper-ivory px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75">
                        Upload a Photo of What You Want to Bedazzle *
                      </label>
                      {compressionInfo && (
                        <span className="rounded-full border border-ink/30 bg-gold/25 px-2.5 py-0.5 text-[10px] font-bold text-ink">
                          {compressionInfo}
                        </span>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleSelectPhoto(e.target.files?.[0])}
                    />

                    {photoPreview ? (
                      <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl border-2 border-dashed border-ink/40 bg-paper-ivory p-4">
                        <div className="relative w-40 shrink-0 -rotate-2 rounded bg-white p-2 pb-5 shadow-lg border border-ink/25">
                          <div className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-16 rotate-2" />
                          <img
                            src={photoPreview}
                            alt="Uploaded item preview"
                            className="h-32 w-full object-cover rounded-xs"
                          />
                          <p className="mt-1.5 text-center font-hand text-sm font-bold text-oxblood">
                            Ready to Sparkle ✨
                          </p>
                        </div>

                        <div className="flex-1 space-y-2.5 text-center sm:text-left">
                          <p className="text-sm font-bold text-oxblood">
                            {photoFile?.name || "Photo attached"}
                          </p>
                          <p className="text-xs text-espresso/75">
                            Automatically resized in your browser so uploads are fast and light.
                          </p>
                          <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-paper-cream px-3.5 py-1.5 text-xs font-bold text-ink cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              Replace Photo
                            </button>
                            <button
                              type="button"
                              onClick={clearPhoto}
                              className="inline-flex items-center gap-1.5 rounded-full border border-scarlet/40 px-3.5 py-1.5 text-xs font-bold text-scarlet hover:bg-scarlet/10 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingOver(true);
                        }}
                        onDragLeave={() => setIsDraggingOver(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingOver(false);
                          handleSelectPhoto(e.dataTransfer.files?.[0]);
                        }}
                        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-7 text-center transition cursor-pointer ${
                          isDraggingOver
                            ? "border-oxblood bg-oxblood/10 scale-[1.01]"
                            : "border-ink/40 bg-paper-ivory/80 hover:border-oxblood hover:bg-paper-ivory"
                        }`}
                      >
                        <div className="mb-2 rounded-full bg-oxblood/10 p-3 text-oxblood">
                          <ImagePlus className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-bold text-oxblood">
                          {compressing
                            ? "Optimising image..."
                            : "Drop a photo here, or click to browse"}
                        </p>
                        <p className="mt-1 text-xs text-espresso/75">
                          Upload your item, sketch, or moodboard (auto-compressed for fast upload)
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-2">
                      Preferred Gem Palette
                    </label>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {GEM_PALETTES.map((palette) => {
                        const active = gemPaletteId === palette.id;
                        return (
                          <button
                            key={palette.id}
                            type="button"
                            onClick={() => setGemPaletteId(palette.id)}
                            className={`flex items-start gap-3 rounded-xl border-2 p-3 text-left transition cursor-pointer ${
                              active
                                ? "border-ink bg-paper-ivory paper-card-shadow"
                                : "border-ink/20 bg-parchment-warm/40 hover:bg-paper-ivory/60"
                            }`}
                          >
                            <div className="mt-0.5 flex -space-x-1 shrink-0">
                              {palette.swatches.map((hex, i) => (
                                <span
                                  key={`${palette.id}-${i}`}
                                  className="h-4 w-4 rounded-full border border-white shadow-xs"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-oxblood">{palette.name}</p>
                              <p className="text-[11px] leading-snug text-espresso/75">
                                {palette.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-espresso/75 mb-1.5">
                      Customisation Notes (Optional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Any initials, favourite colours, or dietary notes for the cafe..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border-2 border-ink/70 bg-paper-ivory px-3.5 py-2.5 text-sm focus:border-oxblood focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: IN-WEBSITE UPI QR & UTR PAYMENT */}
              {step === 3 && (
                <div className="space-y-5">
                  {/* Ticket Summary */}
                  <div className="rounded-xl border-2 border-ink bg-paper-ivory p-4 paper-card-shadow">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/65">
                          Total Payable via UPI (₹0 Extra Fee)
                        </p>
                        <h4 className="font-display text-xl text-oxblood">
                          {selectedWorkshop.title}
                        </h4>
                        <p className="text-xs text-espresso/80">
                          {fullName} &bull; {seats} {seats === 1 ? "seat" : "seats"} &times; ₹
                          {selectedWorkshop.priceInr}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-2xl font-bold text-oxblood">
                          ₹{totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Live Scannable UPI QR Card */}
                  <div className="grid gap-5 sm:grid-cols-[auto_1fr] items-center rounded-xl border-2 border-ink bg-paper-ivory p-5 paper-card-shadow">
                    <div className="mx-auto flex flex-col items-center">
                      <div className="rounded-lg border-2 border-ink bg-white p-2.5 shadow-sm">
                        {qrDataUrl ? (
                          <img
                            src={qrDataUrl}
                            alt={`UPI QR code to pay ₹${totalAmount}`}
                            className="h-44 w-44"
                          />
                        ) : (
                          <div className="flex h-44 w-44 items-center justify-center text-espresso/50">
                            <QrCode className="w-10 h-10" />
                          </div>
                        )}
                      </div>
                      <span className="mt-2 font-mono text-xs font-bold text-oxblood">
                        ₹{totalAmount.toLocaleString("en-IN")} &bull; {paymentSettings.payeeName}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-bold uppercase tracking-widest text-oxblood">
                        Pay Directly In-Site (0% Gateway Fee)
                      </p>
                      <p className="text-xs leading-relaxed text-espresso/85">
                        {paymentSettings.supportNote}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(paymentSettings.upiId);
                            setCopiedUpi(true);
                            setTimeout(() => setCopiedUpi(false), 2000);
                          }}
                          className="ink-pill inline-flex items-center gap-1.5 rounded-full bg-paper-cream px-3.5 py-1.5 text-xs font-bold text-ink cursor-pointer"
                        >
                          {copiedUpi ? (
                            <Check className="w-3.5 h-3.5 text-oxblood" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span className="font-mono">
                            {copiedUpi ? "Copied UPI ID!" : paymentSettings.upiId}
                          </span>
                        </button>

                        <a
                          href={upiUri}
                          className="ink-pill inline-flex items-center gap-1.5 rounded-full bg-oxblood px-3.5 py-1.5 text-xs font-bold text-parchment"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Open UPI App</span>
                        </a>
                      </div>

                      <div className="pt-1">
                        <label className="block text-xs font-bold uppercase tracking-widest text-ink mb-1.5">
                          Enter 12-Digit UPI Ref / UTR Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={utrNumber}
                          onChange={(e) => setUtrNumber(e.target.value)}
                          placeholder="e.g. 434812345678"
                          className="w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 font-mono text-sm font-bold uppercase text-ink focus:border-oxblood focus:outline-none"
                        />
                        <p className="mt-1 text-[11px] text-espresso/70">
                          Found under &ldquo;UPI Transaction ID&rdquo; / &ldquo;UTR&rdquo; in
                          GPay, PhonePe, or Paytm after paying.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Navigation */}
              <div className="flex items-center justify-between border-t border-dashed border-espresso/25 pt-4">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                    className="rounded-full border border-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-parchment-warm cursor-pointer"
                  >
                    &larr; Back
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-espresso/70">
                    Step 1 of 3
                  </span>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    disabled={compressing}
                    onClick={() => {
                      if (step === 1 && !validateStep1()) return;
                      if (step === 2 && !photoFile) {
                        setErrorMsg("Please upload a photo of the art you want to make before paying.");
                        return;
                      }
                      setErrorMsg(null);
                      setStep((s) => (s === 1 ? 2 : 3));
                    }}
                    className="ink-pill rounded-full bg-oxblood px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-parchment cursor-pointer disabled:opacity-60"
                  >
                    {step === 1 ? "Next: Bedazzle Photo →" : "Next: Pay via UPI →"}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="ink-pill inline-flex items-center gap-2 rounded-full bg-oxblood px-7 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-parchment disabled:opacity-60 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-gold-bright" />
                    <span>{submitting ? "Saving Pass..." : "Confirm Payment & Book Seat"}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
