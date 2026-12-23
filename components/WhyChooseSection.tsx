import { Gem, Leaf, ShieldCheck, Wrench } from "lucide-react";

const REASONS = [
  {
    title: "Superior Quality",
    subtitle: "Materials for long life.",
    Icon: Gem,
  },
  {
    title: "Energy Efficient",
    subtitle: "Lower power consumption.",
    Icon: Leaf,
  },
  {
    title: "Easy Maintenance",
    subtitle: "Hassle-free servicing.",
    Icon: Wrench,
  },
  {
    title: "Reliable After-Sales",
    subtitle: "Support you can count on.",
    Icon: ShieldCheck,
  },
];

export default function WhyChooseSection() {
  return (
    <section
      aria-label="Why Choose Ujala"
      className="relative w-full overflow-hidden bg-gradient-to-r from-[#06213C] via-[#03172C] to-[#021428] py-12 lg:py-14 text-white"
    >
      {/* Subtle left ambient highlight matching mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-full w-96 bg-radial from-[#15426E]/35 via-transparent to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[230px_1fr] xl:grid-cols-[260px_1fr] lg:gap-6 xl:gap-10">
          {/* Left Heading */}
          <div>
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 bg-[#E30613] rounded-full"
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                WHY CHOOSE UJALA
              </span>
            </div>
            <h2 className="mt-2 text-[28px] sm:text-[32px] font-extrabold leading-[1.15] tracking-[-0.02em] text-white">
              Trusted by
              <br />
              Thousands
            </h2>
          </div>

          {/* Right 4 Features */}
          <div className="grid grid-cols-2 gap-y-8 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-white/15">
            {REASONS.map(({ title, subtitle, Icon }) => (
              <div
                key={title}
                className="flex flex-col items-center justify-center px-2.5 xl:px-4 py-1 text-center"
              >
                <Icon
                  className="h-8 w-8 text-white/90 shrink-0"
                  strokeWidth={1.4}
                />
                <h3 className="mt-3.5 text-[13.5px] xl:text-[14px] font-semibold text-white">
                  {title}
                </h3>
                <p className="mt-1 text-[11.5px] xl:text-[12px] text-slate-300/80">
                  {subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
