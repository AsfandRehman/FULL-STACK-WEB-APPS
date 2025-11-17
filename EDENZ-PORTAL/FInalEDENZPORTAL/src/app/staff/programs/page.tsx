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

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Programs</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Add Program</Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-6 rounded-lg">
            <div className="space-y-4">
              <DialogTitle className="text-xl font-semibold text-center">
                Add New Program
              </DialogTitle>

              {/* Form Fields */}
              <div className="space-y-3">
                {[
                  { label: "Country Name", name: "countryName" },
                  { label: "University Name", name: "universityName" },
                ].map((field) => (
                  <div key={field.name}>
                    <Label htmlFor={field.name}>{field.label}</Label>
                    <Input
                      value={(form as any)[field.name]}
                      onChange={(e) =>
                        setForm({ ...form, [field.name]: e.target.value })
                      }
                    />
                  </div>
                ))}

                <div>
                  <Label htmlFor="visa">Visa Policy</Label>
                  <Textarea
                    value={form.visaPolicy}
                    onChange={(e) =>
                      setForm({ ...form, visaPolicy: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="visa">Requirements</Label>
                  <Textarea
                    value={form.requirements}
                    onChange={(e) =>
                      setForm({ ...form, requirements: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="visa">Work Permit</Label>
                  <Textarea
                    value={form.workPermit}
                    onChange={(e) =>
                      setForm({ ...form, workPermit: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="visa">Program Names (comma separated)</Label>
                  <Input
                    value={form.programNames}
                    onChange={(e) =>
                      setForm({ ...form, programNames: e.target.value })
                    }
                  />
                </div>

                <Button className="w-full mt-4" onClick={handleSubmit}>
                  Submit
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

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
                <Button
                  variant="destructive"
                  className="mt-3"
                  onClick={() => handleDelete(uni.id)}
                >
                  Delete University
                </Button>
              </div>
            ))
          )}
      </div>
    </div>
  );
}
