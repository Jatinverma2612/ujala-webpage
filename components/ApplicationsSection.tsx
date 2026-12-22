import Image from "next/image";
import { ArrowRight, Building2, Factory, Home, Sprout } from "lucide-react";

const SECTORS = [
  {
    title: "Residential Use",
    description: "Clean and continuous water supply for homes.",
    image: "/images/sector-residential.jpg",
    Icon: Home,
  },
  {
    title: "Agricultural Use",
    description: "Reliable irrigation for higher productivity.",
    image: "/images/sector-agricultural.jpg",
    Icon: Sprout,
  },
  {
    title: "Industrial Use",
    description: "Efficient solutions for diverse industrial needs.",
    image: "/images/sector-industrial.jpg",
    Icon: Factory,
  },
  {
    title: "Commercial Use",
    description: "Dependable performance for commercial spaces.",
    image: "/images/sector-commercial.jpg",
    Icon: Building2,
  },
];

export default function ApplicationsSection() {
  return (
    <section id="applications" className="w-full bg-[#F5F7FA] py-14 lg:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="shrink-0">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 bg-[#E30613] rounded-full"
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4B5563]">
                APPLICATIONS
              </span>
            </div>
            <h2 className="mt-2 text-[28px] sm:text-[34px] font-extrabold tracking-[-0.02em] text-[#0D1927] leading-tight">
              Built for Every Sector
            </h2>
          </div>

          <p className="max-w-[380px] text-[13.5px] leading-[1.55] text-[#55606E] lg:ml-auto lg:mr-12">
            Ujala pumps keep life flowing across homes, farms, businesses and
            industries.
          </p>

          <a
            href="#"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#E30613] transition-colors hover:text-[#b8050f] shrink-0 self-start lg:self-center"
          >
            <span>View All Applications</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </a>
        </div>

        {/* 4 Sector Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SECTORS.map(({ title, description, image, Icon }) => (
            <div key={title} className="group flex flex-col">
              {/* Rounded Sector Photo */}
              <div className="relative h-[155px] w-full overflow-hidden rounded-xl bg-white shadow-sm">
                <Image
                  src={image}
                  alt={title}
                  fill
                  className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              {/* Icon Badge + Text */}
              <div className="mt-3.5 flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E30613] text-white shadow-xs">
                  <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#0D1927] leading-snug">
                    {title}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-[1.45] text-[#5B6573]">
                    {description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
