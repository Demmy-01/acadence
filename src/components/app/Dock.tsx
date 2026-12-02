"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, FolderOpen, House, Library, Lightbulb, Settings2, Sparkles, type LucideIcon } from "lucide-react";

type DockItem = { href: string; label: string; short: string; icon: LucideIcon; match?: string[] };

const ITEMS: DockItem[] = [
  { href: "/dashboard", label: "Home", short: "Home", icon: House },
  // Opens whichever stage the student is on (topic or brief).
  { href: "/project", label: "Project", short: "Project", icon: Lightbulb, match: ["/project", "/topic", "/brief"] },
  { href: "/chapters", label: "Chapters", short: "Chapters", icon: BookOpenText },
  { href: "/research", label: "Research", short: "Research", icon: Library },
  { href: "/supervisor", label: "AI Supervisor", short: "Supervisor", icon: Sparkles },
  { href: "/files", label: "Files", short: "Files", icon: FolderOpen },
  { href: "/settings", label: "Settings", short: "Settings", icon: Settings2 },
];

const isActive = (pathname: string, item: DockItem) =>
  (item.match ?? [item.href]).some((href) => pathname === href || pathname.startsWith(`${href}/`));

/**
 * Primary navigation, docked at the bottom of the screen.
 * Desktop: a floating glass pill; the active item expands to show its label,
 * others reveal theirs as a tooltip on hover/focus.
 * Mobile: a compact fixed bar with short labels, clear of the home indicator.
 */
export default function Dock() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop / tablet */}
      <nav
        aria-label="Workspace"
        className="hidden md:block print:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40"
      >
        <ul className="flex items-center gap-1 p-1.5 rounded-full bg-white/75 backdrop-blur-xl border border-black/[0.06] shadow-[0_20px_50px_-15px_rgba(23,23,23,0.35),inset_0_1px_0_rgba(255,255,255,0.8)]">
          {ITEMS.map((item, i) => {
            const { href, label, icon: Icon } = item;
            const active = isActive(pathname, item);
            return (
              <li key={href} className="relative group flex items-center">
                {i === ITEMS.length - 1 && <span className="w-px h-6 bg-black/10 mx-1.5" aria-hidden="true" />}
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 h-11 rounded-full transition-[background-color,color,padding] duration-200 ${
                    active
                      ? "bg-[#171717] text-white pl-4 pr-5"
                      : "w-11 justify-center text-[#5C5A55] hover:bg-[#171717]/[0.06] hover:text-[#171717]"
                  }`}
                >
                  <Icon size={18} strokeWidth={active ? 2.2 : 1.9} className={active ? "text-brand-300" : ""} />
                  {active ? (
                    <span className="text-sm font-semibold tracking-tight">{label}</span>
                  ) : (
                    <span className="sr-only">{label}</span>
                  )}
                </Link>
                {!active && (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#171717] px-2.5 py-1.5 text-xs font-medium text-white opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0"
                  >
                    {label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile */}
      <nav
        aria-label="Workspace"
        className="md:hidden print:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <ul className="grid grid-cols-7 rounded-2xl bg-white/85 backdrop-blur-xl border border-black/[0.06] shadow-[0_12px_40px_-12px_rgba(23,23,23,0.35)] px-1 py-1.5">
          {ITEMS.map((item) => {
            const { href, short, label, icon: Icon } = item;
            const active = isActive(pathname, item);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  aria-label={label}
                  className={`relative flex flex-col items-center justify-center gap-1 h-14 rounded-xl transition-colors ${
                    active ? "text-[#171717]" : "text-[#8A8578]"
                  }`}
                >
                  {active && <span className="absolute top-0.5 h-1 w-5 rounded-full bg-brand-600" aria-hidden="true" />}
                  <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
                  <span className={`text-[10px] leading-none ${active ? "font-bold" : "font-medium"}`}>{short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
