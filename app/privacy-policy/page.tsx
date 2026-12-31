import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getActiveEnquiryTypes } from "@/lib/enquiries";
import { getActiveNavbarLinks } from "@/lib/navbar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy | Ujala Pumps",
  description:
    "Learn how Ujala Pumps collects, uses, and protects your information on our website and mobile application.",
};

export default async function PrivacyPolicyPage() {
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
            Privacy Policy
          </h1>
          <p className="mt-1.5 text-[13px] text-[#55606E]">
            Last updated: December 2026
          </p>

          <div className="mt-7 space-y-6 text-[14px] leading-[1.7] text-[#3B4754]">
            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                1. Overview
              </h2>
              <p className="mt-2">
                Ujala Pumps respects your privacy and is committed to protecting
                the personal information you share with us through our website
                and mobile application. This Privacy Policy explains what
                information we collect, how we use it, and how you can contact
                us regarding your data.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                2. Information We Collect
              </h2>
              <p className="mt-2">
                You can browse our product showcase without creating an account
                or signing in. When you voluntarily submit an enquiry through
                the &ldquo;Get in Touch&rdquo; form, we collect the following
                details:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Full Name</li>
                <li>Phone Number</li>
                <li>Email Address</li>
                <li>City / State (optional)</li>
                <li>Enquiry Type and Message</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                3. How We Use Your Information
              </h2>
              <p className="mt-2">
                We use the information submitted in enquiry forms strictly to:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  Respond to your product, dealership, partnership, or technical
                  support requests.
                </li>
                <li>
                  Notify authorized Ujala Pumps personnel via email and our
                  internal admin dashboard so your enquiry can be handled
                  promptly.
                </li>
              </ul>
              <p className="mt-2">
                We do <strong>not</strong> sell, rent, or trade your personal
                contact details to third-party advertisers or data brokers.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                4. Cookies &amp; Session Data
              </h2>
              <p className="mt-2">
                We do not use third-party advertising or cross-site tracking
                cookies for public visitors. An essential, HTTP-only session
                cookie is used solely when authorized administrators sign in to
                the internal management portal.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                5. Data Security &amp; Retention
              </h2>
              <p className="mt-2">
                All form submissions are transmitted over encrypted HTTPS
                connections and stored in access-controlled cloud databases. We
                retain enquiry records only for as long as necessary to address
                your request, provide follow-up support, and maintain legitimate
                business records.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                6. Data Access, Correction &amp; Deletion Requests
              </h2>
              <p className="mt-2">
                You may request access to, correction of, or deletion of any
                personal details you submitted through our enquiry form by
                contacting our team directly:
              </p>
              <div className="mt-3 rounded-xl border border-gray-200 bg-[#F5F7FA] p-4 text-[13.5px]">
                <p className="font-semibold text-[#0D1927]">Ujala Pumps</p>
                <p className="mt-1">Email: info@ujalapump.in</p>
                <p>Phone: +91-9717570933</p>
                <p>Location: Faridabad, Haryana, India</p>
              </div>
            </section>

            <section>
              <h2 className="text-[17px] font-bold text-[#0D1927]">
                7. Updates to This Policy
              </h2>
              <p className="mt-2">
                We may update this Privacy Policy periodically to reflect
                service or legal changes. Any updates will be published on this
                page with a revised effective date.
              </p>
            </section>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
