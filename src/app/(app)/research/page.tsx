import type { Metadata } from "next";
import { Library } from "lucide-react";
import ProjectSpace from "@/components/app/ProjectSpace";

export const metadata: Metadata = { title: "Research — Acadence" };

export default function ResearchPage() {
  return (
    <ProjectSpace
      number="03"
      eyebrow="Research"
      icon={Library}
      title={
        <>
          Sources you can{" "}
          <span className="font-accent font-medium tracking-tight text-brand-600">actually check.</span>
        </>
      }
      description="Your research library: credible sources with verified details, linked to the claims they support and cited in your chosen style."
      features={[
        { title: "Verified metadata", desc: "Author, title, year, venue and DOI checked — anything unverified is clearly labelled." },
        { title: "Claims linked to sources", desc: "See exactly which source supports each statement in your chapters." },
        { title: "Your referencing style", desc: "APA, IEEE, Harvard or your department's own variant." },
      ]}
    />
  );
}
