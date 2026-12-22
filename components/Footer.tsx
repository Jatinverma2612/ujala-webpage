import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";

const QUICK_LINKS_LEFT = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  { label: "Products", href: "#products" },
  { label: "Applications", href: "#applications" },
];

const QUICK_LINKS_RIGHT = [
  { label: "Dealer Network", href: "#dealer-network" },
  { label: "Support", href: "#support" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  return (
    <footer id="contact" className="w-full bg-[#011224] text-white">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.3fr_1.05fr_0.85fr] lg:gap-0">
          {/* Column 1: Brand & Tagline */}
          <div className="lg:pr-8">
            <a
              href="#home"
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
            </a>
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
                    <a
                      href={link.href}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <ul className="space-y-2">
                {QUICK_LINKS_RIGHT.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 3: Contact Us */}
          <div className="lg:border-r lg:border-white/10 lg:px-8">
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

          {/* Column 4: Follow Us */}
          <div className="lg:pl-8">
            <h3 className="text-[13.5px] font-semibold text-white">
              Follow Us
            </h3>
            <div className="mt-4 flex items-center gap-2.5">
              {/* LinkedIn */}
              <a
                href="#"
                aria-label="LinkedIn"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0A66C2] text-white transition-opacity hover:opacity-90"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="#"
                aria-label="Facebook"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1877F2] text-white transition-opacity hover:opacity-90"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M13.5 21V12.75H16.25L16.67 9.5H13.5V7.42C13.5 6.48 13.76 5.84 15.11 5.84H16.8V2.94C16.51 2.9 15.5 2.81 14.33 2.81C11.88 2.81 10.21 4.3 10.21 7.05V9.5H7.45V12.75H10.21V21H13.5Z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="#"
                aria-label="YouTube"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF0000] text-white transition-opacity hover:opacity-90"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M21.58 7.19C21.35 6.33 20.67 5.65 19.81 5.42C18.25 5 12 5 12 5C12 5 5.75 5 4.19 5.42C3.33 5.65 2.65 6.33 2.42 7.19C2 8.75 2 12 2 12C2 12 2 15.25 2.42 16.81C2.65 17.67 3.33 18.35 4.19 18.58C5.75 19 12 19 12 19C12 19 18.25 19 19.81 18.58C20.67 18.35 21.35 17.67 21.58 16.81C22 15.25 22 12 22 12C22 12 22 8.75 21.58 7.19ZM10 15V9L15.2 12L10 15Z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="#"
                aria-label="Instagram"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white transition-opacity hover:opacity-90"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 py-4 text-[11.5px] text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; 2026 Ujala Pumps. All Rights Reserved.</p>
          <div className="flex items-center gap-2">
            <a href="#" className="transition-colors hover:text-white">
              Privacy Policy
            </a>
            <span aria-hidden="true">|</span>
            <a href="#" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
