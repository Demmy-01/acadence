import type { Metadata, Viewport } from "next";
import { Inter_Tight, Manrope } from "next/font/google";
import MotionProvider from "@/components/motion/MotionProvider";
import "./globals.css";

// Manrope is a variable font: one file covers every weight (300–800).
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

// Accent face for highlighted headline words (tight grotesque) — self-hosted variable font.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Acadence — A clearer path through your final-year project",
  description:
    "Acadence is a guided AI project workspace for Nigerian university students. Go from your first research idea to a completed, properly documented final-year project with topic discovery, credible research support, chapter-by-chapter guidance and DOCX/PDF export.",
  keywords: [
    "final year project",
    "Nigerian university students",
    "academic project platform",
    "AI project supervisor",
    "research topic ideas",
    "literature review",
    "research methodology",
    "project chapters",
  ],
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Acadence — Your final year. A clearer path.",
    description:
      "From your first research idea to a completed academic project. Thoughtful guidance, credible research support and a workspace built around your university's requirements.",
    type: "website",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${interTight.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans overflow-x-clip">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
