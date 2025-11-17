"use client";

import { useState } from "react";
import GeneralInfo from "./GeneralInfo";
import EducationHistory from "./EducationHistory";
import TestScores from "./TestScores";
import UploadDocuments from "./UploadDocuments";

export default function ProfilePage() {
  const [step, setStep] = useState("General Information");

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full">
      <aside className="w-full md:w-64 border-r border-gray-200">
        <div className="p-4 font-semibold text-lg">My Profile</div>
        <nav className="flex flex-col gap-1 p-4 text-sm">
          {["General Information", "Education History", "Test Scores", "Upload Documents"].map((label) => (
            <button
              key={label}
              onClick={() => setStep(label)}
              className={`text-left px-3 py-2 rounded-md transition ${
                step === label ? "bg-orange-100 text-orange-600 font-medium" : "hover:bg-gray-100 text-gray-700"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </aside>

      <section className="flex-1 space-y-6 p-4">
        {step === "General Information" && <GeneralInfo />}
        {step === "Education History" && <EducationHistory />}
        {step === "Test Scores" && <TestScores />}
        {step === "Upload Documents" && <UploadDocuments />}
      </section>
    </div>
  );
}
