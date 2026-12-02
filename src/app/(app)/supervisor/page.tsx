import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import ProjectSpace from "@/components/app/ProjectSpace";

export const metadata: Metadata = { title: "AI Supervisor — Acadence" };

export default function SupervisorPage() {
  return (
    <ProjectSpace
      number="04"
      eyebrow="AI Supervisor"
      icon={Sparkles}
      title={
        <>
          A supervisor that{" "}
          <span className="font-accent font-medium tracking-tight text-brand-600">knows your project.</span>
        </>
      }
      description="Ask questions, get explanations and see your next recommended step — with the full context of your brief, chapters and sources."
      features={[
        { title: "Explains its reasoning", desc: "Every suggestion comes with the why, so you learn as you go." },
        { title: "Keeps you in charge", desc: "It proposes; you decide on topic, method, data and final wording." },
        { title: "Never invents evidence", desc: "No fabricated sources, respondents, results or approvals." },
      ]}
    />
  );
}
