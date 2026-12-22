"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Menu, Search, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#home", active: true },
  { label: "About Us", href: "#about", active: false },
  { label: "Products", href: "#products", active: false },
  { label: "Applications", href: "#applications", active: false },
  { label: "Dealer Network", href: "#dealer-network", active: false },
  { label: "Support", href: "#support", active: false },
  { label: "Contact", href: "#contact", active: false },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-100">
      <div className="mx-auto flex h-[66px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <a
          href="#home"
          className="flex h-12 shrink-0 items-center overflow-hidden"
          aria-label="Ujala Pumps Home"
        >
          <Image
            src="/images/logo.png"
            alt="Ujala Pumps"
            width={263}
            height={262}
            priority
            className="h-[102px] w-[102px] object-contain"
          />
        </a>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7 lg:ml-16 xl:ml-24 mr-auto"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`relative py-0.5 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                item.active
                  ? "text-[#E30613]"
                  : "text-[#1E293B] hover:text-[#E30613]"
              }`}
            >
              {item.label}
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[1.5px] rounded-full bg-[#E30613]"
                />
              )}
            </a>
          ))}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-5 shrink-0">
          <a
            href="#"
            aria-label="Search"
            className="text-[#1E293B] transition-colors hover:text-[#E30613]"
          >
            <Search className="h-[17px] w-[17px]" strokeWidth={2} />
          </a>
          <a
            href="#"
            className="inline-flex items-center gap-2 rounded-full bg-[#E30613] px-5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#c70510] whitespace-nowrap"
          >
            <span>Get a Quote</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </a>
        </div>

        {/* Mobile Controls (< 1024px) */}
        <div className="flex items-center gap-3 lg:hidden">
          <a
            href="#"
            aria-label="Search"
            className="p-2 text-[#1E293B] transition-colors hover:text-[#E30613]"
          >
            <Search className="h-5 w-5" strokeWidth={2} />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="rounded-md p-2 text-[#1E293B] transition-colors hover:bg-gray-100"
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-5 pt-3 shadow-md lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-md px-3 py-2.5 text-[15px] font-medium transition-colors ${
                  item.active
                    ? "bg-red-50 text-[#E30613]"
                    : "text-[#1E293B] hover:bg-gray-50 hover:text-[#E30613]"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 pt-3 border-t border-gray-100">
            <a
              href="#"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#c70510]"
            >
              <span>Get a Quote</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
