import Image from "next/image";
import { ArrowRight, Handshake } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#F4F8FC] to-[#E8F2FA]"
    >
      {/* Single seamless full-bleed hero image on desktop */}
      <div className="hidden lg:block absolute inset-0 z-0">
        <Image
          src="/images/hero-wide.jpg"
          alt="Ujala Pumps submersible, monoblock, and centrifugal pumps"
          fill
          priority
          className="object-cover object-left-bottom xl:object-[42%_bottom] min-[1400px]:object-right-bottom"
        />
      </div>

      {/* Gentle translucent white mist behind text only, stronger on narrower lg screens */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(255,255,255,0.82)_0%,rgba(255,255,255,0.62)_32%,rgba(255,255,255,0.16)_50%,rgba(255,255,255,0)_64%)] xl:bg-[linear-gradient(90deg,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0.48)_28%,rgba(255,255,255,0.12)_48%,rgba(255,255,255,0)_62%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="pt-8 pb-6 sm:pt-10 sm:pb-8 lg:pt-12 lg:pb-[124px] xl:pt-14 xl:pb-[132px] lg:min-h-[470px] xl:min-h-[565px] flex items-center">
          <div className="max-w-[400px] xl:max-w-[440px]">
            <p className="text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.14em] text-[#E30613]">
              TRUSTED PUMPING SOLUTIONS
            </p>

            <h1 className="mt-2.5 text-[36px] sm:text-[46px] lg:text-[48px] xl:text-[56px] font-extrabold leading-[1.04] tracking-[-0.02em] text-[#0D1927]">
              Powering
              <br />
              A Better
              <br />
              <span className="text-[#E30613]">Tomorrow</span>
            </h1>

            <p className="mt-3.5 sm:mt-4 max-w-[380px] xl:max-w-[405px] text-[14.5px] sm:text-[15.5px] leading-[1.55] text-[#222E3A] font-medium">
              Reliable. Efficient. Durable. Ujala Pumps are built to deliver
              superior performance for homes, farms and industries across India.
            </p>

            <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#products"
                className="inline-flex items-center gap-2 rounded-lg bg-[#E30613] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#c70510]"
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

      {/* Mobile & Tablet (< 1024px) full uncropped hero photo cleanly stacked below text */}
      <div className="relative aspect-[1600/778] w-full lg:hidden">
        <Image
          src="/images/hero.jpg"
          alt="Ujala Pumps submersible, monoblock, and centrifugal pumps"
          fill
          priority
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#E8F2FA] to-transparent"
        />
      </div>
    </section>
  );
}
