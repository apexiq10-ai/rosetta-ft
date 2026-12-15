// Rosetta theme: Ramp meets Apple.
// Apple's grey canvas, white cards and large tight type; Ramp's ink buttons,
// crisp numbers and a single lime highlight. No pills: controls take a 10px
// corner, tags 6px, cards 18px. Status color never goes red:
// every error and red token resolves to amber or ink, so a "red" variant
// can't reach the screen even by mistake.

import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const INK = "#0A0A0B";
const AMBER = "#B25E00";
const AMBER_FILL = "#FFF1DB";
const LIME = "#DCF26A";
const GREEN = "#14864B";
const GREEN_FILL = "#E3F5EA";

export const rosettaTheme = defineTheme({
  name: "rosetta",
  extends: neutralTheme,

  typography: {
    scale: { base: 15, ratio: 1.25 },
    body: {
      family: "Inter Variable",
      fallbacks: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
    },
    heading: {
      family: "Inter Tight Variable",
      fallbacks: '-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif',
      weights: { 1: "semibold", 2: "semibold", 3: "semibold", 4: "semibold" },
    },
  },

  tokens: {
    // Surfaces: Apple grey canvas, white cards.
    "--color-background-body": ["#F5F5F7", "#000000"],
    "--color-background-surface": ["#F5F5F7", "#000000"],
    "--color-background-card": ["#FFFFFF", "#1C1C1E"],
    "--color-background-muted": ["#F0F0F3", "#2C2C2E"],
    "--color-background-popover": ["#FFFFFF", "#2C2C2E"],
    "--color-border": ["#E6E6EB", "#2C2C2E"],
    "--color-border-emphasized": ["#D2D2D7", "#3A3A3C"],

    // Text: ink and Apple's secondary grey.
    "--color-text-primary": [INK, "#F5F5F7"],
    "--color-text-secondary": ["#6E6E73", "#98989D"],
    "--color-icon-primary": [INK, "#F5F5F7"],
    "--color-icon-secondary": ["#86868B", "#98989D"],

    // Accent is ink: black pills on light, white pills on dark.
    "--color-accent": [INK, "#FFFFFF"],
    "--color-on-accent": ["#FFFFFF", INK],
    "--color-accent-muted": ["#EDEDF0", "#2C2C2E"],
    "--color-text-accent": [INK, "#FFFFFF"],
    "--color-icon-accent": [INK, "#FFFFFF"],

    // Status. Success is a quiet green; warning is amber.
    "--color-success": [GREEN, "#30D158"],
    "--color-success-muted": [GREEN_FILL, "#123D24"],
    "--color-on-success": ["#FFFFFF", INK],
    "--color-on-success-muted": [GREEN, "#7EE2A0"],
    "--color-text-success": [GREEN, "#30D158"],
    "--color-icon-success": [GREEN, "#30D158"],
    "--color-warning": ["#E08A00", "#FFB340"],
    "--color-warning-muted": [AMBER_FILL, "#3D2A0A"],
    "--color-on-warning": [INK, INK],
    "--color-on-warning-muted": [AMBER, "#FFCF80"],
    "--color-text-warning": [AMBER, "#FFB340"],
    "--color-icon-warning": [AMBER, "#FFB340"],
    "--color-info": [INK, "#FFFFFF"],
    "--color-info-muted": ["#EDEDF0", "#2C2C2E"],
    "--color-on-info": ["#FFFFFF", INK],
    "--color-on-info-muted": [INK, "#F5F5F7"],

    // No red, ever: error and every red role resolve to amber.
    "--color-error": ["#E08A00", "#FFB340"],
    "--color-error-muted": [AMBER_FILL, "#3D2A0A"],
    "--color-on-error": [INK, INK],
    "--color-on-error-muted": [AMBER, "#FFCF80"],
    "--color-text-error": [AMBER, "#FFB340"],
    "--color-icon-error": [AMBER, "#FFB340"],
    "--color-border-error": ["#F2C27A", "#7A5212"],
    "--color-background-red": [AMBER_FILL, "#3D2A0A"],
    "--color-text-red": [AMBER, "#FFB340"],
    "--color-icon-red": [AMBER, "#FFB340"],
    "--color-border-red": ["#F2C27A", "#7A5212"],
    "--color-syntax-removed": [AMBER, "#FFB340"],

    // The one highlight: lime, carried by the yellow family.
    "--color-background-yellow": [LIME, "#3A4410"],
    "--color-text-yellow": ["#2E3600", LIME],
    "--color-icon-yellow": ["#2E3600", LIME],
    "--color-border-yellow": [LIME, "#55621A"],
  },

  components: {
    // Apple-style tight display type.
    heading: {
      base: { letterSpacing: "-0.022em" },
    },
    text: {
      "type:display-1": { letterSpacing: "-0.03em" },
      "type:display-2": { letterSpacing: "-0.025em" },
      "type:display-3": { letterSpacing: "-0.02em" },
    },
    card: {
      base: { borderRadius: "18px", borderColor: "transparent" },
    },
    "clickable-card": {
      base: { borderRadius: "12px" },
    },
    button: {
      base: { borderRadius: "10px", fontWeight: "600" },
    },
    badge: {
      base: { borderRadius: "6px", fontWeight: "600" },
    },
    "segmented-control": {
      base: { borderRadius: "10px" },
    },
    "segmented-control-item": {
      base: { borderRadius: "8px" },
    },
    dialog: {
      base: { borderRadius: "18px" },
    },
    tooltip: {
      base: { borderRadius: "8px" },
    },
    toast: {
      base: { borderRadius: "12px" },
    },
    "progress-bar-track": {
      base: { height: "4px", borderRadius: "2px" },
    },
    "progress-bar-fill": {
      base: { borderRadius: "2px" },
    },
  },
});
