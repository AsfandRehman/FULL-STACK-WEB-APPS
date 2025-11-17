"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/toast-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function RegisterStudentPage() {
  const [credentials, setCredentials] = useState<{
    email: string;
    password: string;
  } | null>(null);
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      showToast("All fields are required.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      showToast("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/staff/register-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to register student");

      showToast("Student registered successfully!");
      setCredentials({ email: form.email, password: form.password });
      setForm({ name: "", email: "", password: "", confirmPassword: "" });
    } catch (err: any) {
      showToast(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white px-6 py-10 flex justify-center items-start">
      <div className="w-full max-w-4xl space-y-8">
        <h1 className="text-2xl font-semibold text-green-700">
          Register a New Student
        </h1>

        <Card className="shadow-lg border border-green-100">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Student Registration Form
            </CardTitle>
          </CardHeader>

          <CardContent className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Student full name"
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="student@example.com"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="Password"
              />
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={(e) =>
                  handleChange("confirmPassword", e.target.value)
                }
                placeholder="Re-enter password"
              />
            </div>

            <div className="col-span-2 mt-4">
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "Registering..." : "Register Student"}
              </Button>
            </div>

            {credentials && (
              <div className="col-span-2 mt-6 p-4 border border-green-300 bg-green-50 rounded-md text-green-800 space-y-1">
                <p className="font-semibold text-sm">
                  Student Registered Successfully!
                </p>
                <p>
                  <strong>Email:</strong> {credentials.email}
                </p>
                <p>
                  <strong>Password:</strong> {credentials.password}
                </p>
                <p className="text-xs text-muted-foreground">
                  Please provide these login credentials to the student.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
