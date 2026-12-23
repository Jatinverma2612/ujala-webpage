import Image from "next/image";
import { ArrowRight, Handshake } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#E8F2FA]"
    >
      {/* Single seamless full-bleed hero image */}
      <div className="hidden lg:block absolute inset-0 z-0">
        <Image
          src="/images/hero-wide.jpg"
          alt="Ujala Pumps submersible, monoblock, and centrifugal pumps"
          fill
          priority
          className="object-cover object-right-bottom"
        />
      </div>

      {/* Gentle translucent white radial/linear mist behind text only, fading smoothly across the banner */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0.48)_28%,rgba(255,255,255,0.12)_48%,rgba(255,255,255,0)_62%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="py-12 sm:py-14 lg:pt-14 lg:pb-[132px] lg:min-h-[565px] flex items-center">
          <div className="max-w-[440px]">
            <p className="text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.14em] text-[#E30613]">
              TRUSTED PUMPING SOLUTIONS
            </p>

            <h1 className="mt-2.5 text-[38px] sm:text-[48px] lg:text-[56px] font-extrabold leading-[1.04] tracking-[-0.02em] text-[#0D1927]">
              Powering
              <br />
              A Better
              <br />
              <span className="text-[#E30613]">Tomorrow</span>
            </h1>

            <p className="mt-4 max-w-[405px] text-[15px] sm:text-[15.5px] leading-[1.55] text-[#222E3A] font-medium">
              Reliable. Efficient. Durable. Ujala Pumps are built to deliver
              superior performance for homes, farms and industries across India.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <a
                href="#products"
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#E30613] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#c70510]"
              >
                <span>Explore Products</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </a>

              <a
                href="#dealer-network"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white/95 px-5 py-2.5 text-[13.5px] font-semibold text-[#0D1927] shadow-sm transition-colors hover:bg-white"
              >
                <Handshake className="h-4 w-4 text-[#0D1927]" strokeWidth={2} />
                <span>Partner With Us</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet (< 1024px) hero image stacked cleanly below text */}
      <div className="relative h-[240px] sm:h-[320px] w-full lg:hidden">
        <Image
          src="/images/hero.jpg"
          alt="Ujala Pumps submersible, monoblock, and centrifugal pumps"
          fill
          priority
          className="object-cover object-right-bottom"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#E8F2FA] to-transparent"
        />
      </div>
    </section>
  );
}
