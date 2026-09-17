import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "../globals.css";
import { Locale } from "@/i18n-config";
import { WEB_BASE_URL } from "@/lib/urls";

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
    metadataBase: new URL(WEB_BASE_URL),
    title: `${dict.hero.title1} ${dict.hero.title2} | Texty`,
    description: dict.hero.desc,
    icons: {
      icon: [
        { url: '/icon-192.jpg', sizes: '192x192', type: 'image/jpeg' },
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      ],
      apple: '/icon-192.jpg',
    },
    openGraph: {
      title: `Texty · ${dict.hero.title1} ${dict.hero.title2}`,
      description: dict.hero.desc,
      url: WEB_BASE_URL,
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
      title: `Texty · ${dict.hero.title1} ${dict.hero.title2}`,
      description: dict.hero.desc,
      images: ["/og-image.png"],
    },
    verification: {
      google: [
        "-OeIjpsy-j6k8b3hrOdRlJPNqIV02qwXxTjbaC1-ClA",
        "0K9zzzUQ_5_QKfWRStHAW8Ggz68orqqrB5Kr7b5SxFk",
      ],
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
