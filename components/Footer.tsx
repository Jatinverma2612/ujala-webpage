import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

const QUICK_LINKS_LEFT = [
  { label: "Home", href: "/#home" },
  { label: "About Us", href: "/#about" },
  { label: "Products", href: "/#products" },
];

const QUICK_LINKS_RIGHT = [
  { label: "Support", href: "/#support" },
  { label: "Contact", href: "/#contact" },
];

export default function Footer() {
  return (
    <footer id="contact" className="w-full bg-[#011224] text-white">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-9 lg:py-12">
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.2fr_1fr] lg:gap-0">
          {/* Column 1: Brand & Tagline */}
          <div className="lg:pr-8">
            <Link
              href="/#home"
              className="inline-flex h-12 items-center overflow-hidden"
              aria-label="Ujala Pumps Home"
            >
              <Image
                src="/images/logo.png"
                alt="Ujala Pumps"
                width={263}
                height={262}
                className="h-[96px] w-[96px] object-contain"
              />
            </Link>
            <p className="mt-3 text-[12.5px] leading-[1.6] text-slate-300">
              Reliable Pumping Solutions
              <br />
              for a Brighter Tomorrow.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:border-r lg:border-white/10 lg:px-8">
            <h3 className="text-[13.5px] font-semibold text-white">
              Quick Links
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-[12.5px] text-slate-300/85">
              <ul className="space-y-2">
                {QUICK_LINKS_LEFT.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="space-y-2">
                {QUICK_LINKS_RIGHT.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 3: Contact Us */}
          <div className="lg:pl-8">
            <h3 className="text-[13.5px] font-semibold text-white">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-2.5 text-[12.5px] text-slate-300/85">
              <li>
                <a
                  href="tel:+919717570933"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                  <span>+91-9717570933</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@ujalapump.in"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                  <span>info@ujalapump.in</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2.5">
                <MapPin className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                <span>Faridabad, Haryana, India</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 py-4 text-[11.5px] text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; 2026 Ujala Pumps. All Rights Reserved.</p>
          <div className="flex items-center gap-2">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true">|</span>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
