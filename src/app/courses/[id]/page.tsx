"use client";

import Link from "next/link";
import { FormEvent, use, useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiRequestError } from "@/lib/api";
import { coursesApi, enrollmentsApi, reviewsApi } from "@/lib/services";
import type { Course } from "@/lib/types";

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await coursesApi.get(id);
      setCourse(data);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to load course");
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function enroll() {
    if (!user) {
      setError("Log in to enroll");
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await enrollmentsApi.create({ courseId: id });
      setMessage("Enrolled successfully");
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Enrollment failed");
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      setError("Log in to leave a review");
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await reviewsApi.create({ courseId: id, rating, comment: comment || null });
      setComment("");
      setMessage("Review posted");
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Review failed");
    } finally {
      setBusy(false);
    }
  }

  if (!course && !error) {
    return (
      <div className="page">
        <p className="muted">Loading course…</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="page">
        <div className="alert">{error}</div>
        <Link href="/courses">Back to courses</Link>
      </div>
    );
  }

  return (
    <div className="page stack">
      <div className="page-head">
        <div>
          <div className="meta-row" style={{ marginBottom: "0.75rem" }}>
            <span className="pill">{course.category?.name ?? "Course"}</span>
            <span className="pill pill--amber">${Number(course.price).toFixed(2)}</span>
            <span className="pill">{course.status}</span>
          </div>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
          <p className="muted" style={{ marginTop: "0.75rem" }}>
            Instructor: {course.instructor?.name ?? "—"}
            {course.level ? ` · ${course.level}` : ""}
            {course.durationHrs ? ` · ${course.durationHrs}h` : ""}
          </p>
        </div>
        <button className="btn btn--amber" type="button" disabled={busy} onClick={() => void enroll()}>
          Enroll now
        </button>
      </div>

      {error && <div className="alert">{error}</div>}
      {message && <div className="alert alert--ok">{message}</div>}

      <section className="panel stack">
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.5rem" }}>
          Reviews
        </h2>
        {(course.reviews ?? []).length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            No reviews yet.
          </p>
        ) : (
          <div className="stack">
            {(course.reviews ?? []).map((review) => (
              <div key={review.id} style={{ borderTop: "1px solid var(--line)", paddingTop: "0.75rem" }}>
                <strong>{review.user?.name ?? "Learner"}</strong>
                <span className="muted"> · {review.rating}/5</span>
                {review.comment && <p style={{ margin: "0.35rem 0 0" }}>{review.comment}</p>}
              </div>
            ))}
          </div>
        )}

        <form className="form" onSubmit={submitReview}>
          <label>
            Your rating
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label>
            Comment
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} />
          </label>
          <button className="btn btn--solid" type="submit" disabled={busy}>
            Post review
          </button>
        </form>
      </section>
    </div>
  );
}
