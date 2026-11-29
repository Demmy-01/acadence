import type { Metadata } from "next";
import LegalPage, { ContactLine, type LegalSection } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy — Acadence",
  description:
    "How Acadence collects, uses and protects your personal data and project content, and the rights you have under the Nigeria Data Protection Act 2023.",
  alternates: { canonical: "/privacy" },
};

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <p>
        {SITE.name} is operated by {SITE.operator} (&ldquo;we&rdquo;, &ldquo;us&rdquo;). We are the
        data controller for the personal data described in this policy, and we handle it in line with
        the Nigeria Data Protection Act 2023 (NDPA) and other applicable law.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <ul>
          <li>
            <strong>Account details</strong> — your name, email address and password (stored only in
            securely hashed form).
          </li>
          <li>
            <strong>Academic profile</strong> — university, faculty, department, programme, level,
            academic session and project stage.
          </li>
          <li>
            <strong>Project content</strong> — topics, drafts, notes, sources, chapter versions, and
            files you upload such as project guidelines, supervisor instructions, templates, research
            files and data.
          </li>
          <li>
            <strong>Usage and device data</strong> — pages and features used, log data, IP address,
            browser and device type, collected to keep the Service secure and working.
          </li>
          <li>
            <strong>Messages</strong> — anything you send us through the contact page or by email.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "research-data",
    title: "Research data about other people",
    body: (
      <>
        <p>
          If you upload questionnaire responses, interview notes or other research data, it may include
          information about your participants. For that data:
        </p>
        <ul>
          <li>you are responsible for obtaining any consent and ethical approval your research needs;</li>
          <li>please remove names and other identifiers wherever your study allows;</li>
          <li>we process it only to provide the analysis and features you ask for.</li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use your data",
    body: (
      <ul>
        <li>to create and run your account and project workspace;</li>
        <li>to provide AI features — for example topic suggestions, writing guidance and data analysis — based on your project content;</li>
        <li>to keep the Service secure, prevent misuse and fix problems;</li>
        <li>to understand how the Service is used (for example, how many projects reach export) so we can improve it, using aggregated statistics where possible;</li>
        <li>to reply to your messages and send important service notices.</li>
      </ul>
    ),
  },
  {
    id: "ai",
    title: "How AI features handle your content",
    body: (
      <>
        <p>
          When you use an AI feature, the relevant parts of your project (for example, the section you
          are working on and your project brief) are sent to AI service providers that process it on
          our behalf to generate a response.
        </p>
        <p>
          We do not sell your content, and we do not publish it. Acadence keeps a record of AI
          suggestions alongside your own edits so you can always tell the difference between the two.
        </p>
      </>
    ),
  },
  {
    id: "legal-basis",
    title: "Our legal bases",
    body: (
      <p>
        Under the NDPA we rely on: <strong>contract</strong> (to provide the Service you signed up
        for), <strong>legitimate interests</strong> (to keep it secure and improve it, balanced against
        your rights), <strong>consent</strong> (where we ask for it, which you can withdraw at any
        time), and <strong>legal obligation</strong> (where the law requires us to keep or disclose
        information).
      </p>
    ),
  },
  {
    id: "sharing",
    title: "Who we share data with",
    body: (
      <>
        <ul>
          <li>
            <strong>Service providers</strong> who help us run Acadence — such as hosting, storage, AI
            processing and email delivery — under contracts that limit how they use your data;
          </li>
          <li>
            <strong>Authorities</strong>, when the law requires it or to protect the rights and safety
            of users and the public;
          </li>
          <li>
            <strong>A successor</strong>, if Acadence is ever reorganised or acquired, subject to this
            policy.
          </li>
        </ul>
        <p>
          We never sell your personal data, and we do not share your work with your university,
          department or supervisor unless you choose to.
        </p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "International transfers",
    body: (
      <p>
        Some of our service providers may store or process data outside Nigeria. Where that happens,
        we take the steps required by the NDPA to make sure your data stays adequately protected.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep data",
    body: (
      <p>
        We keep your account and project content for as long as your account is active. If you delete
        your account, we delete or anonymise your personal data and project content as soon as
        reasonably practicable, except where we must keep certain records by law. Copies in backups are
        removed as those backups expire.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        We protect your data with secure authentication, encrypted connections, access controls and
        monitoring. No system is perfectly secure, so please use a strong, unique password and tell us
        immediately if you suspect any unauthorised access.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the NDPA you have the right to:</p>
        <ul>
          <li>access the personal data we hold about you;</li>
          <li>correct inaccurate or incomplete data;</li>
          <li>ask us to delete your data;</li>
          <li>restrict or object to certain processing;</li>
          <li>receive your data in a portable format — you can also export your project to DOCX or PDF at any time;</li>
          <li>withdraw consent where we rely on it.</li>
        </ul>
        <p>
          To use any of these rights, <ContactLine />. If you are not satisfied with our response, you
          can complain to the Nigeria Data Protection Commission (NDPC).
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <p>
        We use only the cookies and similar storage needed to sign you in, keep your session secure and
        remember basic preferences. We do not use advertising cookies. If that changes, we will update
        this policy and ask for your consent where required.
      </p>
    ),
  },
  {
    id: "young-users",
    title: "Younger users",
    body: (
      <p>
        Acadence is intended for university students. If you are under 18, please use it only with the
        permission of a parent or guardian. We do not knowingly collect data from children under 16.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We will update this policy as Acadence develops, change the &ldquo;last updated&rdquo; date
        above, and tell you in advance about any significant change.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        For any privacy question or request, please <ContactLine />.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title={
        <>
          Privacy <span className="font-accent font-medium tracking-tight text-brand-600">Policy</span>
        </>
      }
      intro={
        <p>
          Your project is personal work. This policy explains what we collect, why, how AI features
          handle your content, and the control you have over your data.
        </p>
      }
      sections={sections}
    />
  );
}
