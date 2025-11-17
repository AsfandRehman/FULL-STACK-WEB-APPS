// e.g. src/app/client/profile/components/TestScores.tsx
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import InputGroup from "./InputGroup";
import { useNotification } from "@/lib/NotificationContext";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type TestField = "type" | "score" | "testDate";

interface TestEntry {
  type: string;
  score: string;
  testDate: string; // YYYY-MM-DD
}

export default function TestScores() {
  const [tests, setTests] = useState<TestEntry[]>([{ type: "", score: "", testDate: "" }]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotification();

  const [showDialog, setShowDialog] = useState(false);
  const [testToDeleteIndex, setTestToDeleteIndex] = useState<number | null>(null);

  const testTypes = ["IELTS", "TOEFL", "PTE", "Duolingo", "SAT", "GMAT", "GRE"];

  // ─────────────── Fetch existing tests ───────────────
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/profile/tests", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          if (res.status === 401) addNotification("Please sign in again.", "error");
          return;
        }

        const data = await res.json();
        if (cancelled) return;

        if (Array.isArray(data.tests) && data.tests.length) {
          const cleaned = data.tests.map((t: any) => ({
            type: t.type ?? "",
            score: t.score ?? "",
            testDate: t.testDate ?? "",
          }));
          setTests(cleaned);
          setSubmitted(true);
        }
      } catch {
        addNotification("Failed to load test scores", "error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [addNotification]);

  // ─────────────── Helpers ───────────────
  const handleChange = (i: number, f: TestField, v: string) => {
    setTests((prev) => prev.map((t, idx) => (idx === i ? { ...t, [f]: v } : t)));
  };

  const addTest = () =>
    setTests((prev) => [...prev, { type: "", score: "", testDate: "" }]);

  const deleteDraftRow = (i: number) => {
    setTests((prev) => (prev.length === 1 ? prev : prev.filter((_, idx) => idx !== i)));
  };

  const isDateValid = (d: string) => {
    if (!d) return false;
    const date = new Date(d);
    const today = new Date();
    return !Number.isNaN(date.getTime()) && date <= today;
  };

  const isValidEntry = (e: TestEntry) =>
    e.type.trim() && e.score.trim() && isDateValid(e.testDate);

  const persistTests = async (payload: TestEntry[]) => {
    const res = await fetch("/api/profile/tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ tests: payload }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j.error || "Failed to save");
    }
  };

  // ─────────────── Save ───────────────
  const saveTests = async () => {
    if (tests.some((t) => !isValidEntry(t))) {
      addNotification("Please fill all fields with a valid past date.", "error");
      return;
    }
    try {
      await persistTests(tests);
      addNotification("Test scores saved successfully!", "success");
      setSubmitted(true);
    } catch (e: any) {
      addNotification(e.message || "Failed to save test scores", "error");
    }
  };

  // ─────────────── Delete (submitted view) with ConfirmDialog ───────────────
  const handleDeleteConfirmed = async () => {
    if (testToDeleteIndex === null) return;
    const updated = tests.filter((_, i) => i !== testToDeleteIndex);

    try {
      await persistTests(updated);
      addNotification("Test removed successfully", "success");

      if (updated.length === 0) {
        setTests([{ type: "", score: "", testDate: "" }]);
        setSubmitted(false);
      } else {
        setTests(updated);
      }
    } catch {
      addNotification("Failed to delete test", "error");
    } finally {
      setShowDialog(false);
      setTestToDeleteIndex(null);
    }
  };

  // ─────────────── UI ───────────────
  if (loading) {
    return <p className="text-center py-10 text-sm text-gray-500">Loading test scores…</p>;
  }

  if (submitted) {
    return (
      <div className="border rounded-md shadow-sm overflow-x-auto p-6 bg-white">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Your Test Scores</h2>
          <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
            Add / Edit
          </Button>
        </div>

        <table className="min-w-full text-sm border">
          <thead className="bg-gray-100 text-gray-700 font-semibold">
            <tr>
              <th className="px-4 py-2 text-left">Test</th>
              <th className="px-4 py-2 text-left">Score</th>
              <th className="px-4 py-2 text-left">Test Date</th>
              <th className="px-4 py-2 w-20">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tests.map((t, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-4 py-2">{t.type}</td>
                <td className="px-4 py-2">{t.score}</td>
                <td className="px-4 py-2">{t.testDate}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => {
                      setTestToDeleteIndex(i);
                      setShowDialog(true);
                    }}
                    className="text-red-500 hover:underline text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <ConfirmDialog
          open={showDialog}
          title="Delete Test Score?"
          description="This will permanently delete the test score. Are you sure?"
          onConfirm={handleDeleteConfirmed}
          onCancel={() => {
            setShowDialog(false);
            setTestToDeleteIndex(null);
          }}
        />
      </div>
    );
  }

  // Edit / Draft view
  return (
    <div className="space-y-6">
      {tests.map((t, idx) => (
        <div key={idx} className="relative border rounded-md p-4 bg-white shadow-sm space-y-4">
          {tests.length > 1 && (
            <button
              onClick={() => deleteDraftRow(idx)}
              className="absolute top-2 right-2 text-sm text-red-600 hover:underline"
            >
              Remove
            </button>
          )}

          <div className="grid md:grid-cols-3 gap-4">
            {/* Test Type */}
            <div>
              <Label htmlFor={`test-type-${idx}`}>Test Type</Label>
              <select
                id={`test-type-${idx}`}
                value={t.type}
                onChange={(e) => handleChange(idx, "type", e.target.value)}
                className="w-full border px-3 py-2 rounded-md bg-white"
              >
                <option value="">Select Test</option>
                {testTypes.map((tt) => (
                  <option key={tt} value={tt}>
                    {tt}
                  </option>
                ))}
              </select>
            </div>

            {/* Score */}
            <InputGroup
              label="Score"
              value={t.score}
              onChange={(e) => handleChange(idx, "score", e.target.value)}
            />

            {/* Date */}
            <InputGroup
              label="Test Date"
              type="date"
              value={t.testDate}
              onChange={(e) => {
                const v = e.target.value;
                if (!v || isDateValid(v)) handleChange(idx, "testDate", v);
              }}
            />
          </div>

          {/* Inline date validation hint */}
          {t.testDate && !isDateValid(t.testDate) && (
            <p className="text-xs text-red-600">Date must not be in the future.</p>
          )}
        </div>
      ))}

      <div className="flex flex-wrap gap-4">
        <Button variant="outline" onClick={addTest}>
          + Add Test
        </Button>
        <Button onClick={saveTests}>Save & Continue</Button>
      </div>
    </div>
  );
}
