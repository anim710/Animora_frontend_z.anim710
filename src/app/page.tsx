import Link from "next/link";
import { coursesApi } from "@/lib/services";
import type { Course } from "@/lib/types";

async function getFeaturedCourses(): Promise<Course[]> {
  try {
    const courses = await coursesApi.list();
    return courses.filter((c) => c.status === "PUBLISHED").slice(0, 3);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeaturedCourses();

  return (
    <>
      <section className="hero">
        <div className="hero__media" aria-hidden />
        <div className="hero__noise" aria-hidden />
        <div className="hero__content">
          <p className="hero__brand">Animora</p>
          <h1 className="hero__headline">Learn animation by making frames that move people.</h1>
          <p className="hero__support">
            Studio-crafted courses in 2D, 3D, and motion design — enroll, practice, and share
            feedback with a creative cohort.
          </p>
          <div className="hero__cta">
            <Link href="/courses" className="btn btn--solid">
              Browse courses
            </Link>
            <Link href="/register" className="btn btn--ghost">
              Create account
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Featured courses</h2>
        <p className="muted" style={{ marginBottom: "1.25rem" }}>
          Live from the Animora API — updates as instructors publish.
        </p>
        {featured.length === 0 ? (
          <div className="panel">
            <p style={{ margin: 0 }}>
              No published courses yet. Start the API, seed some data, or{" "}
              <Link href="/register">join as an instructor</Link>.
            </p>
          </div>
        ) : (
          <div className="grid-cards">
            {featured.map((course) => (
              <Link key={course.id} href={`/courses/${course.id}`} className="course-tile">
                <div className="meta-row">
                  <span className="pill">{course.category?.name ?? "Course"}</span>
                  <span className="pill pill--amber">${Number(course.price).toFixed(2)}</span>
                </div>
                <h2>{course.title}</h2>
                <p>{course.description.slice(0, 120)}…</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
