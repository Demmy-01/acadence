import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { ContactLine, type LegalSection } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use — Acadence",
  description:
    "The terms that apply when you use Acadence, the guided academic project workspace for Nigerian university students.",
  alternates: { canonical: "/terms" },
};

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "About these terms",
    body: (
      <>
        <p>
          These Terms of Use (&ldquo;Terms&rdquo;) govern your use of the {SITE.name} website and
          project workspace (the &ldquo;Service&rdquo;), operated by {SITE.operator} (&ldquo;we&rdquo;,
          &ldquo;us&rdquo;, &ldquo;our&rdquo;). By creating an account or using the Service, you agree
          to these Terms and to our <Link href="/privacy" className="text-brand-700 underline underline-offset-4">Privacy Policy</Link>.
        </p>
        <p>If you do not agree, please do not use the Service.</p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "Who can use Acadence",
    body: (
      <>
        <p>
          Acadence is designed for university students, particularly undergraduates working on
          final-year or capstone projects. To use it you must:
        </p>
        <ul>
          <li>be at least 16 years old, or have permission from a parent or guardian if you are under 18;</li>
          <li>give accurate information when you create your account and academic profile;</li>
          <li>keep your password private and tell us promptly if you think your account has been accessed without permission.</li>
        </ul>
        <p>You are responsible for activity that happens under your account.</p>
      </>
    ),
  },
  {
    id: "pricing",
    title: "Free at launch",
    body: (
      <>
        <p>
          The Service is currently free to use. We may introduce optional paid plans in future. If we
          do, we will tell you in advance, explain what changes, and we will never charge you without
          your clear agreement.
        </p>
      </>
    ),
  },
  {
    id: "how-it-works",
    title: "What Acadence does — and its limits",
    body: (
      <>
        <p>
          Acadence provides guidance for academic projects: topic suggestions, research and citation
          support, section-by-section writing assistance, help with questionnaires and data analysis,
          practical and software project support, and document formatting and export.
        </p>
        <p>
          Parts of the Service use artificial intelligence. AI output can be incomplete, out of date or
          wrong, even when it sounds confident. In particular:
        </p>
        <ul>
          <li>suggestions are guidance, not a guarantee of correctness, approval, grades or originality;</li>
          <li>you should check sources yourself — we label metadata we could not verify, but cannot guarantee every source;</li>
          <li>generated code is a starting point and is not verified working software until you have tested it;</li>
          <li>your supervisor, department and institution make all academic decisions about your work.</li>
        </ul>
      </>
    ),
  },
  {
    id: "integrity",
    title: "Academic integrity and your responsibilities",
    body: (
      <>
        <p>
          Acadence is an assistant, not a substitute for your own learning, supervision or research.
          When you use it, you agree to:
        </p>
        <ul>
          <li>follow your institution&apos;s rules on AI use, authorship, plagiarism, research ethics and consent;</li>
          <li>review, understand and take responsibility for everything you submit;</li>
          <li>collect real data yourself — you must not use the Service to fabricate respondents, survey results, lab or field results, test results or supervisor approvals;</li>
          <li>obtain any consent required from research participants, and handle their information responsibly;</li>
          <li>disclose your use of AI tools where your institution requires it.</li>
        </ul>
      </>
    ),
  },
  {
    id: "your-content",
    title: "Your content",
    body: (
      <>
        <p>
          You keep ownership of everything you create or upload — drafts, notes, research files,
          guidelines, data and exports (&ldquo;Your Content&rdquo;).
        </p>
        <p>
          You give us permission to store, process and display Your Content only as needed to run and
          improve the Service for you, including sending relevant parts of it to the service providers
          that power our AI features. We do not sell Your Content.
        </p>
        <p>
          You confirm that you have the right to upload what you upload, including any documents or
          data that belong to others.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>You must not:</p>
        <ul>
          <li>use the Service to write projects for other people as a paid or unpaid ghost-writing service;</li>
          <li>upload unlawful, harmful or infringing material, or other people&apos;s personal data without a lawful basis;</li>
          <li>try to access other users&apos; accounts or data, or interfere with the Service&apos;s security or performance;</li>
          <li>scrape, copy or resell the Service, or use automated means to access it except as we allow;</li>
          <li>impersonate another person, institution or supervisor.</li>
        </ul>
      </>
    ),
  },
  {
    id: "third-party",
    title: "Third-party sources and services",
    body: (
      <p>
        The Service links to scholarly publishers, repositories and other websites we do not control.
        We are not responsible for their content, availability or terms. Access to some sources may
        require your own subscription or institutional login.
      </p>
    ),
  },
  {
    id: "availability",
    title: "Availability and changes to the Service",
    body: (
      <>
        <p>
          We are actively building Acadence. Features may change, be added or be removed, and the
          Service may sometimes be unavailable for maintenance or for reasons outside our control.
        </p>
        <p>
          We work hard to protect your work with autosave and version history, but please export and
          keep your own copies of important documents, especially near submission deadlines.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    title: "Closing or suspending accounts",
    body: (
      <p>
        You can stop using the Service and ask us to delete your account at any time. We may suspend
        or close an account that breaches these Terms or puts other users or the Service at risk.
        Where reasonable, we will tell you first and give you a chance to export Your Content.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Disclaimers and liability",
    body: (
      <>
        <p>
          The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the extent
          permitted by law, we do not promise that it will be error-free or uninterrupted, or that it
          will produce any particular academic result.
        </p>
        <p>
          To the extent permitted by law, we are not liable for indirect or consequential losses, or
          for academic outcomes such as grades, approvals or disciplinary decisions. Nothing in these
          Terms limits any liability that cannot legally be limited.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These Terms are governed by the laws of the Federal Republic of Nigeria. We will always try to
        resolve concerns informally first — please contact us before taking any formal step.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these Terms as the Service develops. We will change the &ldquo;last
        updated&rdquo; date above and, for significant changes, tell you by email or in the Service
        before they take effect. Continuing to use the Service after that means you accept the updated
        Terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about these Terms? Please <ContactLine />.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title={
        <>
          Terms of <span className="font-accent font-medium tracking-tight text-brand-600">Use</span>
        </>
      }
      intro={
        <p>
          The plain-language rules for using {SITE.name}: what we provide, what we don&apos;t promise,
          and how we expect the platform to be used responsibly.
        </p>
      }
      sections={sections}
    />
  );
}
