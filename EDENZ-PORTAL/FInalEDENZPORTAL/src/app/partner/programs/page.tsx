"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast-provider";
import { DialogTitle } from "@radix-ui/react-dialog";

export default function ProgramsPage() {
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [programs, setPrograms] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const { showToast } = useToast();

  const [form, setForm] = useState({
    countryName: "",
    universityName: "",
    visaPolicy: "",
    requirements: "",
    workPermit: "",
    programNames: "",
  });

  const fetchPrograms = async () => {
    const res = await fetch("/api/staff/programs");
    const data = await res.json();
    setPrograms(data.countries || []);
  };

  useEffect(() => {
    fetchPrograms();
  }, []);
  const handleDelete = async (universityId: number) => {
    try {
      const res = await fetch(`/api/staff/programs/${universityId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        showToast("University deleted");
        fetchPrograms(); // refresh list
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to delete");
      }
    } catch (err) {
      console.error(err);
      showToast("Server error");
    }
  };

  const handleSubmit = async () => {
    const res = await fetch("/api/staff/programs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        programNames: form.programNames.split(",").map((p) => p.trim()),
      }),
    });

    const data = await res.json();
    if (res.ok) {
      showToast("Program added");
      setOpen(false);
      setForm({
        countryName: "",
        universityName: "",
        visaPolicy: "",
        requirements: "",
        workPermit: "",
        programNames: "",
      });
      fetchPrograms();
    } else {
      showToast(data.error || "Something went wrong");
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Country Tabs */}
      {programs.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {programs
            .filter((c) => c.universities.length > 0) // 👈 Only show countries with universities
            .map((country) => (
              <button
                key={country.name}
                onClick={() => setSelectedCountry(country.name)}
                className={`px-4 py-1 rounded-full border text-sm ${
                  selectedCountry === country.name
                    ? "bg-[#3daf84] text-white"
                    : "bg-white text-black border-gray-300"
                }`}
              >
                {country.name}
              </button>
            ))}

          <button
            onClick={() => setSelectedCountry(null)}
            className={`px-4 py-1 rounded-full border text-sm ${
              selectedCountry === null
                ? "bg-[#3daf84] text-white"
                : "bg-white text-black border-gray-300"
            }`}
          >
            All
          </button>
        </div>
      )}

      

      {/* List Programs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {programs
          .filter(
            (country) =>
              (selectedCountry ? country.name === selectedCountry : true) &&
              country.universities.length > 0
          )
          .map((country) =>
            country.universities.map((uni: any) => (
              <div
                key={uni.id}
                className="border p-4 rounded-md shadow-sm bg-white"
              >
                <p className="font-bold text-lg">{uni.name}</p>
                <p className="text-sm text-gray-600 mb-1">
                  <strong>Visa:</strong> {uni.visaPolicy}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <strong>Requirements:</strong> {uni.requirements}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <strong>Work Permit:</strong> {uni.workPermit}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Programs:</strong>{" "}
                  <span className="text-black">
                    {uni.programs.map((p: any) => p.name).join(", ")}
                  </span>
                </p>
              
              </div>
            ))
          )}
      </div>
    </div>
  );
}
