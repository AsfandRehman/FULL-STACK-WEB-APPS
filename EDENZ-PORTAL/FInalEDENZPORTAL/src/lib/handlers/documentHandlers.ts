// lib/handlers/documentHandlers.ts
export async function handleAddDocument({
  userId,
  newDocName,
  newDocUrl,
  setData,
  showToast,
  setOpen,
  resetFields,
}: {
  userId: number;
  newDocName: string;
  newDocUrl: string;
  setData: Function;
  showToast: Function;
  setOpen: Function;
  resetFields: () => void;
}) {
  try {
    const res = await fetch("/api/staff/add-document", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, type: newDocName, url: newDocUrl }),
    });

    if (!res.ok) throw new Error("Failed to save");

    const addedDoc = await res.json();

    setData((prev: any) =>
      prev ? { ...prev, documents: [...prev.documents, addedDoc] } : prev
    );

    showToast({
      title: "Document Added",
      description: `Document "${newDocName}" added successfully.`,
      variant: "success",
    });

    setOpen(false);
    resetFields();
  } catch (err) {
    console.error(err);
    showToast({
      title: "Failed to add document",
      description: "Something went wrong.",
      variant: "destructive",
    });
  }
}

export async function handleDeleteDocument({
  id,
  type,
  setData,
  showToast,
}: {
  id: number;
  type: string;
  setData: Function;
  showToast: Function;
}) {
  try {
    const res = await fetch(`/api/staff/delete-document?id=${id}`, {
      method: "DELETE",
    });

    if (!res.ok) throw new Error("Failed to delete");

    setData((prev: any) =>
      prev ? { ...prev, documents: prev.documents.filter((d: any) => d.id !== id) } : prev
    );

    showToast({
      title: "Document Deleted",
      description: `"${type}" was removed.`,
      variant: "success",
    });
  } catch (err) {
    console.error(err);
    showToast({
      title: "Error",
      description: "Could not delete document.",
      variant: "destructive",
    });
  }
}


export async function handleEditDocument({
  id,
  newName,
  newUrl,
  setData,
  showToast,
  close,
}: {
  id: number;
  newName: string;
  newUrl?: string;
  setData: any;
  showToast: (opts: {
    title: string;
    description?: string;
    variant?: "success" | "destructive" | "info" | "default";
  }) => void;
  close: () => void;
}) {
  try {
    // Basic URL hygiene (optional)
    const body: { type: string; url?: string | null } = { type: newName.trim() };
    const trimmed = (newUrl ?? "").trim();
    body.url = trimmed.length ? trimmed : null;

    const res = await fetch(`/api/staff/documents/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error || "Failed to update document");
    }

    const updated = await res.json();

    // Optimistic UI: update the item in local state
    setData((prev: any) =>
      prev
        ? {
            ...prev,
            documents: prev.documents.map((d: any) =>
              d.id === id ? { ...d, type: updated.type, url: updated.url } : d
            ),
          }
        : prev
    );

    showToast({
      title: "Document updated",
      description: `"${updated.type}" saved successfully.`,
      variant: "success",
    });
    close();
  } catch (e: any) {
    showToast({
      title: "Update failed",
      description: e?.message || "Could not update document.",
      variant: "destructive",
    });
  }
}
