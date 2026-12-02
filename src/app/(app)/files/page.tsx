import type { Metadata } from "next";
import { FolderOpen } from "lucide-react";
import ProjectSpace from "@/components/app/ProjectSpace";

export const metadata: Metadata = { title: "Files — Acadence" };

export default function FilesPage() {
  return (
    <ProjectSpace
      number="05"
      eyebrow="Files"
      icon={FolderOpen}
      title={
        <>
          Guidelines, data{" "}
          <span className="font-accent font-medium tracking-tight text-brand-600">and exports.</span>
        </>
      }
      description="Everything you upload and everything you export, kept private to your account."
      features={[
        { title: "Department guidelines", desc: "Upload your guide or supervisor's instructions; we show what we understood." },
        { title: "Your real data", desc: "Questionnaire responses and results you collected, ready for analysis." },
        { title: "DOCX & PDF exports", desc: "Single sections or the complete project, formatted to your requirements." },
      ]}
    />
  );
}
