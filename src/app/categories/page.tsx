"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiRequestError } from "@/lib/api";
import { categoriesApi } from "@/lib/services";
import type { Category } from "@/lib/types";

export default function CategoriesPage() {
  const { user } = useAuth();
  const canManage = user?.role === "ADMIN" || user?.role === "INSTRUCTOR";
  const canDelete = user?.role === "ADMIN";

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const load = useCallback(async () => {
    try {
      setCategories(await categoriesApi.list());
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const created = await categoriesApi.create({
        name,
        description: description || undefined,
      });
      setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setName("");
      setDescription("");
      setMessage("Category created");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Create failed");
    } finally {
      setSaving(false);
    }
  }

  async function onUpdate(id: string) {
    if (!canManage) return;
    setError(null);
    try {
      const updated = await categoriesApi.update(id, { name: editName });
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
      setEditingId(null);
      setMessage("Category updated");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Update failed");
    }
  }

  async function onDelete(id: string) {
    if (!canDelete) return;
    setError(null);
    try {
      await categoriesApi.remove(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setMessage("Category deleted");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Delete failed");
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Categories</h1>
          <p>Organize courses by craft — changes refresh the list immediately.</p>
        </div>
      </div>

      {error && <div className="alert" style={{ marginBottom: "1rem" }}>{error}</div>}
      {message && <div className="alert alert--ok" style={{ marginBottom: "1rem" }}>{message}</div>}

      {canManage && (
        <div className="panel" style={{ marginBottom: "1.5rem" }}>
          <form className="form" onSubmit={onCreate}>
            <label>
              Name
              <input required value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Description
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <button className="btn btn--amber" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Add category"}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <div className="stack">
          {categories.map((category) => (
            <div key={category.id} className="panel" style={{ display: "grid", gap: "0.75rem" }}>
              {editingId === category.id ? (
                <>
                  <input value={editName} onChange={(e) => setEditName(e.target.value)} />
                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn btn--solid"
                      onClick={() => void onUpdate(category.id)}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem" }}>
                      {category.name}
                    </strong>
                    <p className="muted" style={{ margin: "0.35rem 0 0" }}>
                      {category.description || "No description"} ·{" "}
                      {category._count?.courses ?? 0} courses
                    </p>
                  </div>
                  <div className="form-actions">
                    {canManage && (
                      <button
                        type="button"
                        className="btn btn--ghost"
                        onClick={() => {
                          setEditingId(category.id);
                          setEditName(category.name);
                        }}
                      >
                        Edit
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className="btn btn--danger"
                        onClick={() => void onDelete(category.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
          {categories.length === 0 && <div className="panel">No categories yet.</div>}
        </div>
      )}
    </div>
  );
}
