import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Compass, House, Lock, type LucideIcon } from "lucide-react";
import { requireOnboarded } from "@/lib/auth/dal";
import { getGuide } from "@/lib/guide";

type Props = {
  number: string;
  eyebrow: string;
  title: ReactNode;
  description: string;
  icon: LucideIcon;
  features: { title: string; desc: string }[];
};

async function Guard({ children }: { children: ReactNode }) {
  await requireOnboarded();
  return <>{children}</>;
}

/** Sends the student to wherever they should be working right now. */
async function WhereToGoNow() {
  const { user, academic } = await requireOnboarded();
  const guide = await getGuide(user.id, academic);

  return (
    <div className="mt-8 rounded-2xl bg-[#171717] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
      <div className="flex-1 min-w-0">
        <p className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-300">
          <Compass size={12} /> Your next step right now
        </p>
        <p className="mt-1.5 font-bold tracking-tight leading-snug">{guide.title}</p>
      </div>
      <Link
        href={guide.primary?.href ?? "/dashboard"}
        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white text-[#171717] text-sm font-semibold hover:bg-brand-100 transition-colors shrink-0"
      >
        {guide.primary ? (
          <>
            {guide.primary.label} <ArrowRight size={15} className="text-brand-600" />
          </>
        ) : (
          <>
            <House size={15} /> Back to Home
          </>
        )}
      </Link>
    </div>
  );
}

/**
 * A project-scoped space (Chapters, Research, Supervisor, Files).
 * These open once a student has a project; until then we say so plainly
 * and describe what will live here — no mock data.
 */
export default function ProjectSpace({ number, eyebrow, title, description, icon: Icon, features }: Props) {
  return (
    <Suspense fallback={null}>
      <Guard>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8A8578]">
            {number} <span className="mx-2 text-[#CFC8B8]">/</span> {eyebrow}
          </p>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <h1 className="lg:col-span-7 text-[clamp(2.5rem,6.5vw,5rem)] font-extrabold tracking-tight leading-[0.98]">
              {title}
            </h1>
            <p className="lg:col-span-5 text-sm sm:text-base text-[#555555] leading-relaxed">{description}</p>
          </div>

          <div className="mt-10 sm:mt-14 rounded-[32px] border border-dashed border-[#D3CCBA] bg-white/50 p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
              <div className="w-16 h-16 rounded-2xl bg-[#171717] text-brand-300 flex items-center justify-center shrink-0">
                <Icon size={26} />
              </div>
              <div className="flex-1">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
                  <Lock size={12} /> Opens later in your project
                </p>
                <p className="mt-2 text-sm text-[#555555] leading-relaxed max-w-2xl">
                  This space fills with your own work once you reach it — nothing here will be made up. Finish the step
                  below first; Acadence will tell you when it&apos;s time to come here.
                </p>
              </div>
            </div>

            <WhereToGoNow />

            <ul className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#E5E1D6] rounded-2xl overflow-hidden border border-[#E5E1D6]">
              {features.map((f, i) => (
                <li key={f.title} className="bg-ivory p-5 sm:p-6">
                  <span className="font-mono text-[11px] text-[#A39E92]">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className="mt-2 font-bold tracking-tight">{f.title}</h2>
                  <p className="mt-1.5 text-sm text-[#666666] leading-relaxed">{f.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Guard>
    </Suspense>
  );
}
