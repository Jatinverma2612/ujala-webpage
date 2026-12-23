"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Mail, Phone, Send, X } from "lucide-react";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_FORM = {
  name: "",
  phone: "",
  email: "",
  city: "",
  enquiryType: "Product Enquiry",
  message: "",
};

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSubmitted(false);
    setError("");
    onClose();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedPhone = form.phone.trim();
    const trimmedEmail = form.email.trim();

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

    setError("");
    setSubmitted(true);
  };

  const mailtoHref = `mailto:info@ujalapump.in?subject=${encodeURIComponent(
    `[Ujala Pumps] ${form.enquiryType} - ${form.name.trim()}`
  )}&body=${encodeURIComponent(
    `Name: ${form.name.trim()}\nPhone: ${form.phone.trim()}\nEmail: ${form.email.trim()}\nCity/State: ${form.city.trim() || "N/A"}\nEnquiry Type: ${form.enquiryType}\n\nMessage:\n${form.message.trim()}`
  )}`;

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
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-gray-100 hover:text-[#0D1927]"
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
                Thank You for Reaching Out
              </h4>
              <p className="mt-2 text-[13px] leading-relaxed text-[#55606E]">
                Your enquiry details are ready. You can send them directly via
                your email client or contact our team using the details below.
              </p>

              <div className="mt-4 rounded-xl bg-[#F5F7FA] p-4 text-left text-[12.5px] text-[#3B4754] space-y-1.5">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#E30613]" />
                  <span>+91-9717570933</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#E30613]" />
                  <span>info@ujalapump.in</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E30613] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#c70510]"
                >
                  <Mail className="h-4 w-4" />
                  <span>Send via Email App</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setForm(INITIAL_FORM);
                    handleClose();
                  }}
                  className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-[13px] font-semibold text-[#0D1927] transition-colors hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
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
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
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
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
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
                    value={form.city}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, city: e.target.value }))
                    }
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
                  value={form.enquiryType}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      enquiryType: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-[13px] text-[#0D1927] focus:border-[#E30613] focus:outline-none"
                >
                  <option value="Product Enquiry">Product Enquiry</option>
                  <option value="Dealership / Partnership">
                    Dealership / Partnership
                  </option>
                  <option value="Technical Support">Technical Support</option>
                  <option value="Other">Other</option>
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
                  maxLength={600}
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Tell us about your pump requirement or enquiry..."
                  className="mt-1.5 w-full resize-none rounded-lg border border-gray-200 px-3.5 py-2 text-[13px] text-[#0D1927] placeholder:text-slate-400 focus:border-[#E30613] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-[13px] font-semibold text-[#0D1927] transition-colors hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E30613] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#c70510]"
                >
                  <span>Submit Enquiry</span>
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
