export type UserRole = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type CourseStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type EnrollmentStatus = "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED";
export type ContentStatus = "ACTIVE" | "INACTIVE";

export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
};

export type ApiError = {
  success: false;
  message: string;
  data: null;
  errors?: unknown;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  bio: string | null;
  avatarUrl: string | null;
  status: ContentStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: ContentStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { courses: number };
  courses?: Course[];
};

export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: string | number;
  thumbnailUrl: string | null;
  level: string | null;
  durationHrs: number | null;
  status: CourseStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  categoryId: string;
  instructorId: string;
  category?: Category;
  instructor?: Pick<User, "id" | "name" | "email" | "role" | "avatarUrl">;
  reviews?: Review[];
  _count?: { reviews: number; enrollments: number };
};

export type Review = {
  id: string;
  rating: number;
  comment: string | null;
  status: ContentStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  courseId: string;
  user?: Pick<User, "id" | "name" | "avatarUrl">;
  course?: Pick<Course, "id" | "title" | "slug">;
};

export type Enrollment = {
  id: string;
  status: EnrollmentStatus;
  paidAmount: string | number | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  courseId: string;
  user?: Pick<User, "id" | "name" | "email" | "avatarUrl">;
  course?: Pick<Course, "id" | "title" | "slug" | "price">;
};

export type AuthPayload = {
  user: User;
  token: string;
};
