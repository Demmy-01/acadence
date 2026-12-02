import type { Metadata } from "next";
import { BookOpenText } from "lucide-react";
import ProjectSpace from "@/components/app/ProjectSpace";

export const metadata: Metadata = { title: "Chapters — Acadence" };

export default function ChaptersPage() {
  return (
    <ProjectSpace
      number="02"
      eyebrow="Chapters"
      icon={BookOpenText}
      title={
        <>
          Your chapters,{" "}
          <span className="font-accent font-medium tracking-tight text-brand-600">section by section.</span>
        </>
      }
      description="Write and review your project one section at a time, in the structure your department expects — with autosave and version history."
      features={[
        { title: "Your department's structure", desc: "Chapter and section headings that follow your guidelines, not a generic template." },
        { title: "Draft, review, approve", desc: "Nothing counts as accepted content until you've read and approved it." },
        { title: "Every version kept", desc: "Recover earlier drafts and see what you wrote versus what was suggested." },
      ]}
    />
  );
}
