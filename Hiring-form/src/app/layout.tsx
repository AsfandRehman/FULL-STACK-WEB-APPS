import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Career - TheFunnelBoy",
  description: "Join Our Team — TheFunnelBoy",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/metaicon.png", // metaicon as Apple Touch Icon
  },
  openGraph: {
    title: "Career — TheFunnelBoy",
    description: "Explore career opportunities and join our growing team.",
    url: "https://thefunnelboy.com/career",
    siteName: "TheFunnelBoy",
    images: [
      {
        url: "/images/metaicon.png",
        width: 1200,
        height: 630,
        alt: "TheFunnelBoy Careers",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Career — TheFunnelBoy",
    description: "Join our team and be part of TheFunnelBoy vision.",
    images: ["/images/metaicon.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/favicon.ico" />
        <link rel="apple-touch-icon" href="/images/metaicon.png" />
        <meta name="theme-color" content="#3354A5" />
        <meta name="author" content="TheFunnelBoy" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
