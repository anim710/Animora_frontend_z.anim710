"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiRequestError } from "@/lib/api";
import { enrollmentsApi } from "@/lib/services";
import type { Enrollment } from "@/lib/types";

export default function EnrollmentsPage() {
  const { user, ready } = useAuth();
  const isStaff = user?.role === "ADMIN" || user?.role === "INSTRUCTOR";
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      // Students always use /me (own rows). Staff use full list.
      const data = isStaff
        ? await enrollmentsApi.list()
        : await enrollmentsApi.mine();
      setEnrollments(data);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to load enrollments");
    } finally {
      setLoading(false);
    }
  }, [user, isStaff]);

  useEffect(() => {
    if (!ready) return;
    void load();
  }, [ready, load]);

  async function setStatus(id: string, status: Enrollment["status"]) {
    setError(null);
    try {
      const updated = await enrollmentsApi.update(id, { status });
      setEnrollments((prev) => prev.map((e) => (e.id === id ? updated : e)));
      setMessage("Enrollment updated");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Update failed");
    }
  }

  async function onDelete(id: string) {
    setError(null);
    try {
      await enrollmentsApi.remove(id);
      setEnrollments((prev) => prev.filter((e) => e.id !== id));
      setMessage("Enrollment deleted");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Delete failed");
    }
  }

  if (!ready) {
    return (
      <div className="page">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page">
        <div className="panel">
          <p style={{ margin: 0 }}>
            Please <Link href="/login">log in</Link> to view enrollments.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{isStaff ? "Enrollments" : "My enrollments"}</h1>
          <p>
            {isStaff
              ? "Track learners across Animora. Status changes update the list immediately."
              : "Courses you have joined. Open a course anytime from this list."}
          </p>
        </div>
      </div>

      {error && <div className="alert" style={{ marginBottom: "1rem" }}>{error}</div>}
      {message && <div className="alert alert--ok" style={{ marginBottom: "1rem" }}>{message}</div>}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : enrollments.length === 0 ? (
        <div className="panel">
          No enrollments yet.{" "}
          {!isStaff && (
            <>
              Browse <Link href="/courses">courses</Link> and click <strong>Enroll now</strong> to
              join.
            </>
          )}
        </div>
      ) : (
        <div className="stack">
          {enrollments.map((enrollment) => (
            <article key={enrollment.id} className="panel stack">
              <div>
                <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>
                  {enrollment.courseId ? (
                    <Link href={`/courses/${enrollment.courseId}`}>
                      {enrollment.course?.title ?? "Course"}
                    </Link>
                  ) : (
                    (enrollment.course?.title ?? "Course")
                  )}
                </strong>
                <p className="muted" style={{ margin: "0.35rem 0 0" }}>
                  {isStaff ? (
                    <>
                      {enrollment.user?.name} · {enrollment.user?.email} · $
                      {Number(enrollment.paidAmount ?? 0).toFixed(2)}
                    </>
                  ) : (
                    <>${Number(enrollment.paidAmount ?? 0).toFixed(2)}</>
                  )}
                </p>
              </div>
              <div className="meta-row">
                <span className="pill">{enrollment.status}</span>
              </div>
              {isStaff && (
                <div className="form-actions">
                  {(["ACTIVE", "COMPLETED", "CANCELLED"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => void setStatus(enrollment.id, status)}
                    >
                      Mark {status.toLowerCase()}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => void onDelete(enrollment.id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}