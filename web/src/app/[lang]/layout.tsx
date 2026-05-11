import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "../globals.css";
import { Locale } from "@/i18n-config";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

import { i18n } from "@/i18n-config";
import { getDictionary } from "@/dictionaries/getDictionary";

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  
  return {
    title: `${dict.hero.title1} ${dict.hero.title2} | Texty`,
    description: dict.hero.desc,
    openGraph: {
      title: `Texty — ${dict.hero.title1} ${dict.hero.title2}`,
      description: dict.hero.desc,
      url: "https://texty.app",
      siteName: "Texty",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
        },
      ],
      locale: lang,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Texty — ${dict.hero.title1} ${dict.hero.title2}`,
      description: dict.hero.desc,
      images: ["/og-image.png"],
    },
  };
}

import { Analytics } from "@vercel/analytics/react";

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  return (
    <html
      lang={lang}
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
