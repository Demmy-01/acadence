import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import GlassLogo from "@/components/GlassLogo";

type AuthShellProps = {
  /** Left editorial panel (desktop only). */
  aside: {
    image: string;
    eyebrow: string;
    title: ReactNode;
    body: string;
    points: string[];
    footnote: string;
  };
  /** Small pill above the form heading. */
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  /** Form column width. */
  wide?: boolean;
};

/** Shared two-column layout for sign in, sign up and password screens. */
export default function AuthShell({ aside, label, title, intro, children, wide = false }: AuthShellProps) {
  return (
    <div className="min-h-dvh bg-white flex flex-col lg:flex-row selection:bg-brand-500 selection:text-white">
      {/* Editorial panel */}
      <aside className="hidden lg:flex lg:w-5/12 xl:w-1/2 relative bg-[#171717] text-white flex-col justify-between p-12 xl:p-16 overflow-hidden">
        <div className="absolute inset-0 opacity-40 mix-blend-luminosity">
          <Image src={aside.image} alt="" fill preload sizes="50vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/80 to-[#171717]/60" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-900/30 via-transparent to-transparent" />

        <div className="relative z-10 flex items-center justify-between">
          <GlassLogo href="/" size="md" textColor="light" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase text-neutral-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3.5 py-1.5 rounded-full border border-white/10"
          >
            <ArrowLeft size={13} />
            <span>Website</span>
          </Link>
        </div>

        <div className="relative z-10 my-auto py-12 max-w-lg">
          <div className="inline-flex items-center gap-2 mb-6 px-3.5 py-1.5 rounded-full bg-brand-950/80 border border-brand-500/30 text-brand-300 text-xs font-mono font-medium tracking-wider uppercase backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-brand-500" />
            <span>{aside.eyebrow}</span>
          </div>
          <h2 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-white leading-[1.1] mb-6">
            {aside.title}
          </h2>
          <p className="text-neutral-300 text-base leading-relaxed mb-8">{aside.body}</p>
          <ul className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 shadow-2xl space-y-3">
            {aside.points.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-neutral-200 leading-snug">
                <CheckCircle2 size={16} className="text-brand-300 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400 font-mono">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-brand-300" />
            <span>{aside.footnote}</span>
          </div>
          <span className="text-neutral-500">Free at launch</span>
        </div>
      </aside>

      {/* Form column */}
      <main className="w-full lg:flex-1 flex flex-col justify-between p-5 sm:p-10 lg:p-14 xl:p-16 min-h-dvh">
        <div className="flex items-center justify-between pb-5 mb-4 border-b border-[#ECE8DE]">
          <GlassLogo href="/" size="md" textColor="dark" />
          <Link
            href="/"
            className="text-xs font-mono uppercase tracking-wider text-[#777777] hover:text-[#171717] flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={13} /> Home
          </Link>
        </div>

        <div className={`${wide ? "max-w-xl" : "max-w-md"} w-full mx-auto my-auto py-8`}>
          <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-ivory-deep border border-[#E5E1D6] text-[11px] font-mono font-bold tracking-[0.2em] text-[#171717] uppercase">
            <span className="w-2 h-2 rounded-full bg-brand-600" />
            <span>{label}</span>
          </div>
          <h1 className="text-[2rem] sm:text-4xl font-extrabold tracking-tight text-[#171717] leading-[1.08] mb-3">
            {title}
          </h1>
          {intro && <div className="text-sm text-[#6B6B6B] mb-8 leading-relaxed">{intro}</div>}
          {children}
        </div>

        <div
          className={`pt-5 border-t border-[#ECE8DE] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#777777] font-mono gap-2 ${wide ? "max-w-xl" : "max-w-md"} w-full mx-auto`}
        >
          <span>© 2026 Acadence</span>
          <div className="flex items-center gap-3">
            <Link href="/privacy" className="hover:text-[#171717] transition-colors">
              Privacy Policy
            </Link>
            <span aria-hidden="true">•</span>
            <Link href="/terms" className="hover:text-[#171717] transition-colors">
              Terms of Use
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
