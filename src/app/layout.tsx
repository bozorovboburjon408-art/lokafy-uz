import type { Metadata } from "next";
import { League_Spartan, Nunito_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";

const leagueSpartan = League_Spartan({
  variable: "--font-league",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "600", "700"],
});

export const metadata: Metadata = {
  title: "Lokafy.uz — O'zbekiston shaharlarida mahalliy aholi bilan shaxsiy sayrlar",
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
      className={`${leagueSpartan.variable} ${nunitoSans.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#444] font-nunito">
        <LanguageProvider>
          <AuthProvider>{children}</AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
