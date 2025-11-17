"use client";
import { useToast } from "@/components/ui/toast-provider";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  handleAddDocument,
  handleDeleteDocument,
  handleEditDocument,
} from "@/lib/handlers/documentHandlers";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  UserIcon,
  BookIcon,
  ClipboardListIcon,
  GlobeIcon,
  PlaneIcon,
  FileIcon,
  Trash,
  Pencil,
} from "lucide-react";

interface StudentData {
  id: number;
  name: string;
  email: string;
  profile: {
    firstName: string | null;
    lastName: string | null;
    dob: string | null;
    gender: string | null;
    citizenship: string | null;
    passport: string | null;
    marital: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    province: string | null;
    country: string | null;
    zip: string | null;
    status: string;
    education: {
      degree: string;
      institution: string;
      grade: string;
      passingYear: number;
    }[];
    testScores: {
      type: string;
      score: string;
      testDate: string;
    }[];
  };
  applications: {
    id: number;
    country: string;
    university: string;
    program: string;
    intake: string;
    status: string;
  }[];
  visaRequests: {
    id: number;
    country: string;
    status: string;
    createdAt: string;
  }[];
  documents: {
    id: number;
    type: string;
    url: string | null;
    uploadedAt: string;
  }[];
}

export default function StaffStudentProfilePage() {
  const { showToast } = useToast();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingKind, setPendingKind] = useState<"app" | "visa" | null>(null);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [pendingValue, setPendingValue] = useState<string | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editDoc, setEditDoc] = useState<{
    id: number;
    type: string;
    url?: string | null;
  } | null>(null);
  const [editName, setEditName] = useState("");
  const [editUrl, setEditUrl] = useState("");

  const { id } = useParams();
  const [data, setData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [newDocName, setNewDocName] = useState("");
  const [newDocUrl, setNewDocUrl] = useState("");

  const LOCKED_STATUS = "APPROVED" as const;
  const isLockedStatus = (s: string) => s === LOCKED_STATUS;

  useEffect(() => {
    if (!id) return;
    fetch(`/api/staff/students/${id}`)
      .then((res) => res.json())
      .then((res) => setData(res.student))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (appIndex: number, newStatus: string) => {
    const app = data!.applications[appIndex];

    try {
      const res = await fetch("/api/staff/update-application-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: app.id, status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update");

      setData((prev) =>
        prev
          ? {
              ...prev,
              applications: prev.applications.map((a, i) =>
                i === appIndex ? { ...a, status: newStatus } : a
              ),
            }
          : prev
      );

      showToast({
        title: "Status Updated",
        description: `Application status changed to ${newStatus}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Update Failed",
        description: "Could not update application status.",
        type: "error",
      });
      console.error(err);
    }
  };
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-100 text-green-700";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";
      case "REQUESTED":
        return "bg-yellow-100 text-yellow-800";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const handleVisaStatusChange = async (
    visaIndex: number,
    newStatus: string
  ) => {
    const visa = data!.visaRequests[visaIndex];

    try {
      const res = await fetch("/api/staff/update-visa-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visaId: visa.id, status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update");

      const result = await res.json();

      setData((prev) =>
        prev
          ? {
              ...prev,
              visaRequests: prev.visaRequests.map((v, i) =>
                i === visaIndex ? { ...v, status: newStatus } : v
              ),
            }
          : prev
      );

      showToast({
        title: "Visa Status Updated",
        description: `Visa status changed to ${newStatus}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Update Failed",
        description: "Could not update visa status.",
        type: "error",
      });
      console.error(err);
    }
  };

  const onAppStatusSelect = (idx: number, next: string) => {
    if (!data) return;

    // If already approved, block any further change
    if (isLockedStatus(data.applications[idx].status)) {
      showToast({
        title: "Locked",
        description: "Approved study applications cannot be changed.",
        type: "info",
      });
      return;
    }

    // If switching to APPROVED, ask for confirmation
    if (next === LOCKED_STATUS) {
      setPendingKind("app");
      setPendingIndex(idx);
      setPendingValue(next);
      setConfirmOpen(true);
      return;
    }

    // Normal flow
    handleStatusChange(idx, next);
  };

  const onVisaStatusSelect = (idx: number, next: string) => {
    if (!data) return;

    // If already approved, block any further change
    if (isLockedStatus(data.visaRequests[idx].status)) {
      showToast({
        title: "Locked",
        description: "Approved visa applications cannot be changed.",
        type: "info",
      });
      return;
    }

    // If switching to APPROVED, ask for confirmation
    if (next === LOCKED_STATUS) {
      setPendingKind("visa");
      setPendingIndex(idx);
      setPendingValue(next);
      setConfirmOpen(true);
      return;
    }

    // Normal flow
    handleVisaStatusChange(idx, next);
  };

  const confirmChange = () => {
    if (pendingKind && pendingIndex !== null && pendingValue) {
      if (pendingKind === "app") {
        handleStatusChange(pendingIndex, pendingValue);
      } else {
        handleVisaStatusChange(pendingIndex, pendingValue);
      }
    }
    setConfirmOpen(false);
    setPendingKind(null);
    setPendingIndex(null);
    setPendingValue(null);
  };

  const cancelChange = () => {
    setConfirmOpen(false);
    setPendingKind(null);
    setPendingIndex(null);
    setPendingValue(null);
  };

  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!data) return <p className="text-center mt-10">Student not found.</p>;

  const { profile } = data;

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-3xl font-bold">Student Profile</h1>

      <Card className="p-6 rounded-lg shadow-md border border-gray-200 bg-white max-w-5xl mx-auto mb-8">
        <CardHeader className="flex items-center space-x-3 mb-4">
          <div className="bg-green-100 text-green-600 p-2 rounded-full">
            <UserIcon className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-800">
            General Information
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
          <p>
            <strong>Name:</strong> {data.name}
          </p>
          <p>
            <strong>Email:</strong> {data.email}
          </p>
          <p>
            <strong>Phone:</strong> {profile.phone || "-"}
          </p>
          <p>
            <strong>DOB:</strong>{" "}
            {profile.dob ? format(new Date(profile.dob), "PPP") : "-"}
          </p>
          <p>
            <strong>Gender:</strong> {profile.gender || "-"}
          </p>
          <p>
            <strong>Marital Status:</strong> {profile.marital || "-"}
          </p>
          <p>
            <strong>Citizenship:</strong> {profile.citizenship || "-"}
          </p>
          <p>
            <strong>Passport:</strong>{" "}
            <span className="font-bold text-gray-900">
              {profile.passport || "-"}
            </span>
          </p>
          <p className="sm:col-span-2">
            <strong>Address:</strong> {profile.address}, {profile.city},{" "}
            {profile.province}, {profile.country}, {profile.zip}
          </p>
          <p className="sm:col-span-2">
            <strong>Profile Status:</strong>{" "}
            <span className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs font-medium">
              {profile.status.replace(/_/g, " ")}
            </span>
          </p>
        </CardContent>
      </Card>

      <Card className="p-6 rounded-lg shadow-md border border-gray-200 bg-white max-w-5xl mx-auto mb-8">
        <CardHeader className="flex items-center space-x-3 mb-4">
          <div className="bg-blue-100 text-blue-600 p-2 rounded-full">
            <BookIcon className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-800">
            Education History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {profile.education.length === 0 ? (
            <p className="text-gray-500 italic">No education records found.</p>
          ) : (
            <div className="space-y-4">
              {profile.education.map((edu, idx) => (
                <div
                  key={idx}
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4 shadow-sm"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700">
                    <p>
                      <strong>Degree:</strong> {edu.degree}
                    </p>
                    <p>
                      <strong>Institution:</strong> {edu.institution}
                    </p>
                    <p>
                      <strong>Grade:</strong> {edu.grade}
                    </p>
                    <p>
                      <strong>Year:</strong> {edu.passingYear}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="p-6 rounded-lg shadow-md border border-gray-200 bg-white max-w-5xl mx-auto mb-8">
        <CardHeader className="flex items-center space-x-3 mb-4">
          <div className="bg-purple-100 text-purple-600 p-2 rounded-full">
            <ClipboardListIcon className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-800">
            Test Scores
          </CardTitle>
        </CardHeader>
        <CardContent>
          {profile.testScores.length === 0 ? (
            <p className="text-gray-500 italic">No test scores available.</p>
          ) : (
            <div className="space-y-4">
              {profile.testScores.map((test, idx) => (
                <div
                  key={idx}
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4 shadow-sm"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700">
                    <p>
                      <strong>Type:</strong> {test.type}
                    </p>
                    <p>
                      <strong>Score:</strong> {test.score}
                    </p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {format(new Date(test.testDate), "PPP")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="p-6 rounded-lg shadow-md border border-gray-200 bg-white max-w-6xl mx-auto mb-8">
        <CardHeader className="flex items-center space-x-3 mb-4">
          <div className="bg-yellow-100 text-yellow-600 p-2 rounded-full">
            <GlobeIcon className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-800">
            Study Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.applications.length === 0 ? (
            <p className="text-gray-500 italic">No study applications.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.applications.map((app, idx) => (
                <div
                  key={app.id}
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4 shadow-sm space-y-2 text-sm text-gray-700"
                >
                  <p>
                    <strong>Country:</strong> {app.country}
                  </p>
                  <p>
                    <strong>University:</strong> {app.university}
                  </p>
                  <p>
                    <strong>Program:</strong> {app.program}
                  </p>
                  <p>
                    <strong>Intake:</strong> {app.intake}
                  </p>

                  <div className="flex items-center gap-2 pt-2">
                    <span className="text-sm font-medium">Status:</span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold
                ${getStatusBadgeColor(app.status)}`}
                    >
                      {app.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <div className="pt-2">
                    <select
                      className={`w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-yellow-400 ${
                        isLockedStatus(app.status)
                          ? "opacity-60 cursor-not-allowed"
                          : ""
                      }`}
                      value={app.status}
                      onChange={(e) => onAppStatusSelect(idx, e.target.value)}
                      disabled={isLockedStatus(app.status)}
                      aria-disabled={isLockedStatus(app.status)}
                      title={
                        isLockedStatus(app.status)
                          ? "Approved — status is locked"
                          : undefined
                      }
                    >
                      <option value="REQUESTED">Requested</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="APPROVED">Approved</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="p-6 rounded-lg shadow-md border border-gray-200 bg-white max-w-6xl mx-auto mb-8">
        <CardHeader className="flex items-center space-x-3 mb-4">
          <div className="bg-indigo-100 text-indigo-600 p-2 rounded-full">
            <PlaneIcon className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-800">
            Visa Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.visaRequests.length === 0 ? (
            <p className="text-gray-500 italic">No visa applications.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.visaRequests.map((visa, idx) => (
                <div
                  key={idx}
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4 shadow-sm text-sm text-gray-700 space-y-2"
                >
                  <p>
                    <strong>Country:</strong> {visa.country}
                  </p>
                  <div className="flex items-center gap-2 pt-2">
                    <span className="text-sm font-medium">Status:</span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold
                ${getStatusBadgeColor(visa.status)}`}
                    >
                      {visa.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="pt-2">
                    <select
                      className={`w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-indigo-400 ${
                        isLockedStatus(visa.status)
                          ? "opacity-60 cursor-not-allowed"
                          : ""
                      }`}
                      value={visa.status}
                      onChange={(e) => onVisaStatusSelect(idx, e.target.value)}
                      disabled={isLockedStatus(visa.status)}
                      aria-disabled={isLockedStatus(visa.status)}
                      title={
                        isLockedStatus(visa.status)
                          ? "Approved — status is locked"
                          : undefined
                      }
                    >
                      <option value="REQUESTED">Requested</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="APPROVED">Approved</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Card className="p-6 rounded-lg shadow-md border border-gray-200 bg-white max-w-4xl mx-auto mb-8">
        <CardHeader className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-pink-100 text-pink-600 p-2 rounded-full">
              <FileIcon className="h-5 w-5" />
            </div>
            <CardTitle className="text-xl font-semibold text-gray-800">
              Uploaded Documents
            </CardTitle>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">+ Add Document</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload New Document</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="doc-name">Document Name</Label>
                  <Input
                    id="doc-name"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                    placeholder="e.g., Passport, IELTS Result"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="doc-url">Document URL (Optional)</Label>
                  <Input
                    id="doc-url"
                    value={newDocUrl}
                    onChange={(e) => setNewDocUrl(e.target.value)}
                    placeholder="https://example.com/document.pdf"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  onClick={() =>
                    handleAddDocument({
                      userId: data?.id,
                      newDocName,
                      newDocUrl,
                      setData,
                      showToast,
                      setOpen,
                      resetFields: () => {
                        setNewDocName("");
                        setNewDocUrl("");
                      },
                    })
                  }
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {data.documents.length === 0 ? (
            <p className="text-gray-500 italic">No documents uploaded.</p>
          ) : (
            <ul className="space-y-2">
              {data.documents.map((doc, idx) => (
                <li
                  key={idx}
                  className="flex justify-between items-center bg-gray-50 border border-gray-200 rounded px-4 py-2 hover:shadow-sm transition"
                >
                  <div className="text-sm text-gray-700">
                    <span className="font-medium">{doc.type}</span>:{" "}
                    {doc.url ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline break-all"
                      >
                        {doc.url}
                      </a>
                    ) : (
                      <span className="text-gray-500 italic">No URL</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {/* Edit button */}
                    <button
                      className="text-blue-500 hover:text-blue-700"
                      onClick={() => {
                        setEditDoc(doc);
                        setEditName(doc.type);
                        setEditUrl(doc.url || "");
                        setEditOpen(true);
                      }}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {/* Delete button */}
                    <button
                      className="text-red-500 hover:text-red-700"
                      onClick={() =>
                        handleDeleteDocument({
                          id: doc.id,
                          type: doc.type,
                          setData,
                          showToast,
                        })
                      }
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {pendingKind === "visa"
                ? "Approve this visa application?"
                : "Approve this study application?"}
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to change the application status to
              Approved? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={cancelChange}>
              No, go back
            </Button>
            <Button onClick={confirmChange}>Yes, approve</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Document</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-doc-name">Document Name</Label>
              <Input
                id="edit-doc-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="edit-doc-url">Document URL</Label>
              <Input
                id="edit-doc-url"
                value={editUrl}
                onChange={(e) => setEditUrl(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              onClick={() => {
                if (!editDoc) return;
                handleEditDocument({
                  id: editDoc.id,
                  newName: editName,
                  newUrl: editUrl,
                  setData,
                  showToast,
                  close: () => setEditOpen(false),
                });
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
