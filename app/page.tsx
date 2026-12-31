import Header from "@/components/Header";
import Hero from "@/components/Hero";
import StatsBar from "@/components/StatsBar";
import ProductsSection from "@/components/ProductsSection";
import AboutSection from "@/components/AboutSection";
import ApplicationsSection from "@/components/ApplicationsSection";
import TechnologySection from "@/components/TechnologySection";
import WhyChooseSection from "@/components/WhyChooseSection";
import PartnerBanner from "@/components/PartnerBanner";
import Footer from "@/components/Footer";
import { getActiveEnquiryTypes } from "@/lib/enquiries";
import { getActiveNavbarLinks } from "@/lib/navbar";
import { getActiveProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, enquiryTypes, navLinks] = await Promise.all([
    getActiveProducts(),
    getActiveEnquiryTypes(),
    getActiveNavbarLinks(),
  ]);

  return (
    <div className="min-h-screen bg-white">
      <Header navLinks={navLinks} enquiryTypes={enquiryTypes} />
      <main>
        <Hero />
        <StatsBar />
        <ProductsSection products={products} enquiryTypes={enquiryTypes} />
        <AboutSection />
        <ApplicationsSection />
        <TechnologySection />
        <WhyChooseSection />
        <PartnerBanner enquiryTypes={enquiryTypes} />
      </main>
      <Footer />
    </div>
  );
}
