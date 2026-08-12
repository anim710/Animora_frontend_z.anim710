import { apiRequest } from "./api";
import type {
  AuthPayload,
  Category,
  Course,
  Enrollment,
  Review,
  User,
} from "./types";

export const authApi = {
  register: (body: {
    name: string;
    email: string;
    password: string;
    role?: "STUDENT" | "INSTRUCTOR";
  }) => apiRequest<AuthPayload>("/auth/register", { method: "POST", body }),

  login: (body: { email: string; password: string }) =>
    apiRequest<AuthPayload>("/auth/login", { method: "POST", body }),
};

export const usersApi = {
  me: () => apiRequest<User>("/users/me", { auth: true }),
  update: (id: string, body: Partial<User> & { password?: string }) =>
    apiRequest<User>(`/users/${id}`, { method: "PATCH", body, auth: true }),
};

export const categoriesApi = {
  list: () => apiRequest<Category[]>("/categories"),
  get: (id: string) => apiRequest<Category>(`/categories/${id}`),
  create: (body: {
    name: string;
    slug?: string;
    description?: string;
    status?: "ACTIVE" | "INACTIVE";
  }) =>
    apiRequest<Category>("/categories", { method: "POST", body, auth: true }),
  update: (
    id: string,
    body: Partial<{
      name: string;
      slug: string;
      description: string | null;
      status: "ACTIVE" | "INACTIVE";
    }>
  ) =>
    apiRequest<Category>(`/categories/${id}`, {
      method: "PATCH",
      body,
      auth: true,
    }),
  remove: (id: string) =>
    apiRequest<Category>(`/categories/${id}`, {
      method: "DELETE",
      auth: true,
    }),
};

export const coursesApi = {
  list: () => apiRequest<Course[]>("/courses"),
  get: (id: string) => apiRequest<Course>(`/courses/${id}`),
  create: (body: {
    title: string;
    description: string;
    price: number;
    categoryId: string;
    slug?: string;
    thumbnailUrl?: string | null;
    level?: string | null;
    durationHrs?: number | null;
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    instructorId?: string;
  }) => apiRequest<Course>("/courses", { method: "POST", body, auth: true }),
  update: (
    id: string,
    body: Partial<{
      title: string;
      description: string;
      price: number;
      categoryId: string;
      slug: string;
      thumbnailUrl: string | null;
      level: string | null;
      durationHrs: number | null;
      status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    }>
  ) =>
    apiRequest<Course>(`/courses/${id}`, {
      method: "PATCH",
      body,
      auth: true,
    }),
  remove: (id: string) =>
    apiRequest<Course>(`/courses/${id}`, { method: "DELETE", auth: true }),
};

export const reviewsApi = {
  list: () => apiRequest<Review[]>("/reviews"),
  get: (id: string) => apiRequest<Review>(`/reviews/${id}`),
  create: (body: {
    courseId: string;
    rating: number;
    comment?: string | null;
  }) => apiRequest<Review>("/reviews", { method: "POST", body, auth: true }),
  update: (
    id: string,
    body: Partial<{ rating: number; comment: string | null }>
  ) =>
    apiRequest<Review>(`/reviews/${id}`, {
      method: "PATCH",
      body,
      auth: true,
    }),
  remove: (id: string) =>
    apiRequest<Review>(`/reviews/${id}`, { method: "DELETE", auth: true }),
};

export const enrollmentsApi = {
  list: () => apiRequest<Enrollment[]>("/enrollments", { auth: true }),
  /** Own enrollments only — safe for students (uses GET /enrollments/me). */
  mine: () => apiRequest<Enrollment[]>("/enrollments/me", { auth: true }),
  get: (id: string) =>
    apiRequest<Enrollment>(`/enrollments/${id}`, { auth: true }),
  create: (body: {
    courseId: string;
    status?: "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED";
    paidAmount?: number | null;
  }) =>
    apiRequest<Enrollment>("/enrollments", {
      method: "POST",
      body,
      auth: true,
    }),
  update: (
    id: string,
    body: Partial<{
      status: "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED";
      paidAmount: number | null;
    }>
  ) =>
    apiRequest<Enrollment>(`/enrollments/${id}`, {
      method: "PATCH",
      body,
      auth: true,
    }),
  remove: (id: string) =>
    apiRequest<Enrollment>(`/enrollments/${id}`, {
      method: "DELETE",
      auth: true,
    }),
};