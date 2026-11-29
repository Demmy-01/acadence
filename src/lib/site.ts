/**
 * Site-wide settings used by the Contact, Terms and Privacy pages.
 *
 * ⚠️ BEFORE LAUNCH: set `contactEmail` to a real inbox you monitor.
 * While it is empty, the pages say the email is "coming soon" and the
 * contact form is disabled — no fake address is ever shown.
 */
export const SITE = {
  name: "Acadence",
  /** Name of the person or organisation that operates Acadence (used in the legal pages). */
  operator: "Acadence",
  /** e.g. "hello@yourdomain.com" — leave empty until a real inbox exists. */
  contactEmail: "",
  /** Shown at the top of the Terms and Privacy pages. Update when you change either document. */
  legalLastUpdated: "29 November 2026",
} as const;

export const hasContactEmail = SITE.contactEmail.trim().length > 0;
