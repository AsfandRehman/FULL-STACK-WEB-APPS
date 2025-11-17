// e.g. src/app/client/profile/components/EducationHistory.tsx
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import InputGroup from "./InputGroup";
import { useNotification } from "@/lib/NotificationContext";

type EducationField = "degree" | "institution" | "grade" | "passingYear";

interface EducationEntry {
  degree: string;
  institution: string;
  grade: string;
  passingYear: string; // keep as string in UI; convert on server
}

export default function EducationHistory() {
  const [entries, setEntries] = useState<EducationEntry[]>([
    { degree: "", institution: "", grade: "", passingYear: "" },
  ]);
  const [submitted, setSubmitted] = useState(false);
  const { addNotification } = useNotification();

  const degrees = ["Matriculation", "Intermediate", "Bachelor", "Master", "MPhil", "PhD"];

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/profile/education", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          if (res.status === 401) addNotification("Please sign in again.", "error");
          return;
        }

        const data = await res.json();
        if (cancelled) return;

        if (Array.isArray(data.education) && data.education.length) {
          const cleaned = data.education.map((e: any) => ({
            degree: e.degree ?? "",
            institution: e.institution ?? "",
            grade: e.grade ?? "",
            passingYear: String(e.passingYear ?? ""),
          }));
          setEntries(cleaned);
          setSubmitted(true);
        }
      } catch {
        addNotification("Failed to fetch education history", "error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [addNotification]);

  const handleChange = (index: number, field: EducationField, value: string) => {
    setEntries((prev) => prev.map((e, i) => (i === index ? { ...e, [field]: value } : e)));
  };

  const addEntry = () =>
    setEntries((prev) => [...prev, { degree: "", institution: "", grade: "", passingYear: "" }]);

  const deleteEntry = (index: number) => {
    setEntries((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const isYearValid = (year: string) => {
    const currentYear = new Date().getFullYear();
    const y = Number(year);
    return Number.isInteger(y) && y >= 1900 && y <= currentYear;
  };

  const isValidEntry = (e: EducationEntry) =>
    e.degree.trim() && e.institution.trim() && e.grade.trim() && isYearValid(e.passingYear);

  const saveEducation = async () => {
    if (entries.some((e) => !isValidEntry(e))) {
      addNotification("Please complete all fields with a valid year.", "error");
      return;
    }

    try {
      const res = await fetch("/api/profile/education", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ education: entries }),
      });

      const data = await res.json();

      if (res.ok) {
        addNotification("Education saved successfully.", "success");
        setSubmitted(true);
      } else {
        addNotification(data?.error || "Failed to save education", "error");
      }
    } catch {
      addNotification("Network error while saving", "error");
    }
  };

  return (
    <div className="space-y-6">
      {submitted ? (
        <div className="border rounded-md shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Education History</h2>
            <Button size="sm" variant="outline" onClick={() => setSubmitted(false)}>
              Edit
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border">
              <thead className="bg-gray-100 text-gray-700 font-semibold">
                <tr>
                  <th className="px-4 py-2 text-left">Degree</th>
                  <th className="px-4 py-2 text-left">Institution</th>
                  <th className="px-4 py-2 text-left">Grade</th>
                  <th className="px-4 py-2 text-left">Passing Year</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {entries.map((e, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-2">{e.degree}</td>
                    <td className="px-4 py-2">{e.institution}</td>
                    <td className="px-4 py-2">{e.grade}</td>
                    <td className="px-4 py-2">{e.passingYear}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          {entries.map((entry, idx) => (
            <div key={idx} className="relative border rounded-md p-4 space-y-4 bg-white shadow-sm">
              {entries.length > 1 && (
                <button
                  onClick={() => deleteEntry(idx)}
                  className="absolute top-2 right-2 text-sm text-red-600 hover:underline"
                >
                  Remove
                </button>
              )}

              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label htmlFor={`degree-${idx}`} className="text-sm font-medium text-gray-700 block mb-1">
                    Degree
                  </label>
                  <select
                    id={`degree-${idx}`}
                    value={entry.degree}
                    onChange={(e) => handleChange(idx, "degree", e.target.value)}
                    className="w-full border px-3 py-2 rounded-md bg-white"
                  >
                    <option value="">Select Degree</option>
                    {degrees.map((deg) => (
                      <option key={deg} value={deg}>
                        {deg}
                      </option>
                    ))}
                  </select>
                </div>

                <InputGroup
                  label="Institution"
                  value={entry.institution}
                  onChange={(e) => handleChange(idx, "institution", e.target.value)}
                />

                <InputGroup
                  label="Grade / Marks"
                  value={entry.grade}
                  onChange={(e) => handleChange(idx, "grade", e.target.value)}
                />

                <InputGroup
                  label="Passing Year"
                  type="number"
                  value={entry.passingYear}
                  onChange={(e) => handleChange(idx, "passingYear", e.target.value)}
                />
              </div>
              {!isYearValid(entry.passingYear) && entry.passingYear && (
                <p className="text-xs text-red-600">Enter a valid year between 1900 and {new Date().getFullYear()}.</p>
              )}
            </div>
          ))}

          <div className="flex flex-wrap gap-4">
            <Button variant="outline" onClick={addEntry}>
              + Add More
            </Button>
            <Button onClick={saveEducation}>Save & Continue</Button>
          </div>
        </>
      )}
    </div>
  );
}
