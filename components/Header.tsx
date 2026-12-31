"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import ContactModal from "@/components/ContactModal";
import type { EnquiryTypeOption } from "@/lib/enquiries";
import type { NavbarLinkItem } from "@/lib/navbar";

interface HeaderProps {
  navLinks?: NavbarLinkItem[];
  enquiryTypes?: EnquiryTypeOption[];
}

const FALLBACK_NAV_LINKS: NavbarLinkItem[] = [
  { id: "1", label: "Home", href: "#home", order: 1, isDefaultActive: true, active: true },
  { id: "2", label: "About Us", href: "#about", order: 2, isDefaultActive: false, active: true },
  { id: "3", label: "Products", href: "#products", order: 3, isDefaultActive: false, active: true },
  { id: "4", label: "Applications", href: "#applications", order: 4, isDefaultActive: false, active: true },
  { id: "5", label: "Support", href: "#support", order: 5, isDefaultActive: false, active: true },
  { id: "6", label: "Contact", href: "#contact", order: 6, isDefaultActive: false, active: true },
];

export default function Header({ navLinks, enquiryTypes }: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const visibleLinks = (
    navLinks && navLinks.length > 0 ? navLinks : FALLBACK_NAV_LINKS
  ).filter((item) => item.active);

  const isExternalHref = (href: string) =>
    href.startsWith("https://") || href.startsWith("http://");

  const resolveHref = (href: string) =>
    href.startsWith("#") && pathname !== "/" ? `/${href}` : href;

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-[66px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <a
            href={resolveHref("#home")}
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
            className="mr-auto hidden items-center gap-6 lg:ml-16 lg:flex xl:ml-24 xl:gap-7"
          >
            {visibleLinks.map((item) => {
              const external = isExternalHref(item.href);
              return (
                <a
                  key={item.id}
                  href={resolveHref(item.href)}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className={`relative whitespace-nowrap py-0.5 text-[13.5px] font-medium transition-colors ${
                    item.isDefaultActive
                      ? "text-[#E30613]"
                      : "text-[#1E293B] hover:text-[#E30613]"
                  }`}
                >
                  {item.label}
                  {item.isDefaultActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] rounded-full bg-[#E30613]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden shrink-0 items-center lg:flex">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#E30613] px-5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#c70510]"
            >
              <span>Get in Touch</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </button>
          </div>

          {/* Mobile Controls (< 1024px) */}
          <div className="flex items-center lg:hidden">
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
              {visibleLinks.map((item) => {
                const external = isExternalHref(item.href);
                return (
                  <a
                    key={item.id}
                    href={resolveHref(item.href)}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-md px-3 py-2.5 text-[15px] font-medium transition-colors ${
                      item.isDefaultActive
                        ? "bg-red-50 text-[#E30613]"
                        : "text-[#1E293B] hover:bg-gray-50 hover:text-[#E30613]"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
            <div className="mt-4 border-t border-gray-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setContactOpen(true);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#E30613] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#c70510]"
              >
                <span>Get in Touch</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          </div>
        )}
      </header>

      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
        enquiryTypes={enquiryTypes}
      />
    </>
  );
}
