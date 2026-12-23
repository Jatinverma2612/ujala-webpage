"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Headset } from "lucide-react";
import ContactModal from "@/components/ContactModal";

export default function PartnerBanner() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <section
      id="dealer-network"
      className="relative w-full overflow-hidden bg-[#0D2136]"
    >
      {/* Desktop (>= 1024px) background support image positioned so the woman's face sits clearly between left text and right card */}
      <div
        className="hidden lg:block absolute inset-y-0 left-[3%] xl:left-[15%] w-[650px] xl:w-[840px]"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
        }}
      >
        <Image
          src="/images/support.jpg"
          alt="Ujala Pumps customer support representative"
          fill
          className="object-cover object-top"
        />
      </div>

      {/* Left dark gradient overlay for crisp text legibility on desktop */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-y-0 left-0 w-[52%] bg-gradient-to-r from-[#071626] via-[#0A1E33]/92 via-60% to-transparent"
      />

      {/* Subtle right dark scrim behind the Get in Touch card */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-y-0 right-0 w-[30%] bg-gradient-to-l from-[#0C2034] via-[#0C2034]/80 to-transparent"
      />

      {/* Mobile & Tablet (< 1024px) clean top visual so woman's face is never covered */}
      <div className="relative h-[240px] sm:h-[300px] w-full lg:hidden">
        <Image
          src="/images/support.jpg"
          alt="Ujala Pumps customer support representative"
          fill
          className="object-cover object-[70%_top]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D2136] to-transparent"
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-9 lg:py-12">
        <div className="flex flex-col gap-7 lg:min-h-[245px] lg:flex-row lg:items-center lg:justify-between">
          {/* Left Text Block */}
          <div className="max-w-[400px]">
            <h2 className="text-[26px] sm:text-[30px] font-extrabold tracking-[-0.02em] text-white leading-tight">
              Partner with Ujala
            </h2>
            <p className="mt-2.5 text-[13px] sm:text-[13.5px] leading-[1.6] text-slate-200">
              Join our growing dealer network and be part of a trusted brand
              that delivers quality and performance.
            </p>
            <a
              href="#"
              className="mt-5 inline-flex items-center gap-2 rounded-md border border-white/40 bg-black/25 px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-white/15"
            >
              <span>Become a Partner</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </a>
          </div>

          {/* Right Floating White Card */}
          <div
            id="support"
            className="w-full lg:w-[300px] xl:w-[330px] shrink-0 rounded-xl bg-white p-6 sm:p-7 shadow-[0_14px_38px_rgba(0,0,0,0.28)]"
          >
            <h3 className="text-[20px] font-bold tracking-[-0.01em] text-[#0D1927]">
              Get in Touch
            </h3>
            <p className="mt-2 text-[12.5px] leading-[1.6] text-[#55606E]">
              Our team is here to help you with product enquiries, dealership
              opportunities or support.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[#E30613] px-6 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#c70510]"
            >
              <span>Contact Us</span>
              <Headset className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      {/* Contact Us Form Modal */}
      <ContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </section>
  );
}
