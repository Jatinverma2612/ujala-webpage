"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, Mail, Phone, Send, X } from "lucide-react";
import type { EnquiryTypeOption } from "@/lib/enquiries";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  enquiryTypes?: EnquiryTypeOption[];
  defaultMessage?: string;
}

const FALLBACK_TYPES = [
  "Product Enquiry",
  "Dealership / Partnership",
  "Technical Support",
  "Other",
];

export default function ContactModal({
  isOpen,
  onClose,
  enquiryTypes,
  defaultMessage = "",
}: ContactModalProps) {
  const [liveTypes, setLiveTypes] = useState<EnquiryTypeOption[] | undefined>(
    enquiryTypes
  );

  const typeOptions = useMemo(() => {
    const source = liveTypes ?? enquiryTypes ?? [];
    const labels = source.filter((t) => t.active).map((t) => t.label);
    return labels.length > 0 ? labels : FALLBACK_TYPES;
  }, [liveTypes, enquiryTypes]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [enquiryType, setEnquiryType] = useState(typeOptions[0]);
  const [message, setMessage] = useState(defaultMessage);
  const [website, setWebsite] = useState(""); // honeypot field
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const selectedEnquiryType = typeOptions.includes(enquiryType)
    ? enquiryType
    : typeOptions[0];

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    fetch("/api/enquiry-types", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { types?: EnquiryTypeOption[] } | null) => {
        if (!cancelled && data?.types) {
          setLiveTypes(data.types);
        }
      })
      .catch(() => undefined);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setName("");
    setPhone("");
    setEmail("");
    setCity("");
    setEnquiryType(typeOptions[0]);
    setMessage("");
    setWebsite("");
  };

  const handleClose = () => {
    setSubmitted(false);
    setError("");
    onClose();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(trimmedPhone)) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          phone: trimmedPhone,
          email: trimmedEmail,
          city: city.trim(),
          enquiryType: selectedEnquiryType,
          message: message.trim(),
          website,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please try again.");
        setSubmitting(false);
        return;
      }

      resetForm();
      setSubmitted(true);
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#011224]/70 p-4 backdrop-blur-xs"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Header */}
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-[2px] w-6 rounded-full bg-[#E30613]"
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4B5563]">
                UJALA PUMPS
              </span>
            </div>
            <h3
              id="contact-modal-title"
              className="mt-1.5 text-[22px] font-extrabold tracking-[-0.01em] text-[#0D1927]"
            >
              Get in Touch
            </h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#55606E]">
              Share your details for product enquiries, dealership opportunities,
              or support.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close contact form"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-gray-100 hover:text-[#0D1927]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {submitted ? (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h4 className="mt-4 text-[18px] font-bold text-[#0D1927]">
                Enquiry Submitted Successfully
              </h4>
              <p className="mt-2 text-[13px] leading-relaxed text-[#55606E]">
                Thank you for reaching out. Our team has received your enquiry
                and will get back to you shortly.
              </p>

              <div className="mt-4 space-y-1.5 rounded-xl bg-[#F5F7FA] p-4 text-left text-[12.5px] text-[#3B4754]">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#E30613]" />
                  <span>+91-9717570933</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#E30613]" />
                  <span>info@ujalapump.in</span>
                </div>
              </div>

              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleClose}
                  className="cursor-pointer rounded-lg bg-[#E30613] px-6 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#c70510]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Honeypot field for spam bots */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-[#E30613]"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[12px] font-semibold text-[#0D1927]"
                  >
                    Full Name <span className="text-[#E30613]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="mt-1.5 w-full rounded-lg border border-gray-200 px-3.5 py-2 text-[13px] text-[#0D1927] placeholder:text-slate-400 focus:border-[#E30613] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-[12px] font-semibold text-[#0D1927]"
                  >
                    Phone Number <span className="text-[#E30613]">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 w-full rounded-lg border border-gray-200 px-3.5 py-2 text-[13px] text-[#0D1927] placeholder:text-slate-400 focus:border-[#E30613] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[12px] font-semibold text-[#0D1927]"
                  >
                    Email Address <span className="text-[#E30613]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-gray-200 px-3.5 py-2 text-[13px] text-[#0D1927] placeholder:text-slate-400 focus:border-[#E30613] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-city"
                    className="block text-[12px] font-semibold text-[#0D1927]"
                  >
                    City / State
                  </label>
                  <input
                    id="contact-city"
                    type="text"
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Faridabad, Haryana"
                    className="mt-1.5 w-full rounded-lg border border-gray-200 px-3.5 py-2 text-[13px] text-[#0D1927] placeholder:text-slate-400 focus:border-[#E30613] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-type"
                  className="block text-[12px] font-semibold text-[#0D1927]"
                >
                  Enquiry Type
                </label>
                <select
                  id="contact-type"
                  value={selectedEnquiryType}
                  onChange={(e) => setEnquiryType(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-[13px] text-[#0D1927] focus:border-[#E30613] focus:outline-none"
                >
                  {typeOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[12px] font-semibold text-[#0D1927]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  maxLength={1000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your pump requirement or enquiry..."
                  className="mt-1.5 w-full resize-none rounded-lg border border-gray-200 px-3.5 py-2 text-[13px] text-[#0D1927] placeholder:text-slate-400 focus:border-[#E30613] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="cursor-pointer rounded-lg border border-gray-200 px-4 py-2.5 text-[13px] font-semibold text-[#0D1927] transition-colors hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#E30613] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#c70510] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>{submitting ? "Submitting..." : "Submit Enquiry"}</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
