// app/page.tsx
import type { Metadata } from "next";
import WelcomeHero from "@/components/WelcomeHero";

export const metadata: Metadata = {
  title: "Join Our Team — TheFunnel Boy",
  description: "A clean, professional welcome page with a single call to apply.",
  openGraph: {
    title: "Join Our Team — TheFunnelBoy",
    description: "Share your experience, portfolio, and why you’d like to work with us.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function Page() {
 
  return <WelcomeHero />;
}
