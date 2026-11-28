import type { Metadata } from "next";
import { Inter_Tight, League_Spartan, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/context/SessionContext";
import { LanguageProvider } from "@/context/LanguageContext";

// Bold grotesque for display and UI.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
});

// Editorial serif, used in italic for single emphasised phrases.
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

// Legacy heading face, still used by pages not yet redesigned.
const leagueSpartan = League_Spartan({
  variable: "--font-league",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Meezbon.uz — O'zbekiston shaharlarida mahalliy aholi bilan shaxsiy sayrlar",
  description:
    "Jadvalingiz va qiziqishlaringizga moslashtirilgan, mahalliy aholi bilan shaxsiy piyoda sayrlar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="uz"
      className={`${interTight.variable} ${sourceSerif.variable} ${leagueSpartan.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-lake text-white font-sans">
        <LanguageProvider>
          <SessionProvider>{children}</SessionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
