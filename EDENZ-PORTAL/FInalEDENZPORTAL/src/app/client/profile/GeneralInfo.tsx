// src/app/client/profile/components/GeneralInfo.tsx (or wherever it lives)
"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import InputGroup from "./InputGroup";
import { useNotification } from "@/lib/NotificationContext";

export default function GeneralInfo() {
  const { addNotification } = useNotification();

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    dob: "",
    citizenship: "",
    passport: "",
    marital: "",
    gender: "",
    address: "",
    city: "",
    zip: "",
    country: "",
    province: "",
    phone: "",
  });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/profile/general-info", {
          method: "GET",
          credentials: "include", // send NextAuth cookies
        });

        if (!res.ok) {
          setLoading(false);
          return;
        }

        const data = await res.json();
        if (cancelled) return;

        if (data?.profile) {
          // normalize nulls to ""
          const cleaned = Object.fromEntries(
            Object.entries(data.profile).map(([k, v]) => [k, v ?? ""])
          ) as Record<string, string>;

          setForm((prev) => ({
            ...prev,
            ...cleaned,
            dob: data.profile.dob ? String(data.profile.dob).slice(0, 10) : "",
          }));

          if (data.profile.firstName) {
            setIsSubmitted(true);
          }
        }
      } catch {
        // optional: show a toast here
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const isFormValid = () => {
    const required = [
      "firstName",
      "lastName",
      "dob",
      "citizenship",
      "passport",
      "marital",
      "gender",
      "address",
      "city",
      "country",
    ];
    return required.every((f) => form[f as keyof typeof form]?.trim());
  };

  const saveInfo = async () => {
    if (!isFormValid()) {
      addNotification("Please fill out all required fields.", "error");
      return;
    }

    try {
      const res = await fetch("/api/profile/general-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // send NextAuth cookies
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        addNotification("Saved successfully!", "success");
        setIsSubmitted(true);
      } else {
        addNotification(data?.error || "Something went wrong", "error");
      }
    } catch {
      addNotification("Network error", "error");
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-gray-500">Loading...</div>;
  }

  if (isSubmitted) {
    return (
      <div className="border border-gray-200 rounded-md shadow-sm p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="font-semibold text-lg">Your Profile</h2>
          <Button variant="outline" size="sm" onClick={() => setIsSubmitted(false)}>
            Edit Information
          </Button>
        </div>

        <div className="overflow-x-auto border rounded-lg shadow-sm">
          <table className="min-w-full table-fixed border-collapse text-sm">
            <thead className="bg-gray-50 text-gray-600 font-medium">
              <tr>
                <th className="text-left px-4 py-3 w-1/3">Field</th>
                <th className="text-left px-4 py-3">Value</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {[
                ["First Name", form.firstName],
                ["Middle Name", form.middleName],
                ["Last Name", form.lastName],
                ["Date of Birth", form.dob],
                ["Citizenship", form.citizenship],
                ["Passport Number", form.passport],
                ["Marital Status", form.marital],
                ["Gender", form.gender],
                ["Address", form.address],
                ["City", form.city],
                ["Zip Code", form.zip],
                ["Country", form.country],
                ["Province/State", form.province],
                ["Phone Number", form.phone],
              ].map(([label, value], idx) => (
                <tr
                  key={label}
                  className={idx % 2 === 0 ? "bg-white" : "bg-gray-50 hover:bg-gray-100"}
                >
                  <td className="px-4 py-3 font-medium text-gray-700 whitespace-nowrap">
                    {label}
                  </td>
                  <td className="px-4 py-3 text-gray-900 break-words">{value || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Personal Info */}
      <div className="border border-gray-200 rounded-md shadow-sm p-6 space-y-4">
        <h2 className="font-semibold text-base">Personal Information</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <InputGroup label="First name" required value={form.firstName} onChange={(e) => handleChange("firstName", e.target.value)} />
          <InputGroup label="Middle name" value={form.middleName} onChange={(e) => handleChange("middleName", e.target.value)} />
          <InputGroup label="Last name" required value={form.lastName} onChange={(e) => handleChange("lastName", e.target.value)} />
          <InputGroup label="Date of birth" type="date" required value={form.dob} onChange={(e) => handleChange("dob", e.target.value)} />
          <InputGroup label="Country of citizenship" required value={form.citizenship} onChange={(e) => handleChange("citizenship", e.target.value)} />
          <InputGroup label="Passport number" required value={form.passport} onChange={(e) => handleChange("passport", e.target.value)} />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="marital-status">Marital Status *</Label>
            <div id="marital-status" className="flex gap-4">
              {["Single", "Married"].map((status) => (
                <label key={status} className="text-sm">
                  <input
                    type="radio"
                    name="marital"
                    className="mr-1"
                    checked={form.marital === status}
                    onChange={() => handleChange("marital", status)}
                  />
                  {status}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gender">Gender *</Label>
            <div id="gender" className="flex gap-4">
              {["Male", "Female"].map((g) => (
                <label key={g} className="text-sm">
                  <input
                    type="radio"
                    name="gender"
                    className="mr-1"
                    checked={form.gender === g}
                    onChange={() => handleChange("gender", g)}
                  />
                  {g}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Address Info */}
      <div className="border border-gray-200 rounded-md shadow-sm p-6 space-y-4">
        <h2 className="font-semibold text-base">Address Detail</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <InputGroup label="Address" required value={form.address} onChange={(e) => handleChange("address", e.target.value)} />
          <InputGroup label="City / Town" required value={form.city} onChange={(e) => handleChange("city", e.target.value)} />
          <InputGroup label="Postal / Zip code" value={form.zip} onChange={(e) => handleChange("zip", e.target.value)} />
          <InputGroup label="Country" required value={form.country} onChange={(e) => handleChange("country", e.target.value)} />
          <InputGroup label="Province / State" value={form.province} onChange={(e) => handleChange("province", e.target.value)} />
          <InputGroup label="Phone number" value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} />
        </div>
      </div>

      <Button className="mt-4" onClick={saveInfo}>
        Save & Continue
      </Button>
    </div>
  );
}
