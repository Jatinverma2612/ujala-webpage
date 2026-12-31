import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getActiveEnquiryTypes } from "@/lib/enquiries";
import { getActiveNavbarLinks } from "@/lib/navbar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions | Ujala Pumps",
  description:
    "Terms and Conditions governing use of the Ujala Pumps website, product showcase, and enquiry services.",
};

export default async function TermsPage() {
  const [enquiryTypes, navLinks] = await Promise.all([
    getActiveEnquiryTypes(),
    getActiveNavbarLinks(),
  ]);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0D1927]">
      <Header navLinks={navLinks} enquiryTypes={enquiryTypes} />

      <main className="mx-auto max-w-[920px] px-4 py-12 sm:px-6 lg:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#4B5563] transition-colors hover:text-[#E30613]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <article className="mt-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs sm:p-10">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-[2px] w-7 rounded-full bg-[#E30613]"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4B5563]">
              LEGAL INFORMATION
            </span>
          </div>

          <h1 className="mt-2 text-[28px] font-extrabold tracking-[-0.02em] text-[#0D1927] sm:text-[34px]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-1.5 text-[13px] text-[#55606E]">
            Last updated: December 2026
          </p>

          <div className="mt-7 space-y-6 text-[14px] leading-[1.7] text-[#3B4754]">
            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                1. Acceptance of Terms
              </h2>
              <p className="mt-2">
                By accessing or using the Ujala Pumps website and mobile
                application, you agree to comply with these Terms &amp;
                Conditions. If you do not agree with any part of these terms,
                please refrain from using our digital services.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                2. Showcase Product Information
              </h2>
              <p className="mt-2">
                Product titles, descriptions, and images displayed on this
                platform are provided for general showcase and informational
                purposes. Technical specifications, model availability, pricing,
                and warranty coverage are subject to confirmation by Ujala Pumps
                or our authorized channel partners.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                3. Enquiries &amp; Communication
              </h2>
              <p className="mt-2">
                Submitting an enquiry through the &ldquo;Get in Touch&rdquo;
                form constitutes a request for information or support and does
                not create a binding commercial contract, dealership
                appointment, or service commitment. Please provide accurate
                contact details so our team can respond effectively.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                4. Intellectual Property
              </h2>
              <p className="mt-2">
                All trademarks, brand logos (including the Ujala mark), product
                visuals, text, and layout design on this platform are the
                property of Ujala Pumps. Unauthorized reproduction,
                redistribution, or commercial misuse without prior written
                consent is prohibited.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                5. Acceptable Use
              </h2>
              <p className="mt-2">
                You agree not to misuse the website or enquiry forms through
                automated spam submissions, unauthorized access attempts, or any
                activity that could disrupt platform availability.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                6. Limitation of Liability
              </h2>
              <p className="mt-2">
                While we strive to keep information accurate and up to date,
                Ujala Pumps makes no warranties regarding uninterrupted platform
                availability and shall not be liable for indirect or
                consequential damages arising from use of the showcase website.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                7. Contact Us
              </h2>
              <p className="mt-2">
                For questions regarding these Terms &amp; Conditions, please
                reach out to:
              </p>
              <div className="mt-3 rounded-xl border border-gray-200 bg-[#F5F7FA] p-4 text-[13.5px]">
                <p className="font-semibold text-[#0D1927]">Ujala Pumps</p>
                <p className="mt-1">Email: info@ujalapump.in</p>
                <p>Phone: +91-9717570933</p>
                <p>Location: Faridabad, Haryana, India</p>
              </div>
            </section>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
