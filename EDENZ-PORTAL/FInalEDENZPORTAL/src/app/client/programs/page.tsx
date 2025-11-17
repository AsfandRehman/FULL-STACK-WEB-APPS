// src/app/client/programs/StudentProgramsPage.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast-provider";

type ProfileStatus = "ONBOARDED" | "PROFILE_IN_PROGRESS" | "PROFILE_COMPLETED";

export default function StudentProgramsPage() {
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [programs, setPrograms] = useState<any[]>([]);
  const [myRequests, setMyRequests] = useState<{ university: string; course: string }[]>([]);
  const [showPrompt, setShowPrompt] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<{
    country: string;
    university: string;
    course: string;
  } | null>(null);

  // NEW: profile gate
  const [loading, setLoading] = useState(true);
  const [profileOk, setProfileOk] = useState<boolean | null>(null);
  const [status, setStatus] = useState<ProfileStatus | null>(null);

  const router = useRouter();
  const { showToast } = useToast();

  // 1) Check profile completion FIRST (session-based; no localStorage)
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/profile/completion", { credentials: "include" });
        if (!r.ok) {
          // if unauthorized, keep gate closed and let middleware handle redirects elsewhere
          setProfileOk(false);
          setStatus("ONBOARDED");
          return;
        }
        const d = await r.json();

        // compat with either shape:
        // - { status: "PROFILE_COMPLETED" | "PROFILE_IN_PROGRESS" }
        // - { completed: boolean }
        // - { completedSteps: number }  // treat >=2 as "complete enough" to view programs
        let ok = false;
        if (typeof d?.status === "string") {
          setStatus(d.status as ProfileStatus);
          ok = d.status === "PROFILE_COMPLETED";
        } else if (typeof d?.completed === "boolean") {
          ok = d.completed;
        } else if (typeof d?.completedSteps === "number") {
          ok = d.completedSteps >= 2; // core + edu/test; don’t require existing applications
        }
        setProfileOk(ok);
      } catch {
        setProfileOk(false);
        setStatus("ONBOARDED");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // 2) Load programs + my requests only when profile is complete
  useEffect(() => {
    if (!profileOk) return;

    (async () => {
      try {
        const res = await fetch("/api/staff/programs", { credentials: "include" });
        const data = await res.json();
        setPrograms(data.countries || []);
      } catch {
        showToast("Failed to load programs");
      }
    })();

    (async () => {
      try {
        const res = await fetch("/api/student/application-requests", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          if (res.status === 401) showToast("Please log in first");
          return;
        }

        const data = await res.json();
        if (Array.isArray(data.requests)) {
          setMyRequests(
            data.requests.map((r: any) => ({
              university: r.university,
              // API returns `program`; keep our local shape as { course } for the UI
              course: r.program ?? r.course,
            }))
          );
        }
      } catch (err) {
        console.error("Failed to load requests:", err);
      }
    })();
  }, [profileOk, showToast]);

  const handleConfirmDialog = (country: string, university: string, course: string) => {
    setPendingRequest({ country, university, course });
    setShowPrompt(true);
  };

  const sendRequest = async () => {
    if (!pendingRequest) return;

    // Defense in depth on client too
    if (!profileOk) {
      showToast("Please complete your profile before sending a request");
      setShowPrompt(false);
      setPendingRequest(null);
      return;
    }

    try {
      const res = await fetch("/api/student/application-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(pendingRequest),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        showToast("✅ Request sent successfully");
        setMyRequests((prev) => [
          ...prev,
          { university: pendingRequest.university, course: pendingRequest.course },
        ]);
      } else if (res.status === 401) {
        showToast("Please log in first");
      } else if (res.status === 403 && data?.code === "PROFILE_INCOMPLETE") {
        showToast("Please complete your profile first");
      } else if (res.status === 409) {
        showToast("You already requested this program");
      } else {
        showToast(data.error || "❌ Something went wrong");
      }
    } catch (err) {
      console.error("Request failed:", err);
      showToast("❌ Network error");
    }

    setShowPrompt(false);
    setPendingRequest(null);
  };

  const filteredPrograms = useMemo(
    () => (selectedCountry ? programs.filter((c) => c.name === selectedCountry) : programs),
    [programs, selectedCountry]
  );

  if (loading) {
    return <div className="p-6 text-sm text-gray-600">Loading...</div>;
  }

  // If profile incomplete, show prompt and STOP here (no filter/cards rendered)
  if (!profileOk) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#1A7F5A]">Available Programs</h1>
          <p className="text-muted-foreground text-sm">
            View available universities, visa policies, and apply to the programs that fit your goals.
          </p>
        </div>

        <div className="border border-orange-200 bg-orange-50 text-orange-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Complete your profile to proceed</p>
              <p className="text-sm mt-1">
                Please complete your profile before you start sending requests.
              </p>
              <div className="mt-3">
                <Button className="bg-[#3daf84] hover:bg-[#349873]" onClick={() => router.push("/client/profile")}>
                  Go to Profile
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Otherwise render full UI
  return (
    <div className="p-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-[#1A7F5A]">Available Programs</h1>
        <p className="text-muted-foreground text-sm">
          View available universities, visa policies, and apply to the programs that fit your goals.
        </p>
      </div>

      {/* Country Filter */}
      {programs.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {programs
            .filter((c) => c.universities.length > 0)
            .map((country: any) => (
              <button
                key={country.name}
                onClick={() => setSelectedCountry(country.name)}
                className={`px-4 py-1 rounded-full border text-sm transition-all ${
                  selectedCountry === country.name
                    ? "bg-[#3daf84] text-white border-transparent"
                    : "bg-white text-black border-gray-300 hover:bg-gray-100"
                }`}
              >
                {country.name}
              </button>
            ))}
          <button
            onClick={() => setSelectedCountry(null)}
            className={`px-4 py-1 rounded-full border text-sm transition-all ${
              selectedCountry === null
                ? "bg-[#3daf84] text-white border-transparent"
                : "bg-white text-black border-gray-300 hover:bg-gray-100"
            }`}
          >
            All
          </button>
        </div>
      )}

      {/* Program Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredPrograms
          .filter((c: any) => c.universities.length > 0)
          .flatMap((country: any) =>
            country.universities.map((uni: any) => (
              <div key={uni.id} className="border p-5 rounded-xl bg-white shadow-md space-y-2">
                <h2 className="text-lg font-semibold text-black">{uni.name}</h2>
                <p className="text-sm text-gray-600">
                  <strong>Visa:</strong> {uni.visaPolicy}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Requirements:</strong> {uni.requirements}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Work Permit:</strong> {uni.workPermit}
                </p>

                <div>
                  <p className="text-sm font-semibold text-black mt-3 mb-1">Programs:</p>
                  <ul className="space-y-1">
                    {uni.programs.map((p: any) => {
                      const alreadyRequested = myRequests.some(
                        (r) => r.university === uni.name && r.course === p.name
                      );
                      return (
                        <li key={p.id} className="flex items-center justify-between">
                          <span>{p.name}</span>
                          {alreadyRequested ? (
                            <span className="text-sm text-green-600 font-medium">✅ Requested</span>
                          ) : (
                            <Button
                              size="sm"
                              className="bg-orange-500 hover:bg-orange-600"
                              onClick={() => handleConfirmDialog(country.name, uni.name, p.name)}
                            >
                              Send Request
                            </Button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ))
          )}
      </div>

      {/* Confirmation Dialog */}
      {showPrompt && pendingRequest && (
        <Dialog open onOpenChange={() => setShowPrompt(false)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-orange-600 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Confirm Application Request
              </DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to request:
              <br />
              <strong>{pendingRequest.course}</strong> at{" "}
              <strong>{pendingRequest.university}</strong> in{" "}
              <strong>{pendingRequest.country}</strong>?
            </p>
            <DialogFooter className="mt-4">
              <Button variant="outline" onClick={() => setShowPrompt(false)}>
                Cancel
              </Button>
              <Button onClick={sendRequest}>Yes, Send</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
