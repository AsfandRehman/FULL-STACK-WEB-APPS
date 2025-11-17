export async function updateUser(id: number, data: { name: string; email: string; password?: string }) {
  const res = await fetch(`/api/users/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || "Failed to update user");
  }

  return res.json();
}
