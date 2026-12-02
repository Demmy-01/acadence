import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/PasswordForms";

export const metadata: Metadata = {
  title: "Reset your password — Acadence",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      aside={{
        image: "/images/hero-library-architecture.jpg",
        eyebrow: "Account recovery",
        title: (
          <>
            Your work is <span className="font-accent font-medium tracking-tight text-brand-300">safe.</span>
          </>
        ),
        body: "Resetting your password doesn't touch your projects, drafts or sources. Everything will be where you left it.",
        points: [
          "We'll email you a secure, single-use link",
          "The link expires after one hour",
          "Your project content is never affected",
        ],
        footnote: "Secure account recovery",
      }}
      label="Password reset"
      title={
        <>
          Forgot your <span className="font-accent font-medium tracking-tight text-brand-600">password?</span>
        </>
      }
      intro={<p>Enter the email you signed up with and we&apos;ll send you a link to choose a new one.</p>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
