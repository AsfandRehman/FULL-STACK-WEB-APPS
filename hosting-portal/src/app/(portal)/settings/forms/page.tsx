"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Save, RefreshCw, ChevronDown, ChevronRight, Settings2, Search, X } from "lucide-react";

// ===== Utility
function cx(...cls: (string | false | null | undefined)[]) {
  return cls.filter(Boolean).join(" ");
}

// ===== Types must align with your API contract'

export type OptionInput = {
  text: string;
  optionType?: "TEXT" | "URL";
};

export type QuestionInput = {
  name: string;
  responseType?: "TEXT" | "OPTION" | "MULTI_COLOR"; // mirrors Prisma enum
  allowMultipleOptions?: boolean;
  options?: OptionInput[];
};

export type QuestionTypeInput = {
  name: string;
  questions?: QuestionInput[];
};

export type CreateFormInput = {
  name: string;
  questionTypes?: QuestionTypeInput[];
};

export type FormListItem = { id: number; name: string; createdAt: string; updatedAt: string };

// ===== Small UI primitives (tailwind only)
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "soft" }>
  = ({ className, variant = "primary", ...props }) => (
    <button
      className={cx(
        "inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium shadow-sm transition-all",
        variant === "primary" && "bg-black text-white hover:bg-neutral-800",
        variant === "ghost" && "bg-transparent text-neutral-700 hover:bg-neutral-100",
        variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
        variant === "soft" && "bg-neutral-100 text-neutral-800 hover:bg-neutral-200",
        className
      )}
      {...props}
    />
  );

const Field: React.FC<{ label: string; children: React.ReactNode; hint?: string }>
  = ({ label, children, hint }) => (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-neutral-600">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-neutral-400">{hint}</span>}
    </label>
  );

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input {...props} className={cx("w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black", className)} />
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className, children, ...props }) => (
  <select {...props} className={cx("w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black", className)}>
    {children}
  </select>
);

const Card: React.FC<{ title?: string; right?: React.ReactNode; className?: string; children: React.ReactNode }> = ({ title, right, className, children }) => (
  <div className={cx("rounded-2xl border border-neutral-200 bg-white shadow-sm", className)}>
    {(title || right) && (
      <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
        <h3 className="text-sm font-semibold text-neutral-800">{title}</h3>
        {right}
      </div>
    )}
    <div className="p-4">{children}</div>
  </div>
);

const Divider = () => <div className="h-px w-full bg-neutral-200" />;

