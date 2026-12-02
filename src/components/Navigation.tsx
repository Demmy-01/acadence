"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";
import GlassLogo from "@/components/GlassLogo";

// Mirrors the brief's public IA: Features, How it works, Academic coverage, FAQ.
// Links are absolute (route + hash) so they work from either page.

const navLinks = [
  { name: "Features", href: "/platform#features" },
  { name: "How it works", href: "/platform#how-it-works" },
  { name: "Academic coverage", href: "/#disciplines" },
  { name: "FAQ", href: "/platform#faq" },
];

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close the mobile menu on Escape or when the viewport grows to desktop size
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileMenuOpen(false);
    const mq = window.matchMedia("(min-width: 768px)");
    const onResize = () => mq.matches && setMobileMenuOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onResize);
    };
  }, [mobileMenuOpen]);

  const solid = isScrolled || mobileMenuOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,padding,box-shadow] duration-300 ${
        solid
          ? "bg-ivory/90 backdrop-blur-md border-b border-[#E5E5E5]/80 py-3 md:py-4 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]"
          : "bg-transparent py-4 md:py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-12 flex items-center justify-between gap-4">
        <GlassLogo href="/" size="md" textColor="dark" />

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden md:flex items-center gap-6 lg:gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-[#333333] hover:text-[#171717] transition-colors relative py-1 whitespace-nowrap after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-brand-600 hover:after:w-full after:transition-all after:duration-200"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-4 lg:gap-5">
          <Link
            href="/login"
            className="text-sm font-medium text-[#171717] hover:text-brand-600 transition-colors whitespace-nowrap"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#171717] text-[#FFFFFF] hover:bg-brand-950 transition-colors shadow-sm whitespace-nowrap"
          >
            Get started
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="md:hidden -mr-2 p-2 text-[#171717] rounded-lg"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden bg-ivory border-b border-[#E5E5E5] px-5 sm:px-6 pt-4 pb-6 shadow-xl max-h-[calc(100dvh-64px)] overflow-y-auto"
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-base font-medium text-[#171717] border-b border-[#F0F0EE] hover:text-brand-600 transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </nav>
            <div className="pt-5 flex flex-col gap-3">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-3 rounded-full border border-[#E5E5E5] text-sm font-medium text-[#171717] hover:border-[#171717]/30 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#171717] text-[#FFFFFF] hover:bg-brand-950 transition-colors"
              >
                Get started <ArrowUpRight size={14} />
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
