import Image from "next/image";
import { ArrowRight } from "lucide-react";

const PRODUCTS = [
  {
    title: "Monoblock Pumps",
    description: "Reliable and efficient for everyday water needs.",
    image: "/images/product-monoblock.jpg",
  },
  {
    title: "Submersible Pumps",
    description: "Powerful performance for deep water applications.",
    image: "/images/product-submersible.jpg",
  },
  {
    title: "Centrifugal Pumps",
    description: "High efficiency for industrial and commercial use.",
    image: "/images/product-centrifugal.jpg",
  },
  {
    title: "Industrial Pumps",
    description: "Engineered for heavy-duty operations.",
    image: "/images/product-industrial.jpg",
  },
];

export default function ProductsSection() {
  return (
    <section id="products" className="w-full bg-[#F5F7FA] py-14 lg:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="shrink-0">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 bg-[#E30613] rounded-full"
              />
              <span className="text-[11px] font-semibold tracking-[0.1em] text-[#4B5563]">
                Our Product RANGE
              </span>
            </div>
            <h2 className="mt-2 text-[28px] sm:text-[34px] font-extrabold tracking-[-0.02em] text-[#0D1927] leading-tight">
              Pumps for Every Need
            </h2>
          </div>

          <p className="max-w-[395px] text-[13.5px] leading-[1.55] text-[#55606E] lg:ml-auto lg:mr-12">
            From residential water supply to large-scale industrial
            applications, Ujala offers a complete range of high-quality pumps
            engineered for performance and reliability.
          </p>

          <a
            href="#"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#E30613] transition-colors hover:text-[#b8050f] shrink-0 self-start lg:self-center"
          >
            <span>View All Products</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </a>
        </div>

        {/* 4 Product Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((product) => (
            <a
              key={product.title}
              href="#"
              className="group flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-[0_6px_24px_rgba(13,25,39,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(13,25,39,0.09)]"
            >
              {/* Product Image */}
              <div className="relative flex h-[150px] w-full items-center justify-center bg-white p-3">
                <div className="relative h-full w-full">
                  <Image
                    src={product.image}
                    alt={product.title}
                    fill
                    className="object-contain object-center mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 items-end justify-between gap-3 bg-[#F9FAFC] px-5 pt-3.5 pb-4 border-t border-gray-100/80">
                <div>
                  <h3 className="text-[15px] font-bold text-[#0D1927] leading-snug">
                    {product.title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-[1.45] text-[#5B6573]">
                    {product.description}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-[#0D1927] transition-colors group-hover:border-[#E30613] group-hover:text-[#E30613]"
                >
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
