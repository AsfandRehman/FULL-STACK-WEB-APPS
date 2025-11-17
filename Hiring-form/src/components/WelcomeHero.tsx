// components/home/WelcomeHero.tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function WelcomeHero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-black text-white overflow-hidden">
      {/* Subtle gold glow accents */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(800px 800px at 80% 20%, rgba(255,215,0,0.15), transparent 70%), radial-gradient(600px 600px at 20% 80%, rgba(255,255,255,0.05), transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <motion.h1
          className="text-[clamp(36px,7vw,72px)] font-bold leading-[1.1] tracking-tight"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Work With The{" "}
          <span className="bg-gradient-to-r from-[#FFD700] via-[#FFB700] to-[#D4AF37] bg-clip-text text-transparent">
            FunnelBoy
          </span>
        </motion.h1>

        <motion.p
          className="mt-6 text-lg md:text-xl text-yellow-100/80 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          ChatGPT said: We’re not hiring daily, but we’re always open to
          exceptional talent. If you’re passionate, skilled, and ready to create
          extraordinary work, we’d love to hear your story.
        </motion.p>

        <motion.div
          className="mt-10 flex justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          <Link
            href="/apply"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FFD700] to-[#B8860B] px-7 py-4 text-lg font-semibold text-black shadow-[0_0_20px_rgba(255,215,0,0.4)] transition-transform hover:-translate-y-0.5 hover:shadow-[0_0_30px_rgba(255,215,0,0.6)]"
          >
            Apply Now
            <svg
              className="h-5 w-5 text-black"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M12.293 3.293a1 1 0 011.414 0l4.999 5a1 1 0 010 1.414l-5 5a1 1 0 11-1.414-1.414L15.586 10H2a1 1 0 110-2h13.586l-3.293-3.293a1 1 0 010-1.414z" />
            </svg>
          </Link>
        </motion.div>

        <motion.p
          className="mt-6 text-sm text-yellow-200/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          Takes less than 5 minutes. Upload your resume, share your expertise,
          and we’ll be in touch if there’s a fit.
        </motion.p>
      </div>
    </section>
  );
}
