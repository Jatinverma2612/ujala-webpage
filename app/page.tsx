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

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <Hero />
        <StatsBar />
        <ProductsSection />
        <AboutSection />
        <ApplicationsSection />
        <TechnologySection />
        <WhyChooseSection />
        <PartnerBanner />
      </main>
      <Footer />
    </div>
  );
}
