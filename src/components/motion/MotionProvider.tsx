"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import type { ReactNode } from "react";

/**
 * App-wide Framer Motion setup.
 * - LazyMotion + domAnimation keeps the animation runtime small (components use `m.*`).
 * - reducedMotion="user" honours the OS "reduce motion" setting: transform animations
 *   are skipped and only opacity fades remain.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
