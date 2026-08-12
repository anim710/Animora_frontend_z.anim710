"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiRequestError } from "@/lib/api";
import { reviewsApi } from "@/lib/services";
import type { Review } from "@/lib/types";

export default function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setReviews(await reviewsApi.list());
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onDelete(id: string) {
    if (!user) {
      setError("Log in to manage reviews");
      return;
    }
    setError(null);
    try {
      await reviewsApi.remove(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setMessage("Review deleted");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Delete failed");
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Reviews</h1>
          <p>Community feedback across Animora courses.</p>
        </div>
      </div>

      {error && <div className="alert" style={{ marginBottom: "1rem" }}>{error}</div>}
      {message && <div className="alert alert--ok" style={{ marginBottom: "1rem" }}>{message}</div>}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : reviews.length === 0 ? (
        <div className="panel">No reviews yet. Open a course to post one.</div>
      ) : (
        <div className="stack">
          {reviews.map((review) => (
            <article key={review.id} className="panel stack">
              <div className="meta-row">
                <span className="pill pill--amber">{review.rating}/5</span>
                <span className="pill">{review.course?.title ?? "Course"}</span>
              </div>
              <div>
                <strong>{review.user?.name ?? "Learner"}</strong>
                {review.comment && <p style={{ margin: "0.4rem 0 0" }}>{review.comment}</p>}
              </div>
              {user && (user.id === review.userId || user.role === "ADMIN") && (
                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => void onDelete(review.id)}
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
