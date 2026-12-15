"use client";

import { useMediaQuery } from "@astryxdesign/core/hooks";

/** True when the viewer asked the OS for less motion. */
export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
