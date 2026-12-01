import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { PaletteProvider } from "@/components/shell/palette";
import { ThemeSync } from "@/components/shell/theme-sync";
import { SIDEBAR_SCRIPT } from "@/lib/sidebar-state";
import { THEME_COLOR, THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://bedrock.arnavraja.in"),
  title: {
    default: "Bedrock",
    template: "%s · Bedrock",
  },
  description:
    "A personal university, from school mathematics and a first program to the work of a frontier AI lab.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR.dark,
  colorScheme: "dark light",
  // Phones shrink the page when the keyboard opens, so the extra keys row
  // and the editor stay above it.
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`dark ${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the saved theme and sidebar state before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: `${THEME_SCRIPT};${SIDEBAR_SCRIPT}` }} />
      </head>
      <body className="flex min-h-full flex-col">
        <PaletteProvider>{children}</PaletteProvider>
        <ThemeSync />
      </body>
    </html>
  );
}
