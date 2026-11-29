import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import ProblemCollageSection from "@/components/ProblemCollageSection";
import SolutionWorkspaceSection from "@/components/SolutionWorkspaceSection";
import BuiltForDisciplinesSection from "@/components/BuiltForDisciplinesSection";
import FinalCTAAndFooter from "@/components/FinalCTAAndFooter";

export default function Home() {
  return (
    <main className="min-h-screen bg-ivory text-[#171717] selection:bg-[#171717] selection:text-[#FFFFFF]">
      <Navigation />

      {/* Hero — "Your final year. A clearer path." with orbiting progress cards */}
      <HeroSection />

      {/* 01 / The problem — editorial collage */}
      <ProblemCollageSection />

      {/* 02 / The solution — illustrative workspace preview */}
      <SolutionWorkspaceSection />

      {/* 03 / Academic coverage — discipline marquee */}
      <BuiltForDisciplinesSection />

      {/* Final CTA & footer */}
      <FinalCTAAndFooter />
    </main>
  );
}
