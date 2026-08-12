"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiRequestError } from "@/lib/api";
import { categoriesApi, coursesApi } from "@/lib/services";
import type { Category, Course } from "@/lib/types";

export default function CoursesPage() {
  const { user } = useAuth();
  const canManage = user?.role === "ADMIN" || user?.role === "INSTRUCTOR";

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("29.99");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">("PUBLISHED");
  const [level, setLevel] = useState("Beginner");

  const load = useCallback(async () => {
    setError(null);
    try {
      const [courseData, categoryData] = await Promise.all([
        coursesApi.list(),
        categoriesApi.list(),
      ]);
      setCourses(courseData);
      setCategories(categoryData);
      setCategoryId((current) => current || categoryData[0]?.id || "");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to load courses");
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
      const created = await coursesApi.create({
        title,
        description,
        price: Number(price),
        categoryId,
        status,
        level,
      });
      setCourses((prev) => [created, ...prev]);
      setTitle("");
      setDescription("");
      setMessage("Course created");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Create failed");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id: string) {
    if (!canManage) return;
    setError(null);
    try {
      await coursesApi.remove(id);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      setMessage("Course removed");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Delete failed");
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Courses</h1>
          <p>Browse the catalog. Instructors can create and soft-delete courses instantly.</p>
        </div>
      </div>

      {error && <div className="alert" style={{ marginBottom: "1rem" }}>{error}</div>}
      {message && <div className="alert alert--ok" style={{ marginBottom: "1rem" }}>{message}</div>}

      {canManage && (
        <div className="panel stack" style={{ marginBottom: "1.5rem" }}>
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.4rem" }}>
            New course
          </h2>
          {categories.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Create a <Link href="/categories">category</Link> before adding courses.
            </p>
          ) : (
            <form className="form" onSubmit={onCreate}>
              <label>
                Title
                <input required value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
              <label>
                Description
                <textarea
                  required
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>
              <div className="grid-cards" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <label>
                  Price
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </label>
                <label>
                  Level
                  <input value={level} onChange={(e) => setLevel(e.target.value)} />
                </label>
                <label>
                  Category
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Status
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as "DRAFT" | "PUBLISHED" | "ARCHIVED")
                    }
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </label>
              </div>
              <button className="btn btn--amber" type="submit" disabled={saving}>
                {saving ? "Saving…" : "Publish course"}
              </button>
            </form>
          )}
        </div>
      )}

      {loading ? (
        <p className="muted">Loading courses…</p>
      ) : courses.length === 0 ? (
        <div className="panel">No courses yet.</div>
      ) : (
        <div className="grid-cards">
          {courses.map((course) => (
            <article key={course.id} className="course-tile">
              <div className="meta-row">
                <span className="pill">{course.category?.name ?? "Course"}</span>
                <span className="pill pill--amber">${Number(course.price).toFixed(2)}</span>
                <span className="pill">{course.status}</span>
              </div>
              <h2>
                <Link href={`/courses/${course.id}`}>{course.title}</Link>
              </h2>
              <p>{course.description.slice(0, 140)}{course.description.length > 140 ? "…" : ""}</p>
              <div className="row-actions">
                <Link className="btn btn--ghost" href={`/courses/${course.id}`}>
                  Open
                </Link>
                {canManage && (
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => void onDelete(course.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
