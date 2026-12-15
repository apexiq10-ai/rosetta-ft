import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/src/desk/Providers";
import { scenario } from "@/src/scenario/halden";

export const metadata: Metadata = {
  title: `${scenario.app.name}: ${scenario.app.tagline}`,
  description: `${scenario.company.name}, a composite stablecoin issuer, updates its field messaging after a rule change.`,
  // Unreleased concept work: keep it out of search results rather than
  // relying on the URL staying unknown.
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
