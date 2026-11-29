import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import PlatformHeroSection from "@/components/PlatformHeroSection";
import PlatformFeaturesSection from "@/components/PlatformFeaturesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import AcademicIntegritySection from "@/components/AcademicIntegritySection";
import FAQSection from "@/components/FAQSection";
import FinalCTAAndFooter from "@/components/FinalCTAAndFooter";

export const metadata: Metadata = {
  title: "Features & how it works — Acadence",
  description:
    "Topic discovery, source-backed research, guided chapter development, questionnaires and analysis of your real data, software project support, citations and DOCX/PDF export — in one guided workspace.",
  alternates: { canonical: "/platform" },
};

export default function PlatformPage() {
  return (
    <main className="min-h-screen bg-ivory text-[#171717] selection:bg-[#171717] selection:text-[#FFFFFF]">
      <Navigation />

      {/* Hero — curved, cursor-controlled marquee */}
      <PlatformHeroSection />

      {/* Capabilities */}
      <PlatformFeaturesSection />

      {/* How it works — pinned 6-stage timeline on desktop, stacked on mobile */}
      <HowItWorksSection />

      {/* Trust & academic integrity */}
      <AcademicIntegritySection />

      {/* FAQ */}
      <FAQSection />

      {/* Final CTA & footer */}
      <FinalCTAAndFooter />
    </main>
  );
}
