"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#E2DED3] bg-white text-sm font-semibold hover:border-[#171717] transition-colors"
    >
      <Printer size={15} /> Print brief
    </button>
  );
}
