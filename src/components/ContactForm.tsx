"use client";

import React, { useState } from "react";
import { Send, Info } from "lucide-react";
import { SITE, hasContactEmail } from "@/lib/site";

const topics = [
  "General question",
  "Report a problem",
  "Privacy or data request",
  "Feedback or feature idea",
  "Department or institution enquiry",
];

const inputClass =
  "w-full rounded-xl border border-[#E2DDD1] bg-white px-4 py-3 text-sm text-[#171717] placeholder:text-[#999999] transition-colors hover:border-brand-300 focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-ivory-deep/60";

/**
 * There is no message backend yet, so the form composes an email in the visitor's
 * own mail app. It stays disabled until SITE.contactEmail is configured.
 */
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  const disabled = !hasContactEmail;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    const subject = `[Acadence] ${topic}`;
    const body = `${message}\n\n— ${name}${email ? ` (${email})` : ""}`;
    window.location.href = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-describedby="contact-form-note">
      {disabled && (
        <p
          id="contact-form-note"
          className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900"
        >
          <Info size={16} className="mt-0.5 shrink-0 text-brand-600" />
          Our contact inbox is being set up, so this form isn&apos;t accepting messages yet. In the
          meantime, the FAQ answers the most common questions.
        </p>
      )}

      <fieldset disabled={disabled} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label className="block">
            <span className="block text-xs font-semibold text-[#333333] mb-1.5">Your name</span>
            <input
              required
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              placeholder="Full name"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-[#333333] mb-1.5">Email address</span>
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@example.com"
            />
          </label>
        </div>

        <label className="block">
          <span className="block text-xs font-semibold text-[#333333] mb-1.5">Topic</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} className={inputClass}>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-xs font-semibold text-[#333333] mb-1.5">Message</span>
          <textarea
            required
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={`${inputClass} resize-y min-h-[140px]`}
            placeholder="Tell us how we can help. Please don't include passwords or sensitive personal data."
          />
        </label>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="submit"
            className="inline-flex shrink-0 whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[#171717] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-950 disabled:opacity-50"
          >
            Open in my email app
            <Send size={15} className="text-brand-300" />
          </button>
          <p className="text-xs text-[#777777]" aria-live="polite">
            {opened
              ? "Your email app should now be open with the message ready to send."
              : "This opens your own email app with your message filled in."}
          </p>
        </div>
      </fieldset>
    </form>
  );
}
