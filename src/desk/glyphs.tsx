// Tiny inline glyphs for the illustration layer, where an Astryx Icon would
// bring its own sizing and color rules. Controls still use Astryx icons.

export function CheckGlyph({ strokeWidth = 2.6 }: { strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ClockGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Two-letter marks for asset kinds, used on small tiles. */
export const kindMark: Record<string, string> = {
  Deck: "DK",
  Battlecard: "BC",
  Email: "EM",
  FAQ: "FQ",
  "One-pager": "1P",
  Social: "SO",
};
