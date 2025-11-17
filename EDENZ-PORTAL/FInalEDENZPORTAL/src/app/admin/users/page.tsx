"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash, Eye, RotateCcw, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { updateUser } from "@/lib/api/updateUser";

type UserRole = "STUDENT" | "PARTNER" | "STAFF";

interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  lastLogin: string | null;
}

export default function AdminUsersPage() {
  const [tab, setTab] = useState<UserRole>("STUDENT");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", password: "" });
  const [confirmDelete, setConfirmDelete] = useState<User | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    params.append("role", tab);
    if (search.trim()) params.append("search", search.trim());

    const res = await fetch(`/api/users?${params.toString()}`);
    const data = await res.json();
    setUsers(
      data.map((u: any) => ({
        ...u,
        status: u.deletedAt ? "Soft Deleted" : "Active",
        lastLogin: u.lastLogin ? new Date(u.lastLogin).toDateString() : "N/A",
      }))
    );
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [tab, search]);

  const handleEdit = (user: User) => {
    setEditUser(user);
    setEditForm({ name: user.name, email: user.email, password: "" });
  };

  const handleSave = async () => {
    if (!editUser) return;
    try {
      await updateUser(editUser.id, editForm);
      setEditUser(null);
      fetchUsers();
    } catch (err) {
      alert("Failed to update user");
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await fetch(`/api/users/${confirmDelete.id}`, {
        method: "DELETE",
      });
      setConfirmDelete(null);
      fetchUsers();
    } catch (err) {
      alert("Failed to delete user");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1A7F5A]">User Management</h1>
        <p className="text-sm text-gray-600">
          Manage students, partners, and processing staff.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="STUDENT" value={tab} onValueChange={(v) => setTab(v as UserRole)}>
            <TabsList className="mb-4">
              <TabsTrigger value="STUDENT">Students</TabsTrigger>
              <TabsTrigger value="PARTNER">Partners</TabsTrigger>
              <TabsTrigger value="STAFF">Staff</TabsTrigger>
            </TabsList>

            <TabsContent value={tab}>
              <div className="mb-4">
                <Input
                  placeholder="Search by name or email..."
                  className="w-full max-w-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="text-gray-500 border-b">
                      <th className="py-2">Name</th>
                      <th className="py-2">Email</th>
                      <th className="py-2">Status</th>
                      <th className="py-2">Last Login</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={5} className="text-center py-6">
                          Loading...
                        </td>
                      </tr>
                    ) : users.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-6 text-muted-foreground">
                          No users found.
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr
                          key={user.id}
                          className={`border-b ${user.status === "Soft Deleted" ? "opacity-50 line-through" : ""}`}
                        >
                          <td className="py-2">{user.name}</td>
                          <td className="py-2">{user.email}</td>
                          <td className="py-2">{user.status}</td>
                          <td className="py-2">{user.lastLogin}</td>
                          <td className="py-2 space-x-2">
                            <Button variant="outline" size="sm" onClick={() => handleEdit(user)}>
                              <Pencil className="w-4 h-4 mr-1" /> Edit
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => setConfirmDelete(user)}>
                              <Trash className="w-4 h-4 mr-1" /> Delete
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {editUser && (
        <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Full Name"
              />
              <Input
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                placeholder="Email"
              />
              <Input
                value={editForm.password}
                onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                placeholder="New Password (optional)"
                type="password"
              />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setEditUser(null)}>Cancel</Button>
                <Button onClick={handleSave}>Save Changes</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {confirmDelete && (
        <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Delete</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p>Are you sure you want to delete <strong>{confirmDelete.name}</strong>?</p>
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Cancel</Button>
                <Button variant="destructive" onClick={handleDelete}>Delete</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
