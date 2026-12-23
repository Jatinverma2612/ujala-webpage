import Image from "next/image";
import {
  ArrowRight,
  Lightbulb,
  Settings,
  Share2,
  ShieldCheck,
} from "lucide-react";

const ABOUT_FEATURES = [
  { label: "Quality Manufacturing", Icon: Settings },
  { label: "Wide Dealer Network", Icon: Share2 },
  { label: "Innovative Design", Icon: Lightbulb },
  { label: "Reliable Performance", Icon: ShieldCheck },
];

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative w-full overflow-hidden bg-white py-10 lg:py-12"
    >
      {/* Desktop Left Machining Image with Slanted Right Edge & Red Accent Stripe */}
      <div className="hidden lg:block absolute inset-y-2 left-0 w-[44%] xl:w-[45%]">
        {/* Red diagonal stripe protruding along the lower half of the slanted edge */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#E30613]"
          style={{
            clipPath: "polygon(0 60%, 89.4% 60%, 80.2% 100%, 0 100%)",
          }}
        />
        {/* Clipped machining photo */}
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            clipPath: "polygon(0 0, 100% 0, 77% 100%, 0 100%)",
          }}
        >
          <Image
            src="/images/machining.jpg"
            alt="Precision CNC machining of Ujala pump casing"
            fill
            className="object-cover object-center"
          />
        </div>
      </div>

      {/* Mobile / Tablet (< 1024px) Machining Image */}
      <div className="px-4 sm:px-6 mb-8 lg:hidden">
        <div className="relative h-[220px] sm:h-[280px] w-full overflow-hidden rounded-xl border-b-4 border-[#E30613]">
          <Image
            src="/images/machining.jpg"
            alt="Precision CNC machining of Ujala pump casing"
            fill
            className="object-cover object-center"
          />
        </div>
      </div>

      {/* Right Content inside 1280px container */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="lg:ml-[46%] xl:ml-[47%] flex flex-col gap-8 md:flex-row md:items-center md:justify-between lg:gap-6 py-2">
          {/* Center Copy Column */}
          <div className="max-w-[395px] lg:max-w-[340px] xl:max-w-[395px]">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 bg-[#E30613] rounded-full"
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4B5563]">
                ABOUT UJALA
              </span>
            </div>

            <h2 className="mt-2 text-[28px] sm:text-[32px] font-extrabold tracking-[-0.02em] leading-[1.15] text-[#0D1927]">
              A Legacy of
              <br />
              Trust and <span className="text-[#E30613]">Innovation</span>
            </h2>

            <p className="mt-3.5 text-[13.5px] leading-[1.6] text-[#55606E]">
              Ujala Pumps has been a trusted name in the pumping solutions
              industry, delivering high-quality, durable and efficient pumps for
              over two decades. With a strong focus on innovation and customer
              satisfaction, we continue to power progress across India and
              beyond.
            </p>

            <a
              href="#"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#E30613] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#c70510]"
            >
              <span>Know More About Us</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </a>
          </div>

          {/* Right Feature List */}
          <div className="flex flex-col gap-6 shrink-0">
            {ABOUT_FEATURES.map(({ label, Icon }) => (
              <div key={label} className="flex items-center gap-3.5">
                <Icon
                  className="h-6 w-6 text-[#0D1927] shrink-0"
                  strokeWidth={1.6}
                />
                <span className="text-[13px] font-semibold text-[#0D1927] whitespace-nowrap">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
