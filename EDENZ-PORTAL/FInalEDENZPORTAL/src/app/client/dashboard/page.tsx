// src/app/client/dashboard/page.tsx
"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useProgressTracker } from "@/hooks/useProgressTracker";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

const steps = [
  { id: 1, label: "Profile" },
  { id: 2, label: "Documents" },
  { id: 3, label: "Programs" },
  { id: 4, label: "Applications" },
  { id: 5, label: "Visa Submission" },
  { id: 6, label: "Enrollment" },
];

type ProfileStatus = "ONBOARDED" | "PROFILE_IN_PROGRESS" | "PROFILE_COMPLETED";

export default function DashboardPage() {
  const router = useRouter();
  const { step: trackerStep, percent, summary, fetchProgress } = useProgressTracker();

  // Require auth; if not signed in, send to student login
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/auth/student");
    },
  });

  // Profile completion gate (same as Programs page)
  const [loadingCompletion, setLoadingCompletion] = useState(true);
  const [profileOk, setProfileOk] = useState<boolean>(false);
  const [_profileStatus, setProfileStatus] = useState<ProfileStatus | null>(null);

  useEffect(() => {
    if (status !== "authenticated") return;
    (async () => {
      try {
        const r = await fetch("/api/profile/completion", { credentials: "include" });
        if (!r.ok) {
          setProfileOk(false);
          setProfileStatus("ONBOARDED");
        } else {
          const d = await r.json();
          let ok = false;
          if (typeof d?.status === "string") {
            setProfileStatus(d.status as ProfileStatus);
            ok = d.status === "PROFILE_COMPLETED";
          } else if (typeof d?.completed === "boolean") {
            ok = d.completed;
          } else if (typeof d?.completedSteps === "number") {
            ok = d.completedSteps >= 2;
          }
          setProfileOk(ok);
        }
      } catch {
        setProfileOk(false);
        setProfileStatus("ONBOARDED");
      } finally {
        setLoadingCompletion(false);
      }
    })();
  }, [status]);

  // Load summary/progress once authenticated
  useEffect(() => {
    if (status === "authenticated") {
      fetchProgress();
    }
  }, [status, fetchProgress]);

  // Compute values with safe defaults (called on every render)
  const trackerStepSafe = Number.isFinite(trackerStep) ? Math.max(1, Number(trackerStep)) : 1;

  const currentStep = useMemo(() => {
    // If profile is complete, ensure at least Programs (3)
    // If not, cap at 2 so prompts show
    return profileOk ? Math.max(3, trackerStepSafe) : Math.min(trackerStepSafe, 2);
  }, [profileOk, trackerStepSafe]);

  const normalizedPercent = useMemo(() => {
    if (!profileOk) {
      const cap = Math.round(((Math.min(currentStep, 2) - 1) / (steps.length - 1)) * 100);
      return Math.min(percent ?? 0, cap);
    }
    return percent ?? 0;
  }, [profileOk, currentStep, percent]);

  const isLoadingUI = status !== "authenticated" || loadingCompletion;

  // No early returns before hooks — render a lightweight loader instead
  if (isLoadingUI) {
    return (
      <section className="space-y-6">
        <div className="rounded-xl bg-gray-50 border border-gray-200 p-6">
          <p className="text-sm text-gray-600">Loading…</p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Promo Banner */}
      <div className="rounded-xl bg-green-100 border border-green-300 p-5 shadow-md flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-green-800">
            🎓 Study Abroad Starts with Confidence
          </h2>
          <p className="text-sm text-green-700">
            At Edenz, we don’t just process visas — we guide your journey, simplify every step, and make your future feel possible. Trusted. Proven. Student-first.
          </p>
        </div>
        <Link href="/client/profile" className="text-green-700 font-semibold hover:underline text-sm">
          Start My Journey →
        </Link>
      </div>

   

      {/* Book Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white border border-gray-200 shadow-md rounded-xl p-6 space-y-4"
      >
        <h2 className="text-2xl font-semibold text-orange-800 text-center">
          Book a Call or Visit Us in Office
        </h2>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="https://calendly.com/asfandrehman321/30min"
            target="_blank"
            className="px-6 py-3 bg-[#3daf84] text-white rounded-md text-sm font-medium text-center hover:bg-[#36976E] transition"
          >
            Book a Call Online
          </a>
          <button
            className={cn(
              "px-6 py-3 border border-orange-500 text-orange-700 bg-orange-100 rounded-md text-sm font-medium hover:bg-orange-200 transition",
              "bg-orange-200"
            )}
          >
            Book Appointment at Office
          </button>
        </div>
      </motion.div>

      {/* Step Tracker */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
        <h3 className="text-base font-semibold mb-4">Your Application Progress</h3>
        <div className="flex items-center justify-between gap-4 overflow-x-auto">
          {steps.map((step) => {
            const isCompleted = step.id < currentStep;
            const isCurrent = step.id === currentStep;
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 ${
                    isCompleted
                      ? "bg-orange-500 text-white border-orange-500"
                      : isCurrent
                      ? "bg-white border-orange-500 text-orange-500"
                      : "bg-white text-gray-400 border-gray-300"
                  }`}
                >
                  {step.id}
                </div>
                <span
                  className={`mt-2 text-xs text-center ${
                    isCompleted || isCurrent ? "text-gray-800" : "text-gray-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Messages based on completion */}
      {profileOk ? (
        currentStep <= 3 ? (
          <div className="bg-green-100 border border-green-300 rounded-lg p-4 text-green-800 text-sm font-medium">
            🎉 Your profile is complete — you can now explore programs and apply.
          </div>
        ) : null
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white border border-gray-200 rounded-lg p-6 shadow"
        >
          <h4 className="text-lg font-medium mb-2">You're almost there!</h4>
          <p className="text-sm text-gray-600 mb-4">
            Complete your profile to start applying to universities abroad.
          </p>
          <Link
            href="/client/profile"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3daf84] text-white text-sm rounded-md hover:bg-[#36976E] transition"
          >
            Complete Profile
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      )}
    </section>
  );
}
