"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";

export default function StartApplicationRequestForm() {
  const [form, setForm] = useState({ country: "", university: "", course: "" });
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [isEligible, setIsEligible] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    let cancelled = false;

    const checkProfileCompletion = async () => {
      try {
        const res = await fetch("/api/profile/completion", {
          method: "GET",
          credentials: "include", // send NextAuth cookies
        });

        if (!res.ok) {
          if (res.status === 401) showToast("Please sign in to continue.");
          if (!cancelled) setIsEligible(false);
          return;
        }

        const data = await res.json();
        if (!cancelled) setIsEligible((data?.completedSteps ?? 0) >= 2);
      } catch {
        if (!cancelled) setIsEligible(false);
      } finally {
        if (!cancelled) setChecking(false);
      }
    };

    checkProfileCompletion();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.country || !form.university || !form.course) {
      showToast("All fields are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/student/application-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // send NextAuth cookies
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Request failed");

      showToast("Application request sent successfully");
      setForm({ country: "", university: "", course: "" });
    } catch (err: any) {
      showToast(err?.message || "Failed to send request");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Checking your profile...</p>
      </div>
    );
  }

  if (!isEligible) {
    return (
      <Alert variant="destructive" className="max-w-xl mx-auto mt-12">
        <AlertCircle className="h-5 w-5" />
        <AlertTitle>Incomplete Profile</AlertTitle>
        <AlertDescription>
          Please complete your General Info, Education History, and Test Scores before requesting a new application.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-2xl border border-green-100 bg-white/80 shadow-xl backdrop-blur-md rounded-2xl">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-bold text-green-800">
            Request a New Application
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Fill out the details below to start your new visa application request.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-5">
            <div>
              <Label htmlFor="country">Destination Country</Label>
              <Input
                id="country"
                value={form.country}
                onChange={(e) => handleChange("country", e.target.value)}
                placeholder="e.g. Canada"
              />
            </div>

            <div>
              <Label htmlFor="university">Target University</Label>
              <Input
                id="university"
                value={form.university}
                onChange={(e) => handleChange("university", e.target.value)}
                placeholder="e.g. University of Toronto"
              />
            </div>

            <div>
              <Label htmlFor="course">Program / Course</Label>
              <Input
                id="course"
                value={form.course}
                onChange={(e) => handleChange("course", e.target.value)}
                placeholder="e.g. Computer Science"
              />
            </div>
          </div>

          <Button
            className="w-full bg-green-600 hover:bg-green-700 text-white text-base py-3 rounded-lg font-medium transition-all"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="animate-spin w-4 h-4" />
                Sending...
              </span>
            ) : (
              "Submit Application Request"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