// ===== Recursive Editor Components
function OptionsEditor({ q, onChange }: { q: QuestionInput; onChange: (next: QuestionInput) => void }) {
  const ensureOptions = () => onChange({ ...q, options: q.options ?? [{ text: "" }] });
  if (q.responseType !== "OPTION") return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-neutral-600">Options</label>
        <Button variant="soft" onClick={() => ensureOptions()}>Init</Button>
      </div>
      {(q.options ?? []).map((opt, i) => (
        <div key={i} className="grid grid-cols-12 items-center gap-2">
          <div className="col-span-7">
            <Input
              placeholder={`Option ${i + 1}`}
              value={opt.text}
              onChange={(e) => {
                const next = [...(q.options ?? [])];
                next[i] = { ...opt, text: e.target.value };
                onChange({ ...q, options: next });
              }}
            />
          </div>
          <div className="col-span-4">
            <Select
              value={opt.optionType ?? "TEXT"}
              onChange={(e) => {
                const next = [...(q.options ?? [])];
                next[i] = { ...opt, optionType: e.target.value as any };
                onChange({ ...q, options: next });
              }}
            >
              <option value="TEXT">TEXT</option>
              <option value="URL">URL</option>
            </Select>
          </div>
          <div className="col-span-1 flex items-center justify-end">
            <Button
              variant="ghost"
              onClick={() => {
                const next = (q.options ?? []).filter((_, idx) => idx !== i);
                onChange({ ...q, options: next });
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
      <Button
        variant="soft"
        onClick={() => onChange({ ...q, options: [...(q.options ?? []), { text: "", optionType: "TEXT" }] })}
      >
        <Plus className="h-4 w-4" /> Add option
      </Button>
    </div>
  );
}

function QuestionEditor({
  value,
  onChange,
  onRemove,
}: {
  value: QuestionInput;
  onChange: (next: QuestionInput) => void;
  onRemove: () => void;
}) {
  return (
    <Card className="bg-neutral-50/60" right={<Button variant="ghost" onClick={onRemove}><Trash2 className="h-4 w-4" /></Button>}>
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 md:col-span-7">
          <Field label="Question">
            <Input
              placeholder="e.g. Describe your brand in one line"
              value={value.name}
              onChange={(e) => onChange({ ...value, name: e.target.value })}
            />
          </Field>
        </div>
        <div className="col-span-6 md:col-span-3">
          <Field label="Response Type">
            <Select
              value={value.responseType ?? "TEXT"}
              onChange={(e) => onChange({ ...value, responseType: e.target.value as any })}
            >
              <option value="TEXT">TEXT</option>
              <option value="OPTION">OPTION</option>
              <option value="MULTI_COLOR">MULTI_COLOR</option>
            </Select>
          </Field>
        </div>
        <div className="col-span-6 md:col-span-2">
          <Field label="Multi-select?">
            <Select
              value={String(value.allowMultipleOptions ?? false)}
              onChange={(e) => onChange({ ...value, allowMultipleOptions: e.target.value === "true" })}
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </Select>
          </Field>
        </div>
        <div className="col-span-12">
          <OptionsEditor q={value} onChange={onChange} />
        </div>
      </div>
    </Card>
  );
}

function TypeEditor({
  value,
  onChange,
  onRemove,
  depth = 0,
}: {
  value: QuestionTypeInput;
  onChange: (next: QuestionTypeInput) => void;
  onRemove: () => void;
  depth?: number;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className={cx("rounded-2xl border p-3", depth === 0 ? "border-neutral-200 bg-white" : "border-neutral-100 bg-neutral-50")}>
      <div className="flex items-center gap-2">
        <button className="rounded-full p-1 hover:bg-neutral-100" onClick={() => setOpen(!open)}>
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <Input
          className="flex-1"
          placeholder={depth === 0 ? "Section / Question Type name" : "Sub-type name"}
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
        />
        <Button variant="ghost" onClick={onRemove}><Trash2 className="h-4 w-4" /></Button>
      </div>

      {open && (
        <div className="mt-3 space-y-3">
          {(value.questions ?? []).map((q, i) => (
            <QuestionEditor
              key={i}
              value={q}
              onChange={(next) => {
                const qs = [...(value.questions ?? [])];
                qs[i] = next;
                onChange({ ...value, questions: qs });
              }}
              onRemove={() => {
                const qs = (value.questions ?? []).filter((_, idx) => idx !== i);
                onChange({ ...value, questions: qs });
              }}
            />
          ))}
          <Button
            variant="soft"
            onClick={() => onChange({ ...value, questions: [...(value.questions ?? []), { name: "", responseType: "TEXT", allowMultipleOptions: false }] })}
          >
            <Plus className="h-4 w-4" /> Add question
          </Button>
          <Divider />
        </div>
      )}
    </div>
  );
}

// ===== Main Page
export default function FormsAdminPage() {
  const [loading, setLoading] = useState(false);
  const [forms, setForms] = useState<FormListItem[]>([]);
  const [query, setQuery] = useState("");

  // editor state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<CreateFormInput>({ name: "", questionTypes: [] });

  const filtered = useMemo(() => forms.filter(f => f.name.toLowerCase().includes(query.toLowerCase())), [forms, query]);

  async function loadForms() {
    setLoading(true);
    try {
      const res = await fetch("/api/forms", { cache: "no-store" });
      const data = await res.json();
      setForms(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadForms();
  }, []);

  async function createNew() {
    setEditingId(null);
    setDraft({ name: "Untitled Form", questionTypes: [{ name: "Section 1", questions: [{ name: "Your answer", responseType: "TEXT" }] }] });
  }

  async function openForm(id: number) {
    setLoading(true);
    try {
      const res = await fetch(`/api/forms/${id}`);
      if (!res.ok) throw new Error("Failed to fetch form");
      const full = await res.json();
      // Map API shape to editor draft (same names here)
      const mapped: CreateFormInput = {
        name: full.name,
        questionTypes: (full.questionTypes ?? []).map(mapFromApiType),
      };
      setEditingId(id);
      setDraft(mapped);
    } finally {
      setLoading(false);
    }
  }

  function mapFromApiType(t: any): QuestionTypeInput {
    return {
      name: t.name,
      questions: (t.questions ?? []).map((q: any) => ({
        name: q.name,
        responseType: q.responseType,
        allowMultipleOptions: q.allowMultipleOptions,
        options: (q.options ?? []).map((o: any) => ({ text: o.text, optionType: o.optionType })),
      })),
    };
  }

  async function save() {
    if (!draft.name.trim()) {
      alert("Form name is required");
      return;
    }
    setLoading(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId ? `/api/forms/${editingId}` : "/api/forms";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.error || `Failed with ${res.status}`);
      }
      await loadForms();
      if (!editingId) {
        const created = await res.json();
        setEditingId(created.id);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function remove(id?: number) {
    const targetId = id ?? editingId ?? null;
    if (!targetId) return;
    if (!confirm("Delete this form and all its questions?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/forms/${targetId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      await loadForms();
      if (editingId === targetId) {
        setEditingId(null);
        setDraft({ name: "", questionTypes: [] });
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
              <Settings2 className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-neutral-900">Forms Admin</h1>
              <p className="text-xs text-neutral-500">Create and manage forms (sections, questions, options)</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="soft" onClick={loadForms}><RefreshCw className="h-4 w-4" /> Refresh</Button>
            <Button variant="primary" onClick={save} disabled={loading}><Save className="h-4 w-4" /> Save</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-12">
        {/* Left: list */}
        <section className="md:col-span-4 space-y-3">
          <Card title="Forms" right={<Button variant="soft" onClick={createNew}><Plus className="h-4 w-4" /> New</Button>}>
            <div className="mb-3 flex items-center gap-2">
              <div className="relative w-full">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <Input placeholder="Search forms" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
              </div>
              {query && (
                <Button variant="ghost" onClick={() => setQuery("")}> <X className="h-4 w-4" /> </Button>
              )}
            </div>
            <div className="max-h-[60vh] space-y-2 overflow-auto pr-1">
              {loading && forms.length === 0 && (
                <div className="text-sm text-neutral-500">Loading…</div>
              )}
              {filtered.map((f) => (
                <div key={f.id} className={cx("flex items-center justify-between rounded-xl border px-3 py-2", editingId === f.id ? "border-black bg-black/5" : "border-neutral-200 hover:bg-neutral-50")}>
                  <button className="flex-1 text-left" onClick={() => openForm(f.id)}>
                    <div className="text-sm font-medium text-neutral-800">{f.name}</div>
                    <div className="text-[11px] text-neutral-500">Updated {new Date(f.updatedAt).toLocaleString()}</div>
                  </button>
                  <Button variant="ghost" onClick={() => remove(f.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="text-sm text-neutral-500">No forms found.</div>
              )}
            </div>
          </Card>
        </section>

        {/* Right: editor */}
        <section className="md:col-span-8 space-y-4">
          <Card title="Form Details" right={editingId ? <span className="text-xs text-neutral-500">Editing #{editingId}</span> : null}>
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-8">
                <Field label="Form name">
                  <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Brand Discovery" />
                </Field>
              </div>
              <div className="col-span-12 md:col-span-4 flex items-end justify-end gap-2">
                {editingId && (
                  <Button variant="danger" onClick={() => remove()}><Trash2 className="h-4 w-4" /> Delete</Button>
                )}
                <Button variant="primary" onClick={save}><Save className="h-4 w-4" /> Save</Button>
              </div>
            </div>
          </Card>

          <Card title="Structure">
            <div className="space-y-3">
              {(draft.questionTypes ?? []).map((t, i) => (
                <TypeEditor
                  key={i}
                  value={t}
                  onChange={(next) => {
                    const types = [...(draft.questionTypes ?? [])];
                    types[i] = next;
                    setDraft({ ...draft, questionTypes: types });
                  }}
                  onRemove={() => {
                    const types = (draft.questionTypes ?? []).filter((_, idx) => idx !== i);
                    setDraft({ ...draft, questionTypes: types });
                  }}
                />
              ))}
              <Button
                variant="soft"
                onClick={() => setDraft({ ...draft, questionTypes: [...(draft.questionTypes ?? []), { name: "New Section", questions: [] }] })}
              >
                <Plus className="h-4 w-4" /> Add section
              </Button>
            </div>
          </Card>
        </section>
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-10 text-center text-xs text-neutral-400">
        Built for speed • CRUD in one place • Nested sections and questions
      </footer>
    </div>
  );
}