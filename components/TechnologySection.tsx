import Image from "next/image";
import { ArrowRight } from "lucide-react";

export default function TechnologySection() {
  return (
    <section
      id="technology"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#E8F2FC] via-[#DFEEFD] to-[#C8E3FA] py-8 lg:py-10"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[390px_1fr] lg:gap-6">
          {/* Left Copy Column */}
          <div className="max-w-[390px]">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 bg-[#E30613] rounded-full"
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4B5563]">
                ENGINEERED FOR PERFORMANCE
              </span>
            </div>

            <h2 className="mt-2 text-[28px] sm:text-[32px] font-extrabold tracking-[-0.02em] leading-[1.15] text-[#0D1927]">
              Designed for
              <br />
              Durability and <span className="text-[#E30613]">Efficiency</span>
            </h2>

            <p className="mt-3.5 text-[13.5px] leading-[1.6] text-[#4B5563]">
              Ujala pumps are built with high-grade materials and advanced
              engineering to ensure long life, lower power consumption and
              consistent performance even in tough conditions.
            </p>

            <a
              href="#"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#E30613] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#c70510]"
            >
              <span>Explore Technology</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </a>
          </div>

          {/* Right Exploded Diagram (labels already baked into image) */}
          <div className="w-full">
            <div
              className="w-full"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 7%, black 95%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 7%, black 95%, transparent 100%)",
              }}
            >
              <div
                className="w-full"
                style={{
                  maskImage:
                    "linear-gradient(to bottom, transparent 0%, black 8%, black 90%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, transparent 0%, black 8%, black 90%, transparent 100%)",
                }}
              >
                <Image
                  src="/images/exploded.jpg"
                  alt="Exploded view of Ujala pump showing Precision Engineering for Longer Life, High-Efficiency Motor, Corrosion Resistant Components, and Optimized Hydraulic Design"
                  width={1600}
                  height={819}
                  className="h-auto w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
