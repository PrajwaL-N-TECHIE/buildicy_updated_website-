import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  MessageSquare,
  Video,
  X,
} from "lucide-react";
import { sendAuditRequest, PRIMARY_AUDIT_EMAIL } from "../lib/audit";

const WHATSAPP_URL = `https://wa.me/919150890205?text=${encodeURIComponent(
  "Hi Buildicy, I'd like to book a free 30-minute AI Growth Audit for my business."
)}`;

const SYSTEMS = [
  { id: "Growth — AI Funnel + AI Receptionist", label: "Growth — AI Funnel + AI Receptionist" },
  { id: "Starter — AI Funnel & Booking", label: "Starter — AI Funnel & Booking" },
  { id: "Scale — AI Growth Intelligence", label: "Scale — AI Growth Intelligence" },
];

const TIME_SLOTS = [
  "10:00 AM",
  "11:30 AM",
  "2:00 PM",
  "3:30 PM",
  "5:00 PM",
  "6:30 PM",
  "8:00 PM",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function getNextAvailableDate(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  // Start from tomorrow so same-day last-minute bookings don't surprise founders
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) {
    d.setDate(d.getDate() + 1); // Skip Sunday
  }
  return d;
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonthYear(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function AuditBookingModal({
  initialPackage,
  initialMarket,
  onClose,
}: {
  initialPackage: string | null;
  initialMarket?: string | null;
  onClose: () => void;
}) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const initialDate = useMemo(() => getNextAvailableDate(), []);

  const [step, setStep] = useState<"schedule" | "details">("schedule");
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedTime, setSelectedTime] = useState<string>("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState(
    initialPackage || "Growth — AI Funnel + AI Receptionist"
  );
  const [market] = useState(
    initialMarket === "india"
      ? "India — INR"
      : initialMarket === "intl"
      ? "International — USD"
      : initialMarket || "India — INR"
  );
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const userTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
    } catch {
      return "Asia/Kolkata";
    }
  }, []);

  useEffect(() => {
    setIsClient(true);
    const orig = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = orig;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  // Build calendar cells for current month view
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(viewYear, viewMonth, d));
    }
    return cells;
  }, [viewYear, viewMonth]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isDateDisabled = (d: Date) => {
    // Disable past dates, today, and Sundays
    return d <= today || d.getDay() === 0;
  };

  const handleContinueToDetails = () => {
    if (!selectedTime) {
      toast.error("Please select a preferred time slot");
      return;
    }
    setStep("details");
  };

  const formattedSlot = selectedTime
    ? `${formatFullDate(selectedDate)} at ${selectedTime} (IST)`
    : formatFullDate(selectedDate);

  const handleNameChange = (value: string) => {
    // Allow letters, spaces, dots, apostrophes, and hyphens only
    const cleaned = value.replace(/[^A-Za-z\s.'-]/g, "");
    setName(cleaned);
    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
  };

  const handleEmailChange = (value: string) => {
    // Strip spaces
    const cleaned = value.replace(/\s/g, "");
    setEmail(cleaned);
    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
  };

  const handlePhoneChange = (value: string) => {
    // Allow digits, +, spaces, hyphens, parentheses only
    const cleaned = value.replace(/[^0-9+\s\-()]/g, "");
    setPhone(cleaned);
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
  };

  const validateForm = () => {
    const nextErrors: { name?: string; email?: string; phone?: string } = {};

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || !/[A-Za-z]{2,}/.test(trimmedName) || /^(.)\1{2,}$/i.test(trimmedName.replace(/\s/g, ""))) {
      nextErrors.name = "Enter your real name (letters only, min 2 characters).";
    }

    const trimmedEmail = email.trim();
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address (e.g. name@gmail.com).";
    }

    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 15 || /^(\d)\1+$/.test(digitsOnly)) {
      nextErrors.phone = "Enter a valid 10–15 digit phone / WhatsApp number.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setIsSubmitting(true);

    const combinedNotes = [
      `Requested Slot: ${formattedSlot}`,
      `Visitor Timezone: ${userTimezone}`,
      notes.trim() ? `Notes: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      const result = await sendAuditRequest({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        businessName: businessName.trim() || undefined,
        serviceNeeded,
        market,
        notes: combinedNotes,
      });

      if (!result.success) {
        toast.error("Couldn't send email right now", {
          description: "Please confirm directly on WhatsApp (+91 91508 90205) so we don't miss your slot.",
        });
        return;
      }

      setIsSubmitted(true);
      toast.success("Call Request Sent!", {
        description: `We'll confirm ${formattedSlot} via email shortly.`,
      });
    } catch (err) {
      console.warn("Audit dispatch warning:", err);
      toast.error("Couldn't send email right now", {
        description: `Please message us on WhatsApp or email ${PRIMARY_AUDIT_EMAIL}.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isClient) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-3xl bg-white border border-slate-200/90 text-slate-900 shadow-2xl my-auto no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer z-20"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {isSubmitted ? (
          <div className="text-center py-12 px-6 sm:px-10">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
              Slot Requested!
            </h3>
            <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed mb-5">
              Thank you, <span className="font-semibold text-slate-900">{name}</span>. We&apos;ve received your booking request and will send your Google Meet confirmation to <span className="font-semibold text-slate-900">{email}</span>.
            </p>

            <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-4 px-5 py-3.5 rounded-2xl bg-[#faf8f5] border border-slate-200 text-xs mb-7">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <Calendar className="w-4 h-4 text-purple-600" />
                {formatFullDate(selectedDate)}
              </span>
              <span className="hidden sm:inline text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-purple-700">
                <Clock className="w-4 h-4" />
                {selectedTime} IST
              </span>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-2.5">
              <a
                href={`https://wa.me/919150890205?text=${encodeURIComponent(
                  `Hi Buildicy! I just requested a Free 30-Min AI Growth Audit:\n\n• Slot: ${formattedSlot}\n• Name: ${name}\n• Business: ${businessName || "Not specified"}\n• Email: ${email}\n• Phone: ${phone}\n• System: ${serviceNeeded}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 px-6 py-3 text-xs font-semibold text-white transition-colors shadow-xs"
              >
                <span>Confirm Faster on WhatsApp</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Sidebar: Session Overview (Calendly-style) */}
            <div className="md:col-span-4 bg-[#faf8f5] border-b md:border-b-0 md:border-r border-slate-200/80 p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-purple-100/80 text-purple-700 border border-purple-200/70 mb-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-pulse" />
                  FREE STRATEGY CALL
                </div>
                <h3 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
                  AI Growth Audit
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed mt-2">
                  Review your enquiry flow, spot follow-up leaks, and map the right AI system for your business.
                </p>

                <div className="mt-6 space-y-3 text-xs text-slate-700">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-purple-600 shrink-0" />
                    <span className="font-medium">30 minutes</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Video className="w-4 h-4 text-purple-600 shrink-0" />
                    <span className="font-medium">Google Meet or Phone</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-purple-600 shrink-0" />
                    <span className="font-medium">Slots shown in IST (UTC+5:30)</span>
                  </div>
                </div>

                {selectedTime && (
                  <div className="mt-6 p-3.5 rounded-2xl bg-white border border-purple-200/80 shadow-2xs">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-700 block mb-1">
                      Selected Slot
                    </span>
                    <div className="text-xs font-semibold text-slate-900">
                      {formatFullDate(selectedDate)}
                    </div>
                    <div className="text-xs font-mono font-bold text-purple-700 mt-0.5">
                      {selectedTime} IST
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200/80 text-[11px] text-slate-500">
                <span className="block mb-1">Prefer quick chat?</span>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-800 font-semibold inline-flex items-center gap-1.5 hover:underline"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>+91 91508 90205</span>
                </a>
              </div>
            </div>

            {/* Right Panel: Step 1 (Calendar + Slots) or Step 2 (Details Form) */}
            <div className="md:col-span-8 p-6 sm:p-7">
              {step === "schedule" ? (
                <div>
                  <div className="flex items-center justify-between mb-5 pr-8">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-purple-700 block">
                        Step 1 of 2
                      </span>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                        Select a Date &amp; Time
                      </h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
                    {/* Calendar Grid */}
                    <div className="sm:col-span-7">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-display text-sm font-bold text-slate-900">
                          {formatMonthYear(viewYear, viewMonth)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={handlePrevMonth}
                            disabled={!canGoPrevMonth}
                            aria-label="Previous month"
                            className="w-8 h-8 rounded-full flex items-center justify-center border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={handleNextMonth}
                            aria-label="Next month"
                            className="w-8 h-8 rounded-full flex items-center justify-center border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-1">
                        {WEEKDAYS.map((day) => (
                          <div
                            key={day}
                            className="text-center text-[10px] font-mono font-semibold uppercase text-slate-400 py-1"
                          >
                            {day}
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((day, idx) => {
                          if (!day) {
                            return <div key={`empty-${idx}`} className="h-9" />;
                          }
                          const disabled = isDateDisabled(day);
                          const selected = isSameDay(day, selectedDate);
                          return (
                            <button
                              key={day.toISOString()}
                              type="button"
                              disabled={disabled}
                              onClick={() => {
                                setSelectedDate(day);
                                setSelectedTime("");
                              }}
                              className={`h-9 w-full rounded-full text-xs font-semibold transition-all ${
                                selected
                                  ? "bg-purple-600 text-white shadow-md shadow-purple-600/25 cursor-pointer"
                                  : disabled
                                  ? "text-slate-300 cursor-not-allowed"
                                  : "text-slate-800 bg-purple-50/50 hover:bg-purple-100 hover:text-purple-800 cursor-pointer"
                              }`}
                            >
                              {day.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time Slots Column */}
                    <div className="sm:col-span-5 flex flex-col">
                      <div className="text-xs font-semibold text-slate-800 mb-3">
                        {selectedDate.toLocaleDateString("en-US", {
                          weekday: "long",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 max-h-[260px] overflow-y-auto pr-0.5 no-scrollbar">
                        {TIME_SLOTS.map((slot) => {
                          const isActive = selectedTime === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedTime(slot)}
                              className={`w-full py-2.5 px-3 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                                isActive
                                  ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                                  : "bg-white border-purple-200/80 text-purple-700 hover:border-purple-500 hover:bg-purple-50"
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-400">
                      Exact Google Meet link confirmed via email after request.
                    </p>
                    <button
                      type="button"
                      onClick={handleContinueToDetails}
                      disabled={!selectedTime}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed px-6 py-3 text-xs font-semibold text-white transition-all cursor-pointer shadow-sm shrink-0"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-5 pr-8">
                    <div>
                      <button
                        type="button"
                        onClick={() => setStep("schedule")}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 hover:text-purple-900 mb-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Change Date &amp; Time</span>
                      </button>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                        Enter Your Details
                      </h4>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Your Name <span className="text-purple-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          autoComplete="name"
                          value={name}
                          onChange={(e) => handleNameChange(e.target.value)}
                          placeholder="Rahul Sharma"
                          maxLength={60}
                          className={`w-full rounded-xl border bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all ${
                            errors.name
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-slate-200 focus:border-purple-600"
                          }`}
                        />
                        {errors.name && (
                          <p className="mt-1 text-[11px] text-rose-600 font-medium">{errors.name}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Business Name
                        </label>
                        <input
                          type="text"
                          autoComplete="organization"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder="Acme Growth"
                          maxLength={80}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-purple-600 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Email Address <span className="text-purple-600">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => handleEmailChange(e.target.value)}
                          placeholder="rahul@gmail.com"
                          maxLength={100}
                          className={`w-full rounded-xl border bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all ${
                            errors.email
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-slate-200 focus:border-purple-600"
                          }`}
                        />
                        {errors.email && (
                          <p className="mt-1 text-[11px] text-rose-600 font-medium">{errors.email}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          WhatsApp / Phone <span className="text-purple-600">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          inputMode="tel"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          placeholder="+91 91508 90205"
                          maxLength={18}
                          className={`w-full rounded-xl border bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all ${
                            errors.phone
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-slate-200 focus:border-purple-600"
                          }`}
                        />
                        {errors.phone && (
                          <p className="mt-1 text-[11px] text-rose-600 font-medium">{errors.phone}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        System Interest
                      </label>
                      <select
                        value={serviceNeeded}
                        onChange={(e) => setServiceNeeded(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-purple-600 focus:bg-white transition-all cursor-pointer"
                      >
                        {SYSTEMS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        What should we cover on the call?{" "}
                        <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Stop missing WhatsApp leads, automate call booking"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-purple-600 focus:bg-white transition-all"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full rounded-full bg-slate-900 hover:bg-purple-600 active:scale-[0.99] py-3.5 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 group"
                      >
                        <span>
                          {isSubmitting ? "Booking Request..." : "Request This Time Slot"}
                        </span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-400 text-center">
                      100% free • No obligation • Confirmation sent to your email
                    </p>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
