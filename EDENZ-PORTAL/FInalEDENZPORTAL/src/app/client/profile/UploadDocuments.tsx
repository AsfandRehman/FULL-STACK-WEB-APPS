// e.g. src/app/client/profile/components/StudentDocumentURLPage.tsx
"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface DocumentItem {
  id: number;
  type: string;
  url?: string | null;
  uploadedAt: string;
}

export default function StudentDocumentURLPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [urls, setUrls] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/profile/upload-documents", {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok && data.success) {
          const docs: DocumentItem[] = data.documents ?? [];
          setDocuments(docs);
          const map: Record<number, string> = {};
          docs.forEach((d) => {
            map[d.id] = d.url ?? "";
          });
          setUrls(map);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleUrlSubmit = async (docId: number) => {
    const res = await fetch("/api/profile/update-doc-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ documentId: docId, url: urls[docId] }),
    });

    if (res.ok) {
      alert("URL saved!");
    } else {
      const j = await res.json().catch(() => ({}));
      alert(j.error || "Failed to save URL.");
    }
  };

  if (loading) return <p className="text-center">Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-md shadow">
      <h2 className="text-2xl font-bold mb-6">Uploaded Documents from Staff</h2>

      {documents.length === 0 ? (
        <p className="text-gray-600">No documents uploaded by staff yet.</p>
      ) : (
        <div className="space-y-6">
          {documents.map((doc) => (
            <div key={doc.id} className="border p-4 rounded-md">
              <p className="font-semibold">{doc.type}</p>

              {doc.url && (
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline text-sm"
                >
                  View Document
                </a>
              )}

              <div className="mt-3 space-y-2">
                <Label htmlFor={`url-${doc.id}`}>Your URL</Label>
                <Input
                  id={`url-${doc.id}`}
                  value={urls[doc.id] || ""}
                  onChange={(e) =>
                    setUrls((prev) => ({ ...prev, [doc.id]: e.target.value }))
                  }
                  placeholder="https://example.com/your-version"
                />
                <Button size="sm" onClick={() => handleUrlSubmit(doc.id)} className="mt-1">
                  Save URL
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
