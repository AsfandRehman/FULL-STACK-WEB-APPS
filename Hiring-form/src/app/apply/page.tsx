"use client";

import { useState, FormEvent } from "react";

type SubmitState = "idle" | "sending" | "ok" | "err";
type ApplyResponse = { ok: boolean; error?: string; submissionId?: string };

export default function ApplyPage() {
  const [state, setState] = useState<SubmitState>("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setMsg("");

    // capture the form node now
    const form = e.currentTarget;

    const fd = new FormData(form);

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        body: fd,
        headers: { Accept: "application/json" },
      });

      const contentType = res.headers.get("content-type") || "";
      const payload: ApplyResponse = contentType.includes("application/json")
        ? await res.json()
        : { ok: false, error: `Unexpected response (${res.status})` };

      if (!res.ok || !payload?.ok) {
        throw new Error(payload?.error || "Submission failed");
      }

      setState("ok");
      setMsg("Thanks — your application has been received.");

      try {
        form.reset(); // safe now
      } catch {}
    } catch {
      // On error: mark state but show no banner/message
      setState("err");
      setMsg("");
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto w-full max-w-6xl px-6 py-6">
          <h1 className="text-2xl font-semibold text-neutral-900">
            Candidate Application
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Confidential & professional — submit once, every detail matters.
          </p>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <form onSubmit={onSubmit} className="space-y-10 p-6 md:p-10">
            {/* CONTACT */}
            <div className="space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Contact
                </h2>
                <p className="text-xs text-neutral-500">How we’ll reach you</p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="name"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Full Name *
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="email"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Email *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>

                <div className="md:col-span-2 flex flex-col gap-2">
                  <label
                    htmlFor="phone"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>

                <div className="md:col-span-2 flex flex-col gap-2">
                  <label
                    htmlFor="location"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Location
                  </label>
                  <input
                    id="location"
                    name="location"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>
              </div>
            </div>

            {/* EXPERIENCE */}
            <div className="space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Experience
                </h2>
                <p className="text-xs text-neutral-500">
                  Your background at a glance
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="yearsExp"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Years of Experience
                  </label>
                  <input
                    id="yearsExp"
                    name="yearsExp"
                    type="number"
                    min={0}
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                  <p className="text-xs text-neutral-500">
                    Whole years are fine.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="salaryExpectation"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Salary Expectation (Monthly) — PKR
                  </label>
                  <input
                    id="salaryExpectation"
                    name="salaryExpectation"
                    inputMode="numeric"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>

                <div className="md:col-span-2 flex flex-col gap-2">
                  <label
                    htmlFor="rolesInterested"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Roles Interested
                  </label>
                  <input
                    id="rolesInterested"
                    name="rolesInterested"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>

                <div className="md:col-span-2 flex flex-col gap-2">
                  <label
                    htmlFor="skills"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Key Skills
                  </label>
                  <input
                    id="skills"
                    name="skills"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                  <p className="text-xs text-neutral-500">
                    Comma-separated (e.g., React, Next.js, Node, Prisma).
                  </p>
                </div>

                <div className="md:col-span-2 flex flex-col gap-2">
                  <label
                    htmlFor="whyJoin"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Why TheFunnelBoy?
                  </label>
                  <textarea
                    id="whyJoin"
                    name="whyJoin"
                    className="min-h-[120px] w-full rounded-lg border border-neutral-200 bg-white p-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                  <p className="text-xs text-neutral-500">
                    Keep it concise. What impact will you create?
                  </p>
                </div>
              </div>
            </div>

            {/* LINKS */}
            <div className="space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Links
                </h2>
                <p className="text-xs text-neutral-500">Work we can review</p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="github"
                    className="text-sm font-medium text-neutral-900"
                  >
                    GitHub
                  </label>
                  <input
                    id="github"
                    name="github"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="linkedin"
                    className="text-sm font-medium text-neutral-900"
                  >
                    LinkedIn
                  </label>
                  <input
                    id="linkedin"
                    name="linkedin"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>

                <div className="md:col-span-2 flex flex-col gap-2">
                  <label
                    htmlFor="portfolio"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Portfolio
                  </label>
                  <input
                    id="portfolio"
                    name="portfolio"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                </div>

                <div className="md:col-span-2 flex flex-col gap-2">
                  <label
                    htmlFor="pastProjects"
                    className="text-sm font-medium text-neutral-900"
                  >
                    Past Project Links
                  </label>
                  <input
                    id="pastProjects"
                    name="pastProjects"
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-300 focus:ring-4 focus:ring-neutral-200"
                  />
                  <p className="text-xs text-neutral-500">
                    Comma-separated URLs.
                  </p>
                </div>
              </div>
            </div>

            {/* RESUME */}
            <div className="md:col-span-2 flex flex-col gap-2">
              <label
                htmlFor="resume"
                className="text-sm font-medium text-neutral-900"
              >
                Resume/Cv (PDF only) *
              </label>

              <div className="relative">
                <input
                  id="resume"
                  name="resume"
                  type="file"
                  accept="application/pdf"
                  required
                  onChange={(e) => {
                    const label = e.currentTarget
                      .nextElementSibling as HTMLElement;
                    const file = e.currentTarget.files?.[0];
                    label.textContent = file
                      ? file.name
                      : "Choose a PDF file (max 10MB)";
                  }}
                  className="peer absolute inset-0 opacity-0 cursor-pointer"
                />
                <span className="block h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-500 leading-[44px] peer-focus:border-neutral-300 peer-focus:ring-4 peer-focus:ring-neutral-200 select-none">
                  Choose a PDF file (max 10MB)
                </span>
              </div>

              <p className="text-xs text-neutral-500">PDF only, max 10MB.</p>
            </div>

            {/* CONSENT + SUBMIT */}
            <div className="flex flex-col items-start gap-6 border-t border-neutral-200 pt-6 md:flex-row md:items-center md:justify-between">
              <label className="flex items-center gap-3 text-sm text-neutral-800">
                <input
                  type="checkbox"
                  name="consent"
                  required
                  className="h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-300"
                />
                I consent to the processing of my data for hiring review.
              </label>

              <button
                disabled={state === "sending"}
                type="submit"
                className="inline-flex h-11 items-center justify-center rounded-lg bg-neutral-900 px-6 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-neutral-200 disabled:opacity-60"
              >
                {state === "sending" ? "Submitting…" : "Submit Application"}
              </button>
            </div>

            {msg && (
              <div
                className={`rounded-lg border px-4 py-3 text-sm ${
                  state === "ok"
                    ? "border-green-200 bg-green-50 text-green-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {msg}
              </div>
            )}
          </form>
        </div>

        <p className="mx-auto mt-6 max-w-6xl text-xs text-neutral-500">
          We review applications periodically. If there’s a match, we’ll reach
          out with the next steps.
        </p>
        <p className="text-[11px] font-medium text-red-600/90">{"  "}</p>
        <p className="text-[11.5px] font-semibold text-red-700 tracking-wide bg-red-50 border border-red-200 rounded-md px-3 py-2 inline-block mt-3">
          ⚠️ <span className="uppercase">Important Notice:</span> Please submit
          your application only{" "}
          <span className="underline underline-offset-2">once</span>. Repeated
          or duplicate submissions will result in a{" "}
          <span className="font-bold">permanent ban</span> from future
          opportunities.
        </p>
      </section>
    </main>
  );
}
