import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create your account — Acadence",
  description: "Create a free Acadence account and start your final-year project with a clear plan.",
  alternates: { canonical: "/signup" },
};

const accent = "font-accent font-medium tracking-tight";

export default function SignupPage() {
  return (
    <AuthShell
      aside={{
        image: "/images/hero-red-journal.jpg",
        eyebrow: "Free for Nigerian university students",
        title: (
          <>
            Your final year. <span className={`${accent} text-brand-300`}>A clearer path.</span>
          </>
        ),
        body: "Create your account, tell us about your course, and Acadence shapes its guidance around your department — from topic to final export.",
        points: [
          "Claims link to their sources; anything unverified is labelled",
          "Built for every faculty, not just Computer Science",
          "Develop each chapter with your AI supervisor, then export to DOCX or PDF",
        ],
        footnote: "No fabricated sources or data",
      }}
      label="Create account"
      title={
        <>
          Start your project with a <span className={`${accent} text-brand-600`}>clear plan.</span>
        </>
      }
      intro={<p>It takes a minute. You&apos;ll add your university and course details right after.</p>}
    >
      <SignupForm />
    </AuthShell>
  );
}
