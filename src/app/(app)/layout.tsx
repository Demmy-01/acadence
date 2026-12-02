import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import GlassLogo from "@/components/GlassLogo";
import Dock from "@/components/app/Dock";
import { getUser, getViewer, initialsOf } from "@/lib/auth/dal";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

async function AccountChip() {
  const user = await getUser();
  if (!user) return null;
  const { profile, academic } = await getViewer();
  const school = academic?.institution?.short_name ?? null;

  return (
    <Link
      href="/settings"
      className="flex items-center gap-3 rounded-full pl-4 pr-1 py-1 hover:bg-white/70 transition-colors"
      aria-label="Account settings"
    >
      {school && academic && (
        <span className="hidden sm:inline text-[11px] font-mono uppercase tracking-wider text-[#8A8578]">
          {school} · {academic.level}L
        </span>
      )}
      <span className="w-9 h-9 rounded-full bg-[#171717] text-white text-xs font-bold flex items-center justify-center">
        {initialsOf(profile?.full_name, user.email)}
      </span>
    </Link>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh bg-ivory text-[#171717] selection:bg-[#171717] selection:text-white">
      <header className="max-w-6xl mx-auto px-5 sm:px-8 pt-5 flex items-center justify-between print:hidden">
        <GlassLogo href="/dashboard" size="md" textColor="dark" />
        <Suspense fallback={<span className="w-9 h-9 rounded-full bg-[#E9E4D8]" />}>
          <AccountChip />
        </Suspense>
      </header>
      <main className="pb-36 md:pb-32">{children}</main>
      <Dock />
    </div>
  );
}
