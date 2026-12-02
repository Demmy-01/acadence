import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/PasswordForms";

export const metadata: Metadata = {
  title: "Choose a new password — Acadence",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      aside={{
        image: "/images/hero-library-architecture.jpg",
        eyebrow: "Account recovery",
        title: (
          <>
            Almost <span className="font-accent font-medium tracking-tight text-brand-300">there.</span>
          </>
        ),
        body: "Choose a new password and you'll go straight back to your workspace.",
        points: [
          "Use at least 8 characters",
          "Mix letters, numbers and a symbol",
          "Don't reuse a password from another site",
        ],
        footnote: "Secure account recovery",
      }}
      label="New password"
      title={
        <>
          Choose a new <span className="font-accent font-medium tracking-tight text-brand-600">password.</span>
        </>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
