import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import ImpactCounterSection from "@/components/ImpactCounterSection";
import CrisisAreasSection from "@/components/CrisisAreasSection";
import CryptoDonationSection from "@/components/CryptoDonationSection";
import FundAllocationSection from "@/components/FundAllocationSection";
import TransparencySection from "@/components/TransparencySection";
import TestimonialsSection from "@/components/TestimonialsSection";
import FAQSection from "@/components/FAQSection";
import NewsletterSection from "@/components/NewsletterSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background mesh-bg">
      <Header />
      <main>
        <HeroSection />
        <ImpactCounterSection />
        <CrisisAreasSection />
        <CryptoDonationSection />
        <FundAllocationSection />
        <TransparencySection />
        <TestimonialsSection />
        <FAQSection />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
