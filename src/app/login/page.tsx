import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in — Acadence",
  description: "Sign in to your Acadence project workspace.",
  alternates: { canonical: "/login" },
};

const accent = "font-accent font-medium tracking-tight";

export default function LoginPage() {
  return (
    <AuthShell
      aside={{
        image: "/images/hero-library-architecture.jpg",
        eyebrow: "Your project workspace",
        title: (
          <>
            Pick up your project with <span className={`${accent} text-brand-300`}>complete clarity.</span>
          </>
        ),
        body: "Your chapters, sources, project brief and AI supervisor are saved together and ready for your next step.",
        points: [
          "Your next recommended step, ready when you are",
          "Drafts, sources and review notes where you left them",
          "Version history, so earlier drafts are always recoverable",
        ],
        footnote: "Secure, private sign-in",
      }}
      label="Sign in"
      title={
        <>
          Welcome back to your <span className={`${accent} text-brand-600`}>workspace.</span>
        </>
      }
      intro={<p>Sign in to continue where you left off.</p>}
    >
      <LoginForm />
    </AuthShell>
  );
}
