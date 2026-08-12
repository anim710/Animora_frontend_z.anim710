import type { ApiError, ApiSuccess } from "./types";

const TOKEN_KEY = "animora_token";

export function getApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
    "http://localhost:5000/api"
  );
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiRequestError extends Error {
  status: number;
  errors?: unknown;

  constructor(status: number, message: string, errors?: unknown) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.name = "ApiRequestError";
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  token?: string | null;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, auth = false, token } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const authToken = token ?? (auth ? getToken() : null);
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  let payload: ApiSuccess<T> | ApiError;
  try {
    payload = (await res.json()) as ApiSuccess<T> | ApiError;
  } catch {
    throw new ApiRequestError(res.status, "Invalid response from server");
  }

  if (!res.ok || !payload.success) {
    throw new ApiRequestError(
      res.status,
      payload.message || "Request failed",
      "errors" in payload ? payload.errors : undefined
    );
  }

  return payload.data;
}
