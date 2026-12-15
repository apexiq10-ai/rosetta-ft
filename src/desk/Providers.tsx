"use client";

import type { ReactNode } from "react";
import { LayerProvider } from "@astryxdesign/core/Layer";
import { Theme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "@/src/astryx-themes";

/**
 * One theme, light mode, so the demo looks the same on every machine.
 * LayerProvider gives toasts and the asset window their shared layer.
 */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="light">
      {/* Toasts sit top right, clear of the footer actions. */}
      <LayerProvider toast={{ position: "topEnd", maxVisible: 3 }}>{children}</LayerProvider>
    </Theme>
  );
}
