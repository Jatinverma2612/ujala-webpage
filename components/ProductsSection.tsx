"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import ContactModal from "@/components/ContactModal";
import type { ShowcaseProduct } from "@/lib/default-products";
import type { EnquiryTypeOption } from "@/lib/enquiries";

interface ProductsSectionProps {
  products: ShowcaseProduct[];
  enquiryTypes?: EnquiryTypeOption[];
}

export default function ProductsSection({
  products,
  enquiryTypes,
}: ProductsSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedProduct, setSelectedProduct] =
    useState<ShowcaseProduct | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(products.length > 4);
  const [visibleCount, setVisibleCount] = useState(4);
  const [firstVisible, setFirstVisible] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const prev = scrollLeft > 4;
    const next = scrollLeft + clientWidth < scrollWidth - 4;
    setCanPrev(prev);
    setCanNext(next);

    const vw = window.innerWidth;
    const visible = vw >= 1024 ? 4 : vw >= 640 ? 2 : 1;
    const total = products.length;
    const pages = Math.max(1, Math.ceil(total / visible));
    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardStep = firstCard
      ? firstCard.offsetWidth + 20
      : clientWidth / visible;
    const idx =
      total <= visible
        ? 0
        : !next
          ? Math.max(0, total - visible)
          : Math.min(Math.round(scrollLeft / cardStep), total - visible);
    const page = !next
      ? pages - 1
      : Math.min(pages - 1, Math.round(scrollLeft / (cardStep * visible)));
    setVisibleCount(visible);
    setFirstVisible(idx);
    setCurrentPage(page);
  }, [products.length]);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    const ro = el ? new ResizeObserver(() => updateScrollState()) : null;
    if (el && ro) ro.observe(el);
    window.addEventListener("resize", updateScrollState);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const vw = window.innerWidth;
    const visible = vw >= 1024 ? 4 : vw >= 640 ? 2 : 1;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardStep = firstCard
      ? firstCard.offsetWidth + 20
      : el.clientWidth / visible;
    el.scrollBy({
      left: direction * cardStep * visible,
      behavior: "smooth",
    });
  };

  const scrollToPage = (pageIndex: number) => {
    const el = trackRef.current;
    if (!el) return;
    const vw = window.innerWidth;
    const visible = vw >= 1024 ? 4 : vw >= 640 ? 2 : 1;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardStep = firstCard
      ? firstCard.offsetWidth + 20
      : el.clientWidth / visible;
    el.scrollTo({
      left: pageIndex * cardStep * visible,
      behavior: "smooth",
    });
  };

  const pageCount = Math.max(1, Math.ceil(products.length / visibleCount));
  const rangeStart = products.length === 0 ? 0 : firstVisible + 1;
  const rangeEnd = Math.min(firstVisible + visibleCount, products.length);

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

          <p className="max-w-[395px] text-[13.5px] leading-[1.55] text-[#55606E] lg:ml-auto">
            From residential water supply to large-scale industrial
            applications, Ujala offers a complete range of high-quality pumps
            engineered for performance and reliability.
          </p>
        </div>

        {/* Showcase Horizontal Slider */}
        {products.length === 0 ? (
          <div className="mt-8 rounded-xl border border-gray-100 bg-white p-10 text-center text-[14px] text-[#5B6573]">
            No active products available right now.
          </div>
        ) : (
          <>
            <div
              ref={trackRef}
              onScroll={updateScrollState}
              role="region"
              aria-label="Product range slider"
              className="mt-8 flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {products.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="group flex w-full sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)] shrink-0 snap-start cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-100 bg-white text-left shadow-[0_6px_24px_rgba(13,25,39,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(13,25,39,0.09)]"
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
                  <div className="flex flex-1 w-full items-end justify-between gap-3 bg-[#F9FAFC] px-5 pt-3.5 pb-4 border-t border-gray-100/80">
                    <div>
                      <h3 className="text-[15px] font-bold text-[#0D1927] leading-snug">
                        {product.title}
                      </h3>
                      <p className="mt-1 text-[12px] leading-[1.45] text-[#5B6573]">
                        {product.shortDescription}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-[#0D1927] transition-colors group-hover:border-[#E30613] group-hover:text-[#E30613]"
                    >
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Slider Controls & Indicators */}
            <div className="mt-5 flex items-center justify-between gap-4">
              <p className="text-[12px] font-medium text-[#5B6573]">
                Showing {rangeStart}–{rangeEnd} of {products.length} Products
              </p>

              <div className="hidden sm:flex items-center gap-1.5">
                {Array.from({ length: pageCount }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => scrollToPage(index)}
                    aria-label={`Show product page ${index + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      index === currentPage
                        ? "w-6 bg-[#E30613]"
                        : "w-2 bg-slate-300 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollByPage(-1)}
                  disabled={!canPrev}
                  aria-label="Previous products"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-[#0D1927] shadow-xs transition-colors hover:border-[#E30613] hover:text-[#E30613] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByPage(1)}
                  disabled={!canNext}
                  aria-label="Next products"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-[#0D1927] shadow-xs transition-colors hover:border-[#E30613] hover:text-[#E30613] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ContactModal
        key={selectedProduct?.id ?? "closed"}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        enquiryTypes={enquiryTypes}
        defaultMessage={
          selectedProduct
            ? `I would like to enquire about ${selectedProduct.title}.`
            : ""
        }
      />
    </section>
  );
}
